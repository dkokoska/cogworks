"""FastAPI router and seeding/snapshot helpers for Evolution, Ecology & Earth Systems."""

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
from app.factories.earthlife.data import (
    EARTHLIFE_LABS,
    EARTHLIFE_QUIZ_QUESTIONS,
    EARTHLIFE_SRS_CARDS,
    EARTHLIFE_UNITS,
    get_full_earthlife_curriculum,
)
from app.factories.earthlife.engine import (
    simulate_climate_ebm,
    simulate_ecology,
    simulate_popgen,
)
from app.factories.earthlife.playbook import render_earthlife_playbook_html

router = APIRouter(prefix="/api/factories/earthlife", tags=["earthlife"])


class PopgenRequest(BaseModel):
    p0: float = 0.2
    w_aa: float = 1.0
    w_ab: float = 1.0
    w_bb: float = 0.8
    pop_size_n: int = 100
    generations: int = 60
    seed: int = 42


class EcologyRequest(BaseModel):
    mode: str = "hawk_dove"
    resource_v: float = 40.0
    injury_cost_c: float = 100.0
    init_hawk: float = 0.15
    apex_removed: bool = False


class ClimateRequest(BaseModel):
    albedo: float = 0.30
    solar_wm2: float = 1361.0
    co2_ppm: float = 425.0
    sensitivity_c_per_doubling: float = 3.0
    preset: str | None = None


class EarthlifeQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_earthlife_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Evolution, Ecology & Earth Systems SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "earthlife")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "earthlife"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "earthlife"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "earthlife"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "earthlife"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in EARTHLIFE_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="earthlife",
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


def reset_earthlife_progress(db: Session) -> None:
    seed_earthlife_data(db, force=True)


def get_earthlife_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="earthlife")
    total_steps = sum(len(l["steps"]) for l in EARTHLIFE_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "earthlife")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "earthlife")).all())
    return {
        "units": len(EARTHLIFE_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_earthlife_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "earthlife").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "earthlife").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "earthlife").order_by(DrillAttempt.id)).all()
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


def import_earthlife_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_earthlife_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "earthlife")).all()}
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
            .where(LabProgress.factory_id == "earthlife")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="earthlife",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_earthlife_curriculum_endpoint():
    return get_full_earthlife_curriculum()


@router.get("/metrics")
def get_earthlife_metrics_endpoint(db: Session = Depends(get_db)):
    return get_earthlife_summary_metrics(db)


@router.post("/labs/popgen")
def run_popgen_lab(payload: PopgenRequest):
    return simulate_popgen(
        p0=payload.p0,
        w_aa=payload.w_aa,
        w_ab=payload.w_ab,
        w_bb=payload.w_bb,
        pop_size_n=payload.pop_size_n,
        generations=payload.generations,
        seed=payload.seed,
    )


@router.post("/labs/ecology")
def run_ecology_lab(payload: EcologyRequest):
    return simulate_ecology(
        mode=payload.mode,
        resource_v=payload.resource_v,
        injury_cost_c=payload.injury_cost_c,
        init_hawk=payload.init_hawk,
        apex_removed=payload.apex_removed,
    )


@router.post("/labs/climate")
def run_climate_lab(payload: ClimateRequest):
    return simulate_climate_ebm(
        albedo=payload.albedo,
        solar_wm2=payload.solar_wm2,
        co2_ppm=payload.co2_ppm,
        sensitivity_c_per_doubling=payload.sensitivity_c_per_doubling,
        preset=payload.preset,
    )


def _evaluate_earthlife_quiz(payload: EarthlifeQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in EARTHLIFE_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="earthlife",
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
def check_earthlife_quiz(payload: EarthlifeQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_earthlife_quiz(payload, db)


@router.post("/quiz/submit")
def submit_earthlife_quiz(payload: EarthlifeQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_earthlife_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_earthlife_playbook():
    return HTMLResponse(render_earthlife_playbook_html())
