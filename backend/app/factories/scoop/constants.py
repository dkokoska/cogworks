"""Shared constants and pure editorial normalization helpers for Scoop Publishing Studio."""

from __future__ import annotations

import json
import re
import uuid
from typing import Any

IMAGE_MODEL = "gemini-nano-banana-2.1"
DEFAULT_COLOPHON = "Typeset with Scoop Publishing Studio · CogWorks"
ALLOWED_FORMATS = {"newspaper", "magazine", "newsletter"}
ALLOWED_THEMES = {"newsprint", "cream", "dark"}
ALLOWED_FONT_SCALES = {"compact", "standard", "large"}
ALLOWED_SLOTS = {"lead", "feature", "column", "brief", "photo", "section"}
ALLOWED_IMAGE_LAYOUTS = {"banner", "float_left", "float_right", "bottom"}
ALLOWED_IMAGE_FITS = {"cover", "contain"}
ALLOWED_IMAGE_POSITIONS = {"top", "center", "bottom"}
ALLOWED_WIDGET_KINDS = {"facts", "quote", "announcement"}
ALLOWED_PRINT_PAPERS = {"letter", "a4", "letter_landscape"}
ALLOWED_PRINT_INKS = {"white", "tinted", "bw"}
ALLOWED_PRINT_MARGINS = {"narrow", "standard", "wide"}
ALLOWED_PRINT_FLOWS = {"continuous", "story_per_page"}
ALLOWED_EDITORIAL_STATUSES = {"draft", "review", "ready"}
ALLOWED_SPLIT_MODES = {"auto", "single", "h1", "h2"}


def _count_words(text: str) -> int:
    return len(re.findall(r"\S+", text or ""))


def extract_starter_pull_quote(text: str) -> str:
    """Extract a crisp 10-28 word pull quote candidate from prose."""
    cleaned = re.sub(r"\s+", " ", (text or "").strip())
    if not cleaned:
        return ""
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", cleaned) if len(s.strip()) > 24]
    for sent in sentences:
        words = sent.split()
        if 10 <= len(words) <= 28:
            return sent[:300]
    first = sentences[0] if sentences else cleaned
    return first[:220]


def sanitize_sidebar_widgets(raw: Any) -> list[dict[str, Any]]:
    """Validate and normalize up to 6 sidebar widgets for an edition."""
    if not isinstance(raw, list):
        return []
    out: list[dict[str, Any]] = []
    for item in raw[:6]:
        if not isinstance(item, dict):
            continue
        kind = str(item.get("kind") or "facts").strip().lower()
        if kind not in ALLOWED_WIDGET_KINDS:
            kind = "facts"
        title = str(item.get("title") or "").strip()[:100]
        raw_items = item.get("items") or []
        if isinstance(raw_items, str):
            raw_items = [ln for ln in raw_items.splitlines()]
        items = [str(x).strip()[:240] for x in raw_items if str(x).strip()][:8]
        if not title and not items:
            continue
        out.append(
            {
                "id": str(item.get("id") or uuid.uuid4().hex[:8])[:32],
                "kind": kind,
                "title": title or ("Fast Facts" if kind == "facts" else "Quote of the Issue" if kind == "quote" else "Announcements"),
                "items": items,
            }
        )
    return out


def parse_sidebar_widgets(raw_json: str) -> list[dict[str, Any]]:
    try:
        return sanitize_sidebar_widgets(json.loads(raw_json or "[]"))
    except Exception:
        return []


def sanitize_cover_teasers(raw: Any) -> list[dict[str, str]]:
    """Validate and normalize up to 4 magazine cover teaser lines."""
    if not isinstance(raw, list):
        return []
    out: list[dict[str, str]] = []
    for item in raw[:4]:
        if not isinstance(item, dict):
            continue
        kicker = str(item.get("kicker") or "").strip()[:60]
        headline = str(item.get("headline") or "").strip()[:180]
        if not kicker and not headline:
            continue
        out.append({"kicker": kicker, "headline": headline})
    return out


def parse_cover_teasers(raw_json: str) -> list[dict[str, str]]:
    try:
        return sanitize_cover_teasers(json.loads(raw_json or "[]"))
    except Exception:
        return []
