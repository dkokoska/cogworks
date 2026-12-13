"""MCAT exam scaling, readiness tracker, Peptide pI/Buffer lab, Enzyme Kinetics/Poiseuille lab & CARS evaluator."""

from __future__ import annotations

import json
import math
from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.models import LabProgress, SrsCard
from app.core.srs import _ensure_utc
from app.factories.mcat.data import (
    MCAT_CARS_PASSAGES,
    MCAT_LORE_FOUNDATION_MAP,
    MCAT_PASSAGES,
    MCAT_QUESTION_BANK,
    MCAT_SECTIONS,
)
from app.factories.mcat.models import McatExamAttempt

_SECTION_BY_ID = {s["id"]: s for s in MCAT_SECTIONS}
_PASSAGE_BY_ID = {p["id"]: p for p in MCAT_PASSAGES}
_CARS_BY_ID = {p["id"]: p for p in MCAT_CARS_PASSAGES}

_ACIDIC_SIDE_PKA = {"D": 3.9, "E": 4.1, "C": 8.3, "Y": 10.1}
_BASIC_SIDE_PKA = {"H": 6.0, "K": 10.5, "R": 12.5}
_VALID_AA = set("GAVLIMPFWSTNQYCDERHK")


def scale_section_score(correct: int, total: int) -> int:
    """Scale raw section accuracy onto the AAMC 118..132 section scale."""
    if total <= 0:
        return 125
    acc = max(0.0, min(1.0, correct / total))
    return max(118, min(132, int(round(118 + 14 * acc))))


def estimate_percentile(total_score: int) -> int:
    """Return an approximate AAMC percentile rank (1..100) from a 472..528 composite."""
    if total_score <= 0:
        return 0
    anchors = [
        (472, 1),
        (485, 9),
        (495, 31),
        (500, 50),
        (505, 65),
        (510, 80),
        (515, 91),
        (520, 97),
        (524, 99),
        (528, 100),
    ]
    if total_score <= anchors[0][0]:
        return anchors[0][1]
    if total_score >= anchors[-1][0]:
        return anchors[-1][1]
    for (x0, y0), (x1, y1) in zip(anchors, anchors[1:]):
        if x0 <= total_score <= x1:
            t = (total_score - x0) / (x1 - x0)
            return int(round(y0 + t * (y1 - y0)))
    return 50


def sanitize_mcat_question(q: dict[str, Any]) -> dict[str, Any]:
    """Strip answer keys before sending an exam question to the client."""
    sec = _SECTION_BY_ID.get(q["section_id"], {})
    passage = _PASSAGE_BY_ID.get(q.get("passage_id") or "") if q.get("passage_id") else None
    return {
        "id": q["id"],
        "section_id": q["section_id"],
        "section_code": sec.get("code", q["section_id"].upper()),
        "section_title": sec.get("title", ""),
        "passage_id": q.get("passage_id"),
        "passage_title": passage["title"] if passage else None,
        "passage_text": passage["text"] if passage else None,
        "difficulty": q["difficulty"],
        "topic": q["topic"],
        "stem": q["stem"],
        "options": list(q["options"]),
        "linked_factory": q["linked_factory"],
        "linked_tab": q.get("linked_tab", ""),
        "linked_chapter": q.get("linked_chapter", ""),
    }


def select_next_mcat_question(
    history: list[dict[str, Any]],
    section_filter: str = "",
) -> Optional[dict[str, Any]]:
    """Select an unused MCAT question balanced across the 4 AAMC sections."""
    used_ids = {str(h.get("question_id") or "") for h in history}
    pool = [
        q
        for q in MCAT_QUESTION_BANK
        if q["id"] not in used_ids and (not section_filter or q["section_id"] == section_filter)
    ]
    if not pool:
        return None

    if not section_filter:
        counts = {s["id"]: 0 for s in MCAT_SECTIONS}
        for h in history:
            sid = str(h.get("section_id") or "")
            if sid in counts:
                counts[sid] += 1
        # Prioritize section with fewest questions answered so far
        pool.sort(key=lambda q: (counts.get(q["section_id"], 0), 0 if q.get("passage_id") else 1, q["id"]))
    else:
        pool.sort(key=lambda q: (0 if q.get("passage_id") else 1, q["id"]))

    return sanitize_mcat_question(pool[0])


def serialize_mcat_attempt(
    att: McatExamAttempt,
    next_question: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """Serialize an McatExamAttempt row to JSON."""
    return {
        "id": att.id,
        "mode": att.mode,
        "section_filter": att.section_filter,
        "status": att.status,
        "target_questions": att.target_questions,
        "questions_answered": att.questions_answered,
        "correct_count": att.correct_count,
        "scaled_total": att.scaled_total,
        "percentile": estimate_percentile(att.scaled_total) if att.questions_answered > 0 else 0,
        "section_scores": json.loads(att.section_scores_json or "{}"),
        "history": json.loads(att.history_json or "[]"),
        "next_question": next_question,
        "created_at": att.created_at.isoformat() if att.created_at else None,
        "completed_at": att.completed_at.isoformat() if att.completed_at else None,
    }


def compute_section_scores_from_history(history: list[dict[str, Any]]) -> tuple[dict[str, int], int]:
    """Compute per-section 118-132 scores and 472-528 composite total from attempt history."""
    stats = {s["id"]: [0, 0] for s in MCAT_SECTIONS}
    for h in history:
        sid = str(h.get("section_id") or "")
        if sid in stats:
            stats[sid][1] += 1
            if h.get("is_correct"):
                stats[sid][0] += 1
    scores = {sid: scale_section_score(c, t) for sid, (c, t) in stats.items()}
    return scores, sum(scores.values())


def compute_mcat_readiness(attempts: list[McatExamAttempt], cards: list[SrsCard]) -> dict[str, Any]:
    """Aggregate all completed/active MCAT practice history + SM-2 mastery into a 472-528 readiness profile."""
    sec_stats: dict[str, dict[str, int]] = {
        s["id"]: {"answered": 0, "correct": 0} for s in MCAT_SECTIONS
    }
    total_q = 0
    total_correct = 0
    for att in attempts:
        history = json.loads(att.history_json or "[]")
        for h in history:
            sid = str(h.get("section_id") or "")
            if sid in sec_stats:
                sec_stats[sid]["answered"] += 1
                total_q += 1
                if h.get("is_correct"):
                    sec_stats[sid]["correct"] += 1
                    total_correct += 1

    card_stats: dict[str, dict[str, int]] = {
        s["id"]: {"total": 0, "mastered": 0} for s in MCAT_SECTIONS
    }
    for c in cards:
        if c.unit_id in card_stats:
            card_stats[c.unit_id]["total"] += 1
            if c.repetitions >= 2:
                card_stats[c.unit_id]["mastered"] += 1

    section_rows: list[dict[str, Any]] = []
    composite = 0
    for s in MCAT_SECTIONS:
        sid = s["id"]
        answered = sec_stats[sid]["answered"]
        correct = sec_stats[sid]["correct"]
        acc_pct = round(100.0 * correct / answered, 1) if answered else 0.0
        scaled = scale_section_score(correct, answered)
        composite += scaled
        c_tot = card_stats[sid]["total"]
        c_mast = card_stats[sid]["mastered"]
        section_rows.append(
            {
                "id": sid,
                "code": s["code"],
                "title": s["title"],
                "color": s["color"],
                "answered": answered,
                "correct": correct,
                "accuracy_pct": acc_pct,
                "scaled_score": scaled if answered > 0 else 125,
                "cards_total": c_tot,
                "cards_mastered": c_mast,
                "linked_factories": s["linked_factories"],
            }
        )

    projected = composite if total_q > 0 else 0
    weakest = sorted(
        section_rows,
        key=lambda row: (row["answered"] == 0, row["scaled_score"], row["accuracy_pct"]),
    )[0]

    return {
        "projected_score": projected,
        "percentile": estimate_percentile(projected) if projected > 0 else 0,
        "target_benchmark": 515,
        "total_questions_answered": total_q,
        "overall_accuracy_pct": round(100.0 * total_correct / total_q, 1) if total_q else 0.0,
        "weakest_section_code": weakest["code"],
        "weakest_factories": weakest["linked_factories"],
        "sections": section_rows,
    }


def compute_lore_foundations(db: Session, section_rows: list[dict[str, Any]]) -> dict[str, Any]:
    """Compute live SRS mastery, due counts & completed lab steps for MCAT's 10 linked Lore/Forge studios."""
    linked_ids = [item["factory_id"] for item in MCAT_LORE_FOUNDATION_MAP]
    now_utc = datetime.now(timezone.utc)
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id.in_(linked_ids))).all()
    lab_rows = db.scalars(
        select(LabProgress).where(LabProgress.factory_id.in_(linked_ids), LabProgress.completed.is_(True))
    ).all()

    card_buckets: dict[str, dict[str, int]] = {
        fid: {"total": 0, "mastered": 0, "due": 0} for fid in linked_ids
    }
    for c in cards:
        b = card_buckets.get(c.factory_id)
        if not b:
            continue
        b["total"] += 1
        if c.state == "mastered" or c.interval_days >= 14 or c.repetitions >= 2:
            b["mastered"] += 1
        if _ensure_utc(c.due_at) <= now_utc:
            b["due"] += 1

    lab_counts: dict[str, int] = {fid: 0 for fid in linked_ids}
    for row in lab_rows:
        if row.factory_id in lab_counts:
            lab_counts[row.factory_id] += 1

    section_score_by_id = {s["id"]: (s["answered"] > 0, s["scaled_score"]) for s in section_rows}

    foundations: list[dict[str, Any]] = []
    for meta in MCAT_LORE_FOUNDATION_MAP:
        fid = meta["factory_id"]
        cb = card_buckets[fid]
        tot = cb["total"]
        mast = cb["mastered"]
        mastery_pct = round(100.0 * mast / tot, 1) if tot > 0 else 0.0
        foundations.append(
            {
                "factory_id": fid,
                "sections": list(meta["sections"]),
                "cards_total": tot,
                "cards_mastered": mast,
                "cards_due": cb["due"],
                "mastery_pct": mastery_pct,
                "labs_completed": lab_counts[fid],
                "recommended_tab": meta["recommended_tab"],
                "recommended_chapter": meta["recommended_chapter"],
                "recommended_label": meta["recommended_label"],
            }
        )

    def _priority_key(item: dict[str, Any]) -> tuple[int, float, int]:
        sampled_scores = [section_score_by_id[s][1] for s in item["sections"] if s in section_score_by_id and section_score_by_id[s][0]]
        min_sec = min(sampled_scores) if sampled_scores else 125
        return (min_sec, item["mastery_pct"], -item["cards_due"])

    prescription_queue = sorted(foundations, key=_priority_key)[:3]
    return {
        "lore_foundations": foundations,
        "prescription_queue": prescription_queue,
    }


def _peptide_net_charge(seq: str, ph: float) -> float:
    """Compute net electric charge of peptide sequence at a given pH."""
    # N-terminus (+1 when protonated) & C-terminus (-1 when deprotonated)
    n_charge = 1.0 / (1.0 + 10 ** (ph - 9.6))
    c_charge = -1.0 / (1.0 + 10 ** (2.2 - ph))
    total = n_charge + c_charge
    for ch in seq:
        if ch in _ACIDIC_SIDE_PKA:
            pka = _ACIDIC_SIDE_PKA[ch]
            total += -1.0 / (1.0 + 10 ** (pka - ph))
        elif ch in _BASIC_SIDE_PKA:
            pka = _BASIC_SIDE_PKA[ch]
            total += 1.0 / (1.0 + 10 ** (ph - pka))
    return total


def analyze_biochem_buffer(
    pka: float = 4.76,
    acid_m: float = 0.25,
    base_m: float = 0.25,
    ph_target: float = 7.4,
    peptide_seq: str = "DEKRH",
) -> dict[str, Any]:
    """Simulate Henderson-Hasselbalch buffers, peptide net charge, pI & gel electrophoresis."""
    pka_clamped = max(1.0, min(13.0, float(pka)))
    acid_clamped = max(0.01, min(2.0, float(acid_m)))
    base_clamped = max(0.01, min(2.0, float(base_m)))
    ph_clamped = max(1.0, min(13.0, float(ph_target)))

    ratio = base_clamped / acid_clamped
    buffer_ph = round(pka_clamped + math.log10(ratio), 3)
    in_buffer_zone = abs(buffer_ph - pka_clamped) <= 1.0

    cleaned = "".join(c for c in (peptide_seq or "DEKRH").upper() if c in _VALID_AA)[:24]
    if not cleaned:
        cleaned = "DEKRH"

    net_charge = round(_peptide_net_charge(cleaned, ph_clamped), 3)

    # Bisection for isoelectric point pI in [0, 14]
    lo, hi = 0.0, 14.0
    for _ in range(36):
        mid = 0.5 * (lo + hi)
        if _peptide_net_charge(cleaned, mid) > 0:
            lo = mid
        else:
            hi = mid
    pi_val = round(0.5 * (lo + hi), 2)

    if net_charge > 0.25:
        migration = "Cathode (-)"
        ion_exchange = "Binds Cation-Exchange resin (-); elutes first on Anion-Exchange"
    elif net_charge < -0.25:
        migration = "Anode (+)"
        ion_exchange = "Binds Anion-Exchange resin (+); elutes first on Cation-Exchange"
    else:
        migration = "Origin (Near pI)"
        ion_exchange = "Minimal net attraction on either ion-exchange resin"

    titration_curve = [
        {
            "ph": round(p, 1),
            "net_charge": round(_peptide_net_charge(cleaned, p), 3),
        }
        for p in [1.0 + 0.5 * i for i in range(25)]
    ]

    return {
        "pka": pka_clamped,
        "acid_m": acid_clamped,
        "base_m": base_clamped,
        "base_acid_ratio": round(ratio, 3),
        "buffer_ph": buffer_ph,
        "in_buffer_zone": in_buffer_zone,
        "ph_target": ph_clamped,
        "peptide_seq": cleaned,
        "peptide_length": len(cleaned),
        "net_charge": net_charge,
        "isoelectric_pi": pi_val,
        "gel_migration": migration,
        "ion_exchange_behavior": ion_exchange,
        "titration_curve": titration_curve,
        "summary": (
            f"Buffer sits at pH {buffer_ph:.2f} ({'inside' if in_buffer_zone else 'outside'} pKa±1 effective zone). "
            f"Peptide '{cleaned}' has pI ≈ {pi_val:.2f} and net charge {net_charge:+.2f} at pH {ph_clamped:.1f} -> migrates toward {migration}."
        ),
    }


def analyze_kinetics_physio(
    vmax: float = 100.0,
    km: float = 20.0,
    substrate_mm: float = 25.0,
    inhibitor_type: str = "none",
    ki_ratio: float = 1.5,
    delta_p_mmhg: float = 100.0,
    radius_factor: float = 1.0,
    length_factor: float = 1.0,
    viscosity_factor: float = 1.0,
    q_allele_freq: float = 0.02,
) -> dict[str, Any]:
    """Compute Michaelis-Menten/Lineweaver-Burk kinetics, Poiseuille r^4 flow & Hardy-Weinberg frequencies."""
    vmax_c = max(10.0, min(500.0, float(vmax)))
    km_c = max(1.0, min(200.0, float(km)))
    s_c = max(0.5, min(300.0, float(substrate_mm)))
    inh = (inhibitor_type or "none").lower().strip()
    if inh not in {"none", "competitive", "uncompetitive", "noncompetitive", "mixed"}:
        inh = "none"
    alpha = 1.0 + max(0.1, min(10.0, float(ki_ratio)))

    if inh == "none":
        alpha_e, alpha_es = 1.0, 1.0
        lb_note = "Uninhibited baseline: x-intercept = -1/Km, y-intercept = 1/Vmax."
    elif inh == "competitive":
        alpha_e, alpha_es = alpha, 1.0
        lb_note = "Competitive: binds free E only -> Km_app rises, Vmax unchanged (lines cross on y-axis)."
    elif inh == "uncompetitive":
        alpha_e, alpha_es = 1.0, alpha
        lb_note = "Uncompetitive: binds ES only -> Km_app & Vmax_app drop identically (parallel LB lines)."
    elif inh == "noncompetitive":
        alpha_e, alpha_es = alpha, alpha
        lb_note = "Pure Noncompetitive: binds E & ES equally -> Vmax_app drops, Km unchanged (lines cross on x-axis)."
    else:  # mixed
        alpha_e, alpha_es = alpha, 1.0 + (alpha - 1.0) * 0.55
        lb_note = "Mixed Inhibition: both Vmax_app and Km_app shift (lines cross in Quadrant II or III)."

    vmax_app = round(vmax_c / alpha_es, 2)
    km_app = round(km_c * (alpha_e / alpha_es), 2)
    v0_baseline = round(vmax_c * s_c / (km_c + s_c), 2)
    v0_inhibited = round(vmax_app * s_c / (km_app + s_c), 2)

    s_grid = [2.0, 5.0, 10.0, 20.0, 40.0, 80.0, 140.0, 220.0]
    mm_curve = [
        {
            "s": sv,
            "v_base": round(vmax_c * sv / (km_c + sv), 2),
            "v_inh": round(vmax_app * sv / (km_app + sv), 2),
        }
        for sv in s_grid
    ]

    r_f = max(0.25, min(2.5, float(radius_factor)))
    l_f = max(0.5, min(3.0, float(length_factor)))
    eta_f = max(0.5, min(3.0, float(viscosity_factor)))
    dp = max(20.0, min(200.0, float(delta_p_mmhg)))

    r_rel = round((eta_f * l_f) / (r_f ** 4), 3)
    q_rel = round((dp / 100.0) / r_rel, 3)

    q_freq = max(0.001, min(0.999, float(q_allele_freq)))
    p_freq = 1.0 - q_freq

    return {
        "inhibitor_type": inh,
        "vmax": vmax_c,
        "km": km_c,
        "vmax_app": vmax_app,
        "km_app": km_app,
        "v0_baseline": v0_baseline,
        "v0_inhibited": v0_inhibited,
        "lb_x_base": round(-1.0 / km_c, 4),
        "lb_y_base": round(1.0 / vmax_c, 4),
        "lb_x_inh": round(-1.0 / km_app, 4),
        "lb_y_inh": round(1.0 / vmax_app, 4),
        "lb_note": lb_note,
        "mm_curve": mm_curve,
        "poiseuille_resistance_rel": r_rel,
        "poiseuille_flow_rel": q_rel,
        "hw_p": round(p_freq, 4),
        "hw_q": round(q_freq, 4),
        "hw_p2_pct": round(100.0 * p_freq * p_freq, 2),
        "hw_2pq_pct": round(100.0 * 2.0 * p_freq * q_freq, 2),
        "hw_q2_pct": round(100.0 * q_freq * q_freq, 2),
    }


def evaluate_cars_passage(passage_id: str, answers: list[int]) -> dict[str, Any]:
    """Grade all 3 questions on a CARS passage with AAMC skill & trap diagnostics."""
    p = _CARS_BY_ID.get(passage_id)
    if not p:
        raise ValueError(f"Unknown CARS passage '{passage_id}'")
    qs = p["questions"]
    if len(answers) != len(qs):
        raise ValueError(f"Expected {len(qs)} answers for CARS passage '{passage_id}'")

    items: list[dict[str, Any]] = []
    skill_totals: dict[str, list[int]] = {}
    correct_total = 0
    for q, ans in zip(qs, answers):
        is_ok = int(ans) == int(q["correct_index"])
        if is_ok:
            correct_total += 1
        st = skill_totals.setdefault(q["skill"], [0, 0])
        st[1] += 1
        if is_ok:
            st[0] += 1
        items.append(
            {
                "question_id": q["id"],
                "skill": q["skill"],
                "selected_index": int(ans),
                "correct_index": q["correct_index"],
                "is_correct": is_ok,
                "explanation": q["explanation"],
                "trap_pattern": q["trap_pattern"],
            }
        )

    return {
        "passage_id": p["id"],
        "title": p["title"],
        "correct_count": correct_total,
        "total_count": len(qs),
        "accuracy_pct": round(100.0 * correct_total / len(qs), 1),
        "main_idea": p["main_idea"],
        "author_tone": p["author_tone"],
        "skill_breakdown": {k: {"correct": v[0], "total": v[1]} for k, v in skill_totals.items()},
        "items": items,
    }
