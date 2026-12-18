"""FastAPI router and seeding/snapshot lifecycle hooks for Control Theory, Cybernetics & Robotics (control)."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.control.data import (
    CONTROL_QUIZ_QUESTIONS,
    CONTROL_SRS_CARDS,
    get_full_control_curriculum,
)
from app.factories.control.engine import (
    evaluate_kalman_fusion,
    evaluate_pid_response,
    evaluate_robotics_lqr,
    evaluate_root_locus,
)
from app.factories.control.playbook import render_control_playbook_html

router = APIRouter(prefix="/api/factories/control", tags=["control"])

_Q_BY_ID = {q["id"]: q for q in CONTROL_QUIZ_QUESTIONS}


class PidRequest(BaseModel):
    mode: str = "hover"
    kp: float = 5.2
    ki: float = 1.6
    kd: float = 3.0
    setpoint: float = 1.0
    disturbance: float = 0.0
    anti_windup: bool = True


class LocusRequest(BaseModel):
    plant_id: str = "three_pole_breakaway"
    gain_k: float = 10.0
    delay_s: float = 0.0


class KalmanRequest(BaseModel):
    q_noise: float = 0.14
    r_noise: float = 1.4
    gps_dropout: bool = False
    steps: int = 40
    seed: int = 7


class RoboticsRequest(BaseModel):
    target_x: float = 1.15
    target_y: float = 0.85
    l1: float = 1.0
    l2: float = 0.85
    elbow_up: bool = True
    q_weight: float = 12.0
    r_weight: float = 1.0


class ControlQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_control_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Control Theory SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "control")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "control"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "control"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in CONTROL_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="control",
                unit_id=item["unit_id"],
                topic=item["topic"],
                difficulty=item["difficulty"],
                card_type=item["card_type"],
                front=item["front"],
                back=item["back"],
                hint=item["hint"],
                formula_or_smiles=item["formula_or_smiles"],
                due_at=now,
            )
        )
    if to_add:
        db.add_all(to_add)
        db.commit()


def reset_control_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "control"))
    db.commit()
    seed_control_data(db, force=True)


def get_control_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "control")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "control", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(steps_done),
    }


def export_control_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "control").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "control")).all()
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
            }
            for c in cards
        ],
        "lab_progress": [
            {"lab_id": lp.lab_id, "step_id": lp.step_id, "completed": lp.completed}
            for lp in labs
        ],
    }


def import_control_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_control_data(db, force=True)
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
    for lp_item in payload.get("lab_progress", []):
        lab_id = lp_item.get("lab_id")
        step_id = lp_item.get("step_id")
        if lab_id and step_id:
            existing = db.scalar(
                select(LabProgress).where(
                    LabProgress.factory_id == "control",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="control",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_control_curriculum_endpoint():
    return get_full_control_curriculum()


@router.get("/metrics")
def get_control_metrics_endpoint(db: Session = Depends(get_db)):
    return get_control_summary_metrics(db)


@router.post("/labs/pid")
def run_pid_lab(payload: PidRequest):
    return evaluate_pid_response(
        mode=payload.mode,
        kp=payload.kp,
        ki=payload.ki,
        kd=payload.kd,
        setpoint=payload.setpoint,
        disturbance=payload.disturbance,
        anti_windup=payload.anti_windup,
    )


@router.post("/labs/locus")
def run_locus_lab(payload: LocusRequest):
    return evaluate_root_locus(
        plant_id=payload.plant_id,
        gain_k=payload.gain_k,
        delay_s=payload.delay_s,
    )


@router.post("/labs/kalman")
def run_kalman_lab(payload: KalmanRequest):
    return evaluate_kalman_fusion(
        q_noise=payload.q_noise,
        r_noise=payload.r_noise,
        gps_dropout=payload.gps_dropout,
        steps=payload.steps,
        seed=payload.seed,
    )


@router.post("/labs/robotics")
def run_robotics_lab(payload: RoboticsRequest):
    return evaluate_robotics_lqr(
        target_x=payload.target_x,
        target_y=payload.target_y,
        l1=payload.l1,
        l2=payload.l2,
        elbow_up=payload.elbow_up,
        q_weight=payload.q_weight,
        r_weight=payload.r_weight,
    )


@router.post("/quiz/check")
def check_control_quiz(payload: ControlQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown control question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_control_playbook():
    return render_control_playbook_html()
