"""FastAPI router for Formula & Graph Workbench (Wield)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.math_solver import MAX_FORMULA_LEN
from app.database import get_db
from app.factories.mathlab.data import MATHLAB_PRESETS
from app.factories.mathlab.engine import plot_and_analyze_formula
from app.factories.mathlab.playbook import build_mathlab_playbook_html
from app.factories.mathlab.service import delete_worksheet, list_worksheets, save_worksheet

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
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.delete("/worksheets/{worksheet_id}")
def delete_worksheet_endpoint(worksheet_id: int, db: Session = Depends(get_db)):
    try:
        delete_worksheet(db, worksheet_id)
        return {"ok": True, "deleted_id": worksheet_id}
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.get("/playbook", response_class=HTMLResponse)
def get_mathlab_playbook():
    return HTMLResponse(content=build_mathlab_playbook_html())
