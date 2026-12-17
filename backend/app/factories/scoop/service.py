"""Core editorial logic, Inkwell essay bridge, serialization & facade re-exports for Scoop."""

from __future__ import annotations

import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

import requests  # kept at module level for test monkeypatching compatibility
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import generate_text, get_ai_config  # kept for test patching compatibility
from app.core.video_engine import resolve_media_file
from app.factories.inkwell.models import InkwellAssignment, InkwellSubmission
from app.factories.scoop.ai_desk import (
    _call_gemini_image_api,
    _extract_json_dict,
    _sanitize_error,
    draft_editors_letter,
    draft_story_from_headline,
    generate_issue_logo,
    generate_story_illustration,
    polish_story_with_ai,
)
from app.factories.scoop.constants import (
    ALLOWED_EDITORIAL_STATUSES,
    ALLOWED_FONT_SCALES,
    ALLOWED_FORMATS,
    ALLOWED_IMAGE_FITS,
    ALLOWED_IMAGE_LAYOUTS,
    ALLOWED_IMAGE_POSITIONS,
    ALLOWED_PRINT_FLOWS,
    ALLOWED_PRINT_INKS,
    ALLOWED_PRINT_MARGINS,
    ALLOWED_PRINT_PAPERS,
    ALLOWED_SLOTS,
    ALLOWED_THEMES,
    ALLOWED_WIDGET_KINDS,
    DEFAULT_COLOPHON,
    IMAGE_MODEL,
    _count_words,
    extract_starter_pull_quote,
    parse_cover_teasers,
    parse_sidebar_widgets,
    sanitize_cover_teasers,
    sanitize_sidebar_widgets,
)
from app.factories.scoop.documents import build_issue_outline
from app.factories.scoop.exporters import (
    _render_inline_rich_html,
    _render_paragraphs_html,
    build_issue_video_source_text,
    render_issue_booklet_html,
    render_issue_email_html,
    render_issue_html,
    render_issue_markdown,
    render_rich_body_html,
)
from app.factories.scoop.layout_engine import (
    auto_layout_issue,
    restore_issue_layout,
    snapshot_issue_layout,
)
from app.factories.scoop.media import (
    _image_to_data_uri,
    copy_story_image_file,
    delete_story_image_file,
    detach_story_image_to_photo_box,
    ensure_issue_media_asset,
    get_scoop_media_dir,
    safe_delete_scoop_image_file,
    save_issue_cover_bytes,
    save_issue_logo_bytes,
    save_media_asset_bytes,
    save_story_image_bytes,
    serialize_media_asset,
    sync_issue_media_assets,
    transfer_story_image,
)
from app.factories.scoop.models import ScoopIssue, ScoopSection, ScoopStory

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

_PLACEHOLDER_BYLINE_RE = re.compile(
    r"^(?:n/?a|none|unknown|null|untitled|anonymous|-+|(?:expository|research|persuasive|narrative|argumentative)?\s*essays?|expository)$",
    re.IGNORECASE,
)
_HEADER_LINE_RE = re.compile(
    r"^(?:"
    r"(?:name|student(?:\s*name)?|author|teacher|instructor|professor|class|course|subject|period|block|date|due\s*date|assignment)\s*:.*"
    r"|(?:period|per\.?|block)\s+[a-z0-9-]+"
    r"|(?:mrs\.|mr\.|ms\.|dr\.)\s+[a-z][a-z'’.-]*(?:\s+[a-z][a-z'’.-]*)?"
    r"|(?:english(?:\s+comp(?:osition)?)?|ela|ap\s+(?:lang|lit)|language\s+arts|composition|comp(?:\s+\d+)?)\b.*"
    r"|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}"
    r"|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,\s*\d{2,4})?"
    r"|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{2,4}"
    r"|[a-z][a-z'’-]{1,24}\s+\d{1,2}"
    r"|genre\s*#?\s*\d+(?:\s*[-–:]\s*.*)?"
    r"|(?:expository|persuasive|argumentative|narrative|research)\s+(?:essay|article|paper|project)"
    r"|introduction|works\s+cited"
    r"|\d{1,5}"
    r"|by\s+[a-z][a-z'’.-]+(?:\s+[a-z][a-z'’.-]+){0,3}"
    r")$",
    re.IGNORECASE,
)
_WEAK_TITLE_RE = re.compile(
    r"^(?:genre\s*#?\s*[\d-]+.*|expository(?:\s+essay)?|epostotory\s+easy|persuasive(?:\s+essay)?|research\s+essay|essay|draft|untitled.*)$",
    re.IGNORECASE,
)
_PERSON_NAME_STOPWORDS = {
    "the",
    "of",
    "and",
    "in",
    "to",
    "for",
    "why",
    "how",
    "from",
    "introduction",
    "expository",
    "president",
}


def _is_weak_inkwell_title(title: str, student_name: str = "") -> bool:
    t = (title or "").strip()
    if not t or t.lower() == "untitled essay":
        return True
    if re.search(r"_\d{4,}_", t):
        return True
    if _WEAK_TITLE_RE.match(t):
        return True
    norm_t = re.sub(r"[^a-z0-9]+", " ", t.lower()).strip()
    norm_student = re.sub(r"[^a-z0-9]+", " ", (student_name or "").lower()).strip()
    if norm_student and norm_t == norm_student:
        return True
    if re.match(r"^[A-Z][a-z]{1,18}$", t):
        return True
    return False


def _looks_like_person_name(line: str) -> bool:
    cleaned = (line or "").strip()
    if not cleaned or any(ch in cleaned for ch in ':?!"“”'):
        return False
    if not re.match(r"^[A-Z][a-z'’-]+(?:\s+(?:[A-Z]\.|[A-Z][a-z'’-]+)){1,3}$", cleaned):
        return False
    tokens = [tok.lower() for tok in cleaned.split()]
    return not any(tok in _PERSON_NAME_STOPWORDS for tok in tokens)


def extract_inkwell_import_fields(
    raw_body: str,
    raw_title: str = "",
    raw_student_name: str = "",
    clean_headers: bool = True,
) -> dict[str, str]:
    """Extract clean magazine headline, author byline, and body prose from an Inkwell submission."""
    original = (raw_body or "").strip()
    fallback_headline = (raw_title or "Untitled Essay").strip()[:240] or "Untitled Essay"
    fallback_byline = normalize_byline(raw_student_name)

    if not original:
        return {"headline": fallback_headline, "byline": fallback_byline, "body": ""}
    if not clean_headers:
        return {"headline": fallback_headline, "byline": fallback_byline, "body": original}

    norm_student = re.sub(r"[^a-z0-9]+", " ", (raw_student_name or "").lower()).strip()
    norm_title = re.sub(r"[^a-z0-9]+", " ", (raw_title or "").lower()).strip()
    weak_title = _is_weak_inkwell_title(raw_title, raw_student_name)

    lines = original.splitlines()
    start_idx = 0
    checked_non_empty = 0
    extracted_headline = ""
    extracted_byline = ""

    def _next_non_empty(from_idx: int) -> str:
        for j in range(from_idx, len(lines)):
            candidate_line = lines[j].strip()
            if candidate_line:
                return candidate_line
        return ""

    while start_idx < len(lines) and checked_non_empty < 7:
        line = lines[start_idx].strip()
        if not line:
            start_idx += 1
            continue

        words = line.split()
        if len(line) > 110 or (len(words) >= 14 and line[-1] in ".!?"):
            break

        unquoted = line.strip(' \t"“”\'‘’').strip()
        norm_line = re.sub(r"[^a-z0-9]+", " ", unquoted.lower()).strip()
        strip_line = False

        by_match = re.match(r"^by\s+(.+)$", line, re.IGNORECASE)
        if by_match and len(words) <= 5:
            cand_by = by_match.group(1).strip()
            if not extracted_byline and fallback_byline == "Staff Writer":
                extracted_byline = cand_by
            strip_line = True
        elif len(line) <= 90 and _HEADER_LINE_RE.match(line):
            strip_line = True
        elif norm_student and norm_student not in {"staff writer", "n a"} and norm_line == norm_student:
            strip_line = True
        elif len(line) <= 72 and re.search(r"\b(?:period|per\.?)\s*\d+\b", line, re.IGNORECASE):
            strip_line = True
        elif len(line) <= 72 and re.match(r"^(?:name|student)\s*:\s*", line, re.IGNORECASE):
            strip_line = True
        elif _looks_like_person_name(line):
            if fallback_byline == "Staff Writer" and not extracted_byline:
                extracted_byline = line
                strip_line = True
            else:
                next_line = _next_non_empty(start_idx + 1)
                if next_line and len(next_line) <= 90 and _HEADER_LINE_RE.match(next_line):
                    strip_line = True
        elif 2 <= len(unquoted.split()) <= 16 and len(unquoted) <= 110:
            if weak_title and not extracted_headline:
                extracted_headline = unquoted[:240]
                strip_line = True
            elif norm_title and len(norm_title) >= 4 and norm_line == norm_title:
                strip_line = True

        if not strip_line:
            break
        checked_non_empty += 1
        start_idx += 1

    candidate = "\n".join(lines[start_idx:]).strip() if start_idx > 0 else original
    if not candidate or len(candidate) < 40 or (len(original) - len(candidate)) > len(original) * 0.4:
        cleaned_body = clean_classroom_header(original, student_name=raw_student_name, title=raw_title)
        extracted_headline = ""
    else:
        cleaned_body = clean_classroom_header(
            candidate,
            student_name=raw_student_name or extracted_byline,
            title=extracted_headline or raw_title,
        )

    final_headline = extracted_headline or fallback_headline
    if fallback_byline != "Staff Writer":
        final_byline = fallback_byline
    elif extracted_byline:
        final_byline = normalize_byline(extracted_byline)
    elif extracted_headline and re.match(r"^[A-Z][a-z]{1,18}$", (raw_title or "").strip()):
        final_byline = (raw_title or "").strip()
    else:
        final_byline = "Staff Writer"

    return {
        "headline": final_headline,
        "byline": final_byline,
        "body": cleaned_body,
    }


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


def serialize_section(row: ScoopSection) -> dict[str, Any]:
    """Serialize a ScoopSection ORM row for API responses."""
    return {
        "id": row.id,
        "issue_id": row.issue_id,
        "title": row.title,
        "kicker": row.kicker,
        "subtitle": row.subtitle,
        "position": row.position,
        "accent_color": row.accent_color,
        "target_pages": int(row.target_pages or 0),
        "start_on_recto": bool(row.start_on_recto),
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def serialize_story(row: ScoopStory, include_body: bool = True) -> dict[str, Any]:
    """Serialize a ScoopStory ORM row for API responses (with optional lazy body omission)."""
    filename = Path(row.image_rel_path).name if row.image_rel_path else ""
    has_file = bool(row.image_rel_path and resolve_media_file(row.image_rel_path))
    layout = row.image_layout if row.image_layout in ALLOWED_IMAGE_LAYOUTS else "banner"
    fit = getattr(row, "image_fit", "cover")
    pos = getattr(row, "image_position", "center")
    raw_img_h = max(0, min(560, int(getattr(row, "image_height", 0) or 0)))
    ed_status = getattr(row, "editorial_status", "draft") or "draft"
    if ed_status not in ALLOWED_EDITORIAL_STATUSES:
        ed_status = "draft"
    body_text = row.body if include_body else ""
    excerpt = re.sub(r"\s+", " ", (row.body or "").strip())[:240]
    return {
        "id": row.id,
        "issue_id": row.issue_id,
        "section_id": getattr(row, "section_id", None),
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
        "body": body_text,
        "body_loaded": bool(include_body),
        "excerpt": excerpt,
        "editorial_status": ed_status,
        "target_pages": max(0, int(getattr(row, "target_pages", 0) or 0)),
        "image_url": f"/api/factories/scoop/media/{filename}" if has_file else "",
        "image_layout": layout,
        "image_caption": row.image_caption,
        "image_credit": row.image_credit or "",
        "image_fit": fit if fit in ALLOWED_IMAGE_FITS else "cover",
        "image_position": pos if pos in ALLOWED_IMAGE_POSITIONS else "center",
        "image_height": 0 if raw_img_h < 120 else raw_img_h,
        "col_span": 2 if int(getattr(row, "col_span", 1) or 1) >= 2 else 1,
        "text_columns": max(0, min(3, int(getattr(row, "text_columns", 0) or 0))),
        "box_height": max(0, min(1400, int(getattr(row, "box_height", 0) or 0))),
        "page_break_before": bool(getattr(row, "page_break_before", False)),
        "word_count": row.word_count or _count_words(row.body),
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def serialize_issue(
    row: ScoopIssue,
    include_stories: bool = True,
    include_bodies: bool = True,
    hydrate_section_id: Optional[int | str] = None,
    include_media: bool = True,
) -> dict[str, Any]:
    """Serialize a ScoopIssue edition with sections, outline telemetry, and optional lazy story payloads."""
    ordered_stories = sorted(row.stories or [], key=lambda s: (s.position, s.id))
    ordered_sections = sorted(getattr(row, "sections", None) or [], key=lambda s: (s.position, s.id))
    total_words = sum((s.word_count or _count_words(s.body)) for s in ordered_stories if s.slot != "section")
    font_scale = row.font_scale if row.font_scale in ALLOWED_FONT_SCALES else "standard"
    logo_rel = getattr(row, "logo_rel_path", "") or ""
    logo_file = Path(logo_rel).name if logo_rel else ""
    has_logo = bool(logo_rel and resolve_media_file(logo_rel))
    cover_rel = getattr(row, "cover_image_rel_path", "") or ""
    cover_file = Path(cover_rel).name if cover_rel else ""
    has_cover = bool(cover_rel and resolve_media_file(cover_rel))
    used_paths = {s.image_rel_path for s in ordered_stories if s.image_rel_path}
    media_assets = (
        [
            serialize_media_asset(asset, used_paths=used_paths)
            for asset in (row.media_assets or [])
            if asset.rel_path and resolve_media_file(asset.rel_path)
        ]
        if include_media
        else []
    )
    outline = build_issue_outline(row)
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
        "cover_page_enabled": bool(getattr(row, "cover_page_enabled", False)),
        "cover_image_url": f"/api/factories/scoop/media/{cover_file}" if has_cover else "",
        "cover_teasers": parse_cover_teasers(getattr(row, "cover_teasers_json", "[]") or "[]"),
        "sidebar_widgets": parse_sidebar_widgets(row.sidebar_widgets_json),
        "media_assets": media_assets,
        "sections": [serialize_section(sec) for sec in ordered_sections],
        "section_count": len(ordered_sections),
        "est_pages": outline["est_pages"],
        "outline": outline,
        "is_builtin": row.is_builtin,
        "story_count": len(ordered_stories),
        "total_words": total_words,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }
    if include_stories:
        valid_sec_ids = {sec.id for sec in ordered_sections}
        stories_out: list[dict[str, Any]] = []
        for s in ordered_stories:
            story_sec = s.section_id if getattr(s, "section_id", None) in valid_sec_ids else None
            load_body = bool(
                include_bodies
                or (hydrate_section_id == "unassigned" and story_sec is None)
                or (isinstance(hydrate_section_id, int) and story_sec == hydrate_section_id)
            )
            stories_out.append(serialize_story(s, include_body=load_body))
        payload["stories"] = stories_out
    else:
        payload["stories"] = []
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
    section_id: Optional[int] = None,
) -> list[ScoopStory]:
    """Import selected Inkwell essays into a Scoop issue using normalized bylines and optional header cleanup."""
    clean_slot = slot if slot in ALLOWED_SLOTS else "feature"
    valid_section_id: Optional[int] = None
    if section_id is not None:
        sec_row = db.get(ScoopSection, int(section_id))
        if sec_row and sec_row.issue_id == issue.id:
            valid_section_id = sec_row.id
    existing_count = len(issue.stories or [])
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    imported: list[ScoopStory] = []

    for idx, sub_id in enumerate(submission_ids):
        sub = db.get(InkwellSubmission, int(sub_id))
        if not sub or not (sub.essay_text or "").strip():
            continue
        assigned_slot = "lead" if (existing_count == 0 and idx == 0) else clean_slot
        raw_body = (sub.essay_text or "").strip()
        extracted = extract_inkwell_import_fields(
            raw_body,
            raw_title=sub.title or "",
            raw_student_name=sub.student_name or "",
            clean_headers=clean_headers,
        )
        headline = extracted["headline"]
        byline = extracted["byline"]
        cleaned_body = extracted["body"]
        dateline = (sub.class_period or sub.assignment_name or sub.grade_level or "").strip()[:120]
        story_kicker = (
            kicker.strip()[:80]
            or (sub.assignment_name.strip().upper()[:40] if sub.assignment_name else "ESSAY")
        )
        story = ScoopStory(
            issue_id=issue.id,
            section_id=valid_section_id,
            source_kind="inkwell",
            inkwell_submission_id=sub.id,
            slot=assigned_slot,
            position=next_pos,
            kicker=story_kicker,
            headline=headline,
            subhead="",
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
        cover_page_enabled=bool(getattr(source, "cover_page_enabled", False)),
        cover_teasers_json=getattr(source, "cover_teasers_json", "[]") or "[]",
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
    if getattr(source, "cover_image_rel_path", ""):
        cover_src = resolve_media_file(source.cover_image_rel_path)
        if cover_src and cover_src.is_file():
            try:
                clone.cover_image_rel_path = save_issue_cover_bytes(clone.id, cover_src.read_bytes())
            except Exception:
                clone.cover_image_rel_path = ""

    ordered_sections = sorted(getattr(source, "sections", None) or [], key=lambda s: (s.position, s.id))
    section_map: dict[int, int] = {}
    for sec_idx, src_sec in enumerate(ordered_sections):
        cloned_sec = ScoopSection(
            issue_id=clone.id,
            title=src_sec.title,
            kicker=src_sec.kicker,
            subtitle=src_sec.subtitle,
            position=sec_idx,
            accent_color=src_sec.accent_color,
            target_pages=int(src_sec.target_pages or 0),
            start_on_recto=bool(src_sec.start_on_recto),
        )
        db.add(cloned_sec)
        db.flush()
        section_map[src_sec.id] = cloned_sec.id

    ordered = sorted(source.stories or [], key=lambda s: (s.position, s.id))
    for idx, src_story in enumerate(ordered):
        src_sec_id = getattr(src_story, "section_id", None)
        cloned_sec_id = section_map.get(src_sec_id) if src_sec_id is not None else None
        ed_status = getattr(src_story, "editorial_status", "draft") or "draft"
        if ed_status not in ALLOWED_EDITORIAL_STATUSES:
            ed_status = "draft"
        cloned_story = ScoopStory(
            issue_id=clone.id,
            section_id=cloned_sec_id,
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
            text_columns=max(0, min(3, int(getattr(src_story, "text_columns", 0) or 0))),
            box_height=max(0, min(1400, int(getattr(src_story, "box_height", 0) or 0))),
            page_break_before=bool(getattr(src_story, "page_break_before", False)),
            editorial_status=ed_status,
            target_pages=max(0, int(getattr(src_story, "target_pages", 0) or 0)),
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
