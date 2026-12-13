"""FastAPI router and seeding/snapshot helpers for Music Theory, Acoustics & Sound Synthesis."""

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
from app.factories.music.data import MUSIC_LABS, MUSIC_QUIZ_QUESTIONS, MUSIC_SRS_CARDS, get_full_music_curriculum
from app.factories.music.engine import analyze_euclidean_rhythm, analyze_harmonics, analyze_interval_temperament

router = APIRouter(prefix="/api/factories/music", tags=["music"])


class HarmonicsRequest(BaseModel):
    f0_hz: float = 220.0
    weights: list[float] | None = None


class IntervalRequest(BaseModel):
    semitones: int = 7
    base_hz: float = 261.63


class RhythmRequest(BaseModel):
    pulses_a: int = 3
    steps_a: int = 8
    pulses_b: int = 5
    steps_b: int = 8


class MusicQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_music_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Music Theory & Acoustics SM-2 cards idempotently."""
    existing_ids = {row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "music")).all()}
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "music"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "music"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "music"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "music"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in MUSIC_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="music",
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


def reset_music_progress(db: Session) -> None:
    seed_music_data(db, force=True)


def get_music_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="music")
    total_steps = sum(len(l["steps"]) for l in MUSIC_LABS)
    done_steps = len(db.scalars(select(LabProgress.step_id).where(LabProgress.factory_id == "music").where(LabProgress.completed.is_(True))).all())
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "music")).all())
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


def export_music_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "music").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "music").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "music").order_by(DrillAttempt.id)).all()
    return {
        "srs_cards": [
            {"id": c.id, "ease_factor": c.ease_factor, "interval_days": c.interval_days, "repetitions": c.repetitions, "lapses": c.lapses, "state": c.state, "due_at": c.due_at.isoformat() if c.due_at else None, "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None}
            for c in cards
        ],
        "lab_progress": [{"lab_id": l.lab_id, "step_id": l.step_id, "completed": l.completed} for l in labs],
        "drills": [{"drill_type": d.drill_type, "topic": d.topic, "prompt": d.prompt, "user_answer": d.user_answer, "score": d.score, "feedback_json": d.feedback_json} for d in drills],
    }


def import_music_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_music_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "music")).all()}
    for cdata in payload.get("srs_cards", []):
        card = cards_by_id.get(cdata.get("id"))
        if card:
            card.ease_factor = float(cdata.get("ease_factor", card.ease_factor))
            card.interval_days = int(cdata.get("interval_days", card.interval_days))
            card.repetitions = int(cdata.get("repetitions", card.repetitions))
            card.lapses = int(cdata.get("lapses", card.lapses))
            card.state = str(cdata.get("state", card.state))
    for ldata in payload.get("lab_progress", []):
        existing = db.scalar(select(LabProgress).where(LabProgress.factory_id == "music").where(LabProgress.step_id == ldata.get("step_id", "")))
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(LabProgress(factory_id="music", lab_id=str(ldata.get("lab_id", "")), step_id=str(ldata.get("step_id")), completed=bool(ldata.get("completed", True))))
    db.commit()


@router.get("/curriculum")
def get_music_curriculum_endpoint():
    return get_full_music_curriculum()


@router.get("/metrics")
def get_music_metrics_endpoint(db: Session = Depends(get_db)):
    return get_music_summary_metrics(db)


@router.post("/analyze/harmonics")
def analyze_harmonics_endpoint(payload: HarmonicsRequest):
    return analyze_harmonics(f0_hz=payload.f0_hz, weights=payload.weights)


@router.post("/analyze/interval")
def analyze_interval_endpoint(payload: IntervalRequest):
    return analyze_interval_temperament(semitones=payload.semitones, base_hz=payload.base_hz)


@router.post("/analyze/rhythm")
def analyze_rhythm_endpoint(payload: RhythmRequest):
    return analyze_euclidean_rhythm(pulses_a=payload.pulses_a, steps_a=payload.steps_a, pulses_b=payload.pulses_b, steps_b=payload.steps_b)


def _evaluate_music_quiz(payload: MusicQuizRequest, db: Session) -> dict[str, Any]:
    q = next((x for x in MUSIC_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Quiz question not found")
    correct = payload.selected_index == q["correct_index"]
    db.add(
        DrillAttempt(
            factory_id="music",
            drill_type="quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index] if 0 <= payload.selected_index < len(q["options"]) else "",
            score=100.0 if correct else 0.0,
            feedback_json=json.dumps({"explanation": q["explanation"]}),
        )
    )
    db.commit()
    return {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}


@router.post("/quiz/submit")
def submit_music_quiz(payload: MusicQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_music_quiz(payload, db)


@router.post("/quiz/check")
def check_music_quiz(payload: MusicQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_music_quiz(payload, db)
