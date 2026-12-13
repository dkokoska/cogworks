"""FastAPI router and seeding/snapshot helpers for Comparative Religion & World Traditions."""

from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.religion.data import (
    RELIGION_LABS,
    RELIGION_QUIZ_QUESTIONS,
    RELIGION_SRS_CARDS,
    RELIGION_UNITS,
    get_full_religion_curriculum,
)
from app.factories.religion.engine import (
    analyze_comparative_framework,
    analyze_lineage_snapshot,
    analyze_mindtech_synchrony,
)

router = APIRouter(prefix="/api/factories/religion", tags=["religion"])


class LineageRequest(BaseModel):
    era_year: int = 1550
    focus_trunk: str = "all"
    selected_event_id: str = ""


class FrameworkRequest(BaseModel):
    tradition_ids: list[str] = ["judaism", "buddhism", "effective_altruism"]
    dilemma_id: str = "first_cause"


class MindTechRequest(BaseModel):
    mode: str = "synchrony"
    coupling_k: float = 1.6
    breath_bpm: float = 6.0
    ritual_cost: float = 55.0
    free_rider_temptation: float = 45.0
    attention_anchor: float = 70.0
    practice_preset: str = "shamatha"


class ReligionQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_religion_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Comparative Religion SM-2 cards idempotently."""
    existing_ids = {row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "religion")).all()}
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "religion"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "religion"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "religion"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "religion"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in RELIGION_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="religion",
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


def reset_religion_progress(db: Session) -> None:
    seed_religion_data(db, force=True)


def get_religion_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="religion")
    total_steps = sum(len(l["steps"]) for l in RELIGION_LABS)
    done_steps = len(db.scalars(select(LabProgress.step_id).where(LabProgress.factory_id == "religion").where(LabProgress.completed.is_(True))).all())
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "religion")).all())
    return {
        "units": len(RELIGION_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_religion_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "religion").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "religion").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "religion").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {"id": c.id, "ease_factor": c.ease_factor, "interval_days": c.interval_days, "repetitions": c.repetitions, "lapses": c.lapses, "state": c.state, "due_at": c.due_at.isoformat() if c.due_at else None, "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None}
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [{"drill_type": d.drill_type, "topic": d.topic, "prompt": d.prompt, "user_answer": d.user_answer, "score": d.score, "feedback_json": d.feedback_json} for d in drills],
    }


def import_religion_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_religion_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "religion")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(select(LabProgress).where(LabProgress.factory_id == "religion").where(LabProgress.step_id == ldata.get("step_id", "")))
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(LabProgress(factory_id="religion", lab_id=str(ldata.get("lab_id", "")), step_id=str(ldata.get("step_id")), completed=bool(ldata.get("completed", True))))
    db.commit()


@router.get("/curriculum")
def get_religion_curriculum_endpoint():
    return get_full_religion_curriculum()


@router.get("/metrics")
def get_religion_metrics_endpoint(db: Session = Depends(get_db)):
    return get_religion_summary_metrics(db)


@router.post("/analyze/lineage")
def analyze_lineage_endpoint(payload: LineageRequest):
    return analyze_lineage_snapshot(
        era_year=payload.era_year,
        focus_trunk=payload.focus_trunk,
        selected_event_id=payload.selected_event_id,
    )


@router.post("/analyze/framework")
def analyze_framework_endpoint(payload: FrameworkRequest):
    return analyze_comparative_framework(
        tradition_ids=payload.tradition_ids,
        dilemma_id=payload.dilemma_id,
    )


@router.post("/analyze/mindtech")
def analyze_mindtech_endpoint(payload: MindTechRequest):
    return analyze_mindtech_synchrony(
        mode=payload.mode,
        coupling_k=payload.coupling_k,
        breath_bpm=payload.breath_bpm,
        ritual_cost=payload.ritual_cost,
        free_rider_temptation=payload.free_rider_temptation,
        attention_anchor=payload.attention_anchor,
        practice_preset=payload.practice_preset,
    )


def _evaluate_religion_quiz(payload: ReligionQuizRequest, db: Session) -> dict[str, Any]:
    q = next((x for x in RELIGION_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Quiz question not found")
    correct = payload.selected_index == q["correct_index"]
    db.add(
        DrillAttempt(
            factory_id="religion",
            drill_type="quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index] if 0 <= payload.selected_index < len(q["options"]) else "",
            score=100.0 if correct else 0.0,
            feedback_json=json.dumps({"explanation": q["explanation"]}),
        )
    )
    db.commit()
    return {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}


@router.post("/quiz/submit")
def submit_religion_quiz(payload: ReligionQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_religion_quiz(payload, db)


@router.post("/quiz/check")
def check_religion_quiz(payload: ReligionQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_religion_quiz(payload, db)
