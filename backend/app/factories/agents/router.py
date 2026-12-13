"""FastAPI router and lifecycle hooks for Agentic AI, RAG & Evals Lore factory."""

from __future__ import annotations

import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.agents.data import (
    AGENTS_GUIDED_LABS,
    AGENTS_QUIZ_QUESTIONS,
    AGENTS_SRS_CARDS,
    get_full_agents_curriculum,
)
from app.factories.agents.engine import (
    evaluate_agent_trace,
    run_eval_harness,
    simulate_rag_retrieval,
)

router = APIRouter(prefix="/api/factories/agents", tags=["agents"])


class RagSimRequest(BaseModel):
    query: str = "ERR_4092_KV_SYNC rollback"
    chunk_size: int = 220
    overlap: int = 40
    mode: str = "hybrid_rrf"
    top_k: int = 3


class TraceCheckRequest(BaseModel):
    selected_fix_index: int


class EvalHarnessRequest(BaseModel):
    variant_id: str = "structured_rubric_v2"
    judge_bias_mode: str = "calibrated"


class AgentsQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_agents_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Agentic AI, RAG & Evals SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "agents")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "agents"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "agents"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "agents"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "agents"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in AGENTS_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="agents",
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


def reset_agents_progress(db: Session) -> None:
    seed_agents_data(db, force=True)


def get_agents_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="agents")
    total_steps = sum(len(l["steps"]) for l in AGENTS_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "agents")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "agents")).all()
    )
    return {
        "units": 6,
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_agents_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "agents").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "agents").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "agents").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {
                "id": c.id,
                "unit_id": c.unit_id,
                "topic": c.topic,
                "difficulty": c.difficulty,
                "card_type": c.card_type,
                "front": c.front,
                "back": c.back,
                "hint": c.hint,
                "formula_or_smiles": c.formula_or_smiles,
                "ease_factor": c.ease_factor,
                "interval_days": c.interval_days,
                "repetitions": c.repetitions,
                "lapses": c.lapses,
                "state": c.state,
                "due_at": c.due_at.isoformat() if c.due_at else None,
            }
            for c in cards
        ],
        "lab_progress": [{"step_id": lp.step_id, "lab_id": lp.lab_id, "completed": lp.completed} for lp in labs],
        "drill_attempts": [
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


def import_agents_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_agents_data(db, force=True)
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
    for lp in payload.get("lab_progress", []):
        if lp.get("step_id"):
            db.merge(
                LabProgress(
                    step_id=str(lp["step_id"]),
                    factory_id="agents",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="agents",
                drill_type=str(d.get("drill_type", "quiz")),
                topic=str(d.get("topic", "")),
                prompt=str(d.get("prompt", "")),
                user_answer=str(d.get("user_answer", "")),
                score=float(d.get("score", 0.0)),
                feedback_json=str(d.get("feedback_json", "{}")),
            )
        )
    db.commit()


@router.get("/curriculum")
def get_curriculum():
    return get_full_agents_curriculum()


@router.post("/simulate/rag")
def run_rag(payload: RagSimRequest):
    return simulate_rag_retrieval(payload.query, payload.chunk_size, payload.overlap, payload.mode, payload.top_k)


@router.post("/trace/{scenario_id}/check")
def check_trace(scenario_id: str, payload: TraceCheckRequest, db: Session = Depends(get_db)):
    try:
        res = evaluate_agent_trace(scenario_id, payload.selected_fix_index)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    db.add(
        DrillAttempt(
            factory_id="agents",
            drill_type="trace",
            topic=scenario_id,
            prompt=f"Trace fix {scenario_id}",
            user_answer=str(payload.selected_fix_index),
            score=100.0 if res["correct"] else 0.0,
            feedback_json=json.dumps(res),
        )
    )
    db.commit()
    return res


@router.post("/simulate/evals")
def run_evals(payload: EvalHarnessRequest):
    return run_eval_harness(payload.variant_id, payload.judge_bias_mode)


@router.post("/quiz/submit")
@router.post("/quiz/check")
def check_agents_quiz(payload: AgentsQuizRequest, db: Session = Depends(get_db)):
    q = next((x for x in AGENTS_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="agents",
            drill_type="quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index],
            score=100.0 if correct else 0.0,
            feedback_json=json.dumps(feedback),
        )
    )
    db.commit()
    return feedback
