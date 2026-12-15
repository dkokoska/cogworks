"""FastAPI router and seeding/snapshot helpers for the Organic Chemistry factory."""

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
from app.factories.orgo.chemistry import analyze_smiles, simulate_substitution_elimination
from app.factories.orgo.physorg import evaluate_physorg
from app.factories.orgo.data import (
    ORGO_GUIDED_LABS,
    ORGO_QUIZ_QUESTIONS,
    ORGO_SPECTROSCOPY_MYSTERIES,
    ORGO_SRS_CARDS,
    get_full_orgo_curriculum,
)

router = APIRouter(prefix="/api/factories/orgo", tags=["orgo"])


class AnalyzeSmilesRequest(BaseModel):
    smiles: str


class SneSimRequest(BaseModel):
    substrate: str
    reagent: str
    solvent: str
    temperature: str = "room"


class SpectroscopyCheckRequest(BaseModel):
    candidate_id: str


class QuizSubmitRequest(BaseModel):
    question_id: str
    selected_index: int


class OrgoPhysOrgRequest(BaseModel):
    mode: str = "hammett"
    reaction_id: str = "sn1_cumyl"
    substituent_id: str = "p-OMe"
    pericyclic_id: str = "electro_6e"
    condition: str = "thermal"
    temp_k: float = 298.15
    ts_symmetry: str = "symmetric"
    dg_conf_kj: float = 7.0
    ddg_ts_kj: float = 9.0


def seed_orgo_data(db: Session, force: bool = False) -> None:
    """Seed the 30 Organic Chemistry SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "orgo")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "orgo"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "orgo"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "orgo"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "orgo"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in ORGO_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="orgo",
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


def reset_orgo_progress(db: Session) -> None:
    """Reset Organic Chemistry study progress back to seeded state."""
    seed_orgo_data(db, force=True)


def get_orgo_summary_metrics(db: Session) -> dict[str, Any]:
    """Return high-level metrics for the CogWorks Suite Home card."""
    srs = get_due_summary(db, factory_id="orgo")
    total_lab_steps = sum(len(lab["steps"]) for lab in ORGO_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "orgo")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "orgo")).all()
    )
    return {
        "units": 6,
        "mechanisms": 10,
        "spectra": 6,
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_lab_steps,
        "drills_completed": drills_completed,
    }


def export_orgo_snapshot(db: Session) -> dict[str, Any]:
    """Export Orgo SRS cards, lab checkmarks, and drill attempts."""
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "orgo").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "orgo").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "orgo").order_by(DrillAttempt.id)).all()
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
        "lab_progress": [
            {"step_id": lp.step_id, "lab_id": lp.lab_id, "completed": lp.completed}
            for lp in labs
        ],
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


def import_orgo_snapshot(db: Session, payload: dict[str, Any]) -> None:
    """Restore Orgo study progress from a JSON snapshot."""
    from datetime import datetime, timezone

    seed_orgo_data(db, force=True)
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
        elif item.get("id") and item.get("front") and item.get("back"):
            db.add(
                SrsCard(
                    id=str(item["id"]),
                    factory_id="orgo",
                    unit_id=str(item.get("unit_id", "u1-structure")),
                    topic=str(item.get("topic", "Custom")),
                    difficulty=str(item.get("difficulty", "core")),
                    card_type=str(item.get("card_type", "concept")),
                    front=str(item["front"]),
                    back=str(item["back"]),
                    hint=str(item.get("hint", "")),
                    formula_or_smiles=str(item.get("formula_or_smiles", "")),
                    ease_factor=float(item.get("ease_factor", 2.5)),
                    interval_days=int(item.get("interval_days", 0)),
                    repetitions=int(item.get("repetitions", 0)),
                    lapses=int(item.get("lapses", 0)),
                    state=str(item.get("state", "new")),
                    due_at=datetime.fromisoformat(str(item["due_at"])) if item.get("due_at") else datetime.now(timezone.utc),
                )
            )
    for lp in payload.get("lab_progress", []):
        if lp.get("step_id"):
            db.merge(
                LabProgress(
                    step_id=str(lp["step_id"]),
                    factory_id="orgo",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="orgo",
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
    """Return full Organic Chemistry Knowledge Factory curriculum payload."""
    return get_full_orgo_curriculum()


@router.post("/analyze")
def analyze_molecule(payload: AnalyzeSmilesRequest):
    """Run live RDKit SMILES analysis, stereocenter R/S extraction, SMARTS groups, and dark 2D SVG."""
    try:
        return analyze_smiles(payload.smiles)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@router.post("/simulate-sne")
def simulate_sne(payload: SneSimRequest):
    """Run the SN2 / SN1 / E2 / E1 decision matrix simulator."""
    try:
        return simulate_substitution_elimination(
            payload.substrate,
            payload.reagent,
            payload.solvent,
            payload.temperature,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/spectroscopy/{mystery_id}/check")
def check_spectroscopy_answer(
    mystery_id: str,
    payload: SpectroscopyCheckRequest,
    db: Session = Depends(get_db),
):
    """Verify an unknown structure match and record the attempt."""
    mystery = next((m for m in ORGO_SPECTROSCOPY_MYSTERIES if m["id"] == mystery_id), None)
    if not mystery:
        raise HTTPException(status_code=404, detail=f"Unknown mystery '{mystery_id}'")

    chosen = next((c for c in mystery["candidates"] if c["id"] == payload.candidate_id), None)
    if not chosen:
        raise HTTPException(status_code=400, detail=f"Invalid candidate '{payload.candidate_id}'")

    correct = payload.candidate_id == mystery["correct_id"]
    score = 100.0 if correct else 0.0
    feedback = {
        "correct": correct,
        "chosen_name": chosen["name"],
        "correct_id": mystery["correct_id"],
        "walkthrough": mystery["walkthrough"] if correct else mystery["hints"][0],
    }
    db.add(
        DrillAttempt(
            factory_id="orgo",
            drill_type="spectroscopy",
            topic=mystery["title"],
            prompt=f"Identify {mystery['formula']} (IHD {mystery['ihd']})",
            user_answer=chosen["name"],
            score=score,
            feedback_json=json.dumps(feedback),
        )
    )
    db.commit()
    return feedback


@router.post("/analyze/physorg")
def run_physorg_lab(payload: OrgoPhysOrgRequest):
    """Evaluate Hammett LFER, Woodward-Hoffmann pericyclics, and KIE / Curtin-Hammett kinetics."""
    return evaluate_physorg(
        mode=payload.mode,
        reaction_id=payload.reaction_id,
        substituent_id=payload.substituent_id,
        pericyclic_id=payload.pericyclic_id,
        condition=payload.condition,
        temp_k=payload.temp_k,
        ts_symmetry=payload.ts_symmetry,
        dg_conf_kj=payload.dg_conf_kj,
        ddg_ts_kj=payload.ddg_ts_kj,
    )


@router.post("/quiz/submit")
def submit_quiz_answer(payload: QuizSubmitRequest, db: Session = Depends(get_db)):
    """Grade a multiple-choice drill answer and log the attempt."""
    q = next((item for item in ORGO_QUIZ_QUESTIONS if item["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")

    correct = payload.selected_index == q["correct_index"]
    score = 100.0 if correct else 0.0
    feedback = {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
    }
    db.add(
        DrillAttempt(
            factory_id="orgo",
            drill_type="quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index],
            score=score,
            feedback_json=json.dumps(feedback),
        )
    )
    db.commit()
    return feedback


@router.post("/analyze/physorg")
def run_physorg_lab(payload: OrgoPhysOrgRequest):
    """Evaluate Hammett LFER, Woodward-Hoffmann pericyclics, and KIE / Curtin-Hammett kinetics."""
    return evaluate_physorg(
        mode=payload.mode,
        reaction_id=payload.reaction_id,
        substituent_id=payload.substituent_id,
        pericyclic_id=payload.pericyclic_id,
        condition=payload.condition,
        temp_k=payload.temp_k,
        ts_symmetry=payload.ts_symmetry,
        dg_conf_kj=payload.dg_conf_kj,
        ddg_ts_kj=payload.ddg_ts_kj,
    )
