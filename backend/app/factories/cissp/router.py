"""FastAPI router and seeding/snapshot lifecycle hooks for the CISSP Wield Studio."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.cissp.data import (
    CISSP_DOMAINS,
    CISSP_MANAGER_DILEMMAS,
    CISSP_QUESTION_BANK,
    CISSP_SRS_CARDS,
    get_full_cissp_curriculum,
)
from app.factories.cissp.engine import (
    compute_domain_readiness,
    evaluate_cat_stopping,
    evaluate_risk_bcp,
    evaluate_security_model,
    generate_cissp_ai_scenario,
    select_next_cat_question,
    serialize_cat_attempt,
    update_cat_ability,
)
from app.factories.cissp.models import CisspExamAttempt

router = APIRouter(prefix="/api/factories/cissp", tags=["cissp"])

_DILEMMA_BY_ID = {d["id"]: d for d in CISSP_MANAGER_DILEMMAS}
_QUESTION_BY_ID = {q["id"]: q for q in CISSP_QUESTION_BANK}


class CatStartRequest(BaseModel):
    mode: str = "cat_quick"  # cat_quick | cat_full | domain_drill
    domain_filter: str = ""
    strict_no_backtrack: bool = True


class CatAnswerRequest(BaseModel):
    question_id: str
    selected_index: int


class RiskBcpRequest(BaseModel):
    asset_value: float = 1_000_000.0
    exposure_factor_pct: float = 30.0
    aro_before: float = 0.5
    aro_after: float = 0.05
    safeguard_annual_cost: float = 35_000.0
    mtd_hours: float = 12.0
    rto_hours: float = 8.0
    wrt_hours: float = 2.0
    rpo_hours: float = 4.0


class SecurityModelRequest(BaseModel):
    model: str = "bell_lapadula"
    action: str = "read"
    subject_level: str = "secret"
    object_level: str = "top_secret"
    well_formed_tx: bool = True
    separation_of_duties: bool = True
    accessed_same_conflict_class: bool = True
    same_company: bool = False


class DilemmaCheckRequest(BaseModel):
    selected_index: int


class AiScenarioRequest(BaseModel):
    domain_id: str = "d1-risk"
    difficulty: str = "hard"


def seed_cissp_data(db: Session, force: bool = False) -> None:
    """Seed the 32 CISSP SM-2 flashcards idempotently."""
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "cissp"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "cissp"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "cissp"))
        db.execute(delete(CisspExamAttempt))
        db.commit()

    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "cissp")).all()
    }
    added = False
    for item in CISSP_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="cissp",
                    unit_id=item["unit_id"],
                    topic=item["topic"],
                    difficulty=item["difficulty"],
                    card_type=item["card_type"],
                    front=item["front"],
                    back=item["back"],
                    hint=item["hint"],
                    formula_or_smiles=item["formula_or_smiles"],
                )
            )
            added = True
    if added:
        db.commit()


def reset_cissp_progress(db: Session) -> None:
    seed_cissp_data(db, force=True)


def get_cissp_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="cissp")
    attempts = db.scalars(
        select(CisspExamAttempt).order_by(CisspExamAttempt.created_at.desc(), CisspExamAttempt.id.desc())
    ).all()
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "cissp")).all()
    readiness = compute_domain_readiness(attempts, cards)
    return {
        "domains": 8,
        "cat_sessions": len(attempts),
        "readiness_score": readiness["readiness_score"],
        "questions_answered": readiness["total_questions_answered"],
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
    }


def export_cissp_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "cissp").order_by(SrsCard.id)).all()
    attempts = db.scalars(select(CisspExamAttempt).order_by(CisspExamAttempt.id)).all()
    return {
        "srs_cards": [
            {
                "id": c.id,
                "unit_id": c.unit_id,
                "topic": c.topic,
                "ease_factor": c.ease_factor,
                "interval_days": c.interval_days,
                "repetitions": c.repetitions,
                "lapses": c.lapses,
                "state": c.state,
                "due_at": c.due_at.isoformat() if c.due_at else None,
            }
            for c in cards
        ],
        "attempts": [serialize_cat_attempt(a) for a in attempts],
    }


def import_cissp_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_cissp_data(db, force=True)
    for item in payload.get("srs_cards", []):
        card = db.get(SrsCard, item.get("id"))
        if card:
            card.ease_factor = float(item.get("ease_factor", 2.5))
            card.interval_days = int(item.get("interval_days", 0))
            card.repetitions = int(item.get("repetitions", 0))
            card.lapses = int(item.get("lapses", 0))
            card.state = str(item.get("state", "new"))
            if item.get("due_at"):
                card.due_at = datetime.fromisoformat(str(item["due_at"]))
    for a in payload.get("attempts", []):
        db.add(
            CisspExamAttempt(
                mode=str(a.get("mode", "cat_quick")),
                domain_filter=str(a.get("domain_filter", "")),
                strict_no_backtrack=bool(a.get("strict_no_backtrack", True)),
                status=str(a.get("status", "completed")),
                target_min_q=int(a.get("target_min_q", 12)),
                target_max_q=int(a.get("target_max_q", 20)),
                questions_answered=int(a.get("questions_answered", 0)),
                correct_count=int(a.get("correct_count", 0)),
                theta=float(a.get("theta", 0.0)),
                se_theta=float(a.get("se_theta", 1.0)),
                scaled_score=int(a.get("scaled_score", 700)),
                domain_stats_json=json.dumps(a.get("domain_stats") or {}),
                history_json=json.dumps(a.get("history") or []),
            )
        )
    db.commit()


@router.get("/curriculum")
def get_curriculum():
    return get_full_cissp_curriculum()


@router.get("/readiness")
def get_readiness(db: Session = Depends(get_db)):
    attempts = db.scalars(
        select(CisspExamAttempt).order_by(CisspExamAttempt.created_at.desc(), CisspExamAttempt.id.desc())
    ).all()
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "cissp")).all()
    readiness = compute_domain_readiness(attempts, cards)
    return {
        **readiness,
        "attempts": [serialize_cat_attempt(a) for a in attempts[:15]],
    }


@router.post("/cat/start")
def start_cat_session(payload: CatStartRequest, db: Session = Depends(get_db)):
    mode = payload.mode if payload.mode in {"cat_quick", "cat_full", "domain_drill"} else "cat_quick"
    domain_filter = payload.domain_filter.strip()
    if domain_filter and domain_filter not in {d["id"] for d in CISSP_DOMAINS}:
        raise HTTPException(status_code=400, detail=f"Unknown CISSP domain '{domain_filter}'")

    if mode == "domain_drill":
        if not domain_filter:
            domain_filter = "d1-risk"
        target_min_q, target_max_q = 6, 6
    elif mode == "cat_full":
        domain_filter = ""
        target_min_q, target_max_q = 24, 40
    else:
        domain_filter = ""
        target_min_q, target_max_q = 12, 20

    attempt = CisspExamAttempt(
        mode=mode,
        domain_filter=domain_filter,
        strict_no_backtrack=bool(payload.strict_no_backtrack),
        status="active",
        target_min_q=target_min_q,
        target_max_q=target_max_q,
        questions_answered=0,
        correct_count=0,
        theta=0.0,
        se_theta=1.0,
        scaled_score=700,
        domain_stats_json="{}",
        history_json="[]",
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    next_q = select_next_cat_question([], domain_filter=attempt.domain_filter, theta=attempt.theta)
    return serialize_cat_attempt(attempt, next_question=next_q)


@router.post("/cat/{attempt_id}/answer")
def answer_cat_question(attempt_id: int, payload: CatAnswerRequest, db: Session = Depends(get_db)):
    att = db.get(CisspExamAttempt, attempt_id)
    if not att:
        raise HTTPException(status_code=404, detail="CAT session not found")
    if att.status != "active":
        raise HTTPException(status_code=400, detail="CAT session is already completed")

    q = _QUESTION_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    if not (0 <= payload.selected_index <= 3):
        raise HTTPException(status_code=400, detail="selected_index must be 0..3")

    history = json.loads(att.history_json or "[]")
    if any(h.get("question_id") == q["id"] for h in history):
        raise HTTPException(status_code=400, detail="Question already answered in this CAT session")

    is_correct = payload.selected_index == q["correct_index"]
    entry = {
        "question_id": q["id"],
        "domain_id": q["domain_id"],
        "difficulty": q["difficulty"],
        "b_param": q["b_param"],
        "question_type": q["question_type"],
        "stem": q["stem"],
        "options": q["options"],
        "selected_index": payload.selected_index,
        "correct_index": q["correct_index"],
        "is_correct": is_correct,
        "manager_lens": q["manager_lens"],
        "trap_analysis": q["trap_analysis"],
        "explanation": q["explanation"],
    }
    history.append(entry)

    new_theta, se_theta, scaled_score = update_cat_ability(
        att.theta, history, float(q["b_param"]), is_correct
    )

    domain_stats = json.loads(att.domain_stats_json or "{}")
    d_stat = domain_stats.setdefault(q["domain_id"], {"answered": 0, "correct": 0})
    d_stat["answered"] += 1
    if is_correct:
        d_stat["correct"] += 1

    att.questions_answered = len(history)
    att.correct_count = sum(1 for h in history if h.get("is_correct"))
    att.theta = new_theta
    att.se_theta = se_theta
    att.scaled_score = scaled_score
    att.domain_stats_json = json.dumps(domain_stats)
    att.history_json = json.dumps(history)

    remaining = [
        item
        for item in CISSP_QUESTION_BANK
        if item["id"] not in {h["question_id"] for h in history}
        and (not att.domain_filter or item["domain_id"] == att.domain_filter)
    ]
    next_status = evaluate_cat_stopping(
        att.questions_answered,
        att.target_min_q,
        att.target_max_q,
        new_theta,
        se_theta,
        scaled_score,
        len(remaining),
    )
    att.status = next_status
    next_q: Optional[dict[str, Any]] = None
    if next_status == "active":
        next_q = select_next_cat_question(history, domain_filter=att.domain_filter, theta=new_theta)
    else:
        att.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(att)
    return {
        "attempt": serialize_cat_attempt(att, next_question=next_q),
        "review": {
            "question_id": q["id"],
            "is_correct": is_correct,
            "correct_index": q["correct_index"],
            "selected_index": payload.selected_index,
            "manager_lens": q["manager_lens"],
            "trap_analysis": q["trap_analysis"],
            "explanation": q["explanation"],
        },
    }


@router.post("/cat/{attempt_id}/finish")
def finish_cat_session(attempt_id: int, db: Session = Depends(get_db)):
    att = db.get(CisspExamAttempt, attempt_id)
    if not att:
        raise HTTPException(status_code=404, detail="CAT session not found")
    if att.status == "active":
        att.status = (
            "passed"
            if att.questions_answered >= att.target_min_q and att.scaled_score >= 700
            else "failed"
            if att.questions_answered >= att.target_min_q
            else "completed"
        )
        att.completed_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(att)
    return serialize_cat_attempt(att)


@router.delete("/cat/{attempt_id}")
def delete_cat_session(attempt_id: int, db: Session = Depends(get_db)):
    att = db.get(CisspExamAttempt, attempt_id)
    if not att:
        raise HTTPException(status_code=404, detail="CAT session not found")
    db.delete(att)
    db.commit()
    return {"status": "deleted"}


@router.post("/dilemma/{dilemma_id}/check")
def check_dilemma(dilemma_id: str, payload: DilemmaCheckRequest):
    d = _DILEMMA_BY_ID.get(dilemma_id)
    if not d:
        raise HTTPException(status_code=404, detail=f"Dilemma '{dilemma_id}' not found")
    if not (0 <= payload.selected_index < len(d["options"])):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == d["correct_index"]
    return {
        "dilemma_id": d["id"],
        "correct": correct,
        "correct_index": d["correct_index"],
        "selected_archetype": d["options"][payload.selected_index]["archetype"],
        "option_archetypes": [o["archetype"] for o in d["options"]],
        "priority_ladder": d["priority_ladder"],
        "debrief": d["debrief"],
    }


@router.post("/simulate/risk-bcp")
def simulate_risk_bcp(payload: RiskBcpRequest):
    return evaluate_risk_bcp(payload.model_dump())


@router.post("/simulate/security-model")
def simulate_security_model(payload: SecurityModelRequest):
    return evaluate_security_model(payload.model_dump())


@router.post("/ai/scenario")
def generate_ai_scenario(payload: AiScenarioRequest, db: Session = Depends(get_db)):
    return generate_cissp_ai_scenario(db, domain_id=payload.domain_id, difficulty=payload.difficulty)
