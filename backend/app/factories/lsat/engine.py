"""Scoring, formal conditional evaluator, negation-test lab & Lore readiness bridges for LSAT."""

from __future__ import annotations

import json
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.models import SrsCard
from app.factories.lsat.data import (
    LSAT_CONDITIONAL_PRESETS,
    LSAT_NEGATION_CASES,
    LSAT_QUESTIONS,
    LSAT_RC_PASSAGES,
    LSAT_SECTIONS,
)
from app.factories.lsat.models import LsatExamAttempt

_COND_BY_ID = {p["id"]: p for p in LSAT_CONDITIONAL_PRESETS}
_NEG_BY_ID = {n["id"]: n for n in LSAT_NEGATION_CASES}
_RC_BY_ID = {p["id"]: p for p in LSAT_RC_PASSAGES}
_LORE_CARD_CACHE: dict[str, int] = {}


def score_lsat_scaled(correct: int, total: int) -> dict[str, Any]:
    """Map raw accuracy onto official 120–180 LSAT scale & approximate percentile."""
    if total <= 0:
        return {"scaled_score": 150, "percentile": 50.0, "band": "Baseline Ready"}
    acc = max(0.0, min(1.0, correct / float(total)))
    scaled = int(round(120 + acc * 60))
    scaled = max(120, min(180, scaled))
    # Piecewise realistic percentile map: 152 ~ 50%, 160 ~ 80%, 165 ~ 90%, 170 ~ 97%, 175+ ~ 99.3%
    if scaled >= 175:
        pct = 99.3
        band = "T14 Top-Decile Range (175+)"
    elif scaled >= 170:
        pct = round(90.0 + (scaled - 165) * 0.7, 1)
        band = "Elite Law School Band (170–174)"
    elif scaled >= 162:
        pct = round(75.0 + (scaled - 158) * 1.8, 1)
        band = "Competitive Top-25 Band (162–169)"
    elif scaled >= 152:
        pct = round(50.0 + (scaled - 152) * 2.5, 1)
        band = "Above National Median (152–161)"
    else:
        pct = round(max(1.0, (scaled - 120) * 1.5), 1)
        band = "Foundational Logic Drill (<152)"
    return {"scaled_score": scaled, "percentile": pct, "band": band}


def compute_section_scores_from_history(history: list[dict[str, Any]]) -> dict[str, int]:
    by_sec: dict[str, list[bool]] = {s["id"]: [] for s in LSAT_SECTIONS}
    for entry in history:
        sec = str(entry.get("section") or "")
        if sec in by_sec:
            by_sec[sec].append(bool(entry.get("is_correct")))
    out: dict[str, int] = {}
    for sec, flags in by_sec.items():
        if not flags:
            out[sec] = 150
        else:
            out[sec] = score_lsat_scaled(sum(1 for f in flags if f), len(flags))["scaled_score"]
    return out


def select_next_lsat_question(answered_ids: list[str], section_filter: str = "") -> dict[str, Any] | None:
    done = set(answered_ids)
    pool = [q for q in LSAT_QUESTIONS if (not section_filter or q["section"] == section_filter)]
    remaining = [q for q in pool if q["id"] not in done]
    if not remaining:
        return None
    q = remaining[0]
    return {
        "id": q["id"],
        "section": q["section"],
        "question_type": q["question_type"],
        "stimulus": q["stimulus"],
        "question": q["question"],
        "options": q["options"],
        "linked_factory": q["linked_factory"],
        "linked_tab": q["linked_tab"],
    }


def serialize_lsat_attempt(attempt: LsatExamAttempt, next_question: dict[str, Any] | None = None) -> dict[str, Any]:
    try:
        section_scores = json.loads(attempt.section_scores_json or "{}")
    except Exception:
        section_scores = {}
    try:
        history = json.loads(attempt.history_json or "[]")
    except Exception:
        history = []
    pct = round((attempt.correct_count / attempt.questions_answered) * 100.0, 1) if attempt.questions_answered else 0.0
    band_info = score_lsat_scaled(attempt.correct_count, attempt.questions_answered)
    return {
        "id": attempt.id,
        "mode": attempt.mode,
        "section_filter": attempt.section_filter,
        "status": attempt.status,
        "target_questions": attempt.target_questions,
        "questions_answered": attempt.questions_answered,
        "correct_count": attempt.correct_count,
        "accuracy_pct": pct,
        "scaled_score": attempt.scaled_score,
        "percentile": band_info["percentile"],
        "band": band_info["band"],
        "section_scores": section_scores,
        "history": history,
        "next_question": next_question,
        "created_at": attempt.created_at.isoformat() if attempt.created_at else None,
        "completed_at": attempt.completed_at.isoformat() if attempt.completed_at else None,
    }


def compute_lsat_readiness(attempts: list[LsatExamAttempt], srs_cards: list[SrsCard]) -> dict[str, Any]:
    completed = [a for a in attempts if a.questions_answered > 0]
    latest = completed[0] if completed else None
    overall_scaled = latest.scaled_score if latest else 150
    sec_stats: dict[str, dict[str, Any]] = {}
    for s in LSAT_SECTIONS:
        sid = s["id"]
        correct = 0
        total = 0
        for a in attempts:
            try:
                hist = json.loads(a.history_json or "[]")
            except Exception:
                hist = []
            for h in hist:
                if h.get("section") == sid:
                    total += 1
                    if h.get("is_correct"):
                        correct += 1
        acc = round((correct / total) * 100.0, 1) if total else 0.0
        sc = score_lsat_scaled(correct, total)["scaled_score"] if total else 150
        sec_stats[sid] = {
            "id": sid,
            "code": s["code"],
            "title": s["title"],
            "answered": total,
            "correct": correct,
            "accuracy_pct": acc,
            "scaled_score": sc,
            "linked_factories": s["linked_factories"],
        }

    mastered = sum(1 for c in srs_cards if c.repetitions >= 1)
    band_info = score_lsat_scaled(latest.correct_count, latest.questions_answered) if latest else score_lsat_scaled(0, 0)
    return {
        "overall_scaled": overall_scaled,
        "percentile": band_info["percentile"],
        "band": band_info["band"],
        "attempts_count": len(attempts),
        "srs_total": len(srs_cards),
        "srs_mastered": mastered,
        "sections": sec_stats,
    }


def compute_lsat_lore_foundations(db: Session, sec_stats: dict[str, dict[str, Any]]) -> dict[str, Any]:
    bridge_ids = ["logic", "rhetoric", "lawhist", "philosophy", "cogpsych", "lingart"]
    foundations: list[dict[str, Any]] = []
    for fid in bridge_ids:
        if fid not in _LORE_CARD_CACHE:
            _LORE_CARD_CACHE[fid] = db.scalar(select(func.count(SrsCard.id)).where(SrsCard.factory_id == fid)) or 0
        total_cards = _LORE_CARD_CACHE[fid]
        mastered_cards = (
            db.scalar(select(func.count(SrsCard.id)).where(SrsCard.factory_id == fid, SrsCard.repetitions >= 1)) or 0
        )
        foundations.append(
            {
                "factory_id": fid,
                "total_cards": total_cards,
                "mastered_cards": mastered_cards,
                "readiness_pct": round((mastered_cards / max(1, total_cards)) * 100.0, 1),
            }
        )
    weakest = min(sec_stats.values(), key=lambda x: x["scaled_score"]) if sec_stats else None
    return {"lore_foundations": foundations, "weakest_section": weakest}


def evaluate_conditional_chain(preset_id: str, chosen_deduction: str = "") -> dict[str, Any]:
    p = _COND_BY_ID.get(preset_id, LSAT_CONDITIONAL_PRESETS[0])
    chosen = chosen_deduction or p["valid_deduction"]
    is_valid = chosen == p["valid_deduction"]
    return {
        "preset_id": p["id"],
        "title": p["title"],
        "statements": p["statements"],
        "chain_formula": p["chain_formula"],
        "valid_deduction": p["valid_deduction"],
        "chosen_deduction": chosen,
        "is_valid": is_valid,
        "options": p["options"],
        "explanation": p["explanation"],
        "insight": (
            f"Valid Contrapositive Lock! {p['explanation']}"
            if is_valid
            else f"Trap Alert! Check your contrapositive direction — {p['explanation']}"
        ),
    }


def evaluate_negation_test(case_id: str, selected_index: int = 0) -> dict[str, Any]:
    c = _NEG_BY_ID.get(case_id, LSAT_NEGATION_CASES[0])
    idx = max(0, min(len(c["options"]) - 1, int(selected_index)))
    is_correct = idx == c["correct_index"]
    return {
        "case_id": c["id"],
        "title": c["title"],
        "stimulus": c["stimulus"],
        "options": c["options"],
        "selected_index": idx,
        "correct_index": c["correct_index"],
        "is_correct": is_correct,
        "negated_effect": c["negated_correct"] if is_correct else "Negating this distractor leaves the author's conclusion completely intact—try attacking the core gap!",
        "explanation": c["explanation"],
    }


def grade_rc_passage(passage_id: str, answers: list[int]) -> dict[str, Any]:
    passage = _RC_BY_ID.get(passage_id)
    if not passage:
        raise ValueError(f"Unknown LSAT RC passage '{passage_id}'")
    results: list[dict[str, Any]] = []
    correct_count = 0
    for idx, q in enumerate(passage["questions"]):
        sel = int(answers[idx]) if idx < len(answers) else -1
        ok = sel == q["correct_index"]
        if ok:
            correct_count += 1
        results.append(
            {
                "question_id": q["id"],
                "selected_index": sel,
                "correct_index": q["correct_index"],
                "is_correct": ok,
                "explanation": q["explanation"],
            }
        )
    return {
        "passage_id": passage["id"],
        "correct_count": correct_count,
        "total": len(passage["questions"]),
        "results": results,
    }
