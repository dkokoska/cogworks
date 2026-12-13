"""FastAPI router and seeding/snapshot helpers for Game Design, Feel & UE5 Gameplay."""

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
from app.factories.gamedesign.data import (
    GAMEDESIGN_LABS,
    GAMEDESIGN_QUIZ_QUESTIONS,
    GAMEDESIGN_SRS_CARDS,
    get_full_gamedesign_curriculum,
)
from app.factories.gamedesign.engine import simulate_combat_economy, simulate_feel_profile

router = APIRouter(prefix="/api/factories/gamedesign", tags=["gamedesign"])


class FeelSimRequest(BaseModel):
    gravity: float = 1600.0
    jump_velocity: float = 640.0
    fall_multiplier: float = 1.85
    coyote_ms: float = 110.0
    buffer_ms: float = 120.0
    apex_hang: float = 0.35
    hitstop_ms: float = 55.0
    shake_trauma: float = 0.55
    squash_stretch: float = 0.25


class EconomySimRequest(BaseModel):
    base_damage: float = 80.0
    attacks_per_sec: float = 2.0
    buff_pct: float = 35.0
    buff_count: int = 3
    stacking_mode: str = "additive"
    crit_chance_pct: float = 25.0
    crit_multiplier: float = 2.0
    target_hp: float = 2000.0
    target_armor: float = 120.0
    drop_rate_pct: float = 5.0
    hard_pity_pulls: int = 25
    xp_curve: str = "quadratic"


class GameDesignQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_gamedesign_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Game Design SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "gamedesign")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "gamedesign"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "gamedesign"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "gamedesign"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "gamedesign"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in GAMEDESIGN_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="gamedesign",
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


def reset_gamedesign_progress(db: Session) -> None:
    seed_gamedesign_data(db, force=True)


def get_gamedesign_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="gamedesign")
    total_steps = sum(len(l["steps"]) for l in GAMEDESIGN_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "gamedesign")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "gamedesign")).all()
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


def export_gamedesign_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "gamedesign").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "gamedesign").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "gamedesign").order_by(DrillAttempt.id)).all()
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


def import_gamedesign_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_gamedesign_data(db, force=True)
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
                    factory_id="gamedesign",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="gamedesign",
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
    return get_full_gamedesign_curriculum()


@router.post("/simulate/feel")
def run_feel_sim(payload: FeelSimRequest):
    return simulate_feel_profile(payload.model_dump())


@router.post("/simulate/economy")
def run_economy_sim(payload: EconomySimRequest):
    return simulate_combat_economy(payload.model_dump())


def _grade_quiz(payload: GameDesignQuizRequest, db: Session) -> dict[str, Any]:
    q = next((x for x in GAMEDESIGN_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="gamedesign",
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
def submit_gamedesign_quiz(payload: GameDesignQuizRequest, db: Session = Depends(get_db)):
    return _grade_quiz(payload, db)


@router.post("/quiz/check")
def check_gamedesign_quiz(payload: GameDesignQuizRequest, db: Session = Depends(get_db)):
    return _grade_quiz(payload, db)
