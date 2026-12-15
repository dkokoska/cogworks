"""FastAPI router and seeding/snapshot lifecycle hooks for Chem PhD Quals Mission Studio (chemqual)."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.chemqual.data import (
    CHEMQUAL_DIVISIONS,
    CHEMQUAL_QUESTIONS,
    CHEMQUAL_SRS_CARDS,
    get_full_chemqual_curriculum,
)
from app.factories.chemqual.engine import (
    check_chalk_talk,
    compute_chemqual_readiness,
    compute_division_scores,
    evaluate_oral_defense,
    score_chemqual_band,
    select_next_chemqual_question,
    serialize_chemqual_attempt,
)
from app.factories.chemqual.models import ChemQualExamAttempt
from app.factories.chemqual.playbook import render_chemqual_playbook_html

router = APIRouter(prefix="/api/factories/chemqual", tags=["chemqual"])

_Q_BY_ID = {q["id"]: q for q in CHEMQUAL_QUESTIONS}
_DIV_IDS = {d["id"] for d in CHEMQUAL_DIVISIONS}


class ChemQualStartRequest(BaseModel):
    track: str = "broad_core"
    division_filter: str = ""
    target_questions: int = 8


class ChemQualAnswerRequest(BaseModel):
    question_id: str
    selected_index: int


class ChemQualOralRequest(BaseModel):
    case_id: str
    response_text: str
    use_ai: bool = False


class ChemQualChalkRequest(BaseModel):
    drill_id: str
    selected_index: int


def seed_chemqual_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Chem PhD Qual SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "chemqual")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "chemqual"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "chemqual"))
        db.execute(delete(ChemQualExamAttempt))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in CHEMQUAL_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="chemqual",
                unit_id=item["unit_id"],
                topic=item["topic"],
                difficulty=item["difficulty"],
                card_type=item["card_type"],
                front=item["front"],
                back=item["back"],
                hint=item["hint"],
                formula_or_smiles=item["formula_or_smiles"],
                due_at=now,
            )
        )
    if to_add:
        db.add_all(to_add)
        db.commit()


def reset_chemqual_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "chemqual"))
    db.execute(delete(ChemQualExamAttempt))
    db.commit()
    seed_chemqual_data(db, force=True)


def get_chemqual_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "chemqual")
    latest = db.scalar(
        select(ChemQualExamAttempt).order_by(ChemQualExamAttempt.created_at.desc(), ChemQualExamAttempt.id.desc())
    )
    return {
        "divisions": 4,
        "total_cards": due["total_cards"],
        "cards_due": due["due_now"],
        "mastery_pct": due["mastery_pct"],
        "latest_band": latest.band if latest else "Ready",
        "latest_score_pct": latest.score_pct if latest else 0.0,
    }


def export_chemqual_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "chemqual").order_by(SrsCard.id)).all()
    attempts = db.scalars(select(ChemQualExamAttempt).order_by(ChemQualExamAttempt.id)).all()
    return {
        "srs_cards": [
            {
                "id": c.id,
                "ease_factor": c.ease_factor,
                "interval_days": c.interval_days,
                "repetitions": c.repetitions,
                "lapses": c.lapses,
                "state": c.state,
                "due_at": c.due_at.isoformat() if c.due_at else None,
            }
            for c in cards
        ],
        "attempts": [
            {
                "track": a.track,
                "division_filter": a.division_filter,
                "status": a.status,
                "target_questions": a.target_questions,
                "questions_answered": a.questions_answered,
                "correct_count": a.correct_count,
                "score_pct": a.score_pct,
                "band": a.band,
                "division_scores_json": a.division_scores_json,
                "history_json": a.history_json,
            }
            for a in attempts
        ],
    }


def import_chemqual_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_chemqual_data(db, force=True)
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
    for a_item in payload.get("attempts", []):
        db.add(
            ChemQualExamAttempt(
                track=str(a_item.get("track", "broad_core")),
                division_filter=str(a_item.get("division_filter", "")),
                status=str(a_item.get("status", "completed")),
                target_questions=int(a_item.get("target_questions", 8)),
                questions_answered=int(a_item.get("questions_answered", 0)),
                correct_count=int(a_item.get("correct_count", 0)),
                score_pct=float(a_item.get("score_pct", 0.0)),
                band=str(a_item.get("band", "In Progress")),
                division_scores_json=str(a_item.get("division_scores_json", "{}")),
                history_json=str(a_item.get("history_json", "[]")),
            )
        )
    db.commit()


@router.get("/curriculum")
def get_chemqual_curriculum_endpoint():
    return get_full_chemqual_curriculum()


@router.get("/metrics")
def get_chemqual_metrics_endpoint(db: Session = Depends(get_db)):
    return get_chemqual_summary_metrics(db)


@router.get("/readiness")
def get_chemqual_readiness_endpoint(db: Session = Depends(get_db)):
    return compute_chemqual_readiness(db)


@router.post("/exam/start")
def start_chemqual_exam(payload: ChemQualStartRequest, db: Session = Depends(get_db)):
    div_filter = payload.division_filter.strip()
    if div_filter and div_filter not in _DIV_IDS:
        raise HTTPException(status_code=400, detail=f"Unknown division '{div_filter}'")
    target_q = 6 if div_filter else max(4, min(24, int(payload.target_questions)))

    attempt = ChemQualExamAttempt(
        track=payload.track or "broad_core",
        division_filter=div_filter,
        status="active",
        target_questions=target_q,
        questions_answered=0,
        correct_count=0,
        score_pct=0.0,
        band="In Progress",
        division_scores_json=json.dumps({d["id"]: {"correct": 0, "total": 0, "pct": 0.0} for d in CHEMQUAL_DIVISIONS}),
        history_json="[]",
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    next_q = select_next_chemqual_question([], division_filter=attempt.division_filter)
    return serialize_chemqual_attempt(attempt, next_question=next_q)


@router.post("/exam/{attempt_id}/answer")
def answer_chemqual_question(attempt_id: int, payload: ChemQualAnswerRequest, db: Session = Depends(get_db)):
    attempt = db.get(ChemQualExamAttempt, attempt_id)
    if not attempt:
        raise HTTPException(status_code=404, detail="ChemQual attempt not found")
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=400, detail="Unknown ChemQual question")

    try:
        history = json.loads(attempt.history_json or "[]")
    except Exception:
        history = []

    is_correct = int(payload.selected_index) == int(q["correct_index"])
    history.append(
        {
            "question_id": q["id"],
            "division": q["division"],
            "topic": q["topic"],
            "selected_index": int(payload.selected_index),
            "correct_index": q["correct_index"],
            "is_correct": is_correct,
        }
    )

    attempt.questions_answered = len(history)
    attempt.correct_count = sum(1 for h in history if h.get("is_correct"))
    scored = score_chemqual_band(attempt.correct_count, attempt.questions_answered)
    attempt.score_pct = scored["score_pct"]
    attempt.band = scored["band"]
    attempt.division_scores_json = json.dumps(compute_division_scores(history))
    attempt.history_json = json.dumps(history)

    answered_ids = [str(h["question_id"]) for h in history]
    next_q = (
        None
        if attempt.questions_answered >= attempt.target_questions
        else select_next_chemqual_question(answered_ids, division_filter=attempt.division_filter)
    )
    if next_q is None:
        attempt.status = "completed"
        attempt.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(attempt)

    return {
        "attempt": serialize_chemqual_attempt(attempt, next_question=next_q),
        "review": {
            "question_id": q["id"],
            "is_correct": is_correct,
            "correct_index": q["correct_index"],
            "selected_index": int(payload.selected_index),
            "trap_note": q["trap_note"],
            "explanation": q["explanation"],
            "linked_factory": q["linked_factory"],
            "linked_tab": q["linked_tab"],
        },
    }


@router.post("/exam/{attempt_id}/complete")
def complete_chemqual_exam(attempt_id: int, db: Session = Depends(get_db)):
    attempt = db.get(ChemQualExamAttempt, attempt_id)
    if not attempt:
        raise HTTPException(status_code=404, detail="ChemQual attempt not found")
    attempt.status = "completed"
    attempt.completed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(attempt)
    return serialize_chemqual_attempt(attempt)


@router.post("/oral/evaluate")
def evaluate_oral_endpoint(payload: ChemQualOralRequest, db: Session = Depends(get_db)):
    return evaluate_oral_defense(
        case_id=payload.case_id,
        response_text=payload.response_text,
        use_ai=payload.use_ai,
        db=db,
    )


@router.post("/chalk-talk/check")
def check_chalk_endpoint(payload: ChemQualChalkRequest):
    try:
        return check_chalk_talk(payload.drill_id, payload.selected_index)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/playbook", response_class=HTMLResponse)
def get_chemqual_playbook():
    return render_chemqual_playbook_html()
