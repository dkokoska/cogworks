"""FastAPI router and seeding/snapshot helpers for Astronomy, Orbits & Astrophysics."""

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
from app.factories.astro.data import ASTRO_LABS, ASTRO_QUIZ_QUESTIONS, ASTRO_SRS_CARDS, get_full_astro_curriculum
from app.factories.astro.engine import analyze_orbit, analyze_redshift_blackhole, analyze_star_hr

router = APIRouter(prefix="/api/factories/astro", tags=["astro"])


class OrbitRequest(BaseModel):
    mass_solar: float = 1.0
    semi_major_au: float = 1.0
    eccentricity: float = 0.2


class StarRequest(BaseModel):
    mass_solar: float = 1.0


class CosmosRequest(BaseModel):
    distance_mpc: float = 120.0
    bh_mass_solar: float = 10.0
    radius_ratio: float = 3.0


class AstroQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_astro_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Astronomy & Astrophysics SM-2 cards idempotently."""
    existing_ids = {row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "astro")).all()}
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "astro"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "astro"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "astro"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "astro"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in ASTRO_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="astro",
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


def reset_astro_progress(db: Session) -> None:
    seed_astro_data(db, force=True)


def get_astro_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="astro")
    total_steps = sum(len(l["steps"]) for l in ASTRO_LABS)
    done_steps = len(db.scalars(select(LabProgress.step_id).where(LabProgress.factory_id == "astro").where(LabProgress.completed.is_(True))).all())
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "astro")).all())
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


def export_astro_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "astro").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "astro").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "astro").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {"id": c.id, "ease_factor": c.ease_factor, "interval_days": c.interval_days, "repetitions": c.repetitions, "lapses": c.lapses, "state": c.state, "due_at": c.due_at.isoformat() if c.due_at else None, "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None}
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [{"drill_type": d.drill_type, "topic": d.topic, "prompt": d.prompt, "user_answer": d.user_answer, "score": d.score, "feedback_json": d.feedback_json} for d in drills],
    }


def import_astro_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_astro_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "astro")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(select(LabProgress).where(LabProgress.factory_id == "astro").where(LabProgress.step_id == ldata.get("step_id", "")))
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(LabProgress(factory_id="astro", lab_id=str(ldata.get("lab_id", "")), step_id=str(ldata.get("step_id")), completed=bool(ldata.get("completed", True))))
    db.commit()


@router.get("/curriculum")
def get_astro_curriculum_endpoint():
    return get_full_astro_curriculum()


@router.get("/metrics")
def get_astro_metrics_endpoint(db: Session = Depends(get_db)):
    return get_astro_summary_metrics(db)


@router.post("/analyze/orbit")
def analyze_orbit_endpoint(payload: OrbitRequest):
    return analyze_orbit(mass_solar=payload.mass_solar, semi_major_au=payload.semi_major_au, eccentricity=payload.eccentricity)


@router.post("/analyze/star")
def analyze_star_endpoint(payload: StarRequest):
    return analyze_star_hr(mass_solar=payload.mass_solar)


@router.post("/analyze/cosmos")
def analyze_cosmos_endpoint(payload: CosmosRequest):
    return analyze_redshift_blackhole(distance_mpc=payload.distance_mpc, bh_mass_solar=payload.bh_mass_solar, radius_ratio=payload.radius_ratio)


def _evaluate_astro_quiz(payload: AstroQuizRequest, db: Session) -> dict[str, Any]:
    q = next((x for x in ASTRO_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Quiz question not found")
    correct = payload.selected_index == q["correct_index"]
    db.add(
        DrillAttempt(
            factory_id="astro",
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
def submit_astro_quiz(payload: AstroQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_astro_quiz(payload, db)


@router.post("/quiz/check")
def check_astro_quiz(payload: AstroQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_astro_quiz(payload, db)
