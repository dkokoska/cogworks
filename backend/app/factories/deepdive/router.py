"""FastAPI router for Target Deep Dive Zone (Wield)."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.factories.deepdive.engine import analyze_prime_staircase, analyze_riemann_zeta
from app.factories.deepdive.models import DeepDiveDossier
from app.factories.deepdive.playbook import build_deepdive_playbook_html
from app.factories.deepdive.service import (
    add_dossier_formula,
    create_target_dossier,
    delete_dossier,
    delete_dossier_note,
    distill_into_dossier,
    get_dossier_by_slug,
    list_dossiers,
    mint_dossier_srs_cards,
    refresh_dossier_lore_links,
)
from app.factories.distiller.service import extract_text_from_url
from app.factories.inkwell.router import MAX_MULTI_TOTAL_BYTES, MAX_MULTI_UPLOAD_FILES, MAX_UPLOAD_BYTES
from app.factories.inkwell.service import extract_essay_from_uploads

router = APIRouter(prefix="/api/factories/deepdive", tags=["deepdive"])


class DossierGenerateRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=160)
    focus: str = ""
    source_text: str = ""


class DossierDistillRequest(BaseModel):
    source_text: str = Field(min_length=1, max_length=14000)
    source_label: str = ""
    custom_heading: str = ""


class DossierFormulaRequest(BaseModel):
    label: str = Field(min_length=1, max_length=140)
    latex: str = Field(min_length=1, max_length=400)
    note: str = ""


class DossierUrlRequest(BaseModel):
    url: str = Field(min_length=8, max_length=2000)


class DossierMintSrsRequest(BaseModel):
    factory_id: str = ""


class RiemannZetaRequest(BaseModel):
    t_min: float = 0.0
    t_max: float = 50.0
    sigma: float = 0.5
    samples: int = 180


class RiemannPrimeRequest(BaseModel):
    x_max: int = 100
    num_zeros: int = 10


@router.get("/dossiers")
def get_dossiers(db: Session = Depends(get_db)):
    return {"dossiers": list_dossiers(db)}


@router.get("/dossiers/{slug}")
def get_dossier(slug: str, db: Session = Depends(get_db)):
    try:
        return get_dossier_by_slug(db, slug)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/dossiers/generate")
def generate_dossier_endpoint(payload: DossierGenerateRequest, db: Session = Depends(get_db)):
    try:
        return create_target_dossier(db, payload.topic, focus=payload.focus, source_text=payload.source_text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/dossiers/{dossier_id}/distill")
def distill_dossier_endpoint(dossier_id: int, payload: DossierDistillRequest, db: Session = Depends(get_db)):
    try:
        return distill_into_dossier(
            db,
            dossier_id=dossier_id,
            source_text=payload.source_text,
            source_label=payload.source_label,
            custom_heading=payload.custom_heading,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/dossiers/{dossier_id}/refresh-links")
def refresh_dossier_links_endpoint(dossier_id: int, db: Session = Depends(get_db)):
    try:
        return refresh_dossier_lore_links(db, dossier_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/dossiers/{dossier_id}/formulas")
def add_dossier_formula_endpoint(dossier_id: int, payload: DossierFormulaRequest, db: Session = Depends(get_db)):
    try:
        return add_dossier_formula(
            db,
            dossier_id=dossier_id,
            label=payload.label,
            latex=payload.latex,
            note=payload.note,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/dossiers/{dossier_id}/extract-upload")
async def extract_dossier_upload(
    dossier_id: int,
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
        data = await f.read(MAX_UPLOAD_BYTES + 1)
        if len(data) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail=f"File '{f.filename}' exceeds 15 MB limit.")
        total += len(data)
        if total > MAX_MULTI_TOTAL_BYTES:
            raise HTTPException(status_code=400, detail="Total upload exceeds 60 MB limit.")
        raw_files.append((f.filename or "upload.txt", data))
    try:
        return await run_in_threadpool(extract_essay_from_uploads, db, raw_files)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/dossiers/{dossier_id}/extract-url")
async def extract_dossier_url_endpoint(
    dossier_id: int,
    payload: DossierUrlRequest,
    db: Session = Depends(get_db),
):
    row = db.get(DeepDiveDossier, dossier_id)
    if not row:
        raise HTTPException(status_code=404, detail=f"Dossier #{dossier_id} not found")
    try:
        return await run_in_threadpool(extract_text_from_url, payload.url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/dossiers/{dossier_id}/mint-srs")
def mint_dossier_srs_endpoint(
    dossier_id: int,
    payload: DossierMintSrsRequest | None = None,
    db: Session = Depends(get_db),
):
    try:
        return mint_dossier_srs_cards(
            db,
            dossier_id=dossier_id,
            factory_id=(payload.factory_id if payload else ""),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.delete("/dossiers/{dossier_id}")
def remove_dossier(dossier_id: int, db: Session = Depends(get_db)):
    try:
        delete_dossier(db, dossier_id)
        return {"ok": True, "deleted_id": dossier_id}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.delete("/dossiers/{dossier_id}/notes/{note_id}")
def remove_dossier_note(dossier_id: int, note_id: str, db: Session = Depends(get_db)):
    try:
        return delete_dossier_note(db, dossier_id, note_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/riemann/zeta")
def riemann_zeta_endpoint(payload: RiemannZetaRequest):
    return analyze_riemann_zeta(t_min=payload.t_min, t_max=payload.t_max, sigma=payload.sigma, samples=payload.samples)


@router.post("/riemann/primes")
def riemann_primes_endpoint(payload: RiemannPrimeRequest):
    return analyze_prime_staircase(x_max=payload.x_max, num_zeros=payload.num_zeros)


@router.get("/playbook", response_class=HTMLResponse)
def get_deepdive_playbook():
    return HTMLResponse(content=build_deepdive_playbook_html())
