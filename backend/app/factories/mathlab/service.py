"""Worksheet persistence, cross-studio bridges, and summary metrics for Formula & Graph Workbench."""

from __future__ import annotations

import json
import math
import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.math_solver import analyze_formula
from app.factories.mathlab.data import MATHLAB_PRESETS
from app.factories.mathlab.models import MathLabWorksheet


def _loads_json(raw: str | None, default: Any) -> Any:
    try:
        return json.loads(raw) if raw else default
    except Exception:
        return default


def serialize_worksheet(row: MathLabWorksheet) -> dict[str, Any]:
    extra = _loads_json(getattr(row, "extra_formulas_json", "[]"), [])
    params = _loads_json(getattr(row, "params_json", "{}"), {})
    return {
        "id": row.id,
        "title": row.title,
        "formula": row.formula,
        "extra_formulas": extra if isinstance(extra, list) else [],
        "params": params if isinstance(params, dict) else {},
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


def _sanitize_extra_formulas(raw: list[str] | None) -> list[str]:
    cleaned: list[str] = []
    for item in (raw or [])[:4]:
        s = str(item or "").strip()[:240]
        if s:
            cleaned.append(s)
    return cleaned


def _sanitize_params(raw: dict[str, float] | None) -> dict[str, float]:
    cleaned: dict[str, float] = {}
    for k, v in list((raw or {}).items())[:8]:
        name = str(k or "").strip()[:24]
        if not name:
            continue
        try:
            num = float(v)
        except (TypeError, ValueError):
            continue
        if math.isfinite(num):
            cleaned[name] = round(num, 4)
    return cleaned


def save_worksheet(
    db: Session,
    title: str,
    formula: str,
    notes: str = "",
    x_min: float = -6.0,
    x_max: float = 6.0,
    y_min: float = -6.0,
    y_max: float = 6.0,
    extra_formulas: list[str] | None = None,
    params: dict[str, float] | None = None,
) -> dict[str, Any]:
    clean_formula = formula.strip()[:240]
    if not clean_formula:
        raise ValueError("Formula cannot be empty.")
    clean_title = title.strip()[:175] or clean_formula[:60]
    clean_extras = _sanitize_extra_formulas(extra_formulas)
    clean_params = _sanitize_params(params)
    row = MathLabWorksheet(
        title=clean_title,
        formula=clean_formula,
        extra_formulas_json=json.dumps(clean_extras),
        params_json=json.dumps(clean_params),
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


def update_worksheet(
    db: Session,
    worksheet_id: int,
    title: str | None = None,
    notes: str | None = None,
) -> dict[str, Any]:
    row = db.get(MathLabWorksheet, worksheet_id)
    if not row:
        raise ValueError(f"Worksheet #{worksheet_id} not found")
    if title is not None:
        clean_title = title.strip()[:175]
        if clean_title:
            row.title = clean_title
    if notes is not None:
        row.notes = notes.strip()[:2000]
    db.commit()
    db.refresh(row)
    return serialize_worksheet(row)


def delete_worksheet(db: Session, worksheet_id: int) -> None:
    row = db.get(MathLabWorksheet, worksheet_id)
    if not row:
        raise ValueError(f"Worksheet #{worksheet_id} not found")
    db.delete(row)
    db.commit()


def send_mathlab_to_codex(
    db: Session,
    formula: str,
    factory_id: str = "calculus",
    chapter_id: str = "",
    title: str = "",
    notes: str = "",
    extra_formulas: list[str] | None = None,
    params: dict[str, float] | None = None,
) -> dict[str, Any]:
    """Save a formatted formula breakdown as a persistent CodexNote on a target Lore chapter."""
    from app.core.models import CodexNote
    from app.core.registry import FACTORIES_BY_ID

    clean_formula = formula.strip()[:240]
    if not clean_formula:
        raise ValueError("Formula cannot be empty.")

    target_fid = (factory_id or "calculus").strip().lower()
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    raw_chapter = (chapter_id or "").strip()
    clean_chapter_id = f"{target_fid}-ch-0" if (not raw_chapter or raw_chapter == "ch-0") else raw_chapter[:110]

    analysis = analyze_formula(clean_formula)
    clean_title = (title or clean_formula).strip()[:160]
    clean_extras = _sanitize_extra_formulas(extra_formulas)
    clean_params = _sanitize_params(params)

    lines: list[str] = []
    latex = str(analysis.get("normalized_latex") or "").strip()
    if latex:
        lines.append(f"**Formula:** `${latex}$`")
    else:
        lines.append(f"**Formula:** `{clean_formula}`")

    if analysis.get("simplified"):
        lines.append(f"- **Simplified:** `{analysis['simplified']}`")
    if analysis.get("factored"):
        lines.append(f"- **Factored:** `{analysis['factored']}`")
    for deriv in (analysis.get("derivatives") or [])[:2]:
        lines.append(f"- **Derivative ({deriv.get('label', 'd/dx')}):** `{deriv.get('expr', '')}`")
    if analysis.get("integral"):
        lines.append(f"- **Indefinite Integral:** `{analysis['integral']}`")
    solutions = analysis.get("solutions") or []
    if solutions:
        lines.append(f"- **Solutions / Critical Points:** {', '.join(f'`{s}`' for s in solutions[:4])}")
    if clean_extras:
        lines.append(f"- **Comparison Curves:** {', '.join(f'`{c}`' for c in clean_extras)}")
    if clean_params:
        lines.append("- **Active Parameters:** " + ", ".join(f"`{k} = {v}`" for k, v in clean_params.items()))
    if notes.strip():
        lines.extend(["", "**Workbench Notes:**", notes.strip()[:1200]])

    callout_body = (
        f"{analysis.get('simplified') or clean_formula}"
        + (f" | Derivative: {analysis['derivatives'][0]['expr']}" if analysis.get("derivatives") else "")
    )[:400]

    note = CodexNote(
        factory_id=target_fid,
        chapter_id=clean_chapter_id,
        source_type="manual",
        lens="formula",
        heading=f"Formula Note: {clean_title}"[:190],
        body="\n".join(lines).strip(),
        callout_kind="rule",
        callout_title="From Formula Graph Workbench",
        callout_body=callout_body,
        model_used="sympy-mathlab",
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return {
        "ok": True,
        "codex_note_id": note.id,
        "factory_id": target_fid,
        "chapter_id": clean_chapter_id,
    }


def mint_mathlab_srs_cards(
    db: Session,
    formula: str,
    factory_id: str = "calculus",
    title: str = "",
) -> dict[str, Any]:
    """Mint symbolic derivative, integral, and form recall flashcards into Proving Grounds."""
    from app.core.models import SrsCard
    from app.core.registry import FACTORIES_BY_ID

    clean_formula = formula.strip()[:240]
    if not clean_formula:
        raise ValueError("Formula cannot be empty.")

    target_fid = (factory_id or "calculus").strip().lower()
    if target_fid not in FACTORIES_BY_ID:
        raise ValueError(f"Unknown factory '{target_fid}'")

    analysis = analyze_formula(clean_formula)
    topic_label = (title or clean_formula).strip()[:150]
    cards_spec: list[tuple[str, str, str]] = []

    derivatives = analysis.get("derivatives") or []
    if derivatives:
        d0 = derivatives[0]
        cards_spec.append(
            (
                f"Find the derivative ({d0.get('label', 'd/dx')}) of: {clean_formula}",
                str(d0.get("expr") or "").strip()[:700],
                "Differentiate term by term or apply product/chain rules cleanly.",
            )
        )

    if analysis.get("integral"):
        cards_spec.append(
            (
                f"Find the indefinite integral of: {clean_formula}",
                str(analysis["integral"]).strip()[:700],
                "Remember the integration constant + C.",
            )
        )

    solutions = [str(s).strip() for s in (analysis.get("solutions") or []) if str(s).strip()]
    factored = str(analysis.get("factored") or "").strip()
    simplified = str(analysis.get("simplified") or "").strip()
    if solutions or factored or simplified:
        parts = []
        if solutions:
            parts.append(f"Solutions: {', '.join(solutions[:4])}")
        if factored:
            parts.append(f"Factored: {factored}")
        if simplified and not parts:
            parts.append(f"Simplified: {simplified}")
        cards_spec.append(
            (
                f"Analyze the key algebraic form / roots of: {clean_formula}",
                " | ".join(parts)[:700],
                "Set the reduced expression equal to zero or factor common terms.",
            )
        )

    if not cards_spec:
        cards_spec.append(
            (
                f"Describe the behavior and symbolic structure of: {clean_formula}",
                simplified or clean_formula,
                "Check variables, slopes, and limiting behavior.",
            )
        )

    minted_ids: list[str] = []
    for front, back, hint in cards_spec[:3]:
        card_id = f"mathlab-{uuid.uuid4().hex[:8]}"
        db.add(
            SrsCard(
                id=card_id,
                factory_id=target_fid,
                unit_id=f"{target_fid}-mathlab",
                topic=topic_label,
                difficulty="core",
                card_type="mathlab",
                front=front[:400],
                back=back[:800],
                hint=hint[:240],
                formula_or_smiles=clean_formula[:250],
            )
        )
        minted_ids.append(card_id)

    db.commit()
    return {
        "ok": True,
        "minted_ids": minted_ids,
        "minted_now": len(minted_ids),
        "factory_id": target_fid,
    }


def get_mathlab_summary_metrics(db: Session) -> dict[str, Any]:
    rows = db.scalars(select(MathLabWorksheet)).all()
    return {"presets": len(MATHLAB_PRESETS), "worksheets": len(rows)}


def export_mathlab_snapshot(db: Session) -> dict[str, Any]:
    return {"worksheets": list_worksheets(db)}
