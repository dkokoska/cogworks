"""FastAPI router and seeding/snapshot lifecycle hooks for Systems Thinking & Mental Models (systhink)."""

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
from app.factories.systhink.data import (
    SYSTHINK_QUIZ_QUESTIONS,
    SYSTHINK_SRS_CARDS,
    get_full_systhink_curriculum,
)
from app.factories.systhink.engine import (
    map_ripple_effects,
    simulate_archetype_loop,
    simulate_leverage_points,
    simulate_stocks_flows,
)
from app.factories.systhink.playbook import render_systhink_playbook_html

router = APIRouter(prefix="/api/factories/systhink", tags=["systhink"])

_Q_BY_ID = {q["id"]: q for q in SYSTHINK_QUIZ_QUESTIONS}


class StocksFlowsRequest(BaseModel):
    preset: str = "supply_bullwhip"
    inflow_rate: float = 12.0
    outflow_rate: float = 10.0
    delay_steps: int = 3
    feedback_gain: float = 0.45
    shock_step: int = 8
    steps: int = 36


class ArchetypeLoopRequest(BaseModel):
    archetype: str = "shifting_burden"
    short_term_fix: float = 0.75
    fundamental_invest: float = 0.25
    shared_extractors: int = 6
    carrying_capacity: float = 100.0
    steps: int = 24


class LeveragePointsRequest(BaseModel):
    scenario: str = "product_team"
    intervention_level: int = 12
    effort_budget: int = 50


class RippleMapperRequest(BaseModel):
    scenario: str = "cobra_bounty"
    custom_action: str = ""
    custom_domain: str = "general"
    horizon_months: int = 24
    use_ai: bool = False


class SysthinkQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_systhink_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Systems Thinking SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "systhink")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "systhink"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "systhink"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in SYSTHINK_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="systhink",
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


def reset_systhink_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "systhink"))
    db.commit()
    seed_systhink_data(db, force=True)


def get_systhink_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "systhink")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "systhink", LabProgress.completed.is_(True))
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


def export_systhink_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "systhink").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "systhink")).all()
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


def import_systhink_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_systhink_data(db, force=True)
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
    db.commit()


@router.get("/curriculum")
def get_systhink_curriculum_endpoint():
    return get_full_systhink_curriculum()


@router.get("/metrics")
def get_systhink_metrics_endpoint(db: Session = Depends(get_db)):
    return get_systhink_summary_metrics(db)


@router.post("/labs/stocks")
def run_stocks_lab(payload: StocksFlowsRequest):
    return simulate_stocks_flows(
        preset=payload.preset,
        inflow_rate=payload.inflow_rate,
        outflow_rate=payload.outflow_rate,
        delay_steps=payload.delay_steps,
        feedback_gain=payload.feedback_gain,
        shock_step=payload.shock_step,
        steps=payload.steps,
    )


@router.post("/labs/archetypes")
def run_archetypes_lab(payload: ArchetypeLoopRequest):
    return simulate_archetype_loop(
        archetype=payload.archetype,
        short_term_fix=payload.short_term_fix,
        fundamental_invest=payload.fundamental_invest,
        shared_extractors=payload.shared_extractors,
        carrying_capacity=payload.carrying_capacity,
        steps=payload.steps,
    )


@router.post("/labs/leverage")
def run_leverage_lab(payload: LeveragePointsRequest):
    return simulate_leverage_points(
        scenario=payload.scenario,
        intervention_level=payload.intervention_level,
        effort_budget=payload.effort_budget,
    )


@router.post("/labs/ripples")
def run_ripples_lab(payload: RippleMapperRequest, db: Session = Depends(get_db)):
    return map_ripple_effects(
        scenario=payload.scenario,
        custom_action=payload.custom_action,
        custom_domain=payload.custom_domain,
        horizon_months=payload.horizon_months,
        use_ai=payload.use_ai,
        db=db,
    )


def _evaluate_systhink_quiz(payload: SysthinkQuizRequest) -> dict[str, Any]:
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown systhink question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.post("/quiz/check")
def check_systhink_quiz(payload: SysthinkQuizRequest):
    return _evaluate_systhink_quiz(payload)


@router.post("/quiz/submit")
def submit_systhink_quiz(payload: SysthinkQuizRequest):
    return _evaluate_systhink_quiz(payload)


@router.get("/playbook", response_class=HTMLResponse)
def get_systhink_playbook():
    return render_systhink_playbook_html()
