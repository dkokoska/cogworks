"""FastAPI router and seeding/snapshot helpers for Quantitative Finance & Accounting Mechanics."""

from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.quantfin.data import (
    QUANTFIN_LABS,
    QUANTFIN_QUIZ_QUESTIONS,
    QUANTFIN_SRS_CARDS,
    QUANTFIN_UNITS,
    get_full_quantfin_curriculum,
)
from app.factories.quantfin.engine import (
    simulate_black_scholes,
    simulate_dcf_statements,
    simulate_markowitz_portfolio,
)
from app.factories.quantfin.playbook import render_quantfin_playbook_html

router = APIRouter(prefix="/api/factories/quantfin", tags=["quantfin"])


class DcfRequest(BaseModel):
    revenue_m: float = 100.0
    growth_pct: float = 12.0
    ebit_margin_pct: float = 22.0
    tax_rate_pct: float = 21.0
    da_pct: float = 4.0
    capex_pct: float = 5.0
    wacc_pct: float = 9.5
    terminal_g_pct: float = 2.5
    net_debt_m: float = 40.0
    shares_m: float = 10.0


class OptionsRequest(BaseModel):
    spot: float = 100.0
    strike: float = 100.0
    vol_pct: float = 25.0
    years: float = 1.0
    rate_pct: float = 4.5
    option_type: str = "call"


class PortfolioRequest(BaseModel):
    ret_a_pct: float = 11.0
    vol_a_pct: float = 20.0
    ret_b_pct: float = 6.0
    vol_b_pct: float = 10.0
    corr: float = 0.0
    rf_pct: float = 4.0
    weight_a: float = 0.5


class QuantfinQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_quantfin_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Quantitative Finance SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "quantfin")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "quantfin"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "quantfin"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "quantfin"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "quantfin"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in QUANTFIN_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="quantfin",
                    unit_id=item["unit_id"],
                    topic=item["topic"],
                    difficulty=item["difficulty"],
                    card_type=item["card_type"],
                    front=item["front"],
                    back=item["back"],
                    hint=item["hint"],
                    formula_or_smiles=item["formula_or_smiles"],
                )
            )
            added = True
    if added:
        db.commit()


def reset_quantfin_progress(db: Session) -> None:
    seed_quantfin_data(db, force=True)


def get_quantfin_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="quantfin")
    total_steps = sum(len(l["steps"]) for l in QUANTFIN_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "quantfin")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "quantfin")).all())
    return {
        "units": len(QUANTFIN_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_quantfin_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "quantfin").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "quantfin").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "quantfin").order_by(DrillAttempt.id)).all()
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
                "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None,
            }
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [
            {
                "drill_type": d.drill_type,
                "topic": d.topic,
                "prompt": d.prompt,
                "user_answer": d.user_answer,
                "score": d.score,
                "feedback_json": d.feedback_json,
            }
            for d in drills
        ],
    }


def import_quantfin_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_quantfin_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "quantfin")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(
            select(LabProgress)
            .where(LabProgress.factory_id == "quantfin")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="quantfin",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_quantfin_curriculum_endpoint():
    return get_full_quantfin_curriculum()


@router.get("/metrics")
def get_quantfin_metrics_endpoint(db: Session = Depends(get_db)):
    return get_quantfin_summary_metrics(db)


@router.post("/labs/dcf")
def run_dcf_lab(payload: DcfRequest):
    return simulate_dcf_statements(
        revenue_m=payload.revenue_m,
        growth_pct=payload.growth_pct,
        ebit_margin_pct=payload.ebit_margin_pct,
        tax_rate_pct=payload.tax_rate_pct,
        da_pct=payload.da_pct,
        capex_pct=payload.capex_pct,
        wacc_pct=payload.wacc_pct,
        terminal_g_pct=payload.terminal_g_pct,
        net_debt_m=payload.net_debt_m,
        shares_m=payload.shares_m,
    )


@router.post("/labs/options")
def run_options_lab(payload: OptionsRequest):
    return simulate_black_scholes(
        spot=payload.spot,
        strike=payload.strike,
        vol_pct=payload.vol_pct,
        years=payload.years,
        rate_pct=payload.rate_pct,
        option_type=payload.option_type,
    )


@router.post("/labs/portfolio")
def run_portfolio_lab(payload: PortfolioRequest):
    return simulate_markowitz_portfolio(
        ret_a_pct=payload.ret_a_pct,
        vol_a_pct=payload.vol_a_pct,
        ret_b_pct=payload.ret_b_pct,
        vol_b_pct=payload.vol_b_pct,
        corr=payload.corr,
        rf_pct=payload.rf_pct,
        weight_a=payload.weight_a,
    )


def _evaluate_quantfin_quiz(payload: QuantfinQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in QUANTFIN_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="quantfin",
            drill_type="concept_quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index] if 0 <= payload.selected_index < len(q["options"]) else str(payload.selected_index),
            score=score,
            feedback_json=json.dumps({"correct": correct, "explanation": q["explanation"]}),
        )
    )
    db.commit()
    return {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"], "score": score}


@router.post("/quiz/check")
def check_quantfin_quiz(payload: QuantfinQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_quantfin_quiz(payload, db)


@router.post("/quiz/submit")
def submit_quantfin_quiz(payload: QuantfinQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_quantfin_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_quantfin_playbook():
    return HTMLResponse(render_quantfin_playbook_html())
