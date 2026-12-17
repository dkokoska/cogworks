"""Structured document/manuscript parser and Flatplan page/spine estimator for Scoop."""

from __future__ import annotations

import io
import math
import re
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Any

from app.factories.inkwell.service import extract_essay_from_upload
from app.factories.scoop.constants import (
    ALLOWED_EDITORIAL_STATUSES,
    ALLOWED_FONT_SCALES,
    ALLOWED_SPLIT_MODES,
    _count_words,
)
from app.factories.scoop.models import ScoopIssue, ScoopSection, ScoopStory

MAX_DOCX_XML_BYTES = 10 * 1024 * 1024

_PART_RE = re.compile(r"^(?:part)\s+(?:[ivxlcdm]+|\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b[:.\s-]*(.*)$", re.IGNORECASE)
_CHAPTER_RE = re.compile(r"^(?:chapter|chap\.?|ch\.?)\s+(?:[ivxlcdm]+|\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b[:.\s-]*(.*)$", re.IGNORECASE)


def _extract_docx_with_headings(content: bytes) -> tuple[str, str, str]:
    """Extract paragraphs from DOCX while preserving Heading1/Title as `#` and Heading2/Subtitle as `##`."""
    with zipfile.ZipFile(io.BytesIO(content)) as zf:
        names = set(zf.namelist())
        if "word/document.xml" not in names:
            raise ValueError("Invalid DOCX archive: missing word/document.xml")
        info = zf.getinfo("word/document.xml")
        if info.file_size > MAX_DOCX_XML_BYTES:
            raise ValueError("DOCX document.xml exceeds 10 MB safety cap.")
        raw_xml = zf.read("word/document.xml")

        core_title = ""
        core_author = ""
        if "docProps/core.xml" in names and zf.getinfo("docProps/core.xml").file_size < 1024 * 1024:
            try:
                core_root = ET.fromstring(zf.read("docProps/core.xml"))
                for elem in core_root.iter():
                    tag = elem.tag.rsplit("}", 1)[-1].lower()
                    txt = (elem.text or "").strip()
                    if tag == "title" and txt and not core_title:
                        core_title = txt[:240]
                    elif tag == "creator" and txt and not core_author:
                        core_author = txt[:160]
            except Exception:
                pass

    root = ET.fromstring(raw_xml)
    ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
    val_attr = f"{ns}val"
    blocks: list[str] = []
    first_heading = ""

    for p in root.iter(f"{ns}p"):
        texts = [t.text or "" for t in p.iter(f"{ns}t")]
        line = "".join(texts).strip()
        if not line:
            continue

        style_val = ""
        p_pr = p.find(f"{ns}pPr")
        if p_pr is not None:
            p_style = p_pr.find(f"{ns}pStyle")
            if p_style is not None:
                style_val = (p_style.attrib.get(val_attr) or p_style.attrib.get("val") or "").strip().lower()

        if re.match(r"^(?:heading\s*1|title|h1)$", style_val) and not line.startswith("#"):
            if not first_heading:
                first_heading = line[:240]
            blocks.append(f"# {line}")
        elif re.match(r"^(?:heading\s*2|subtitle|h2)$", style_val) and not line.startswith("#"):
            blocks.append(f"## {line}")
        else:
            blocks.append(line)

    text = "\n\n".join(blocks).strip()
    return text, (core_title or first_heading), core_author


def extract_structured_document(db, filename: str, content: bytes) -> tuple[str, str, str]:
    """Extract structured Markdown-friendly text, detected title, and author from TXT/MD/DOCX/PDF/images."""
    lower = (filename or "document.txt").lower().strip()
    ext = Path(lower).suffix

    if ext in {".txt", ".md", ".csv", ""}:
        text = content.decode("utf-8", errors="replace").strip()
        detected_title = ""
        for ln in text.splitlines():
            stripped = ln.strip()
            if stripped.startswith("# "):
                detected_title = stripped[2:].strip()[:240]
                break
        return text, detected_title, ""

    if ext == ".docx":
        try:
            text, detected_title, detected_author = _extract_docx_with_headings(content)
            if not text:
                raise ValueError("DOCX file contained no readable text.")
            return text, detected_title, detected_author
        except ValueError:
            raise
        except Exception as exc:
            raise ValueError(f"Could not parse DOCX file: {exc}") from exc

    extracted = extract_essay_from_upload(db, filename, content)
    text = str(extracted.get("text") or "").strip()
    detected_title = str(extracted.get("detected_title") or "").strip()[:240]
    detected_author = str(extracted.get("detected_student") or "").strip()[:160]
    return text, detected_title, detected_author


def _fallback_title_from_filename(filename: str) -> str:
    stem = Path(filename or "Document").stem.replace("_", " ").replace("-", " ").strip()
    return (stem.title() if stem else "Imported Document")[:240]


def _classify_heading_line(line: str) -> tuple[int, str] | None:
    """Return (level, clean_title) for Markdown headings or plain-text PART/CHAPTER headings."""
    stripped = line.strip()
    if not stripped:
        return None
    if stripped.startswith("# "):
        title = stripped[2:].strip()
        return (1, title[:240]) if title else None
    if stripped.startswith("## "):
        title = stripped[3:].strip()
        return (2, title[:240]) if title else None
    if len(stripped) <= 110 and not stripped.endswith("."):
        if _PART_RE.match(stripped):
            return (1, stripped[:240])
        if _CHAPTER_RE.match(stripped):
            return (2, stripped[:240])
    return None


def parse_manuscript_into_items(
    text: str,
    filename: str,
    split_mode: str = "auto",
) -> dict[str, Any]:
    """Split a manuscript into ordered sections and stories based on Markdown or Part/Chapter headings."""
    clean_text = (text or "").strip()
    mode = split_mode if split_mode in ALLOWED_SPLIT_MODES else "auto"
    fallback_title = _fallback_title_from_filename(filename)

    if not clean_text:
        return {"split_mode_used": "single", "sections": [], "unassigned_stories": []}

    lines = clean_text.splitlines()
    h1_count = 0
    h2_count = 0
    for ln in lines:
        classified = _classify_heading_line(ln)
        if classified:
            if classified[0] == 1:
                h1_count += 1
            elif classified[0] == 2:
                h2_count += 1

    if mode == "auto":
        if h1_count >= 2 and h2_count >= 2:
            effective_mode = "h2"
        elif h1_count >= 2 or (h1_count == 0 and h2_count >= 2):
            effective_mode = "h1"
        else:
            effective_mode = "single"
    else:
        effective_mode = mode

    if effective_mode == "single":
        non_empty = [ln.strip() for ln in lines if ln.strip()]
        headline = fallback_title
        body = clean_text
        if non_empty:
            first_cls = _classify_heading_line(non_empty[0])
            if first_cls:
                headline = first_cls[1]
                # Remove the first occurrence of that heading line
                first_idx = next((i for i, ln in enumerate(lines) if ln.strip() == non_empty[0]), 0)
                stripped_body = "\n".join(lines[first_idx + 1 :]).strip()
                if stripped_body:
                    body = stripped_body
        return {
            "split_mode_used": "single",
            "sections": [],
            "unassigned_stories": [{"headline": headline[:240], "body": body, "kicker": "FEATURE"}],
        }

    if effective_mode == "h1":
        # Split on level 1 headings if present, otherwise level 2 headings (e.g., standalone chapters)
        target_level = 1 if h1_count >= 1 else 2
        stories: list[dict[str, str]] = []
        current_title = ""
        current_lines: list[str] = []

        for ln in lines:
            classified = _classify_heading_line(ln)
            if classified and (classified[0] == target_level or (target_level == 1 and classified[0] == 1)):
                body_acc = "\n".join(current_lines).strip()
                if body_acc and (current_title or len(body_acc) >= 24):
                    stories.append(
                        {
                            "headline": (current_title or f"{fallback_title} — Intro")[:240],
                            "body": body_acc,
                            "kicker": "CHAPTER" if _CHAPTER_RE.match(current_title) else "FEATURE",
                        }
                    )
                current_title = classified[1]
                current_lines = []
            else:
                current_lines.append(ln)

        tail_body = "\n".join(current_lines).strip()
        if tail_body:
            stories.append(
                {
                    "headline": (current_title or fallback_title)[:240],
                    "body": tail_body,
                    "kicker": "CHAPTER" if _CHAPTER_RE.match(current_title) else "FEATURE",
                }
            )

        if not stories:
            return {
                "split_mode_used": "single",
                "sections": [],
                "unassigned_stories": [{"headline": fallback_title, "body": clean_text, "kicker": "FEATURE"}],
            }
        return {"split_mode_used": "h1", "sections": [], "unassigned_stories": stories}

    # effective_mode == "h2": Level-1 headings -> sections; Level-2 headings -> stories inside current section
    sections: list[dict[str, Any]] = []
    unassigned_stories: list[dict[str, str]] = []
    current_section: dict[str, Any] | None = None
    current_story_title = ""
    current_story_lines: list[str] = []

    def _flush_story() -> None:
        nonlocal current_story_title, current_story_lines
        body_acc = "\n".join(current_story_lines).strip()
        if body_acc and (current_story_title or len(body_acc) >= 24):
            item = {
                "headline": (
                    current_story_title
                    or (current_section["title"] if current_section else f"{fallback_title} — Front Matter")
                )[:240],
                "body": body_acc,
                "kicker": (current_section["title"][:40].upper() if current_section else "FEATURE"),
            }
            if current_section is not None:
                current_section["stories"].append(item)
            else:
                unassigned_stories.append(item)
        current_story_title = ""
        current_story_lines = []

    for ln in lines:
        classified = _classify_heading_line(ln)
        if classified and classified[0] == 1:
            _flush_story()
            sec_title = classified[1][:180]
            current_section = {
                "title": sec_title,
                "kicker": "PART" if _PART_RE.match(sec_title) else "SECTION",
                "stories": [],
            }
            sections.append(current_section)
        elif classified and classified[0] == 2:
            _flush_story()
            current_story_title = classified[1][:240]
        else:
            current_story_lines.append(ln)

    _flush_story()
    # Keep only non-empty sections or return cleanly
    sections = [s for s in sections if s["stories"]]
    if not sections and not unassigned_stories:
        unassigned_stories.append({"headline": fallback_title, "body": clean_text, "kicker": "FEATURE"})
    return {
        "split_mode_used": "h2",
        "sections": sections,
        "unassigned_stories": unassigned_stories,
    }


def _words_per_page(font_scale: str) -> int:
    if font_scale == "compact":
        return 560
    if font_scale == "large":
        return 360
    return 450


def estimate_story_pages(
    word_count: int,
    slot: str,
    font_scale: str = "standard",
    has_image: bool = False,
    target_pages: int = 0,
) -> float:
    """Estimate page footprint for a single story, photo box, or divider."""
    if target_pages and target_pages > 0:
        return float(target_pages)
    if slot == "section":
        return 0.25
    if slot == "photo":
        return 0.5
    wpp = _words_per_page(font_scale)
    min_pages = 0.25 if slot == "brief" else 0.35
    est = max(min_pages, (word_count / wpp) + (0.25 if has_image else 0.0))
    return round(est, 2)


def build_issue_outline(issue: ScoopIssue) -> dict[str, Any]:
    """Compute hierarchical section tree, page allocation (with recto blank versos), and spine width."""
    font_scale = issue.font_scale if issue.font_scale in ALLOWED_FONT_SCALES else "standard"
    ordered_sections: list[ScoopSection] = sorted(
        getattr(issue, "sections", None) or [],
        key=lambda s: (s.position, s.id),
    )
    ordered_stories: list[ScoopStory] = sorted(
        issue.stories or [],
        key=lambda s: (s.position, s.id),
    )

    valid_section_ids = {s.id for s in ordered_sections}
    stories_by_section: dict[int | None, list[ScoopStory]] = {None: []}
    for sec in ordered_sections:
        stories_by_section[sec.id] = []
    for st in ordered_stories:
        sid = st.section_id if getattr(st, "section_id", None) in valid_section_ids else None
        stories_by_section[sid].append(st)

    cover_page_enabled = bool(getattr(issue, "cover_page_enabled", False))
    pages_used = 1.0 if cover_page_enabled else 0.0
    if (issue.editors_letter or "").strip():
        pages_used += 0.35

    status_totals = {"draft": 0, "review": 0, "ready": 0}
    outline_sections: list[dict[str, Any]] = []

    groups: list[tuple[ScoopSection | None, list[ScoopStory]]] = []
    if stories_by_section[None] or not ordered_sections:
        groups.append((None, stories_by_section[None]))
    for sec in ordered_sections:
        groups.append((sec, stories_by_section[sec.id]))

    for sec, sec_stories in groups:
        inserted_blank_verso = False
        if sec is not None and sec.start_on_recto:
            if pages_used > math.floor(pages_used):
                pages_used = float(math.ceil(pages_used))
            next_page = int(pages_used) + 1
            if next_page % 2 == 0:
                pages_used += 1.0
                inserted_blank_verso = True

        sec_start_page = int(math.floor(pages_used)) + 1
        sec_words = 0
        sec_status = {"draft": 0, "review": 0, "ready": 0}
        story_entries: list[dict[str, Any]] = []

        for st in sec_stories:
            if getattr(st, "page_break_before", False) and pages_used > math.floor(pages_used):
                pages_used = float(math.ceil(pages_used))

            wc = st.word_count or _count_words(st.body)
            st_pages = estimate_story_pages(
                word_count=wc,
                slot=st.slot,
                font_scale=font_scale,
                has_image=bool(st.image_rel_path),
                target_pages=int(getattr(st, "target_pages", 0) or 0),
            )
            st_start = int(math.floor(pages_used)) + 1
            pages_used += st_pages
            st_end = max(st_start, int(math.ceil(pages_used)))

            ed_status = getattr(st, "editorial_status", "draft") or "draft"
            if ed_status not in ALLOWED_EDITORIAL_STATUSES:
                ed_status = "draft"
            if st.slot not in {"photo", "section"}:
                sec_words += wc
                sec_status[ed_status] += 1
                status_totals[ed_status] += 1

            story_entries.append(
                {
                    "id": st.id,
                    "section_id": st.section_id,
                    "slot": st.slot,
                    "position": st.position,
                    "kicker": st.kicker,
                    "headline": st.headline,
                    "byline": st.byline,
                    "editorial_status": ed_status,
                    "word_count": wc,
                    "target_pages": int(getattr(st, "target_pages", 0) or 0),
                    "est_pages": st_pages,
                    "start_page": st_start,
                    "end_page": st_end,
                    "has_image": bool(st.image_rel_path),
                    "page_break_before": bool(getattr(st, "page_break_before", False)),
                }
            )

        if sec is not None and not sec_stories:
            pages_used += 0.5
        sec_end_page = max(sec_start_page, int(math.ceil(max(1.0, pages_used))))
        sec_est_pages = round(max(0.0, sum(e["est_pages"] for e in story_entries)), 2)

        outline_sections.append(
            {
                "id": sec.id if sec else None,
                "title": sec.title if sec else "Front Matter & Features",
                "kicker": sec.kicker if sec else "FRONT MATTER",
                "subtitle": sec.subtitle if sec else "",
                "position": sec.position if sec else -1,
                "accent_color": (sec.accent_color or issue.accent_color) if sec else issue.accent_color,
                "target_pages": int(sec.target_pages or 0) if sec else 0,
                "start_on_recto": bool(sec.start_on_recto) if sec else False,
                "inserted_blank_verso": inserted_blank_verso,
                "start_page": sec_start_page,
                "end_page": sec_end_page,
                "est_pages": sec_est_pages,
                "word_count": sec_words,
                "story_count": len(sec_stories),
                "status_counts": sec_status,
                "stories": story_entries,
            }
        )

    total_est_pages = max(1, int(math.ceil(max(1.0, pages_used))))
    padded_pages = max(2, total_est_pages if total_est_pages % 2 == 0 else total_est_pages + 1)
    spine_mm_cream = round((padded_pages / 2) * 0.115, 2)
    spine_mm_white = round((padded_pages / 2) * 0.097, 2)

    return {
        "issue_id": issue.id,
        "cover_page_enabled": cover_page_enabled,
        "est_pages": total_est_pages,
        "padded_pages": padded_pages,
        "spine_mm_60lb_cream": spine_mm_cream,
        "spine_mm_50lb_white": spine_mm_white,
        "section_count": len(ordered_sections),
        "story_count": len(ordered_stories),
        "status_counts": status_totals,
        "sections": outline_sections,
    }
