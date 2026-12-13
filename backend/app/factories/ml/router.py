"""FastAPI router and lifecycle hooks for ML & Deep Learning Foundations Lore factory."""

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
from app.factories.ml.data import (
    ML_GUIDED_LABS,
    ML_QUIZ_QUESTIONS,
    ML_SRS_CARDS,
    get_full_ml_curriculum,
)
from app.factories.ml.engine import (
    evaluate_threshold_metrics,
    simulate_bias_variance,
    simulate_optimizer,
    step_backprop_graph,
)

router = APIRouter(prefix="/api/factories/ml", tags=["ml"])


class OptimizerRequest(BaseModel):
    surface: str = "ill_conditioned_ravine"
    optimizer: str = "adamw"
    lr: float = 0.15
    steps: int = 35
    momentum: float = 0.85


class BackpropRequest(BaseModel):
    activation: str = "sigmoid"
    depth: int = 8
    init_scale: float = 1.0
    residual: bool = False


class BiasVarianceRequest(BaseModel):
    degree: int = 3
    reg_lambda: float = 0.01
    noise: float = 0.25


class ThresholdRequest(BaseModel):
    threshold: float = 0.5
    prevalence: float = 0.15
    separation: float = 1.6


class MlQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_ml_data(db: Session, force: bool = False) -> None:
    """Seed the 24 ML Foundations SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "ml")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "ml"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "ml"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "ml"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "ml"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in ML_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="ml",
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


def reset_ml_progress(db: Session) -> None:
    seed_ml_data(db, force=True)


def get_ml_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="ml")
    total_steps = sum(len(l["steps"]) for l in ML_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "ml")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "ml")).all()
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


def export_ml_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "ml").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "ml").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "ml").order_by(DrillAttempt.id)).all()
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


def import_ml_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_ml_data(db, force=True)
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
                    factory_id="ml",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="ml",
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
    return get_full_ml_curriculum()


@router.post("/simulate/optimizer")
def run_optimizer(payload: OptimizerRequest):
    return simulate_optimizer(payload.surface, payload.optimizer, payload.lr, payload.steps, payload.momentum)


@router.post("/simulate/backprop")
def run_backprop(payload: BackpropRequest):
    return step_backprop_graph(payload.activation, payload.depth, payload.init_scale, payload.residual)


@router.post("/simulate/bias-variance")
def run_bias_variance(payload: BiasVarianceRequest):
    return simulate_bias_variance(payload.degree, payload.reg_lambda, payload.noise)


@router.post("/simulate/threshold")
def run_threshold(payload: ThresholdRequest):
    return evaluate_threshold_metrics(payload.threshold, payload.prevalence, payload.separation)


@router.post("/quiz/submit")
@router.post("/quiz/check")
def check_ml_quiz(payload: MlQuizRequest, db: Session = Depends(get_db)):
    q = next((x for x in ML_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="ml",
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
