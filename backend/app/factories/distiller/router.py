"""FastAPI router for Source Distiller Studio (Wield)."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.factories.distiller.playbook import build_distiller_playbook_html
from app.factories.distiller.service import (
    delete_brief,
    distill_source,
    get_brief,
    list_briefs,
    mint_cards_to_srs,
    send_brief_to_codex,
    send_brief_to_decision,
    send_brief_to_deepdive,
)
from app.factories.inkwell.router import MAX_MULTI_TOTAL_BYTES, MAX_MULTI_UPLOAD_FILES, MAX_UPLOAD_BYTES
from app.factories.inkwell.service import extract_essay_from_uploads

router = APIRouter(prefix="/api/factories/distiller", tags=["distiller"])


class DistillRequest(BaseModel):
    title: str = ""
    source_text: str = Field(min_length=1, max_length=16000)
    target_factory_id: str = ""
    source_label: str = ""
    source_type: str = "text"


class MintSrsRequest(BaseModel):
    factory_id: str = ""
    card_indices: Optional[list[int]] = None


class SendCodexRequest(BaseModel):
    factory_id: str = ""
    chapter_id: str = "ch-0"


class SendDeepDiveRequest(BaseModel):
    dossier_id: Optional[int] = None
    dossier_slug: str = "riemann-hypothesis"


@router.post("/extract-upload")
async def extract_distiller_upload(
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
):
    if not files:
        raise HTTPException(status_code=400, detail="Please attach at least one file.")
    if len(files) > MAX_MULTI_UPLOAD_FILES:
        raise HTTPException(status_code=400, detail=f"Maximum {MAX_MULTI_UPLOAD_FILES} files per upload.")
    total = 0
    raw_files: list[tuple[str, bytes]] = []
    for f in files:
        data = await f.read()
        if len(data) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=400, detail=f"File '{f.filename}' exceeds 15 MB limit.")
        total += len(data)
        if total > MAX_MULTI_TOTAL_BYTES:
            raise HTTPException(status_code=400, detail="Total upload exceeds 60 MB limit.")
        raw_files.append((f.filename or "upload.txt", data))
    try:
        return await run_in_threadpool(extract_essay_from_uploads, db, raw_files)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/distill")
def distill_endpoint(payload: DistillRequest, db: Session = Depends(get_db)):
    try:
        return distill_source(
            db,
            title=payload.title,
            source_text=payload.source_text,
            target_factory_id=payload.target_factory_id,
            source_label=payload.source_label,
            source_type=payload.source_type,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/briefs")
def get_briefs_endpoint(db: Session = Depends(get_db)):
    return {"briefs": list_briefs(db)}


@router.get("/briefs/{brief_id}")
def get_brief_endpoint(brief_id: int, db: Session = Depends(get_db)):
    try:
        return get_brief(db, brief_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.delete("/briefs/{brief_id}")
def delete_brief_endpoint(brief_id: int, db: Session = Depends(get_db)):
    try:
        delete_brief(db, brief_id)
        return {"ok": True, "deleted_id": brief_id}
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/briefs/{brief_id}/mint-srs")
def mint_srs_endpoint(brief_id: int, payload: MintSrsRequest, db: Session = Depends(get_db)):
    try:
        return mint_cards_to_srs(db, brief_id, factory_id=payload.factory_id, card_indices=payload.card_indices)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/briefs/{brief_id}/send-codex")
def send_codex_endpoint(brief_id: int, payload: SendCodexRequest, db: Session = Depends(get_db)):
    try:
        return send_brief_to_codex(db, brief_id, factory_id=payload.factory_id, chapter_id=payload.chapter_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/briefs/{brief_id}/send-deepdive")
def send_deepdive_endpoint(brief_id: int, payload: SendDeepDiveRequest, db: Session = Depends(get_db)):
    try:
        return send_brief_to_deepdive(
            db,
            brief_id,
            dossier_id=payload.dossier_id,
            dossier_slug=payload.dossier_slug,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/briefs/{brief_id}/send-decision")
def send_decision_endpoint(brief_id: int, db: Session = Depends(get_db)):
    try:
        return send_brief_to_decision(db, brief_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/playbook", response_class=HTMLResponse)
def get_distiller_playbook():
    return HTMLResponse(content=build_distiller_playbook_html())
