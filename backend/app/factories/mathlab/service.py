"""Worksheet persistence and summary metrics for Formula & Graph Workbench."""

from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.factories.mathlab.data import MATHLAB_PRESETS
from app.factories.mathlab.models import MathLabWorksheet


def serialize_worksheet(row: MathLabWorksheet) -> dict[str, Any]:
    return {
        "id": row.id,
        "title": row.title,
        "formula": row.formula,
        "notes": row.notes,
        "x_min": row.x_min,
        "x_max": row.x_max,
        "y_min": row.y_min,
        "y_max": row.y_max,
        "created_at": row.created_at.isoformat() if row.created_at else None,
    }


def list_worksheets(db: Session) -> list[dict[str, Any]]:
    rows = db.scalars(select(MathLabWorksheet).order_by(MathLabWorksheet.created_at.desc(), MathLabWorksheet.id.desc())).all()
    return [serialize_worksheet(r) for r in rows]


def save_worksheet(
    db: Session,
    title: str,
    formula: str,
    notes: str = "",
    x_min: float = -6.0,
    x_max: float = 6.0,
    y_min: float = -6.0,
    y_max: float = 6.0,
) -> dict[str, Any]:
    clean_formula = formula.strip()[:240]
    if not clean_formula:
        raise ValueError("Formula cannot be empty.")
    clean_title = title.strip()[:175] or clean_formula[:60]
    row = MathLabWorksheet(
        title=clean_title,
        formula=clean_formula,
        notes=notes.strip()[:2000],
        x_min=float(x_min),
        x_max=float(x_max),
        y_min=float(y_min),
        y_max=float(y_max),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_worksheet(row)


def delete_worksheet(db: Session, worksheet_id: int) -> None:
    row = db.get(MathLabWorksheet, worksheet_id)
    if not row:
        raise ValueError(f"Worksheet #{worksheet_id} not found")
    db.delete(row)
    db.commit()


def get_mathlab_summary_metrics(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(MathLabWorksheet)).all()
    return {"presets": len(MATHLAB_PRESETS), "worksheets": len(rows)}


def export_mathlab_snapshot(db: Session) -> dict[str, Any]:
    return {"worksheets": list_worksheets(db)}
