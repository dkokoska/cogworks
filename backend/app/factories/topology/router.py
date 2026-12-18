"""FastAPI router and seeding/snapshot lifecycle hooks for Topology, Differential Geometry & Knot Theory (topology)."""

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
from app.factories.topology.data import (
    TOPOLOGY_QUIZ_QUESTIONS,
    TOPOLOGY_SRS_CARDS,
    get_full_topology_curriculum,
)
from app.factories.topology.engine import (
    evaluate_euler_surface,
    evaluate_holonomy_transport,
    evaluate_knot_invariants,
    evaluate_persistent_homology,
)
from app.factories.topology.playbook import render_topology_playbook_html

router = APIRouter(prefix="/api/factories/topology", tags=["topology"])

_Q_BY_ID = {q["id"]: q for q in TOPOLOGY_QUIZ_QUESTIONS}


class EulerRequest(BaseModel):
    surface: str = "sphere"
    subdivisions: int = 2
    bump_amp: float = 0.0


class HolonomyRequest(BaseModel):
    geometry: str = "spherical"
    loop_scale: float = 0.5


class KnotRequest(BaseModel):
    knot_id: str = "trefoil_right"
    r1_twists: int = 0
    mirrored: bool = False


class TdaRequest(BaseModel):
    dataset: str = "noisy_circle"
    epsilon: float = 0.65
    noise: float = 0.08
    seed: int = 19


class TopologyQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_topology_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Topology & Geometry SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "topology")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "topology"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "topology"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in TOPOLOGY_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="topology",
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


def reset_topology_progress(db: Session) -> dict[str, Any]:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "topology"))
    db.commit()
    seed_topology_data(db, force=True)
    return {"reset": True, "factory_id": "topology", "cards": len(TOPOLOGY_SRS_CARDS)}


def get_topology_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "topology")
    completed_steps = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "topology", LabProgress.completed.is_(True))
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


def export_topology_snapshot(db: Session) -> dict[str, Any]:
    lp = db.scalars(select(LabProgress).where(LabProgress.factory_id == "topology")).all()
    return {
        "lab_progress": [
            {"lab_id": item.lab_id, "step_id": item.step_id, "completed": item.completed}
            for item in lp
        ],
    }


def import_topology_snapshot(db: Session, payload: dict[str, Any]) -> None:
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
                    LabProgress.factory_id == "topology",
                    LabProgress.lab_id == str(lab_id),
                    LabProgress.step_id == str(step_id),
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="topology",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_topology_curriculum_endpoint():
    return get_full_topology_curriculum()


@router.get("/metrics")
def get_topology_metrics_endpoint(db: Session = Depends(get_db)):
    return get_topology_summary_metrics(db)


@router.post("/labs/euler")
def run_euler_lab(payload: EulerRequest):
    return evaluate_euler_surface(
        surface=payload.surface,
        subdivisions=payload.subdivisions,
        bump_amp=payload.bump_amp,
    )


@router.post("/labs/holonomy")
def run_holonomy_lab(payload: HolonomyRequest):
    return evaluate_holonomy_transport(
        geometry=payload.geometry,
        loop_scale=payload.loop_scale,
    )


@router.post("/labs/knots")
def run_knots_lab(payload: KnotRequest):
    return evaluate_knot_invariants(
        knot_id=payload.knot_id,
        r1_twists=payload.r1_twists,
        mirrored=payload.mirrored,
    )


@router.post("/labs/tda")
def run_tda_lab(payload: TdaRequest):
    return evaluate_persistent_homology(
        dataset=payload.dataset,
        epsilon=payload.epsilon,
        noise=payload.noise,
        seed=payload.seed,
    )


@router.post("/quiz/check")
def check_topology_quiz(payload: TopologyQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown topology question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_topology_playbook():
    return render_topology_playbook_html()
