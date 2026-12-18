"""FastAPI router and seeding/snapshot lifecycle hooks for Visual Design, Typography & Color Science (design)."""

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
from app.factories.design.data import (
    DESIGN_QUIZ_QUESTIONS,
    DESIGN_SRS_CARDS,
    get_full_design_curriculum,
)
from app.factories.design.engine import (
    evaluate_camera_optics,
    evaluate_color_contrast,
    evaluate_gestalt_hierarchy,
    evaluate_typography_grid,
)
from app.factories.design.playbook import render_design_playbook_html

router = APIRouter(prefix="/api/factories/design", tags=["design"])

_Q_BY_ID = {q["id"]: q for q in DESIGN_QUIZ_QUESTIONS}


class ColorRequest(BaseModel):
    hue_deg: float = 240.0
    lightness: float = 0.50
    chroma: float = 0.14
    bg_hex_mode: str = "dark"


class TypographyRequest(BaseModel):
    base_px: float = 16.0
    scale_ratio: float = 1.25
    line_height: float = 1.55
    measure_ch: float = 64.0
    grid_unit_px: float = 8.0


class GestaltRequest(BaseModel):
    inner_gap_px: float = 10.0
    outer_gap_px: float = 40.0
    color_contrast: float = 0.80
    common_region: bool = True
    accent_ratio: float = 0.16


class OpticsRequest(BaseModel):
    focal_length_mm: float = 85.0
    aperture_f: float = 1.4
    subject_dist_m: float = 2.0
    sensor_crop: float = 1.0


class DesignQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_design_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Visual Design & Optics SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "design")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "design"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "design"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in DESIGN_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="design",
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


def reset_design_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "design"))
    db.commit()
    seed_design_data(db, force=True)
    return {"reset": True, "factory_id": "design", "cards": len(DESIGN_SRS_CARDS)}


def get_design_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "design")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "design", LabProgress.completed.is_(True))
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


def export_design_snapshot(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(LabProgress).where(LabProgress.factory_id == "design")).all()
    return {
        "factory_id": "design",
        "lab_progress": [
            {"lab_id": r.lab_id, "step_id": r.step_id, "completed": bool(r.completed)}
            for r in rows
        ],
    }


def import_design_snapshot(db: Session, payload: dict[str, Any]) -> dict[str, Any]:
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
                LabProgress.factory_id == "design",
                LabProgress.step_id == step_id,
            )
        )
        if existing:
            existing.completed = completed
        else:
            db.add(LabProgress(factory_id="design", lab_id=lab_id, step_id=step_id, completed=completed))
        restored += 1
    db.commit()
    return {"restored": restored}


@router.get("/curriculum")
def get_design_curriculum_endpoint():
    return get_full_design_curriculum()


@router.get("/metrics")
def get_design_metrics_endpoint(db: Session = Depends(get_db)):
    return get_design_summary_metrics(db)


@router.post("/labs/color")
def run_color_lab(payload: ColorRequest):
    return evaluate_color_contrast(
        hue_deg=payload.hue_deg,
        lightness=payload.lightness,
        chroma=payload.chroma,
        bg_hex_mode=payload.bg_hex_mode,
    )


@router.post("/labs/typography")
def run_typography_lab(payload: TypographyRequest):
    return evaluate_typography_grid(
        base_px=payload.base_px,
        scale_ratio=payload.scale_ratio,
        line_height=payload.line_height,
        measure_ch=payload.measure_ch,
        grid_unit_px=payload.grid_unit_px,
    )


@router.post("/labs/gestalt")
def run_gestalt_lab(payload: GestaltRequest):
    return evaluate_gestalt_hierarchy(
        inner_gap_px=payload.inner_gap_px,
        outer_gap_px=payload.outer_gap_px,
        color_contrast=payload.color_contrast,
        common_region=payload.common_region,
        accent_ratio=payload.accent_ratio,
    )


@router.post("/labs/optics")
def run_optics_lab(payload: OpticsRequest):
    return evaluate_camera_optics(
        focal_length_mm=payload.focal_length_mm,
        aperture_f=payload.aperture_f,
        subject_dist_m=payload.subject_dist_m,
        sensor_crop=payload.sensor_crop,
    )


@router.post("/quiz/check")
def check_design_quiz(payload: DesignQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown design question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_design_playbook():
    return render_design_playbook_html()
