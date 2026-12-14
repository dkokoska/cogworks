"""FastAPI router and seeding/snapshot lifecycle hooks for Financial Literacy & Equity Analysis (finlit)."""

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
from app.factories.finlit.data import FINLIT_QUIZ_QUESTIONS, FINLIT_SRS_CARDS, get_full_finlit_curriculum
from app.factories.finlit.engine import (
    simulate_equity_screener,
    simulate_sizing_compounding,
    simulate_technicals_filings,
)
from app.factories.finlit.playbook import render_finlit_playbook_html

router = APIRouter(prefix="/api/factories/finlit", tags=["finlit"])

_Q_BY_ID = {q["id"]: q for q in FINLIT_QUIZ_QUESTIONS}


class ScreenerRequest(BaseModel):
    preset: str = "quality_compounder"
    fwd_pe: float = 22.0
    rev_growth_pct: float = 16.0
    fcf_margin_pct: float = 24.0
    roic_pct: float = 26.0
    debt_ebitda: float = 0.8
    rel_strength_pct: float = 18.0


class TechnicalsRequest(BaseModel):
    regime: str = "breakout_accumulation"
    rsi_14: float = 58.0
    price_vs_ma200_pct: float = 8.0
    vol_ratio: float = 1.8
    form4_cluster_buys: int = 3
    is_10b5_1_sale: bool = False
    sbc_pct_rev: float = 4.0


class SizingRequest(BaseModel):
    mode: str = "sizing"
    account_usd: float = 100000.0
    risk_pct: float = 1.0
    entry_price: float = 100.0
    stop_price: float = 92.0
    tranches: int = 3
    win_rate_pct: float = 48.0
    reward_risk_r: float = 2.2
    monthly_contrib: float = 1000.0
    years: int = 30
    annual_ret_pct: float = 8.5
    fee_pct: float = 0.85
    inflation_pct: float = 2.8


class FinlitQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_finlit_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Financial Literacy & Equity Analysis SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "finlit")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "finlit"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "finlit"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in FINLIT_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="finlit",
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


def reset_finlit_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "finlit"))
    db.commit()
    seed_finlit_data(db, force=True)


def get_finlit_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "finlit")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "finlit", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 4,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(steps_done),
    }


def export_finlit_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "finlit").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "finlit")).all()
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


def import_finlit_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_finlit_data(db, force=True)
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
def get_finlit_curriculum_endpoint():
    return get_full_finlit_curriculum()


@router.get("/metrics")
def get_finlit_metrics_endpoint(db: Session = Depends(get_db)):
    return get_finlit_summary_metrics(db)


@router.post("/labs/screener")
def run_screener_lab(payload: ScreenerRequest):
    return simulate_equity_screener(
        preset=payload.preset,
        fwd_pe=payload.fwd_pe,
        rev_growth_pct=payload.rev_growth_pct,
        fcf_margin_pct=payload.fcf_margin_pct,
        roic_pct=payload.roic_pct,
        debt_ebitda=payload.debt_ebitda,
        rel_strength_pct=payload.rel_strength_pct,
    )


@router.post("/labs/technicals")
def run_technicals_lab(payload: TechnicalsRequest):
    return simulate_technicals_filings(
        regime=payload.regime,
        rsi_14=payload.rsi_14,
        price_vs_ma200_pct=payload.price_vs_ma200_pct,
        vol_ratio=payload.vol_ratio,
        form4_cluster_buys=payload.form4_cluster_buys,
        is_10b5_1_sale=payload.is_10b5_1_sale,
        sbc_pct_rev=payload.sbc_pct_rev,
    )


@router.post("/labs/sizing")
def run_sizing_lab(payload: SizingRequest):
    return simulate_sizing_compounding(
        mode=payload.mode,
        account_usd=payload.account_usd,
        risk_pct=payload.risk_pct,
        entry_price=payload.entry_price,
        stop_price=payload.stop_price,
        tranches=payload.tranches,
        win_rate_pct=payload.win_rate_pct,
        reward_risk_r=payload.reward_risk_r,
        monthly_contrib=payload.monthly_contrib,
        years=payload.years,
        annual_ret_pct=payload.annual_ret_pct,
        fee_pct=payload.fee_pct,
        inflation_pct=payload.inflation_pct,
    )


def _evaluate_finlit_quiz(payload: FinlitQuizRequest) -> dict[str, Any]:
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown finlit question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.post("/quiz/check")
def check_finlit_quiz(payload: FinlitQuizRequest):
    return _evaluate_finlit_quiz(payload)


@router.post("/quiz/submit")
def submit_finlit_quiz(payload: FinlitQuizRequest):
    return _evaluate_finlit_quiz(payload)


@router.get("/playbook", response_class=HTMLResponse)
def get_finlit_playbook():
    return render_finlit_playbook_html()
