"""FastAPI router and seeding/snapshot helpers for Linguistics, Language & Visual Architecture."""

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
from app.factories.lingart.data import (
    LINGART_LABS,
    LINGART_QUIZ_QUESTIONS,
    LINGART_SRS_CARDS,
    LINGART_UNITS,
    get_full_lingart_curriculum,
)
from app.factories.lingart.engine import (
    simulate_phonetics_shift,
    simulate_syntax_tree,
    simulate_visual_architecture,
)
from app.factories.lingart.playbook import render_lingart_playbook_html

router = APIRouter(prefix="/api/factories/lingart", tags=["lingart"])


class PhoneticsRequest(BaseModel):
    f1_hz: float = 300.0
    f2_hz: float = 2250.0
    rounded: bool = False
    cognate_id: str = "pater"


class SyntaxRequest(BaseModel):
    sentence_id: str = "telescope"
    interpretation: str = "A"


class VisualRequest(BaseModel):
    mode: str = "arch"
    structure_type: str = "pointed_gothic"
    span_m: float = 16.0
    rise_m: float = 8.0
    load_kn_m: float = 40.0
    horizon_y: float = 0.45
    vanishing_x: float = 0.50
    base_hue_deg: float = 195.0
    harmony: str = "complementary"


class LingartQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_lingart_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Linguistics & Visual Architecture SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "lingart")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "lingart"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "lingart"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "lingart"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "lingart"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in LINGART_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="lingart",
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


def reset_lingart_progress(db: Session) -> None:
    seed_lingart_data(db, force=True)


def get_lingart_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="lingart")
    total_steps = sum(len(l["steps"]) for l in LINGART_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "lingart")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "lingart")).all())
    return {
        "units": len(LINGART_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_lingart_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "lingart").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "lingart").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "lingart").order_by(DrillAttempt.id)).all()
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


def import_lingart_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_lingart_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "lingart")).all()}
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
            .where(LabProgress.factory_id == "lingart")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="lingart",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_lingart_curriculum_endpoint():
    return get_full_lingart_curriculum()


@router.get("/metrics")
def get_lingart_metrics_endpoint(db: Session = Depends(get_db)):
    return get_lingart_summary_metrics(db)


@router.post("/labs/phonetics")
def run_phonetics_lab(payload: PhoneticsRequest):
    return simulate_phonetics_shift(
        f1_hz=payload.f1_hz,
        f2_hz=payload.f2_hz,
        rounded=payload.rounded,
        cognate_id=payload.cognate_id,
    )


@router.post("/labs/syntax")
def run_syntax_lab(payload: SyntaxRequest):
    return simulate_syntax_tree(
        sentence_id=payload.sentence_id,
        interpretation=payload.interpretation,
    )


@router.post("/labs/visual")
def run_visual_lab(payload: VisualRequest):
    return simulate_visual_architecture(
        mode=payload.mode,
        structure_type=payload.structure_type,
        span_m=payload.span_m,
        rise_m=payload.rise_m,
        load_kn_m=payload.load_kn_m,
        horizon_y=payload.horizon_y,
        vanishing_x=payload.vanishing_x,
        base_hue_deg=payload.base_hue_deg,
        harmony=payload.harmony,
    )


def _evaluate_lingart_quiz(payload: LingartQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in LINGART_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="lingart",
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
def check_lingart_quiz(payload: LingartQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_lingart_quiz(payload, db)


@router.post("/quiz/submit")
def submit_lingart_quiz(payload: LingartQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_lingart_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_lingart_playbook():
    return HTMLResponse(render_lingart_playbook_html())
