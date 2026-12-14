"""FastAPI router and seeding/snapshot helpers for Materials Science & Fluid/Aero Mechanics."""

from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.matfluid.data import (
    MATFLUID_LABS,
    MATFLUID_QUIZ_QUESTIONS,
    MATFLUID_SRS_CARDS,
    MATFLUID_UNITS,
    get_full_matfluid_curriculum,
)
from app.factories.matfluid.engine import (
    simulate_airfoil_fluid,
    simulate_heat_engine,
    simulate_stress_strain,
)
from app.factories.matfluid.playbook import render_matfluid_playbook_html

router = APIRouter(prefix="/api/factories/matfluid", tags=["matfluid"])


class StressRequest(BaseModel):
    material: str = "steel_1045"
    applied_strain_pct: float = 0.5


class AeroRequest(BaseModel):
    airspeed_ms: float = 55.0
    aoa_deg: float = 6.0
    chord_m: float = 1.5
    fluid: str = "air"


class EngineRequest(BaseModel):
    cycle: str = "brayton"
    t_cold_k: float = 300.0
    t_hot_k: float = 1500.0
    comp_ratio: float = 12.0
    gamma: float = 1.4


class MatfluidQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_matfluid_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Materials & Fluids SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "matfluid")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "matfluid"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "matfluid"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "matfluid"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "matfluid"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in MATFLUID_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="matfluid",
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


def reset_matfluid_progress(db: Session) -> None:
    seed_matfluid_data(db, force=True)


def get_matfluid_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="matfluid")
    total_steps = sum(len(l["steps"]) for l in MATFLUID_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "matfluid")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "matfluid")).all())
    return {
        "units": len(MATFLUID_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_matfluid_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "matfluid").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "matfluid").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "matfluid").order_by(DrillAttempt.id)).all()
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
                "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None,
            }
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [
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


def import_matfluid_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_matfluid_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "matfluid")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(
            select(LabProgress)
            .where(LabProgress.factory_id == "matfluid")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="matfluid",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_matfluid_curriculum_endpoint():
    return get_full_matfluid_curriculum()


@router.get("/metrics")
def get_matfluid_metrics_endpoint(db: Session = Depends(get_db)):
    return get_matfluid_summary_metrics(db)


@router.post("/labs/stress")
def run_stress_lab(payload: StressRequest):
    return simulate_stress_strain(
        material=payload.material,
        applied_strain_pct=payload.applied_strain_pct,
    )


@router.post("/labs/aero")
def run_aero_lab(payload: AeroRequest):
    return simulate_airfoil_fluid(
        airspeed_ms=payload.airspeed_ms,
        aoa_deg=payload.aoa_deg,
        chord_m=payload.chord_m,
        fluid=payload.fluid,
    )


@router.post("/labs/engine")
def run_engine_lab(payload: EngineRequest):
    return simulate_heat_engine(
        cycle=payload.cycle,
        t_cold_k=payload.t_cold_k,
        t_hot_k=payload.t_hot_k,
        comp_ratio=payload.comp_ratio,
        gamma=payload.gamma,
    )


def _evaluate_matfluid_quiz(payload: MatfluidQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in MATFLUID_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="matfluid",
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


@router.post("/quiz/check")
def check_matfluid_quiz(payload: MatfluidQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_matfluid_quiz(payload, db)


@router.post("/quiz/submit")
def submit_matfluid_quiz(payload: MatfluidQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_matfluid_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_matfluid_playbook():
    return HTMLResponse(render_matfluid_playbook_html())
