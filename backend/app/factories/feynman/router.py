"""FastAPI router for Feynman Teach-Back Studio (Wield)."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.factories.feynman.data import AUDIENCE_PERSONAS, CONCEPT_PROMPTS
from app.factories.feynman.playbook import build_feynman_playbook_html
from app.factories.feynman.service import (
    audit_teachback,
    delete_session,
    list_sessions,
    mint_feynman_srs_cards,
    send_feynman_to_codex,
    send_feynman_to_inkwell,
)

router = APIRouter(prefix="/api/factories/feynman", tags=["feynman"])


class FeynmanAuditRequest(BaseModel):
    concept_title: str = Field(min_length=2, max_length=180)
    explanation: str = Field(min_length=1, max_length=8500)
    audience_persona: str = "curious_kid"
    source_factory_id: str = ""
    session_id: Optional[int] = None


class FeynmanMintSrsRequest(BaseModel):
    factory_id: str = ""


class FeynmanSendCodexRequest(BaseModel):
    factory_id: str = ""
    chapter_id: str = ""


@router.get("/meta")
def get_feynman_meta():
    return {"personas": AUDIENCE_PERSONAS, "concept_prompts": CONCEPT_PROMPTS}


@router.get("/sessions")
def get_feynman_sessions(db: Session = Depends(get_db)):
    return {"sessions": list_sessions(db)}


@router.post("/audit")
def post_feynman_audit(payload: FeynmanAuditRequest, db: Session = Depends(get_db)):
    try:
        return audit_teachback(
            db,
            concept_title=payload.concept_title,
            explanation=payload.explanation,
            audience_persona=payload.audience_persona,
            source_factory_id=payload.source_factory_id,
            session_id=payload.session_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.delete("/sessions/{session_id}")
def remove_feynman_session(session_id: int, db: Session = Depends(get_db)):
    try:
        delete_session(db, session_id)
        return {"ok": True, "deleted_id": session_id}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/sessions/{session_id}/mint-srs")
def post_feynman_mint_srs(
    session_id: int,
    payload: FeynmanMintSrsRequest | None = None,
    db: Session = Depends(get_db),
):
    try:
        return mint_feynman_srs_cards(
            db,
            session_id=session_id,
            factory_id=(payload.factory_id if payload else ""),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/sessions/{session_id}/send-codex")
def post_feynman_send_codex(
    session_id: int,
    payload: FeynmanSendCodexRequest | None = None,
    db: Session = Depends(get_db),
):
    try:
        return send_feynman_to_codex(
            db,
            session_id=session_id,
            factory_id=(payload.factory_id if payload else ""),
            chapter_id=(payload.chapter_id if payload else ""),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/sessions/{session_id}/send-inkwell")
def post_feynman_send_inkwell(session_id: int, db: Session = Depends(get_db)):
    try:
        return send_feynman_to_inkwell(db, session_id=session_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/playbook", response_class=HTMLResponse)
def get_feynman_playbook():
    return HTMLResponse(content=build_feynman_playbook_html())
