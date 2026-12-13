"""FastAPI router and seeding/snapshot helpers for the Cybersecurity factory."""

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
from app.factories.cyber.data import (
    CYBER_GUIDED_LABS,
    CYBER_OWASP_CHALLENGES,
    CYBER_QUIZ_QUESTIONS,
    CYBER_SOC_SCENARIOS,
    CYBER_SRS_CARDS,
    get_full_cyber_curriculum,
)
from app.factories.cyber.security import analyze_password_and_hash, evaluate_tls_config, inspect_jwt_scenario

router = APIRouter(prefix="/api/factories/cyber", tags=["cyber"])


class JwtInspectRequest(BaseModel):
    scenario: str = "valid"
    custom_secret: str = "cogworks-demo-signing-secret"


class HashAnalyzeRequest(BaseModel):
    password: str
    salt: str = "cogworks-salt-01"


class TlsEvaluateRequest(BaseModel):
    expired_cert: bool = False
    self_signed: bool = False
    legacy_tls10: bool = False
    missing_hsts: bool = False


class OwaspCheckRequest(BaseModel):
    patch_index: int


class SocCheckRequest(BaseModel):
    tactic: str
    containment_index: int


class CyberQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_cyber_data(db: Session, force: bool = False) -> None:
    """Seed the 24 Cybersecurity SM-2 cards idempotently."""
    existing_ids = {
        row_id
        for row_id in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "cyber")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "cyber"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "cyber"))
        db.execute(delete(LabProgress).where(LabProgress.factory_id == "cyber"))
        db.execute(delete(DrillAttempt).where(DrillAttempt.factory_id == "cyber"))
        db.commit()
        existing_ids.clear()

    added = False
    for item in CYBER_SRS_CARDS:
        if item["id"] not in existing_ids:
            db.add(
                SrsCard(
                    id=item["id"],
                    factory_id="cyber",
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


def reset_cyber_progress(db: Session) -> None:
    seed_cyber_data(db, force=True)


def get_cyber_summary_metrics(db: Session) -> dict[str, Any]:
    srs = get_due_summary(db, factory_id="cyber")
    total_steps = sum(len(l["steps"]) for l in CYBER_GUIDED_LABS)
    done_steps = len(
        db.scalars(
            select(LabProgress.step_id)
            .where(LabProgress.factory_id == "cyber")
            .where(LabProgress.completed.is_(True))
        ).all()
    )
    drills_completed = len(
        db.scalars(select(DrillAttempt.id).where(DrillAttempt.factory_id == "cyber")).all()
    )
    return {
        "units": 6,
        "due_cards": srs["due_now"],
        "total_cards": srs["total_cards"],
        "mastered_cards": srs["mastered_count"],
        "mastery_pct": srs["mastery_pct"],
        "lab_steps_done": done_steps,
        "lab_steps_total": total_steps,
        "drills_completed": drills_completed,
    }


def export_cyber_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "cyber").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "cyber").order_by(LabProgress.step_id)).all()
    drills = db.scalars(select(DrillAttempt).where(DrillAttempt.factory_id == "cyber").order_by(DrillAttempt.id)).all()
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
        "lab_progress": [{"step_id": lp.step_id, "lab_id": lp.lab_id, "completed": lp.completed} for lp in labs],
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


def import_cyber_snapshot(db: Session, payload: dict[str, Any]) -> None:
    from datetime import datetime

    seed_cyber_data(db, force=True)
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
    for lp in payload.get("lab_progress", []):
        if lp.get("step_id"):
            db.merge(
                LabProgress(
                    step_id=str(lp["step_id"]),
                    factory_id="cyber",
                    lab_id=str(lp.get("lab_id", "")),
                    completed=bool(lp.get("completed", True)),
                )
            )
    for d in payload.get("drill_attempts", []):
        db.add(
            DrillAttempt(
                factory_id="cyber",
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
    return get_full_cyber_curriculum()


@router.post("/jwt/inspect")
def inspect_jwt(payload: JwtInspectRequest):
    return inspect_jwt_scenario(payload.scenario, payload.custom_secret)


@router.post("/hash/analyze")
def analyze_hash(payload: HashAnalyzeRequest):
    return analyze_password_and_hash(payload.password, payload.salt)


@router.post("/tls/evaluate")
def evaluate_tls(payload: TlsEvaluateRequest):
    return evaluate_tls_config(
        expired_cert=payload.expired_cert,
        self_signed=payload.self_signed,
        legacy_tls10=payload.legacy_tls10,
        missing_hsts=payload.missing_hsts,
    )


@router.post("/owasp/{challenge_id}/check")
def check_owasp_patch(challenge_id: str, payload: OwaspCheckRequest, db: Session = Depends(get_db)):
    ch = next((x for x in CYBER_OWASP_CHALLENGES if x["id"] == challenge_id), None)
    if not ch:
        raise HTTPException(status_code=404, detail=f"Unknown OWASP challenge '{challenge_id}'")
    if payload.patch_index < 0 or payload.patch_index >= len(ch["patches"]):
        raise HTTPException(status_code=400, detail="patch_index out of range")
    correct = payload.patch_index == ch["correct_index"]
    result = {
        "correct": correct,
        "correct_index": ch["correct_index"],
        "explanation": ch["explanation"],
    }
    db.add(
        DrillAttempt(
            factory_id="cyber",
            drill_type="owasp",
            topic=ch["title"],
            prompt=ch["cwe"],
            user_answer=f"Patch #{payload.patch_index + 1}",
            score=100.0 if correct else 0.0,
            feedback_json=json.dumps(result),
        )
    )
    db.commit()
    return result


@router.post("/soc/{scenario_id}/check")
def check_soc_triage(scenario_id: str, payload: SocCheckRequest, db: Session = Depends(get_db)):
    sc = next((x for x in CYBER_SOC_SCENARIOS if x["id"] == scenario_id), None)
    if not sc:
        raise HTTPException(status_code=404, detail=f"Unknown SOC scenario '{scenario_id}'")
    tactic_ok = payload.tactic == sc["correct_tactic"]
    contain_ok = payload.containment_index == sc["correct_containment"]
    correct = tactic_ok and contain_ok
    result = {
        "correct": correct,
        "tactic_ok": tactic_ok,
        "contain_ok": contain_ok,
        "correct_tactic": sc["correct_tactic"],
        "correct_containment": sc["correct_containment"],
        "debrief": sc["debrief"],
    }
    db.add(
        DrillAttempt(
            factory_id="cyber",
            drill_type="soc",
            topic=sc["title"],
            prompt=sc["severity"],
            user_answer=f"{payload.tactic} | Containment #{payload.containment_index + 1}",
            score=100.0 if correct else (50.0 if tactic_ok or contain_ok else 0.0),
            feedback_json=json.dumps(result),
        )
    )
    db.commit()
    return result


@router.post("/quiz/submit")
def submit_cyber_quiz(payload: CyberQuizRequest, db: Session = Depends(get_db)):
    q = next((x for x in CYBER_QUIZ_QUESTIONS if x["id"] == payload.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown question '{payload.question_id}'")
    if payload.selected_index < 0 or payload.selected_index >= len(q["options"]):
        raise HTTPException(status_code=400, detail="selected_index out of range")
    correct = payload.selected_index == q["correct_index"]
    feedback = {"correct": correct, "correct_index": q["correct_index"], "explanation": q["explanation"]}
    db.add(
        DrillAttempt(
            factory_id="cyber",
            drill_type="quiz",
            topic=q["unit_id"],
            prompt=q["question"],
            user_answer=q["options"][payload.selected_index],
            score=100.0 if correct else 0.0,
            feedback_json=json.dumps(feedback),
        )
    )
    db.commit()
    return feedback
