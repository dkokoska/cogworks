"""FastAPI router and seeding/snapshot helpers for Digital Logic, Silicon & Computer Architecture."""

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
from app.factories.comporg.data import (
    COMPORG_LABS,
    COMPORG_QUIZ_QUESTIONS,
    COMPORG_SRS_CARDS,
    COMPORG_UNITS,
    get_full_comporg_curriculum,
)
from app.factories.comporg.engine import (
    simulate_alu_4bit,
    simulate_cmos_gate,
    simulate_risc_pipeline,
)
from app.factories.comporg.playbook import render_comporg_playbook_html

router = APIRouter(prefix="/api/factories/comporg", tags=["comporg"])


class GatesRequest(BaseModel):
    gate: str = "NAND"
    a: int = 1
    b: int = 1
    c: int = 0
    vdd_v: float = 1.0
    freq_ghz: float = 3.0
    alpha: float = 0.2
    cap_ff: float = 4.0


class AluRequest(BaseModel):
    a: int = 7
    b: int = 1
    op: str = "ADD"
    signed_mode: bool = True


class PipelineRequest(BaseModel):
    program_id: str = "raw_alu"
    forwarding: bool = True
    branch_predictor: str = "dynamic"


class ComporgQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_comporg_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Digital Logic & Computer Architecture SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "comporg")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "comporg"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "comporg"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "comporg"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "comporg"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in COMPORG_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="comporg",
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


def reset_comporg_progress(db: Session) -> None:
    seed_comporg_data(db, force=True)


def get_comporg_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="comporg")
    total_steps = sum(len(l["steps"]) for l in COMPORG_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "comporg")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "comporg")).all())
    return {
        "units": len(COMPORG_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_comporg_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "comporg").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "comporg").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "comporg").order_by(DrillAttempt.id)).all()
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


def import_comporg_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_comporg_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "comporg")).all()}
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
            .where(LabProgress.factory_id == "comporg")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="comporg",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_comporg_curriculum_endpoint():
    return get_full_comporg_curriculum()


@router.get("/metrics")
def get_comporg_metrics_endpoint(db: Session = Depends(get_db)):
    return get_comporg_summary_metrics(db)


@router.post("/labs/gates")
def run_gates_lab(payload: GatesRequest):
    return simulate_cmos_gate(
        gate=payload.gate,
        a=payload.a,
        b=payload.b,
        c=payload.c,
        vdd_v=payload.vdd_v,
        freq_ghz=payload.freq_ghz,
        alpha=payload.alpha,
        cap_ff=payload.cap_ff,
    )


@router.post("/labs/alu")
def run_alu_lab(payload: AluRequest):
    return simulate_alu_4bit(
        a=payload.a,
        b=payload.b,
        op=payload.op,
        signed_mode=payload.signed_mode,
    )


@router.post("/labs/pipeline")
def run_pipeline_lab(payload: PipelineRequest):
    return simulate_risc_pipeline(
        program_id=payload.program_id,
        forwarding=payload.forwarding,
        branch_predictor=payload.branch_predictor,
    )


def _evaluate_comporg_quiz(payload: ComporgQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in COMPORG_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="comporg",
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
def check_comporg_quiz(payload: ComporgQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_comporg_quiz(payload, db)


@router.post("/quiz/submit")
def submit_comporg_quiz(payload: ComporgQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_comporg_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_comporg_playbook():
    return HTMLResponse(render_comporg_playbook_html())
