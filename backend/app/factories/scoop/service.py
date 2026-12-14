"""Core editorial logic, Inkwell essay bridge, Gemini art, AI Managing Editor & publication exporters for Scoop."""

from __future__ import annotations

import base64
import html
import io
import json
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

import requests
from PIL import Image, ImageOps
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, generate_text, get_ai_config
from app.core.video_engine import get_media_root, resolve_media_file
from app.factories.inkwell.models import InkwellAssignment, InkwellSubmission
from app.factories.scoop.models import ScoopIssue, ScoopMediaAsset, ScoopStory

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

_STARTER_STORY_1_BODY = (
    "Every essay in a writer's notebook holds the raw energy of an idea tested against evidence. "
    "When those dispatches move from a grading folder into a shared broadsheet or magazine, writing ceases to feel like a solitary exercise and becomes a public conversation.\n\n"
    "Great editors organize an issue around a clear visual hierarchy: one lead story that frames the central question of the moment, paired with sharp supporting columns and compact briefs that reward a five-minute morning read.\n\n"
    "In Scoop, you can pull standout student essays directly from Inkwell with one click, blend in external interviews or field reports, commission custom editorial artwork, and publish clean print-ready PDFs or standalone newsletters."
)

_STARTER_STORY_2_BODY = (
    "A strong headline earns attention without spoiling the payoff; a crisp deck tells the reader why the piece matters right now; and a well-chosen pull quote invites skimmers straight into the heart of an argument.\n\n"
    "Switch anytime between Classic Broadsheet Newspaper, Longform Editorial Magazine, or Single-Column Newsletter—on warm newsprint, cream ivory, or crisp dark-mode paper stock."
)


def _count_words(text: str) -> int:
    return len(re.findall(r"\S+", text or ""))


_PLACEHOLDER_BYLINE_RE = re.compile(r"^(?:n/?a|none|unknown|null|untitled|anonymous|-+)$", re.IGNORECASE)
_HEADER_LINE_RE = re.compile(
    r"^(?:"
    r"(?:name|student(?:\s*name)?|author|teacher|instructor|professor|class|course|subject|period|block|date|due\s*date|assignment)\s*:"
    r"|(?:period|per\.?|block)\s+[a-z0-9-]+"
    r"|(?:mrs\.|mr\.|ms\.|dr\.)\s+[a-z][a-z'’.-]*(?:\s+[a-z][a-z'’.-]*)?"
    r"|(?:english(?:\s+comp(?:osition)?)?|ela|ap\s+(?:lang|lit)|language\s+arts|composition)\b.*"
    r"|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}"
    r"|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,\s*\d{2,4})?"
    r")$",
    re.IGNORECASE,
)


def normalize_byline(raw: str) -> str:
    """Normalize blank or placeholder author names (e.g. N/A) into Staff Writer."""
    cleaned = re.sub(r"\s+", " ", (raw or "").strip())
    if not cleaned or _PLACEHOLDER_BYLINE_RE.match(cleaned):
        return "Staff Writer"
    return cleaned[:160]


def clean_classroom_header(text: str, student_name: str = "", title: str = "") -> str:
    """Strip raw student/OCR classroom header boilerplate while protecting real essay prose."""
    original = (text or "").strip()
    if not original:
        return ""

    norm_student = re.sub(r"[^a-z0-9]+", " ", (student_name or "").lower()).strip()
    norm_title = re.sub(r"[^a-z0-9]+", " ", (title or "").lower()).strip()

    lines = original.splitlines()
    start_idx = 0
    checked_non_empty = 0
    while start_idx < len(lines) and checked_non_empty < 6:
        line = lines[start_idx].strip()
        if not line:
            start_idx += 1
            continue
        norm_line = re.sub(r"[^a-z0-9]+", " ", line.lower()).strip()
        is_meta = False
        if len(line) <= 90 and _HEADER_LINE_RE.match(line):
            is_meta = True
        elif norm_student and norm_student not in {"staff writer", "n a"} and norm_line == norm_student:
            is_meta = True
        elif norm_title and len(norm_title) >= 4 and norm_line == norm_title:
            is_meta = True
        elif len(line) <= 72 and re.search(r"\b(?:period|per\.?)\s*\d+\b", line, re.IGNORECASE):
            is_meta = True
        elif len(line) <= 72 and re.match(r"^(?:name|student)\s*:\s*", line, re.IGNORECASE):
            is_meta = True
        if not is_meta:
            break
        checked_non_empty += 1
        start_idx += 1

    candidate = "\n".join(lines[start_idx:]).strip() if start_idx > 0 else original

    # Handle flattened single-line headers pasted at the start of paragraph 1
    inline_patterns = [
        r"^(?:name|student(?:\s*name)?)\s*:\s*[^\n]{1,60}?\b(?:period|per\.?|block)\s*[a-z0-9-]+\b(?:\s*(?:date|teacher)\s*:\s*\S+)?\s*",
        r"^(?:mrs\.|mr\.|ms\.|dr\.)\s+[a-z][a-z'’.-]*\s+(?:english(?:\s+comp(?:osition)?)?|ela)\b[\s:—-]*",
    ]
    if student_name and norm_student not in {"staff writer", "n a"}:
        esc_name = re.escape(student_name.strip())
        inline_patterns.insert(
            0,
            rf"^(?:name\s*:\s*)?{esc_name}\s+(?:(?:mrs\.|mr\.|ms\.|dr\.)\s+\S+\s+)?(?:(?:english(?:\s+comp(?:osition)?)?|ela)\s+)?(?:(?:period|per\.?|block)\s*[a-z0-9-]+\s*)?",
        )

    for pat in inline_patterns:
        updated = re.sub(pat, "", candidate, count=1, flags=re.IGNORECASE).lstrip(" \t:-—")
        if updated != candidate:
            candidate = updated
            break

    if title and len(title.strip()) >= 6:
        esc_title = re.escape(title.strip())
        candidate_no_title = re.sub(rf"^{esc_title}\s*[:—-]?\s+", "", candidate, count=1, flags=re.IGNORECASE).strip()
        if candidate_no_title and len(candidate_no_title) >= 40:
            candidate = candidate_no_title

    if not candidate or len(candidate) < 40 or (len(original) - len(candidate)) > len(original) * 0.4:
        return original
    return candidate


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


def _sanitize_error(err: Any, api_key: str = "") -> str:
    msg = str(err or "").strip()
    if api_key and len(api_key) >= 6:
        msg = msg.replace(api_key, "[REDACTED_KEY]")
    msg = re.sub(r"AIza[0-9A-Za-z_-]{20,}", "[REDACTED_KEY]", msg)
    msg = re.sub(r"AQ\.[0-9A-Za-z_-]{10,}", "[REDACTED_KEY]", msg)
    return msg[:360] or "Unexpected editorial service error"


def _extract_json_dict(raw: str) -> dict[str, Any]:
    cleaned = (raw or "").strip()
    fence = re.match(r"^```(?:json)?\s*(.*?)\s*```$", cleaned, re.DOTALL | re.IGNORECASE)
    if fence:
        cleaned = fence.group(1).strip()
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start >= 0 and end > start:
        cleaned = cleaned[start : end + 1]
    parsed = json.loads(cleaned)
    if not isinstance(parsed, dict):
        raise ValueError("Expected JSON object")
    return parsed


def get_scoop_media_dir() -> Path:
    """Return local media directory for Scoop images inside the gitignored CogWorks media root."""
    scoop_dir = get_media_root() / "scoop"
    scoop_dir.mkdir(parents=True, exist_ok=True)
    return scoop_dir.resolve()


def save_story_image_bytes(story_id: int, raw_bytes: bytes) -> str:
    """Normalize uploaded or generated image bytes into an optimized JPEG cached in media/scoop."""
    scoop_dir = get_scoop_media_dir()
    with Image.open(io.BytesIO(raw_bytes)) as opened:
        img = ImageOps.exif_transpose(opened)
        if max(img.size) > 1600:
            img.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
        if img.mode in {"RGBA", "LA", "P"}:
            rgba = img.convert("RGBA")
            bg = Image.new("RGB", rgba.size, (255, 255, 255))
            bg.paste(rgba, mask=rgba.split()[3])
            img = bg
        elif img.mode != "RGB":
            img = img.convert("RGB")
        filename = f"story_{story_id}_{uuid.uuid4().hex[:8]}.jpg"
        out_path = scoop_dir / filename
        img.save(str(out_path), format="JPEG", quality=86, optimize=True)
    return f"scoop/{filename}"


def delete_story_image_file(rel_path: str) -> None:
    """Safely remove a Scoop story image inside the media root."""
    if not rel_path:
        return
    resolved = resolve_media_file(rel_path)
    if resolved and resolved.is_file():
        try:
            resolved.unlink()
        except OSError:
            pass


def copy_story_image_file(target_story_id: int, src_rel_path: str) -> str:
    """Create an independent cached copy of an existing Scoop story image file."""
    resolved = resolve_media_file(src_rel_path) if src_rel_path else None
    if not resolved or not resolved.is_file():
        raise ValueError("Source story image file could not be found.")
    scoop_dir = get_scoop_media_dir()
    ext = resolved.suffix.lower() if resolved.suffix else ".jpg"
    filename = f"story_{target_story_id}_{uuid.uuid4().hex[:8]}{ext}"
    out_path = scoop_dir / filename
    out_path.write_bytes(resolved.read_bytes())
    return f"scoop/{filename}"


def save_issue_logo_bytes(issue_id: int, raw_bytes: bytes) -> str:
    """Save a publication masthead crest/logo as PNG (preserving transparency)."""
    scoop_dir = get_scoop_media_dir()
    with Image.open(io.BytesIO(raw_bytes)) as opened:
        img = ImageOps.exif_transpose(opened)
        if max(img.size) > 640:
            img.thumbnail((640, 640), Image.Resampling.LANCZOS)
        if img.mode not in {"RGB", "RGBA"}:
            img = img.convert("RGBA" if "A" in img.getbands() else "RGB")
        filename = f"logo_{issue_id}_{uuid.uuid4().hex[:8]}.png"
        out_path = scoop_dir / filename
        img.save(str(out_path), format="PNG", optimize=True)
    return f"scoop/{filename}"


def save_media_asset_bytes(issue_id: int, raw_bytes: bytes) -> str:
    """Save a batch-uploaded Media Tray photo normalized to JPEG."""
    scoop_dir = get_scoop_media_dir()
    with Image.open(io.BytesIO(raw_bytes)) as opened:
        img = ImageOps.exif_transpose(opened)
        if max(img.size) > 1600:
            img.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
        if img.mode in {"RGBA", "LA", "P"}:
            rgba = img.convert("RGBA")
            bg = Image.new("RGB", rgba.size, (255, 255, 255))
            bg.paste(rgba, mask=rgba.split()[3])
            img = bg
        elif img.mode != "RGB":
            img = img.convert("RGB")
        filename = f"asset_{issue_id}_{uuid.uuid4().hex[:8]}.jpg"
        out_path = scoop_dir / filename
        img.save(str(out_path), format="JPEG", quality=86, optimize=True)
    return f"scoop/{filename}"


def safe_delete_scoop_image_file(db: Session, rel_path: str) -> None:
    """Delete a Scoop image file only when no story, logo, or Media Tray row references it."""
    if not rel_path:
        return
    story_ref = db.scalars(select(ScoopStory.id).where(ScoopStory.image_rel_path == rel_path).limit(1)).first()
    if story_ref is not None:
        return
    logo_ref = db.scalars(select(ScoopIssue.id).where(ScoopIssue.logo_rel_path == rel_path).limit(1)).first()
    if logo_ref is not None:
        return
    asset_ref = db.scalars(select(ScoopMediaAsset.id).where(ScoopMediaAsset.rel_path == rel_path).limit(1)).first()
    if asset_ref is not None:
        return
    delete_story_image_file(rel_path)


def ensure_issue_media_asset(
    db: Session,
    issue_id: int,
    rel_path: str,
    label: str = "",
    credit: str = "",
    source_kind: str = "upload",
) -> Optional[ScoopMediaAsset]:
    """Ensure a valid image rel_path is registered in the edition's reusable Media Tray."""
    if not rel_path:
        return None
    resolved = resolve_media_file(rel_path)
    if not resolved or not resolved.is_file():
        return None
    existing = db.scalars(
        select(ScoopMediaAsset)
        .where(ScoopMediaAsset.issue_id == issue_id, ScoopMediaAsset.rel_path == rel_path)
        .limit(1)
    ).first()
    if existing:
        if label and not existing.label:
            existing.label = label.strip()[:180]
        if credit and not existing.credit:
            existing.credit = credit.strip()[:160]
        return existing
    asset = ScoopMediaAsset(
        issue_id=issue_id,
        rel_path=rel_path,
        label=(label or Path(rel_path).stem).strip()[:180],
        credit=(credit or "").strip()[:160],
        source_kind=(source_kind or "upload")[:24],
    )
    db.add(asset)
    return asset


def sync_issue_media_assets(db: Session, issue: ScoopIssue) -> None:
    """Backfill Media Tray rows for any existing stories carrying images on disk."""
    added = False
    existing_paths = {a.rel_path for a in (issue.media_assets or [])}
    for st in issue.stories or []:
        if st.image_rel_path and st.image_rel_path not in existing_paths:
            created = ensure_issue_media_asset(
                db,
                issue.id,
                st.image_rel_path,
                label=st.image_caption or st.headline,
                credit=st.image_credit,
                source_kind="story",
            )
            if created is not None:
                existing_paths.add(st.image_rel_path)
                added = True
    if added:
        db.commit()
        db.refresh(issue)


def serialize_media_asset(asset: ScoopMediaAsset, used_paths: Optional[set[str]] = None) -> dict[str, Any]:
    """Serialize a ScoopMediaAsset for API responses."""
    filename = Path(asset.rel_path).name if asset.rel_path else ""
    has_file = bool(asset.rel_path and resolve_media_file(asset.rel_path))
    return {
        "id": asset.id,
        "issue_id": asset.issue_id,
        "url": f"/api/factories/scoop/media/{filename}" if has_file else "",
        "label": asset.label or "",
        "credit": asset.credit or "",
        "source_kind": asset.source_kind or "upload",
        "in_use": bool(asset.rel_path in (used_paths or set())),
        "created_at": asset.created_at.isoformat() if asset.created_at else None,
    }


def transfer_story_image(
    db: Session,
    src: ScoopStory,
    target: ScoopStory,
    mode: str = "move",
) -> tuple[ScoopStory, ScoopStory]:
    """Move, copy, or swap an image between two stories in the same Scoop edition."""
    if src.id == target.id:
        raise ValueError("Source and target stories must be different.")
    if src.issue_id != target.issue_id:
        raise ValueError("Photos can only be transferred between stories in the same edition.")
    if mode not in {"move", "copy", "swap"}:
        raise ValueError("Transfer mode must be move, copy, or swap.")

    src_resolved = resolve_media_file(src.image_rel_path) if src.image_rel_path else None
    if not src_resolved or not src_resolved.is_file():
        raise ValueError("Source story does not have an image to transfer.")

    src_layout = src.image_layout if src.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner"
    src_caption = src.image_caption or ""
    src_credit = src.image_credit or ""
    src_fit = getattr(src, "image_fit", "cover")
    src_fit = src_fit if src_fit in ALLOWED_IMAGE_FITS else "cover"
    src_pos = getattr(src, "image_position", "center")
    src_pos = src_pos if src_pos in ALLOWED_IMAGE_POSITIONS else "center"
    src_img_h = max(0, min(560, int(getattr(src, "image_height", 0) or 0)))

    if mode == "swap":
        tgt_rel = target.image_rel_path or ""
        tgt_layout = target.image_layout if target.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner"
        tgt_caption = target.image_caption or ""
        tgt_credit = target.image_credit or ""
        tgt_fit = getattr(target, "image_fit", "cover")
        tgt_fit = tgt_fit if tgt_fit in ALLOWED_IMAGE_FITS else "cover"
        tgt_pos = getattr(target, "image_position", "center")
        tgt_pos = tgt_pos if tgt_pos in ALLOWED_IMAGE_POSITIONS else "center"
        tgt_img_h = max(0, min(560, int(getattr(target, "image_height", 0) or 0)))

        target.image_rel_path = src.image_rel_path
        target.image_layout = src_layout
        target.image_caption = src_caption
        target.image_credit = src_credit
        target.image_fit = src_fit
        target.image_position = src_pos
        target.image_height = src_img_h

        src.image_rel_path = tgt_rel
        src.image_layout = tgt_layout
        src.image_caption = tgt_caption
        src.image_credit = tgt_credit
        src.image_fit = tgt_fit
        src.image_position = tgt_pos
        src.image_height = tgt_img_h
    elif mode == "copy":
        new_rel = copy_story_image_file(target.id, src.image_rel_path)
        old_target_rel = target.image_rel_path
        target.image_rel_path = new_rel
        target.image_layout = src_layout
        target.image_caption = src_caption
        target.image_credit = src_credit
        target.image_fit = src_fit
        target.image_position = src_pos
        target.image_height = src_img_h
        if old_target_rel and old_target_rel != src.image_rel_path:
            delete_story_image_file(old_target_rel)
    else:  # move
        old_target_rel = target.image_rel_path
        target.image_rel_path = src.image_rel_path
        target.image_layout = src_layout
        target.image_caption = src_caption
        target.image_credit = src_credit
        target.image_fit = src_fit
        target.image_position = src_pos
        target.image_height = src_img_h

        src.image_rel_path = ""
        src.image_caption = ""
        src.image_credit = ""
        src.image_fit = "cover"
        src.image_position = "center"
        src.image_height = 0
        if old_target_rel and old_target_rel != target.image_rel_path:
            delete_story_image_file(old_target_rel)

    now = datetime.now(timezone.utc)
    src.updated_at = now
    target.updated_at = now
    if src.issue:
        src.issue.updated_at = now
    db.commit()
    db.refresh(src)
    db.refresh(target)
    return src, target


def detach_story_image_to_photo_box(
    db: Session,
    src: ScoopStory,
    keep_original: bool = False,
) -> ScoopStory:
    """Promote or copy a story's image into a standalone Photo Box placed right after the story."""
    src_resolved = resolve_media_file(src.image_rel_path) if src.image_rel_path else None
    if not src_resolved or not src_resolved.is_file():
        raise ValueError("Story does not have an image to detach.")

    issue_stories = list(
        db.scalars(
            select(ScoopStory)
            .where(ScoopStory.issue_id == src.issue_id)
            .order_by(ScoopStory.position.asc(), ScoopStory.id.asc())
        )
    )
    for st in issue_stories:
        if st.position > src.position:
            st.position += 1

    src_fit = getattr(src, "image_fit", "cover")
    src_pos = getattr(src, "image_position", "center")
    src_img_h = max(0, min(560, int(getattr(src, "image_height", 0) or 0)))

    new_box = ScoopStory(
        issue_id=src.issue_id,
        source_kind="external",
        slot="photo",
        position=src.position + 1,
        kicker="PHOTO SPOTLIGHT",
        headline=(src.image_caption or f"Photo: {src.headline}")[:240],
        subhead="",
        byline="",
        dateline="",
        pull_quote="",
        body="",
        image_layout="banner",
        image_caption=src.image_caption or "",
        image_credit=src.image_credit or "",
        image_fit=src_fit if src_fit in ALLOWED_IMAGE_FITS else "cover",
        image_position=src_pos if src_pos in ALLOWED_IMAGE_POSITIONS else "center",
        image_height=src_img_h,
        col_span=1,
        box_height=0,
        word_count=0,
    )
    db.add(new_box)
    db.flush()

    if keep_original:
        new_box.image_rel_path = copy_story_image_file(new_box.id, src.image_rel_path)
    else:
        new_box.image_rel_path = src.image_rel_path
        src.image_rel_path = ""
        src.image_caption = ""
        src.image_credit = ""
        src.image_fit = "cover"
        src.image_position = "center"
        src.image_height = 0

    now = datetime.now(timezone.utc)
    src.updated_at = now
    new_box.updated_at = now
    if src.issue:
        src.issue.updated_at = now
    db.commit()
    db.refresh(new_box)
    return new_box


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


def serialize_story(row: ScoopStory) -> dict[str, Any]:
    """Serialize a ScoopStory ORM row for API responses."""
    filename = Path(row.image_rel_path).name if row.image_rel_path else ""
    has_file = bool(row.image_rel_path and resolve_media_file(row.image_rel_path))
    layout = row.image_layout if row.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner"
    fit = getattr(row, "image_fit", "cover")
    pos = getattr(row, "image_position", "center")
    raw_img_h = max(0, min(560, int(getattr(row, "image_height", 0) or 0)))
    return {
        "id": row.id,
        "issue_id": row.issue_id,
        "source_kind": row.source_kind,
        "inkwell_submission_id": row.inkwell_submission_id,
        "slot": row.slot,
        "position": row.position,
        "kicker": row.kicker,
        "headline": row.headline,
        "subhead": row.subhead,
        "byline": row.byline,
        "dateline": row.dateline,
        "pull_quote": row.pull_quote,
        "body": row.body,
        "image_url": f"/api/factories/scoop/media/{filename}" if has_file else "",
        "image_layout": layout,
        "image_caption": row.image_caption,
        "image_credit": row.image_credit or "",
        "image_fit": fit if fit in ALLOWED_IMAGE_FITS else "cover",
        "image_position": pos if pos in ALLOWED_IMAGE_POSITIONS else "center",
        "image_height": 0 if raw_img_h < 120 else raw_img_h,
        "col_span": 2 if int(getattr(row, "col_span", 1) or 1) >= 2 else 1,
        "box_height": max(0, min(1400, int(getattr(row, "box_height", 0) or 0))),
        "page_break_before": bool(getattr(row, "page_break_before", False)),
        "word_count": row.word_count or _count_words(row.body),
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def serialize_issue(row: ScoopIssue, include_stories: bool = True) -> dict[str, Any]:
    """Serialize a ScoopIssue edition with optional ordered stories and Media Tray."""
    ordered_stories = sorted(row.stories or [], key=lambda s: (s.position, s.id))
    total_words = sum((s.word_count or _count_words(s.body)) for s in ordered_stories if s.slot != "section")
    font_scale = row.font_scale if row.font_scale in ALLOWED_FONT_SCALES else "standard"
    logo_rel = getattr(row, "logo_rel_path", "") or ""
    logo_file = Path(logo_rel).name if logo_rel else ""
    has_logo = bool(logo_rel and resolve_media_file(logo_rel))
    used_paths = {s.image_rel_path for s in ordered_stories if s.image_rel_path}
    media_assets = [
        serialize_media_asset(asset, used_paths=used_paths)
        for asset in (row.media_assets or [])
        if asset.rel_path and resolve_media_file(asset.rel_path)
    ]
    payload: dict[str, Any] = {
        "id": row.id,
        "masthead": row.masthead,
        "tagline": row.tagline,
        "issue_label": row.issue_label,
        "publish_date": row.publish_date,
        "format_style": row.format_style,
        "paper_theme": row.paper_theme,
        "accent_color": row.accent_color,
        "font_scale": font_scale,
        "editors_letter": row.editors_letter,
        "logo_url": f"/api/factories/scoop/media/{logo_file}" if has_logo else "",
        "colophon": getattr(row, "colophon", "") or "",
        "sidebar_widgets": parse_sidebar_widgets(row.sidebar_widgets_json),
        "media_assets": media_assets,
        "is_builtin": row.is_builtin,
        "story_count": len(ordered_stories),
        "total_words": total_words,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }
    if include_stories:
        payload["stories"] = [serialize_story(s) for s in ordered_stories]
    return payload


def seed_scoop_starter_issue(db: Session, force: bool = False) -> None:
    """Seed one starter CogWorks Dispatch issue idempotently if Scoop is empty."""
    existing = db.scalars(select(ScoopIssue).limit(1)).first()
    if existing and not force:
        return
    if force:
        for row in db.scalars(select(ScoopIssue)).all():
            for st in row.stories:
                delete_story_image_file(st.image_rel_path)
            db.delete(row)
        db.commit()

    today_label = datetime.now(timezone.utc).strftime("%B %d, %Y")
    issue = ScoopIssue(
        masthead="The CogWorks Dispatch",
        tagline="Student Voices, Longform Essays & Practical Dispatches",
        issue_label="Vol. 1 · Inaugural Edition",
        publish_date=today_label,
        format_style="newspaper",
        paper_theme="newsprint",
        accent_color="#b91c1c",
        editors_letter=(
            "Welcome to Scoop—your local publishing desk inside CogWorks. Pull standout essays directly from Inkwell, "
            "pair them with external reporting or illustrations, and print broadsheets, magazines, or crisp newsletters."
        ),
        is_builtin=True,
    )
    db.add(issue)
    db.flush()

    db.add_all(
        [
            ScoopStory(
                issue_id=issue.id,
                source_kind="external",
                slot="lead",
                position=0,
                kicker="EDITORIAL DESK",
                headline="From Classroom Notebook to Front-Page Broadsheet",
                subhead="How assembling essays into curated editions turns solitary writing drafts into voices worth reading aloud.",
                byline="Scoop Editorial Desk",
                dateline="COGWORKS STUDIO",
                pull_quote="When dispatches move from a grading folder into a shared broadsheet, writing becomes a public conversation.",
                body=_STARTER_STORY_1_BODY,
                word_count=_count_words(_STARTER_STORY_1_BODY),
            ),
            ScoopStory(
                issue_id=issue.id,
                source_kind="external",
                slot="feature",
                position=1,
                kicker="CRAFT & LAYOUT",
                headline="Three Rules for Sharp Headlines, Decks & Pull Quotes",
                subhead="Design hierarchy works best when every story earns its space—whether on warm newsprint or digital dark stock.",
                byline="Managing Editor",
                dateline="NEWSROOM GUIDE",
                pull_quote="A strong headline earns attention without spoiling the payoff; a crisp deck tells readers why the piece matters now.",
                body=_STARTER_STORY_2_BODY,
                word_count=_count_words(_STARTER_STORY_2_BODY),
            ),
        ]
    )
    db.commit()


def list_inkwell_candidates(
    db: Session,
    assignment_id: Optional[int] = None,
    q: str = "",
) -> dict[str, Any]:
    """Return available Inkwell assignments and essay submissions for pulling into Scoop."""
    assignments = db.scalars(
        select(InkwellAssignment).order_by(InkwellAssignment.id.desc())
    ).all()
    stmt = select(InkwellSubmission).order_by(InkwellSubmission.id.desc())
    if assignment_id is not None:
        stmt = stmt.where(InkwellSubmission.assignment_id == assignment_id)
    subs = db.scalars(stmt).all()

    needle = (q or "").strip().lower()
    if needle:
        subs = [
            s
            for s in subs
            if needle in (s.title or "").lower()
            or needle in (s.student_name or "").lower()
            or needle in (s.assignment_name or "").lower()
            or needle in (s.class_period or "").lower()
            or needle in (s.essay_text or "").lower()
        ]

    return {
        "assignments": [
            {
                "id": a.id,
                "name": a.name,
                "grade_level": a.grade_level,
                "class_period": a.class_period,
            }
            for a in assignments
        ],
        "submissions": [
            {
                "id": s.id,
                "title": s.title or "Untitled Essay",
                "student_name": normalize_byline(s.student_name or ""),
                "class_period": s.class_period or "",
                "assignment_id": s.assignment_id,
                "assignment_name": s.assignment_name or "",
                "grade_level": s.grade_level or "",
                "word_count": s.word_count or _count_words(s.essay_text),
                "overall_score": round(float(s.overall_score or 0.0), 1),
                "letter_grade": s.letter_grade or "",
                "summary": s.summary or "",
                "excerpt": re.sub(r"\s+", " ", (s.essay_text or "").strip())[:260],
                "created_at": s.created_at.isoformat() if s.created_at else None,
            }
            for s in subs
        ],
    }


def import_inkwell_submissions(
    db: Session,
    issue: ScoopIssue,
    submission_ids: list[int],
    slot: str = "feature",
    kicker: str = "",
    clean_headers: bool = True,
) -> list[ScoopStory]:
    """Import selected Inkwell essays into a Scoop issue using normalized bylines and optional header cleanup."""
    clean_slot = slot if slot in ALLOWED_SLOTS else "feature"
    existing_count = len(issue.stories or [])
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    imported: list[ScoopStory] = []

    for idx, sub_id in enumerate(submission_ids):
        sub = db.get(InkwellSubmission, int(sub_id))
        if not sub or not (sub.essay_text or "").strip():
            continue
        assigned_slot = "lead" if (existing_count == 0 and idx == 0) else clean_slot
        byline = normalize_byline(sub.student_name or "")
        dateline = (sub.class_period or sub.assignment_name or sub.grade_level or "").strip()[:120]
        headline = (sub.title or "Untitled Essay").strip()[:240]
        raw_body = (sub.essay_text or "").strip()
        cleaned_body = (
            clean_classroom_header(raw_body, student_name=sub.student_name or "", title=headline)
            if clean_headers
            else raw_body
        )
        story_kicker = (
            kicker.strip()[:80]
            or (sub.assignment_name.strip().upper()[:40] if sub.assignment_name else "ESSAY")
        )
        story = ScoopStory(
            issue_id=issue.id,
            source_kind="inkwell",
            inkwell_submission_id=sub.id,
            slot=assigned_slot,
            position=next_pos,
            kicker=story_kicker,
            headline=headline,
            subhead=(sub.summary or "").strip()[:320],
            byline=byline,
            dateline=dateline,
            pull_quote=extract_starter_pull_quote(cleaned_body),
            body=cleaned_body,
            word_count=_count_words(cleaned_body),
        )
        db.add(story)
        imported.append(story)
        next_pos += 1

    if imported:
        issue.updated_at = datetime.now(timezone.utc)
        db.commit()
        for s in imported:
            db.refresh(s)
    return imported


def duplicate_issue_record(db: Session, source: ScoopIssue) -> ScoopIssue:
    """Clone an edition and all its stories/artwork independently so either copy can be edited or deleted safely."""
    base_label = (source.issue_label or "Vol. 1").strip()
    copy_label = base_label if base_label.endswith("(Copy)") else f"{base_label} (Copy)"
    clone = ScoopIssue(
        masthead=source.masthead,
        tagline=source.tagline,
        issue_label=copy_label[:80],
        publish_date=source.publish_date,
        format_style=source.format_style,
        paper_theme=source.paper_theme,
        accent_color=source.accent_color,
        font_scale=source.font_scale if source.font_scale in ALLOWED_FONT_SCALES else "standard",
        editors_letter=source.editors_letter,
        sidebar_widgets_json=source.sidebar_widgets_json or "[]",
        colophon=getattr(source, "colophon", "") or "",
        is_builtin=False,
    )
    db.add(clone)
    db.flush()
    if getattr(source, "logo_rel_path", ""):
        logo_src = resolve_media_file(source.logo_rel_path)
        if logo_src and logo_src.is_file():
            try:
                clone.logo_rel_path = save_issue_logo_bytes(clone.id, logo_src.read_bytes())
            except Exception:
                clone.logo_rel_path = ""

    ordered = sorted(source.stories or [], key=lambda s: (s.position, s.id))
    for idx, src_story in enumerate(ordered):
        cloned_story = ScoopStory(
            issue_id=clone.id,
            source_kind=src_story.source_kind,
            inkwell_submission_id=src_story.inkwell_submission_id,
            slot=src_story.slot,
            position=idx,
            kicker=src_story.kicker,
            headline=src_story.headline,
            subhead=src_story.subhead,
            byline=src_story.byline,
            dateline=src_story.dateline,
            pull_quote=src_story.pull_quote,
            body=src_story.body,
            image_layout=src_story.image_layout if src_story.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner",
            image_caption=src_story.image_caption,
            image_credit=src_story.image_credit or "",
            image_fit=getattr(src_story, "image_fit", "cover") if getattr(src_story, "image_fit", "cover") in ALLOWED_IMAGE_FITS else "cover",
            image_position=getattr(src_story, "image_position", "center") if getattr(src_story, "image_position", "center") in ALLOWED_IMAGE_POSITIONS else "center",
            image_height=max(0, min(560, int(getattr(src_story, "image_height", 0) or 0))),
            col_span=2 if int(getattr(src_story, "col_span", 1) or 1) >= 2 else 1,
            box_height=max(0, min(1400, int(getattr(src_story, "box_height", 0) or 0))),
            page_break_before=bool(getattr(src_story, "page_break_before", False)),
            word_count=src_story.word_count or _count_words(src_story.body),
        )
        db.add(cloned_story)
        db.flush()
        if src_story.image_rel_path:
            img_path = resolve_media_file(src_story.image_rel_path)
            if img_path and img_path.is_file():
                try:
                    cloned_story.image_rel_path = save_story_image_bytes(cloned_story.id, img_path.read_bytes())
                    ensure_issue_media_asset(
                        db,
                        clone.id,
                        cloned_story.image_rel_path,
                        label=cloned_story.image_caption or cloned_story.headline,
                        credit=cloned_story.image_credit,
                        source_kind="story",
                    )
                except Exception:
                    cloned_story.image_rel_path = ""

    db.commit()
    db.refresh(clone)
    return clone


def polish_story_with_ai(
    db: Session,
    story: ScoopStory,
    mode: str = "headline_pack",
) -> tuple[dict[str, str], str]:
    """Use AI Managing Editor to sharpen headlines/pull-quote or copy-edit prose."""
    clean_mode = "copy_edit" if mode == "copy_edit" else "headline_pack"
    system_prompt = (
        "You are a seasoned newspaper and magazine Managing Editor. "
        "Return ONLY valid JSON with crisp, publication-grade journalism copy."
    )
    if clean_mode == "headline_pack":
        user_prompt = (
            f"Current Kicker: {story.kicker}\n"
            f"Current Headline: {story.headline}\n"
            f"Current Subhead: {story.subhead}\n"
            f"Author Byline: {story.byline}\n"
            f"Story Body:\n{story.body[:4500]}\n\n"
            "Return JSON ONLY:\n"
            "{\n"
            '  "kicker": "1-3 word uppercase section label",\n'
            '  "headline": "Sharp, accurate editorial headline (6-13 words)",\n'
            '  "subhead": "1-sentence dek explaining why this matters",\n'
            '  "pull_quote": "Memorable verbatim-style pull quote from the piece (12-26 words)",\n'
            '  "editor_note": "One sentence explaining the editorial improvement"\n'
            "}"
        )
    else:
        user_prompt = (
            f"Current Headline: {story.headline}\n"
            f"Author Byline: {story.byline}\n"
            f"Original Story:\n{story.body[:5500]}\n\n"
            "Lightly copy-edit for clarity, rhythm, and grammar WITHOUT changing the author's voice or facts.\n"
            "Return JSON ONLY:\n"
            "{\n"
            '  "kicker": "1-3 word uppercase section label",\n'
            '  "headline": "Sharp headline",\n'
            '  "subhead": "1-sentence dek",\n'
            '  "pull_quote": "Memorable pull quote",\n'
            '  "body": "Polished multi-paragraph story preserving paragraphs with \\n\\n",\n'
            '  "editor_note": "Summary of copy edits made"\n'
            "}"
        )

    try:
        raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.3)
        parsed = _extract_json_dict(raw)
        suggestion = {
            "kicker": str(parsed.get("kicker") or story.kicker).strip().upper()[:80],
            "headline": str(parsed.get("headline") or story.headline).strip()[:240],
            "subhead": str(parsed.get("subhead") or story.subhead).strip()[:320],
            "pull_quote": str(parsed.get("pull_quote") or story.pull_quote or extract_starter_pull_quote(story.body)).strip()[:320],
            "editor_note": str(parsed.get("editor_note") or "Polished for publication.").strip()[:280],
        }
        if clean_mode == "copy_edit" and str(parsed.get("body") or "").strip():
            suggestion["body"] = str(parsed["body"]).strip()
        return suggestion, model_used
    except AiUnavailableError:
        raise
    except Exception:
        fallback = {
            "kicker": (story.kicker or "FEATURE").upper()[:80],
            "headline": story.headline,
            "subhead": story.subhead or extract_starter_pull_quote(story.body)[:180],
            "pull_quote": story.pull_quote or extract_starter_pull_quote(story.body),
            "editor_note": "Kept existing headline and extracted a clean pull quote.",
        }
        if clean_mode == "copy_edit":
            fallback["body"] = story.body
        return fallback, "local-fallback"


def draft_editors_letter(db: Session, issue: ScoopIssue) -> tuple[str, str]:
    """Generate a cohesive Editor's Letter introducing every story in the current edition."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    if not ordered:
        raise ValueError("Add at least one story before drafting an Editor's Letter.")

    lineup = "\n".join(
        f"- [{s.slot.upper()}] {s.headline} by {s.byline}: {s.subhead or s.body[:140]}"
        for s in ordered[:10]
    )
    prompt = (
        f"Publication Masthead: {issue.masthead}\n"
        f"Format: {issue.format_style.title()} ({issue.issue_label})\n"
        f"Stories in this issue:\n{lineup}\n\n"
        "Write a warm, engaging 2-paragraph Editor's Letter (100-150 words total) welcoming readers to this edition and weaving together the stories naturally. "
        "Return plain prose paragraphs only."
    )
    letter, model_used = generate_text(
        db,
        "You are the Editor-in-Chief writing a crisp welcome note for readers.",
        prompt,
        temperature=0.4,
    )
    return letter.strip(), model_used


def draft_story_from_headline(
    db: Session,
    issue: ScoopIssue,
    headline: str,
    target_words: int = 300,
    slot: str = "feature",
    kicker: str = "",
    subhead: str = "",
    angle_notes: str = "",
) -> tuple[dict[str, Any], str]:
    """Generate a full publication-ready story draft in Scoop based on a headline and target word length."""
    clean_headline = headline.strip()[:240]
    if not clean_headline:
        raise ValueError("Enter a headline before asking AI to write the story.")
    clamped_words = max(60, min(1800, int(target_words or 300)))
    clean_slot = slot if slot in ALLOWED_SLOTS else "feature"

    system_prompt = (
        "You are an experienced feature journalist writing clean, vivid, publication-ready copy for a local print "
        "newspaper, magazine, or newsletter. Write concrete, readable multi-paragraph journalism and return ONLY valid JSON."
    )
    user_prompt = (
        f"Publication Masthead: {issue.masthead} ({issue.format_style.title()} format)\n"
        f"Story Slot: {clean_slot.upper()}\n"
        f"Headline: {clean_headline}\n"
        + (f"Existing Kicker: {kicker.strip()}\n" if kicker.strip() else "")
        + (f"Existing Subhead: {subhead.strip()}\n" if subhead.strip() else "")
        + (f"Angle / Notes: {angle_notes.strip()}\n" if angle_notes.strip() else "")
        + f"Target Body Length: ~{clamped_words} words (stay reasonably close to this word count; separate paragraphs with \\n\\n).\n\n"
        "Return JSON ONLY:\n"
        "{\n"
        '  "kicker": "1-3 word uppercase section label",\n'
        '  "subhead": "1 crisp deck sentence",\n'
        '  "dateline": "Optional short uppercase location/desk tag",\n'
        '  "pull_quote": "1 compelling pull quote line from the article",\n'
        '  "body": "Multi-paragraph article text separated by \\n\\n"\n'
        "}"
    )

    raw, model_used = generate_text(db, system_prompt, user_prompt, temperature=0.55)
    try:
        parsed = _extract_json_dict(raw)
        body = str(parsed.get("body") or "").strip()
        if not body:
            body = raw.strip()
        draft = {
            "kicker": str(parsed.get("kicker") or kicker or "DISPATCH").strip().upper()[:80],
            "subhead": str(parsed.get("subhead") or subhead).strip()[:320],
            "dateline": str(parsed.get("dateline") or "").strip().upper()[:120],
            "pull_quote": str(parsed.get("pull_quote") or extract_starter_pull_quote(body)).strip()[:320],
            "body": body,
            "word_count": _count_words(body),
        }
    except Exception:
        body = (raw or "").strip()
        draft = {
            "kicker": (kicker or "DISPATCH").strip().upper()[:80],
            "subhead": subhead.strip()[:320],
            "dateline": "",
            "pull_quote": extract_starter_pull_quote(body),
            "body": body,
            "word_count": _count_words(body),
        }
    return draft, model_used


def _call_gemini_image_api(
    db: Session,
    full_prompt: str,
    aspect_ratio: str = "16:9",
    mime_type: str = "image/jpeg",
    empty_msg: str = "Configure a Gemini API key in AI Settings to generate editorial artwork.",
) -> bytes:
    """Shared Gemini Nano Banana 2.1 image generation call returning raw decoded image bytes."""
    cfg = get_ai_config(db, include_secret=True)
    api_key = (cfg.get("gemini_api_key") or "").strip()
    if not api_key:
        raise AiUnavailableError(empty_msg)

    try:
        resp = requests.post(
            "https://generativelanguage.googleapis.com/v1beta/interactions",
            headers={
                "x-goog-api-key": api_key,
                "Content-Type": "application/json",
                "Api-Revision": "2026-05-20",
            },
            json={
                "model": IMAGE_MODEL,
                "input": [{"type": "text", "text": full_prompt}],
                "response_format": {
                    "type": "image",
                    "mime_type": mime_type,
                    "aspect_ratio": aspect_ratio,
                    "image_size": "1K",
                },
            },
            timeout=120,
        )
        resp.encoding = "utf-8"
    except Exception as exc:
        raise AiUnavailableError(f"Gemini image request failed: {_sanitize_error(exc, api_key)}") from exc

    if resp.status_code != 200:
        raise AiUnavailableError(
            f"Gemini image generation returned HTTP {resp.status_code}: {_sanitize_error(resp.text, api_key)}"
        )

    body = resp.json()
    b64 = ""
    out_img = body.get("output_image")
    if isinstance(out_img, dict) and out_img.get("data"):
        b64 = str(out_img["data"])
    if not b64:
        for step in body.get("steps") or []:
            if not isinstance(step, dict) or step.get("type") != "model_output":
                continue
            for part in step.get("content") or []:
                if isinstance(part, dict) and part.get("type") == "image" and part.get("data"):
                    b64 = str(part["data"])
    if not b64:
        raise AiUnavailableError("Gemini Nano Banana returned no image data.")

    return base64.b64decode(b64)


def generate_story_illustration(
    db: Session,
    story: ScoopStory,
    custom_prompt: str = "",
    style_hint: str = "",
) -> str:
    """Generate an on-demand editorial illustration with Gemini Nano Banana 2.1 and cache as JPEG."""
    issue_fmt = story.issue.format_style if story.issue else "newspaper"
    default_style = {
        "newspaper": "classic New Yorker & broadsheet editorial pen-and-ink woodcut print with subtle warm halftone shading",
        "magazine": "rich modern magazine editorial illustration, painterly depth, atmospheric composition",
        "newsletter": "crisp minimalist vector-inspired editorial spot illustration with clean geometric lighting",
    }.get(issue_fmt, "rich editorial print illustration")

    chosen_style = style_hint.strip() or default_style
    subject = (
        custom_prompt.strip()
        or f"Editorial illustration capturing the central theme of: '{story.headline}'. {story.subhead or story.body[:280]}"
    )
    full_prompt = (
        f"{subject}\n\n"
        f"Art direction: {chosen_style}. Strictly no text, no letters, no newspaper words, no watermarks inside the artwork."
    )

    raw_bytes = _call_gemini_image_api(db, full_prompt, aspect_ratio="16:9", mime_type="image/jpeg")
    old_rel = story.image_rel_path
    rel_path = save_story_image_bytes(story.id, raw_bytes)
    safe_delete_scoop_image_file(db, old_rel)
    return rel_path


def generate_issue_logo(
    db: Session,
    issue: ScoopIssue,
    custom_prompt: str = "",
) -> str:
    """Generate an editorial publication crest/emblem for a Scoop masthead."""
    subject = custom_prompt.strip() or f"minimalist publication emblem and editorial crest inspired by '{issue.masthead}'"
    full_prompt = (
        f"{subject}\n\n"
        "Clean timeless newspaper/magazine colophon seal or crest mark on an ivory background, crisp vector engraving feel. "
        "Strictly no text, no letters, no words, no numbers inside the emblem."
    )
    raw_bytes = _call_gemini_image_api(
        db,
        full_prompt,
        aspect_ratio="1:1",
        mime_type="image/png",
        empty_msg="Configure a Gemini API key in AI Settings to generate a publication logo.",
    )
    old_rel = getattr(issue, "logo_rel_path", "") or ""
    rel_path = save_issue_logo_bytes(issue.id, raw_bytes)
    safe_delete_scoop_image_file(db, old_rel)
    return rel_path


def _image_to_data_uri(rel_path: str) -> str:
    """Encode a cached local image as an inline data URI for standalone HTML export."""
    path = resolve_media_file(rel_path)
    if not path:
        return ""
    try:
        raw = path.read_bytes()
        mime = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
        return f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}"
    except OSError:
        return ""


_BOLD_RE = re.compile(r"\*\*(.+?)\*\*")
_ITALIC_RE = re.compile(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)")


def _render_inline_rich_html(text: str) -> str:
    """Escape HTML first, then convert lightweight **bold**, *italic*, and newlines safely."""
    escaped = html.escape(text or "")
    escaped = _BOLD_RE.sub(r"<strong>\1</strong>", escaped)
    escaped = _ITALIC_RE.sub(r"<em>\1</em>", escaped)
    return escaped.replace("\n", "<br/>")


def render_rich_body_html(
    body: str,
    dateline_prefix: str = "",
    email_palette: Optional[dict[str, str]] = None,
) -> str:
    """Render plain text + lightweight Markdown (## heading, - bullets, > quote, --- rule, **bold**, *italic*)."""
    blocks = [b.strip() for b in re.split(r"\n\s*\n", body or "") if b.strip()]
    if not blocks:
        return ""

    out: list[str] = []
    dateline_used = False
    for blk in blocks:
        lines = [ln.rstrip() for ln in blk.splitlines() if ln.strip()]
        if not lines:
            continue
        if len(lines) == 1 and lines[0].strip() in {"---", "***", "___"}:
            if email_palette:
                out.append(f'<hr style="border:0;border-top:1px solid {email_palette["rule"]};margin:14px 0;" />')
            else:
                out.append('<hr class="body-rule" />')
            continue

        if len(lines) == 1 and re.match(r"^#{2,3}\s+", lines[0].strip()):
            heading_txt = re.sub(r"^#{2,3}\s+", "", lines[0].strip())
            if email_palette:
                out.append(
                    f'<h3 style="margin:14px 0 4px;font-size:17px;line-height:1.25;color:{email_palette["ink"]};">'
                    f"{_render_inline_rich_html(heading_txt)}</h3>"
                )
            else:
                out.append(f'<h3 class="body-subhead">{_render_inline_rich_html(heading_txt)}</h3>')
            continue

        if all(re.match(r"^[-*]\s+", ln.strip()) for ln in lines):
            items_html = "".join(
                f'<li style="margin:3px 0;">{_render_inline_rich_html(re.sub(r"^[-*]\s+", "", ln.strip()))}</li>'
                if email_palette
                else f"<li>{_render_inline_rich_html(re.sub(r'^[-*]\s+', '', ln.strip()))}</li>"
                for ln in lines
            )
            if email_palette:
                out.append(
                    f'<ul style="margin:10px 0 0;padding-left:20px;font-size:15px;line-height:1.65;color:{email_palette["ink"]};">'
                    f"{items_html}</ul>"
                )
            else:
                out.append(f'<ul class="body-list">{items_html}</ul>')
            continue

        if all(ln.strip().startswith(">") for ln in lines):
            quote_txt = "\n".join(re.sub(r"^>\s?", "", ln.strip()) for ln in lines)
            if email_palette:
                out.append(
                    f'<blockquote style="margin:12px 0;padding:8px 14px;border-left:3px solid {email_palette["accent"]};'
                    f'background:{email_palette["box_bg"]};font-style:italic;font-size:15px;color:{email_palette["ink"]};">'
                    f"{_render_inline_rich_html(quote_txt)}</blockquote>"
                )
            else:
                out.append(f'<blockquote class="inline-quote">{_render_inline_rich_html(quote_txt)}</blockquote>')
            continue

        prefix = ""
        if dateline_prefix and not dateline_used:
            prefix = dateline_prefix
            dateline_used = True

        if email_palette:
            out.append(
                f'<p style="margin:10px 0 0;font-size:15px;line-height:1.65;color:{email_palette["ink"]};">'
                f"{prefix}{_render_inline_rich_html(blk)}</p>"
            )
        else:
            out.append(f"<p>{prefix}{_render_inline_rich_html(blk)}</p>")

    return "".join(out)


def _render_paragraphs_html(body: str) -> str:
    return render_rich_body_html(body)


def render_issue_html(
    issue: ScoopIssue,
    standalone: bool = True,
    paper: str = "letter",
    ink: str = "white",
    margins: str = "standard",
    flow: str = "continuous",
) -> str:
    """Render a Scoop issue into standalone Print/PDF-ready HTML with paper, ink, margin & pagination controls."""
    paper = paper if paper in ALLOWED_PRINT_PAPERS else "letter"
    ink = ink if ink in ALLOWED_PRINT_INKS else "white"
    margins = margins if margins in ALLOWED_PRINT_MARGINS else "standard"
    flow = flow if flow in ALLOWED_PRINT_FLOWS else "continuous"

    theme_palette = {
        "newsprint": {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"},
        "cream": {"bg": "#faf7f0", "card": "#f2ede2", "ink": "#1e293b", "muted": "#64748b", "rule": "#dfd8c8"},
        "dark": {"bg": "#0b1120", "card": "#111a2e", "ink": "#e2e8f0", "muted": "#94a3b8", "rule": "#26334d"},
    }.get(issue.paper_theme, {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"})

    accent = issue.accent_color or "#b91c1c"
    if not re.match(r"^#[0-9a-fA-F]{6}$", accent):
        accent = "#b91c1c"

    font_scale = issue.font_scale if issue.font_scale in ALLOWED_FONT_SCALES else "standard"
    body_px = {"compact": "13px", "standard": "15px", "large": "17.5px"}[font_scale]
    body_pt = {"compact": "9.5pt", "standard": "10.5pt", "large": "12pt"}[font_scale]
    line_h = {"compact": "1.5", "standard": "1.62", "large": "1.74"}[font_scale]

    page_size_css = {"letter": "letter", "a4": "A4", "letter_landscape": "letter landscape"}[paper]
    margin_val = {"narrow": "0.4in", "standard": "0.6in", "wide": "0.85in"}[margins]

    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    lead = next(
        (s for s in ordered if s.slot == "lead"),
        next((s for s in ordered if s.slot not in {"photo", "section"}), ordered[0] if ordered else None),
    )
    others = [s for s in ordered if lead is None or s.id != lead.id]
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)
    colophon_text = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    logo_rel = getattr(issue, "logo_rel_path", "") or ""
    logo_src = _image_to_data_uri(logo_rel) if (standalone and logo_rel) else (f"/api/factories/scoop/media/{Path(logo_rel).name}" if logo_rel else "")
    logo_html = (
        f'<div class="masthead-logo-wrap"><img src="{logo_src}" alt="{html.escape(issue.masthead)} logo" class="masthead-logo" /></div>'
        if logo_src
        else ""
    )

    def img_block(story: ScoopStory) -> tuple[str, str]:
        if not story.image_rel_path:
            return "", "banner"
        src = _image_to_data_uri(story.image_rel_path) if standalone else f"/api/factories/scoop/media/{Path(story.image_rel_path).name}"
        if not src:
            return "", "banner"
        layout = story.image_layout if story.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner"
        fit = getattr(story, "image_fit", "cover")
        fit = fit if fit in ALLOWED_IMAGE_FITS else "cover"
        pos = getattr(story, "image_position", "center")
        pos = pos if pos in ALLOWED_IMAGE_POSITIONS else "center"
        pos_css = {"top": "50% 0%", "center": "50% 50%", "bottom": "50% 100%"}[pos]
        img_h = max(0, min(560, int(getattr(story, "image_height", 0) or 0)))
        style_parts = [f"object-fit: {fit}", f"object-position: {pos_css}"]
        if img_h >= 120:
            style_parts.append(f"height: {img_h}px")
            style_parts.append("max-height: none")
        if fit == "contain":
            style_parts.append("background: var(--card)")
        img_style = "; ".join(style_parts) + ";"
        cap_parts: list[str] = []
        if story.image_caption:
            cap_parts.append(html.escape(story.image_caption))
        if story.image_credit:
            cap_parts.append(f'<span class="img-credit">Credit: {html.escape(story.image_credit)}</span>')
        cap = f"<figcaption>{' · '.join(cap_parts)}</figcaption>" if cap_parts else ""
        fig_cls = f"story-fig fig-{layout}"
        return f'<figure class="{fig_cls}"><img src="{src}" alt="{html.escape(story.headline)}" style="{img_style}" />{cap}</figure>', layout

    def story_html(story: ScoopStory, is_lead: bool = False) -> str:
        kicker = f'<div class="kicker">{html.escape(story.kicker)}</div>' if story.kicker else ""
        fig_markup, fig_layout = img_block(story)
        cls = "story lead-story" if is_lead else f"story slot-{html.escape(story.slot)}"
        if not is_lead and int(getattr(story, "col_span", 1) or 1) >= 2:
            cls += " story-span-2"
        if fig_layout in {"float_left", "float_right"}:
            cls += " has-float-fig"
        box_h = max(0, min(1400, int(getattr(story, "box_height", 0) or 0)))
        box_style = f' style="min-height: {box_h}px;"' if box_h > 0 else ""
        pb_attr = ' data-page-break="true"' if bool(getattr(story, "page_break_before", False)) else ""

        if story.slot == "section":
            sub_sec = f'<div class="section-sub">{html.escape(story.subhead)}</div>' if story.subhead else ""
            return f"""
        <section class="section-divider story-span-2"{pb_attr}>
          {kicker}
          <h2>{html.escape(story.headline)}</h2>
          {sub_sec}
        </section>
        """

        if story.slot == "photo":
            show_title = bool(
                (story.headline or "").strip()
                and (story.headline or "").strip() != (story.image_caption or "").strip()
            )
            photo_title = f'<h3 class="photo-title">{html.escape(story.headline)}</h3>' if show_title else ""
            return f"""
        <article class="{cls}"{pb_attr}{box_style}>
          {kicker}
          {photo_title}
          {fig_markup}
        </article>
        """

        subhead = f'<p class="subhead">{html.escape(story.subhead)}</p>' if story.subhead else ""
        dateline = f'<span class="dateline">{html.escape(story.dateline)}</span> — ' if story.dateline else ""
        pq = f'<blockquote class="pull-quote">{html.escape(story.pull_quote)}</blockquote>' if story.pull_quote else ""
        meta = f'<div class="byline">By <strong>{html.escape(story.byline)}</strong> · {story.word_count or _count_words(story.body)} words</div>'
        body_markup = render_rich_body_html(story.body or "", dateline_prefix=dateline)
        banner_fig = fig_markup if fig_layout == "banner" else ""
        inline_fig = fig_markup if fig_layout in {"float_left", "float_right"} else ""
        bottom_fig = fig_markup if fig_layout == "bottom" else ""
        return f"""
        <article class="{cls}"{pb_attr}{box_style}>
          <div class="story-header">
            {kicker}
            <h2>{html.escape(story.headline)}</h2>
            {subhead}
            {meta}
          </div>
          {banner_fig}
          {pq}
          <div class="story-body">{inline_fig}{body_markup}</div>
          {bottom_fig}
        </article>
        """

    letter_html = ""
    if (issue.editors_letter or "").strip():
        letter_html = f"""
        <section class="editors-note">
          <div class="kicker">FROM THE EDITOR</div>
          {_render_paragraphs_html(issue.editors_letter)}
        </section>
        """

    widgets_html = ""
    if widgets:
        cards: list[str] = []
        for w in widgets:
            kind = w["kind"]
            if kind == "quote":
                quote_line = w["items"][0] if w["items"] else w["title"]
                attr = f'<div class="widget-attr">— {html.escape(w["items"][1])}</div>' if len(w["items"]) > 1 else ""
                cards.append(
                    f'<aside class="widget-card widget-quote"><div class="kicker">{html.escape(w["title"])}</div>'
                    f'<blockquote>&ldquo;{html.escape(quote_line)}&rdquo;</blockquote>{attr}</aside>'
                )
            else:
                lis = "".join(f"<li>{html.escape(it)}</li>" for it in w["items"])
                cards.append(
                    f'<aside class="widget-card widget-{html.escape(kind)}"><div class="kicker">{html.escape(w["title"])}</div>'
                    f'<ul>{lis}</ul></aside>'
                )
        widgets_html = f'<section class="widgets-grid">{"".join(cards)}</section>'

    if issue.format_style == "newsletter":
        toc_items = "".join(
            f"<li><strong>{html.escape(s.headline)}</strong> — <span>{html.escape(s.byline)}</span></li>"
            for s in ordered
            if s.slot not in {"section", "photo"}
        )
        toc_html = f'<section class="toc"><h3>In This Issue</h3><ol>{toc_items}</ol></section>' if ordered else ""
        body_sections = toc_html + letter_html + widgets_html + "".join(story_html(s, i == 0) for i, s in enumerate(ordered))
        wrap_cls = f"edition edition-newsletter scale-{font_scale}"
    elif issue.format_style == "magazine":
        lead_markup = story_html(lead, True) if lead else ""
        grid_markup = f'<div class="mag-grid">{"".join(story_html(s, False) for s in others)}</div>' if others else ""
        body_sections = letter_html + widgets_html + lead_markup + grid_markup
        wrap_cls = f"edition edition-magazine scale-{font_scale}"
    else:
        lead_markup = story_html(lead, True) if lead else ""
        grid_markup = f'<div class="news-grid">{"".join(story_html(s, False) for s in others)}</div>' if others else ""
        body_sections = letter_html + widgets_html + lead_markup + grid_markup
        wrap_cls = f"edition edition-newspaper scale-{font_scale}"

    print_masthead = html.escape(issue.masthead.replace('"', "'"))
    print_label = html.escape(issue.issue_label.replace('"', "'"))

    initial_page_rule = f"""
    @page {{
      size: {page_size_css};
      margin: {margin_val};
      @top-left {{
        content: "{print_masthead}";
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
      @top-right {{
        content: "{print_label}";
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
      @bottom-center {{
        content: "Page " counter(page) " of " counter(pages);
        font-family: system-ui, sans-serif;
        font-size: 8.5pt;
        color: #64748b;
      }}
    }}"""

    booklet_href = f"/api/factories/scoop/issues/{issue.id}/export/booklet"

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(issue.masthead)} — {html.escape(issue.issue_label)}</title>
  <style>
    :root {{
      --stock-bg: {theme_palette["bg"]};
      --stock-card: {theme_palette["card"]};
      --stock-ink: {theme_palette["ink"]};
      --stock-muted: {theme_palette["muted"]};
      --stock-rule: {theme_palette["rule"]};
      --bg: var(--stock-bg);
      --card: var(--stock-card);
      --ink: var(--stock-ink);
      --muted: var(--stock-muted);
      --rule: var(--stock-rule);
      --accent: {accent};
      --body-size: {body_px};
      --body-pt: {body_pt};
      --body-lh: {line_h};
      --sheet-pad: {margin_val};
    }}
    body[data-ink="white"] {{
      --bg: #ffffff;
      --card: #f8fafc;
      --ink: #111827;
      --muted: #4b5563;
      --rule: #cbd5e1;
    }}
    body[data-ink="bw"] {{
      --bg: #ffffff;
      --card: #f3f4f6;
      --ink: #000000;
      --muted: #374151;
      --rule: #9ca3af;
      --accent: #111111;
    }}
    body[data-margins="narrow"] {{ --sheet-pad: 0.4in; }}
    body[data-margins="standard"] {{ --sheet-pad: 0.6in; }}
    body[data-margins="wide"] {{ --sheet-pad: 0.85in; }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background: #0f172a;
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      font-size: var(--body-size);
      line-height: var(--body-lh);
    }}
    .toolbar {{
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      background: rgba(15, 23, 42, 0.96);
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      border-bottom: 1px solid #334155;
    }}
    .toolbar-controls {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }}
    .ctrl-label {{
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #94a3b8;
      font-weight: 600;
    }}
    .ctrl-select {{
      background: #020617;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 4px 8px;
      font-size: 12px;
      font-weight: 600;
    }}
    .toolbar-link {{
      color: #fde68a;
      border: 1px solid rgba(245, 158, 11, 0.45);
      background: rgba(245, 158, 11, 0.14);
      border-radius: 8px;
      padding: 6px 11px;
      font-weight: 700;
      text-decoration: none;
    }}
    .toolbar-link:hover {{ background: rgba(245, 158, 11, 0.24); }}
    .print-tip {{
      color: #94a3b8;
      font-size: 11px;
    }}
    .print-btn {{
      background: var(--accent);
      color: #fff;
      border: 0;
      border-radius: 8px;
      padding: 7px 14px;
      font-weight: 700;
      cursor: pointer;
    }}
    .edition {{
      background: var(--bg);
      width: 8.5in;
      max-width: calc(100vw - 24px);
      min-height: 11in;
      margin: 22px auto 48px;
      padding: var(--sheet-pad);
      border-radius: 6px;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.45);
    }}
    body[data-paper="a4"] .edition {{ width: 210mm; min-height: 297mm; }}
    body[data-paper="letter_landscape"] .edition {{ width: 11in; min-height: 8.5in; }}
    .edition-newsletter {{ max-width: 720px; }}
    .masthead {{
      text-align: center;
      border-bottom: 4px double var(--ink);
      padding-bottom: 12px;
      margin-bottom: 18px;
      break-inside: avoid;
      break-after: avoid;
    }}
    .edition-magazine .masthead {{ border-bottom: 3px solid var(--accent); text-align: left; }}
    .masthead-logo-wrap {{ margin-bottom: 8px; }}
    .masthead-logo {{ max-height: 64px; max-width: 180px; object-fit: contain; display: inline-block; }}
    .masthead h1 {{
      margin: 0;
      font-size: clamp(2rem, 4.2vw, 3.2rem);
      letter-spacing: -0.02em;
      line-height: 1.05;
    }}
    .tagline {{ color: var(--muted); font-style: italic; margin: 6px 0 10px; font-size: 0.98rem; }}
    .folio {{
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      border-top: 1px solid var(--rule);
      padding-top: 8px;
      font-family: system-ui, sans-serif;
      font-size: 10.5px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }}
    .editors-note, .toc {{
      background: var(--card);
      border-left: 4px solid var(--accent);
      padding: 12px 16px;
      margin-bottom: 18px;
      border-radius: 5px;
      break-inside: avoid;
    }}
    .widgets-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 12px;
      margin-bottom: 18px;
      break-inside: avoid;
    }}
    .widget-card {{
      background: var(--card);
      border-top: 3px solid var(--accent);
      border-radius: 5px;
      padding: 10px 12px;
      break-inside: avoid;
    }}
    .widget-card ul {{ margin: 5px 0 0; padding-left: 16px; font-size: 0.92em; }}
    .widget-card blockquote {{ margin: 5px 0 0; font-style: italic; font-size: 1em; }}
    .widget-attr {{ font-family: system-ui, sans-serif; font-size: 10.5px; color: var(--muted); margin-top: 4px; }}
    .kicker {{
      font-family: system-ui, sans-serif;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 3px;
    }}
    .story {{ margin-bottom: 22px; padding-bottom: 16px; border-bottom: 1px solid var(--rule); }}
    .story-header {{ break-inside: avoid; break-after: avoid; page-break-after: avoid; }}
    .story-body {{ display: flow-root; }}
    .story-body p {{ margin: 0 0 0.72em; orphans: 3; widows: 3; }}
    .story-body .body-subhead {{ font-family: system-ui, sans-serif; font-size: 1.04em; font-weight: 800; margin: 14px 0 5px; color: var(--ink); break-after: avoid; }}
    .story-body .body-list {{ margin: 0 0 0.8em; padding-left: 20px; }}
    .story-body .body-list li {{ margin: 3px 0; }}
    .story-body .inline-quote {{ margin: 10px 0; padding: 7px 12px; border-left: 3px solid var(--accent); background: var(--card); font-style: italic; break-inside: avoid; }}
    .story-body .body-rule {{ border: 0; border-top: 1px solid var(--rule); margin: 14px 0; }}
    .section-divider {{
      grid-column: 1 / -1;
      column-span: all;
      border-top: 3px double var(--accent);
      border-bottom: 1px solid var(--rule);
      padding: 10px 4px;
      margin: 14px 0 10px;
      text-align: center;
      break-after: avoid;
      page-break-after: avoid;
    }}
    .section-divider h2 {{ margin: 2px 0 0; font-size: 1.25rem; letter-spacing: 0.04em; text-transform: uppercase; }}
    .section-divider .section-sub {{ font-style: italic; color: var(--muted); font-size: 0.9rem; margin-top: 3px; }}
    .lead-story h2 {{ font-size: clamp(1.65rem, 2.8vw, 2.35rem); line-height: 1.12; margin: 4px 0 7px; }}
    .story h2 {{ font-size: 1.35rem; line-height: 1.18; margin: 4px 0 7px; break-after: avoid; }}
    .subhead {{ font-size: 1.02rem; color: var(--muted); margin: 0 0 8px; font-style: italic; }}
    .byline {{
      font-family: system-ui, sans-serif;
      font-size: 11.5px;
      color: var(--muted);
      margin-bottom: 10px;
    }}
    .dateline {{ font-family: system-ui, sans-serif; font-weight: 700; font-size: 11.5px; letter-spacing: 0.05em; text-transform: uppercase; }}
    .pull-quote {{
      margin: 12px 0;
      padding: 9px 14px;
      border-left: 3px solid var(--accent);
      font-size: 1.08em;
      font-style: italic;
      background: var(--card);
      break-inside: avoid;
    }}
    .story-fig {{ margin: 12px 0; break-inside: avoid; }}
    .story-fig img {{ width: 100%; max-height: 360px; object-fit: cover; border-radius: 5px; display: block; }}
    .slot-photo .photo-title {{ font-size: 1.05rem; margin: 2px 0 6px; }}
    .slot-photo figure img {{ width: 100%; height: auto; max-height: 460px; object-fit: cover; border-radius: 4px; }}
    body[data-ink="bw"] .story-fig img {{ filter: grayscale(100%) contrast(1.06); }}
    .fig-float_left {{ float: left; width: 44%; margin: 4px 16px 8px 0; }}
    .fig-float_right {{ float: right; width: 44%; margin: 4px 0 8px 16px; }}
    .fig-float_left img, .fig-float_right img {{ max-height: 240px; }}
    .story-fig figcaption {{ font-family: system-ui, sans-serif; font-size: 10.5px; color: var(--muted); margin-top: 4px; }}
    .img-credit {{ font-style: italic; opacity: 0.9; }}
    .edition-newspaper .lead-story:not(.has-float-fig) .story-body {{ column-count: 2; column-gap: 24px; column-rule: 1px solid var(--rule); }}
    body[data-paper="letter_landscape"] .edition-newspaper .lead-story:not(.has-float-fig) .story-body {{ column-count: 3; }}
    .edition-magazine .lead-story .story-body p:first-of-type::first-letter {{
      float: left;
      font-size: 3.1rem;
      line-height: 0.85;
      padding-right: 7px;
      font-weight: 700;
      color: var(--accent);
    }}
    .news-grid {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }}
    body[data-paper="letter_landscape"] .news-grid {{ grid-template-columns: repeat(3, minmax(0, 1fr)); }}
    .mag-grid {{ display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px; }}
    .news-grid .story-span-2, .mag-grid .story-span-2 {{ grid-column: 1 / -1; }}
    .story[data-page-break="true"] {{ break-before: page; page-break-before: always; }}
    body[data-flow="story_per_page"] .story + .story,
    body[data-flow="story_per_page"] .news-grid > .story:first-child,
    body[data-flow="story_per_page"] .mag-grid > .story:first-child {{
      break-before: page;
      page-break-before: always;
    }}
    .colophon {{
      text-align: center;
      margin-top: 28px;
      font-family: system-ui, sans-serif;
      font-size: 10.5px;
      color: var(--muted);
    }}
    @media screen and (max-width: 720px) {{
      .edition {{ width: auto; min-height: auto; margin: 12px; padding: 20px; }}
      .edition-newspaper .lead-story .story-body {{ column-count: 1; }}
      .news-grid, .mag-grid {{ grid-template-columns: 1fr; }}
      .fig-float_left, .fig-float_right {{ float: none; width: 100%; margin: 12px 0; }}
    }}
    @media print {{
      body {{
        background: var(--bg);
        font-size: var(--body-pt);
      }}
      body[data-ink="tinted"] {{
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }}
      .toolbar {{ display: none !important; }}
      .edition {{
        padding: 0;
        margin: 0;
        width: 100% !important;
        max-width: 100% !important;
        min-height: 0 !important;
        box-shadow: none !important;
        border-radius: 0 !important;
      }}
      .story {{
        break-inside: auto;
        page-break-inside: auto;
        margin-bottom: 16pt;
        padding-bottom: 12pt;
        min-height: 0 !important;
        height: auto !important;
        overflow: visible !important;
      }}
      .story-span-2 {{ column-span: all; }}
      .story-fig img {{ max-height: 2.55in !important; height: auto !important; }}
      .fig-float_left img, .fig-float_right img {{ max-height: 1.9in !important; }}
      .news-grid {{
        display: block;
        column-count: 2;
        column-gap: 0.26in;
        column-rule: 0.75pt solid var(--rule);
      }}
      body[data-paper="letter_landscape"] .news-grid {{
        column-count: 3;
      }}
      .mag-grid {{
        display: block;
      }}
      body[data-paper="letter_landscape"] .mag-grid {{
        column-count: 2;
        column-gap: 0.28in;
      }}
      body[data-flow="story_per_page"] .news-grid,
      body[data-flow="story_per_page"] .mag-grid {{
        column-count: 1;
      }}
    }}
  </style>
  <style id="scoop-page-rule">{initial_page_rule}
  </style>
</head>
<body data-paper="{paper}" data-ink="{ink}" data-margins="{margins}" data-flow="{flow}">
  <div class="toolbar">
    <div class="toolbar-controls">
      <strong>Print Setup</strong>
      <label class="ctrl-label">Paper
        <select id="scoop-paper-sel" class="ctrl-select">
          <option value="letter"{' selected' if paper == 'letter' else ''}>US Letter (8.5×11")</option>
          <option value="a4"{' selected' if paper == 'a4' else ''}>A4 (210×297mm)</option>
          <option value="letter_landscape"{' selected' if paper == 'letter_landscape' else ''}>Letter Landscape (3-Col)</option>
        </select>
      </label>
      <label class="ctrl-label">Ink
        <select id="scoop-ink-sel" class="ctrl-select">
          <option value="white"{' selected' if ink == 'white' else ''}>White Paper (Ink-Saver)</option>
          <option value="tinted"{' selected' if ink == 'tinted' else ''}>Keep Tinted Stock</option>
          <option value="bw"{' selected' if ink == 'bw' else ''}>B&amp;W Laser</option>
        </select>
      </label>
      <label class="ctrl-label">Margins
        <select id="scoop-margins-sel" class="ctrl-select">
          <option value="narrow"{' selected' if margins == 'narrow' else ''}>Narrow (0.4")</option>
          <option value="standard"{' selected' if margins == 'standard' else ''}>Standard (0.6")</option>
          <option value="wide"{' selected' if margins == 'wide' else ''}>Wide (0.85")</option>
        </select>
      </label>
      <label class="ctrl-label">Flow
        <select id="scoop-flow-sel" class="ctrl-select">
          <option value="continuous"{' selected' if flow == 'continuous' else ''}>Continuous (No Gaps)</option>
          <option value="story_per_page"{' selected' if flow == 'story_per_page' else ''}>New Page per Story</option>
        </select>
      </label>
      <span class="print-tip">Tip: Uncheck &ldquo;Headers &amp; footers&rdquo; in print dialog to hide URL.</span>
    </div>
    <div class="toolbar-controls">
      <a class="toolbar-link" href="{booklet_href}">Folded Booklet / Zine</a>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
  <main class="{wrap_cls}">
    <header class="masthead">
      {logo_html}
      <h1>{html.escape(issue.masthead)}</h1>
      <div class="tagline">{html.escape(issue.tagline)}</div>
      <div class="folio">
        <span>{html.escape(issue.issue_label)}</span>
        <span>{html.escape(issue.publish_date)}</span>
        <span>{len([s for s in ordered if s.slot != 'section'])} {('Entry' if len([s for s in ordered if s.slot != 'section']) == 1 else 'Entries')}</span>
      </div>
    </header>
    {body_sections}
    <footer class="colophon">
      {html.escape(colophon_text)}
    </footer>
  </main>
  <script>
    (function() {{
      var paperSizes = {{ letter: "letter", a4: "A4", letter_landscape: "letter landscape" }};
      var marginSizes = {{ narrow: "0.4in", standard: "0.6in", wide: "0.85in" }};
      var mastheadStr = {json.dumps(issue.masthead.replace('"', "'"))};
      var labelStr = {json.dumps(issue.issue_label.replace('"', "'"))};
      var paperSel = document.getElementById("scoop-paper-sel");
      var inkSel = document.getElementById("scoop-ink-sel");
      var marginsSel = document.getElementById("scoop-margins-sel");
      var flowSel = document.getElementById("scoop-flow-sel");
      var pageRule = document.getElementById("scoop-page-rule");

      function syncSetup() {{
        var p = paperSel ? paperSel.value : "letter";
        var i = inkSel ? inkSel.value : "white";
        var m = marginsSel ? marginsSel.value : "standard";
        var f = flowSel ? flowSel.value : "continuous";
        document.body.dataset.paper = p;
        document.body.dataset.ink = i;
        document.body.dataset.margins = m;
        document.body.dataset.flow = f;
        if (pageRule) {{
          var sz = paperSizes[p] || "letter";
          var mg = marginSizes[m] || "0.6in";
          pageRule.textContent =
            "@page {{ size: " + sz + "; margin: " + mg + "; " +
            "@top-left {{ content: \\"" + mastheadStr + "\\"; font-family: system-ui, sans-serif; font-size: 8.5pt; color: #64748b; }} " +
            "@top-right {{ content: \\"" + labelStr + "\\"; font-family: system-ui, sans-serif; font-size: 8.5pt; color: #64748b; }} " +
            "@bottom-center {{ content: \\"Page \\" counter(page) \\" of \\" counter(pages); font-family: system-ui, sans-serif; font-size: 8.5pt; color: #64748b; }} }}";
        }}
      }}
      [paperSel, inkSel, marginsSel, flowSel].forEach(function(el) {{
        if (el) el.addEventListener("change", syncSetup);
      }});
    }})();
  </script>
</body>
</html>"""


def render_issue_booklet_html(
    issue: ScoopIssue,
    paper: str = "letter",
    ink: str = "white",
) -> str:
    """Render a 2-up saddle-stitch folded booklet / zine ready to duplex print on standard Letter or A4 paper."""
    paper = "a4" if paper == "a4" else "letter"
    ink = ink if ink in ALLOWED_PRINT_INKS else "white"

    theme_palette = {
        "newsprint": {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"},
        "cream": {"bg": "#faf7f0", "card": "#f2ede2", "ink": "#1e293b", "muted": "#64748b", "rule": "#dfd8c8"},
        "dark": {"bg": "#0b1120", "card": "#111a2e", "ink": "#e2e8f0", "muted": "#94a3b8", "rule": "#26334d"},
    }.get(issue.paper_theme, {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"})

    accent = issue.accent_color or "#b91c1c"
    if not re.match(r"^#[0-9a-fA-F]{6}$", accent):
        accent = "#b91c1c"

    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)
    font_scale = issue.font_scale if issue.font_scale in ALLOWED_FONT_SCALES else "standard"

    stories_payload: list[dict[str, Any]] = []
    for st in ordered:
        img_src = _image_to_data_uri(st.image_rel_path) if st.image_rel_path else ""
        paras = [p.strip() for p in re.split(r"\n\s*\n", st.body or "") if p.strip()]
        stories_payload.append(
            {
                "id": st.id,
                "slot": st.slot,
                "kicker": st.kicker or st.slot.upper(),
                "headline": st.headline,
                "subhead": st.subhead,
                "byline": st.byline,
                "dateline": st.dateline,
                "pull_quote": st.pull_quote,
                "image_src": img_src,
                "image_caption": st.image_caption,
                "image_credit": st.image_credit or "",
                "image_fit": getattr(st, "image_fit", "cover") if getattr(st, "image_fit", "cover") in ALLOWED_IMAGE_FITS else "cover",
                "image_position": getattr(st, "image_position", "center") if getattr(st, "image_position", "center") in ALLOWED_IMAGE_POSITIONS else "center",
                "word_count": st.word_count or _count_words(st.body),
                "paragraphs": paras,
            }
        )

    booklet_colophon = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    booklet_logo_src = _image_to_data_uri(issue.logo_rel_path) if getattr(issue, "logo_rel_path", "") else ""
    booklet_payload = {
        "masthead": issue.masthead,
        "tagline": issue.tagline,
        "issue_label": issue.issue_label,
        "publish_date": issue.publish_date,
        "logo_src": booklet_logo_src,
        "colophon": booklet_colophon,
        "editors_letter": [p.strip() for p in re.split(r"\n\s*\n", issue.editors_letter or "") if p.strip()],
        "widgets": widgets,
        "stories": stories_payload,
    }
    safe_json = json.dumps(booklet_payload, ensure_ascii=False).replace("</", "<\\/")

    standard_href = f"/api/factories/scoop/issues/{issue.id}/export/html"
    initial_page_size = "A4 landscape" if paper == "a4" else "letter landscape"

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(issue.masthead)} — Folded Booklet</title>
  <style>
    :root {{
      --stock-bg: {theme_palette["bg"]};
      --stock-card: {theme_palette["card"]};
      --stock-ink: {theme_palette["ink"]};
      --stock-muted: {theme_palette["muted"]};
      --stock-rule: {theme_palette["rule"]};
      --bg: var(--stock-bg);
      --card: var(--stock-card);
      --ink: var(--stock-ink);
      --muted: var(--stock-muted);
      --rule: var(--stock-rule);
      --accent: {accent};
      --sheet-w: 11in;
      --sheet-h: 8.5in;
      --half-w: 5.5in;
      --body-pt: { {'compact': '8.8pt', 'standard': '9.6pt', 'large': '10.6pt'}[font_scale] };
    }}
    body[data-paper="a4"] {{
      --sheet-w: 297mm;
      --sheet-h: 210mm;
      --half-w: 148.5mm;
    }}
    body[data-ink="white"] {{
      --bg: #ffffff;
      --card: #f8fafc;
      --ink: #111827;
      --muted: #4b5563;
      --rule: #cbd5e1;
    }}
    body[data-ink="bw"] {{
      --bg: #ffffff;
      --card: #f3f4f6;
      --ink: #000000;
      --muted: #374151;
      --rule: #9ca3af;
      --accent: #111111;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background: #0f172a;
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      font-size: var(--body-pt);
      line-height: 1.48;
    }}
    .toolbar {{
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      background: rgba(15, 23, 42, 0.96);
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      border-bottom: 1px solid #334155;
    }}
    .toolbar-group {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }}
    .ctrl-select {{
      background: #020617;
      color: #f8fafc;
      border: 1px solid #334155;
      border-radius: 7px;
      padding: 4px 8px;
      font-size: 12px;
      font-weight: 600;
    }}
    .summary-pill {{
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #a7f3d0;
      border-radius: 999px;
      padding: 4px 10px;
      font-weight: 700;
      font-size: 11px;
    }}
    .toolbar-link {{
      color: #cbd5e1;
      border: 1px solid #334155;
      background: #0f172a;
      border-radius: 8px;
      padding: 6px 11px;
      font-weight: 600;
      text-decoration: none;
    }}
    .print-btn {{
      background: var(--accent);
      color: #fff;
      border: 0;
      border-radius: 8px;
      padding: 7px 14px;
      font-weight: 700;
      cursor: pointer;
    }}
    .sheets-wrap {{
      padding: 20px 12px 48px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 22px;
    }}
    .sheet-label {{
      font-family: system-ui, sans-serif;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #94a3b8;
      margin-bottom: -14px;
    }}
    .booklet-sheet {{
      width: var(--sheet-w);
      height: var(--sheet-h);
      background: var(--bg);
      color: var(--ink);
      display: grid;
      grid-template-columns: 1fr 1fr;
      position: relative;
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.5);
      overflow: hidden;
    }}
    .booklet-sheet::after {{
      content: "";
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      border-left: 1px dashed rgba(100, 116, 139, 0.45);
      pointer-events: none;
    }}
    .half-page {{
      width: 100%;
      height: var(--sheet-h);
      padding: 0.42in 0.45in 0.48in;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }}
    .half-page-body {{
      overflow: hidden;
    }}
    .page-folio {{
      display: flex;
      justify-content: space-between;
      border-top: 1px solid var(--rule);
      padding-top: 4px;
      font-family: system-ui, sans-serif;
      font-size: 8pt;
      color: var(--muted);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }}
    .cover-masthead {{
      text-align: center;
      border-bottom: 3px double var(--ink);
      padding-bottom: 10px;
      margin-bottom: 12px;
    }}
    .cover-masthead h1 {{
      margin: 0;
      font-size: 24pt;
      line-height: 1.05;
      letter-spacing: -0.02em;
    }}
    .cover-tagline {{ font-style: italic; color: var(--muted); margin: 4px 0 6px; font-size: 9.5pt; }}
    .cover-meta {{
      display: flex;
      justify-content: space-between;
      border-top: 1px solid var(--rule);
      padding-top: 5px;
      font-family: system-ui, sans-serif;
      font-size: 8pt;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }}
    .b-box {{
      background: var(--card);
      border-left: 3px solid var(--accent);
      padding: 8px 10px;
      margin-bottom: 10px;
      border-radius: 4px;
    }}
    .b-kicker {{
      font-family: system-ui, sans-serif;
      font-size: 7.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: var(--accent);
      margin-bottom: 2px;
    }}
    .b-h2 {{ margin: 2px 0 4px; font-size: 13.5pt; line-height: 1.15; }}
    .b-sub {{ margin: 0 0 4px; font-style: italic; color: var(--muted); font-size: 9pt; }}
    .b-byline {{ font-family: system-ui, sans-serif; font-size: 8pt; color: var(--muted); margin-bottom: 6px; }}
    .b-pq {{
      margin: 6px 0;
      padding: 6px 9px;
      border-left: 2.5px solid var(--accent);
      background: var(--card);
      font-style: italic;
      font-size: 9.5pt;
    }}
    .b-fig {{ margin: 6px 0; }}
    .b-fig img {{ width: 100%; max-height: 2.05in; object-fit: cover; border-radius: 4px; display: block; }}
    body[data-ink="bw"] .b-fig img {{ filter: grayscale(100%) contrast(1.06); }}
    .b-fig figcaption {{ font-family: system-ui, sans-serif; font-size: 7.5pt; color: var(--muted); margin-top: 2px; }}
    .b-p {{ margin: 0 0 6pt; text-align: left; }}
    .b-cont {{
      font-family: system-ui, sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      border-bottom: 1px solid var(--rule);
      padding-bottom: 3px;
      margin-bottom: 7px;
    }}
    .back-cover {{
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
      padding: 18px 8px;
    }}
    .toc-list {{ text-align: left; margin: 12px 0; padding-left: 16px; font-size: 9pt; }}
    .toc-list li {{ margin-bottom: 4px; }}
    .measure-box {{
      position: fixed;
      left: -9999px;
      top: 0;
      width: var(--half-w);
      height: var(--sheet-h);
      padding: 0.42in 0.45in 0.48in;
      visibility: hidden;
      pointer-events: none;
    }}
    @media print {{
      body {{ background: var(--bg); }}
      body[data-ink="tinted"] {{
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }}
      .toolbar, .sheet-label, .measure-box {{ display: none !important; }}
      .sheets-wrap {{ padding: 0; gap: 0; display: block; }}
      .booklet-sheet {{
        box-shadow: none !important;
        margin: 0 !important;
        break-after: page;
        page-break-after: always;
      }}
      .booklet-sheet:last-of-type {{
        break-after: auto;
        page-break-after: auto;
      }}
      .booklet-sheet::after {{
        border-left: none;
        background: linear-gradient(to bottom, rgba(100,116,139,0.5) 0, rgba(100,116,139,0.5) 0.16in, transparent 0.16in, transparent calc(100% - 0.16in), rgba(100,116,139,0.5) calc(100% - 0.16in));
        width: 1px;
      }}
    }}
  </style>
  <style id="booklet-page-rule">
    @page {{ size: {initial_page_size}; margin: 0; }}
  </style>
</head>
<body data-paper="{paper}" data-ink="{ink}" data-view="imposition">
  <div class="toolbar">
    <div class="toolbar-group">
      <strong>Booklet / Zine</strong>
      <label>Paper
        <select id="bk-paper" class="ctrl-select">
          <option value="letter"{' selected' if paper == 'letter' else ''}>US Letter Folded (5.5×8.5")</option>
          <option value="a4"{' selected' if paper == 'a4' else ''}>A4 Folded (A5 Zine)</option>
        </select>
      </label>
      <label>Ink
        <select id="bk-ink" class="ctrl-select">
          <option value="white"{' selected' if ink == 'white' else ''}>White Paper (Ink-Saver)</option>
          <option value="tinted"{' selected' if ink == 'tinted' else ''}>Keep Tinted Stock</option>
          <option value="bw"{' selected' if ink == 'bw' else ''}>B&amp;W Laser</option>
        </select>
      </label>
      <label>View
        <select id="bk-view" class="ctrl-select">
          <option value="imposition" selected>Print Imposition (2-Up Folded)</option>
          <option value="reading">Reading Order (Proof)</option>
        </select>
      </label>
      <span id="bk-summary" class="summary-pill">Calculating sheets...</span>
    </div>
    <div class="toolbar-group">
      <a class="toolbar-link" href="{standard_href}">Standard Print View</a>
      <button class="print-btn" onclick="window.print()">Print Booklet / Save PDF</button>
    </div>
  </div>

  <main id="booklet-root" class="sheets-wrap" data-booklet-ready="false"></main>
  <div id="bk-measure" class="measure-box" aria-hidden="true"></div>
  <script id="bk-data" type="application/json">{safe_json}</script>
  <script>
    (function() {{
      var data = JSON.parse(document.getElementById("bk-data").textContent || "{{}}");
      var root = document.getElementById("booklet-root");
      var measureShell = document.getElementById("bk-measure");
      var paperSel = document.getElementById("bk-paper");
      var inkSel = document.getElementById("bk-ink");
      var viewSel = document.getElementById("bk-view");
      var summaryEl = document.getElementById("bk-summary");
      var pageRule = document.getElementById("booklet-page-rule");

      function esc(str) {{
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }}

      function richInline(str) {{
        return esc(str)
          .replace(/\\*\\*(.+?)\\*\\*/g, "<strong>$1</strong>")
          .replace(/(^|[^\\*])\\*([^\\*]+?)\\*(?!\\*)/g, "$1<em>$2</em>")
          .replace(/\\n/g, "<br/>");
      }}

      function renderBookletBlock(blk, datelineHtml) {{
        var lines = String(blk || "").split(/\\r?\\n/).filter(function(l) {{ return l.trim().length > 0; }});
        if (!lines.length) return "";
        if (lines.length === 1 && /^(---|\\*\\*\\*|___)$/.test(lines[0].trim())) {{
          return '<hr style="border:0;border-top:1px solid var(--rule);margin:8px 0;" />';
        }}
        if (lines.length === 1 && /^#{{2,3}}\\s+/.test(lines[0].trim())) {{
          return '<h3 style="margin:8px 0 3px;font-size:10.5pt;font-family:system-ui,sans-serif;font-weight:800;">' +
            richInline(lines[0].trim().replace(/^#{{2,3}}\\s+/, "")) + '</h3>';
        }}
        if (lines.every(function(l) {{ return /^[-*]\\s+/.test(l.trim()); }})) {{
          return '<ul style="margin:4px 0 6pt;padding-left:16px;">' +
            lines.map(function(l) {{ return '<li>' + richInline(l.trim().replace(/^[-*]\\s+/, "")) + '</li>'; }}).join("") + '</ul>';
        }}
        if (lines.every(function(l) {{ return l.trim().indexOf(">") === 0; }})) {{
          var qt = lines.map(function(l) {{ return l.trim().replace(/^>\\s?/, ""); }}).join("\\n");
          return '<blockquote class="b-pq">' + richInline(qt) + '</blockquote>';
        }}
        return '<p class="b-p">' + (datelineHtml || '') + richInline(blk) + '</p>';
      }}

      function buildTokens() {{
        var tokens = [];
        var coverLogo = data.logo_src
          ? '<div style="margin-bottom:6px;"><img src="' + data.logo_src + '" alt="Logo" style="max-height:42px;max-width:120px;object-fit:contain;" /></div>'
          : '';
        tokens.push({{
          type: "masthead",
          html: '<div class="cover-masthead">' + coverLogo + '<h1>' + esc(data.masthead) + '</h1>' +
                (data.tagline ? '<div class="cover-tagline">' + esc(data.tagline) + '</div>' : '') +
                '<div class="cover-meta"><span>' + esc(data.issue_label) + '</span><span>' + esc(data.publish_date) + '</span></div></div>'
        }});
        if ((data.editors_letter || []).length) {{
          var lhtml = '<div class="b-box"><div class="b-kicker">From the Editor</div>' +
            data.editors_letter.map(function(p) {{ return '<p class="b-p">' + esc(p) + '</p>'; }}).join("") + '</div>';
          tokens.push({{ type: "box", html: lhtml }});
        }}
        (data.widgets || []).forEach(function(w) {{
          var inner = w.kind === "quote"
            ? '<em>&ldquo;' + esc((w.items && w.items[0]) || "") + '&rdquo;</em>'
            : '<ul style="margin:3px 0 0;padding-left:14px;">' + (w.items || []).map(function(it) {{ return '<li>' + esc(it) + '</li>'; }}).join("") + '</ul>';
          tokens.push({{ type: "box", html: '<div class="b-box"><div class="b-kicker">' + esc(w.title) + '</div>' + inner + '</div>' }});
        }});

        (data.stories || []).forEach(function(st) {{
          if (st.slot === "section") {{
            var secHtml = '<div style="border-top:2px double var(--accent);border-bottom:1px solid var(--rule);padding:6px 4px;margin:8px 0;text-align:center;">' +
              (st.kicker ? '<div class="b-kicker">' + esc(st.kicker) + '</div>' : '') +
              '<div style="font-weight:800;font-size:11pt;text-transform:uppercase;letter-spacing:0.06em;">' + esc(st.headline) + '</div>' +
              (st.subhead ? '<div style="font-style:italic;font-size:8.5pt;color:var(--muted);">' + esc(st.subhead) + '</div>' : '') +
              '</div>';
            tokens.push({{ type: "box", html: secHtml }});
            return;
          }}
          var isPhoto = st.slot === "photo";
          var head = '<div class="b-kicker">' + esc(st.kicker) + '</div>' +
            (isPhoto ? (st.headline && st.headline !== st.image_caption ? '<h2 class="b-h2">' + esc(st.headline) + '</h2>' : '') : (
              '<h2 class="b-h2">' + esc(st.headline) + '</h2>' +
              (st.subhead ? '<div class="b-sub">' + esc(st.subhead) + '</div>' : '') +
              '<div class="b-byline">By <strong>' + esc(st.byline) + '</strong> · ' + (st.word_count || 0) + ' words</div>'
            ));
          var imgPosCss = st.image_position === "top" ? "50% 0%" : (st.image_position === "bottom" ? "50% 100%" : "50% 50%");
          var imgFitCss = st.image_fit === "contain" ? "contain" : "cover";
          var fig = st.image_src
            ? '<figure class="b-fig"><img src="' + st.image_src + '" alt="' + esc(st.headline) + '" style="object-fit:' + imgFitCss + ';object-position:' + imgPosCss + ';" />' +
              ((st.image_caption || st.image_credit) ? '<figcaption>' + esc(st.image_caption) + (st.image_caption && st.image_credit ? ' · ' : '') + (st.image_credit ? 'Credit: ' + esc(st.image_credit) : '') + '</figcaption>' : '') +
              '</figure>'
            : '';
          var pq = st.pull_quote ? '<blockquote class="b-pq">&ldquo;' + esc(st.pull_quote) + '&rdquo;</blockquote>' : '';
          var paras = st.paragraphs || [];
          var firstP = paras.length
            ? renderBookletBlock(paras[0], st.dateline ? '<strong>' + esc(st.dateline) + ' — </strong>' : '')
            : '';
          tokens.push({{ type: "story-start", story: st, html: head + fig + pq + firstP }});
          for (var i = 1; i < paras.length; i++) {{
            tokens.push({{ type: "story-para", story: st, html: renderBookletBlock(paras[i], '') }});
          }}
          tokens.push({{ type: "story-end", html: '<hr style="border:0;border-top:1px solid var(--rule);margin:8px 0 10px;" />' }});
        }});
        return tokens;
      }}

      function paginate() {{
        measureShell.innerHTML = '<div id="m-body" class="half-page-body"></div><div class="page-folio"><span>Page</span><span>0</span></div>';
        var mBody = document.getElementById("m-body");
        var maxH = measureShell.clientHeight - 48;
        if (maxH < 200) maxH = 680;
        mBody.style.maxHeight = "none";

        var tokens = buildTokens();
        var pages = [[]];
        var safety = 0;

        for (var i = 0; i < tokens.length && safety < 240; i++) {{
          safety++;
          var tok = tokens[i];
          var cur = pages[pages.length - 1];
          var probe = document.createElement("div");
          probe.innerHTML = tok.html;
          mBody.appendChild(probe);

          if (mBody.scrollHeight > maxH && cur.length > 0) {{
            mBody.removeChild(probe);
            var nextPage = [];
            if (tok.type === "story-para" && tok.story) {{
              nextPage.push('<div class="b-cont">Continued · ' + esc(tok.story.headline) + '</div>');
            }}
            if (tok.type !== "story-end") {{
              nextPage.push(tok.html);
            }}
            pages.push(nextPage);
            mBody.innerHTML = nextPage.map(function(h) {{ return "<div>" + h + "</div>"; }}).join("");
          }} else {{
            cur.push(tok.html);
          }}
        }}
        measureShell.innerHTML = "";
        return pages.map(function(chunks) {{ return chunks.join(""); }});
      }}

      function makeBackCoverHtml() {{
        var toc = (data.stories || []).filter(function(s) {{ return s.slot !== "section" && s.slot !== "photo"; }}).map(function(s) {{
          return '<li><strong>' + esc(s.headline) + '</strong> — ' + esc(s.byline) + '</li>';
        }}).join("");
        return '<div class="back-cover">' +
          '<div><div class="b-kicker">In This Issue</div><ol class="toc-list">' + toc + '</ol></div>' +
          '<div style="border-top:1px solid var(--rule);padding-top:12px;">' +
            '<div style="font-weight:700;font-size:12pt;">' + esc(data.masthead) + '</div>' +
            '<div style="color:var(--muted);font-size:8.5pt;margin-top:3px;">' + esc(data.issue_label) + ' · ' + esc(data.publish_date) + '</div>' +
            '<div style="color:var(--muted);font-size:7.5pt;margin-top:8px;font-family:system-ui,sans-serif;">' + esc(data.colophon || "Typeset with Scoop Publishing Studio · CogWorks") + '</div>' +
          '</div>' +
        '</div>';
      }}

      function renderHalfPage(htmlStr, pageNum, totalPages) {{
        return '<section class="half-page" data-booklet-page="' + pageNum + '">' +
          '<div class="half-page-body">' + htmlStr + '</div>' +
          '<div class="page-folio"><span>' + esc(data.masthead) + '</span><span>Page ' + pageNum + ' / ' + totalPages + '</span></div>' +
        '</section>';
      }}

      function buildBooklet() {{
        var contentPages = paginate();
        var totalPages = Math.max(4, Math.ceil((contentPages.length + 1) / 4) * 4);
        var slots = [];
        for (var p = 0; p < totalPages; p++) {{
          if (p < contentPages.length) {{
            slots.push({{ num: p + 1, html: contentPages[p] }});
          }} else if (p === totalPages - 1) {{
            slots.push({{ num: p + 1, html: makeBackCoverHtml() }});
          }} else {{
            slots.push({{ num: p + 1, html: '<div style="color:var(--muted);font-style:italic;padding-top:2in;text-align:center;">Notes</div>' }});
          }}
        }}

        var sheets = totalPages / 4;
        var viewMode = viewSel ? viewSel.value : "imposition";
        var out = [];

        if (viewMode === "reading") {{
          out.push('<div class="sheet-label">Front Cover (Page 1)</div>');
          out.push('<div class="booklet-sheet">' + renderHalfPage('<div style="color:var(--muted);text-align:center;padding-top:3in;font-style:italic;">Back Cover Preview &rarr;</div>', totalPages, totalPages) + renderHalfPage(slots[0].html, 1, totalPages) + '</div>');
          for (var idx = 1; idx < totalPages - 1; idx += 2) {{
            out.push('<div class="sheet-label">Spread · Pages ' + (idx + 1) + ' &ndash; ' + (idx + 2) + '</div>');
            out.push('<div class="booklet-sheet">' + renderHalfPage(slots[idx].html, slots[idx].num, totalPages) + renderHalfPage(slots[idx + 1].html, slots[idx + 1].num, totalPages) + '</div>');
          }}
        }} else {{
          for (var s = 0; s < sheets; s++) {{
            var fL = slots[totalPages - 1 - 2 * s];
            var fR = slots[2 * s];
            var bL = slots[2 * s + 1];
            var bR = slots[totalPages - 2 - 2 * s];
            out.push('<div class="sheet-label">Sheet ' + (s + 1) + ' Front (Pages ' + fL.num + ' | ' + fR.num + ')</div>');
            out.push('<div class="booklet-sheet">' + renderHalfPage(fL.html, fL.num, totalPages) + renderHalfPage(fR.html, fR.num, totalPages) + '</div>');
            out.push('<div class="sheet-label">Sheet ' + (s + 1) + ' Back (Pages ' + bL.num + ' | ' + bR.num + ')</div>');
            out.push('<div class="booklet-sheet">' + renderHalfPage(bL.html, bL.num, totalPages) + renderHalfPage(bR.html, bR.num, totalPages) + '</div>');
          }}
        }}

        root.innerHTML = out.join("");
        root.dataset.bookletReady = "true";
        root.dataset.pageCount = String(totalPages);
        root.dataset.sheetCount = String(sheets);
        if (summaryEl) {{
          summaryEl.textContent = totalPages + " pages · " + sheets + " double-sided " + (sheets === 1 ? "sheet" : "sheets") + " · Flip on Short Edge";
        }}
      }}

      function syncBookletControls() {{
        var p = paperSel ? paperSel.value : "letter";
        var i = inkSel ? inkSel.value : "white";
        var v = viewSel ? viewSel.value : "imposition";
        document.body.dataset.paper = p;
        document.body.dataset.ink = i;
        document.body.dataset.view = v;
        if (pageRule) {{
          pageRule.textContent = "@page {{ size: " + (p === "a4" ? "A4 landscape" : "letter landscape") + "; margin: 0; }}";
        }}
        buildBooklet();
      }}

      [paperSel, inkSel, viewSel].forEach(function(el) {{
        if (el) el.addEventListener("change", syncBookletControls);
      }});
      syncBookletControls();
    }})();
  </script>
</body>
</html>"""


def render_issue_email_html(issue: ScoopIssue) -> str:
    """Export an inline-styled, table-safe HTML newsletter ready to paste into Gmail, Outlook, or Substack."""
    accent = issue.accent_color or "#b91c1c"
    if not re.match(r"^#[0-9a-fA-F]{6}$", accent):
        accent = "#b91c1c"

    is_dark = issue.paper_theme == "dark"
    outer_bg = "#0b1120" if is_dark else "#f1f5f9"
    card_bg = "#111a2e" if is_dark else "#ffffff"
    box_bg = "#17233c" if is_dark else "#f8fafc"
    ink = "#e2e8f0" if is_dark else "#1e293b"
    muted = "#94a3b8" if is_dark else "#64748b"
    rule = "#26334d" if is_dark else "#e2e8f0"

    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)

    colophon_text = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    email_logo = _image_to_data_uri(issue.logo_rel_path) if getattr(issue, "logo_rel_path", "") else ""
    email_logo_html = (
        f'<div style="margin-bottom:8px;"><img src="{email_logo}" alt="{html.escape(issue.masthead)}" style="max-height:52px;max-width:160px;" /></div>'
        if email_logo
        else ""
    )

    parts: list[str] = [
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{outer_bg};padding:24px 12px;font-family:Georgia,Times,serif;color:{ink};">',
        '<tr><td align="center">',
        f'<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:{card_bg};border:1px solid {rule};border-radius:8px;overflow:hidden;">',
        f'<tr><td style="padding:28px 28px 18px;border-bottom:3px solid {accent};text-align:center;">',
        email_logo_html,
        f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:{accent};">{html.escape(issue.issue_label)} · {html.escape(issue.publish_date)}</div>',
        f'<h1 style="margin:8px 0 6px;font-size:30px;line-height:1.15;color:{ink};">{html.escape(issue.masthead)}</h1>',
        f'<p style="margin:0;font-size:14px;font-style:italic;color:{muted};">{html.escape(issue.tagline)}</p>',
        '</td></tr>',
    ]

    if (issue.editors_letter or "").strip():
        letter_ps = "".join(
            f'<p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:{ink};">{html.escape(p)}</p>'
            for p in re.split(r"\n\s*\n", issue.editors_letter.strip())
            if p.strip()
        )
        parts.append(
            f'<tr><td style="padding:18px 28px 0;">'
            f'<div style="background:{box_bg};border-left:4px solid {accent};padding:14px 16px;border-radius:4px;">'
            f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{accent};margin-bottom:4px;">From the Editor</div>'
            f'{letter_ps}'
            f'</div></td></tr>'
        )

    if widgets:
        widget_blocks: list[str] = []
        for w in widgets:
            lis = "".join(
                f'<li style="margin:3px 0;font-size:13px;line-height:1.5;color:{ink};">{html.escape(it)}</li>'
                for it in w["items"]
            )
            widget_blocks.append(
                f'<div style="background:{box_bg};border-top:3px solid {accent};padding:12px 14px;border-radius:4px;margin-bottom:10px;">'
                f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:{accent};">{html.escape(w["title"])}</div>'
                f'<ul style="margin:6px 0 0;padding-left:18px;">{lis}</ul></div>'
            )
        parts.append(f'<tr><td style="padding:16px 28px 0;">{"".join(widget_blocks)}</td></tr>')

    email_pal = {"ink": ink, "muted": muted, "rule": rule, "box_bg": box_bg, "accent": accent}
    for st in ordered:
        if st.slot == "section":
            sub_sec = (
                f'<div style="font-size:13px;font-style:italic;color:{muted};margin-top:4px;">{html.escape(st.subhead)}</div>'
                if st.subhead
                else ""
            )
            parts.append(
                f'<tr><td style="padding:16px 28px;border-top:3px double {accent};border-bottom:1px solid {rule};text-align:center;background:{box_bg};">'
                + (f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:{accent};">{html.escape(st.kicker)}</div>' if st.kicker else "")
                + f'<h2 style="margin:2px 0 0;font-size:18px;letter-spacing:0.8px;text-transform:uppercase;color:{ink};">{html.escape(st.headline)}</h2>'
                + sub_sec
                + '</td></tr>'
            )
            continue

        img_note = (
            f'<div style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:{muted};">[Illustration: {html.escape(st.image_caption or st.headline)}'
            + (f" · Credit: {html.escape(st.image_credit)}" if st.image_credit else "")
            + "]</div>"
            if st.image_rel_path
            else ""
        )
        if st.slot == "photo":
            parts.append(
                f'<tr><td style="padding:20px 28px;border-bottom:1px solid {rule};">'
                f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{accent};">{html.escape(st.kicker or "PHOTO")}</div>'
                f'<h3 style="margin:4px 0 6px;font-size:17px;color:{ink};">{html.escape(st.headline)}</h3>'
                f'{img_note}'
                f'</td></tr>'
            )
            continue

        paras_html = render_rich_body_html(st.body or "", email_palette=email_pal)
        pq_html = (
            f'<div style="margin:12px 0;padding:10px 14px;background:{box_bg};border-left:3px solid {accent};font-style:italic;font-size:15px;color:{ink};">&ldquo;{html.escape(st.pull_quote)}&rdquo;</div>'
            if st.pull_quote
            else ""
        )
        sub_html = (
            f'<p style="margin:6px 0 0;font-size:14px;font-style:italic;color:{muted};">{html.escape(st.subhead)}</p>'
            if st.subhead
            else ""
        )
        parts.append(
            f'<tr><td style="padding:22px 28px;border-bottom:1px solid {rule};">'
            f'<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:{accent};">{html.escape(st.kicker or st.slot.upper())}</div>'
            f'<h2 style="margin:6px 0 0;font-size:22px;line-height:1.22;color:{ink};">{html.escape(st.headline)}</h2>'
            f'{sub_html}'
            f'<div style="margin:6px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:{muted};">By <strong>{html.escape(st.byline)}</strong> · {st.word_count or _count_words(st.body)} words</div>'
            f'{img_note}'
            f'{pq_html}'
            f'{paras_html}'
            f'</td></tr>'
        )

    parts.extend(
        [
            f'<tr><td style="padding:18px 28px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:{muted};">{html.escape(colophon_text)}</td></tr>',
            "</table>",
            "</td></tr></table>",
        ]
    )
    return "\n".join(parts)


def build_issue_video_source_text(issue: ScoopIssue) -> str:
    """Build a crisp broadcast-ready source brief for Video Studio narrated edition briefings."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    parts = [
        f"Publication Masthead: {issue.masthead} ({issue.issue_label}, {issue.publish_date}).",
        f"Tagline: {issue.tagline}",
    ]
    if (issue.editors_letter or "").strip():
        parts.append(f"Editor's Note: {issue.editors_letter.strip()}")
    for w in parse_sidebar_widgets(issue.sidebar_widgets_json):
        if w["items"]:
            parts.append(f"{w['title']}: " + "; ".join(w["items"][:4]))
    for idx, st in enumerate(ordered[:6], 1):
        excerpt = re.sub(r"\s+", " ", (st.body or "").strip())[:520]
        parts.append(
            f"Story {idx} [{st.slot.upper()}]: {st.headline} by {st.byline}. "
            + (f"Subhead: {st.subhead}. " if st.subhead else "")
            + (f"Key quote: {st.pull_quote}. " if st.pull_quote else "")
            + f"Summary excerpt: {excerpt}"
        )
    return "\n\n".join(parts)[:11500]


def render_issue_markdown(issue: ScoopIssue) -> str:
    """Export a Scoop edition as clean Newsletter Markdown."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    widgets = parse_sidebar_widgets(issue.sidebar_widgets_json)
    lines = [
        f"# {issue.masthead}",
        f"*{issue.tagline}* — **{issue.issue_label}** ({issue.publish_date})",
        "",
    ]
    if (issue.editors_letter or "").strip():
        lines.extend(["## From the Editor", "", issue.editors_letter.strip(), ""])
    if widgets:
        for w in widgets:
            lines.append(f"### {w['title']}")
            for item in w["items"]:
                lines.append(f"- {item}")
            lines.append("")
    if ordered:
        lines.append("## In This Issue")
        for idx, s in enumerate(ordered, 1):
            lines.append(f"{idx}. **{s.headline}** — {s.byline}")
        lines.append("")

    for s in ordered:
        lines.append("---")
        if s.slot == "section":
            lines.append(f"## [{s.kicker}] {s.headline}" if s.kicker else f"## {s.headline}")
            if s.subhead:
                lines.append(f"*{s.subhead}*")
            lines.append("")
            continue
        if s.slot == "photo":
            lines.append(f"**{s.kicker or 'PHOTO'}**: {s.headline}")
            if s.image_caption:
                lines.append(f"*{s.image_caption}*")
            lines.append("")
            continue
        if s.kicker:
            lines.append(f"**{s.kicker}**")
        lines.append(f"## {s.headline}")
        if s.subhead:
            lines.append(f"*{s.subhead}*")
        lines.append(f"*By {s.byline}*" + (f" · {s.dateline}" if s.dateline else ""))
        lines.append("")
        if s.pull_quote:
            lines.extend([f"> {s.pull_quote}", ""])
        lines.extend([s.body.strip(), ""])
    colophon_text = (getattr(issue, "colophon", "") or "").strip() or DEFAULT_COLOPHON
    lines.extend(["---", f"*{colophon_text}*", ""])
    return "\n".join(lines).strip() + "\n"
