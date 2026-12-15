"""FastAPI router and seeding/snapshot lifecycle hooks for Molecular Genetics, Lab Methods & Microbiology (molbio)."""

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
from app.factories.molbio.data import (
    MOLBIO_QUIZ_QUESTIONS,
    MOLBIO_SRS_CARDS,
    get_full_molbio_curriculum,
)
from app.factories.molbio.engine import (
    evaluate_gel_blot,
    evaluate_microbe_drug,
    evaluate_pedigree_linkage,
)
from app.factories.molbio.playbook import render_molbio_playbook_html

router = APIRouter(prefix="/api/factories/molbio", tags=["molbio"])

_Q_BY_ID = {q["id"]: q for q in MOLBIO_QUIZ_QUESTIONS}


class GelBlotRequest(BaseModel):
    mode: str = "protein"
    protein_preset: str = "igg_antibody"
    gel_condition: str = "sds_reducing"
    blot_type: str = "coomassie"
    dna_preset: str = "circular_plasmid_6kb"
    enzymes: list[str] | None = None
    pcr_cycles: int = 10
    delta_delta_ct: float = -3.0


class PedigreeLinkageRequest(BaseModel):
    mode: str = "pedigree"
    case_id: str = "hemophilia_xlr"
    guessed_pattern: str = ""
    parental_count: int = 830
    recom_ab: int = 120
    recom_bc: int = 50
    recom_ac: int = 70


class MicrobeDrugRequest(BaseModel):
    mode: str = "pathogen"
    organism_id: str = "e_coli"
    drug_id: str = "vancomycin"
    glucose_high: bool = True
    lactose_present: bool = True
    mutant_mode: str = "wild_type"


class MolbioQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_molbio_data(db: Session, force: bool = False) -> None:
    """Seed the 24 MolBio SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "molbio")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "molbio"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "molbio"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in MOLBIO_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="molbio",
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


def reset_molbio_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "molbio"))
    db.commit()
    seed_molbio_data(db, force=True)


def get_molbio_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "molbio")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "molbio", LabProgress.completed.is_(True))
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


def export_molbio_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "molbio").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "molbio")).all()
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


def import_molbio_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_molbio_data(db, force=True)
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
                    LabProgress.factory_id == "molbio",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="molbio",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_molbio_curriculum_endpoint():
    return get_full_molbio_curriculum()


@router.get("/metrics")
def get_molbio_metrics_endpoint(db: Session = Depends(get_db)):
    return get_molbio_summary_metrics(db)


@router.post("/labs/gel-blot")
def run_gel_blot_lab(payload: GelBlotRequest):
    return evaluate_gel_blot(
        mode=payload.mode,
        protein_preset=payload.protein_preset,
        gel_condition=payload.gel_condition,
        blot_type=payload.blot_type,
        dna_preset=payload.dna_preset,
        enzymes=payload.enzymes,
        pcr_cycles=payload.pcr_cycles,
        delta_delta_ct=payload.delta_delta_ct,
    )


@router.post("/labs/pedigree")
def run_pedigree_lab(payload: PedigreeLinkageRequest):
    return evaluate_pedigree_linkage(
        mode=payload.mode,
        case_id=payload.case_id,
        guessed_pattern=payload.guessed_pattern,
        parental_count=payload.parental_count,
        recom_ab=payload.recom_ab,
        recom_bc=payload.recom_bc,
        recom_ac=payload.recom_ac,
    )


@router.post("/labs/microbe")
def run_microbe_lab(payload: MicrobeDrugRequest):
    return evaluate_microbe_drug(
        mode=payload.mode,
        organism_id=payload.organism_id,
        drug_id=payload.drug_id,
        glucose_high=payload.glucose_high,
        lactose_present=payload.lactose_present,
        mutant_mode=payload.mutant_mode,
    )


@router.post("/quiz/check")
def check_molbio_quiz(payload: MolbioQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown molbio question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_molbio_playbook():
    return render_molbio_playbook_html()
