"""FastAPI router and seeding/snapshot lifecycle hooks for Programming Foundations & How Code Runs (coding)."""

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
from app.factories.coding.data import (
    CODING_QUIZ_QUESTIONS,
    CODING_SRS_CARDS,
    get_full_coding_curriculum,
)
from app.factories.coding.engine import (
    evaluate_boolean_branch,
    evaluate_call_stack,
    evaluate_collection_ops,
    evaluate_execution_trace,
)
from app.factories.coding.playbook import render_coding_playbook_html

router = APIRouter(prefix="/api/factories/coding", tags=["coding"])

_Q_BY_ID = {q["id"]: q for q in CODING_QUIZ_QUESTIONS}


class ExecTraceRequest(BaseModel):
    program_id: str = "sum_loop"
    n_value: int = 5
    step_limit: int = 24


class CallStackRequest(BaseModel):
    mode: str = "factorial"
    n_arg: int = 5
    memoize: bool = False


class BooleanLogicRequest(BaseModel):
    cond_a: bool = False
    cond_b: bool = True
    cond_c: bool = True
    op_mode: str = "and_guard"


class CollectionsRequest(BaseModel):
    structure: str = "hashmap"
    size_n: int = 16
    lookup_mode: str = "key_lookup"


class CodingQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_coding_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Programming Foundations SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "coding")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "coding"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "coding"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in CODING_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="coding",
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


def reset_coding_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "coding"))
    db.commit()
    seed_coding_data(db, force=True)
    return {"reset": True, "factory_id": "coding", "cards": len(CODING_SRS_CARDS)}


def get_coding_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "coding")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "coding", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "labs_completed": len(completed_steps),
    }


def export_coding_snapshot(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(LabProgress).where(LabProgress.factory_id == "coding")).all()
    return {
        "factory_id": "coding",
        "lab_progress": [
            {"lab_id": r.lab_id, "step_id": r.step_id, "completed": bool(r.completed)}
            for r in rows
        ],
    }


def import_coding_snapshot(db: Session, payload: dict[str, Any]) -> dict[str, Any]:
    items = payload.get("lab_progress") or []
    restored = 0
    for item in items:
        step_id = str(item.get("step_id") or "").strip()
        if not step_id:
            continue
        lab_id = str(item.get("lab_id") or "").strip()
        completed = bool(item.get("completed", True))
        existing = db.scalar(
            select(LabProgress).where(
                LabProgress.factory_id == "coding",
                LabProgress.step_id == step_id,
            )
        )
        if existing:
            existing.completed = completed
        else:
            db.add(LabProgress(factory_id="coding", lab_id=lab_id, step_id=step_id, completed=completed))
        restored += 1
    db.commit()
    return {"restored": restored}


@router.get("/curriculum")
def get_coding_curriculum_endpoint():
    return get_full_coding_curriculum()


@router.get("/metrics")
def get_coding_metrics_endpoint(db: Session = Depends(get_db)):
    return get_coding_summary_metrics(db)


@router.post("/labs/exec")
def run_exec_trace_lab(payload: ExecTraceRequest):
    return evaluate_execution_trace(
        program_id=payload.program_id,
        n_value=payload.n_value,
        step_limit=payload.step_limit,
    )


@router.post("/labs/stack")
def run_call_stack_lab(payload: CallStackRequest):
    return evaluate_call_stack(mode=payload.mode, n_arg=payload.n_arg, memoize=payload.memoize)


@router.post("/labs/logic")
def run_boolean_logic_lab(payload: BooleanLogicRequest):
    return evaluate_boolean_branch(
        cond_a=payload.cond_a,
        cond_b=payload.cond_b,
        cond_c=payload.cond_c,
        op_mode=payload.op_mode,
    )


@router.post("/labs/collections")
def run_collections_lab(payload: CollectionsRequest):
    return evaluate_collection_ops(
        structure=payload.structure,
        size_n=payload.size_n,
        lookup_mode=payload.lookup_mode,
    )


@router.post("/quiz/check")
def check_coding_quiz(payload: CodingQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown coding question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_coding_playbook():
    return render_coding_playbook_html()
