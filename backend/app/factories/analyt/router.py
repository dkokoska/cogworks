"""FastAPI router and seeding/snapshot lifecycle hooks for Analytical Chemistry (analyt)."""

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
from app.factories.analyt.data import (
    ANALYT_QUIZ_QUESTIONS,
    ANALYT_SRS_CARDS,
    get_full_analyt_curriculum,
)
from app.factories.analyt.engine import (
    evaluate_chromatography,
    evaluate_electrochem_calib,
    evaluate_spec_elucidation,
)
from app.factories.analyt.playbook import render_analyt_playbook_html

router = APIRouter(prefix="/api/factories/analyt", tags=["analyt"])

_Q_BY_ID = {q["id"]: q for q in ANALYT_QUIZ_QUESTIONS}


class SpecRequest(BaseModel):
    mode: str = "unknown"
    unknown_id: str = "4_bromoacetophenone"
    guess_id: str = ""
    reveal: bool = False
    c: int = 8
    h: int = 7
    n: int = 0
    o: int = 1
    cl: int = 0
    br: int = 1


class ChromRequest(BaseModel):
    column_id: str = "hplc_5um"
    flow_rate: float = 1.0
    length_mm: float = 150.0
    alpha: float = 1.20
    k2: float = 4.0


class ElectroCalibRequest(BaseModel):
    mode: str = "cv"
    n_electrons: int = 1
    scan_rate_mv_s: float = 100.0
    k0_cm_s: float = 0.05
    conc_mm: float = 2.0
    noise_sd: float = 0.12
    inject_outlier: bool = False


class AnalytQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_analyt_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Analytical Chemistry SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "analyt")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "analyt"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "analyt"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in ANALYT_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="analyt",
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


def reset_analyt_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "analyt"))
    db.commit()
    seed_analyt_data(db, force=True)


def get_analyt_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "analyt")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "analyt", LabProgress.completed.is_(True))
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


def export_analyt_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "analyt").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "analyt")).all()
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


def import_analyt_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_analyt_data(db, force=True)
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
                    LabProgress.factory_id == "analyt",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="analyt",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_analyt_curriculum_endpoint():
    return get_full_analyt_curriculum()


@router.get("/metrics")
def get_analyt_metrics_endpoint(db: Session = Depends(get_db)):
    return get_analyt_summary_metrics(db)


@router.post("/analyze/spec")
def run_spec_lab(payload: SpecRequest):
    return evaluate_spec_elucidation(
        mode=payload.mode,
        unknown_id=payload.unknown_id,
        guess_id=payload.guess_id,
        reveal=payload.reveal,
        c=payload.c,
        h=payload.h,
        n=payload.n,
        o=payload.o,
        cl=payload.cl,
        br=payload.br,
    )


@router.post("/analyze/chromatography")
def run_chrom_lab(payload: ChromRequest):
    return evaluate_chromatography(
        column_id=payload.column_id,
        flow_rate=payload.flow_rate,
        length_mm=payload.length_mm,
        alpha=payload.alpha,
        k2=payload.k2,
    )


@router.post("/analyze/electrochem")
def run_electrochem_lab(payload: ElectroCalibRequest):
    return evaluate_electrochem_calib(
        mode=payload.mode,
        n_electrons=payload.n_electrons,
        scan_rate_mv_s=payload.scan_rate_mv_s,
        k0_cm_s=payload.k0_cm_s,
        conc_mm=payload.conc_mm,
        noise_sd=payload.noise_sd,
        inject_outlier=payload.inject_outlier,
    )


@router.post("/quiz/check")
def check_analyt_quiz(payload: AnalytQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown analyt question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_analyt_playbook():
    return render_analyt_playbook_html()
