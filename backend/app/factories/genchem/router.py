"""FastAPI router and lifecycle hooks for General & Physical Chemistry Lore factory."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.genchem.data import (
    GENCHEM_GUIDED_LABS,
    GENCHEM_QUIZ_QUESTIONS,
    GENCHEM_SRS_CARDS,
    get_full_genchem_curriculum,
)
from app.factories.genchem.engine import (
    analyze_vsepr,
    simulate_equilibrium,
    simulate_phase,
    simulate_titration,
)

router = APIRouter(prefix="/api/factories/genchem", tags=["genchem"])


class VseprRequest(BaseModel):
    molecule_id: str = "h2o"


class PhaseRequest(BaseModel):
    substance: str = "water"
    temp_c: float = 25.0
    pressure_atm: float = 1.0


class TitrationRequest(BaseModel):
    acid_id: str = "acetic"
    base_ml: float = 12.5
    indicator_id: str = "universal"


class EquilibriumRequest(BaseModel):
    reaction_id: str = "haber"
    temp_c: float = 400.0
    pressure_atm: float = 150.0
    add_reactant: bool = False


class GenChemQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_genchem_data(db: Session, force: bool = False) -> None:
    """Seed the 24 General Chemistry SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "genchem")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "genchem"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "genchem"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "genchem"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "genchem"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in GENCHEM_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="genchem",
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


def reset_genchem_progress(db: Session) -> None:
    seed_genchem_data(db, force=True)


def get_genchem_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="genchem")
    total_steps = sum(len(l["steps"]) for l in GENCHEM_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "genchem")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "genchem")).all()
    )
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


def export_genchem_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "genchem").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "genchem").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "genchem").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {
                "id": c.id,
                "unit_id": c.unit_id,
                "topic": c.topic,
                "difficulty": c.difficulty,
                "card_type": c.card_type,
                "front": c.front,
                "back": c.back,
                "hint": c.hint,
                "formula_or_smiles": c.formula_or_smiles,
                "ease_factor": c.ease_factor,
                "interval_days": c.interval_days,
                "repetitions": c.repetitions,
                "lapses": c.lapses,
                "state": c.state,
                "due_at": c.due_at.isoformat() if c.due_at else None,
            }
            for c in cards
        ],
        "lab_progress": [{"step_id": lp.step_id, "lab_id": lp.lab_id, "completed": lp.completed} for lp in labs],
        "drill_attempts": [
            {
                "drill_type": d.drill_type,
                "topic": d.topic,
                "prompt": d.prompt,
                "user_answer": d.user_answer,
                "score": d.score,
                "feedback_json": d.feedback_json,
            }
            for d in drills
        ],
    }


def import_genchem_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_genchem_data(db, force=True)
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
    for lp in payload.get("lab_progress", []):
        if lp.get("step_id"):
            db.merge(
                LabProgress(
                    step_id=str(lp["step_id"]),
                    factory_id="genchem",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="genchem",
                drill_type=str(d.get("drill_type", "quiz")),
                topic=str(d.get("topic", "")),
                prompt=str(d.get("prompt", "")),
                user_answer=str(d.get("user_answer", "")),
                score=float(d.get("score", 0.0)),
                feedback_json=str(d.get("feedback_json", "{}")),
            )
        )
    db.commit()


@router.get("/curriculum")
def get_curriculum():
    return get_full_genchem_curriculum()


@router.post("/vsepr")
def run_vsepr(payload: VseprRequest):
    return analyze_vsepr(payload.molecule_id)


@router.post("/phase")
def run_phase(payload: PhaseRequest):
    return simulate_phase(payload.substance, payload.temp_c, payload.pressure_atm)


@router.post("/titration")
def run_titration(payload: TitrationRequest):
    return simulate_titration(payload.acid_id, payload.base_ml, payload.indicator_id)


@router.post("/equilibrium")
def run_equilibrium(payload: EquilibriumRequest):
    return simulate_equilibrium(payload.reaction_id, payload.temp_c, payload.pressure_atm, payload.add_reactant)


@router.post("/quiz/submit")
@router.post("/quiz/check")
def check_genchem_quiz(payload: GenChemQuizRequest, db: Session = Depends(get_db)):
    q = next((x for x in GENCHEM_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="genchem",
            drill_type="quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index],
            score=100.0 if correct else 0.0,
            feedback_json=json.dumps(feedback),
        )
    )
    db.commit()
    return feedback
