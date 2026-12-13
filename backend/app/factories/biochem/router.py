"""FastAPI router and lifecycle hooks for Biochemistry & Molecular Medicine Lore factory."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.biochem.data import (
    BIOCHEM_GUIDED_LABS,
    BIOCHEM_QUIZ_QUESTIONS,
    BIOCHEM_SRS_CARDS,
    get_full_biochem_curriculum,
)
from app.factories.biochem.engine import (
    WILD_TYPE_DNA,
    analyze_bio_molecule,
    simulate_enzyme_kinetics,
    translate_dna_mutation,
)

router = APIRouter(prefix="/api/factories/biochem", tags=["biochem"])


class KineticsRequest(BaseModel):
    vmax: float = 100.0
    km: float = 20.0
    inhibitor_type: str = "none"
    inhibitor_conc: float = 30.0
    ki: float = 15.0


class TranslateRequest(BaseModel):
    dna_seq: str = WILD_TYPE_DNA
    preset_id: Optional[str] = None


class BioMoleculeRequest(BaseModel):
    smiles: str


class BiochemQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_biochem_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Biochemistry SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "biochem")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "biochem"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "biochem"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "biochem"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "biochem"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in BIOCHEM_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="biochem",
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


def reset_biochem_progress(db: Session) -> None:
    seed_biochem_data(db, force=True)


def get_biochem_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="biochem")
    total_steps = sum(len(l["steps"]) for l in BIOCHEM_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "biochem")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "biochem")).all()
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


def export_biochem_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "biochem").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "biochem").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "biochem").order_by(DrillAttempt.id)).all()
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


def import_biochem_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_biochem_data(db, force=True)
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
                    factory_id="biochem",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="biochem",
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
    return get_full_biochem_curriculum()


@router.post("/kinetics")
def run_kinetics(payload: KineticsRequest):
    return simulate_enzyme_kinetics(payload.vmax, payload.km, payload.inhibitor_type, payload.inhibitor_conc, payload.ki)


@router.post("/translate")
def run_translate(payload: TranslateRequest):
    return translate_dna_mutation(payload.dna_seq, payload.preset_id)


@router.post("/molecule")
def run_bio_molecule(payload: BioMoleculeRequest):
    try:
        return analyze_bio_molecule(payload.smiles)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/quiz/submit")
@router.post("/quiz/check")
def check_biochem_quiz(payload: BiochemQuizRequest, db: Session = Depends(get_db)):
    q = next((x for x in BIOCHEM_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="biochem",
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
