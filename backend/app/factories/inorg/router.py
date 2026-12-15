"""FastAPI router and seeding/snapshot lifecycle hooks for Inorganic, Symmetry & Organometallic Chemistry (inorg)."""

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
from app.factories.inorg.data import (
    INORG_QUIZ_QUESTIONS,
    INORG_SRS_CARDS,
    get_full_inorg_curriculum,
)
from app.factories.inorg.engine import (
    evaluate_cft_lft,
    evaluate_organometallic,
    evaluate_symmetry,
)
from app.factories.inorg.playbook import render_inorg_playbook_html

router = APIRouter(prefix="/api/factories/inorg", tags=["inorg"])

_Q_BY_ID = {q["id"]: q for q in INORG_QUIZ_QUESTIONS}


class SymmetryRequest(BaseModel):
    molecule_id: str = "h2o"


class CftRequest(BaseModel):
    d_electrons: int = 6
    geometry: str = "octahedral"
    ligand_id: str = "cn"
    pairing_p_cm1: float = 18000.0


class OrganometRequest(BaseModel):
    mode: str = "count"
    preset_id: str = "wilkinson"
    metal_group: int = 9
    oxidation_state: int = 1
    l_ligands: int = 3
    x_ligands: int = 1
    cp_ligands: int = 0
    cycle_id: str = "suzuki"
    step_index: int = 0


class InorgQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_inorg_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Inorganic Chemistry SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "inorg")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "inorg"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "inorg"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in INORG_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="inorg",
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


def reset_inorg_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "inorg"))
    db.commit()
    seed_inorg_data(db, force=True)


def get_inorg_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "inorg")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "inorg", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 3,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(steps_done),
    }


def export_inorg_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "inorg").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "inorg")).all()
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


def import_inorg_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_inorg_data(db, force=True)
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
                    LabProgress.factory_id == "inorg",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="inorg",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_inorg_curriculum_endpoint():
    return get_full_inorg_curriculum()


@router.get("/metrics")
def get_inorg_metrics_endpoint(db: Session = Depends(get_db)):
    return get_inorg_summary_metrics(db)


@router.post("/analyze/symmetry")
def run_symmetry_lab(payload: SymmetryRequest):
    return evaluate_symmetry(molecule_id=payload.molecule_id)


@router.post("/analyze/cft")
def run_cft_lab(payload: CftRequest):
    return evaluate_cft_lft(
        d_electrons=payload.d_electrons,
        geometry=payload.geometry,
        ligand_id=payload.ligand_id,
        pairing_p_cm1=payload.pairing_p_cm1,
    )


@router.post("/analyze/organometallic")
def run_organomet_lab(payload: OrganometRequest):
    return evaluate_organometallic(
        mode=payload.mode,
        preset_id=payload.preset_id,
        metal_group=payload.metal_group,
        oxidation_state=payload.oxidation_state,
        l_ligands=payload.l_ligands,
        x_ligands=payload.x_ligands,
        cp_ligands=payload.cp_ligands,
        cycle_id=payload.cycle_id,
        step_index=payload.step_index,
    )


@router.post("/quiz/check")
def check_inorg_quiz(payload: InorgQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown inorg question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_inorg_playbook():
    return render_inorg_playbook_html()
