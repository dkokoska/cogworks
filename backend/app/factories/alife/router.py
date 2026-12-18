"""FastAPI router and seeding/snapshot lifecycle hooks for Artificial Life, Morphogenesis & Emergence (alife)."""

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
from app.factories.alife.data import (
    ALIFE_QUIZ_QUESTIONS,
    ALIFE_SRS_CARDS,
    get_full_alife_curriculum,
)
from app.factories.alife.engine import (
    evaluate_bioelectric_morphospace,
    evaluate_ca_lenia,
    evaluate_evolution_landscape,
    evaluate_turing_reaction,
)
from app.factories.alife.playbook import render_alife_playbook_html

router = APIRouter(prefix="/api/factories/alife", tags=["alife"])

_Q_BY_ID = {q["id"]: q for q in ALIFE_QUIZ_QUESTIONS}


class CaLeniaRequest(BaseModel):
    mode: str = "lenia"
    mu: float = 0.15
    sigma: float = 0.017
    kernel_radius: int = 13
    dt: float = 0.1
    density: float = 0.28


class TuringRequest(BaseModel):
    feed_f: float = 0.0367
    kill_k: float = 0.0649
    d_u: float = 0.16
    d_v: float = 0.08


class BioelectricRequest(BaseModel):
    cut_position: float = 0.5
    gap_junction_pct: float = 100.0
    tail_depolarize: bool = False
    second_cut: bool = False
    previous_two_headed: bool = False


class EvolutionRequest(BaseModel):
    search_mode: str = "novelty"
    mutation_rate: float = 0.12
    population_size: int = 36
    selection_pressure: float = 0.75
    generations: int = 28
    seed: int = 42


class AlifeQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_alife_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Artificial Life SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "alife")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "alife"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "alife"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in ALIFE_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="alife",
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


def reset_alife_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "alife"))
    db.commit()
    seed_alife_data(db, force=True)


def get_alife_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "alife")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "alife", LabProgress.completed.is_(True))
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


def export_alife_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "alife").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "alife")).all()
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


def import_alife_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_alife_data(db, force=True)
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
                    LabProgress.factory_id == "alife",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="alife",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_alife_curriculum_endpoint():
    return get_full_alife_curriculum()


@router.get("/metrics")
def get_alife_metrics_endpoint(db: Session = Depends(get_db)):
    return get_alife_summary_metrics(db)


@router.post("/labs/ca-lenia")
def run_ca_lenia_lab(payload: CaLeniaRequest):
    return evaluate_ca_lenia(
        mode=payload.mode,
        mu=payload.mu,
        sigma=payload.sigma,
        kernel_radius=payload.kernel_radius,
        dt=payload.dt,
        density=payload.density,
    )


@router.post("/labs/turing")
def run_turing_lab(payload: TuringRequest):
    return evaluate_turing_reaction(
        feed_f=payload.feed_f,
        kill_k=payload.kill_k,
        d_u=payload.d_u,
        d_v=payload.d_v,
    )


@router.post("/labs/bioelectric")
def run_bioelectric_lab(payload: BioelectricRequest):
    return evaluate_bioelectric_morphospace(
        cut_position=payload.cut_position,
        gap_junction_pct=payload.gap_junction_pct,
        tail_depolarize=payload.tail_depolarize,
        second_cut=payload.second_cut,
        previous_two_headed=payload.previous_two_headed,
    )


@router.post("/labs/evolution")
def run_evolution_lab(payload: EvolutionRequest):
    return evaluate_evolution_landscape(
        search_mode=payload.search_mode,
        mutation_rate=payload.mutation_rate,
        population_size=payload.population_size,
        selection_pressure=payload.selection_pressure,
        generations=payload.generations,
        seed=payload.seed,
    )


@router.post("/quiz/check")
def check_alife_quiz(payload: AlifeQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown alife question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_alife_playbook():
    return render_alife_playbook_html()
