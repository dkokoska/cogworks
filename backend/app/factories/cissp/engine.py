"""CISSP Adaptive CAT engine, Risk/BCP math, Formal Security Model sandbox & AI Scenario generator."""

from __future__ import annotations

import json
import math
import random
from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy.orm import Session

from app.core.ai_engine import _extract_json_block, generate_text
from app.core.models import SrsCard
from app.factories.cissp.data import CISSP_DOMAINS, CISSP_QUESTION_BANK
from app.factories.cissp.models import CisspExamAttempt

CLEARANCE_LEVELS = {
    "unclassified": 0,
    "confidential": 1,
    "secret": 2,
    "top_secret": 3,
}

CLEARANCE_LABELS = {
    0: "Unclassified",
    1: "Confidential",
    2: "Secret",
    3: "Top Secret",
}

INTEGRITY_LEVELS = {
    "untrusted": 0,
    "low": 1,
    "medium": 2,
    "high": 3,
}

INTEGRITY_LABELS = {
    0: "Untrusted / Public",
    1: "Low Integrity",
    2: "Medium Integrity",
    3: "High / Critical Integrity",
}

_DOMAIN_BY_ID = {d["id"]: d for d in CISSP_DOMAINS}
_QUESTION_BY_ID = {q["id"]: q for q in CISSP_QUESTION_BANK}


def sanitize_cat_question(q: dict[str, Any]) -> dict[str, Any]:
    """Strip answer keys before sending an active CAT question to the client."""
    dom = _DOMAIN_BY_ID.get(q["domain_id"], {})
    return {
        "id": q["id"],
        "domain_id": q["domain_id"],
        "domain_code": dom.get("code", q["domain_id"]),
        "domain_title": dom.get("title", ""),
        "difficulty": q["difficulty"],
        "question_type": q["question_type"],
        "stem": q["stem"],
        "options": list(q["options"]),
    }


def select_next_cat_question(
    history: list[dict[str, Any]],
    domain_filter: str = "",
    theta: float = 0.0,
) -> Optional[dict[str, Any]]:
    """Select the highest-information unused question respecting ISC2 8-domain blueprint weights."""
    used_ids = {str(h.get("question_id") or "") for h in history}
    pool = [
        q
        for q in CISSP_QUESTION_BANK
        if q["id"] not in used_ids and (not domain_filter or q["domain_id"] == domain_filter)
    ]
    if not pool:
        return None

    total_answered = len(history)
    counts_by_domain: dict[str, int] = {d["id"]: 0 for d in CISSP_DOMAINS}
    for h in history:
        did = str(h.get("domain_id") or "")
        if did in counts_by_domain:
            counts_by_domain[did] += 1

    def score_candidate(q: dict[str, Any]) -> tuple[float, float]:
        info_gap = abs(float(q["b_param"]) - theta)
        if domain_filter:
            return (info_gap, 0.0)
        dom = _DOMAIN_BY_ID[q["domain_id"]]
        target_share = float(dom["weight_pct"]) / 100.0
        expected_n = max(1.0, (total_answered + 1) * target_share)
        domain_deficit = counts_by_domain[q["domain_id"]] - expected_n
        # Favor underrepresented domains first, then closest item difficulty to current theta
        return (domain_deficit * 0.75 + info_gap * 0.55, info_gap)

    chosen = min(pool, key=score_candidate)
    return chosen


def update_cat_ability(
    theta: float,
    answered_history: list[dict[str, Any]],
    b_param: float,
    is_correct: bool,
) -> tuple[float, float, int]:
    """Update Rasch 1PL ability estimate theta, standard error, and ISC2-mapped 0-1000 score."""
    p_curr = 1.0 / (1.0 + math.exp(-(theta - b_param)))
    # Step size shrinks gracefully as test grows
    n = max(1, len(answered_history))
    step = (0.72 if n <= 6 else 0.52) * ((1.0 if is_correct else 0.0) - p_curr)
    new_theta = max(-2.8, min(2.8, theta + step))

    # Cumulative Fisher information I(theta) = sum(p_i * (1 - p_i)) + prior precision
    fisher_info = 0.65
    for item in answered_history:
        bi = float(item.get("b_param", 0.0))
        pi = 1.0 / (1.0 + math.exp(-(new_theta - bi)))
        fisher_info += max(0.08, pi * (1.0 - pi))

    se_theta = round(1.0 / math.sqrt(fisher_info), 3)
    # 700/1000 passing anchor at theta = 0.0
    scaled_score = int(round(max(200, min(1000, 700 + new_theta * 145))))
    return round(new_theta, 3), se_theta, scaled_score


def evaluate_cat_stopping(
    questions_answered: int,
    target_min_q: int,
    target_max_q: int,
    theta: float,
    se_theta: float,
    scaled_score: int,
    remaining_count: int,
) -> str:
    """Evaluate ISC2 CAT 95%-confidence pass/fail stopping condition or max-item cap."""
    if remaining_count <= 0 or questions_answered >= target_max_q:
        return "passed" if scaled_score >= 700 else "failed"

    if questions_answered >= target_min_q:
        lower_ci = theta - 1.55 * se_theta
        upper_ci = theta + 1.55 * se_theta
        if lower_ci >= 0.0 and scaled_score >= 720:
            return "passed"
        if upper_ci < 0.0 and scaled_score <= 675:
            return "failed"

    return "active"


def serialize_cat_attempt(att: CisspExamAttempt, next_question: Optional[dict[str, Any]] = None) -> dict[str, Any]:
    try:
        domain_stats = json.loads(att.domain_stats_json or "{}")
    except Exception:
        domain_stats = {}
    try:
        history = json.loads(att.history_json or "[]")
    except Exception:
        history = []

    return {
        "id": att.id,
        "mode": att.mode,
        "domain_filter": att.domain_filter,
        "strict_no_backtrack": bool(att.strict_no_backtrack),
        "status": att.status,
        "target_min_q": att.target_min_q,
        "target_max_q": att.target_max_q,
        "questions_answered": att.questions_answered,
        "correct_count": att.correct_count,
        "theta": att.theta,
        "se_theta": att.se_theta,
        "scaled_score": att.scaled_score,
        "domain_stats": domain_stats,
        "history": history,
        "next_question": sanitize_cat_question(next_question) if next_question else None,
        "created_at": att.created_at.isoformat() if att.created_at else "",
        "completed_at": att.completed_at.isoformat() if att.completed_at else None,
    }


def compute_domain_readiness(attempts: list[CisspExamAttempt], srs_cards: list[SrsCard]) -> dict[str, Any]:
    """Compute weighted 8-domain readiness radar across CAT history and SM-2 card mastery."""
    domain_q_stats: dict[str, dict[str, int]] = {d["id"]: {"answered": 0, "correct": 0} for d in CISSP_DOMAINS}
    for att in attempts:
        try:
            hist = json.loads(att.history_json or "[]")
        except Exception:
            hist = []
        for h in hist:
            did = str(h.get("domain_id") or "")
            if did in domain_q_stats:
                domain_q_stats[did]["answered"] += 1
                if h.get("is_correct"):
                    domain_q_stats[did]["correct"] += 1

    srs_by_domain: dict[str, dict[str, int]] = {d["id"]: {"total": 0, "mastered": 0} for d in CISSP_DOMAINS}
    for c in srs_cards:
        did = str(c.unit_id or "")
        if did in srs_by_domain:
            srs_by_domain[did]["total"] += 1
            if c.state in {"review", "mastered"} or (c.repetitions or 0) >= 1:
                srs_by_domain[did]["mastered"] += 1

    domains_out: list[dict[str, Any]] = []
    weighted_readiness = 0.0
    total_answered = 0
    total_correct = 0

    for dom in CISSP_DOMAINS:
        did = dom["id"]
        qs = domain_q_stats[did]
        ss = srs_by_domain[did]
        ans = qs["answered"]
        cor = qs["correct"]
        total_answered += ans
        total_correct += cor

        acc_pct = round((cor / ans) * 100.0, 1) if ans > 0 else 0.0
        srs_pct = round((ss["mastered"] / ss["total"]) * 100.0, 1) if ss["total"] > 0 else 0.0
        if ans > 0 and ss["total"] > 0:
            readiness_pct = round(0.75 * acc_pct + 0.25 * srs_pct, 1)
        elif ans > 0:
            readiness_pct = acc_pct
        else:
            readiness_pct = round(0.35 * srs_pct, 1)

        weighted_readiness += readiness_pct * (float(dom["weight_pct"]) / 100.0)
        domains_out.append({
            "domain_id": did,
            "code": dom["code"],
            "number": dom["number"],
            "title": dom["title"],
            "weight_pct": dom["weight_pct"],
            "accent": dom["accent"],
            "answered": ans,
            "correct": cor,
            "accuracy_pct": acc_pct if ans > 0 else None,
            "srs_mastered": ss["mastered"],
            "srs_total": ss["total"],
            "readiness_pct": readiness_pct,
        })

    # Convert weighted readiness + completed CAT scores into estimated 0-1000 score
    finished_scores = [a.scaled_score for a in attempts if a.status in {"passed", "failed", "completed"} and a.questions_answered > 0]
    if total_answered == 0 and not finished_scores:
        readiness_score = 0
    elif finished_scores:
        latest_avg = sum(finished_scores[:3]) / min(3, len(finished_scores))
        radar_scaled = 350 + (weighted_readiness / 100.0) * 620
        readiness_score = int(round(0.6 * latest_avg + 0.4 * radar_scaled))
    else:
        readiness_score = int(round(350 + (weighted_readiness / 100.0) * 620))

    weakest = sorted(domains_out, key=lambda d: (d["readiness_pct"], -d["weight_pct"]))[:3]

    return {
        "readiness_score": readiness_score,
        "passing_threshold": 700,
        "weighted_readiness_pct": round(weighted_readiness, 1),
        "total_cat_sessions": len(attempts),
        "completed_cat_sessions": len(finished_scores),
        "total_questions_answered": total_answered,
        "overall_accuracy_pct": round((total_correct / total_answered) * 100.0, 1) if total_answered else 0.0,
        "domains": domains_out,
        "weakest_domains": weakest,
    }


def evaluate_risk_bcp(params: dict[str, Any]) -> dict[str, Any]:
    """Compute Quantitative Risk (SLE/ALE/ROI) and BCP Continuity (MTD >= RTO + WRT & Recovery Site)."""
    av = max(0.0, float(params.get("asset_value", 1_000_000.0)))
    ef_pct = max(0.0, min(100.0, float(params.get("exposure_factor_pct", 30.0))))
    aro_before = max(0.0, float(params.get("aro_before", 0.5)))
    aro_after = max(0.0, float(params.get("aro_after", 0.05)))
    acs = max(0.0, float(params.get("safeguard_annual_cost", 35_000.0)))

    mtd = max(0.5, float(params.get("mtd_hours", 12.0)))
    rto = max(0.0, float(params.get("rto_hours", 8.0)))
    wrt = max(0.0, float(params.get("wrt_hours", 2.0)))
    rpo = max(0.0, float(params.get("rpo_hours", 4.0)))

    ef = ef_pct / 100.0
    sle = round(av * ef, 2)
    ale_before = round(sle * aro_before, 2)
    ale_after = round(sle * aro_after, 2)
    gross_benefit = round(ale_before - ale_after, 2)
    net_roi = round(gross_benefit - acs, 2)

    if net_roi > 0:
        roi_verdict = f"Cost-Effective Control (+${net_roi:,.0f}/yr net benefit)"
    elif net_roi == 0:
        roi_verdict = "Break-Even Safeguard ($0 net ROI)"
    else:
        roi_verdict = f"Not Cost-Justified Financially (${abs(net_roi):,.0f}/yr net loss — reconsider unless regulatory/life-safety mandated)"

    total_recovery = round(rto + wrt, 2)
    mtd_slack = round(mtd - total_recovery, 2)
    mtd_valid = total_recovery <= mtd

    if rto <= 1.0:
        recommended_site = "Hot Site / Multi-Region Active-Active"
        site_rationale = "Sub-1-hour RTO demands pre-provisioned hot infrastructure with continuous state sync."
    elif rto <= 12.0:
        recommended_site = "Hot or Warm Site (Pre-Racked Compute + Automated Restore)"
        site_rationale = "Hours-scale RTO aligns with a Warm Site (servers/network pre-staged) or Hot Site depending on budget."
    elif rto <= 48.0:
        recommended_site = "Warm Site (Hardware Ready, Recent Image Restore)"
        site_rationale = "12–48h RTO fits a Warm Site without paying full Hot-Site duplication overhead."
    else:
        recommended_site = "Cold Site or Cloud IaC Spin-up"
        site_rationale = ">48h RTO allows provisioning bare facilities/IaC templates from scratch."

    if rpo <= 0.25:
        backup_strategy = "Synchronous Replication / Continuous CDP"
    elif rpo <= 4.0:
        backup_strategy = "Asynchronous Snapshots / Transaction Log Shipping every 15–60 min"
    elif rpo <= 24.0:
        backup_strategy = "Nightly Incremental Backups + Offsite Immutable Copy"
    else:
        backup_strategy = "Periodic Full/Differential Offsite Backup + Immutable Vault"

    return {
        "sle": sle,
        "ale_before": ale_before,
        "ale_after": ale_after,
        "gross_benefit": gross_benefit,
        "safeguard_annual_cost": round(acs, 2),
        "net_annual_roi": net_roi,
        "worth_implementing": net_roi > 0,
        "roi_verdict": roi_verdict,
        "mtd_hours": mtd,
        "rto_hours": rto,
        "wrt_hours": wrt,
        "total_recovery_hours": total_recovery,
        "mtd_slack_hours": mtd_slack,
        "mtd_valid": mtd_valid,
        "mtd_status": (
            f"PASS: RTO ({rto}h) + WRT ({wrt}h) = {total_recovery}h fits inside {mtd}h MTD ({mtd_slack}h buffer)."
            if mtd_valid
            else f"BREACH: RTO ({rto}h) + WRT ({wrt}h) = {total_recovery}h exceeds {mtd}h MTD by {abs(mtd_slack)}h!"
        ),
        "rpo_hours": rpo,
        "recommended_site": recommended_site,
        "site_rationale": site_rationale,
        "recommended_backup": backup_strategy,
    }


def evaluate_security_model(params: dict[str, Any]) -> dict[str, Any]:
    """Evaluate subject/object read or write actions across Bell-LaPadula, Biba, Clark-Wilson, and Brewer-Nash."""
    model = str(params.get("model") or "bell_lapadula").strip().lower()
    action = "write" if str(params.get("action") or "read").strip().lower() == "write" else "read"
    subj_raw = str(params.get("subject_level") or "secret").strip().lower()
    obj_raw = str(params.get("object_level") or "top_secret").strip().lower()

    if model == "bell_lapadula":
        s_val = CLEARANCE_LEVELS.get(subj_raw, 2)
        o_val = CLEARANCE_LEVELS.get(obj_raw, 3)
        s_lbl = CLEARANCE_LABELS[s_val]
        o_lbl = CLEARANCE_LABELS[o_val]
        if action == "read":
            allowed = s_val >= o_val
            rule = "Simple Security Property (No Read Up)"
            reason = (
                f"ALLOWED: {s_lbl} subject (>=) dominates {o_lbl} object."
                if allowed
                else f"DENIED by No Read Up: {s_lbl} subject cannot read higher {o_lbl} object!"
            )
        else:
            allowed = s_val <= o_val
            rule = "*-Property / Star Security (No Write Down)"
            reason = (
                f"ALLOWED: {s_lbl} subject can write at or above its level ({o_lbl}) without leaking downward."
                if allowed
                else f"DENIED by No Write Down (*-Property): {s_lbl} subject cannot write down to lower {o_lbl} object (prevents Secret leakage)!"
            )
        return {
            "model": "Bell-LaPadula (Confidentiality)",
            "focus": "Confidentiality (Data Secrecy)",
            "action": action,
            "subject_label": s_lbl,
            "object_label": o_lbl,
            "allowed": allowed,
            "governing_rule": rule,
            "reason": reason,
            "exam_tip": "Need 'Confidentiality'? Think Bell-LaPadula: No Read Up, No Write Down. Strong *-property limits write to exact same level.",
        }

    if model == "biba":
        s_val = INTEGRITY_LEVELS.get(subj_raw, 3)
        o_val = INTEGRITY_LEVELS.get(obj_raw, 1)
        s_lbl = INTEGRITY_LABELS[s_val]
        o_lbl = INTEGRITY_LABELS[o_val]
        if action == "read":
            allowed = s_val <= o_val
            rule = "Simple Integrity Axiom (No Read Down)"
            reason = (
                f"ALLOWED: {s_lbl} subject reading from {o_lbl} (>=) preserves subject integrity."
                if allowed
                else f"DENIED by No Read Down: {s_lbl} subject cannot read tainted lower {o_lbl} data!"
            )
        else:
            allowed = s_val >= o_val
            rule = "*-Integrity Axiom (No Write Up)"
            reason = (
                f"ALLOWED: {s_lbl} subject may write to {o_lbl} object (<=)."
                if allowed
                else f"DENIED by No Write Up: {s_lbl} subject cannot corrupt higher {o_lbl} object!"
            )
        return {
            "model": "Biba (Integrity)",
            "focus": "Data Integrity (Anti-Corruption)",
            "action": action,
            "subject_label": s_lbl,
            "object_label": o_lbl,
            "allowed": allowed,
            "governing_rule": rule,
            "reason": reason,
            "exam_tip": "Biba is the exact mirror of Bell-LaPadula: No Read Down (don't trust dirty data), No Write Up (untrusted users can't corrupt critical files).",
        }

    if model == "clark_wilson":
        well_formed = bool(params.get("well_formed_tx", True))
        sod_enforced = bool(params.get("separation_of_duties", True))
        allowed = well_formed and sod_enforced
        rule = "Constrained Data Items (CDI) via Well-Formed Transformation Procedures (TP) + SoD"
        if allowed:
            reason = "ALLOWED: Subject modifies Constrained Data Items strictly through a validated Transformation Procedure (TP) with Separation of Duties enforced."
        elif not well_formed:
            reason = "DENIED: Direct ad-hoc modification outside an approved Transformation Procedure (TP) violates Well-Formed Transaction integrity."
        else:
            reason = "DENIED: Violation of Separation of Duties (same subject attempting conflicting certification & execution duties)."
        return {
            "model": "Clark-Wilson (Commercial Integrity)",
            "focus": "Integrity via Application Controls & Auditability",
            "action": action,
            "subject_label": "Authorized User / Role",
            "object_label": "Constrained Data Item (CDI)",
            "allowed": allowed,
            "governing_rule": rule,
            "reason": reason,
            "exam_tip": "Think ERP / banking ledgers: users cannot run raw SQL edits (must use TPs), and one person can't initiate & approve (SoD).",
        }

    # brewer_nash (Chinese Wall)
    accessed_rival = bool(params.get("accessed_same_conflict_class", True))
    same_company = bool(params.get("same_company", False))
    allowed = (not accessed_rival) or same_company
    rule = "Brewer-Nash (Chinese Wall) Dynamic Conflict-of-Interest Boundary"
    if not accessed_rival:
        reason = "ALLOWED: Subject has not previously accessed a competing firm in this conflict-of-interest class."
    elif same_company:
        reason = "ALLOWED: Subject is accessing data belonging strictly to the same client company already assigned."
    else:
        reason = "DENIED by Chinese Wall: Subject already accessed a competitor inside the same Conflict-of-Interest class (e.g., Bank A blocks Bank B)."
    return {
        "model": "Brewer-Nash / Chinese Wall",
        "focus": "Dynamic Conflict-of-Interest Isolation",
        "action": action,
        "subject_label": "External Consultant / Analyst",
        "object_label": "Client Dataset",
        "allowed": allowed,
        "governing_rule": rule,
        "reason": reason,
        "exam_tip": "Permissions aren't static labels—the moment a consultant opens Bank A's file, Bank B (same conflict class) automatically locks!",
    }


def generate_cissp_ai_scenario(db: Session, domain_id: str = "d1-risk", difficulty: str = "hard") -> dict[str, Any]:
    """Generate a fresh ISC2 Manager-Lens CISSP scenario using configured AI, with curated fallback."""
    dom = _DOMAIN_BY_ID.get(domain_id) or CISSP_DOMAINS[0]
    system_prompt = (
        f"You are a CISSP Exam Question Author writing high-rigor ISC2 scenarios for {dom['code']}: {dom['title']}. "
        "Frame questions around BEST/FIRST/MOST management & governance decisions rather than trivial port trivia. "
        'Return ONLY valid JSON: {"stem": str, "question_type": "FIRST"|"BEST"|"MOST", '
        '"options": [4 concise strings], "correct_index": 0-3 int, '
        '"manager_lens": str, "trap_analysis": str, "explanation": str}.'
    )
    user_prompt = (
        f"Create one fresh {difficulty} CISSP practice question testing {dom['title']} ({dom['tagline']}). "
        f"Focus on key concepts: {', '.join(dom['key_topics'])}. Make distractors realistic technician traps."
    )
    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.45)
        parsed = _extract_json_block(raw)
        if (
            parsed
            and isinstance(parsed.get("options"), list)
            and len(parsed["options"]) == 4
            and isinstance(parsed.get("correct_index"), int)
            and 0 <= parsed["correct_index"] <= 3
            and str(parsed.get("stem") or "").strip()
        ):
            return {
                "domain_id": dom["id"],
                "domain_code": dom["code"],
                "domain_title": dom["title"],
                "difficulty": difficulty,
                "question_type": str(parsed.get("question_type") or "BEST"),
                "stem": str(parsed["stem"]).strip(),
                "options": [str(o).strip() for o in parsed["options"]],
                "correct_index": int(parsed["correct_index"]),
                "manager_lens": str(parsed.get("manager_lens") or dom["manager_mantra"]).strip(),
                "trap_analysis": str(parsed.get("trap_analysis") or "").strip(),
                "explanation": str(parsed.get("explanation") or "").strip(),
                "model_used": model_used,
            }
    except Exception:
        pass

    # Deterministic fallback from matching domain bank
    candidates = [q for q in CISSP_QUESTION_BANK if q["domain_id"] == dom["id"]] or CISSP_QUESTION_BANK
    pick = random.choice(candidates)
    return {
        "domain_id": dom["id"],
        "domain_code": dom["code"],
        "domain_title": dom["title"],
        "difficulty": pick["difficulty"],
        "question_type": pick["question_type"],
        "stem": pick["stem"],
        "options": list(pick["options"]),
        "correct_index": pick["correct_index"],
        "manager_lens": pick["manager_lens"],
        "trap_analysis": pick["trap_analysis"],
        "explanation": pick["explanation"],
        "model_used": "curated-cissp-bank",
    }
