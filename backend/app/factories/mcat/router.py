"""FastAPI router and seeding/snapshot lifecycle hooks for the MCAT Mastery Studio (Missions)."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.models import LabProgress, SrsCard, SrsReview
from app.core.srs import get_due_summary
from app.database import get_db
from app.factories.mcat.data import (
    MCAT_QUESTION_BANK,
    MCAT_SECTIONS,
    MCAT_SRS_CARDS,
    get_full_mcat_curriculum,
)
from app.factories.mcat.engine import (
    analyze_biochem_buffer,
    analyze_kinetics_physio,
    check_mental_math_answer,
    compute_lore_foundations,
    compute_mcat_readiness,
    compute_section_scores_from_history,
    evaluate_cars_passage,
    evaluate_mmi_response,
    generate_mcat_passage_drill,
    select_next_mcat_question,
    serialize_mcat_attempt,
)
from app.factories.mcat.models import McatExamAttempt
from app.factories.mcat.playbook import build_mcat_playbook_html

router = APIRouter(prefix="/api/factories/mcat", tags=["mcat"])

_QUESTION_BY_ID = {q["id"]: q for q in MCAT_QUESTION_BANK}
_SECTION_IDS = {s["id"] for s in MCAT_SECTIONS}


class McatStartRequest(BaseModel):
    mode: str = "full_mix"  # full_mix | section_drill | cars_sprint
    section_filter: str = ""


class McatAnswerRequest(BaseModel):
    question_id: str
    selected_index: int


class BiochemBufferRequest(BaseModel):
    pka: float = 4.76
    acid_m: float = 0.25
    base_m: float = 0.25
    ph_target: float = 7.4
    peptide_seq: str = "DEKRH"


class KineticsPhysioRequest(BaseModel):
    vmax: float = 100.0
    km: float = 20.0
    substrate_mm: float = 25.0
    inhibitor_type: str = "none"
    ki_ratio: float = 1.5
    delta_p_mmhg: float = 100.0
    radius_factor: float = 1.0
    length_factor: float = 1.0
    viscosity_factor: float = 1.0
    q_allele_freq: float = 0.02


class CarsCheckRequest(BaseModel):
    passage_id: str
    answers: list[int] = Field(min_length=3, max_length=3)


class MentalMathCheckRequest(BaseModel):
    drill_id: str
    selected_index: int


class MmiEvalRequest(BaseModel):
    case_id: str
    response_text: str
    use_ai: bool = False


class PassageGenerateRequest(BaseModel):
    section_id: str = "bbls"
    topic_hint: str = ""
    use_ai: bool = False


def seed_mcat_data(db: Session, force: bool = False) -> None:
    """Seed the 32 MCAT SM-2 flashcards idempotently."""
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "mcat"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "mcat"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "mcat"))
        db.execute(delete(McatExamAttempt))
        db.commit()

    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "mcat")).all()
    }
    added = False
    for item in MCAT_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="mcat",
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


def reset_mcat_progress(db: Session) -> None:
    seed_mcat_data(db, force=True)


def get_mcat_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="mcat")
    attempts = db.scalars(
        select(McatExamAttempt).order_by(McatExamAttempt.created_at.desc(), McatExamAttempt.id.desc())
    ).all()
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "mcat")).all()
    readiness = compute_mcat_readiness(attempts, cards)
    return {
        "sections": 4,
        "exam_sessions": len(attempts),
        "projected_score": readiness["projected_score"],
        "questions_answered": readiness["total_questions_answered"],
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
    }


def export_mcat_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "mcat").order_by(SrsCard.id)).all()
    attempts = db.scalars(select(McatExamAttempt).order_by(McatExamAttempt.id)).all()
    return {
        "srs_cards": [
            {
                "id": c.id,
                "unit_id": c.unit_id,
                "topic": c.topic,
                "ease_factor": c.ease_factor,
                "interval_days": c.interval_days,
                "repetitions": c.repetitions,
                "lapses": c.lapses,
                "state": c.state,
                "due_at": c.due_at.isoformat() if c.due_at else None,
            }
            for c in cards
        ],
        "attempts": [serialize_mcat_attempt(a) for a in attempts],
    }


def import_mcat_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_mcat_data(db, force=True)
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
            McatExamAttempt(
                mode=str(a.get("mode", "full_mix")),
                section_filter=str(a.get("section_filter", "")),
                status=str(a.get("status", "completed")),
                target_questions=int(a.get("target_questions", 12)),
                questions_answered=int(a.get("questions_answered", 0)),
                correct_count=int(a.get("correct_count", 0)),
                scaled_total=int(a.get("scaled_total", 500)),
                section_scores_json=json.dumps(a.get("section_scores") or {}),
                history_json=json.dumps(a.get("history") or []),
            )
        )
    db.commit()


@router.get("/curriculum")
def get_curriculum():
    return get_full_mcat_curriculum()


@router.get("/readiness")
def get_readiness(db: Session = Depends(get_db)):
    attempts = db.scalars(
        select(McatExamAttempt).order_by(McatExamAttempt.created_at.desc(), McatExamAttempt.id.desc())
    ).all()
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "mcat")).all()
    readiness = compute_mcat_readiness(attempts, cards)
    foundations = compute_lore_foundations(db, readiness["sections"])
    return {
        **readiness,
        **foundations,
        "attempts": [serialize_mcat_attempt(a) for a in attempts[:15]],
    }


@router.post("/exam/start")
def start_exam_session(payload: McatStartRequest, db: Session = Depends(get_db)):
    mode = payload.mode if payload.mode in {"full_mix", "section_drill", "cars_sprint"} else "full_mix"
    sec_filter = payload.section_filter.strip().lower()
    if sec_filter and sec_filter not in _SECTION_IDS:
        raise HTTPException(status_code=400, detail=f"Unknown MCAT section '{sec_filter}'")

    if mode == "cars_sprint":
        sec_filter = "cars"
        target_q = 8
    elif mode == "section_drill":
        if not sec_filter:
            sec_filter = "cpbs"
        target_q = 8
    else:
        sec_filter = ""
        target_q = 12

    attempt = McatExamAttempt(
        mode=mode,
        section_filter=sec_filter,
        status="active",
        target_questions=target_q,
        questions_answered=0,
        correct_count=0,
        scaled_total=500,
        section_scores_json=json.dumps({s["id"]: 125 for s in MCAT_SECTIONS}),
        history_json="[]",
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    next_q = select_next_mcat_question([], section_filter=attempt.section_filter)
    return serialize_mcat_attempt(attempt, next_question=next_q)


@router.post("/exam/{attempt_id}/answer")
def answer_exam_question(attempt_id: int, payload: McatAnswerRequest, db: Session = Depends(get_db)):
    att = db.get(McatExamAttempt, attempt_id)
    if not att:
        raise HTTPException(status_code=404, detail="MCAT exam session not found")
    if att.status != "active":
        raise HTTPException(status_code=400, detail="MCAT exam session is already completed")

    q = _QUESTION_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    if not (0 <= payload.selected_index <= 3):
        raise HTTPException(status_code=400, detail="selected_index must be 0..3")

    history = json.loads(att.history_json or "[]")
    if any(h.get("question_id") == q["id"] for h in history):
        raise HTTPException(status_code=400, detail="Question already answered in this exam session")

    is_correct = payload.selected_index == q["correct_index"]
    history.append(
        {
            "question_id": q["id"],
            "section_id": q["section_id"],
            "topic": q["topic"],
            "difficulty": q["difficulty"],
            "stem": q["stem"],
            "options": q["options"],
            "selected_index": payload.selected_index,
            "correct_index": q["correct_index"],
            "is_correct": is_correct,
            "trap_note": q["trap_note"],
            "explanation": q["explanation"],
            "linked_factory": q["linked_factory"],
            "linked_tab": q.get("linked_tab", ""),
            "linked_chapter": q.get("linked_chapter", ""),
        }
    )

    sec_scores, scaled_total = compute_section_scores_from_history(history)
    att.questions_answered = len(history)
    att.correct_count = sum(1 for h in history if h.get("is_correct"))
    att.scaled_total = scaled_total
    att.section_scores_json = json.dumps(sec_scores)
    att.history_json = json.dumps(history)

    next_q: dict[str, Any] | None = None
    if att.questions_answered >= att.target_questions:
        att.status = "completed"
        att.completed_at = datetime.now(timezone.utc)
    else:
        next_q = select_next_mcat_question(history, section_filter=att.section_filter)
        if next_q is None:
            att.status = "completed"
            att.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(att)
    return {
        "attempt": serialize_mcat_attempt(att, next_question=next_q),
        "review": {
            "question_id": q["id"],
            "is_correct": is_correct,
            "correct_index": q["correct_index"],
            "selected_index": payload.selected_index,
            "trap_note": q["trap_note"],
            "explanation": q["explanation"],
            "linked_factory": q["linked_factory"],
            "linked_tab": q.get("linked_tab", ""),
            "linked_chapter": q.get("linked_chapter", ""),
        },
    }


@router.post("/labs/biochem-buffer")
def run_biochem_buffer_lab(payload: BiochemBufferRequest):
    return analyze_biochem_buffer(
        pka=payload.pka,
        acid_m=payload.acid_m,
        base_m=payload.base_m,
        ph_target=payload.ph_target,
        peptide_seq=payload.peptide_seq,
    )


@router.post("/labs/kinetics-physio")
def run_kinetics_physio_lab(payload: KineticsPhysioRequest):
    return analyze_kinetics_physio(
        vmax=payload.vmax,
        km=payload.km,
        substrate_mm=payload.substrate_mm,
        inhibitor_type=payload.inhibitor_type,
        ki_ratio=payload.ki_ratio,
        delta_p_mmhg=payload.delta_p_mmhg,
        radius_factor=payload.radius_factor,
        length_factor=payload.length_factor,
        viscosity_factor=payload.viscosity_factor,
        q_allele_freq=payload.q_allele_freq,
    )


@router.post("/cars/check")
def check_cars_answers(payload: CarsCheckRequest):
    try:
        return evaluate_cars_passage(payload.passage_id, payload.answers)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/labs/mental-math/check")
def check_mcat_mental_math(payload: MentalMathCheckRequest):
    try:
        return check_mental_math_answer(drill_id=payload.drill_id, selected_index=payload.selected_index)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/mmi/evaluate")
def evaluate_mcat_mmi_station(payload: MmiEvalRequest, db: Session = Depends(get_db)):
    return evaluate_mmi_response(
        case_id=payload.case_id,
        response_text=payload.response_text,
        use_ai=payload.use_ai,
        db=db,
    )


@router.post("/passage/generate")
def generate_mcat_passage(payload: PassageGenerateRequest, db: Session = Depends(get_db)):
    return generate_mcat_passage_drill(
        section_id=payload.section_id,
        topic_hint=payload.topic_hint,
        use_ai=payload.use_ai,
        db=db,
    )


@router.get("/playbook", response_class=HTMLResponse)
def get_playbook():
    return HTMLResponse(build_mcat_playbook_html())
