"""FastAPI router and seeding/snapshot helpers for Global Philosophy."""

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
from app.factories.philosophy.data import (
    PHILOSOPHY_LABS,
    PHILOSOPHY_QUIZ_QUESTIONS,
    PHILOSOPHY_SRS_CARDS,
    PHILOSOPHY_UNITS,
    get_full_philosophy_curriculum,
)
from app.factories.philosophy.engine import (
    analyze_contract_and_mind,
    analyze_epistemology_lab,
    evaluate_reflective_equilibrium,
)

router = APIRouter(prefix="/api/factories/philosophy", tags=["philosophy"])


class EquilibriumRequest(BaseModel):
    choices: dict[str, str] = {
        "trolley_switch": "pull_switch",
        "transplant_surgeon": "refuse_harvest",
        "experience_machine": "stay_unplugged",
        "ship_of_theseus": "no_deep_self",
        "newcomb_box": "one_box",
        "marys_room": "new_qualia_fact",
        "chinese_room": "system_understands",
        "zhuangs_butterfly": "perspectival_pivot",
    }


class EpistemologyRequest(BaseModel):
    mode: str = "trilemma_web"
    architecture: str = "coherentism"
    shock_node_id: str = "sense_data"
    skeptic_pressure: float = 60.0
    anomaly_rate: float = 35.0
    paradigm_inertia: float = 65.0
    prior_confidence: float = 80.0
    likelihood_ratio: float = 0.45


class ContractMindRequest(BaseModel):
    mode: str = "veil"
    inequality_spread: float = 65.0
    risk_aversion: float = 70.0
    luck_weight: float = 60.0
    tax_redistribution: float = 35.0
    growth_penalty: float = 20.0
    physical_determinism: float = 75.0
    substrate_independence: float = 65.0
    qualia_irreducibility: float = 55.0
    self_continuity: float = 40.0


class PhilosophyQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_philosophy_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Global Philosophy SM-2 cards idempotently."""
    existing_ids = {row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "philosophy")).all()}
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "philosophy"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "philosophy"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "philosophy"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "philosophy"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in PHILOSOPHY_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="philosophy",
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


def reset_philosophy_progress(db: Session) -> None:
    seed_philosophy_data(db, force=True)


def get_philosophy_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="philosophy")
    total_steps = sum(len(l["steps"]) for l in PHILOSOPHY_LABS)
    done_steps = len(
        db.scalars(select(LabProgress.step_id).where(LabProgress.factory_id == "philosophy").where(LabProgress.completed.is_(True))).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "philosophy")).all())
    return {
        "units": len(PHILOSOPHY_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_philosophy_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "philosophy").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "philosophy").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "philosophy").order_by(DrillAttempt.id)).all()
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


def import_philosophy_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_philosophy_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "philosophy")).all()}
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
            select(LabProgress).where(LabProgress.factory_id == "philosophy").where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="philosophy",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_philosophy_curriculum_endpoint():
    return get_full_philosophy_curriculum()


@router.get("/metrics")
def get_philosophy_metrics_endpoint(db: Session = Depends(get_db)):
    return get_philosophy_summary_metrics(db)


@router.post("/analyze/equilibrium")
def analyze_equilibrium_endpoint(payload: EquilibriumRequest):
    return evaluate_reflective_equilibrium(payload.choices)


@router.post("/analyze/epistemology")
def analyze_epistemology_endpoint(payload: EpistemologyRequest):
    return analyze_epistemology_lab(
        mode=payload.mode,
        architecture=payload.architecture,
        shock_node_id=payload.shock_node_id,
        skeptic_pressure=payload.skeptic_pressure,
        anomaly_rate=payload.anomaly_rate,
        paradigm_inertia=payload.paradigm_inertia,
        prior_confidence=payload.prior_confidence,
        likelihood_ratio=payload.likelihood_ratio,
    )


@router.post("/analyze/contract-mind")
def analyze_contract_mind_endpoint(payload: ContractMindRequest):
    return analyze_contract_and_mind(
        mode=payload.mode,
        inequality_spread=payload.inequality_spread,
        risk_aversion=payload.risk_aversion,
        luck_weight=payload.luck_weight,
        tax_redistribution=payload.tax_redistribution,
        growth_penalty=payload.growth_penalty,
        physical_determinism=payload.physical_determinism,
        substrate_independence=payload.substrate_independence,
        qualia_irreducibility=payload.qualia_irreducibility,
        self_continuity=payload.self_continuity,
    )


def _evaluate_philosophy_quiz(payload: PhilosophyQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in PHILOSOPHY_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="philosophy",
            drill_type="concept_quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index] if 0 <= payload.selected_index < len(q["options"]) else str(payload.selected_index),
            score=score,
            feedback_json=json.dumps({"correct": correct, "explanation": q["explanation"]}),
        )
    )
    db.commit()
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": score,
    }


@router.post("/quiz/submit")
def submit_philosophy_quiz(payload: PhilosophyQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_philosophy_quiz(payload, db)


@router.post("/quiz/check")
def check_philosophy_quiz(payload: PhilosophyQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_philosophy_quiz(payload, db)
