"""Exam scoring, readiness aggregation, rapid chalk-talk grading & oral committee evaluator for chemqual."""

from __future__ import annotations

import json
from typing import Any, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.srs import get_due_summary
from app.factories.chemqual.data import (
    CHEMQUAL_CHALK_TALKS,
    CHEMQUAL_DIVISIONS,
    CHEMQUAL_ORAL_CASES,
    CHEMQUAL_QUESTIONS,
)
from app.factories.chemqual.models import ChemQualExamAttempt

_Q_BY_ID = {q["id"]: q for q in CHEMQUAL_QUESTIONS}
_ORAL_BY_ID = {c["id"]: c for c in CHEMQUAL_ORAL_CASES}
_CHALK_BY_ID = {c["id"]: c for c in CHEMQUAL_CHALK_TALKS}


def score_chemqual_band(correct_count: int, total_answered: int) -> dict[str, Any]:
    if total_answered <= 0:
        return {"score_pct": 0.0, "band": "Not Started"}
    pct = round((correct_count / total_answered) * 100.0, 1)
    if pct >= 85.0:
        band = "High Pass (Honors Qual)"
    elif pct >= 70.0:
        band = "PhD Pass"
    elif pct >= 55.0:
        band = "Conditional Pass"
    else:
        band = "Retake Required"
    return {"score_pct": pct, "band": band}


def select_next_chemqual_question(
    answered_ids: list[str],
    division_filter: str = "",
) -> dict[str, Any] | None:
    answered = set(answered_ids)
    pool = [
        q
        for q in CHEMQUAL_QUESTIONS
        if q["id"] not in answered and (not division_filter or q["division"] == division_filter)
    ]
    if not pool:
        pool = [q for q in CHEMQUAL_QUESTIONS if q["id"] not in answered]
    if not pool:
        return None
    q = pool[0]
    return {k: v for k, v in q.items() if k != "correct_index"}


def compute_division_scores(history: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    counts: dict[str, list[int]] = {d["id"]: [0, 0] for d in CHEMQUAL_DIVISIONS}
    for h in history:
        div = h.get("division", "")
        if div in counts:
            counts[div][1] += 1
            if h.get("is_correct"):
                counts[div][0] += 1
    out: dict[str, dict[str, Any]] = {}
    for div, (corr, tot) in counts.items():
        pct = round((corr / tot) * 100.0, 1) if tot > 0 else 0.0
        out[div] = {"correct": corr, "total": tot, "pct": pct}
    return out


def serialize_chemqual_attempt(
    attempt: ChemQualExamAttempt,
    next_question: dict[str, Any] | None = None,
) -> dict[str, Any]:
    try:
        div_scores = json.loads(attempt.division_scores_json or "{}")
    except Exception:
        div_scores = {}
    try:
        history = json.loads(attempt.history_json or "[]")
    except Exception:
        history = []
    return {
        "id": attempt.id,
        "track": attempt.track,
        "division_filter": attempt.division_filter,
        "status": attempt.status,
        "target_questions": attempt.target_questions,
        "questions_answered": attempt.questions_answered,
        "correct_count": attempt.correct_count,
        "score_pct": attempt.score_pct,
        "band": attempt.band,
        "division_scores": div_scores,
        "history": history,
        "next_question": next_question,
        "created_at": attempt.created_at.isoformat() if attempt.created_at else None,
        "completed_at": attempt.completed_at.isoformat() if attempt.completed_at else None,
    }


def compute_chemqual_readiness(db: Session) -> dict[str, Any]:
    attempts = db.scalars(
        select(ChemQualExamAttempt).order_by(ChemQualExamAttempt.created_at.desc(), ChemQualExamAttempt.id.desc())
    ).all()
    latest = attempts[0] if attempts else None

    lore_summaries: dict[str, Any] = {}
    for div in CHEMQUAL_DIVISIONS:
        fid = div["linked_factory"]
        due = get_due_summary(db, fid)
        lore_summaries[div["id"]] = {
            "factory_id": fid,
            "division_title": div["title"],
            "default_tab": div["default_tab"],
            "mastery_pct": due["mastery_pct"],
            "due_now": due["due_now"],
            "cards_total": due["total_cards"],
        }

    qual_due = get_due_summary(db, "chemqual")
    return {
        "latest_score_pct": latest.score_pct if latest else 0.0,
        "latest_band": latest.band if latest else "Not Started",
        "attempts_count": len(attempts),
        "srs_due": qual_due["due_now"],
        "srs_total": qual_due["total_cards"],
        "srs_mastery_pct": qual_due["mastery_pct"],
        "divisions": lore_summaries,
        "attempts": [serialize_chemqual_attempt(a) for a in attempts[:12]],
    }


def check_chalk_talk(drill_id: str, selected_index: int) -> dict[str, Any]:
    drill = _CHALK_BY_ID.get(drill_id)
    if not drill:
        raise ValueError(f"Unknown chalk-talk drill '{drill_id}'")
    is_correct = int(selected_index) == int(drill["correct_index"])
    return {
        "drill_id": drill["id"],
        "is_correct": is_correct,
        "correct_index": drill["correct_index"],
        "chalkboard_steps": drill["chalkboard_steps"],
        "linked_factory": drill["linked_factory"],
        "linked_tab": drill["linked_tab"],
    }


def evaluate_oral_defense(
    case_id: str,
    response_text: str,
    use_ai: bool = False,
    db: Optional[Session] = None,
) -> dict[str, Any]:
    """Evaluate a 2nd-year Oral Committee defense deterministically, with optional AI committee pushback."""
    case = _ORAL_BY_ID.get(case_id) or CHEMQUAL_ORAL_CASES[0]
    text = (response_text or "").strip()
    low = text.lower()
    words = len(text.split())

    covered: list[str] = []
    missed: list[str] = []
    for pillar in case["required_pillars"]:
        if any(kw in low for kw in pillar["keywords"]):
            covered.append(pillar["name"])
        else:
            missed.append(pillar["name"])

    quant_cues = any(
        k in low
        for k in ("kcal", "kj", "cm^-1", "mv", "um", "ppm", "0.", "10", "59", "hsqc", "hmbc", "marcus", "hammett")
    )
    control_cues = any(
        k in low for k in ("control", "verify", "test", "measure", "check", "icp", "plot", "variable", "blank")
    )

    score = 16
    score += min(24, int(words * 0.22))
    score += len(covered) * 12
    if quant_cues:
        score += 6
    if control_cues:
        score += 6
    if words < 15:
        score = min(score, 38)
    score = max(0, min(100, score))

    if score >= 78:
        band = "Committee Pass"
    elif score >= 58:
        band = "Conditional Defense"
    else:
        band = "Needs Deeper Rigor"

    feedback = (
        f"Your oral response addressed {len(covered)}/{len(case['required_pillars'])} committee pillars"
        + (f". Missing or thin on: {', '.join(missed)}." if missed else " cleanly with concrete experimental controls.")
    )
    followup = case["adversarial_followups"][0] if missed else case["adversarial_followups"][-1]
    ai_note = ""

    if use_ai and text:
        try:
            from app.core.ai import call_llm

            prompt = (
                "You are a sharp tenured Chemistry PhD Qualifying Exam Committee chair.\n"
                f"Scenario: {case['committee_prompt']}\n"
                f"Candidate Oral Defense ({words} words): {text[:1800]}\n"
                "Give 2 concise sentences: (1) one sharp scientific strength or gap in controls/thermodynamics, "
                "(2) one direct follow-up chalkboard question to test depth."
            )
            res = call_llm(
                prompt,
                db=db,
                system_prompt="Be concise, demanding, collegial, and focused strictly on chemistry mechanisms and analytical rigor.",
            )
            if isinstance(res, dict) and res.get("text"):
                ai_note = str(res["text"]).strip()
            elif isinstance(res, str) and res.strip():
                ai_note = res.strip()
        except Exception:
            ai_note = ""

    return {
        "case_id": case["id"],
        "score_100": score,
        "band": band,
        "word_count": words,
        "pillars_covered": covered,
        "pillars_missed": missed,
        "committee_feedback": feedback,
        "professor_followup": followup,
        "ai_committee_note": ai_note,
        "rubric_criteria": case["rubric_criteria"],
        "model_defense": case["model_defense"],
        "linked_factory": case["linked_factory"],
        "linked_tab": case["linked_tab"],
    }
