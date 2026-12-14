"""FastAPI router and seeding/snapshot helpers for Human Physiology & Organ Systems."""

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
from app.factories.physiology.data import (
    PHYSIOLOGY_LABS,
    PHYSIOLOGY_QUIZ_QUESTIONS,
    PHYSIOLOGY_SRS_CARDS,
    PHYSIOLOGY_UNITS,
    get_full_physiology_curriculum,
)
from app.factories.physiology.engine import (
    analyze_cardio_hemodynamics,
    analyze_endo_immune,
    analyze_resp_renal,
)
from app.factories.physiology.playbook import render_physiology_playbook_html

router = APIRouter(prefix="/api/factories/physiology", tags=["physiology"])


class CardioRequest(BaseModel):
    heart_rate_bpm: float = 72.0
    preload_edv_ml: float = 120.0
    afterload_mmhg: float = 90.0
    contractility: float = 1.0
    arteriole_radius_factor: float = 1.0


class RespRenalRequest(BaseModel):
    pao2_mmhg: float = 95.0
    ph: float = 7.40
    paco2_mmhg: float = 40.0
    hco3_meq: float = 24.0
    temp_c: float = 37.0
    bpg_factor: float = 1.0
    hb_type: str = "adult"


class EndoImmuneRequest(BaseModel):
    mode: str = "glucose"
    carb_load_g: float = 75.0
    insulin_sensitivity: float = 1.0
    beta_cell_capacity: float = 1.0
    exposure_type: str = "primary"
    antigen_dose: float = 1.0


class PhysiologyQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_physiology_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Human Physiology SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "physiology")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "physiology"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "physiology"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "physiology"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "physiology"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in PHYSIOLOGY_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="physiology",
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


def reset_physiology_progress(db: Session) -> None:
    seed_physiology_data(db, force=True)


def get_physiology_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="physiology")
    total_steps = sum(len(l["steps"]) for l in PHYSIOLOGY_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "physiology")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "physiology")).all())
    return {
        "units": len(PHYSIOLOGY_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_physiology_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "physiology").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "physiology").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "physiology").order_by(DrillAttempt.id)).all()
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


def import_physiology_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_physiology_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "physiology")).all()}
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
            .where(LabProgress.factory_id == "physiology")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="physiology",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_physiology_curriculum_endpoint():
    return get_full_physiology_curriculum()


@router.get("/metrics")
def get_physiology_metrics_endpoint(db: Session = Depends(get_db)):
    return get_physiology_summary_metrics(db)


@router.post("/labs/cardio")
def run_cardio_lab(payload: CardioRequest):
    return analyze_cardio_hemodynamics(
        heart_rate_bpm=payload.heart_rate_bpm,
        preload_edv_ml=payload.preload_edv_ml,
        afterload_mmhg=payload.afterload_mmhg,
        contractility=payload.contractility,
        arteriole_radius_factor=payload.arteriole_radius_factor,
    )


@router.post("/labs/resp-renal")
def run_resp_renal_lab(payload: RespRenalRequest):
    return analyze_resp_renal(
        pao2_mmhg=payload.pao2_mmhg,
        ph=payload.ph,
        paco2_mmhg=payload.paco2_mmhg,
        hco3_meq=payload.hco3_meq,
        temp_c=payload.temp_c,
        bpg_factor=payload.bpg_factor,
        hb_type=payload.hb_type,
    )


@router.post("/labs/endo-immune")
def run_endo_immune_lab(payload: EndoImmuneRequest):
    return analyze_endo_immune(
        mode=payload.mode,
        carb_load_g=payload.carb_load_g,
        insulin_sensitivity=payload.insulin_sensitivity,
        beta_cell_capacity=payload.beta_cell_capacity,
        exposure_type=payload.exposure_type,
        antigen_dose=payload.antigen_dose,
    )


def _evaluate_physiology_quiz(payload: PhysiologyQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in PHYSIOLOGY_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="physiology",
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
def check_physiology_quiz(payload: PhysiologyQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_physiology_quiz(payload, db)


@router.post("/quiz/submit")
def submit_physiology_quiz(payload: PhysiologyQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_physiology_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_physiology_playbook():
    return HTMLResponse(render_physiology_playbook_html())
