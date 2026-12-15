"""FastAPI router and seeding/snapshot lifecycle hooks for Physical Chemistry (pchem)."""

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
from app.factories.pchem.data import (
    PCHEM_QUIZ_QUESTIONS,
    PCHEM_SRS_CARDS,
    get_full_pchem_curriculum,
)
from app.factories.pchem.engine import (
    evaluate_phase_dynamics,
    evaluate_quantum_mo,
    evaluate_statmech_partition,
)
from app.factories.pchem.playbook import render_pchem_playbook_html

router = APIRouter(prefix="/api/factories/pchem", tags=["pchem"])

_Q_BY_ID = {q["id"]: q for q in PCHEM_QUIZ_QUESTIONS}


class StatMechRequest(BaseModel):
    molecule_id: str = "n2"
    temp_k: float = 300.0
    pressure_atm: float = 1.0
    activation_dh_kj: float = 65.0
    activation_ds_j: float = -45.0


class QuantumMoRequest(BaseModel):
    mode: str = "huckel"
    system_id: str = "benzene"
    de_ev: float = 4.5
    alpha_a: float = 1.9
    r_eq_a: float = 1.13
    delta_r_a: float = 0.16


class PhaseDynamicsRequest(BaseModel):
    mode: str = "phase"
    system_id: str = "eutectic_sn_pb"
    x_b: float = 0.65
    temp_k: float = 490.0
    dg0_ev: float = -0.8
    lambda_ev: float = 1.0
    temp_et_k: float = 298.0


class PchemQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_pchem_data(db: Session, force: bool = False) -> None:
    """Seed the 24 P-Chem SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "pchem")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "pchem"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "pchem"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in PCHEM_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="pchem",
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


def reset_pchem_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "pchem"))
    db.commit()
    seed_pchem_data(db, force=True)


def get_pchem_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "pchem")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "pchem", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 3,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(steps_done),
    }


def export_pchem_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "pchem").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "pchem")).all()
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


def import_pchem_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_pchem_data(db, force=True)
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
                    LabProgress.factory_id == "pchem",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="pchem",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_pchem_curriculum_endpoint():
    return get_full_pchem_curriculum()


@router.get("/metrics")
def get_pchem_metrics_endpoint(db: Session = Depends(get_db)):
    return get_pchem_summary_metrics(db)


@router.post("/analyze/statmech")
def run_statmech_lab(payload: StatMechRequest):
    return evaluate_statmech_partition(
        molecule_id=payload.molecule_id,
        temp_k=payload.temp_k,
        pressure_atm=payload.pressure_atm,
        activation_dh_kj=payload.activation_dh_kj,
        activation_ds_j=payload.activation_ds_j,
    )


@router.post("/analyze/quantum-mo")
def run_quantum_mo_lab(payload: QuantumMoRequest):
    return evaluate_quantum_mo(
        mode=payload.mode,
        system_id=payload.system_id,
        de_ev=payload.de_ev,
        alpha_a=payload.alpha_a,
        r_eq_a=payload.r_eq_a,
        delta_r_a=payload.delta_r_a,
    )


@router.post("/analyze/phase-dynamics")
def run_phase_dynamics_lab(payload: PhaseDynamicsRequest):
    return evaluate_phase_dynamics(
        mode=payload.mode,
        system_id=payload.system_id,
        x_b=payload.x_b,
        temp_k=payload.temp_k,
        dg0_ev=payload.dg0_ev,
        lambda_ev=payload.lambda_ev,
        temp_et_k=payload.temp_et_k,
    )


@router.post("/quiz/check")
def check_pchem_quiz(payload: PchemQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown pchem question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_pchem_playbook():
    return render_pchem_playbook_html()
