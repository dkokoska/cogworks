"""Persistence, AI forging, bias detection, and snapshot exports for Decision & Argument Forge."""

from __future__ import annotations

import json
import re
import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, _extract_json_block, generate_text
from app.factories.decision.data import STARTER_DECISION_CASE, STARTER_THINKING_PIPELINE
from app.factories.decision.models import DecisionCase, ThinkingPipelineDossier


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.strip().lower()).strip("-")
    return s[:80] or f"case-{uuid.uuid4().hex[:6]}"


def _loads_json(raw: str, default: Any) -> Any:
    try:
        return json.loads(raw) if raw else default
    except Exception:
        return default


def serialize_case(row: DecisionCase) -> dict[str, Any]:
    return {
        "id": row.id,
        "slug": row.slug,
        "title": row.title,
        "case_type": row.case_type,
        "context_text": row.context_text,
        "proposed_action": row.proposed_action,
        "is_builtin": row.is_builtin,
        "steelman": _loads_json(row.steelman_json, {}),
        "biases": _loads_json(row.biases_json, []),
        "premortem": _loads_json(row.premortem_json, []),
        "base_rate": _loads_json(row.base_rate_json, {}),
        "verdict": row.verdict,
        "confidence_pct": row.confidence_pct,
        "decision_status": getattr(row, "decision_status", "open") or "open",
        "journal": _loads_json(getattr(row, "journal_json", "{}"), {}),
        "ev_model": _loads_json(getattr(row, "ev_model_json", "{}"), {}),
        "model_used": row.model_used,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def seed_decision_data(db: Session, force: bool = False) -> None:
    existing = db.scalar(select(DecisionCase).where(DecisionCase.slug == STARTER_DECISION_CASE["slug"]))
    if existing and force:
        db.delete(existing)
        db.commit()
        existing = None
    if not existing:
        row = DecisionCase(
            slug=STARTER_DECISION_CASE["slug"],
            title=STARTER_DECISION_CASE["title"],
            case_type=STARTER_DECISION_CASE["case_type"],
            context_text=STARTER_DECISION_CASE["context_text"],
            proposed_action=STARTER_DECISION_CASE["proposed_action"],
            is_builtin=True,
            steelman_json=json.dumps(STARTER_DECISION_CASE["steelman"]),
            biases_json=json.dumps(STARTER_DECISION_CASE["biases"]),
            premortem_json=json.dumps(STARTER_DECISION_CASE["premortem"]),
            base_rate_json=json.dumps(STARTER_DECISION_CASE["base_rate"]),
            verdict=STARTER_DECISION_CASE["verdict"],
            confidence_pct=STARTER_DECISION_CASE["confidence_pct"],
            model_used=STARTER_DECISION_CASE["model_used"],
        )
        db.add(row)
        db.commit()
    seed_thinking_pipelines(db, force=force)


def serialize_pipeline(row: ThinkingPipelineDossier) -> dict[str, Any]:
    return {
        "id": row.id,
        "slug": row.slug,
        "title": row.title,
        "problem_statement": row.problem_statement,
        "proposed_action": row.proposed_action,
        "domain": row.domain,
        "is_builtin": row.is_builtin,
        "current_step": row.current_step,
        "status": row.status,
        "lens1_systems": _loads_json(row.lens1_systems_json, {}),
        "lens2_biases": _loads_json(row.lens2_biases_json, {}),
        "lens3_steelman": _loads_json(row.lens3_steelman_json, {}),
        "lens4_feynman": _loads_json(row.lens4_feynman_json, {}),
        "model_used": row.model_used,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def seed_thinking_pipelines(db: Session, force: bool = False) -> None:
    existing = db.scalar(
        select(ThinkingPipelineDossier).where(ThinkingPipelineDossier.slug == STARTER_THINKING_PIPELINE["slug"])
    )
    if existing and not force:
        return
    if existing and force:
        db.delete(existing)
        db.commit()
    row = ThinkingPipelineDossier(
        slug=STARTER_THINKING_PIPELINE["slug"],
        title=STARTER_THINKING_PIPELINE["title"],
        problem_statement=STARTER_THINKING_PIPELINE["problem_statement"],
        proposed_action=STARTER_THINKING_PIPELINE["proposed_action"],
        domain=STARTER_THINKING_PIPELINE["domain"],
        is_builtin=True,
        current_step=int(STARTER_THINKING_PIPELINE["current_step"]),
        status=str(STARTER_THINKING_PIPELINE["status"]),
        lens1_systems_json=json.dumps(STARTER_THINKING_PIPELINE["lens1_systems"]),
        lens2_biases_json=json.dumps(STARTER_THINKING_PIPELINE["lens2_biases"]),
        lens3_steelman_json=json.dumps(STARTER_THINKING_PIPELINE["lens3_steelman"]),
        lens4_feynman_json=json.dumps(STARTER_THINKING_PIPELINE["lens4_feynman"]),
        model_used=str(STARTER_THINKING_PIPELINE["model_used"]),
    )
    db.add(row)
    db.commit()


def _heuristic_pipeline_lenses(title: str, problem_statement: str, proposed_action: str, domain: str) -> dict[str, Any]:
    action_label = proposed_action.strip() or title.strip()
    low = f"{title} {problem_statement} {proposed_action}".lower()
    detected_biases: list[str] = []
    if any(w in low for w in ("already spent", "years", "sunk", "invested")):
        detected_biases.append("Sunk Cost Pull: Weigh future marginal cost vs. benefits rather than past investment.")
    if any(w in low for w in ("everyone", "always", "never", "obvious")):
        detected_biases.append("Overconfidence / Quantifier Sweep: Replace 'always/obvious' with calibrated base-rate odds.")
    if not detected_biases:
        detected_biases.append("Confirmation Framing: Seek one strong disconfirming case before locking direction.")
    detected_biases.append("Planning Fallacy: Double-check hidden coordination delays and switching friction.")

    return {
        "lens1_systems": {
            "stocks": f"Core capacities, team focus, and trust reserves shaped by {domain} constraints.",
            "delays": "Watch for 4-to-12-week feedback lags between launching the move and seeing side effects.",
            "archetype": "Fixes That Fail / Worse Before Better",
            "leverage_point": "#6 Information Flows & #5 Decision Rules — add fast leading indicators before scaling commitment.",
            "ripples_1st": f"Immediate execution step for '{action_label}' shifts short-term workload and attention.",
            "ripples_2nd": "Adjacent stakeholders adjust behavior around the new incentives and constraints.",
            "ripples_3rd": "Compound lock-in: check whether this keeps future options open (two-way door) or closes them.",
            "notes": "",
        },
        "lens2_biases": {
            "biases": detected_biases,
            "causal_check": "Test whether observed symptoms share a common hidden confounder rather than direct cause-effect.",
            "falsifier": f"Define one measurable threshold within 30 days that would prove '{action_label}' is underperforming.",
            "notes": "",
        },
        "lens3_steelman": {
            "for_case": f"Charitable case FOR '{action_label}': Directly addresses '{title}' and unlocks measurable momentum.",
            "against_case": f"Charitable case AGAINST '{action_label}': Opportunity cost, hidden delay loops, and coordination overhead.",
            "crux": "Isolate the single uncertain assumption that swings Expected Value most — test it cheaply first.",
            "premortem": "Imagine 6 months ahead this failed: most likely culprit is unmeasured delay or brittle handoffs.",
            "verdict": f"Run a reversible pilot on '{action_label}' with pre-committed stop/continue metrics.",
            "notes": "",
        },
        "lens4_feynman": {
            "plain_summary": (
                f"In plain terms, '{title}' comes down to testing '{action_label}' safely without betting the farm on unverified assumptions."
            ),
            "analogy": "Stress-testing a bridge with measured sensor trucks before opening all eight lanes at rush hour.",
            "jargon_stripped": "State the core trade-off, single decisive test, and fallback plan in under four sentences.",
            "action_checklist": [
                "Verify baseline telemetry and write down the 30-day falsifier",
                "Run a reversible pilot slice before committing full resources",
                "Review 2nd-order stakeholder ripples after Week 2",
            ],
            "notes": "",
        },
    }


def list_cases(db: Session) -> list[dict[str, Any]]:
    seed_decision_data(db)
    rows = db.scalars(select(DecisionCase).order_by(DecisionCase.is_builtin.desc(), DecisionCase.id.desc())).all()
    return [serialize_case(r) for r in rows]


def _heuristic_forge_payload(title: str, case_type: str, context_text: str, proposed_action: str) -> dict[str, Any]:
    low = f"{title} {context_text} {proposed_action}".lower()
    biases: list[dict[str, Any]] = []
    if any(w in low for w in ("already spent", "invested", "years", "can't quit", "sunk")):
        biases.append(
            {
                "name": "Sunk Cost Fallacy",
                "severity": "high",
                "evidence": "Past irreversible time or money may be pulling focus away from forward-looking expected value.",
                "lore_factory_id": "economics",
                "lore_tab": "market-lab",
                "lore_title": "Marginal Cost & Sunk Cost (Economics)",
            }
        )
    if any(w in low for w in ("everyone", "always", "never", "guaranteed", "obviously")):
        biases.append(
            {
                "name": "Overconfidence / Universal Quantifier Trap",
                "severity": "medium",
                "evidence": "Absolute words ('always', 'guaranteed', 'everyone') often mask base-rate variance.",
                "lore_factory_id": "logic",
                "lore_tab": "truth-lab",
                "lore_title": "Counterexamples & Calibration (Logic)",
            }
        )
    if not biases:
        biases.append(
            {
                "name": "Confirmation & Framing Salience",
                "severity": "medium",
                "evidence": "The narrative emphasizes vivid upside or fear; test base rates from outside the immediate story.",
                "lore_factory_id": "cogpsych",
                "lore_tab": "bias-lab",
                "lore_title": "Cognitive Bias Arena (CogPsych)",
            }
        )
    biases.append(
        {
            "name": "Base-Rate Neglect Check",
            "severity": "medium",
            "evidence": "Separate inside-view enthusiasm from historical completion/success rates in comparable cases.",
            "lore_factory_id": "probstats",
            "lore_tab": "bayes-lab",
            "lore_title": "Bayesian Base Rates (ProbStats)",
        }
    )

    return {
        "steelman": {
            "for_case": (
                f"Best charitable case FOR '{proposed_action or title}': Captures meaningful upside, builds optionality, "
                "and aligns with the core constraints stated in the scenario."
            ),
            "against_case": (
                f"Best charitable case AGAINST '{proposed_action or title}': Execution friction, hidden opportunity costs, "
                "or unstated second-order side effects could outweigh expected gains if reversibility is lower than assumed."
            ),
            "crux": (
                "Identify the single decisive variable that shifts your Bayesian posterior by 20+ points—and run a tiny probe first."
            ),
        },
        "biases": biases,
        "premortem": [
            {
                "failure_mode": "Optimistic Timeline / Hidden Switching Cost",
                "probability_pct": 30,
                "impact": "Medium",
                "mitigation": "Cap downside with a pre-agreed checkpoint or time-boxed trial.",
            },
            {
                "failure_mode": "Missing Counter-Evidence or Second-Order Effect",
                "probability_pct": 25,
                "impact": "High",
                "mitigation": "Write one falsifiable condition that would make you reverse course early.",
            },
        ],
        "base_rate": {
            "reference_class": f"Comparable real-world '{case_type}' choices with similar constraints",
            "prior_pct": 52,
            "evidence_lr": 1.35,
            "notes": "Connect local Ollama or Gemini to calibrate historical reference-class odds automatically.",
        },
        "verdict": f"Probe with a reversible milestone before locking in '{proposed_action or title}'.",
        "confidence_pct": 62,
        "model_used": "offline-forge",
    }


def forge_decision_case(
    db: Session,
    title: str,
    case_type: str,
    context_text: str,
    proposed_action: str = "",
) -> dict[str, Any]:
    clean_title = title.strip()[:180]
    clean_ctx = context_text.strip()[:8000]
    if not clean_title or not clean_ctx:
        raise ValueError("Title and scenario/claim context are required.")

    slug_base = _slugify(clean_title)
    slug = slug_base
    if db.scalar(select(DecisionCase).where(DecisionCase.slug == slug)):
        slug = f"{slug_base}-{uuid.uuid4().hex[:4]}"

    payload = _heuristic_forge_payload(clean_title, case_type, clean_ctx, proposed_action)

    system_prompt = (
        "You are CogWorks Decision & Argument Forge, combining Logic, Rhetoric, Economics (incentives/opportunity cost), "
        "and Cognitive Psychology (biases & base rates). Respond ONLY with valid JSON containing keys: "
        "steelman ({for_case, against_case, crux}), biases (list of {name, severity: 'low'|'medium'|'high', evidence, "
        "lore_factory_id in ['cogpsych','logic','economics','rhetoric','probstats'], lore_tab, lore_title}), "
        "premortem (list of {failure_mode, probability_pct: int, impact: 'Low'|'Medium'|'High', mitigation}), "
        "base_rate ({reference_class, prior_pct: int, evidence_lr: float, notes}), verdict (str), confidence_pct (int)."
    )
    user_prompt = (
        f"Title: {clean_title}\nType: {case_type}\n"
        f"Proposed Action / Claim: {proposed_action.strip() or 'Evaluate both sides objectively'}\n"
        f"Context:\n{clean_ctx}"
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.3)
        parsed = _extract_json_block(raw)
        if parsed and isinstance(parsed.get("steelman"), dict):
            payload["model_used"] = model_used
            for k in ("steelman", "biases", "premortem", "base_rate", "verdict", "confidence_pct"):
                if parsed.get(k) is not None:
                    payload[k] = parsed[k]
    except AiUnavailableError:
        pass

    row = DecisionCase(
        slug=slug,
        title=clean_title,
        case_type=(case_type or "decision")[:40],
        context_text=clean_ctx,
        proposed_action=proposed_action.strip()[:260],
        is_builtin=False,
        steelman_json=json.dumps(payload["steelman"]),
        biases_json=json.dumps(payload["biases"]),
        premortem_json=json.dumps(payload["premortem"]),
        base_rate_json=json.dumps(payload["base_rate"]),
        verdict=str(payload.get("verdict") or ""),
        confidence_pct=max(5, min(99, int(payload.get("confidence_pct") or 65))),
        model_used=str(payload.get("model_used") or "offline-forge"),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_case(row)


def delete_case(db: Session, case_id: int) -> None:
    row = db.get(DecisionCase, case_id)
    if not row:
        raise ValueError(f"Decision case #{case_id} not found")
    if row.is_builtin:
        raise ValueError("Built-in starter case cannot be deleted.")
    db.delete(row)
    db.commit()


def update_case(db: Session, case_id: int, updates: dict[str, Any]) -> dict[str, Any]:
    """Update editable fields, decision status, Decision Journal, or persisted EV model."""
    row = db.get(DecisionCase, case_id)
    if not row:
        raise ValueError(f"Decision case #{case_id} not found")

    if "title" in updates and str(updates["title"] or "").strip():
        row.title = str(updates["title"]).strip()[:180]
    if "proposed_action" in updates and updates["proposed_action"] is not None:
        row.proposed_action = str(updates["proposed_action"]).strip()[:260]
    if "verdict" in updates and updates["verdict"] is not None:
        row.verdict = str(updates["verdict"]).strip()
    if "confidence_pct" in updates and updates["confidence_pct"] is not None:
        row.confidence_pct = max(1, min(99, int(updates["confidence_pct"])))

    if isinstance(updates.get("steelman"), dict):
        cur_sm = _loads_json(row.steelman_json, {})
        incoming = updates["steelman"]
        next_sm = {
            "for_case": str(incoming.get("for_case", cur_sm.get("for_case", ""))).strip(),
            "against_case": str(incoming.get("against_case", cur_sm.get("against_case", ""))).strip(),
            "crux": str(incoming.get("crux", cur_sm.get("crux", ""))).strip(),
        }
        row.steelman_json = json.dumps(next_sm)

    if isinstance(updates.get("base_rate"), dict):
        cur_br = _loads_json(row.base_rate_json, {})
        row.base_rate_json = json.dumps({**cur_br, **updates["base_rate"]})

    if "decision_status" in updates and updates["decision_status"] in {"open", "decided", "reviewed"}:
        row.decision_status = str(updates["decision_status"])

    if isinstance(updates.get("journal"), dict):
        cur_j = _loads_json(getattr(row, "journal_json", "{}"), {})
        inc_j = updates["journal"]
        next_j = {
            "chosen_action": str(inc_j.get("chosen_action", cur_j.get("chosen_action", ""))).strip()[:400],
            "reversal_trigger": str(inc_j.get("reversal_trigger", cur_j.get("reversal_trigger", ""))).strip()[:400],
            "review_date": str(inc_j.get("review_date", cur_j.get("review_date", ""))).strip()[:32],
            "outcome_notes": str(inc_j.get("outcome_notes", cur_j.get("outcome_notes", ""))).strip()[:4000],
            "outcome_rating": str(inc_j.get("outcome_rating", cur_j.get("outcome_rating", ""))).strip()[:32],
        }
        row.journal_json = json.dumps(next_j)

    if isinstance(updates.get("ev_model"), dict):
        ev_inc = updates["ev_model"]
        row.ev_model_json = json.dumps(ev_inc)
        cur_br = _loads_json(row.base_rate_json, {})
        if ev_inc.get("prior_pct") is not None:
            cur_br["prior_pct"] = float(ev_inc["prior_pct"])
        if ev_inc.get("evidence_lr") is not None:
            cur_br["evidence_lr"] = float(ev_inc["evidence_lr"])
        row.base_rate_json = json.dumps(cur_br)

    db.commit()
    db.refresh(row)
    return serialize_case(row)


def promote_case_to_pipeline(db: Session, case_id: int) -> dict[str, Any]:
    """Promote a forged DecisionCase into a seeded 4-Lens ThinkingPipelineDossier."""
    row = db.get(DecisionCase, case_id)
    if not row:
        raise ValueError(f"Decision case #{case_id} not found")

    slug_base = _slugify(row.title)
    slug = slug_base
    if db.scalar(select(ThinkingPipelineDossier).where(ThinkingPipelineDossier.slug == slug)):
        slug = f"{slug_base}-{uuid.uuid4().hex[:4]}"

    seeded = _heuristic_pipeline_lenses(row.title, row.context_text, row.proposed_action, row.case_type or "general")
    biases_raw = _loads_json(row.biases_json, [])
    steelman_raw = _loads_json(row.steelman_json, {})
    premortem_raw = _loads_json(row.premortem_json, [])

    if biases_raw:
        seeded["lens2_biases"]["biases"] = [
            f"{b.get('name', 'Bias')}: {b.get('evidence', '')}".strip(": ")
            for b in biases_raw[:5]
            if isinstance(b, dict)
        ] or seeded["lens2_biases"]["biases"]

    if isinstance(steelman_raw, dict):
        for key in ("for_case", "against_case", "crux"):
            if steelman_raw.get(key):
                seeded["lens3_steelman"][key] = str(steelman_raw[key])
    if row.verdict:
        seeded["lens3_steelman"]["verdict"] = row.verdict
        seeded["lens4_feynman"]["plain_summary"] = row.verdict
    if premortem_raw and isinstance(premortem_raw[0], dict):
        p0 = premortem_raw[0]
        seeded["lens3_steelman"]["premortem"] = (
            f"{p0.get('failure_mode', '')} ({p0.get('probability_pct', '')}%): {p0.get('mitigation', '')}"
        ).strip()

    pipeline = ThinkingPipelineDossier(
        slug=slug,
        title=row.title[:200],
        problem_statement=row.context_text[:12000],
        proposed_action=row.proposed_action[:280],
        domain=(row.case_type or "decision")[:64],
        is_builtin=False,
        current_step=1,
        status="in_progress",
        lens1_systems_json=json.dumps(seeded["lens1_systems"]),
        lens2_biases_json=json.dumps(seeded["lens2_biases"]),
        lens3_steelman_json=json.dumps(seeded["lens3_steelman"]),
        lens4_feynman_json=json.dumps(seeded["lens4_feynman"]),
        model_used=row.model_used or "promoted-forge",
    )
    db.add(pipeline)
    db.commit()
    db.refresh(pipeline)
    return serialize_pipeline(pipeline)


def send_case_to_scoop(db: Session, case_id: int, issue_id: int | None = None) -> dict[str, Any]:
    """Export a forged DecisionCase into Scoop Publishing Studio as a draft Decision Memo story."""
    from app.factories.scoop.constants import _count_words
    from app.factories.scoop.models import ScoopIssue, ScoopStory
    from app.factories.scoop.service import seed_scoop_starter_issue

    row = db.get(DecisionCase, case_id)
    if not row:
        raise ValueError(f"Decision case #{case_id} not found")
    seed_scoop_starter_issue(db)

    target_issue = db.get(ScoopIssue, issue_id) if issue_id else None
    if not target_issue:
        target_issue = db.scalar(select(ScoopIssue).order_by(ScoopIssue.updated_at.desc(), ScoopIssue.id.desc()))
    if not target_issue:
        raise ValueError("No Scoop issue available to receive memo.")

    sm = _loads_json(row.steelman_json, {})
    biases = _loads_json(row.biases_json, [])
    premortem = _loads_json(row.premortem_json, [])
    journal = _loads_json(getattr(row, "journal_json", "{}"), {})

    sections = [
        f"## Context & Proposed Action\n\n{row.context_text}\n\n**Proposed Action:** {row.proposed_action or 'Under evaluation'}",
        f"## Verdict & Calibration\n\n**Status:** {(getattr(row, 'decision_status', 'open') or 'open').title()} · **Confidence:** {row.confidence_pct}%\n\n{row.verdict}",
        f"## Steelman & Decisive Crux\n\n- **Best Case For:** {sm.get('for_case', '')}\n- **Best Case Against:** {sm.get('against_case', '')}\n- **Decisive Crux:** {sm.get('crux', '')}",
    ]
    if biases:
        sections.append(
            "## Bias & Fallacy Radar\n\n"
            + "\n".join(f"- **{b.get('name', '')} ({b.get('severity', '')}):** {b.get('evidence', '')}" for b in biases if isinstance(b, dict))
        )
    if premortem:
        sections.append(
            "## Pre-Mortem Failure Matrix\n\n"
            + "\n".join(
                f"- **{p.get('failure_mode', '')} ({p.get('probability_pct', '')}% · {p.get('impact', '')}):** {p.get('mitigation', '')}"
                for p in premortem
                if isinstance(p, dict)
            )
        )
    if isinstance(journal, dict) and any(journal.get(k) for k in ("chosen_action", "reversal_trigger", "outcome_notes")):
        sections.append(
            f"## Decision Journal\n\n- **Chosen Action:** {journal.get('chosen_action', '—')}\n- **Reversal Trigger:** {journal.get('reversal_trigger', '—')}\n- **Review Date:** {journal.get('review_date', '—')}\n- **Outcome Retrospective:** {journal.get('outcome_notes', 'Pending review')}"
        )

    body = "\n\n".join(sections).strip()
    next_pos = len(target_issue.stories or [])
    story = ScoopStory(
        issue_id=target_issue.id,
        section_id=None,
        source_kind="external",
        slot="feature",
        position=next_pos,
        kicker="DECISION MEMO",
        headline=row.title[:240],
        subhead=(row.verdict or row.proposed_action or sm.get("crux") or "")[:320],
        byline="Decision & Argument Forge",
        pull_quote=str(sm.get("crux") or row.verdict or "")[:320],
        body=body,
        editorial_status="draft",
        word_count=_count_words(body),
    )
    db.add(story)
    db.commit()
    db.refresh(story)
    return {
        "ok": True,
        "issue_id": target_issue.id,
        "story_id": story.id,
        "headline": story.headline,
        "masthead": target_issue.masthead,
    }


def get_decision_summary_metrics(db: Session) -> dict[str, Any]:
    seed_decision_data(db)
    rows = db.scalars(select(DecisionCase)).all()
    pipelines = db.scalars(select(ThinkingPipelineDossier)).all()
    return {"cases": len(rows), "pipelines": len(pipelines)}


def list_pipelines(db: Session) -> list[dict[str, Any]]:
    seed_thinking_pipelines(db)
    rows = db.scalars(
        select(ThinkingPipelineDossier).order_by(ThinkingPipelineDossier.is_builtin.desc(), ThinkingPipelineDossier.id.desc())
    ).all()
    return [serialize_pipeline(r) for r in rows]


def create_pipeline(
    db: Session,
    title: str,
    problem_statement: str,
    proposed_action: str = "",
    domain: str = "general",
) -> dict[str, Any]:
    clean_title = title.strip()[:200]
    clean_problem = problem_statement.strip()[:12000]
    if not clean_title or not clean_problem:
        raise ValueError("Title and problem statement are required.")
    clean_domain = (domain.strip() or "general")[:64]
    clean_action = proposed_action.strip()[:280]

    slug_base = _slugify(clean_title)
    slug = slug_base
    if db.scalar(select(ThinkingPipelineDossier).where(ThinkingPipelineDossier.slug == slug)):
        slug = f"{slug_base}-{uuid.uuid4().hex[:4]}"

    seeded = _heuristic_pipeline_lenses(clean_title, clean_problem, clean_action, clean_domain)
    row = ThinkingPipelineDossier(
        slug=slug,
        title=clean_title,
        problem_statement=clean_problem,
        proposed_action=clean_action,
        domain=clean_domain,
        is_builtin=False,
        current_step=1,
        status="in_progress",
        lens1_systems_json=json.dumps(seeded["lens1_systems"]),
        lens2_biases_json=json.dumps(seeded["lens2_biases"]),
        lens3_steelman_json=json.dumps(seeded["lens3_steelman"]),
        lens4_feynman_json=json.dumps(seeded["lens4_feynman"]),
        model_used="offline-pipeline",
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_pipeline(row)


def update_pipeline(db: Session, dossier_id: int, updates: dict[str, Any]) -> dict[str, Any]:
    row = db.get(ThinkingPipelineDossier, dossier_id)
    if not row:
        raise ValueError(f"Thinking pipeline dossier #{dossier_id} not found.")
    if "title" in updates and str(updates["title"]).strip():
        row.title = str(updates["title"]).strip()[:200]
    if "problem_statement" in updates and str(updates["problem_statement"]).strip():
        row.problem_statement = str(updates["problem_statement"]).strip()[:12000]
    if "proposed_action" in updates and updates["proposed_action"] is not None:
        row.proposed_action = str(updates["proposed_action"]).strip()[:280]
    if "domain" in updates and str(updates["domain"]).strip():
        row.domain = str(updates["domain"]).strip()[:64]
    if "current_step" in updates and updates["current_step"] is not None:
        row.current_step = max(1, min(4, int(updates["current_step"])))
    if "status" in updates and updates["status"] in {"in_progress", "completed"}:
        row.status = str(updates["status"])

    lens_map = {
        "lens1_systems": "lens1_systems_json",
        "lens2_biases": "lens2_biases_json",
        "lens3_steelman": "lens3_steelman_json",
        "lens4_feynman": "lens4_feynman_json",
    }
    for key, col_name in lens_map.items():
        if key in updates and isinstance(updates[key], dict):
            setattr(row, col_name, json.dumps(updates[key]))

    db.commit()
    db.refresh(row)
    return serialize_pipeline(row)


def synthesize_pipeline_lens(db: Session, dossier_id: int, lens: str = "all") -> dict[str, Any]:
    row = db.get(ThinkingPipelineDossier, dossier_id)
    if not row:
        raise ValueError(f"Thinking pipeline dossier #{dossier_id} not found.")

    heuristic = _heuristic_pipeline_lenses(row.title, row.problem_statement, row.proposed_action, row.domain)
    cur_l1 = _loads_json(row.lens1_systems_json, heuristic["lens1_systems"])
    cur_l2 = _loads_json(row.lens2_biases_json, heuristic["lens2_biases"])
    cur_l3 = _loads_json(row.lens3_steelman_json, heuristic["lens3_steelman"])
    cur_l4 = _loads_json(row.lens4_feynman_json, heuristic["lens4_feynman"])

    system_prompt = (
        "You are CogWorks Multi-Lens Thinking Architect combining Systems Thinking, Formal Logic/Bias Audit, "
        "Steelman/Pre-Mortem Decision Analysis, and Feynman Plain-English Synthesis. Return ONLY valid JSON with keys "
        "'lens1_systems' ({stocks, delays, archetype, leverage_point, ripples_1st, ripples_2nd, ripples_3rd, notes}), "
        "'lens2_biases' ({biases: [str], causal_check, falsifier, notes}), "
        "'lens3_steelman' ({for_case, against_case, crux, premortem, verdict, notes}), "
        "'lens4_feynman' ({plain_summary, analogy, jargon_stripped, action_checklist: [str], notes})."
    )
    user_prompt = (
        f"Title: {row.title}\nDomain: {row.domain}\n"
        f"Proposed Action: {row.proposed_action or 'Evaluate options'}\n"
        f"Problem:\n{row.problem_statement}\n"
        f"Focus lens: {lens}\n"
        f"Current draft:\n{json.dumps({'lens1_systems': cur_l1, 'lens2_biases': cur_l2, 'lens3_steelman': cur_l3, 'lens4_feynman': cur_l4})}"
    )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.35)
        parsed = _extract_json_block(raw)
        if parsed and isinstance(parsed, dict):
            row.model_used = model_used
            if isinstance(parsed.get("lens1_systems"), dict) and lens in {"all", "lens1", "lens1_systems"}:
                row.lens1_systems_json = json.dumps({**cur_l1, **parsed["lens1_systems"]})
            if isinstance(parsed.get("lens2_biases"), dict) and lens in {"all", "lens2", "lens2_biases"}:
                row.lens2_biases_json = json.dumps({**cur_l2, **parsed["lens2_biases"]})
            if isinstance(parsed.get("lens3_steelman"), dict) and lens in {"all", "lens3", "lens3_steelman"}:
                row.lens3_steelman_json = json.dumps({**cur_l3, **parsed["lens3_steelman"]})
            if isinstance(parsed.get("lens4_feynman"), dict) and lens in {"all", "lens4", "lens4_feynman"}:
                row.lens4_feynman_json = json.dumps({**cur_l4, **parsed["lens4_feynman"]})
    except AiUnavailableError:
        if lens in {"all", "lens1", "lens1_systems"}:
            row.lens1_systems_json = json.dumps({**heuristic["lens1_systems"], **cur_l1})
        if lens in {"all", "lens2", "lens2_biases"}:
            row.lens2_biases_json = json.dumps({**heuristic["lens2_biases"], **cur_l2})
        if lens in {"all", "lens3", "lens3_steelman"}:
            row.lens3_steelman_json = json.dumps({**heuristic["lens3_steelman"], **cur_l3})
        if lens in {"all", "lens4", "lens4_feynman"}:
            row.lens4_feynman_json = json.dumps({**heuristic["lens4_feynman"], **cur_l4})

    db.commit()
    db.refresh(row)
    return serialize_pipeline(row)


def compile_pipeline_markdown(dossier: dict[str, Any]) -> str:
    l1 = dossier.get("lens1_systems") or {}
    l2 = dossier.get("lens2_biases") or {}
    l3 = dossier.get("lens3_steelman") or {}
    l4 = dossier.get("lens4_feynman") or {}
    checklist = "\n".join(f"- {c}" for c in (l4.get("action_checklist") or []))
    biases = "\n".join(f"- {b}" for b in (l2.get("biases") or []))
    return "\n\n".join(
        p
        for p in [
            f"## Context & Proposed Move\n\n{dossier.get('problem_statement', '').strip()}\n\n**Proposed Action:** {dossier.get('proposed_action') or 'Under evaluation'}",
            f"## 1. Systems Loops, Leverage & Ripples\n\n- **Stocks:** {l1.get('stocks', '')}\n- **Delays:** {l1.get('delays', '')}\n- **Archetype:** {l1.get('archetype', '')}\n- **Leverage Point:** {l1.get('leverage_point', '')}\n- **1st / 2nd / 3rd-Order Ripples:** {l1.get('ripples_1st', '')} -> {l1.get('ripples_2nd', '')} -> {l1.get('ripples_3rd', '')}",
            f"## 2. Bias & Causal Logic Audit\n\n{biases}\n\n- **Causal Check:** {l2.get('causal_check', '')}\n- **Falsifier:** {l2.get('falsifier', '')}",
            f"## 3. Steelman, Decisive Crux & Pre-Mortem\n\n- **Steelman For:** {l3.get('for_case', '')}\n- **Steelman Against:** {l3.get('against_case', '')}\n- **The Crux:** {l3.get('crux', '')}\n- **Pre-Mortem Failure Mode:** {l3.get('premortem', '')}\n- **Verdict:** {l3.get('verdict', '')}",
            f"## 4. Feynman 1-Page Executive Brief\n\n{l4.get('plain_summary', '')}\n\n> **Analogy:** {l4.get('analogy', '')}\n\n### Next Action Checklist\n\n{checklist}",
        ]
        if p.strip()
    )


def send_pipeline_to_scoop(db: Session, dossier_id: int, issue_id: int | None = None) -> dict[str, Any]:
    from app.factories.scoop.constants import _count_words
    from app.factories.scoop.models import ScoopIssue, ScoopStory
    from app.factories.scoop.service import seed_scoop_starter_issue

    row = db.get(ThinkingPipelineDossier, dossier_id)
    if not row:
        raise ValueError(f"Thinking pipeline dossier #{dossier_id} not found.")
    seed_scoop_starter_issue(db)

    target_issue = db.get(ScoopIssue, issue_id) if issue_id else None
    if not target_issue:
        target_issue = db.scalar(select(ScoopIssue).order_by(ScoopIssue.updated_at.desc(), ScoopIssue.id.desc()))
    if not target_issue:
        raise ValueError("No Scoop issue available to receive brief.")

    dossier_data = serialize_pipeline(row)
    body = compile_pipeline_markdown(dossier_data)
    next_pos = len(target_issue.stories or [])
    l3 = dossier_data["lens3_steelman"]
    story = ScoopStory(
        issue_id=target_issue.id,
        section_id=None,
        source_kind="external",
        slot="feature",
        position=next_pos,
        kicker="THINKING BRIEF",
        headline=row.title[:240],
        subhead=(row.proposed_action or l3.get("crux") or "")[:320],
        byline="CogWorks Thinking Pipeline",
        pull_quote=str(l3.get("verdict") or l3.get("crux") or "")[:320],
        body=body,
        editorial_status="ready",
        word_count=_count_words(body),
    )
    db.add(story)
    db.commit()
    db.refresh(story)
    return {
        "ok": True,
        "issue_id": target_issue.id,
        "story_id": story.id,
        "headline": story.headline,
        "masthead": target_issue.masthead,
    }


def send_pipeline_to_inkwell(db: Session, dossier_id: int) -> dict[str, Any]:
    from app.factories.inkwell.models import InkwellRubric, InkwellSubmission
    from app.factories.inkwell.router import seed_inkwell_data

    row = db.get(ThinkingPipelineDossier, dossier_id)
    if not row:
        raise ValueError(f"Thinking pipeline dossier #{dossier_id} not found.")
    seed_inkwell_data(db)

    rubrics = db.scalars(select(InkwellRubric)).all()
    rubric = next((r for r in rubrics if "argument" in r.id.lower() or "argument" in r.rubric_type.lower()), rubrics[0] if rubrics else None)
    rubric_id = rubric.id if rubric else "expository-general"
    rubric_name = rubric.name if rubric else "General Analytic Rubric"
    grade_level = rubric.grade_level if rubric else "College / University"

    dossier_data = serialize_pipeline(row)
    body = compile_pipeline_markdown(dossier_data)
    words = len(re.findall(r"\b[\w'-]+\b", body))
    sub = InkwellSubmission(
        title=row.title[:240],
        student_name="CogWorks Thinking Pipeline",
        assignment_name="Multi-Lens Brief",
        grade_level=grade_level,
        rubric_id=rubric_id,
        rubric_name=rubric_name,
        prompt_text=row.problem_statement[:2000],
        essay_text=body,
        word_count=words,
        summary=(dossier_data["lens3_steelman"].get("verdict") or "")[:500],
        model_used=row.model_used,
    )
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return {
        "ok": True,
        "submission_id": sub.id,
        "title": sub.title,
        "rubric_name": rubric_name,
    }


def delete_pipeline(db: Session, dossier_id: int) -> None:
    row = db.get(ThinkingPipelineDossier, dossier_id)
    if not row:
        raise ValueError(f"Thinking pipeline dossier #{dossier_id} not found.")
    if row.is_builtin:
        raise ValueError("Built-in starter pipeline cannot be deleted.")
    db.delete(row)
    db.commit()


def export_decision_snapshot(db: Session) -> dict[str, Any]:
    return {"cases": list_cases(db), "pipelines": list_pipelines(db)}
