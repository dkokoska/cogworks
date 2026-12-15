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
from app.factories.decision.service import (
    create_pipeline,
    delete_case,
    delete_pipeline,
    forge_decision_case,
    list_cases,
    list_pipelines,
    send_pipeline_to_inkwell,
    send_pipeline_to_scoop,
    synthesize_pipeline_lens,
    update_pipeline,
)

router = APIRouter(prefix="/api/factories/decision", tags=["decision"])


class ForgeCaseRequest(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    case_type: str = "decision"
    context_text: str = Field(min_length=5, max_length=8000)
    proposed_action: str = ""


class PipelineCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    problem_statement: str = Field(min_length=5, max_length=12000)
    proposed_action: str = ""
    domain: str = "general"


class PipelineUpdateRequest(BaseModel):
    title: Optional[str] = None
    problem_statement: Optional[str] = None
    proposed_action: Optional[str] = None
    domain: Optional[str] = None
    current_step: Optional[int] = None
    status: Optional[str] = None
    lens1_systems: Optional[dict[str, Any]] = None
    lens2_biases: Optional[dict[str, Any]] = None
    lens3_steelman: Optional[dict[str, Any]] = None
    lens4_feynman: Optional[dict[str, Any]] = None


class PipelineSynthesizeRequest(BaseModel):
    lens: str = "all"


class PipelineSendScoopRequest(BaseModel):
    issue_id: Optional[int] = None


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


@router.get("/pipelines")
def get_pipelines_endpoint(db: Session = Depends(get_db)):
    return {"pipelines": list_pipelines(db)}


@router.post("/pipelines")
def create_pipeline_endpoint(payload: PipelineCreateRequest, db: Session = Depends(get_db)):
    try:
        return create_pipeline(
            db,
            title=payload.title,
            problem_statement=payload.problem_statement,
            proposed_action=payload.proposed_action,
            domain=payload.domain,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.patch("/pipelines/{dossier_id}")
def update_pipeline_endpoint(dossier_id: int, payload: PipelineUpdateRequest, db: Session = Depends(get_db)):
    try:
        return update_pipeline(db, dossier_id, payload.model_dump(exclude_unset=True))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/pipelines/{dossier_id}/synthesize")
def synthesize_pipeline_endpoint(
    dossier_id: int,
    payload: PipelineSynthesizeRequest = PipelineSynthesizeRequest(),
    db: Session = Depends(get_db),
):
    try:
        return synthesize_pipeline_lens(db, dossier_id, lens=payload.lens)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/pipelines/{dossier_id}/send-scoop")
def send_pipeline_to_scoop_endpoint(
    dossier_id: int,
    payload: PipelineSendScoopRequest = PipelineSendScoopRequest(),
    db: Session = Depends(get_db),
):
    try:
        return send_pipeline_to_scoop(db, dossier_id, issue_id=payload.issue_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/pipelines/{dossier_id}/send-inkwell")
def send_pipeline_to_inkwell_endpoint(dossier_id: int, db: Session = Depends(get_db)):
    try:
        return send_pipeline_to_inkwell(db, dossier_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.delete("/pipelines/{dossier_id}")
def delete_pipeline_endpoint(dossier_id: int, db: Session = Depends(get_db)):
    try:
        delete_pipeline(db, dossier_id)
        return {"ok": True, "deleted_id": dossier_id}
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
