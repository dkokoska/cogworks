"""FastAPI router and seeding/snapshot lifecycle hooks for Pharmacology, Dosing & Immunology (pharma)."""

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
from app.factories.pharma.data import (
    PHARMA_QUIZ_QUESTIONS,
    PHARMA_SRS_CARDS,
    get_full_pharma_curriculum,
)
from app.factories.pharma.engine import (
    evaluate_adaptive_immunity,
    evaluate_pk_dosing,
    evaluate_receptor_pd,
    evaluate_resistance_evolution,
)
from app.factories.pharma.playbook import render_pharma_playbook_html

router = APIRouter(prefix="/api/factories/pharma", tags=["pharma"])

_Q_BY_ID = {q["id"]: q for q in PHARMA_QUIZ_QUESTIONS}


class PkRequest(BaseModel):
    dose_mg: float = 100.0
    interval_h: float = 8.0
    half_life_h: float = 8.0
    loading_mult: float = 1.0
    clearance_scale: float = 1.0


class ReceptorRequest(BaseModel):
    mode: str = "full_agonist"
    inhibitor_conc: float = 0.0
    hill_n: float = 1.5


class ImmunityRequest(BaseModel):
    memory_primed: bool = False
    immune_strength: float = 1.0
    virulence_rate: float = 0.85


class ResistanceRequest(BaseModel):
    antibiotic_conc: float = 4.5
    stop_day: int = 10
    combo_therapy: bool = False


class PharmaQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_pharma_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Pharmacology & Immunology SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "pharma")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "pharma"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "pharma"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in PHARMA_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="pharma",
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


def reset_pharma_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "pharma"))
    db.commit()
    seed_pharma_data(db, force=True)
    return {"reset": True, "factory_id": "pharma", "cards": len(PHARMA_SRS_CARDS)}


def get_pharma_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "pharma")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "pharma", LabProgress.completed.is_(True))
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


def export_pharma_snapshot(db: Session) -> dict[str, Any]:
    lp = db.scalars(select(LabProgress).where(LabProgress.factory_id == "pharma")).all()
    return {
        "lab_progress": [
            {"lab_id": item.lab_id, "step_id": item.step_id, "completed": item.completed}
            for item in lp
        ],
    }


def import_pharma_snapshot(db: Session, payload: dict[str, Any]) -> None:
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
                    LabProgress.factory_id == "pharma",
                    LabProgress.lab_id == str(lab_id),
                    LabProgress.step_id == str(step_id),
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="pharma",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_pharma_curriculum_endpoint():
    return get_full_pharma_curriculum()


@router.get("/metrics")
def get_pharma_metrics_endpoint(db: Session = Depends(get_db)):
    return get_pharma_summary_metrics(db)


@router.post("/labs/pk")
def run_pk_lab(payload: PkRequest):
    return evaluate_pk_dosing(
        dose_mg=payload.dose_mg,
        interval_h=payload.interval_h,
        half_life_h=payload.half_life_h,
        loading_mult=payload.loading_mult,
        clearance_scale=payload.clearance_scale,
    )


@router.post("/labs/receptor")
def run_receptor_lab(payload: ReceptorRequest):
    return evaluate_receptor_pd(
        mode=payload.mode,
        inhibitor_conc=payload.inhibitor_conc,
        hill_n=payload.hill_n,
    )


@router.post("/labs/immunity")
def run_immunity_lab(payload: ImmunityRequest):
    return evaluate_adaptive_immunity(
        memory_primed=payload.memory_primed,
        immune_strength=payload.immune_strength,
        virulence_rate=payload.virulence_rate,
    )


@router.post("/labs/resistance")
def run_resistance_lab(payload: ResistanceRequest):
    return evaluate_resistance_evolution(
        antibiotic_conc=payload.antibiotic_conc,
        stop_day=payload.stop_day,
        combo_therapy=payload.combo_therapy,
    )


@router.post("/quiz/check")
def check_pharma_quiz(payload: PharmaQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown pharma question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_pharma_playbook():
    return render_pharma_playbook_html()
