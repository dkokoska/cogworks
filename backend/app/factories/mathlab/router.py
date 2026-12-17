"""FastAPI router for Formula & Graph Workbench (Wield)."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.math_solver import MAX_FORMULA_LEN
from app.database import get_db
from app.factories.mathlab.data import MATHLAB_PRESETS
from app.factories.mathlab.engine import plot_and_analyze_formula
from app.factories.mathlab.playbook import build_mathlab_playbook_html
from app.factories.mathlab.service import (
    delete_worksheet,
    list_worksheets,
    mint_mathlab_srs_cards,
    save_worksheet,
    send_mathlab_to_codex,
    update_worksheet,
)

router = APIRouter(prefix="/api/factories/mathlab", tags=["mathlab"])


class MathPlotRequest(BaseModel):
    formula: str = Field(min_length=1, max_length=MAX_FORMULA_LEN)
    x_min: float = -6.0
    x_max: float = 6.0
    y_min: float = -6.0
    y_max: float = 6.0
    samples: int = 150
    grid_size: int = 34
    params: dict[str, float] = Field(default_factory=dict)
    extra_formulas: list[str] = Field(default_factory=list, max_length=4)


class SaveWorksheetRequest(BaseModel):
    title: str = ""
    formula: str = Field(min_length=1, max_length=MAX_FORMULA_LEN)
    notes: str = ""
    x_min: float = -6.0
    x_max: float = 6.0
    y_min: float = -6.0
    y_max: float = 6.0
    extra_formulas: list[str] = Field(default_factory=list, max_length=4)
    params: dict[str, float] = Field(default_factory=dict)


class UpdateWorksheetRequest(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None


class MathLabSendCodexRequest(BaseModel):
    formula: str = Field(min_length=1, max_length=MAX_FORMULA_LEN)
    factory_id: str = "calculus"
    chapter_id: str = ""
    title: str = ""
    notes: str = ""
    extra_formulas: list[str] = Field(default_factory=list, max_length=4)
    params: dict[str, float] = Field(default_factory=dict)


class MathLabMintSrsRequest(BaseModel):
    formula: str = Field(min_length=1, max_length=MAX_FORMULA_LEN)
    factory_id: str = "calculus"
    title: str = ""


@router.get("/presets")
def get_presets_endpoint():
    return {"presets": MATHLAB_PRESETS}


@router.post("/plot")
def plot_formula_endpoint(payload: MathPlotRequest):
    try:
        return plot_and_analyze_formula(
            payload.formula,
            x_min=payload.x_min,
            x_max=payload.x_max,
            y_min=payload.y_min,
            y_max=payload.y_max,
            samples=payload.samples,
            grid_size=payload.grid_size,
            params=payload.params,
            extra_formulas=payload.extra_formulas,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/worksheets")
def get_worksheets_endpoint(db: Session = Depends(get_db)):
    return {"worksheets": list_worksheets(db)}


@router.post("/worksheets")
def save_worksheet_endpoint(payload: SaveWorksheetRequest, db: Session = Depends(get_db)):
    try:
        return save_worksheet(
            db,
            title=payload.title,
            formula=payload.formula,
            notes=payload.notes,
            x_min=payload.x_min,
            x_max=payload.x_max,
            y_min=payload.y_min,
            y_max=payload.y_max,
            extra_formulas=payload.extra_formulas,
            params=payload.params,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.patch("/worksheets/{worksheet_id}")
def update_worksheet_endpoint(
    worksheet_id: int,
    payload: UpdateWorksheetRequest,
    db: Session = Depends(get_db),
):
    try:
        return update_worksheet(
            db,
            worksheet_id=worksheet_id,
            title=payload.title,
            notes=payload.notes,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.delete("/worksheets/{worksheet_id}")
def delete_worksheet_endpoint(worksheet_id: int, db: Session = Depends(get_db)):
    try:
        delete_worksheet(db, worksheet_id)
        return {"ok": True, "deleted_id": worksheet_id}
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/send-codex")
def post_mathlab_send_codex(payload: MathLabSendCodexRequest, db: Session = Depends(get_db)):
    try:
        return send_mathlab_to_codex(
            db,
            formula=payload.formula,
            factory_id=payload.factory_id,
            chapter_id=payload.chapter_id,
            title=payload.title,
            notes=payload.notes,
            extra_formulas=payload.extra_formulas,
            params=payload.params,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/mint-srs")
def post_mathlab_mint_srs(payload: MathLabMintSrsRequest, db: Session = Depends(get_db)):
    try:
        return mint_mathlab_srs_cards(
            db,
            formula=payload.formula,
            factory_id=payload.factory_id,
            title=payload.title,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/playbook", response_class=HTMLResponse)
def get_mathlab_playbook():
    return HTMLResponse(content=build_mathlab_playbook_html())
