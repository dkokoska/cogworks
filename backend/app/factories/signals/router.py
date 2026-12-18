"""FastAPI router and seeding/snapshot lifecycle hooks for Signal Processing, DSP & Acoustics (signals)."""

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
from app.factories.signals.data import (
    SIGNALS_QUIZ_QUESTIONS,
    SIGNALS_SRS_CARDS,
    get_full_signals_curriculum,
)
from app.factories.signals.engine import (
    evaluate_fft2d_mask,
    evaluate_fourier_synth,
    evaluate_nyquist_sampling,
    evaluate_zplane_filter,
)
from app.factories.signals.playbook import render_signals_playbook_html

router = APIRouter(prefix="/api/factories/signals", tags=["signals"])

_Q_BY_ID = {q["id"]: q for q in SIGNALS_QUIZ_QUESTIONS}


class FourierRequest(BaseModel):
    harmonics: list[float] | None = None
    fundamental_hz: float = 220.0


class NyquistRequest(BaseModel):
    signal_hz: float = 17.0
    sample_rate_hz: float = 20.0
    anti_alias: bool = False
    window_type: str = "hann"


class ZPlaneRequest(BaseModel):
    pole_r: float = 0.86
    pole_angle_deg: float = 55.0
    zero_r: float = 1.0
    zero_angle_deg: float = 55.0
    gain: float = 1.0


class Fft2dRequest(BaseModel):
    scene_id: str = "rings_scanlines"
    mask_mode: str = "notch_stripes"
    cutoff_radius: float = 10.0


class SignalsQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_signals_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Signal Processing SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "signals")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "signals"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "signals"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in SIGNALS_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="signals",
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


def reset_signals_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "signals"))
    db.commit()
    seed_signals_data(db, force=True)


def get_signals_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "signals")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "signals", LabProgress.completed.is_(True))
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


def export_signals_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "signals").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "signals")).all()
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


def import_signals_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_signals_data(db, force=True)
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
                    LabProgress.factory_id == "signals",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="signals",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_signals_curriculum_endpoint():
    return get_full_signals_curriculum()


@router.get("/metrics")
def get_signals_metrics_endpoint(db: Session = Depends(get_db)):
    return get_signals_summary_metrics(db)


@router.post("/labs/fourier")
def run_fourier_lab(payload: FourierRequest):
    return evaluate_fourier_synth(harmonics=payload.harmonics, fundamental_hz=payload.fundamental_hz)


@router.post("/labs/nyquist")
def run_nyquist_lab(payload: NyquistRequest):
    return evaluate_nyquist_sampling(
        signal_hz=payload.signal_hz,
        sample_rate_hz=payload.sample_rate_hz,
        anti_alias=payload.anti_alias,
        window_type=payload.window_type,
    )


@router.post("/labs/zplane")
def run_zplane_lab(payload: ZPlaneRequest):
    return evaluate_zplane_filter(
        pole_r=payload.pole_r,
        pole_angle_deg=payload.pole_angle_deg,
        zero_r=payload.zero_r,
        zero_angle_deg=payload.zero_angle_deg,
        gain=payload.gain,
    )


@router.post("/labs/fft2d")
def run_fft2d_lab(payload: Fft2dRequest):
    return evaluate_fft2d_mask(
        scene_id=payload.scene_id,
        mask_mode=payload.mask_mode,
        cutoff_radius=payload.cutoff_radius,
    )


@router.post("/quiz/check")
def check_signals_quiz(payload: SignalsQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown signals question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_signals_playbook():
    return render_signals_playbook_html()
