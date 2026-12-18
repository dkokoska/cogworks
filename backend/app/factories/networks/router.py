"""FastAPI router and seeding/snapshot lifecycle hooks for Network Science, Percolation & Synchronization (networks)."""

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
from app.factories.networks.data import (
    NETWORKS_QUIZ_QUESTIONS,
    NETWORKS_SRS_CARDS,
    get_full_networks_curriculum,
)
from app.factories.networks.engine import (
    evaluate_ising_pagerank,
    evaluate_kuramoto_sync,
    evaluate_network_topology,
    evaluate_percolation_epidemic,
)
from app.factories.networks.playbook import render_networks_playbook_html

router = APIRouter(prefix="/api/factories/networks", tags=["networks"])

_Q_BY_ID = {q["id"]: q for q in NETWORKS_QUIZ_QUESTIONS}


class TopologyRequest(BaseModel):
    model: str = "watts_strogatz"
    n_nodes: int = 28
    rewire_p: float = 0.12
    attack_mode: str = "none"
    remove_count: int = 0
    seed: int = 7


class PercolationRequest(BaseModel):
    mode: str = "percolation"
    p_open: float = 0.60
    grid_size: int = 18
    vaccination_mode: str = "none"
    vac_pct: int = 20
    seed: int = 11


class KuramotoRequest(BaseModel):
    coupling_k: float = 3.2
    freq_spread: float = 0.85
    n_osc: int = 32
    steps: int = 120
    seed: int = 5


class IsingPageRankRequest(BaseModel):
    mode: str = "ising"
    temperature: float = 2.27
    ext_field: float = 0.0
    damping: float = 0.85
    hub_boost: bool = False
    seed: int = 9


class NetworksQuizRequest(BaseModel):
    question_id: str
    selected_index: int


def seed_networks_data(db: Session, force: bool = False) -> None:
    """Seed the 36 Network Science SM-2 cards idempotently."""
    existing_ids = {
        rid for rid in db.scalars(select(SrsCard.id).where(SrsCard.factory_id == "networks")).all()
    }
    if force:
        db.execute(delete(SrsReview).where(SrsReview.factory_id == "networks"))
        db.execute(delete(SrsCard).where(SrsCard.factory_id == "networks"))
        db.commit()
        existing_ids.clear()

    now = datetime.now(timezone.utc)
    to_add: list[SrsCard] = []
    for item in NETWORKS_SRS_CARDS:
        if item["id"] in existing_ids:
            continue
        to_add.append(
            SrsCard(
                id=item["id"],
                factory_id="networks",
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


def reset_networks_progress(db: Session) -> None:
    db.execute(delete(LabProgress).where(LabProgress.factory_id == "networks"))
    db.commit()
    seed_networks_data(db, force=True)


def get_networks_summary_metrics(db: Session) -> dict[str, Any]:
    due = get_due_summary(db, "networks")
    steps_done = db.scalars(
        select(LabProgress.step_id).where(LabProgress.factory_id == "networks", LabProgress.completed.is_(True))
    ).all()
    return {
        "units": 6,
        "labs": 6,
        "cards_total": due["total_cards"],
        "cards_due": due["due_now"],
        "cards_mastered": due["mastered_count"],
        "mastery_pct": due["mastery_pct"],
        "lab_steps_done": len(steps_done),
    }


def export_networks_snapshot(db: Session) -> dict[str, Any]:
    cards = db.scalars(select(SrsCard).where(SrsCard.factory_id == "networks").order_by(SrsCard.id)).all()
    labs = db.scalars(select(LabProgress).where(LabProgress.factory_id == "networks")).all()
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


def import_networks_snapshot(db: Session, payload: dict[str, Any]) -> None:
    seed_networks_data(db, force=True)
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
                    LabProgress.factory_id == "networks",
                    LabProgress.lab_id == lab_id,
                    LabProgress.step_id == step_id,
                )
            )
            if existing:
                existing.completed = bool(lp_item.get("completed", True))
            else:
                db.add(
                    LabProgress(
                        factory_id="networks",
                        lab_id=str(lab_id),
                        step_id=str(step_id),
                        completed=bool(lp_item.get("completed", True)),
                    )
                )
    db.commit()


@router.get("/curriculum")
def get_networks_curriculum_endpoint():
    return get_full_networks_curriculum()


@router.get("/metrics")
def get_networks_metrics_endpoint(db: Session = Depends(get_db)):
    return get_networks_summary_metrics(db)


@router.post("/labs/topology")
def run_topology_lab(payload: TopologyRequest):
    return evaluate_network_topology(
        model=payload.model,
        n_nodes=payload.n_nodes,
        rewire_p=payload.rewire_p,
        attack_mode=payload.attack_mode,
        remove_count=payload.remove_count,
        seed=payload.seed,
    )


@router.post("/labs/percolation")
def run_percolation_lab(payload: PercolationRequest):
    return evaluate_percolation_epidemic(
        mode=payload.mode,
        p_open=payload.p_open,
        grid_size=payload.grid_size,
        vaccination_mode=payload.vaccination_mode,
        vac_pct=payload.vac_pct,
        seed=payload.seed,
    )


@router.post("/labs/kuramoto")
def run_kuramoto_lab(payload: KuramotoRequest):
    return evaluate_kuramoto_sync(
        coupling_k=payload.coupling_k,
        freq_spread=payload.freq_spread,
        n_osc=payload.n_osc,
        steps=payload.steps,
        seed=payload.seed,
    )


@router.post("/labs/ising-pagerank")
def run_ising_pagerank_lab(payload: IsingPageRankRequest):
    return evaluate_ising_pagerank(
        mode=payload.mode,
        temperature=payload.temperature,
        ext_field=payload.ext_field,
        damping=payload.damping,
        hub_boost=payload.hub_boost,
        seed=payload.seed,
    )


@router.post("/quiz/check")
def check_networks_quiz(payload: NetworksQuizRequest):
    q = _Q_BY_ID.get(payload.question_id)
    if not q:
        raise HTTPException(status_code=404, detail=f"Unknown networks question '{payload.question_id}'")
    correct = int(payload.selected_index) == int(q["correct_index"])
    return {
        "correct": correct,
        "correct_index": q["correct_index"],
        "explanation": q["explanation"],
        "score": 1.0 if correct else 0.0,
    }


@router.get("/playbook", response_class=HTMLResponse)
def get_networks_playbook():
    return render_networks_playbook_html()
