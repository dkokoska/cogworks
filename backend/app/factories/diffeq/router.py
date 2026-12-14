"""FastAPI router and seeding/snapshot helpers for Differential Equations, Chaos & Complex Systems."""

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
from app.factories.diffeq.data import (
    DIFFEQ_LABS,
    DIFFEQ_QUIZ_QUESTIONS,
    DIFFEQ_SRS_CARDS,
    DIFFEQ_UNITS,
    get_full_diffeq_curriculum,
)
from app.factories.diffeq.engine import (
    analyze_chaos_attractor,
    analyze_coupled_dynamics,
    analyze_phase_portrait,
)
from app.factories.diffeq.playbook import render_diffeq_playbook_html

router = APIRouter(prefix="/api/factories/diffeq", tags=["diffeq"])


class PhaseRequest(BaseModel):
    damping_c: float = 0.4
    stiffness_k: float = 2.0
    mass_m: float = 1.0
    x0: float = 2.0
    v0: float = 0.0
    preset: str = "custom"


class CoupledRequest(BaseModel):
    mode: str = "sir"
    beta: float = 0.45
    gamma: float = 0.15
    vaccination_pct: float = 0.0
    initial_infected_pct: float = 1.0
    alpha: float = 0.8
    pred_beta: float = 0.35
    delta: float = 0.18
    pred_gamma: float = 0.45
    prey0: float = 3.0
    pred0: float = 1.5


class ChaosRequest(BaseModel):
    mode: str = "logistic"
    r: float = 3.75
    x0: float = 0.4
    eps: float = 1e-4
    sigma: float = 10.0
    rho: float = 28.0
    beta: float = 2.667


class DiffEqQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_diffeq_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Differential Equations SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "diffeq")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "diffeq"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "diffeq"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "diffeq"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "diffeq"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in DIFFEQ_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="diffeq",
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


def reset_diffeq_progress(db: Session) -> None:
    seed_diffeq_data(db, force=True)


def get_diffeq_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="diffeq")
    total_steps = sum(len(l["steps"]) for l in DIFFEQ_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "diffeq")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "diffeq")).all())
    return {
        "units": len(DIFFEQ_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_diffeq_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "diffeq").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "diffeq").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "diffeq").order_by(DrillAttempt.id)).all()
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


def import_diffeq_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_diffeq_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "diffeq")).all()}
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
            .where(LabProgress.factory_id == "diffeq")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="diffeq",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_diffeq_curriculum_endpoint():
    return get_full_diffeq_curriculum()


@router.get("/metrics")
def get_diffeq_metrics_endpoint(db: Session = Depends(get_db)):
    return get_diffeq_summary_metrics(db)


@router.post("/labs/phase")
def run_phase_lab(payload: PhaseRequest):
    return analyze_phase_portrait(
        damping_c=payload.damping_c,
        stiffness_k=payload.stiffness_k,
        mass_m=payload.mass_m,
        x0=payload.x0,
        v0=payload.v0,
        preset=payload.preset,
    )


@router.post("/labs/coupled")
def run_coupled_lab(payload: CoupledRequest):
    return analyze_coupled_dynamics(
        mode=payload.mode,
        beta=payload.beta,
        gamma=payload.gamma,
        vaccination_pct=payload.vaccination_pct,
        initial_infected_pct=payload.initial_infected_pct,
        alpha=payload.alpha,
        pred_beta=payload.pred_beta,
        delta=payload.delta,
        pred_gamma=payload.pred_gamma,
        prey0=payload.prey0,
        pred0=payload.pred0,
    )


@router.post("/labs/chaos")
def run_chaos_lab(payload: ChaosRequest):
    return analyze_chaos_attractor(
        mode=payload.mode,
        r=payload.r,
        x0=payload.x0,
        eps=payload.eps,
        sigma=payload.sigma,
        rho=payload.rho,
        beta=payload.beta,
    )


def _evaluate_diffeq_quiz(payload: DiffEqQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in DIFFEQ_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="diffeq",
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
def check_diffeq_quiz(payload: DiffEqQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_diffeq_quiz(payload, db)


@router.post("/quiz/submit")
def submit_diffeq_quiz(payload: DiffEqQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_diffeq_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_diffeq_playbook():
    return HTMLResponse(render_diffeq_playbook_html())
