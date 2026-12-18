"""FastAPI router and seeding/snapshot lifecycle hooks for Earth Science, Geology & Weather Systems (geoscience)."""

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
from app.factories.geoscience.data import (
    GEOSCIENCE_QUIZ_QUESTIONS,
    GEOSCIENCE_SRS_CARDS,
    get_full_geoscience_curriculum,
)
from app.factories.geoscience.engine import (
    evaluate_carbon_thermohaline,
    evaluate_coriolis_weather,
    evaluate_plate_tectonics,
    evaluate_seismic_waves,
)
from app.factories.geoscience.playbook import render_geoscience_playbook_html

router = APIRouter(prefix="/api/factories/geoscience", tags=["geoscience"])

_Q_BY_ID = {q["id"]: q for q in GEOSCIENCE_QUIZ_QUESTIONS}


class PlateRequest(BaseModel):
    boundary_type: str = "convergent_subduction"
    speed_cm_yr: float = 6.0
    age_myr: float = 20.0


class SeismicRequest(BaseModel):
    epicenter_km: float = 1200.0
    magnitude_mw: float = 7.0
    core_angle_deg: float = 115.0


class AtmosphereRequest(BaseModel):
    latitude_deg: float = 35.0
    wind_speed_ms: float = 15.0
    mountain_height_km: float = 3.0
    sea_temp_c: float = 28.0


class ClimateRequest(BaseModel):
    co2_ppm: float = 420.0
    albedo: float = 0.30
    freshwater_melt: float = 0.25


class GeoscienceQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_geoscience_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Earth Science SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "geoscience")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "geoscience"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "geoscience"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in GEOSCIENCE_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="geoscience",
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


def reset_geoscience_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "geoscience"))
    db.commit()
    seed_geoscience_data(db, force=True)
    return {"reset": True, "factory_id": "geoscience", "cards": len(GEOSCIENCE_SRS_CARDS)}


def get_geoscience_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "geoscience")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "geoscience", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "labs_completed": len(completed_steps),
    }


def export_geoscience_snapshot(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(LabProgress).where(LabProgress.factory_id == "geoscience")).all()
    return {
        "factory_id": "geoscience",
        "lab_progress": [
            {"lab_id": r.lab_id, "step_id": r.step_id, "completed": bool(r.completed)}
            for r in rows
        ],
    }


def import_geoscience_snapshot(db: Session, payload: dict[str, Any]) -> dict[str, Any]:
    items = payload.get("lab_progress") or []
    restored = 0
    for item in items:
        step_id = str(item.get("step_id") or "").strip()
        if not step_id:
            continue
        lab_id = str(item.get("lab_id") or "").strip()
        completed = bool(item.get("completed", True))
        existing = db.scalar(
            select(LabProgress).where(
                LabProgress.factory_id == "geoscience",
                LabProgress.step_id == step_id,
            )
        )
        if existing:
            existing.completed = completed
        else:
            db.add(LabProgress(factory_id="geoscience", lab_id=lab_id, step_id=step_id, completed=completed))
        restored += 1
    db.commit()
    return {"restored": restored}


@router.get("/curriculum")
def get_geoscience_curriculum_endpoint():
    return get_full_geoscience_curriculum()


@router.get("/metrics")
def get_geoscience_metrics_endpoint(db: Session = Depends(get_db)):
    return get_geoscience_summary_metrics(db)


@router.post("/labs/plates")
def run_plate_tectonics_lab(payload: PlateRequest):
    return evaluate_plate_tectonics(
        boundary_type=payload.boundary_type,
        speed_cm_yr=payload.speed_cm_yr,
        age_myr=payload.age_myr,
    )


@router.post("/labs/seismic")
def run_seismic_waves_lab(payload: SeismicRequest):
    return evaluate_seismic_waves(
        epicenter_km=payload.epicenter_km,
        magnitude_mw=payload.magnitude_mw,
        core_angle_deg=payload.core_angle_deg,
    )


@router.post("/labs/atmosphere")
def run_coriolis_weather_lab(payload: AtmosphereRequest):
    return evaluate_coriolis_weather(
        latitude_deg=payload.latitude_deg,
        wind_speed_ms=payload.wind_speed_ms,
        mountain_height_km=payload.mountain_height_km,
        sea_temp_c=payload.sea_temp_c,
    )


@router.post("/labs/climate")
def run_carbon_climate_lab(payload: ClimateRequest):
    return evaluate_carbon_thermohaline(
        co2_ppm=payload.co2_ppm,
        albedo=payload.albedo,
        freshwater_melt=payload.freshwater_melt,
    )


@router.post("/quiz/check")
def check_geoscience_quiz(payload: GeoscienceQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown geoscience question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_geoscience_playbook():
    return render_geoscience_playbook_html()
