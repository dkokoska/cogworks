"""FastAPI router and seeding/snapshot lifecycle hooks for Visual Geometry, Trigonometry & Spatial Intuition (geometry)."""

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
from app.factories.geometry.data import (
    GEOMETRY_QUIZ_QUESTIONS,
    GEOMETRY_SRS_CARDS,
    get_full_geometry_curriculum,
)
from app.factories.geometry.engine import (
    evaluate_conic,
    evaluate_spatial_3d,
    evaluate_triangle,
    evaluate_unit_circle,
)
from app.factories.geometry.playbook import render_geometry_playbook_html

router = APIRouter(prefix="/api/factories/geometry", tags=["geometry"])

_Q_BY_ID = {q["id"]: q for q in GEOMETRY_QUIZ_QUESTIONS}


class UnitCircleRequest(BaseModel):
    angle_deg: float = 30.0
    radius: float = 1.0
    freq: float = 1.0


class TriangleRequest(BaseModel):
    side_a: float = 3.0
    side_b: float = 4.0
    angle_c_deg: float = 90.0


class ConicRequest(BaseModel):
    eccentricity: float = 0.65
    semi_latus: float = 3.0


class SpatialRequest(BaseModel):
    shape: str = "cube"
    scale_k: float = 2.0
    yaw_deg: float = 35.0
    pitch_deg: float = 22.0


class GeometryQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_geometry_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Visual Geometry & Trig SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "geometry")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "geometry"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "geometry"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in GEOMETRY_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="geometry",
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


def reset_geometry_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "geometry"))
    db.commit()
    seed_geometry_data(db, force=True)
    return {"reset": True, "factory_id": "geometry", "cards": len(GEOMETRY_SRS_CARDS)}


def get_geometry_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "geometry")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "geometry", LabProgress.completed.is_(True))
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


def export_geometry_snapshot(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(LabProgress).where(LabProgress.factory_id == "geometry")).all()
    return {
        "factory_id": "geometry",
        "lab_progress": [
            {"lab_id": r.lab_id, "step_id": r.step_id, "completed": bool(r.completed)}
            for r in rows
        ],
    }


def import_geometry_snapshot(db: Session, payload: dict[str, Any]) -> dict[str, Any]:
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
                LabProgress.factory_id == "geometry",
                LabProgress.step_id == step_id,
            )
        )
        if existing:
            existing.completed = completed
        else:
            db.add(LabProgress(factory_id="geometry", lab_id=lab_id, step_id=step_id, completed=completed))
        restored += 1
    db.commit()
    return {"restored": restored}


@router.get("/curriculum")
def get_geometry_curriculum_endpoint():
    return get_full_geometry_curriculum()


@router.get("/metrics")
def get_geometry_metrics_endpoint(db: Session = Depends(get_db)):
    return get_geometry_summary_metrics(db)


@router.post("/labs/unit-circle")
def run_unit_circle_lab(payload: UnitCircleRequest):
    return evaluate_unit_circle(angle_deg=payload.angle_deg, radius=payload.radius, freq=payload.freq)


@router.post("/labs/triangle")
def run_triangle_lab(payload: TriangleRequest):
    return evaluate_triangle(side_a=payload.side_a, side_b=payload.side_b, angle_c_deg=payload.angle_c_deg)


@router.post("/labs/conics")
def run_conics_lab(payload: ConicRequest):
    return evaluate_conic(eccentricity=payload.eccentricity, semi_latus=payload.semi_latus)


@router.post("/labs/spatial")
def run_spatial_lab(payload: SpatialRequest):
    return evaluate_spatial_3d(
        shape=payload.shape,
        scale_k=payload.scale_k,
        yaw_deg=payload.yaw_deg,
        pitch_deg=payload.pitch_deg,
    )


@router.post("/quiz/check")
def check_geometry_quiz(payload: GeometryQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown geometry question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_geometry_playbook():
    return render_geometry_playbook_html()
