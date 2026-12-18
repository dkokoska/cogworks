"""FastAPI router and seeding/snapshot lifecycle hooks for Reinforcement Learning, Control Games & World Models (rlworld)."""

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
from app.factories.rlworld.data import (
    RLWORLD_QUIZ_QUESTIONS,
    RLWORLD_SRS_CARDS,
    get_full_rlworld_curriculum,
)
from app.factories.rlworld.engine import (
    evaluate_bellman_mdp,
    evaluate_cliff_td,
    evaluate_mcts_puct,
    evaluate_reward_hacking,
)
from app.factories.rlworld.playbook import render_rlworld_playbook_html

router = APIRouter(prefix="/api/factories/rlworld", tags=["rlworld"])

_Q_BY_ID = {q["id"]: q for q in RLWORLD_QUIZ_QUESTIONS}


class MdpRequest(BaseModel):
    gamma: float = 0.95
    slip_prob: float = 0.0
    living_cost: float = -0.04


class CliffRequest(BaseModel):
    algorithm: str = "sarsa"
    epsilon: float = 0.12
    alpha: float = 0.35
    episodes: int = 220
    seed: int = 31


class MctsRequest(BaseModel):
    c_puct: float = 1.6
    simulations: int = 120
    prior_bias_trap: bool = True
    seed: int = 17


class AlignRequest(BaseModel):
    opt_pressure: float = 4.0
    kl_beta: float = 0.0
    proxy_gap: float = 0.75


class RlworldQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_rlworld_data(db: Session, force: bool = False) -> None:
    """Seed the 36 RL & World Models SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "rlworld")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "rlworld"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "rlworld"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in RLWORLD_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="rlworld",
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


def reset_rlworld_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "rlworld"))
    db.commit()
    seed_rlworld_data(db, force=True)
    return {"reset": True, "factory_id": "rlworld", "cards": len(RLWORLD_SRS_CARDS)}


def get_rlworld_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "rlworld")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "rlworld", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(completed_steps),
    }


def export_rlworld_snapshot(db: Session) -> dict[str, Any]:
    lp = db.scalars(select(LabProgress).where(LabProgress.factory_id == "rlworld")).all()
    return {
        "lab_progress": [
            {"lab_id": item.lab_id, "step_id": item.step_id, "completed": item.completed}
            for item in lp
        ],
    }


def import_rlworld_snapshot(db: Session, payload: dict[str, Any]) -> None:
    if not isinstance(payload, dict):
        return
    lp_list = payload.get("lab_progress")
    if isinstance(lp_list, list):
        for lp_item in lp_list:
            lab_id = lp_item.get("lab_id")
            step_id = lp_item.get("step_id")
            if not lab_id or not step_id:
                continue
            existing = db.scalar(
                select(LabProgress).where(
                    LabProgress.factory_id == "rlworld",
                    LabProgress.lab_id == str(lab_id),
                    LabProgress.step_id == str(step_id),
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="rlworld",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_rlworld_curriculum_endpoint():
    return get_full_rlworld_curriculum()


@router.get("/metrics")
def get_rlworld_metrics_endpoint(db: Session = Depends(get_db)):
    return get_rlworld_summary_metrics(db)


@router.post("/labs/mdp")
def run_mdp_lab(payload: MdpRequest):
    return evaluate_bellman_mdp(
        gamma=payload.gamma,
        slip_prob=payload.slip_prob,
        living_cost=payload.living_cost,
    )


@router.post("/labs/cliff")
def run_cliff_lab(payload: CliffRequest):
    return evaluate_cliff_td(
        algorithm=payload.algorithm,
        epsilon=payload.epsilon,
        alpha=payload.alpha,
        episodes=payload.episodes,
        seed=payload.seed,
    )


@router.post("/labs/mcts")
def run_mcts_lab(payload: MctsRequest):
    return evaluate_mcts_puct(
        c_puct=payload.c_puct,
        simulations=payload.simulations,
        prior_bias_trap=payload.prior_bias_trap,
        seed=payload.seed,
    )


@router.post("/labs/align")
def run_align_lab(payload: AlignRequest):
    return evaluate_reward_hacking(
        opt_pressure=payload.opt_pressure,
        kl_beta=payload.kl_beta,
        proxy_gap=payload.proxy_gap,
    )


@router.post("/quiz/check")
def check_rlworld_quiz(payload: RlworldQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown rlworld question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_rlworld_playbook():
    return render_rlworld_playbook_html()
