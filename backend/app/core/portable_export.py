"""Live-state portable single-file HTML export helpers for CogWorks."""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.models import DrillAttempt, LabProgress, SrsCard

ROOT_DIR = Path(__file__).resolve().parent.parent.parent.parent
EXPORTS_DIR = ROOT_DIR / "exports"

_LIVE_SEED_SCRIPT_RE = re.compile(
    r"<script\b[^>]*\bid=[\"']cogworks-live-seed[\"'][^>]*>.*?</script>\s*",
    re.IGNORECASE | re.DOTALL,
)


def resolve_portable_html_path(app_id: Optional[str]) -> tuple[Path, str]:
    """Return (path_on_disk, download_filename) for a portable HTML bundle."""
    if not app_id or app_id == "suite":
        filename = "cogworks-suite-portable.html"
    else:
        filename = f"{app_id}-portable.html"
    return EXPORTS_DIR / filename, filename


def build_live_portable_seed(db: Session, app_id: Optional[str] = None) -> dict[str, Any]:
    """Serialize live SRS, lab progress, and drill history for offline HTML hydration."""
    target = None if not app_id or app_id == "suite" else app_id

    card_stmt = select(SrsCard).order_by(SrsCard.id)
    lab_stmt = select(LabProgress).order_by(LabProgress.step_id)
    drill_stmt = select(DrillAttempt).order_by(DrillAttempt.created_at.desc()).limit(100)

    if target:
        card_stmt = card_stmt.where(SrsCard.factory_id == target)
        lab_stmt = lab_stmt.where(LabProgress.factory_id == target)
        drill_stmt = drill_stmt.where(DrillAttempt.factory_id == target)

    cards = [
        {
            "id": c.id,
            "factory_id": c.factory_id,
            "unit_id": c.unit_id,
            "topic": c.topic,
            "difficulty": c.difficulty,
            "card_type": c.card_type,
            "front": c.front,
            "back": c.back,
            "hint": c.hint,
            "formula_or_smiles": c.formula_or_smiles,
            "ease_factor": c.ease_factor,
            "interval_days": c.interval_days,
            "repetitions": c.repetitions,
            "lapses": c.lapses,
            "state": c.state,
            "due_at": c.due_at.isoformat() if c.due_at else None,
            "last_reviewed_at": c.last_reviewed_at.isoformat() if c.last_reviewed_at else None,
        }
        for c in db.scalars(card_stmt).all()
    ]

    labs = {
        lp.step_id: bool(lp.completed)
        for lp in db.scalars(lab_stmt).all()
    }

    drills = [
        {
            "id": d.id,
            "factory_id": d.factory_id,
            "drill_type": d.drill_type,
            "topic": d.topic,
            "prompt": d.prompt,
            "user_answer": d.user_answer,
            "score": d.score,
            "created_at": d.created_at.isoformat() if d.created_at else None,
        }
        for d in db.scalars(drill_stmt).all()
    ]

    return {
        "export_id": datetime.now(timezone.utc).isoformat(),
        "app_id": target or "suite",
        "srs_cards": cards,
        "lab_progress": labs,
        "drill_attempts": drills,
    }


def inject_live_seed_into_html(html_text: str, live_seed: dict[str, Any]) -> str:
    """Safely inject live JSON seed before </head> in a standalone HTML bundle."""
    safe_json = (
        json.dumps(live_seed, separators=(",", ":"))
        .replace("</", "<\\/")
        .replace("\u2028", "\\u2028")
        .replace("\u2029", "\\u2029")
    )
    cleaned = _LIVE_SEED_SCRIPT_RE.sub("", html_text)
    tag = f'<script id="cogworks-live-seed">window.__COGWORKS_LIVE_SEED__={safe_json};</script>'
    if "</head>" in cleaned:
        return cleaned.replace("</head>", f"{tag}</head>", 1)
    if "<body" in cleaned:
        return cleaned.replace("<body", f"{tag}<body", 1)
    return tag + cleaned
