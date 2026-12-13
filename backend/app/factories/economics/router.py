"""FastAPI router and seeding/snapshot helpers for Economics & Game Theory."""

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
from app.factories.economics.data import (
    ECONOMICS_LABS,
    ECONOMICS_QUIZ_QUESTIONS,
    ECONOMICS_SRS_CARDS,
    get_full_economics_curriculum,
)
from app.factories.economics.engine import (
    analyze_real_compounding,
    simulate_prisoners_dilemma,
    solve_market_equilibrium,
)

router = APIRouter(prefix="/api/factories/economics", tags=["economics"])


class EquilibriumRequest(BaseModel):
    demand_shift: float = 0.0
    supply_shift: float = 0.0
    price_cap: float | None = None


class GameTheoryRequest(BaseModel):
    strat_a: str = "tit_for_tat"
    strat_b: str = "always_defect"
    rounds: int = 20


class CompoundRequest(BaseModel):
    principal: float = 1000.0
    nominal_rate_pct: float = 8.0
    inflation_pct: float = 3.0
    years: int = 20


class EconomicsQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_economics_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Economics & Game Theory SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "economics")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "economics"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "economics"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "economics"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "economics"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in ECONOMICS_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="economics",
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


def reset_economics_progress(db: Session) -> None:
    seed_economics_data(db, force=True)


def get_economics_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="economics")
    total_steps = sum(len(l["steps"]) for l in ECONOMICS_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "economics")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "economics")).all()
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


def export_economics_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "economics").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "economics").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "economics").order_by(DrillAttempt.id)).all()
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


def import_economics_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_economics_data(db, force=True)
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
                    factory_id="economics",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="economics",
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
    return get_full_economics_curriculum()


@router.post("/analyze/equilibrium")
def analyze_eq(payload: EquilibriumRequest):
    return solve_market_equilibrium(payload.demand_shift, payload.supply_shift, payload.price_cap)


@router.post("/analyze/game")
def analyze_game(payload: GameTheoryRequest):
    return simulate_prisoners_dilemma(payload.strat_a, payload.strat_b, payload.rounds)


@router.post("/analyze/compound")
def analyze_compound(payload: CompoundRequest):
    return analyze_real_compounding(payload.principal, payload.nominal_rate_pct, payload.inflation_pct, payload.years)


def _grade_quiz(payload: EconomicsQuizRequest, db: Session) -> dict[str, Any]:
    q = next((x for x in ECONOMICS_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="economics",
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


@router.post("/quiz/submit")
def submit_economics_quiz(payload: EconomicsQuizRequest, db: Session = Depends(get_db)):
    return _grade_quiz(payload, db)


@router.post("/quiz/check")
def check_economics_quiz(payload: EconomicsQuizRequest, db: Session = Depends(get_db)):
    return _grade_quiz(payload, db)


@router.get("/metrics")
def get_metrics(db: Session = Depends(get_db)):
    return get_economics_summary_metrics(db)
