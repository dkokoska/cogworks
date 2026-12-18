"""FastAPI router and seeding/snapshot lifecycle hooks for Architecture, Structures & Urban Systems (architecture)."""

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
from app.factories.architecture.data import (
    ARCHITECTURE_QUIZ_QUESTIONS,
    ARCHITECTURE_SRS_CARDS,
    get_full_architecture_curriculum,
)
from app.factories.architecture.engine import (
    evaluate_braess_traffic,
    evaluate_passive_solar,
    evaluate_seismic_damper,
    evaluate_warren_truss,
)
from app.factories.architecture.playbook import render_architecture_playbook_html

router = APIRouter(prefix="/api/factories/architecture", tags=["architecture"])

_Q_BY_ID = {q["id"]: q for q in ARCHITECTURE_QUIZ_QUESTIONS}


class TrussRequest(BaseModel):
    load_kn: float = 120.0
    truss_height_m: float = 3.5
    load_pos: str = "center"
    capacity_kn: float = 160.0


class BraessRequest(BaseModel):
    shortcut_open: bool = True
    shortcut_delay: float = 0.0
    demand_scale: float = 1.0


class SolarRequest(BaseModel):
    season: str = "winter"
    overhang_m: float = 1.0
    thermal_mass: float = 3.0
    r_value: float = 32.0


class SeismicRequest(BaseModel):
    tmd_mass_ratio: float = 0.05
    tmd_tuning: float = 0.95
    tmd_damping: float = 0.14
    quake_freq_hz: float = 0.25
    base_isolated: bool = False


class ArchitectureQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_architecture_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Architecture, Structures & Urban Systems SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "architecture")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "architecture"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "architecture"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in ARCHITECTURE_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="architecture",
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


def reset_architecture_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "architecture"))
    db.commit()
    seed_architecture_data(db, force=True)
    return {"reset": True, "factory_id": "architecture", "cards": len(ARCHITECTURE_SRS_CARDS)}


def get_architecture_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "architecture")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "architecture", LabProgress.completed.is_(True))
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


def export_architecture_snapshot(db: Session) -> dict[str, Any]:
    lp = db.scalars(select(LabProgress).where(LabProgress.factory_id == "architecture")).all()
    return {
        "lab_progress": [
            {"lab_id": item.lab_id, "step_id": item.step_id, "completed": item.completed}
            for item in lp
        ],
    }


def import_architecture_snapshot(db: Session, payload: dict[str, Any]) -> None:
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
                    LabProgress.factory_id == "architecture",
                    LabProgress.lab_id == str(lab_id),
                    LabProgress.step_id == str(step_id),
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="architecture",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_architecture_curriculum_endpoint():
    return get_full_architecture_curriculum()


@router.get("/metrics")
def get_architecture_metrics_endpoint(db: Session = Depends(get_db)):
    return get_architecture_summary_metrics(db)


@router.post("/labs/truss")
def run_truss_lab(payload: TrussRequest):
    return evaluate_warren_truss(
        load_kn=payload.load_kn,
        truss_height_m=payload.truss_height_m,
        load_pos=payload.load_pos,
        capacity_kn=payload.capacity_kn,
    )


@router.post("/labs/braess")
def run_braess_lab(payload: BraessRequest):
    return evaluate_braess_traffic(
        shortcut_open=payload.shortcut_open,
        shortcut_delay=payload.shortcut_delay,
        demand_scale=payload.demand_scale,
    )


@router.post("/labs/solar")
def run_solar_lab(payload: SolarRequest):
    return evaluate_passive_solar(
        season=payload.season,
        overhang_m=payload.overhang_m,
        thermal_mass=payload.thermal_mass,
        r_value=payload.r_value,
    )


@router.post("/labs/seismic")
def run_seismic_lab(payload: SeismicRequest):
    return evaluate_seismic_damper(
        tmd_mass_ratio=payload.tmd_mass_ratio,
        tmd_tuning=payload.tmd_tuning,
        tmd_damping=payload.tmd_damping,
        quake_freq_hz=payload.quake_freq_hz,
        base_isolated=payload.base_isolated,
    )


@router.post("/quiz/check")
def check_architecture_quiz(payload: ArchitectureQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown architecture question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_architecture_playbook():
    return render_architecture_playbook_html()
