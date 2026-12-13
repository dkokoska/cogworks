"""FastAPI router and lifecycle hooks for Transformers & LLMs Lore factory."""

from __future__ import annotations

import json
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.llm.data import (
    LLM_GUIDED_LABS,
    LLM_QUIZ_QUESTIONS,
    LLM_SRS_CARDS,
    get_full_llm_curriculum,
)
from app.factories.llm.engine import (
    compute_embedding_geometry,
    compute_self_attention,
    estimate_llm_memory,
    simulate_token_sampling,
)

router = APIRouter(prefix="/api/factories/llm", tags=["llm"])


class AttentionRequest(BaseModel):
    tokens: Optional[list[str]] = None
    head_mode: str = "semantic"
    causal_mask: bool = True
    temperature: float = 1.0


class SamplingRequest(BaseModel):
    preset: str = "code_completion"
    temperature: float = 0.8
    top_k: int = 5
    top_p: float = 0.95
    repeat_penalty: float = 1.1


class VramRequest(BaseModel):
    params_b: float = 8.0
    context_len: int = 8192
    weight_quant: str = "q4_k_m"
    kv_quant: str = "q8_0"
    lora_rank: int = 0
    num_layers: int = 32
    kv_heads: int = 8
    head_dim: int = 128


class EmbeddingRequest(BaseModel):
    query_word: str = "king"
    analogy_a: str = "king"
    analogy_b: str = "man"
    analogy_c: str = "woman"


class LlmQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_llm_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Transformers & LLMs SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "llm")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "llm"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "llm"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "llm"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "llm"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in LLM_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="llm",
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


def reset_llm_progress(db: Session) -> None:
    seed_llm_data(db, force=True)


def get_llm_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="llm")
    total_steps = sum(len(l["steps"]) for l in LLM_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "llm")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "llm")).all()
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


def export_llm_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "llm").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "llm").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "llm").order_by(DrillAttempt.id)).all()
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


def import_llm_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_llm_data(db, force=True)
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
                    factory_id="llm",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="llm",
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
    return get_full_llm_curriculum()


@router.post("/simulate/attention")
def run_attention(payload: AttentionRequest):
    return compute_self_attention(payload.tokens, payload.head_mode, payload.causal_mask, payload.temperature)


@router.post("/simulate/sampling")
def run_sampling(payload: SamplingRequest):
    return simulate_token_sampling(
        payload.preset, payload.temperature, payload.top_k, payload.top_p, payload.repeat_penalty
    )


@router.post("/simulate/vram")
def run_vram(payload: VramRequest):
    return estimate_llm_memory(
        payload.params_b,
        payload.context_len,
        payload.weight_quant,
        payload.kv_quant,
        payload.lora_rank,
        payload.num_layers,
        payload.kv_heads,
        payload.head_dim,
    )


@router.post("/simulate/embeddings")
def run_embeddings(payload: EmbeddingRequest):
    return compute_embedding_geometry(payload.query_word, payload.analogy_a, payload.analogy_b, payload.analogy_c)


@router.post("/quiz/submit")
@router.post("/quiz/check")
def check_llm_quiz(payload: LlmQuizRequest, db: Session = Depends(get_db)):
    q = next((x for x in LLM_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="llm",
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
