"""FastAPI router and seeding/snapshot helpers for Neuroscience & Brain Circuits."""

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
from app.factories.neuro.data import (
    NEURO_LABS,
    NEURO_QUIZ_QUESTIONS,
    NEURO_SRS_CARDS,
    NEURO_UNITS,
    get_full_neuro_curriculum,
)
from app.factories.neuro.engine import (
    analyze_brain_circuits,
    analyze_hodgkin_huxley,
    analyze_synapse_ltp,
)
from app.factories.neuro.playbook import render_neuro_playbook_html

router = APIRouter(prefix="/api/factories/neuro", tags=["neuro"])


class NeuronRequest(BaseModel):
    stim_ua_cm2: float = 12.0
    pulse_ms: float = 2.0
    extracellular_k_mm: float = 4.0
    ttx_block: float = 0.0
    tea_block: float = 0.0
    myelinated: bool = True
    axon_diameter_um: float = 10.0


class SynapseRequest(BaseModel):
    epsp_count: int = 3
    ipsp_count: int = 1
    isi_ms: float = 8.0
    paired_post_depol: bool = True
    drug: str = "none"


class CircuitsRequest(BaseModel):
    circuit_id: str = "hippocampus_memory"
    lesion_node: str = "none"
    sleep_stage: str = "rem"
    stimulus_center: float = 1.0
    stimulus_surround: float = 0.0


class NeuroQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_neuro_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Neuroscience SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "neuro")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "neuro"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "neuro"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "neuro"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "neuro"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in NEURO_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="neuro",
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


def reset_neuro_progress(db: Session) -> None:
    seed_neuro_data(db, force=True)


def get_neuro_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="neuro")
    total_steps = sum(len(l["steps"]) for l in NEURO_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "neuro")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "neuro")).all())
    return {
        "units": len(NEURO_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_neuro_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "neuro").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "neuro").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "neuro").order_by(DrillAttempt.id)).all()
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


def import_neuro_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_neuro_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "neuro")).all()}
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
            .where(LabProgress.factory_id == "neuro")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="neuro",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_neuro_curriculum_endpoint():
    return get_full_neuro_curriculum()


@router.get("/metrics")
def get_neuro_metrics_endpoint(db: Session = Depends(get_db)):
    return get_neuro_summary_metrics(db)


@router.post("/labs/neuron")
def run_neuron_lab(payload: NeuronRequest):
    return analyze_hodgkin_huxley(
        stim_ua_cm2=payload.stim_ua_cm2,
        pulse_ms=payload.pulse_ms,
        extracellular_k_mm=payload.extracellular_k_mm,
        ttx_block=payload.ttx_block,
        tea_block=payload.tea_block,
        myelinated=payload.myelinated,
        axon_diameter_um=payload.axon_diameter_um,
    )


@router.post("/labs/synapse")
def run_synapse_lab(payload: SynapseRequest):
    return analyze_synapse_ltp(
        epsp_count=payload.epsp_count,
        ipsp_count=payload.ipsp_count,
        isi_ms=payload.isi_ms,
        paired_post_depol=payload.paired_post_depol,
        drug=payload.drug,
    )


@router.post("/labs/circuits")
def run_circuits_lab(payload: CircuitsRequest):
    return analyze_brain_circuits(
        circuit_id=payload.circuit_id,
        lesion_node=payload.lesion_node,
        sleep_stage=payload.sleep_stage,
        stimulus_center=payload.stimulus_center,
        stimulus_surround=payload.stimulus_surround,
    )


def _evaluate_neuro_quiz(payload: NeuroQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in NEURO_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="neuro",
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
def check_neuro_quiz(payload: NeuroQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_neuro_quiz(payload, db)


@router.post("/quiz/submit")
def submit_neuro_quiz(payload: NeuroQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_neuro_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_neuro_playbook():
    return HTMLResponse(render_neuro_playbook_html())
