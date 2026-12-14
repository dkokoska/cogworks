"""FastAPI router and seeding/snapshot lifecycle hooks for the LSAT Mastery Studio (Missions)."""

from __future__ import annotations

import json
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
from app.factories.lsat.data import LSAT_QUESTIONS, LSAT_SECTIONS, LSAT_SRS_CARDS, get_full_lsat_curriculum
from app.factories.lsat.engine import (
    compute_lsat_lore_foundations,
    compute_lsat_readiness,
    compute_section_scores_from_history,
    evaluate_conditional_chain,
    evaluate_negation_test,
    grade_rc_passage,
    score_lsat_scaled,
    select_next_lsat_question,
    serialize_lsat_attempt,
)
from app.factories.lsat.models import LsatExamAttempt
from app.factories.lsat.playbook import render_lsat_playbook_html

router = APIRouter(prefix="/api/factories/lsat", tags=["lsat"])

_Q_BY_ID = {q["id"]: q for q in LSAT_QUESTIONS}
_SEC_IDS = {s["id"] for s in LSAT_SECTIONS}


class LsatStartRequest(BaseModel):
    mode: str = "full_mix"  # full_mix | lr_drill | rc_sprint
    section_filter: str = ""


class LsatAnswerRequest(BaseModel):
    question_id: str
    selected_index: int


class LsatConditionalRequest(BaseModel):
    preset_id: str = "law_brief"
    chosen_deduction: str = ""


class LsatNegationRequest(BaseModel):
    case_id: str = "neg_transit"
    selected_index: int = 0


class LsatRcCheckRequest(BaseModel):
    passage_id: str
    answers: list[int]


def seed_lsat_data(db: Session, force: bool = False) -> None:
    """Seed the 24 LSAT SM-2 spaced-repetition cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "lsat")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "lsat"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "lsat"))
        db.execute(delete(LsatExamAttempt))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in LSAT_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="lsat",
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


def reset_lsat_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "lsat"))
    db.execute(delete(LsatExamAttempt))
    db.commit()
    seed_lsat_data(db, force=True)


def get_lsat_summary_metrics(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "lsat")).all()
    due_summary = get_due_summary(db, "lsat")
    attempts = db.scalars(
        select(LsatExamAttempt).order_by(LsatExamAttempt.created_at.desc(), LsatExamAttempt.id.desc())
    ).all()
    readiness = compute_lsat_readiness(attempts, cards)
    return {
        "questions": len(LSAT_QUESTIONS),
        "sections": len(LSAT_SECTIONS),
        "cards_total": due_summary["total_cards"],
        "cards_due": due_summary["due_now"],
        "cards_mastered": due_summary["mastered_count"],
        "mastery_pct": due_summary["mastery_pct"],
        "scaled_score": readiness["overall_scaled"],
        "attempts": readiness["attempts_count"],
    }


def export_lsat_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "lsat")).all()
    attempts = db.scalars(select(LsatExamAttempt).order_by(LsatExamAttempt.id.asc())).all()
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
        "attempts": [serialize_lsat_attempt(a) for a in attempts],
    }


def import_lsat_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_lsat_data(db, force=True)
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
    for a in payload.get("attempts", []):
        db.add(
            LsatExamAttempt(
                mode=str(a.get("mode", "full_mix")),
                section_filter=str(a.get("section_filter", "")),
                status=str(a.get("status", "completed")),
                target_questions=int(a.get("target_questions", 12)),
                questions_answered=int(a.get("questions_answered", 0)),
                correct_count=int(a.get("correct_count", 0)),
                scaled_score=int(a.get("scaled_score", 150)),
                section_scores_json=json.dumps(a.get("section_scores") or {}),
                history_json=json.dumps(a.get("history") or []),
            )
        )
    db.commit()


@router.get("/curriculum")
def get_curriculum_endpoint():
    return get_full_lsat_curriculum()


@router.get("/readiness")
def get_readiness_endpoint(db: Session = Depends(get_db)):
    attempts = db.scalars(
        select(LsatExamAttempt).order_by(LsatExamAttempt.created_at.desc(), LsatExamAttempt.id.desc())
    ).all()
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "lsat")).all()
    readiness = compute_lsat_readiness(attempts, cards)
    foundations = compute_lsat_lore_foundations(db, readiness["sections"])
    return {
        **readiness,
        **foundations,
        "attempts": [serialize_lsat_attempt(a) for a in attempts[:15]],
    }


@router.post("/exam/start")
def start_lsat_exam(payload: LsatStartRequest, db: Session = Depends(get_db)):
    mode = payload.mode if payload.mode in {"full_mix", "lr_drill", "rc_sprint"} else "full_mix"
    sec_filter = payload.section_filter.strip().lower()
    if sec_filter and sec_filter not in _SEC_IDS:
        raise HTTPException(status_code=400, detail=f"Unknown LSAT section '{sec_filter}'")

    if mode == "rc_sprint":
        sec_filter = "rc"
        target_q = 6
    elif mode == "lr_drill":
        if sec_filter not in {"lr_assumptions", "lr_formal"}:
            sec_filter = "lr_assumptions"
        target_q = 6
    else:
        sec_filter = ""
        target_q = 12

    attempt = LsatExamAttempt(
        mode=mode,
        section_filter=sec_filter,
        status="active",
        target_questions=target_q,
        questions_answered=0,
        correct_count=0,
        scaled_score=150,
        section_scores_json=json.dumps({s["id"]: 150 for s in LSAT_SECTIONS}),
        history_json="[]",
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    next_q = select_next_lsat_question([], section_filter=attempt.section_filter)
    return serialize_lsat_attempt(attempt, next_question=next_q)


@router.post("/exam/{attempt_id}/answer")
def answer_lsat_question(attempt_id: int, payload: LsatAnswerRequest, db: Session = Depends(get_db)):
    attempt = db.get(LsatExamAttempt, attempt_id)
    if not attempt:
        raise HTTPException(status_code=404, detail="LSAT attempt not found")
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=400, detail="Unknown LSAT question")

    try:
        history = json.loads(attempt.history_json or "[]")
    except Exception:
        history = []

    is_correct = int(payload.selected_index) == int(q["correct_index"])
    history.append(
        {
            "question_id": q["id"],
            "section": q["section"],
            "question_type": q["question_type"],
            "selected_index": int(payload.selected_index),
            "correct_index": q["correct_index"],
            "is_correct": is_correct,
        }
    )

    attempt.questions_answered = len(history)
    attempt.correct_count = sum(1 for h in history if h.get("is_correct"))
    attempt.scaled_score = score_lsat_scaled(attempt.correct_count, attempt.questions_answered)["scaled_score"]
    attempt.section_scores_json = json.dumps(compute_section_scores_from_history(history))
    attempt.history_json = json.dumps(history)

    answered_ids = [str(h["question_id"]) for h in history]
    next_q = (
        None
        if attempt.questions_answered >= attempt.target_questions
        else select_next_lsat_question(answered_ids, section_filter=attempt.section_filter)
    )
    if next_q is None:
        attempt.status = "completed"
        attempt.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(attempt)

    return {
        "attempt": serialize_lsat_attempt(attempt, next_question=next_q),
        "review": {
            "question_id": q["id"],
            "is_correct": is_correct,
            "correct_index": q["correct_index"],
            "selected_index": int(payload.selected_index),
            "trap_note": q["trap_note"],
            "explanation": q["explanation"],
            "linked_factory": q["linked_factory"],
            "linked_tab": q["linked_tab"],
        },
    }


@router.post("/labs/conditionals")
def run_conditionals_lab(payload: LsatConditionalRequest):
    return evaluate_conditional_chain(payload.preset_id, chosen_deduction=payload.chosen_deduction)


@router.post("/labs/negation")
def run_negation_lab(payload: LsatNegationRequest):
    return evaluate_negation_test(payload.case_id, selected_index=payload.selected_index)


@router.post("/rc/check")
def check_rc_endpoint(payload: LsatRcCheckRequest):
    try:
        return grade_rc_passage(payload.passage_id, payload.answers)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/playbook", response_class=HTMLResponse)
def get_lsat_playbook():
    return render_lsat_playbook_html()
