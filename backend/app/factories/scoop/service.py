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
from app.factories.scoop.models import ScoopIssue, ScoopStory

IMAGE_MODEL = "gemini-nano-banana-2.1"
ALLOWED_FORMATS = {"newspaper", "magazine", "newsletter"}
ALLOWED_THEMES = {"newsprint", "cream", "dark"}
ALLOWED_SLOTS = {"lead", "feature", "column", "brief"}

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
        "image_caption": row.image_caption,
        "word_count": row.word_count or _count_words(row.body),
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def serialize_issue(row: ScoopIssue, include_stories: bool = True) -> dict[str, Any]:
    """Serialize a ScoopIssue edition with optional ordered stories."""
    ordered_stories = sorted(row.stories or [], key=lambda s: (s.position, s.id))
    total_words = sum((s.word_count or _count_words(s.body)) for s in ordered_stories)
    payload: dict[str, Any] = {
        "id": row.id,
        "masthead": row.masthead,
        "tagline": row.tagline,
        "issue_label": row.issue_label,
        "publish_date": row.publish_date,
        "format_style": row.format_style,
        "paper_theme": row.paper_theme,
        "accent_color": row.accent_color,
        "editors_letter": row.editors_letter,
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
                "student_name": (s.student_name or "").strip() or "Staff Writer",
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
) -> list[ScoopStory]:
    """Import selected Inkwell essays into a Scoop issue using full student_name bylines."""
    clean_slot = slot if slot in ALLOWED_SLOTS else "feature"
    existing_count = len(issue.stories or [])
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    imported: list[ScoopStory] = []

    for idx, sub_id in enumerate(submission_ids):
        sub = db.get(InkwellSubmission, int(sub_id))
        if not sub or not (sub.essay_text or "").strip():
            continue
        assigned_slot = "lead" if (existing_count == 0 and idx == 0) else clean_slot
        byline = (sub.student_name or "").strip() or "Staff Writer"
        dateline = (sub.class_period or sub.assignment_name or sub.grade_level or "").strip()[:120]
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
            headline=(sub.title or "Untitled Essay").strip()[:240],
            subhead=(sub.summary or "").strip()[:320],
            byline=byline[:160],
            dateline=dateline,
            pull_quote=extract_starter_pull_quote(sub.essay_text),
            body=sub.essay_text.strip(),
            word_count=sub.word_count or _count_words(sub.essay_text),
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


def generate_story_illustration(
    db: Session,
    story: ScoopStory,
    custom_prompt: str = "",
    style_hint: str = "",
) -> str:
    """Generate an on-demand editorial illustration with Gemini Nano Banana 2.1 and cache as JPEG."""
    cfg = get_ai_config(db, include_secret=True)
    api_key = (cfg.get("gemini_api_key") or "").strip()
    if not api_key:
        raise AiUnavailableError("Configure a Gemini API key in AI Settings to generate editorial artwork.")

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
                    "mime_type": "image/jpeg",
                    "aspect_ratio": "16:9",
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

    old_rel = story.image_rel_path
    rel_path = save_story_image_bytes(story.id, base64.b64decode(b64))
    delete_story_image_file(old_rel)
    return rel_path


def _image_to_data_uri(rel_path: str) -> str:
    """Encode a cached local JPEG image as an inline data URI for standalone HTML export."""
    path = resolve_media_file(rel_path)
    if not path:
        return ""
    try:
        raw = path.read_bytes()
        return f"data:image/jpeg;base64,{base64.b64encode(raw).decode('ascii')}"
    except OSError:
        return ""


def _render_paragraphs_html(body: str) -> str:
    paras = [p.strip() for p in re.split(r"\n\s*\n", body or "") if p.strip()]
    if not paras:
        return ""
    return "".join(f"<p>{html.escape(p).replace(chr(10), '<br/>')}</p>" for p in paras)


def render_issue_html(issue: ScoopIssue, standalone: bool = True) -> str:
    """Render a Scoop issue into standalone Print/PDF-ready HTML across all 3 formats & paper stocks."""
    theme_palette = {
        "newsprint": {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"},
        "cream": {"bg": "#faf7f0", "card": "#f2ede2", "ink": "#1e293b", "muted": "#64748b", "rule": "#dfd8c8"},
        "dark": {"bg": "#0b1120", "card": "#111a2e", "ink": "#e2e8f0", "muted": "#94a3b8", "rule": "#26334d"},
    }.get(issue.paper_theme, {"bg": "#f4efe4", "card": "#ebe4d5", "ink": "#1c1917", "muted": "#57534e", "rule": "#c5bba4"})

    accent = issue.accent_color or "#b91c1c"
    if not re.match(r"^#[0-9a-fA-F]{6}$", accent):
        accent = "#b91c1c"

    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    lead = next((s for s in ordered if s.slot == "lead"), ordered[0] if ordered else None)
    others = [s for s in ordered if lead is None or s.id != lead.id]

    def img_block(story: ScoopStory) -> str:
        if not story.image_rel_path:
            return ""
        src = _image_to_data_uri(story.image_rel_path) if standalone else f"/api/factories/scoop/media/{Path(story.image_rel_path).name}"
        if not src:
            return ""
        cap = f"<figcaption>{html.escape(story.image_caption)}</figcaption>" if story.image_caption else ""
        return f'<figure class="story-fig"><img src="{src}" alt="{html.escape(story.headline)}" />{cap}</figure>'

    def story_html(story: ScoopStory, is_lead: bool = False) -> str:
        kicker = f'<div class="kicker">{html.escape(story.kicker)}</div>' if story.kicker else ""
        subhead = f'<p class="subhead">{html.escape(story.subhead)}</p>' if story.subhead else ""
        dateline = f'<span class="dateline">{html.escape(story.dateline)}</span> — ' if story.dateline else ""
        pq = f'<blockquote class="pull-quote">{html.escape(story.pull_quote)}</blockquote>' if story.pull_quote else ""
        meta = f'<div class="byline">By <strong>{html.escape(story.byline)}</strong> · {story.word_count or _count_words(story.body)} words</div>'
        cls = "story lead-story" if is_lead else f"story slot-{html.escape(story.slot)}"
        paras_raw = [p.strip() for p in re.split(r"\n\s*\n", story.body or "") if p.strip()]
        if paras_raw:
            first = f"<p>{dateline}{html.escape(paras_raw[0]).replace(chr(10), '<br/>')}</p>"
            rest = "".join(f"<p>{html.escape(p).replace(chr(10), '<br/>')}</p>" for p in paras_raw[1:])
            body_markup = first + rest
        else:
            body_markup = ""
        return f"""
        <article class="{cls}">
          {kicker}
          <h2>{html.escape(story.headline)}</h2>
          {subhead}
          {meta}
          {img_block(story)}
          {pq}
          <div class="story-body">{body_markup}</div>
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

    if issue.format_style == "newsletter":
        toc_items = "".join(f"<li><strong>{html.escape(s.headline)}</strong> — <span>{html.escape(s.byline)}</span></li>" for s in ordered)
        toc_html = f'<section class="toc"><h3>In This Issue</h3><ol>{toc_items}</ol></section>' if ordered else ""
        body_sections = toc_html + letter_html + "".join(story_html(s, i == 0) for i, s in enumerate(ordered))
        wrap_cls = "edition edition-newsletter"
    elif issue.format_style == "magazine":
        lead_markup = story_html(lead, True) if lead else ""
        grid_markup = f'<div class="mag-grid">{"".join(story_html(s, False) for s in others)}</div>' if others else ""
        body_sections = letter_html + lead_markup + grid_markup
        wrap_cls = "edition edition-magazine"
    else:
        lead_markup = story_html(lead, True) if lead else ""
        grid_markup = f'<div class="news-grid">{"".join(story_html(s, False) for s in others)}</div>' if others else ""
        body_sections = letter_html + lead_markup + grid_markup
        wrap_cls = "edition edition-newspaper"

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(issue.masthead)} — {html.escape(issue.issue_label)}</title>
  <style>
    :root {{
      --bg: {theme_palette["bg"]};
      --card: {theme_palette["card"]};
      --ink: {theme_palette["ink"]};
      --muted: {theme_palette["muted"]};
      --rule: {theme_palette["rule"]};
      --accent: {accent};
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: Georgia, "Times New Roman", serif;
      line-height: 1.62;
    }}
    .toolbar {{
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 20px;
      background: rgba(15, 23, 42, 0.92);
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      border-bottom: 1px solid #334155;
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
      max-width: 1060px;
      margin: 0 auto;
      padding: 28px 24px 56px;
    }}
    .edition-newsletter {{ max-width: 720px; }}
    .masthead {{
      text-align: center;
      border-bottom: 4px double var(--ink);
      padding-bottom: 14px;
      margin-bottom: 20px;
    }}
    .edition-magazine .masthead {{ border-bottom: 3px solid var(--accent); text-align: left; }}
    .masthead h1 {{
      margin: 0;
      font-size: clamp(2.1rem, 4.5vw, 3.6rem);
      letter-spacing: -0.02em;
      line-height: 1.05;
    }}
    .tagline {{ color: var(--muted); font-style: italic; margin: 6px 0 10px; font-size: 1rem; }}
    .folio {{
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      border-top: 1px solid var(--rule);
      padding-top: 8px;
      font-family: system-ui, sans-serif;
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }}
    .editors-note, .toc {{
      background: var(--card);
      border-left: 4px solid var(--accent);
      padding: 14px 18px;
      margin-bottom: 22px;
      border-radius: 6px;
    }}
    .kicker {{
      font-family: system-ui, sans-serif;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 4px;
    }}
    .story {{ margin-bottom: 24px; padding-bottom: 18px; border-bottom: 1px solid var(--rule); }}
    .lead-story h2 {{ font-size: clamp(1.7rem, 3vw, 2.45rem); line-height: 1.12; margin: 4px 0 8px; }}
    .story h2 {{ font-size: 1.4rem; line-height: 1.2; margin: 4px 0 8px; }}
    .subhead {{ font-size: 1.05rem; color: var(--muted); margin: 0 0 10px; font-style: italic; }}
    .byline {{
      font-family: system-ui, sans-serif;
      font-size: 12px;
      color: var(--muted);
      margin-bottom: 12px;
    }}
    .dateline {{ font-family: system-ui, sans-serif; font-weight: 700; font-size: 12px; letter-spacing: 0.05em; text-transform: uppercase; }}
    .pull-quote {{
      margin: 14px 0;
      padding: 10px 16px;
      border-left: 3px solid var(--accent);
      font-size: 1.12rem;
      font-style: italic;
      background: var(--card);
    }}
    .story-fig {{ margin: 14px 0; }}
    .story-fig img {{ width: 100%; max-height: 420px; object-fit: cover; border-radius: 6px; display: block; }}
    .story-fig figcaption {{ font-family: system-ui, sans-serif; font-size: 11px; color: var(--muted); margin-top: 5px; }}
    .edition-newspaper .lead-story .story-body {{ column-count: 2; column-gap: 26px; column-rule: 1px solid var(--rule); }}
    .edition-magazine .lead-story .story-body p:first-of-type::first-letter {{
      float: left;
      font-size: 3.4rem;
      line-height: 0.85;
      padding-right: 8px;
      font-weight: 700;
      color: var(--accent);
    }}
    .news-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 22px; }}
    .mag-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }}
    .colophon {{
      text-align: center;
      margin-top: 32px;
      font-family: system-ui, sans-serif;
      font-size: 11px;
      color: var(--muted);
    }}
    @media (max-width: 720px) {{
      .edition-newspaper .lead-story .story-body {{ column-count: 1; }}
    }}
    @media print {{
      .toolbar {{ display: none; }}
      .edition {{ padding: 0; max-width: 100%; }}
      .story {{ break-inside: avoid-page; }}
    }}
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>Scoop Publishing</strong> · {html.escape(issue.format_style.title())} · {html.escape(issue.paper_theme.title())} Stock</span>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </div>
  <main class="{wrap_cls}">
    <header class="masthead">
      <h1>{html.escape(issue.masthead)}</h1>
      <div class="tagline">{html.escape(issue.tagline)}</div>
      <div class="folio">
        <span>{html.escape(issue.issue_label)}</span>
        <span>{html.escape(issue.publish_date)}</span>
        <span>{len(ordered)} {('Story' if len(ordered) == 1 else 'Stories')}</span>
      </div>
    </header>
    {body_sections}
    <footer class="colophon">
      Typeset with Scoop Publishing Studio · CogWorks
    </footer>
  </main>
</body>
</html>"""


def render_issue_markdown(issue: ScoopIssue) -> str:
    """Export a Scoop edition as clean Newsletter Markdown."""
    ordered = sorted(issue.stories or [], key=lambda s: (s.position, s.id))
    lines = [
        f"# {issue.masthead}",
        f"*{issue.tagline}* — **{issue.issue_label}** ({issue.publish_date})",
        "",
    ]
    if (issue.editors_letter or "").strip():
        lines.extend(["## From the Editor", "", issue.editors_letter.strip(), ""])
    if ordered:
        lines.append("## In This Issue")
        for idx, s in enumerate(ordered, 1):
            lines.append(f"{idx}. **{s.headline}** — {s.byline}")
        lines.append("")

    for s in ordered:
        lines.append("---")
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
    return "\n".join(lines).strip() + "\n"
