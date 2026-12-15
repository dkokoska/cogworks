"""FastAPI router and CogWorks lifecycle hooks for Scoop Publishing Studio."""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, get_ai_config
from app.core.models import StudioVideo
from app.core.video_engine import generate_explainer_storyboard, resolve_media_file
from app.database import get_db
from app.factories.inkwell.models import InkwellSubmission
from app.factories.inkwell.service import extract_essay_from_upload
from app.factories.scoop.ai_desk import (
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
    ALLOWED_SLOTS,
    ALLOWED_SPLIT_MODES,
    ALLOWED_THEMES,
    IMAGE_MODEL,
    _count_words,
    extract_starter_pull_quote,
    sanitize_sidebar_widgets,
)
from app.factories.scoop.documents import (
    build_issue_outline,
    extract_structured_document,
    parse_manuscript_into_items,
)
from app.factories.scoop.exporters import (
    build_issue_epub_bytes,
    build_issue_video_source_text,
    render_issue_booklet_html,
    render_issue_email_html,
    render_issue_html,
    render_issue_markdown,
)
from app.factories.scoop.media import (
    detach_story_image_to_photo_box,
    ensure_issue_media_asset,
    safe_delete_scoop_image_file,
    save_issue_logo_bytes,
    save_media_asset_bytes,
    save_story_image_bytes,
    sync_issue_media_assets,
    transfer_story_image,
)
from app.factories.scoop.models import ScoopIssue, ScoopMediaAsset, ScoopSection, ScoopStory
from app.factories.scoop.schemas import (
    AiDraftStoryRequest,
    AiPolishRequest,
    ApplyMediaRequest,
    DetachImageRequest,
    GenerateArtRequest,
    GenerateLogoRequest,
    ImportInkwellRequest,
    InsertPhotoArtRequest,
    IssueCreateRequest,
    IssueUpdateRequest,
    MediaToPhotoBoxRequest,
    ReorderSectionsRequest,
    ReorderStoriesRequest,
    SectionCreateRequest,
    SectionUpdateRequest,
    StoryCreateRequest,
    StoryUpdateRequest,
    TransferImageRequest,
    VideoBriefingRequest,
)
from app.factories.scoop.service import (
    clean_classroom_header,
    duplicate_issue_record,
    import_inkwell_submissions,
    list_inkwell_candidates,
    normalize_byline,
    seed_scoop_starter_issue,
    serialize_issue,
    serialize_section,
    serialize_story,
)

router = APIRouter(prefix="/api/factories/scoop", tags=["scoop"])

MAX_UPLOAD_IMAGE_BYTES = 15 * 1024 * 1024
MAX_DOC_UPLOAD_BYTES = 15 * 1024 * 1024


def _parse_section_scope(raw: Optional[str]) -> Optional[int | str]:
    if raw is None or not str(raw).strip():
        return None
    val = str(raw).strip().lower()
    if val == "unassigned":
        return "unassigned"
    try:
        return int(val)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="section_id must be an integer ID or 'unassigned'.") from exc


@router.get("/issues")
def list_issues(summary: bool = Query(default=False), db: Session = Depends(get_db)):
    seed_scoop_starter_issue(db, force=False)
    issues = db.scalars(select(ScoopIssue).order_by(ScoopIssue.updated_at.desc(), ScoopIssue.id.desc())).all()
    if not summary:
        for iss in issues:
            sync_issue_media_assets(db, iss)
    inkwell_count = len(db.scalars(select(InkwellSubmission.id)).all())
    cfg = get_ai_config(db, include_secret=False)
    return {
        "issues": [
            serialize_issue(
                i,
                include_stories=not summary,
                include_media=not summary,
            )
            for i in issues
        ],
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
    font_scale = payload.font_scale if payload.font_scale in ALLOWED_FONT_SCALES else "standard"
    pub_date = payload.publish_date.strip() or datetime.now(timezone.utc).strftime("%B %d, %Y")
    row = ScoopIssue(
        masthead=payload.masthead.strip()[:180],
        tagline=payload.tagline.strip()[:240],
        issue_label=payload.issue_label.strip()[:80],
        publish_date=pub_date[:64],
        format_style=fmt,
        paper_theme=theme,
        accent_color=payload.accent_color.strip()[:24] or "#b91c1c",
        font_scale=font_scale,
        is_builtin=False,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.get("/issues/{issue_id}")
def get_issue(
    issue_id: int,
    summary_bodies: bool = Query(default=False),
    hydrate_section_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    sync_issue_media_assets(db, row)
    scope = _parse_section_scope(hydrate_section_id)
    return serialize_issue(
        row,
        include_stories=True,
        include_bodies=not summary_bodies,
        hydrate_section_id=scope,
    )


@router.get("/issues/{issue_id}/outline")
def get_issue_outline(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    return build_issue_outline(row)


@router.post("/issues/{issue_id}/sections")
def create_issue_section(issue_id: int, payload: SectionCreateRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    next_pos = max((s.position for s in (getattr(issue, "sections", None) or [])), default=-1) + 1
    row = ScoopSection(
        issue_id=issue.id,
        title=payload.title.strip()[:180],
        kicker=(payload.kicker or "SECTION").strip().upper()[:80],
        subtitle=(payload.subtitle or "").strip()[:320],
        position=next_pos,
        accent_color=(payload.accent_color or "").strip()[:24],
        target_pages=max(0, min(500, int(payload.target_pages or 0))),
        start_on_recto=bool(payload.start_on_recto),
    )
    db.add(row)
    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    db.refresh(issue)
    return {"issue": serialize_issue(issue, include_stories=True), "section": serialize_section(row)}


@router.patch("/sections/{section_id}")
def update_issue_section(section_id: int, payload: SectionUpdateRequest, db: Session = Depends(get_db)):
    row = db.get(ScoopSection, section_id)
    if not row:
        raise HTTPException(status_code=404, detail="Section not found.")
    if payload.title is not None and payload.title.strip():
        row.title = payload.title.strip()[:180]
    if payload.kicker is not None:
        row.kicker = payload.kicker.strip().upper()[:80]
    if payload.subtitle is not None:
        row.subtitle = payload.subtitle.strip()[:320]
    if payload.accent_color is not None:
        row.accent_color = payload.accent_color.strip()[:24]
    if payload.target_pages is not None:
        row.target_pages = max(0, min(500, int(payload.target_pages)))
    if payload.start_on_recto is not None:
        row.start_on_recto = bool(payload.start_on_recto)
    now = datetime.now(timezone.utc)
    row.updated_at = now
    if row.issue:
        row.issue.updated_at = now
    db.commit()
    db.refresh(row)
    issue = db.get(ScoopIssue, row.issue_id)
    db.refresh(issue)
    return {"issue": serialize_issue(issue, include_stories=True), "section": serialize_section(row)}


@router.delete("/sections/{section_id}")
def delete_issue_section(section_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopSection, section_id)
    if not row:
        raise HTTPException(status_code=404, detail="Section not found.")
    issue_id = row.issue_id
    for st in db.scalars(select(ScoopStory).where(ScoopStory.section_id == row.id)).all():
        st.section_id = None
    db.delete(row)
    issue = db.get(ScoopIssue, issue_id)
    if issue:
        issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    if issue:
        db.refresh(issue)
        return serialize_issue(issue, include_stories=True)
    return {"ok": True, "deleted_section_id": section_id}


@router.post("/issues/{issue_id}/sections/reorder")
def reorder_issue_sections(issue_id: int, payload: ReorderSectionsRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    secs = list(getattr(issue, "sections", None) or [])
    by_id = {s.id: s for s in secs}
    pos = 0
    for sid in payload.section_ids:
        if sid in by_id:
            by_id[sid].position = pos
            pos += 1
    for s in secs:
        if s.id not in payload.section_ids:
            s.position = pos
            pos += 1
    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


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
    if payload.font_scale is not None:
        if payload.font_scale not in ALLOWED_FONT_SCALES:
            raise HTTPException(status_code=400, detail="font_scale must be compact, standard, or large.")
        row.font_scale = payload.font_scale
    if payload.editors_letter is not None:
        row.editors_letter = payload.editors_letter.strip()
    if payload.colophon is not None:
        row.colophon = payload.colophon.strip()[:240]
    if payload.sidebar_widgets is not None:
        row.sidebar_widgets_json = json.dumps(sanitize_sidebar_widgets(payload.sidebar_widgets))
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.post("/issues/{issue_id}/duplicate")
def duplicate_issue(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    cloned = duplicate_issue_record(db, row)
    return serialize_issue(cloned, include_stories=True)


@router.delete("/issues/{issue_id}")
def delete_issue(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    candidate_paths = (
        [st.image_rel_path for st in (row.stories or []) if st.image_rel_path]
        + [a.rel_path for a in (row.media_assets or []) if a.rel_path]
        + ([row.logo_rel_path] if getattr(row, "logo_rel_path", "") else [])
    )
    db.delete(row)
    db.commit()
    for rel in candidate_paths:
        safe_delete_scoop_image_file(db, rel)
    return {"ok": True, "deleted_id": issue_id}


@router.post("/issues/{issue_id}/logo")
async def upload_issue_logo(
    issue_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    raw = await file.read()
    if not raw or len(raw) > MAX_UPLOAD_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Logo image must be non-empty and under 15 MB.")
    old_logo = row.logo_rel_path
    try:
        row.logo_rel_path = save_issue_logo_bytes(row.id, raw)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid logo image: {exc}") from exc
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    if old_logo and old_logo != row.logo_rel_path:
        safe_delete_scoop_image_file(db, old_logo)
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.post("/issues/{issue_id}/generate-logo")
def create_issue_logo(
    issue_id: int,
    payload: GenerateLogoRequest = GenerateLogoRequest(),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    try:
        rel_path = generate_issue_logo(db, row, custom_prompt=payload.custom_prompt)
    except AiUnavailableError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    row.logo_rel_path = rel_path
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.delete("/issues/{issue_id}/logo")
def remove_issue_logo(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    old_logo = row.logo_rel_path
    row.logo_rel_path = ""
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    safe_delete_scoop_image_file(db, old_logo)
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.post("/issues/{issue_id}/media")
async def upload_issue_media_tray(
    issue_id: int,
    files: list[UploadFile] = File(...),
    credit: str = Form(default=""),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    added = 0
    for f in files[:20]:
        raw = await f.read()
        if not raw or len(raw) > MAX_UPLOAD_IMAGE_BYTES:
            continue
        try:
            rel_path = save_media_asset_bytes(row.id, raw)
        except Exception:
            continue
        label = Path(f.filename or "Photo").stem.strip()[:180]
        ensure_issue_media_asset(
            db,
            row.id,
            rel_path,
            label=label,
            credit=credit.strip()[:160],
            source_kind="upload",
        )
        added += 1
    if added == 0:
        raise HTTPException(status_code=400, detail="No valid image files under 15 MB were uploaded.")
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.delete("/issues/{issue_id}/media/{asset_id}")
def delete_issue_media_asset(issue_id: int, asset_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    asset = db.get(ScoopMediaAsset, asset_id)
    if not row or not asset or asset.issue_id != issue_id:
        raise HTTPException(status_code=404, detail="Media asset not found.")
    rel = asset.rel_path
    db.delete(asset)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    safe_delete_scoop_image_file(db, rel)
    db.refresh(row)
    return serialize_issue(row, include_stories=True)


@router.post("/issues/{issue_id}/media/{asset_id}/to-photo-box")
def insert_media_asset_as_photo_box(
    issue_id: int,
    asset_id: int,
    payload: MediaToPhotoBoxRequest = MediaToPhotoBoxRequest(),
    db: Session = Depends(get_db),
):
    issue = db.get(ScoopIssue, issue_id)
    asset = db.get(ScoopMediaAsset, asset_id)
    if not issue or not asset or asset.issue_id != issue_id:
        raise HTTPException(status_code=404, detail="Media asset not found.")
    if not resolve_media_file(asset.rel_path):
        raise HTTPException(status_code=404, detail="Media file is missing on disk.")
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    new_box = ScoopStory(
        issue_id=issue.id,
        source_kind="external",
        slot="photo",
        position=next_pos,
        kicker="PHOTO",
        headline=(asset.label or "Photo Box")[:240],
        subhead="",
        byline="",
        dateline="",
        pull_quote="",
        body="",
        image_rel_path=asset.rel_path,
        image_layout="banner",
        image_caption=(asset.label or "")[:240],
        image_credit=(asset.credit or "")[:160],
        col_span=2 if int(payload.col_span) >= 2 else 1,
        word_count=0,
    )
    db.add(new_box)
    now = datetime.now(timezone.utc)
    issue.updated_at = now
    db.commit()
    db.refresh(new_box)
    db.refresh(issue)
    return {"issue": serialize_issue(issue, include_stories=True), "story": serialize_story(new_box)}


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
        clean_headers=payload.clean_headers,
        section_id=payload.section_id,
    )
    if not imported:
        raise HTTPException(status_code=404, detail="No valid Inkwell essays matched the requested IDs.")
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.post("/issues/{issue_id}/stories/ai-draft")
def ai_draft_story(issue_id: int, payload: AiDraftStoryRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    try:
        draft, model_used = draft_story_from_headline(
            db=db,
            issue=issue,
            headline=payload.headline,
            target_words=payload.target_words,
            slot=payload.slot,
            kicker=payload.kicker,
            subhead=payload.subhead,
            angle_notes=payload.angle_notes,
        )
    except (AiUnavailableError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"draft": draft, "model_used": model_used}


@router.post("/issues/{issue_id}/stories")
def create_external_story(issue_id: int, payload: StoryCreateRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    valid_section_id: Optional[int] = None
    if payload.section_id is not None:
        sec_row = db.get(ScoopSection, int(payload.section_id))
        if not sec_row or sec_row.issue_id != issue.id:
            raise HTTPException(status_code=400, detail="Target section does not belong to this edition.")
        valid_section_id = sec_row.id
    ed_status = payload.editorial_status if payload.editorial_status in ALLOWED_EDITORIAL_STATUSES else "draft"
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    slot = payload.slot if payload.slot in ALLOWED_SLOTS else ("lead" if next_pos == 0 else "feature")
    body_clean = payload.body.strip()
    if slot not in {"photo", "section"} and not body_clean:
        raise HTTPException(status_code=422, detail="Story body is required.")
    byline_val = "" if (slot in {"photo", "section"} and not (payload.byline or "").strip()) else normalize_byline(payload.byline or "Staff Writer")
    default_kicker = "SECTION" if slot == "section" else ("PHOTO" if slot == "photo" else "FEATURE")
    row = ScoopStory(
        issue_id=issue.id,
        section_id=valid_section_id,
        source_kind="external",
        slot=slot,
        position=next_pos,
        kicker=(payload.kicker or default_kicker).strip().upper()[:80],
        headline=payload.headline.strip()[:240],
        subhead=payload.subhead.strip()[:320],
        byline=byline_val,
        dateline=payload.dateline.strip()[:120],
        pull_quote="" if slot in {"photo", "section"} else (payload.pull_quote or extract_starter_pull_quote(body_clean)).strip()[:320],
        body=body_clean,
        col_span=2 if slot == "section" else 1,
        editorial_status=ed_status,
        target_pages=max(0, min(200, int(payload.target_pages or 0))),
        word_count=0 if slot in {"photo", "section"} else _count_words(body_clean),
    )
    db.add(row)
    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.post("/issues/{issue_id}/documents/import-bulk")
async def import_bulk_documents(
    issue_id: int,
    files: list[UploadFile] = File(...),
    split_mode: str = Form(default="auto"),
    create_sections_from_files: bool = Form(default=False),
    section_id: Optional[int] = Form(default=None),
    byline: str = Form(default="Staff Writer"),
    clean_headers: bool = Form(default=True),
    db: Session = Depends(get_db),
):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")

    clean_split = split_mode if split_mode in ALLOWED_SPLIT_MODES else "auto"
    base_section_id: Optional[int] = None
    if section_id is not None:
        sec_row = db.get(ScoopSection, int(section_id))
        if not sec_row or sec_row.issue_id != issue.id:
            raise HTTPException(status_code=400, detail="Target section does not belong to this edition.")
        base_section_id = sec_row.id

    next_story_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    next_sec_pos = max((s.position for s in (getattr(issue, "sections", None) or [])), default=-1) + 1
    imported_stories = 0
    created_sections = 0
    skipped_files: list[str] = []

    for f in files[:60]:
        fname = f.filename or "Document.txt"
        raw = await f.read()
        if not raw or len(raw) > MAX_DOC_UPLOAD_BYTES:
            skipped_files.append(fname)
            continue
        try:
            text, detected_title, detected_author = extract_structured_document(db, fname, raw)
        except Exception:
            skipped_files.append(fname)
            continue
        if not text.strip():
            skipped_files.append(fname)
            continue

        resolved_byline = (
            normalize_byline(detected_author)
            if detected_author and byline.strip() in {"", "Staff Writer", "Guest Contributor"}
            else normalize_byline(byline or "Staff Writer")
        )
        parsed = parse_manuscript_into_items(text, fname, split_mode=clean_split)

        file_section_id = base_section_id
        if create_sections_from_files and file_section_id is None and not parsed["sections"]:
            stem_title = (detected_title or Path(fname).stem.replace("_", " ").replace("-", " ").title())[:180]
            file_sec = ScoopSection(
                issue_id=issue.id,
                title=stem_title or "Document Section",
                kicker="DOCUMENT",
                position=next_sec_pos,
                start_on_recto=True,
            )
            db.add(file_sec)
            db.flush()
            next_sec_pos += 1
            created_sections += 1
            file_section_id = file_sec.id

        for st_item in parsed["unassigned_stories"]:
            body = (
                clean_classroom_header(st_item["body"], student_name=detected_author, title=st_item["headline"])
                if clean_headers
                else st_item["body"]
            ).strip()
            if not body:
                continue
            slot = "lead" if next_story_pos == 0 else "feature"
            db.add(
                ScoopStory(
                    issue_id=issue.id,
                    section_id=file_section_id,
                    source_kind="external",
                    slot=slot,
                    position=next_story_pos,
                    kicker=(st_item.get("kicker") or "DISPATCH").upper()[:80],
                    headline=st_item["headline"][:240],
                    byline=resolved_byline,
                    pull_quote=extract_starter_pull_quote(body),
                    body=body,
                    editorial_status="draft",
                    word_count=_count_words(body),
                )
            )
            next_story_pos += 1
            imported_stories += 1

        for sec_item in parsed["sections"]:
            new_sec = ScoopSection(
                issue_id=issue.id,
                title=sec_item["title"][:180],
                kicker=(sec_item.get("kicker") or "SECTION").upper()[:80],
                position=next_sec_pos,
                start_on_recto=True,
            )
            db.add(new_sec)
            db.flush()
            next_sec_pos += 1
            created_sections += 1
            for st_item in sec_item["stories"]:
                body = (
                    clean_classroom_header(st_item["body"], student_name=detected_author, title=st_item["headline"])
                    if clean_headers
                    else st_item["body"]
                ).strip()
                if not body:
                    continue
                slot = "lead" if next_story_pos == 0 else "feature"
                db.add(
                    ScoopStory(
                        issue_id=issue.id,
                        section_id=new_sec.id,
                        source_kind="external",
                        slot=slot,
                        position=next_story_pos,
                        kicker=(st_item.get("kicker") or new_sec.title[:40]).upper()[:80],
                        headline=st_item["headline"][:240],
                        byline=resolved_byline,
                        pull_quote=extract_starter_pull_quote(body),
                        body=body,
                        editorial_status="draft",
                        word_count=_count_words(body),
                    )
                )
                next_story_pos += 1
                imported_stories += 1

    if imported_stories == 0:
        raise HTTPException(status_code=400, detail="No readable stories were extracted from the uploaded documents.")

    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return {
        "issue": serialize_issue(issue, include_stories=True),
        "imported_stories": imported_stories,
        "created_sections": created_sections,
        "skipped_files": skipped_files,
    }


@router.get("/stories/{story_id}")
def get_story(story_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    return serialize_story(row, include_body=True)


@router.post("/issues/{issue_id}/stories/insert-photo")
async def insert_photo_box(
    issue_id: int,
    file: UploadFile = File(...),
    caption: str = Form(default=""),
    credit: str = Form(default=""),
    kicker: str = Form(default="PHOTO"),
    col_span: int = Form(default=1),
    db: Session = Depends(get_db),
):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    raw = await file.read()
    if not raw or len(raw) > MAX_UPLOAD_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image must be non-empty and under 15 MB.")
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    cap_clean = caption.strip()[:240]
    stem = Path(file.filename or "Photo").stem.strip() or "Photo"
    row = ScoopStory(
        issue_id=issue.id,
        source_kind="external",
        slot="photo",
        position=next_pos,
        kicker=(kicker.strip() or "PHOTO").upper()[:80],
        headline=(cap_clean or stem)[:240],
        subhead="",
        byline="",
        dateline="",
        pull_quote="",
        body="",
        image_layout="banner",
        image_caption=cap_clean,
        image_credit=credit.strip()[:160],
        col_span=2 if int(col_span) >= 2 else 1,
        word_count=0,
    )
    db.add(row)
    db.flush()
    try:
        row.image_rel_path = save_story_image_bytes(row.id, raw)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Invalid image upload: {exc}") from exc
    ensure_issue_media_asset(
        db,
        issue.id,
        row.image_rel_path,
        label=cap_clean or stem,
        credit=credit.strip()[:160],
        source_kind="upload",
    )
    now = datetime.now(timezone.utc)
    row.updated_at = now
    issue.updated_at = now
    db.commit()
    db.refresh(row)
    db.refresh(issue)
    return {"issue": serialize_issue(issue, include_stories=True), "story": serialize_story(row)}


@router.post("/issues/{issue_id}/stories/insert-photo-ai")
def insert_photo_art_box(issue_id: int, payload: InsertPhotoArtRequest, db: Session = Depends(get_db)):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    cap_clean = payload.caption.strip()[:240]
    prompt_clean = payload.custom_prompt.strip()
    row = ScoopStory(
        issue_id=issue.id,
        source_kind="external",
        slot="photo",
        position=next_pos,
        kicker=(payload.kicker.strip() or "PHOTO").upper()[:80],
        headline=(cap_clean or prompt_clean or "Editorial Illustration")[:240],
        subhead="",
        byline="",
        dateline="",
        pull_quote="",
        body="",
        image_layout="banner",
        image_caption=cap_clean,
        image_credit=payload.credit.strip()[:160],
        col_span=2 if int(payload.col_span) >= 2 else 1,
        word_count=0,
    )
    db.add(row)
    db.flush()
    try:
        rel_path = generate_story_illustration(
            db,
            row,
            custom_prompt=prompt_clean,
        )
    except AiUnavailableError as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    row.image_rel_path = rel_path
    ensure_issue_media_asset(
        db,
        issue.id,
        rel_path,
        label=cap_clean or prompt_clean or "Editorial Illustration",
        credit=payload.credit.strip()[:160],
        source_kind="ai",
    )
    now = datetime.now(timezone.utc)
    row.updated_at = now
    issue.updated_at = now
    db.commit()
    db.refresh(row)
    db.refresh(issue)
    return {"issue": serialize_issue(issue, include_stories=True), "story": serialize_story(row)}


@router.post("/issues/{issue_id}/stories/upload-text")
async def upload_external_text_story(
    issue_id: int,
    file: UploadFile = File(...),
    byline: str = Query(default="Guest Contributor"),
    clean_headers: bool = Query(default=True),
    db: Session = Depends(get_db),
):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    raw = await file.read()
    if not raw or len(raw) > MAX_DOC_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Uploaded file must be non-empty and under 15 MB.")

    filename = file.filename or "Imported Story.txt"
    try:
        extracted = extract_essay_from_upload(db, filename, raw)
    except (ValueError, AiUnavailableError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    text = str(extracted.get("text") or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Uploaded file contains no readable text.")

    detected_title = str(extracted.get("detected_title") or "").strip()
    detected_student = str(extracted.get("detected_student") or "").strip()
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    fallback_title = Path(filename).stem.replace("_", " ").replace("-", " ").title()
    if lines and lines[0].startswith("#"):
        headline = lines[0].lstrip("#").strip()[:240] or detected_title or fallback_title
        body_raw = "\n\n".join(lines[1:]).strip() or text
    else:
        headline = (detected_title or fallback_title)[:240]
        body_raw = text

    body = (
        clean_classroom_header(body_raw, student_name=detected_student, title=headline)
        if clean_headers
        else body_raw
    )
    resolved_byline = (
        normalize_byline(detected_student)
        if detected_student and (byline.strip() in {"", "Guest Contributor", "Staff Writer"})
        else normalize_byline(byline or "Guest Contributor")
    )

    next_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    row = ScoopStory(
        issue_id=issue.id,
        source_kind="external",
        slot="lead" if next_pos == 0 else "feature",
        position=next_pos,
        kicker="DISPATCH",
        headline=headline,
        subhead="",
        byline=resolved_byline,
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


@router.post("/issues/{issue_id}/documents/import-bulk")
async def import_bulk_documents(
    issue_id: int,
    files: list[UploadFile] = File(...),
    split_mode: str = Form(default="auto"),
    create_sections_from_files: bool = Form(default=False),
    section_id: Optional[int] = Form(default=None),
    byline: str = Form(default="Staff Writer"),
    clean_headers: bool = Form(default=True),
    db: Session = Depends(get_db),
):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")

    clean_split = split_mode if split_mode in ALLOWED_SPLIT_MODES else "auto"
    base_section_id: Optional[int] = None
    if section_id is not None:
        sec_row = db.get(ScoopSection, int(section_id))
        if not sec_row or sec_row.issue_id != issue.id:
            raise HTTPException(status_code=400, detail="Target section does not belong to this edition.")
        base_section_id = sec_row.id

    next_story_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    next_sec_pos = max((s.position for s in (getattr(issue, "sections", None) or [])), default=-1) + 1
    imported_stories = 0
    created_sections = 0
    skipped_files: list[str] = []

    for f in files[:60]:
        fname = f.filename or "Document.txt"
        raw = await f.read()
        if not raw or len(raw) > MAX_DOC_UPLOAD_BYTES:
            skipped_files.append(fname)
            continue
        try:
            text, detected_title, detected_author = extract_structured_document(db, fname, raw)
        except Exception:
            skipped_files.append(fname)
            continue
        if not text.strip():
            skipped_files.append(fname)
            continue

        resolved_byline = (
            normalize_byline(detected_author)
            if detected_author and byline.strip() in {"", "Staff Writer", "Guest Contributor"}
            else normalize_byline(byline or "Staff Writer")
        )
        parsed = parse_manuscript_into_items(text, fname, split_mode=clean_split)

        file_section_id = base_section_id
        if create_sections_from_files and file_section_id is None and not parsed["sections"]:
            stem_title = (detected_title or Path(fname).stem.replace("_", " ").replace("-", " ").title())[:180]
            file_sec = ScoopSection(
                issue_id=issue.id,
                title=stem_title or "Document Section",
                kicker="DOCUMENT",
                position=next_sec_pos,
                start_on_recto=True,
            )
            db.add(file_sec)
            db.flush()
            next_sec_pos += 1
            created_sections += 1
            file_section_id = file_sec.id

        for st_item in parsed["unassigned_stories"]:
            body = (
                clean_classroom_header(st_item["body"], student_name=detected_author, title=st_item["headline"])
                if clean_headers
                else st_item["body"]
            ).strip()
            if not body:
                continue
            slot = "lead" if next_story_pos == 0 else "feature"
            db.add(
                ScoopStory(
                    issue_id=issue.id,
                    section_id=file_section_id,
                    source_kind="external",
                    slot=slot,
                    position=next_story_pos,
                    kicker=(st_item.get("kicker") or "DISPATCH").upper()[:80],
                    headline=st_item["headline"][:240],
                    byline=resolved_byline,
                    pull_quote=extract_starter_pull_quote(body),
                    body=body,
                    editorial_status="draft",
                    word_count=_count_words(body),
                )
            )
            next_story_pos += 1
            imported_stories += 1

        for sec_item in parsed["sections"]:
            new_sec = ScoopSection(
                issue_id=issue.id,
                title=sec_item["title"][:180],
                kicker=(sec_item.get("kicker") or "SECTION").upper()[:80],
                position=next_sec_pos,
                start_on_recto=True,
            )
            db.add(new_sec)
            db.flush()
            next_sec_pos += 1
            created_sections += 1
            for st_item in sec_item["stories"]:
                body = (
                    clean_classroom_header(st_item["body"], student_name=detected_author, title=st_item["headline"])
                    if clean_headers
                    else st_item["body"]
                ).strip()
                if not body:
                    continue
                slot = "lead" if next_story_pos == 0 else "feature"
                db.add(
                    ScoopStory(
                        issue_id=issue.id,
                        section_id=new_sec.id,
                        source_kind="external",
                        slot=slot,
                        position=next_story_pos,
                        kicker=(st_item.get("kicker") or new_sec.title[:40]).upper()[:80],
                        headline=st_item["headline"][:240],
                        byline=resolved_byline,
                        pull_quote=extract_starter_pull_quote(body),
                        body=body,
                        editorial_status="draft",
                        word_count=_count_words(body),
                    )
                )
                next_story_pos += 1
                imported_stories += 1

    if imported_stories == 0:
        raise HTTPException(status_code=400, detail="No readable stories were extracted from the uploaded documents.")

    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return {
        "issue": serialize_issue(issue, include_stories=True),
        "imported_stories": imported_stories,
        "created_sections": created_sections,
        "skipped_files": skipped_files,
    }


@router.get("/stories/{story_id}")
def get_story(story_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    return serialize_story(row, include_body=True)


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
    if payload.image_layout is not None:
        if payload.image_layout not in ALLOWED_IMAGE_LAYOUTS:
            raise HTTPException(status_code=400, detail="image_layout must be banner, float_left, float_right, or bottom.")
        row.image_layout = payload.image_layout
    if payload.image_caption is not None:
        row.image_caption = payload.image_caption.strip()[:240]
    if payload.image_credit is not None:
        row.image_credit = payload.image_credit.strip()[:160]
    if payload.image_fit is not None:
        if payload.image_fit not in ALLOWED_IMAGE_FITS:
            raise HTTPException(status_code=400, detail="image_fit must be cover or contain.")
        row.image_fit = payload.image_fit
    if payload.image_position is not None:
        if payload.image_position not in ALLOWED_IMAGE_POSITIONS:
            raise HTTPException(status_code=400, detail="image_position must be top, center, or bottom.")
        row.image_position = payload.image_position
    if payload.image_height is not None:
        ih = int(payload.image_height)
        row.image_height = 0 if ih < 120 else min(560, ih)
    if payload.col_span is not None:
        row.col_span = 2 if int(payload.col_span) >= 2 else 1
    if payload.box_height is not None:
        bh = int(payload.box_height)
        row.box_height = 0 if bh < 140 else min(1400, bh)
    if payload.page_break_before is not None:
        row.page_break_before = bool(payload.page_break_before)
    if payload.clear_section:
        row.section_id = None
    elif payload.section_id is not None:
        sec_row = db.get(ScoopSection, int(payload.section_id))
        if not sec_row or sec_row.issue_id != row.issue_id:
            raise HTTPException(status_code=400, detail="Target section does not belong to this edition.")
        row.section_id = sec_row.id
    if payload.editorial_status is not None:
        if payload.editorial_status not in ALLOWED_EDITORIAL_STATUSES:
            raise HTTPException(status_code=400, detail="editorial_status must be draft, review, or ready.")
        row.editorial_status = payload.editorial_status
    if payload.target_pages is not None:
        row.target_pages = max(0, min(200, int(payload.target_pages)))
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


@router.post("/issues/{issue_id}/documents/import-bulk")
async def import_bulk_documents(
    issue_id: int,
    files: list[UploadFile] = File(...),
    split_mode: str = Form(default="auto"),
    create_sections_from_files: bool = Form(default=False),
    section_id: Optional[int] = Form(default=None),
    byline: str = Form(default="Staff Writer"),
    clean_headers: bool = Form(default=True),
    db: Session = Depends(get_db),
):
    issue = db.get(ScoopIssue, issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")

    clean_split = split_mode if split_mode in ALLOWED_SPLIT_MODES else "auto"
    base_section_id: Optional[int] = None
    if section_id is not None:
        sec_row = db.get(ScoopSection, int(section_id))
        if not sec_row or sec_row.issue_id != issue.id:
            raise HTTPException(status_code=400, detail="Target section does not belong to this edition.")
        base_section_id = sec_row.id

    next_story_pos = max((s.position for s in (issue.stories or [])), default=-1) + 1
    next_sec_pos = max((s.position for s in (getattr(issue, "sections", None) or [])), default=-1) + 1
    imported_stories = 0
    created_sections = 0
    skipped_files: list[str] = []

    for f in files[:60]:
        fname = f.filename or "Document.txt"
        raw = await f.read()
        if not raw or len(raw) > MAX_DOC_UPLOAD_BYTES:
            skipped_files.append(fname)
            continue
        try:
            text, detected_title, detected_author = extract_structured_document(db, fname, raw)
        except Exception:
            skipped_files.append(fname)
            continue
        if not text.strip():
            skipped_files.append(fname)
            continue

        resolved_byline = (
            normalize_byline(detected_author)
            if detected_author and byline.strip() in {"", "Staff Writer", "Guest Contributor"}
            else normalize_byline(byline or "Staff Writer")
        )
        parsed = parse_manuscript_into_items(text, fname, split_mode=clean_split)

        file_section_id = base_section_id
        if create_sections_from_files and file_section_id is None and not parsed["sections"]:
            stem_title = (detected_title or Path(fname).stem.replace("_", " ").replace("-", " ").title())[:180]
            file_sec = ScoopSection(
                issue_id=issue.id,
                title=stem_title or "Document Section",
                kicker="DOCUMENT",
                position=next_sec_pos,
                start_on_recto=True,
            )
            db.add(file_sec)
            db.flush()
            next_sec_pos += 1
            created_sections += 1
            file_section_id = file_sec.id

        for st_item in parsed["unassigned_stories"]:
            body = (
                clean_classroom_header(st_item["body"], student_name=detected_author, title=st_item["headline"])
                if clean_headers
                else st_item["body"]
            ).strip()
            if not body:
                continue
            slot = "lead" if next_story_pos == 0 else "feature"
            db.add(
                ScoopStory(
                    issue_id=issue.id,
                    section_id=file_section_id,
                    source_kind="external",
                    slot=slot,
                    position=next_story_pos,
                    kicker=(st_item.get("kicker") or "DISPATCH").upper()[:80],
                    headline=st_item["headline"][:240],
                    byline=resolved_byline,
                    pull_quote=extract_starter_pull_quote(body),
                    body=body,
                    editorial_status="draft",
                    word_count=_count_words(body),
                )
            )
            next_story_pos += 1
            imported_stories += 1

        for sec_item in parsed["sections"]:
            new_sec = ScoopSection(
                issue_id=issue.id,
                title=sec_item["title"][:180],
                kicker=(sec_item.get("kicker") or "SECTION").upper()[:80],
                position=next_sec_pos,
                start_on_recto=True,
            )
            db.add(new_sec)
            db.flush()
            next_sec_pos += 1
            created_sections += 1
            for st_item in sec_item["stories"]:
                body = (
                    clean_classroom_header(st_item["body"], student_name=detected_author, title=st_item["headline"])
                    if clean_headers
                    else st_item["body"]
                ).strip()
                if not body:
                    continue
                slot = "lead" if next_story_pos == 0 else "feature"
                db.add(
                    ScoopStory(
                        issue_id=issue.id,
                        section_id=new_sec.id,
                        source_kind="external",
                        slot=slot,
                        position=next_story_pos,
                        kicker=(st_item.get("kicker") or new_sec.title[:40]).upper()[:80],
                        headline=st_item["headline"][:240],
                        byline=resolved_byline,
                        pull_quote=extract_starter_pull_quote(body),
                        body=body,
                        editorial_status="draft",
                        word_count=_count_words(body),
                    )
                )
                next_story_pos += 1
                imported_stories += 1

    if imported_stories == 0:
        raise HTTPException(status_code=400, detail="No readable stories were extracted from the uploaded documents.")

    issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(issue)
    return {
        "issue": serialize_issue(issue, include_stories=True),
        "imported_stories": imported_stories,
        "created_sections": created_sections,
        "skipped_files": skipped_files,
    }


@router.get("/stories/{story_id}")
def get_story(story_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    return serialize_story(row, include_body=True)


@router.delete("/stories/{story_id}")
def delete_story(story_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    old_rel = row.image_rel_path
    issue = row.issue
    db.delete(row)
    if issue:
        issue.updated_at = datetime.now(timezone.utc)
    db.commit()
    safe_delete_scoop_image_file(db, old_rel)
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
    old_rel = row.image_rel_path
    try:
        row.image_rel_path = save_story_image_bytes(row.id, raw)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image upload: {exc}") from exc
    if caption.strip():
        row.image_caption = caption.strip()[:240]
    ensure_issue_media_asset(
        db,
        row.issue_id,
        row.image_rel_path,
        label=row.image_caption or Path(file.filename or row.headline).stem,
        credit=row.image_credit,
        source_kind="upload",
    )
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    if old_rel and old_rel != row.image_rel_path:
        safe_delete_scoop_image_file(db, old_rel)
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
    ensure_issue_media_asset(
        db,
        row.issue_id,
        rel_path,
        label=row.image_caption or row.headline,
        credit=row.image_credit,
        source_kind="ai",
    )
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_story(row)


@router.delete("/stories/{story_id}/image")
def remove_story_image(story_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    if row.image_rel_path:
        ensure_issue_media_asset(
            db,
            row.issue_id,
            row.image_rel_path,
            label=row.image_caption or row.headline,
            credit=row.image_credit,
            source_kind="story",
        )
    row.image_rel_path = ""
    row.image_caption = ""
    row.image_credit = ""
    row.image_fit = "cover"
    row.image_position = "center"
    row.image_height = 0
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return serialize_story(row)


@router.post("/stories/{story_id}/apply-media")
def apply_media_asset_to_story(
    story_id: int,
    payload: ApplyMediaRequest,
    db: Session = Depends(get_db),
):
    row = db.get(ScoopStory, story_id)
    if not row:
        raise HTTPException(status_code=404, detail="Story not found.")
    asset = db.get(ScoopMediaAsset, payload.asset_id)
    if not asset or asset.issue_id != row.issue_id:
        raise HTTPException(status_code=404, detail="Media asset not found in this edition.")
    if not resolve_media_file(asset.rel_path):
        raise HTTPException(status_code=404, detail="Media file is missing on disk.")
    old_rel = row.image_rel_path
    row.image_rel_path = asset.rel_path
    if not row.image_caption and asset.label:
        row.image_caption = asset.label[:240]
    if not row.image_credit and asset.credit:
        row.image_credit = asset.credit[:160]
    now = datetime.now(timezone.utc)
    row.updated_at = now
    if row.issue:
        row.issue.updated_at = now
    db.commit()
    if old_rel and old_rel != row.image_rel_path:
        safe_delete_scoop_image_file(db, old_rel)
    issue = db.get(ScoopIssue, row.issue_id)
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.post("/stories/{story_id}/transfer-image")
def transfer_image_between_stories(
    story_id: int,
    payload: TransferImageRequest,
    db: Session = Depends(get_db),
):
    src = db.get(ScoopStory, story_id)
    target = db.get(ScoopStory, payload.target_story_id)
    if not src or not target:
        raise HTTPException(status_code=404, detail="Source or target story not found.")
    try:
        transfer_story_image(db, src, target, mode=payload.mode)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    issue = db.get(ScoopIssue, src.issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    db.refresh(issue)
    return serialize_issue(issue, include_stories=True)


@router.post("/stories/{story_id}/detach-image")
def detach_image_to_standalone_box(
    story_id: int,
    payload: DetachImageRequest = DetachImageRequest(),
    db: Session = Depends(get_db),
):
    src = db.get(ScoopStory, story_id)
    if not src:
        raise HTTPException(status_code=404, detail="Story not found.")
    try:
        new_box = detach_story_image_to_photo_box(db, src, keep_original=payload.keep_original)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    issue = db.get(ScoopIssue, src.issue_id)
    if not issue:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    db.refresh(issue)
    return {"issue": serialize_issue(issue, include_stories=True), "story": serialize_story(new_box)}


@router.get("/media/{filename}")
def serve_scoop_media(filename: str):
    if not re.match(r"^[A-Za-z0-9_.-]+$", filename):
        raise HTTPException(status_code=400, detail="Invalid media filename.")
    path = resolve_media_file(f"scoop/{filename}")
    if not path:
        raise HTTPException(status_code=404, detail="Media file not found.")
    media_type = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
    return FileResponse(path, media_type=media_type, headers={"Cache-Control": "no-store"})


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
    paper: str = Query(default="letter"),
    ink: str = Query(default="white"),
    margins: str = Query(default="standard"),
    flow: str = Query(default="continuous"),
    section_id: Optional[str] = Query(default=None),
    embed_images: Optional[bool] = Query(default=None),
    include_toc: bool = Query(default=False),
    book_mode: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    scope = _parse_section_scope(section_id)
    resolved_embed = True if download else (True if embed_images is None else bool(embed_images))
    html_str = render_issue_html(
        row,
        standalone=True,
        paper=paper,
        ink=ink,
        margins=margins,
        flow=flow,
        embed_images=resolved_embed,
        section_id=scope,
        include_toc=include_toc,
        book_mode=book_mode,
    )
    headers = {"Cache-Control": "no-store"}
    if download:
        slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", row.masthead).strip("_") or f"scoop_issue_{row.id}"
        headers["Content-Disposition"] = f'attachment; filename="{slug}.html"'
    return HTMLResponse(content=html_str, headers=headers)


@router.get("/issues/{issue_id}/export/epub")
def export_issue_epub(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    epub_bytes = build_issue_epub_bytes(row)
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", row.masthead).strip("_") or f"scoop_issue_{row.id}"
    return Response(
        content=epub_bytes,
        media_type="application/epub+zip",
        headers={
            "Content-Disposition": f'attachment; filename="{slug}.epub"',
            "Cache-Control": "no-store",
        },
    )


@router.get("/issues/{issue_id}/export/booklet")
def export_issue_booklet(
    issue_id: int,
    paper: str = Query(default="letter"),
    ink: str = Query(default="white"),
    download: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    html_str = render_issue_booklet_html(row, paper=paper, ink=ink)
    headers = {"Cache-Control": "no-store"}
    if download:
        slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", row.masthead).strip("_") or f"scoop_issue_{row.id}"
        headers["Content-Disposition"] = f'attachment; filename="{slug}_booklet.html"'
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


@router.get("/issues/{issue_id}/export/email-html")
def export_issue_email_html(issue_id: int, db: Session = Depends(get_db)):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", row.masthead).strip("_") or f"scoop_issue_{row.id}"
    return {
        "filename": f"{slug}_email.html",
        "html": render_issue_email_html(row),
    }


@router.post("/issues/{issue_id}/video-briefing")
def create_issue_video_briefing(
    issue_id: int,
    payload: VideoBriefingRequest = VideoBriefingRequest(),
    db: Session = Depends(get_db),
):
    row = db.get(ScoopIssue, issue_id)
    if not row:
        raise HTTPException(status_code=404, detail="Scoop issue not found.")
    if not (row.stories or []):
        raise HTTPException(status_code=400, detail="Add at least one story before generating a Video Briefing.")

    from app.core.video_router import _serialize_video  # lazy import avoids registry circular dependency

    title = f"{row.masthead} — {row.issue_label} Briefing"[:240]
    source_text = build_issue_video_source_text(row)
    storyboard, yt_meta, total_sec, model_used = generate_explainer_storyboard(
        db=db,
        factory_name="Scoop Publishing Studio",
        title=title,
        source_text=source_text,
        target_slides=payload.target_slides,
        voice=payload.voice,
        style="warm, crisp NPR-style magazine editor & broadcast host",
        resolution="720p",
    )
    now = datetime.now(timezone.utc)
    video = StudioVideo(
        factory_id="scoop",
        context_key=f"issue-{row.id}",
        context_title=f"{row.masthead} · {row.issue_label}"[:200],
        kind="explainer",
        title=title,
        description=str(yt_meta.get("description") or "").strip(),
        duration_seconds=total_sec,
        status="draft",
        model_used=model_used,
        storyboard_json=json.dumps(storyboard),
        youtube_meta_json=json.dumps(yt_meta),
        created_at=now,
        updated_at=now,
    )
    db.add(video)
    db.commit()
    db.refresh(video)
    return _serialize_video(video)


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
            font_scale=str(item.get("font_scale") or "standard")[:16],
            editors_letter=str(item.get("editors_letter") or ""),
            colophon=str(item.get("colophon") or "")[:240],
            sidebar_widgets_json=json.dumps(sanitize_sidebar_widgets(item.get("sidebar_widgets") or [])),
            is_builtin=bool(item.get("is_builtin", False)),
        )
        db.add(issue)
        db.flush()
        sec_map: dict[int, int] = {}
        for sec_idx, sec_item in enumerate(item.get("sections") or []):
            sec_row = ScoopSection(
                issue_id=issue.id,
                title=str(sec_item.get("title") or "Section")[:180],
                kicker=str(sec_item.get("kicker") or "SECTION")[:80],
                subtitle=str(sec_item.get("subtitle") or "")[:320],
                position=int(sec_item.get("position") if sec_item.get("position") is not None else sec_idx),
                accent_color=str(sec_item.get("accent_color") or "")[:24],
                target_pages=max(0, int(sec_item.get("target_pages") or 0)),
                start_on_recto=bool(sec_item.get("start_on_recto", False)),
            )
            db.add(sec_row)
            db.flush()
            if sec_item.get("id") is not None:
                sec_map[int(sec_item["id"])] = sec_row.id

        for idx, st in enumerate(item.get("stories") or []):
            body = str(st.get("body") or "").strip()
            slot = str(st.get("slot") or "feature")[:24]
            if not body and slot not in {"photo", "section"}:
                continue
            orig_sec_id = st.get("section_id")
            mapped_sec_id = sec_map.get(int(orig_sec_id)) if orig_sec_id is not None and int(orig_sec_id) in sec_map else None
            ed_status = str(st.get("editorial_status") or "draft")
            if ed_status not in ALLOWED_EDITORIAL_STATUSES:
                ed_status = "draft"
            db.add(
                ScoopStory(
                    issue_id=issue.id,
                    section_id=mapped_sec_id,
                    source_kind=str(st.get("source_kind") or "external")[:24],
                    inkwell_submission_id=st.get("inkwell_submission_id"),
                    slot=str(st.get("slot") or "feature")[:24],
                    position=int(st.get("position") if st.get("position") is not None else idx),
                    kicker=str(st.get("kicker") or "FEATURE")[:80],
                    headline=str(st.get("headline") or "Untitled Story")[:240],
                    subhead=str(st.get("subhead") or "")[:320],
                    byline=normalize_byline(str(st.get("byline") or "Staff Writer")),
                    dateline=str(st.get("dateline") or "")[:120],
                    pull_quote=str(st.get("pull_quote") or "")[:320],
                    body=body,
                    image_layout=str(st.get("image_layout") or "banner")[:16],
                    image_caption=str(st.get("image_caption") or "")[:240],
                    image_credit=str(st.get("image_credit") or "")[:160],
                    image_fit=str(st.get("image_fit") or "cover") if str(st.get("image_fit") or "cover") in ALLOWED_IMAGE_FITS else "cover",
                    image_position=str(st.get("image_position") or "center") if str(st.get("image_position") or "center") in ALLOWED_IMAGE_POSITIONS else "center",
                    image_height=max(0, min(560, int(st.get("image_height") or 0))),
                    col_span=2 if int(st.get("col_span") or 1) >= 2 else 1,
                    box_height=max(0, min(1400, int(st.get("box_height") or 0))),
                    page_break_before=bool(st.get("page_break_before", False)),
                    editorial_status=ed_status,
                    target_pages=max(0, min(200, int(st.get("target_pages") or 0))),
                    word_count=_count_words(body),
                )
            )
    db.commit()


def reset_scoop_progress(db: Session) -> None:
    seed_scoop_starter_issue(db, force=True)
