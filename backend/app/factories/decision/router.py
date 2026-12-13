"""FastAPI router for Decision & Argument Forge (Wield)."""

from __future__ import annotations

from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.factories.decision.engine import analyze_expected_value
from app.factories.decision.playbook import build_decision_playbook_html
from app.factories.decision.service import delete_case, forge_decision_case, list_cases

router = APIRouter(prefix="/api/factories/decision", tags=["decision"])


class ForgeCaseRequest(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    case_type: str = "decision"
    context_text: str = Field(min_length=5, max_length=8000)
    proposed_action: str = ""


class EvAnalyzeRequest(BaseModel):
    prior_pct: float = 55.0
    evidence_lr: float = 1.6
    scenarios: Optional[list[dict[str, Any]]] = None
    regret_weight: float = 0.35
    reversible: bool = True


@router.get("/cases")
def get_cases_endpoint(db: Session = Depends(get_db)):
    return {"cases": list_cases(db)}


@router.post("/cases/forge")
def forge_case_endpoint(payload: ForgeCaseRequest, db: Session = Depends(get_db)):
    try:
        return forge_decision_case(
            db,
            title=payload.title,
            case_type=payload.case_type,
            context_text=payload.context_text,
            proposed_action=payload.proposed_action,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.delete("/cases/{case_id}")
def delete_case_endpoint(case_id: int, db: Session = Depends(get_db)):
    try:
        delete_case(db, case_id)
        return {"ok": True, "deleted_id": case_id}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/analyze/ev")
def analyze_ev_endpoint(payload: EvAnalyzeRequest):
    return analyze_expected_value(
        prior_pct=payload.prior_pct,
        evidence_lr=payload.evidence_lr,
        scenarios=payload.scenarios,
        regret_weight=payload.regret_weight,
        reversible=payload.reversible,
    )


@router.get("/playbook", response_class=HTMLResponse)
def get_decision_playbook():
    return HTMLResponse(content=build_decision_playbook_html())
