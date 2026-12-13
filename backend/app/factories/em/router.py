"""FastAPI router and seeding/snapshot helpers for Electromagnetism, Circuits & Optics."""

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
from app.factories.em.data import (
    EM_LABS,
    EM_QUIZ_QUESTIONS,
    EM_SRS_CARDS,
    EM_UNITS,
    get_full_em_curriculum,
)
from app.factories.em.engine import (
    analyze_circuit_and_faraday,
    analyze_electric_field,
    analyze_optics_bench,
)

router = APIRouter(prefix="/api/factories/em", tags=["em"])


class EmFieldRequest(BaseModel):
    preset: str = "dipole"
    q1_uc: float = 4.0
    q2_uc: float = -4.0
    separation_m: float = 4.0
    test_x: float = 0.0
    test_y: float = 1.5


class EmCircuitRequest(BaseModel):
    mode: str = "circuit_rc"
    voltage_v: float = 12.0
    r1_ohm: float = 10.0
    r2_ohm: float = 20.0
    topology: str = "series"
    capacitance_uf: float = 470.0
    inductance_mh: float = 50.0
    freq_hz: float = 60.0
    b_tesla: float = 0.75
    coil_turns: int = 80
    rpm: float = 1500.0


class EmOpticsRequest(BaseModel):
    mode: str = "snell"
    n1: float = 1.50
    n2: float = 1.00
    incident_deg: float = 35.0
    focal_length_cm: float = 15.0
    object_dist_cm: float = 25.0
    film_thickness_nm: float = 110.0
    film_n: float = 1.38


class EmQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_em_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Electromagnetism, Circuits & Optics SM-2 cards idempotently."""
    existing_ids = {row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "em")).all()}
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "em"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "em"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "em"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "em"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in EM_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="em",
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


def reset_em_progress(db: Session) -> None:
    seed_em_data(db, force=True)


def get_em_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="em")
    total_steps = sum(len(l["steps"]) for l in EM_LABS)
    done_steps = len(db.scalars(select(LabProgress.step_id).where(LabProgress.factory_id == "em").where(LabProgress.completed.is_(True))).all())
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "em")).all())
    return {
        "units": len(EM_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_em_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "em").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "em").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "em").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {"id": c.id, "ease_factor": c.ease_factor, "interval_days": c.interval_days, "repetitions": c.repetitions, "lapses": c.lapses, "state": c.state, "due_at": c.due_at.isoformat() if c.due_at else None, "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None}
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [{"drill_type": d.drill_type, "topic": d.topic, "prompt": d.prompt, "user_answer": d.user_answer, "score": d.score, "feedback_json": d.feedback_json} for d in drills],
    }


def import_em_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_em_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "em")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(select(LabProgress).where(LabProgress.factory_id == "em").where(LabProgress.step_id == ldata.get("step_id", "")))
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(LabProgress(factory_id="em", lab_id=str(ldata.get("lab_id", "")), step_id=str(ldata.get("step_id")), completed=bool(ldata.get("completed", True))))
    db.commit()


@router.get("/curriculum")
def get_em_curriculum_endpoint():
    return get_full_em_curriculum()


@router.get("/metrics")
def get_em_metrics_endpoint(db: Session = Depends(get_db)):
    return get_em_summary_metrics(db)


@router.post("/analyze/field")
def analyze_field_endpoint(payload: EmFieldRequest):
    return analyze_electric_field(
        preset=payload.preset,
        q1_uc=payload.q1_uc,
        q2_uc=payload.q2_uc,
        separation_m=payload.separation_m,
        test_x=payload.test_x,
        test_y=payload.test_y,
    )


@router.post("/analyze/circuit")
def analyze_circuit_endpoint(payload: EmCircuitRequest):
    return analyze_circuit_and_faraday(
        mode=payload.mode,
        voltage_v=payload.voltage_v,
        r1_ohm=payload.r1_ohm,
        r2_ohm=payload.r2_ohm,
        topology=payload.topology,
        capacitance_uf=payload.capacitance_uf,
        inductance_mh=payload.inductance_mh,
        freq_hz=payload.freq_hz,
        b_tesla=payload.b_tesla,
        coil_turns=payload.coil_turns,
        rpm=payload.rpm,
    )


@router.post("/analyze/optics")
def analyze_optics_endpoint(payload: EmOpticsRequest):
    return analyze_optics_bench(
        mode=payload.mode,
        n1=payload.n1,
        n2=payload.n2,
        incident_deg=payload.incident_deg,
        focal_length_cm=payload.focal_length_cm,
        object_dist_cm=payload.object_dist_cm,
        film_thickness_nm=payload.film_thickness_nm,
        film_n=payload.film_n,
    )


def _evaluate_em_quiz(payload: EmQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in EM_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="em",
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
def submit_em_quiz(payload: EmQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_em_quiz(payload, db)


@router.post("/quiz/check")
def check_em_quiz(payload: EmQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_em_quiz(payload, db)
