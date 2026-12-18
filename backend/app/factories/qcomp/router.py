"""FastAPI router and seeding/snapshot lifecycle hooks for Quantum Computing, Circuits & Error Correction (qcomp)."""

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
from app.factories.qcomp.data import (
    QCOMP_QUIZ_QUESTIONS,
    QCOMP_SRS_CARDS,
    get_full_qcomp_curriculum,
)
from app.factories.qcomp.engine import (
    evaluate_bb84_qkd,
    evaluate_circuit_entanglement,
    evaluate_grover_search,
    evaluate_qec_syndrome,
)
from app.factories.qcomp.playbook import render_qcomp_playbook_html

router = APIRouter(prefix="/api/factories/qcomp", tags=["qcomp"])

_Q_BY_ID = {q["id"]: q for q in QCOMP_QUIZ_QUESTIONS}


class CircuitRequest(BaseModel):
    mode: str = "bell_phi_plus"
    ry_theta_deg: float = 90.0
    apply_cnot: bool = True
    apply_z_flip: bool = False
    apply_h2: bool = False


class GroverRequest(BaseModel):
    target_index: int = 11
    iterations: int = 3
    n_qubits: int = 4


class QecRequest(BaseModel):
    code_type: str = "bit_flip_3"
    error_qubit: int = 1
    error_type: str = "X"
    physical_p: float = 0.04


class Bb84Request(BaseModel):
    eve_rate: float = 0.0
    channel_noise: float = 0.01
    n_photons: int = 48
    seed: int = 23


class QcompQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_qcomp_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Quantum Computing SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "qcomp")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "qcomp"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "qcomp"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in QCOMP_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="qcomp",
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


def reset_qcomp_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "qcomp"))
    db.commit()
    seed_qcomp_data(db, force=True)
    return {"reset": True, "factory_id": "qcomp", "cards": len(QCOMP_SRS_CARDS)}


def get_qcomp_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "qcomp")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "qcomp", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(completed_steps),
    }


def export_qcomp_snapshot(db: Session) -> dict[str, Any]:
    lp = db.scalars(select(LabProgress).where(LabProgress.factory_id == "qcomp")).all()
    return {
        "lab_progress": [
            {"lab_id": item.lab_id, "step_id": item.step_id, "completed": item.completed}
            for item in lp
        ],
    }


def import_qcomp_snapshot(db: Session, payload: dict[str, Any]) -> None:
    if not isinstance(payload, dict):
        return
    lp_list = payload.get("lab_progress")
    if isinstance(lp_list, list):
        for lp_item in lp_list:
            lab_id = lp_item.get("lab_id")
            step_id = lp_item.get("step_id")
            if not lab_id or not step_id:
                continue
            existing = db.scalar(
                select(LabProgress).where(
                    LabProgress.factory_id == "qcomp",
                    LabProgress.lab_id == str(lab_id),
                    LabProgress.step_id == str(step_id),
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="qcomp",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_qcomp_curriculum_endpoint():
    return get_full_qcomp_curriculum()


@router.get("/metrics")
def get_qcomp_metrics_endpoint(db: Session = Depends(get_db)):
    return get_qcomp_summary_metrics(db)


@router.post("/labs/circuit")
def run_circuit_lab(payload: CircuitRequest):
    return evaluate_circuit_entanglement(
        mode=payload.mode,
        ry_theta_deg=payload.ry_theta_deg,
        apply_cnot=payload.apply_cnot,
        apply_z_flip=payload.apply_z_flip,
        apply_h2=payload.apply_h2,
    )


@router.post("/labs/grover")
def run_grover_lab(payload: GroverRequest):
    return evaluate_grover_search(
        target_index=payload.target_index,
        iterations=payload.iterations,
        n_qubits=payload.n_qubits,
    )


@router.post("/labs/qec")
def run_qec_lab(payload: QecRequest):
    return evaluate_qec_syndrome(
        code_type=payload.code_type,
        error_qubit=payload.error_qubit,
        error_type=payload.error_type,
        physical_p=payload.physical_p,
    )


@router.post("/labs/bb84")
def run_bb84_lab(payload: Bb84Request):
    return evaluate_bb84_qkd(
        eve_rate=payload.eve_rate,
        channel_noise=payload.channel_noise,
        n_photons=payload.n_photons,
        seed=payload.seed,
    )


@router.post("/quiz/check")
def check_qcomp_quiz(payload: QcompQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown qcomp question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_qcomp_playbook():
    return render_qcomp_playbook_html()
