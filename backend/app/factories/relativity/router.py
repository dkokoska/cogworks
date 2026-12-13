"""FastAPI router and seeding/snapshot helpers for Relativity, Spacetime & Particle Physics."""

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
from app.factories.relativity.data import (
    RELATIVITY_LABS,
    RELATIVITY_QUIZ_QUESTIONS,
    RELATIVITY_SRS_CARDS,
    RELATIVITY_UNITS,
    get_full_relativity_curriculum,
)
from app.factories.relativity.engine import (
    analyze_gr_and_gps,
    analyze_minkowski_spacetime,
    analyze_nuclear_and_particles,
)

router = APIRouter(prefix="/api/factories/relativity", tags=["relativity"])


class SpacetimeRequest(BaseModel):
    beta: float = 0.60
    proper_length_m: float = 100.0
    outbound_years: float = 5.0


class GravityGpsRequest(BaseModel):
    mass_solar: float = 1.0
    orbital_altitude_km: float = 20200.0
    impact_b_rs: float = 10.0


class ParticlesRequest(BaseModel):
    reaction_id: str = "dt_fusion"
    half_life_s: float = 10.0
    initial_nuclei: float = 1000.0
    elapsed_s: float = 25.0


class RelativityQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_relativity_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Relativity, Spacetime & Particle Physics SM-2 cards idempotently."""
    existing_ids = {row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "relativity")).all()}
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "relativity"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "relativity"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "relativity"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "relativity"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in RELATIVITY_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="relativity",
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


def reset_relativity_progress(db: Session) -> None:
    seed_relativity_data(db, force=True)


def get_relativity_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="relativity")
    total_steps = sum(len(l["steps"]) for l in RELATIVITY_LABS)
    done_steps = len(db.scalars(select(LabProgress.step_id).where(LabProgress.factory_id == "relativity").where(LabProgress.completed.is_(True))).all())
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "relativity")).all())
    return {
        "units": len(RELATIVITY_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_relativity_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "relativity").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "relativity").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "relativity").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {"id": c.id, "ease_factor": c.ease_factor, "interval_days": c.interval_days, "repetitions": c.repetitions, "lapses": c.lapses, "state": c.state, "due_at": c.due_at.isoformat() if c.due_at else None, "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None}
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [{"drill_type": d.drill_type, "topic": d.topic, "prompt": d.prompt, "user_answer": d.user_answer, "score": d.score, "feedback_json": d.feedback_json} for d in drills],
    }


def import_relativity_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_relativity_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "relativity")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(select(LabProgress).where(LabProgress.factory_id == "relativity").where(LabProgress.step_id == ldata.get("step_id", "")))
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(LabProgress(factory_id="relativity", lab_id=str(ldata.get("lab_id", "")), step_id=str(ldata.get("step_id")), completed=bool(ldata.get("completed", True))))
    db.commit()


@router.get("/curriculum")
def get_relativity_curriculum_endpoint():
    return get_full_relativity_curriculum()


@router.get("/metrics")
def get_relativity_metrics_endpoint(db: Session = Depends(get_db)):
    return get_relativity_summary_metrics(db)


@router.post("/analyze/spacetime")
def analyze_spacetime_endpoint(payload: SpacetimeRequest):
    return analyze_minkowski_spacetime(
        beta=payload.beta,
        proper_length_m=payload.proper_length_m,
        outbound_years=payload.outbound_years,
    )


@router.post("/analyze/gravity")
def analyze_gravity_endpoint(payload: GravityGpsRequest):
    return analyze_gr_and_gps(
        mass_solar=payload.mass_solar,
        orbital_altitude_km=payload.orbital_altitude_km,
        impact_b_rs=payload.impact_b_rs,
    )


@router.post("/analyze/particles")
def analyze_particles_endpoint(payload: ParticlesRequest):
    return analyze_nuclear_and_particles(
        reaction_id=payload.reaction_id,
        half_life_s=payload.half_life_s,
        initial_nuclei=payload.initial_nuclei,
        elapsed_s=payload.elapsed_s,
    )


def _evaluate_relativity_quiz(payload: RelativityQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in RELATIVITY_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="relativity",
            drill_type="concept_quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index] if 0 <= payload.selected_index < len(q["options"]) else str(payload.selected_index),
            score=score,
            feedback_json=json.dumps({"correct": correct, "explanation": q["explanation"]}),
        )
    )
    db.commit()
    return {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"], "score": score}


@router.post("/quiz/submit")
def submit_relativity_quiz(payload: RelativityQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_relativity_quiz(payload, db)


@router.post("/quiz/check")
def check_relativity_quiz(payload: RelativityQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_relativity_quiz(payload, db)
