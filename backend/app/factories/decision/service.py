"""Persistence, AI forging, bias detection, and snapshot exports for Decision & Argument Forge."""

from __future__ import annotations

import json
import re
import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, _extract_json_block, generate_text
from app.factories.decision.data import STARTER_DECISION_CASE
from app.factories.decision.models import DecisionCase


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
        "model_used": row.model_used,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def seed_decision_data(db: Session, force: bool = False) -> None:
    existing = db.scalar(select(DecisionCase).where(DecisionCase.slug == STARTER_DECISION_CASE["slug"]))
    if existing and not force:
        return
    if existing and force:
        db.delete(existing)
        db.commit()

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


def get_decision_summary_metrics(db: Session) -> dict[str, Any]:
    seed_decision_data(db)
    rows = db.scalars(select(DecisionCase)).all()
    return {"cases": len(rows)}


def export_decision_snapshot(db: Session) -> dict[str, Any]:
    return {"cases": list_cases(db)}
