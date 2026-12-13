"""FastAPI router and seeding/snapshot helpers for History of Systems, Trade & Geopolitics."""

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
from app.factories.geopolitics.data import (
    GEOPOLITICS_LABS,
    GEOPOLITICS_QUIZ_QUESTIONS,
    GEOPOLITICS_SRS_CARDS,
    get_full_geopolitics_curriculum,
)
from app.factories.geopolitics.engine import (
    analyze_chokepoint_trade,
    analyze_deterrence_crisis,
    analyze_imperial_overstretch,
)

router = APIRouter(prefix="/api/factories/geopolitics", tags=["geopolitics"])


class TradeRequest(BaseModel):
    blocked_points: list[str] = []
    tariff_pct: float = 5.0


class EmpireRequest(BaseModel):
    radius_scale: float = 1.0
    tax_rate_pct: float = 22.0
    frontier_threat: float = 40.0


class DeterrenceRequest(BaseModel):
    growth_gap: float = 55.0
    arms_reactivity: float = 60.0
    signaling_clarity: float = 70.0
    diplomacy_buffer: float = 65.0


class GeopoliticsQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_geopolitics_data(db: Session, force: bool = False) -> None:
    """Seed the 24 History of Systems & Geopolitics SM-2 cards idempotently."""
    existing_ids = {row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "geopolitics")).all()}
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "geopolitics"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "geopolitics"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "geopolitics"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "geopolitics"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in GEOPOLITICS_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="geopolitics",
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


def reset_geopolitics_progress(db: Session) -> None:
    seed_geopolitics_data(db, force=True)


def get_geopolitics_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="geopolitics")
    total_steps = sum(len(l["steps"]) for l in GEOPOLITICS_LABS)
    done_steps = len(db.scalars(select(LabProgress.step_id).where(LabProgress.factory_id == "geopolitics").where(LabProgress.completed.is_(True))).all())
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "geopolitics")).all())
    return {
        "units": 6,
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_geopolitics_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "geopolitics").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "geopolitics").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "geopolitics").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {"id": c.id, "ease_factor": c.ease_factor, "interval_days": c.interval_days, "repetitions": c.repetitions, "lapses": c.lapses, "state": c.state, "due_at": c.due_at.isoformat() if c.due_at else None, "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None}
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [{"drill_type": d.drill_type, "topic": d.topic, "prompt": d.prompt, "user_answer": d.user_answer, "score": d.score, "feedback_json": d.feedback_json} for d in drills],
    }


def import_geopolitics_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_geopolitics_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "geopolitics")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(select(LabProgress).where(LabProgress.factory_id == "geopolitics").where(LabProgress.step_id == ldata.get("step_id", "")))
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(LabProgress(factory_id="geopolitics", lab_id=str(ldata.get("lab_id", "")), step_id=str(ldata.get("step_id")), completed=bool(ldata.get("completed", True))))
    db.commit()


@router.get("/curriculum")
def get_geopolitics_curriculum_endpoint():
    return get_full_geopolitics_curriculum()


@router.get("/metrics")
def get_geopolitics_metrics_endpoint(db: Session = Depends(get_db)):
    return get_geopolitics_summary_metrics(db)


@router.post("/analyze/trade")
def analyze_trade_endpoint(payload: TradeRequest):
    return analyze_chokepoint_trade(blocked_points=payload.blocked_points, tariff_pct=payload.tariff_pct)


@router.post("/analyze/empire")
def analyze_empire_endpoint(payload: EmpireRequest):
    return analyze_imperial_overstretch(radius_scale=payload.radius_scale, tax_rate_pct=payload.tax_rate_pct, frontier_threat=payload.frontier_threat)


@router.post("/analyze/deterrence")
def analyze_deterrence_endpoint(payload: DeterrenceRequest):
    return analyze_deterrence_crisis(growth_gap=payload.growth_gap, arms_reactivity=payload.arms_reactivity, signaling_clarity=payload.signaling_clarity, diplomacy_buffer=payload.diplomacy_buffer)


def _evaluate_geopolitics_quiz(payload: GeopoliticsQuizRequest, db: Session) -> dict[str, Any]:
    q = next((x for x in GEOPOLITICS_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Quiz question not found")
    correct = payload.selected_index == q["correct_index"]
    db.add(
        DrillAttempt(
            factory_id="geopolitics",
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
def submit_geopolitics_quiz(payload: GeopoliticsQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_geopolitics_quiz(payload, db)


@router.post("/quiz/check")
def check_geopolitics_quiz(payload: GeopoliticsQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_geopolitics_quiz(payload, db)
