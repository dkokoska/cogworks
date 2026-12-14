"""FastAPI router and CogWorks lifecycle hooks for Scoop Publishing Studio."""

from __future__ import annotations

import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, get_ai_config
from app.core.video_engine import resolve_media_file
from app.database import get_db
from app.factories.inkwell.models import InkwellSubmission
from app.factories.scoop.models import ScoopIssue, ScoopStory
from app.factories.scoop.service import (
    ALLOWED_FORMATS,
    ALLOWED_SLOTS,
    ALLOWED_THEMES,
    IMAGE_MODEL,
    _count_words,
    delete_story_image_file,
    draft_editors_letter,
    extract_starter_pull_quote,
    generate_story_illustration,
    import_inkwell_submissions,
    list_inkwell_candidates,
    polish_story_with_ai,
    render_issue_html,
    render_issue_markdown,
    save_story_image_bytes,
    seed_scoop_starter_issue,
    serialize_issue,
    serialize_story,
)

router = APIRouter(prefix="/api/factories/scoop", tags=["scoop"])

MAX_UPLOAD_IMAGE_BYTES = 15 * 1024 * 1024
MAX_TEXT_UPLOAD_BYTES = 2 * 1024 * 1024


class IssueCreateRequest(BaseModel):
    masthead: str = Field(default="The Inkwell Gazette", min_length=1, max_length=180)
    tagline: str = Field(default="Essays, Dispatches & Ideas Worth Reading", max_length=240)
    issue_label: str = Field(default="Vol. 1 · New Edition", max_length=80)
    publish_date: str = Field(default="", max_length=64)
    format_style: str = Field(default="newspaper", max_length=24)
    paper_theme: str = Field(default="newsprint", max_length=24)
    accent_color: str = Field(default="#b91c1c", max_length=24)


class IssueUpdateRequest(BaseModel):
    masthead: Optional[str] = Field(default=None, max_length=180)
    tagline: Optional[str] = Field(default=None, max_length=240)
    issue_label: Optional[str] = Field(default=None, max_length=80)
    publish_date: Optional[str] = Field(default=None, max_length=64)
    format_style: Optional[str] = Field(default=None, max_length=24)
    paper_theme: Optional[str] = Field(default=None, max_length=24)
    accent_color: Optional[str] = Field(default=None, max_length=24)
    editors_letter: Optional[str] = Field(default=None, max_length=8000)


class ImportInkwellRequest(BaseModel):
    submission_ids: list[int] = Field(..., min_length=1, max_length=30)
    slot: str = Field(default="feature", max_length=24)
    kicker: str = Field(default="", max_length=80)


class StoryCreateRequest(BaseModel):
    slot: str = Field(default="feature", max_length=24)
    kicker: str = Field(default="FEATURE", max_length=80)
    headline: str = Field(..., min_length=1, max_length=240)
    subhead: str = Field(default="", max_length=320)
    byline: str = Field(default="Staff Writer", max_length=160)
    dateline: str = Field(default="", max_length=120)
    pull_quote: str = Field(default="", max_length=320)
    body: str = Field(..., min_length=1, max_length=50000)


class StoryUpdateRequest(BaseModel):
    slot: Optional[str] = Field(default=None, max_length=24)
    kicker: Optional[str] = Field(default=None, max_length=80)
    headline: Optional[str] = Field(default=None, max_length=240)
    subhead: Optional[str] = Field(default=None, max_length=320)
    byline: Optional[str] = Field(default=None, max_length=160)
    dateline: Optional[str] = Field(default=None, max_length=120)
    pull_quote: Optional[str] = Field(default=None, max_length=320)
    body: Optional[str] = Field(default=None, max_length=50000)
    image_caption: Optional[str] = Field(default=None, max_length=240)


class ReorderStoriesRequest(BaseModel):
    story_ids: list[int] = Field(..., min_length=1)


class GenerateArtRequest(BaseModel):
    custom_prompt: str = Field(default="", max_length=2000)
    style_hint: str = Field(default="", max_length=300)
    caption: str = Field(default="", max_length=240)


class AiPolishRequest(BaseModel):
    mode: str = Field(default="headline_pack", max_length=32)
    apply: bool = False


@router.get("/issues")
def list_issues(db: Session = Depends(get_db)):
    seed_scoop_starter_issue(db, force=False)
    issues = db.scalars(select(ScoopIssue).order_by(ScoopIssue.updated_at.desc(), ScoopIssue.id.desc())).all()
    inkwell_count = len(db.scalars(select(InkwellSubmission.id)).all())
    cfg = get_ai_config(db, include_secret=False)
    return {
        "issues": [serialize_issue(i, include_stories=True) for i in issues],
        "inkwell_count": inkwell_count,
        "capabilities": {
            "has_gemini_key": bool(cfg.get("has_gemini_key")),
            "image_model": IMAGE_MODEL,
        },
    }


@router.post("/issues")
def create_issue(payload: IssueCreateRequest, db: Session = Depends(get_db)):
    fmt = payload.format_style if payload.format_style in ALLOWED_FORMATS else "newspaper"
    theme = payload.paper_theme if payload.paper_theme in ALLOWED_THEMES else "newsprint"
    pub_date = payload.publish_date.strip() or datetime.now(timezone.utc).strftime("%B %d, %Y")
    row = ScoopIssue(
        masthead=payload.masthead.strip()[:180],
        tagline=payload.tagline.strip()[:240],
        issue_label=payload.issue_label.strip()[:80],
        publish_date=pub_date[:64],
        format_style=fmt,
        paper_theme=theme,
        accent_color=payload.accent_color.strip()[:24] or "#b91c1c",
        is_builtin=False,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.get("/issues/{issue_id}")
def get_issue(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    return serialize_issue(row, include_stories=True)


@router.patch("/issues/{issue_id}")
def update_issue(issue_id: int, payload: IssueUpdateRequest, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    if payload.masthead is not None and payload.masthead.strip():
        row.masthead = payload.masthead.strip()[:180]
    if payload.tagline is not None:
        row.tagline = payload.tagline.strip()[:240]
    if payload.issue_label is not None:
        row.issue_label = payload.issue_label.strip()[:80]
    if payload.publish_date is not None:
        row.publish_date = payload.publish_date.strip()[:64]
    if payload.format_style is not None:
        if payload.format_style not in ALLOWED_FORMATS:
            raise HTTPException(status_code=400, detail="format_style must be newspaper, magazine, or newsletter.")
        row.format_style = payload.format_style
    if payload.paper_theme is not None:
        if payload.paper_theme not in ALLOWED_THEMES:
            raise HTTPException(status_code=400, detail="paper_theme must be newsprint, cream, or dark.")
        row.paper_theme = payload.paper_theme
    if payload.accent_color is not None and payload.accent_color.strip():
        row.accent_color = payload.accent_color.strip()[:24]
    if payload.editors_letter is not None:
        row.editors_letter = payload.editors_letter.strip()
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.delete("/issues/{issue_id}")
def delete_issue(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    for st in row.stories or []:
        delete_story_image_file(st.image_rel_path)
    db.delete(row)
    db.commit()
    return {"ok": True, "deleted_id": issue_id}


@router.get("/inkwell/candidates")
def read_inkwell_candidates(
    assignment_id: Optional[int] = Query(default=None),
    q: str = Query(default=""),
    db: Session = Depends(get_db),
):
    return list_inkwell_candidates(db, assignment_id=assignment_id, q=q)


@router.post("/issues/{issue_id}/stories/from-inkwell")
def pull_from_inkwell(issue_id: int, payload: ImportInkwellRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    imported = import_inkwell_submissions(
        db=db,
        issue=issue,
        submission_ids=payload.submission_ids,
        slot=payload.slot,
        kicker=payload.kicker,
    )
    if not imported:
        raise HTTPException(status_code=404, detail="No valid Inkwell essays matched the requested IDs.")
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.post("/issues/{issue_id}/stories")
def create_external_story(issue_id: int, payload: StoryCreateRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    slot = payload.slot if payload.slot in ALLOWED_SLOTS else ("lead" if next_pos == 0 else "feature")
    body_clean = payload.body.strip()
    row = ScoopStory(
        issue_id=issue.id,
        source_kind="external",
        slot=slot,
        position=next_pos,
        kicker=(payload.kicker or "FEATURE").strip().upper()[:80],
        headline=payload.headline.strip()[:240],
        subhead=payload.subhead.strip()[:320],
        byline=(payload.byline or "Staff Writer").strip()[:160],
        dateline=payload.dateline.strip()[:120],
        pull_quote=(payload.pull_quote or extract_starter_pull_quote(body_clean)).strip()[:320],
        body=body_clean,
        word_count=_count_words(body_clean),
    )
    db.add(row)
    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.post("/issues/{issue_id}/stories/upload-text")
async def upload_external_text_story(
    issue_id: int,
    file: UploadFile = File(...),
    byline: str = Query(default="Guest Contributor"),
    db: Session = Depends(get_db),
):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    raw = await file.read()
    if not raw or len(raw) > MAX_TEXT_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Text/Markdown file must be non-empty and under 2 MB.")
    text = raw.decode("utf-8", errors="replace").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Uploaded file contains no readable text.")

    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    fallback_title = Path(file.filename or "Imported Story").stem.replace("_", " ").replace("-", " ").title()
    if lines and lines[0].startswith("#"):
        headline = lines[0].lstrip("#").strip()[:240] or fallback_title
        body = "\n\n".join(lines[1:]).strip() or text
    else:
        headline = fallback_title[:240]
        body = text

    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    row = ScoopStory(
        issue_id=issue.id,
        source_kind="external",
        slot="lead" if next_pos == 0 else "feature",
        position=next_pos,
        kicker="DISPATCH",
        headline=headline,
        subhead="",
        byline=byline.strip()[:160] or "Guest Contributor",
        dateline="",
        pull_quote=extract_starter_pull_quote(body),
        body=body,
        word_count=_count_words(body),
    )
    db.add(row)
    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.patch("/stories/{story_id}")
def update_story(story_id: int, payload: StoryUpdateRequest, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    if payload.slot is not None:
        if payload.slot not in ALLOWED_SLOTS:
            raise HTTPException(status_code=400, detail="Invalid story slot.")
        row.slot = payload.slot
    if payload.kicker is not None:
        row.kicker = payload.kicker.strip().upper()[:80]
    if payload.headline is not None and payload.headline.strip():
        row.headline = payload.headline.strip()[:240]
    if payload.subhead is not None:
        row.subhead = payload.subhead.strip()[:320]
    if payload.byline is not None and payload.byline.strip():
        row.byline = payload.byline.strip()[:160]
    if payload.dateline is not None:
        row.dateline = payload.dateline.strip()[:120]
    if payload.pull_quote is not None:
        row.pull_quote = payload.pull_quote.strip()[:320]
    if payload.body is not None and payload.body.strip():
        row.body = payload.body.strip()
        row.word_count = _count_words(row.body)
    if payload.image_caption is not None:
        row.image_caption = payload.image_caption.strip()[:240]
    now = datetime.now(timezone.utc)
    row.updated_at = now
    if row.issue:
        row.issue.updated_at = now
    db.commit()
    db.refresh(row)
    return serialize_story(row)


@router.post("/issues/{issue_id}/reorder")
def reorder_issue_stories(issue_id: int, payload: ReorderStoriesRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    by_id = {s.id: s for s in (issue.stories or [])}
    pos = 0
    for sid in payload.story_ids:
        if sid in by_id:
            by_id[sid].position = pos
            pos += 1
    for s in issue.stories or []:
        if s.id not in payload.story_ids:
            s.position = pos
            pos += 1
    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.delete("/stories/{story_id}")
def delete_story(story_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    delete_story_image_file(row.image_rel_path)
    issue = row.issue
    db.delete(row)
    if issue:
        issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"ok": True, "deleted_id": story_id}


@router.post("/stories/{story_id}/image")
async def upload_story_image(
    story_id: int,
    file: UploadFile = File(...),
    caption: str = Query(default=""),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    raw = await file.read()
    if not raw or len(raw) > MAX_UPLOAD_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image must be non-empty and under 15 MB.")
    try:
        old_rel = row.image_rel_path
        row.image_rel_path = save_story_image_bytes(row.id, raw)
        delete_story_image_file(old_rel)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image upload: {exc}") from exc
    if caption.strip():
        row.image_caption = caption.strip()[:240]
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_story(row)


@router.post("/stories/{story_id}/generate-art")
def create_story_art(story_id: int, payload: GenerateArtRequest = GenerateArtRequest(), db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    try:
        rel_path = generate_story_illustration(
            db,
            row,
            custom_prompt=payload.custom_prompt,
            style_hint=payload.style_hint,
        )
    except AiUnavailableError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    row.image_rel_path = rel_path
    if payload.caption.strip():
        row.image_caption = payload.caption.strip()[:240]
    elif not row.image_caption:
        row.image_caption = f"Editorial illustration for “{row.headline[:120]}”"
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_story(row)


@router.delete("/stories/{story_id}/image")
def remove_story_image(story_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    delete_story_image_file(row.image_rel_path)
    row.image_rel_path = ""
    row.image_caption = ""
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_story(row)


@router.get("/media/{filename}")
def serve_scoop_media(filename: str):
    if not re.match(r"^[A-Za-z0-9_.-]+$", filename):
        raise HTTPException(status_code=400, detail="Invalid media filename.")
    path = resolve_media_file(f"scoop/{filename}")
    if not path:
        raise HTTPException(status_code=404, detail="Media file not found.")
    return FileResponse(path, media_type="image/jpeg", headers={"Cache-Control": "no-store"})


@router.post("/stories/{story_id}/ai-polish")
def ai_polish_story(story_id: int, payload: AiPolishRequest = AiPolishRequest(), db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    try:
        suggestion, model_used = polish_story_with_ai(db, row, mode=payload.mode)
    except AiUnavailableError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if payload.apply:
        row.kicker = suggestion["kicker"]
        row.headline = suggestion["headline"]
        row.subhead = suggestion["subhead"]
        row.pull_quote = suggestion["pull_quote"]
        if suggestion.get("body"):
            row.body = suggestion["body"]
            row.word_count = _count_words(row.body)
        row.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(row)

    return {
        "suggestion": suggestion,
        "model_used": model_used,
        "story": serialize_story(row),
    }


@router.post("/issues/{issue_id}/ai-editors-letter")
def ai_editors_letter(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    try:
        letter, model_used = draft_editors_letter(db, row)
    except (AiUnavailableError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    row.editors_letter = letter
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return {"issue": serialize_issue(row, include_stories=True), "model_used": model_used}


@router.get("/issues/{issue_id}/export/html")
def export_issue_html(
    issue_id: int,
    download: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    html_str = render_issue_html(row, standalone=True)
    headers = {"Cache-Control": "no-store"}
    if download:
        slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", row.masthead).strip("_") or f"scoop_issue_{row.id}"
        headers["Content-Disposition"] = f'attachment; filename="{slug}.html"'
    return HTMLResponse(content=html_str, headers=headers)


@router.get("/issues/{issue_id}/export/markdown")
def export_issue_markdown(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", row.masthead).strip("_") or f"scoop_issue_{row.id}"
    return {
        "filename": f"{slug}.md",
        "markdown": render_issue_markdown(row),
    }


# ── CogWorks Suite Lifecycle Hooks ──

def seed_scoop_data(db: Session, force: bool = False) -> None:
    seed_scoop_starter_issue(db, force=force)


def get_scoop_summary_metrics(db: Session) -> dict[str, Any]:
    issues = db.scalars(select(ScoopIssue)).all()
    stories = db.scalars(select(ScoopStory)).all()
    inkwell_pool = db.scalars(select(InkwellSubmission.id)).all()
    return {
        "issues": len(issues),
        "stories": len(stories),
        "inkwell_pool": len(inkwell_pool),
    }


def export_scoop_snapshot(db: Session) -> dict[str, Any]:
    issues = db.scalars(select(ScoopIssue).order_by(ScoopIssue.id.asc())).all()
    return {
        "issues": [serialize_issue(i, include_stories=True) for i in issues],
    }


def import_scoop_snapshot(db: Session, payload: dict[str, Any]) -> None:
    for item in payload.get("issues") or []:
        issue = ScoopIssue(
            masthead=str(item.get("masthead") or "The Inkwell Gazette")[:180],
            tagline=str(item.get("tagline") or "")[:240],
            issue_label=str(item.get("issue_label") or "Vol. 1")[:80],
            publish_date=str(item.get("publish_date") or "")[:64],
            format_style=str(item.get("format_style") or "newspaper")[:24],
            paper_theme=str(item.get("paper_theme") or "newsprint")[:24],
            accent_color=str(item.get("accent_color") or "#b91c1c")[:24],
            editors_letter=str(item.get("editors_letter") or ""),
            is_builtin=bool(item.get("is_builtin", False)),
        )
        db.add(issue)
        db.flush()
        for idx, st in enumerate(item.get("stories") or []):
            body = str(st.get("body") or "").strip()
            if not body:
                continue
            db.add(
                ScoopStory(
                    issue_id=issue.id,
                    source_kind=str(st.get("source_kind") or "external")[:24],
                    inkwell_submission_id=st.get("inkwell_submission_id"),
                    slot=str(st.get("slot") or "feature")[:24],
                    position=int(st.get("position") if st.get("position") is not None else idx),
                    kicker=str(st.get("kicker") or "FEATURE")[:80],
                    headline=str(st.get("headline") or "Untitled Story")[:240],
                    subhead=str(st.get("subhead") or "")[:320],
                    byline=str(st.get("byline") or "Staff Writer")[:160],
                    dateline=str(st.get("dateline") or "")[:120],
                    pull_quote=str(st.get("pull_quote") or "")[:320],
                    body=body,
                    image_caption=str(st.get("image_caption") or "")[:240],
                    word_count=_count_words(body),
                )
            )
    db.commit()


def reset_scoop_progress(db: Session) -> None:
    seed_scoop_starter_issue(db, force=True)
