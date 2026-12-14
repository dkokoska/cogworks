"""FastAPI router and seeding/snapshot helpers for Information Theory & Discrete Math."""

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
from app.factories.infotheory.data import (
    INFO_LABS,
    INFO_QUIZ_QUESTIONS,
    INFO_SRS_CARDS,
    INFO_UNITS,
    get_full_infotheory_curriculum,
)
from app.factories.infotheory.engine import (
    analyze_channel_hamming,
    analyze_kl_cross_entropy,
    analyze_shannon_huffman,
)
from app.factories.infotheory.playbook import render_infotheory_playbook_html

router = APIRouter(prefix="/api/factories/infotheory", tags=["infotheory"])


class EntropyRequest(BaseModel):
    text: str = "AAAABBBCCD"
    custom_probs: list[float] | None = None


class KlRequest(BaseModel):
    p_weights: list[float] | None = None
    q_weights: list[float] | None = None
    labels: list[str] | None = None


class ChannelRequest(BaseModel):
    bandwidth_mhz: float = 20.0
    snr_db: float = 15.0
    bsc_flip_p: float = 0.05
    data_bits: str = "1011"
    flip_bit_pos: int = 3


class InfoQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_infotheory_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Information Theory SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "infotheory")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "infotheory"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "infotheory"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "infotheory"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "infotheory"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in INFO_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="infotheory",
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


def reset_infotheory_progress(db: Session) -> None:
    seed_infotheory_data(db, force=True)


def get_infotheory_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="infotheory")
    total_steps = sum(len(l["steps"]) for l in INFO_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "infotheory")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "infotheory")).all())
    return {
        "units": len(INFO_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_infotheory_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "infotheory").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "infotheory").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "infotheory").order_by(DrillAttempt.id)).all()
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


def import_infotheory_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_infotheory_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "infotheory")).all()}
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
            .where(LabProgress.factory_id == "infotheory")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="infotheory",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_infotheory_curriculum_endpoint():
    return get_full_infotheory_curriculum()


@router.get("/metrics")
def get_infotheory_metrics_endpoint(db: Session = Depends(get_db)):
    return get_infotheory_summary_metrics(db)


@router.post("/labs/entropy")
def run_entropy_lab(payload: EntropyRequest):
    return analyze_shannon_huffman(
        text=payload.text,
        custom_probs=payload.custom_probs,
    )


@router.post("/labs/kl")
def run_kl_lab(payload: KlRequest):
    return analyze_kl_cross_entropy(
        p_weights=payload.p_weights,
        q_weights=payload.q_weights,
        labels=payload.labels,
    )


@router.post("/labs/channel")
def run_channel_lab(payload: ChannelRequest):
    return analyze_channel_hamming(
        bandwidth_mhz=payload.bandwidth_mhz,
        snr_db=payload.snr_db,
        bsc_flip_p=payload.bsc_flip_p,
        data_bits=payload.data_bits,
        flip_bit_pos=payload.flip_bit_pos,
    )


def _evaluate_infotheory_quiz(payload: InfoQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in INFO_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="infotheory",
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
def check_infotheory_quiz(payload: InfoQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_infotheory_quiz(payload, db)


@router.post("/quiz/submit")
def submit_infotheory_quiz(payload: InfoQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_infotheory_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_infotheory_playbook():
    return HTMLResponse(render_infotheory_playbook_html())
