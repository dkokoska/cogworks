"""FastAPI router and seeding/snapshot helpers for World History, Law & Institutions."""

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
from app.factories.lawhist.data import (
    LAWHIST_LABS,
    LAWHIST_QUIZ_QUESTIONS,
    LAWHIST_SRS_CARDS,
    LAWHIST_UNITS,
    get_full_lawhist_curriculum,
)
from app.factories.lawhist.engine import (
    simulate_constitutional_checks,
    simulate_institutions_coase,
    simulate_voting_systems,
)
from app.factories.lawhist.playbook import render_lawhist_playbook_html

router = APIRouter(prefix="/api/factories/lawhist", tags=["lawhist"])


class VotingRequest(BaseModel):
    preset: str = "spoiler_effect"
    ballots: list[dict[str, Any]] | None = None


class ChecksRequest(BaseModel):
    system_type: str = "presidential"
    bill_type: str = "rights_curtailment"
    bicameral: bool = True
    independent_judiciary: bool = True
    supermajority_override: bool = True
    emergency_decree: bool = False


class InstitutionsRequest(BaseModel):
    mode: str = "coase"
    factory_profit: float = 120.0
    farm_damage: float = 90.0
    filter_cost: float = 40.0
    tx_cost: float = 0.0
    entitlement: str = "polluter_right"
    property_security: float = 0.85
    broad_access: float = 0.85
    elite_extraction: float = 0.15


class LawhistQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_lawhist_data(db: Session, force: bool = False) -> None:
    """Seed the 24 World History, Law & Institutions SM-2 cards idempotently."""
    existing_ids = {
        row_id for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "lawhist")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "lawhist"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "lawhist"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "lawhist"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "lawhist"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in LAWHIST_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="lawhist",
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


def reset_lawhist_progress(db: Session) -> None:
    seed_lawhist_data(db, force=True)


def get_lawhist_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="lawhist")
    total_steps = sum(len(l["steps"]) for l in LAWHIST_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "lawhist")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "lawhist")).all())
    return {
        "units": len(LAWHIST_UNITS),
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_lawhist_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "lawhist").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "lawhist").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "lawhist").order_by(DrillAttempt.id)).all()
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


def import_lawhist_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_lawhist_data(db, force=False)
    cards_by_id = {c.id: c for c in db.scalars(select(SrsCard).where(SrsCard.factory_id == "lawhist")).all()}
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
            .where(LabProgress.factory_id == "lawhist")
            .where(LabProgress.step_id == ldata.get("step_id", ""))
        )
        if existing:
            existing.completed = bool(ldata.get("completed", True))
        elif ldata.get("step_id"):
            db.add(
                LabProgress(
                    factory_id="lawhist",
                    lab_id=str(ldata.get("lab_id", "")),
                    step_id=str(ldata.get("step_id")),
                    completed=bool(ldata.get("completed", True)),
                )
            )
    db.commit()


@router.get("/curriculum")
def get_lawhist_curriculum_endpoint():
    return get_full_lawhist_curriculum()


@router.get("/metrics")
def get_lawhist_metrics_endpoint(db: Session = Depends(get_db)):
    return get_lawhist_summary_metrics(db)


@router.post("/labs/voting")
def run_voting_lab(payload: VotingRequest):
    return simulate_voting_systems(
        preset=payload.preset,
        ballots=payload.ballots,
    )


@router.post("/labs/checks")
def run_checks_lab(payload: ChecksRequest):
    return simulate_constitutional_checks(
        system_type=payload.system_type,
        bill_type=payload.bill_type,
        bicameral=payload.bicameral,
        independent_judiciary=payload.independent_judiciary,
        supermajority_override=payload.supermajority_override,
        emergency_decree=payload.emergency_decree,
    )


@router.post("/labs/institutions")
def run_institutions_lab(payload: InstitutionsRequest):
    return simulate_institutions_coase(
        mode=payload.mode,
        factory_profit=payload.factory_profit,
        farm_damage=payload.farm_damage,
        filter_cost=payload.filter_cost,
        tx_cost=payload.tx_cost,
        entitlement=payload.entitlement,
        property_security=payload.property_security,
        broad_access=payload.broad_access,
        elite_extraction=payload.elite_extraction,
    )


def _evaluate_lawhist_quiz(payload: LawhistQuizRequest, db: Session) -> dict[str, Any]:
    q = next((item for item in LAWHIST_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    correct = int(payload.selected_index) == int(q["correct_index"])
    score = 100.0 if correct else 0.0
    db.add(
        DrillAttempt(
            factory_id="lawhist",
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
def check_lawhist_quiz(payload: LawhistQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_lawhist_quiz(payload, db)


@router.post("/quiz/submit")
def submit_lawhist_quiz(payload: LawhistQuizRequest, db: Session = Depends(get_db)):
    return _evaluate_lawhist_quiz(payload, db)


@router.get("/playbook", response_class=HTMLResponse)
def get_lawhist_playbook():
    return HTMLResponse(render_lawhist_playbook_html())
