"""FastAPI router and seeding/snapshot lifecycle hooks for Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices (zkcrypto)."""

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
from app.factories.zkcrypto.data import (
    ZKCRYPTO_QUIZ_QUESTIONS,
    ZKCRYPTO_SRS_CARDS,
    get_full_zkcrypto_curriculum,
)
from app.factories.zkcrypto.engine import (
    evaluate_ecc_ecdh,
    evaluate_lwe_lattice,
    evaluate_shamir_sharing,
    evaluate_zkp_protocol,
)
from app.factories.zkcrypto.playbook import render_zkcrypto_playbook_html

router = APIRouter(prefix="/api/factories/zkcrypto", tags=["zkcrypto"])

_Q_BY_ID = {q["id"]: q for q in ZKCRYPTO_QUIZ_QUESTIONS}


class EccRequest(BaseModel):
    alice_secret: int = 17
    bob_secret: int = 41
    eve_guess: int = 12


class ShamirRequest(BaseModel):
    secret: int = 42
    threshold: int = 3
    total_shares: int = 5
    active_indices: list[int] | None = None
    seed: int = 1337


class ZkpRequest(BaseModel):
    honest_prover: bool = True
    rounds: int = 20
    seed: int = 42


class LweRequest(BaseModel):
    basis_mode: str = "good"
    noise_sigma: float = 1.4
    seed: int = 42


class ZkcryptoQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_zkcrypto_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Modern Crypto & ZK SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "zkcrypto")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "zkcrypto"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "zkcrypto"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in ZKCRYPTO_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="zkcrypto",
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


def reset_zkcrypto_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "zkcrypto"))
    db.commit()
    seed_zkcrypto_data(db, force=True)
    return {"reset": True, "factory_id": "zkcrypto", "cards": len(ZKCRYPTO_SRS_CARDS)}


def get_zkcrypto_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "zkcrypto")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "zkcrypto", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(completed_steps),
    }


def export_zkcrypto_snapshot(db: Session) -> dict[str, Any]:
    lp = db.scalars(select(LabProgress).where(LabProgress.factory_id == "zkcrypto")).all()
    return {
        "lab_progress": [
            {"lab_id": item.lab_id, "step_id": item.step_id, "completed": item.completed}
            for item in lp
        ],
    }


def import_zkcrypto_snapshot(db: Session, payload: dict[str, Any]) -> None:
    if not isinstance(payload, dict):
        return
    lp_list = payload.get("lab_progress")
    if isinstance(lp_list, list):
        for lp_item in lp_list:
            lab_id = lp_item.get("lab_id")
            step_id = lp_item.get("step_id")
            if not lab_id or not step_id:
                continue
            existing = db.scalar(
                select(LabProgress).where(
                    LabProgress.factory_id == "zkcrypto",
                    LabProgress.lab_id == str(lab_id),
                    LabProgress.step_id == str(step_id),
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="zkcrypto",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_zkcrypto_curriculum_endpoint():
    return get_full_zkcrypto_curriculum()


@router.get("/metrics")
def get_zkcrypto_metrics_endpoint(db: Session = Depends(get_db)):
    return get_zkcrypto_summary_metrics(db)


@router.post("/labs/ecc")
def run_ecc_lab(payload: EccRequest):
    return evaluate_ecc_ecdh(
        alice_secret=payload.alice_secret,
        bob_secret=payload.bob_secret,
        eve_guess=payload.eve_guess,
    )


@router.post("/labs/shamir")
def run_shamir_lab(payload: ShamirRequest):
    return evaluate_shamir_sharing(
        secret=payload.secret,
        threshold=payload.threshold,
        total_shares=payload.total_shares,
        active_indices=payload.active_indices,
        seed=payload.seed,
    )


@router.post("/labs/zkp")
def run_zkp_lab(payload: ZkpRequest):
    return evaluate_zkp_protocol(
        honest_prover=payload.honest_prover,
        rounds=payload.rounds,
        seed=payload.seed,
    )


@router.post("/labs/lwe")
def run_lwe_lab(payload: LweRequest):
    return evaluate_lwe_lattice(
        basis_mode=payload.basis_mode,
        noise_sigma=payload.noise_sigma,
        seed=payload.seed,
    )


@router.post("/quiz/check")
def check_zkcrypto_quiz(payload: ZkcryptoQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown zkcrypto question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_zkcrypto_playbook():
    return render_zkcrypto_playbook_html()
