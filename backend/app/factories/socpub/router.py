"""FastAPI router and seeding/snapshot lifecycle hooks for Sociology, Behavior & Public Health (socpub)."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.socpub.data import (
    SOCPUB_QUIZ_QUESTIONS,
    SOCPUB_SRS_CARDS,
    get_full_socpub_curriculum,
)
from app.factories.socpub.engine import (
    check_dev_clinical_case,
    evaluate_biostats_lab,
    evaluate_epi_study,
    evaluate_soc_lens,
)
from app.factories.socpub.playbook import render_socpub_playbook_html

router = APIRouter(prefix="/api/factories/socpub", tags=["socpub"])

_Q_BY_ID = {q["id"]: q for q in SOCPUB_QUIZ_QUESTIONS}


class BiostatsLabRequest(BaseModel):
    preset: str = "hiv_elisa"
    sensitivity_pct: float = 99.0
    specificity_pct: float = 98.0
    prevalence_pct: float = 0.5
    population_size: int = 10000
    exposed_disease: int = 18
    exposed_healthy: int = 182
    unexposed_disease: int = 3
    unexposed_healthy: int = 197


class EpiStudyRequest(BaseModel):
    preset: str = "statin_rct"
    study_type: str = "rct"
    inject_confounder: bool = False
    inject_recall_bias: bool = False
    inject_lead_time: bool = False
    attrition_pct: float = 6.0
    true_hr: float = 0.68


class SocLensRequest(BaseModel):
    case_id: str = "uncontrolled_asthma"
    paradigm: str = "conflict"
    income_support: float = 50.0
    clinic_access: float = 50.0
    neighborhood_safety: float = 50.0
    health_literacy: float = 50.0


class CaseCheckRequest(BaseModel):
    case_id: str
    selected_index: int


class SocpubQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_socpub_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Sociology, Behavior & Public Health SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "socpub")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "socpub"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "socpub"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in SOCPUB_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="socpub",
                unit_id=item["unit_id"],
                topic=item["topic"],
                difficulty=item["difficulty"],
                card_type=item["card_type"],
                front=item["front"],
                back=item["back"],
                hint=item["hint"],
                formula_or_smiles=item["formula_or_smiles"],
                due_at=now,
            )
        )
    if to_add:
        db.add_all(to_add)
        db.commit()


def reset_socpub_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "socpub"))
    db.commit()
    seed_socpub_data(db, force=True)


def get_socpub_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "socpub")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "socpub", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(steps_done),
    }


def export_socpub_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "socpub").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "socpub")).all()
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
            }
            for c in cards
        ],
        "lab_progress": [
            {"lab_id": lp.lab_id, "step_id": lp.step_id, "completed": lp.completed}
            for lp in labs
        ],
    }


def import_socpub_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_socpub_data(db, force=True)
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
    for lp_item in payload.get("lab_progress", []):
        lab_id = lp_item.get("lab_id")
        step_id = lp_item.get("step_id")
        if lab_id and step_id:
            existing = db.scalar(
                select(LabProgress).where(
                    LabProgress.factory_id == "socpub",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="socpub",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_socpub_curriculum_endpoint():
    return get_full_socpub_curriculum()


@router.get("/metrics")
def get_socpub_metrics_endpoint(db: Session = Depends(get_db)):
    return get_socpub_summary_metrics(db)


@router.post("/labs/biostats")
def run_biostats_lab(payload: BiostatsLabRequest):
    return evaluate_biostats_lab(
        preset=payload.preset,
        sensitivity_pct=payload.sensitivity_pct,
        specificity_pct=payload.specificity_pct,
        prevalence_pct=payload.prevalence_pct,
        population_size=payload.population_size,
        exposed_disease=payload.exposed_disease,
        exposed_healthy=payload.exposed_healthy,
        unexposed_disease=payload.unexposed_disease,
        unexposed_healthy=payload.unexposed_healthy,
    )


@router.post("/labs/epi")
def run_epi_lab(payload: EpiStudyRequest):
    return evaluate_epi_study(
        preset=payload.preset,
        study_type=payload.study_type,
        inject_confounder=payload.inject_confounder,
        inject_recall_bias=payload.inject_recall_bias,
        inject_lead_time=payload.inject_lead_time,
        attrition_pct=payload.attrition_pct,
        true_hr=payload.true_hr,
    )


@router.post("/labs/lens")
def run_soc_lens_lab(payload: SocLensRequest):
    return evaluate_soc_lens(
        case_id=payload.case_id,
        paradigm=payload.paradigm,
        income_support=payload.income_support,
        clinic_access=payload.clinic_access,
        neighborhood_safety=payload.neighborhood_safety,
        health_literacy=payload.health_literacy,
    )


@router.post("/labs/case-check")
def check_socpub_case_endpoint(payload: CaseCheckRequest):
    try:
        return check_dev_clinical_case(case_id=payload.case_id, selected_index=payload.selected_index)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/quiz/check")
def check_socpub_quiz(payload: SocpubQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown socpub question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_socpub_playbook():
    return render_socpub_playbook_html()
