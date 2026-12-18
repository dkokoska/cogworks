"""FastAPI router and seeding/snapshot lifecycle hooks for Active Inference, Bayesian MCMC & Causal Discovery (bayesian)."""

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
from app.factories.bayesian.data import (
    BAYESIAN_QUIZ_QUESTIONS,
    BAYESIAN_SRS_CARDS,
    get_full_bayesian_curriculum,
)
from app.factories.bayesian.engine import (
    evaluate_active_inference,
    evaluate_bandit_policy,
    evaluate_causal_surgery,
    evaluate_mcmc_sampler,
)
from app.factories.bayesian.playbook import render_bayesian_playbook_html

router = APIRouter(prefix="/api/factories/bayesian", tags=["bayesian"])

_Q_BY_ID = {q["id"]: q for q in BAYESIAN_QUIZ_QUESTIONS}


class McmcRequest(BaseModel):
    target: str = "banana_ridge"
    sampler: str = "hmc"
    step_size: float = 0.14
    leapfrog_steps: int = 12
    n_samples: int = 160
    seed: int = 7


class CausalRequest(BaseModel):
    scenario: str = "confounder_simpson"
    apply_do: bool = False
    condition_z: bool = False


class ActiveInfRequest(BaseModel):
    policy_mode: str = "active_inference"
    epistemic_weight: float = 1.0
    pragmatic_weight: float = 1.0
    cue_reliability: float = 0.92
    trials: int = 40
    seed: int = 11


class BanditRequest(BaseModel):
    policy: str = "thompson"
    epsilon: float = 0.0
    drift_enabled: bool = False
    horizon: int = 120
    seed: int = 13


class BayesianQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_bayesian_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Bayesian & Active Inference SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "bayesian")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "bayesian"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "bayesian"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in BAYESIAN_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="bayesian",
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


def reset_bayesian_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "bayesian"))
    db.commit()
    seed_bayesian_data(db, force=True)


def get_bayesian_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "bayesian")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "bayesian", LabProgress.completed.is_(True))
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


def export_bayesian_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "bayesian").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "bayesian")).all()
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


def import_bayesian_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_bayesian_data(db, force=True)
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
                    LabProgress.factory_id == "bayesian",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="bayesian",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_bayesian_curriculum_endpoint():
    return get_full_bayesian_curriculum()


@router.get("/metrics")
def get_bayesian_metrics_endpoint(db: Session = Depends(get_db)):
    return get_bayesian_summary_metrics(db)


@router.post("/labs/mcmc")
def run_mcmc_lab(payload: McmcRequest):
    return evaluate_mcmc_sampler(
        target=payload.target,
        sampler=payload.sampler,
        step_size=payload.step_size,
        leapfrog_steps=payload.leapfrog_steps,
        n_samples=payload.n_samples,
        seed=payload.seed,
    )


@router.post("/labs/causal")
def run_causal_lab(payload: CausalRequest):
    return evaluate_causal_surgery(
        scenario=payload.scenario,
        apply_do=payload.apply_do,
        condition_z=payload.condition_z,
    )


@router.post("/labs/active-inf")
def run_activeinf_lab(payload: ActiveInfRequest):
    return evaluate_active_inference(
        policy_mode=payload.policy_mode,
        epistemic_weight=payload.epistemic_weight,
        pragmatic_weight=payload.pragmatic_weight,
        cue_reliability=payload.cue_reliability,
        trials=payload.trials,
        seed=payload.seed,
    )


@router.post("/labs/bandits")
def run_bandits_lab(payload: BanditRequest):
    return evaluate_bandit_policy(
        policy=payload.policy,
        epsilon=payload.epsilon,
        drift_enabled=payload.drift_enabled,
        horizon=payload.horizon,
        seed=payload.seed,
    )


@router.post("/quiz/check")
def check_bayesian_quiz(payload: BayesianQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown bayesian question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_bayesian_playbook():
    return render_bayesian_playbook_html()
