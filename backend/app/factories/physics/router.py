"""FastAPI router and seeding/snapshot helpers for Classical Physics & Thermodynamics."""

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
from app.factories.physics.data import (
    PHYSICS_LABS,
    PHYSICS_QUIZ_QUESTIONS,
    PHYSICS_SRS_CARDS,
    get_full_physics_curriculum,
)
from app.factories.physics.engine import (
    analyze_heat_conduction,
    analyze_mechanics_and_collisions,
    analyze_physics_em_basics,
    analyze_wave_superposition,
    simulate_projectile,
)

router = APIRouter(prefix="/api/factories/physics", tags=["physics"])


class ProjectileRequest(BaseModel):
    speed_ms: float = 30.0
    angle_deg: float = 45.0
    gravity_ms2: float = 9.81
    drag_coeff: float = 0.0


class WaveAnalyzeRequest(BaseModel):
    freq1_hz: float = 2.0
    freq2_hz: float = 2.0
    phase_deg: float = 0.0
    harmonic_n: int = 1


class HeatAnalyzeRequest(BaseModel):
    k_w_mk: float = 401.0
    t_hot_c: float = 300.0
    t_cold_c: float = 25.0
    length_m: float = 0.25


class MechanicsAnalyzeRequest(BaseModel):
    mode: str = "collision"
    m1_kg: float = 4.0
    v1_ms: float = 6.0
    m2_kg: float = 2.0
    v2_ms: float = -3.0
    restitution: float = 1.0
    incline_deg: float = 28.0
    mu_static: float = 0.45
    mu_kinetic: float = 0.30
    track_height_m: float = 24.0


class PhysicsEmRequest(BaseModel):
    voltage_v: float = 12.0
    r1_ohm: float = 4.0
    r2_ohm: float = 8.0
    circuit_mode: str = "series"
    b_tesla: float = 0.8
    coil_speed_rpm: float = 1200.0


class PhysicsQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_physics_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Classical Physics & Thermodynamics SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "physics")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "physics"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "physics"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "physics"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "physics"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in PHYSICS_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="physics",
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


def reset_physics_progress(db: Session) -> None:
    seed_physics_data(db, force=True)


def get_physics_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="physics")
    total_steps = sum(len(l["steps"]) for l in PHYSICS_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "physics")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "physics")).all()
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


def export_physics_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "physics").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "physics").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "physics").order_by(DrillAttempt.id)).all()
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


def import_physics_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_physics_data(db, force=True)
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
                    factory_id="physics",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="physics",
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
    return get_full_physics_curriculum()


@router.post("/analyze/projectile")
def analyze_projectile(payload: ProjectileRequest):
    return simulate_projectile(
        payload.speed_ms,
        payload.angle_deg,
        payload.gravity_ms2,
        payload.drag_coeff,
    )


@router.post("/analyze/waves")
def analyze_waves(payload: WaveAnalyzeRequest):
    return analyze_wave_superposition(
        payload.freq1_hz,
        payload.freq2_hz,
        payload.phase_deg,
        payload.harmonic_n,
    )


@router.post("/analyze/heat")
def analyze_heat(payload: HeatAnalyzeRequest):
    return analyze_heat_conduction(
        payload.k_w_mk,
        payload.t_hot_c,
        payload.t_cold_c,
        payload.length_m,
    )


@router.post("/analyze/mechanics")
def analyze_mechanics_endpoint(payload: MechanicsAnalyzeRequest):
    return analyze_mechanics_and_collisions(
        mode=payload.mode,
        m1_kg=payload.m1_kg,
        v1_ms=payload.v1_ms,
        m2_kg=payload.m2_kg,
        v2_ms=payload.v2_ms,
        restitution=payload.restitution,
        incline_deg=payload.incline_deg,
        mu_static=payload.mu_static,
        mu_kinetic=payload.mu_kinetic,
        track_height_m=payload.track_height_m,
    )


@router.post("/analyze/em")
def analyze_physics_em_endpoint(payload: PhysicsEmRequest):
    return analyze_physics_em_basics(
        voltage_v=payload.voltage_v,
        r1_ohm=payload.r1_ohm,
        r2_ohm=payload.r2_ohm,
        circuit_mode=payload.circuit_mode,
        b_tesla=payload.b_tesla,
        coil_speed_rpm=payload.coil_speed_rpm,
    )


def _grade_quiz(payload: PhysicsQuizRequest, db: Session) -> dict[str, Any]:
    q = next((x for x in PHYSICS_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="physics",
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
def submit_physics_quiz(payload: PhysicsQuizRequest, db: Session = Depends(get_db)):
    return _grade_quiz(payload, db)


@router.post("/quiz/check")
def check_physics_quiz(payload: PhysicsQuizRequest, db: Session = Depends(get_db)):
    return _grade_quiz(payload, db)


@router.get("/metrics")
def get_metrics(db: Session = Depends(get_db)):
    return get_physics_summary_metrics(db)
