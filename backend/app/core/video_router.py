"""FastAPI router for CogWorks Video Studio (YouTube Shelf, Explainers, Omni Clips)."""

from __future__ import annotations

import json
import threading
import uuid
from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.ai_engine import AiUnavailableError, get_ai_config
from app.core.models import CodexNote, SrsCard, StudioVideo
from app.core.registry import FACTORIES_BY_ID
from app.core.video_curated_packs import install_curated_videos, list_curated_packs
from app.core.video_engine import (
    ALLOWED_OMNI_ASPECT_RATIOS,
    ALLOWED_OMNI_RESOLUTIONS,
    OMNI_MODEL,
    TTS_MODEL,
    TTS_VOICES,
    build_youtube_chapters_text,
    delete_video_files,
    fetch_youtube_oembed,
    format_timestamp_mmss,
    generate_explainer_storyboard,
    narrate_explainer_slides,
    parse_youtube_url,
    resolve_ffmpeg_exe,
    resolve_media_file,
    run_explainer_render_job,
    run_omni_clip_job,
    study_youtube_video,
)
from app.database import get_db

router = APIRouter(prefix="/api/videos", tags=["videos"])


def _safe_json_loads(raw: str, default: Any) -> Any:
    try:
        parsed = json.loads(raw or "")
        return parsed if isinstance(parsed, type(default)) else default
    except Exception:
        return default


def _serialize_video(row: StudioVideo) -> dict[str, Any]:
    spec = FACTORIES_BY_ID.get(row.factory_id)
    storyboard = _safe_json_loads(row.storyboard_json, {})
    slides = storyboard.get("slides") if isinstance(storyboard, dict) else None
    if isinstance(slides, list):
        for idx, slide in enumerate(slides):
            if isinstance(slide, dict):
                rel_audio = str(slide.get("audio_rel_path") or "").strip()
                if rel_audio and resolve_media_file(rel_audio):
                    slide["audio_url"] = f"/api/videos/{row.id}/audio/{idx}"
                else:
                    slide.pop("audio_url", None)

    media_file = resolve_media_file(row.media_rel_path) if row.media_rel_path else None
    thumb_file = resolve_media_file(row.thumbnail_rel_path) if row.thumbnail_rel_path else None

    return {
        "id": row.id,
        "factory_id": row.factory_id,
        "factory_name": spec.name if spec else (row.factory_id if row.factory_id != "global" else "Media Library"),
        "context_key": row.context_key,
        "context_title": row.context_title,
        "kind": row.kind,
        "title": row.title,
        "description": row.description,
        "source_url": row.source_url,
        "youtube_id": row.youtube_id,
        "channel_name": row.channel_name,
        "thumbnail_url": f"/api/videos/{row.id}/thumbnail" if thumb_file else row.thumbnail_url,
        "start_seconds": row.start_seconds,
        "duration_seconds": row.duration_seconds,
        "status": row.status,
        "error_message": row.error_message,
        "model_used": row.model_used,
        "media_url": f"/api/videos/{row.id}/media" if media_file else "",
        "bookmarks": _safe_json_loads(row.bookmarks_json, []),
        "study": _safe_json_loads(row.study_json, {}),
        "storyboard": storyboard,
        "youtube_meta": _safe_json_loads(row.youtube_meta_json, {}),
        "clip_config": _safe_json_loads(row.clip_config_json, {}),
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


class YoutubePinRequest(BaseModel):
    url: str = Field(..., min_length=3, max_length=1000)
    factory_id: str = Field(default="global", max_length=64)
    context_key: str = Field(default="general", max_length=120)
    context_title: str = Field(default="", max_length=200)
    title: str = Field(default="", max_length=240)
    notes: str = Field(default="", max_length=4000)
    start_seconds: Optional[int] = Field(default=None, ge=0)


class CuratedInstallRequest(BaseModel):
    pack_id: Optional[str] = Field(default=None, max_length=80)
    youtube_ids: Optional[list[str]] = None


class VideoUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, max_length=240)
    description: Optional[str] = Field(default=None, max_length=8000)
    start_seconds: Optional[int] = Field(default=None, ge=0)
    bookmarks: Optional[list[dict[str, Any]]] = None
    storyboard: Optional[dict[str, Any]] = None
    youtube_meta: Optional[dict[str, Any]] = None


class BookmarkCreateRequest(BaseModel):
    seconds: int = Field(..., ge=0)
    label: str = Field(..., min_length=1, max_length=140)
    note: str = Field(default="", max_length=500)


class StudyVideoRequest(BaseModel):
    focus_prompt: str = Field(default="", max_length=1000)
    force_refresh: bool = False


class PromoteCodexRequest(BaseModel):
    factory_id: Optional[str] = Field(default=None, max_length=64)
    chapter_id: Optional[str] = Field(default=None, max_length=120)
    heading: Optional[str] = Field(default=None, max_length=200)
    body: Optional[str] = Field(default=None, max_length=16000)
    callout_kind: Optional[str] = Field(default=None, max_length=24)
    callout_title: Optional[str] = Field(default=None, max_length=160)
    callout_body: Optional[str] = Field(default=None, max_length=1000)


class MintSrsCardInput(BaseModel):
    front: str = Field(..., min_length=1, max_length=500)
    back: str = Field(..., min_length=1, max_length=600)
    hint: str = Field(default="", max_length=240)
    topic: str = Field(default="", max_length=160)


class MintSrsRequest(BaseModel):
    unit_id: Optional[str] = Field(default=None, max_length=64)
    cards: Optional[list[MintSrsCardInput]] = None


class ExplainerDraftRequest(BaseModel):
    factory_id: str = Field(default="global", max_length=64)
    context_key: str = Field(default="general", max_length=120)
    context_title: str = Field(default="", max_length=200)
    title: str = Field(..., min_length=1, max_length=240)
    source_text: str = Field(..., min_length=10, max_length=12000)
    target_slides: int = Field(default=6, ge=3, le=8)
    voice: str = Field(default="Kore", max_length=40)
    style: str = Field(default="clear, engaging university educator", max_length=160)
    resolution: str = Field(default="720p", max_length=16)


class ExplainerRenderRequest(BaseModel):
    sync: bool = False


class OmniGenerateRequest(BaseModel):
    factory_id: str = Field(default="global", max_length=64)
    context_key: str = Field(default="general", max_length=120)
    context_title: str = Field(default="", max_length=200)
    title: str = Field(..., min_length=1, max_length=240)
    prompt: str = Field(..., min_length=5, max_length=4000)
    duration_sec: int = Field(default=8, ge=3, le=15)
    resolution: str = Field(default="720p", max_length=16)
    aspect_ratio: str = Field(default="16:9", max_length=16)
    confirm: bool = False
    sync: bool = False


@router.get("")
def list_videos(
    factory_id: Optional[str] = Query(default=None),
    context_key: Optional[str] = Query(default=None),
    kind: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    all_rows = db.scalars(
        select(StudioVideo).order_by(StudioVideo.updated_at.desc(), StudioVideo.id.desc())
    ).all()

    counts_by_factory: dict[str, int] = {}
    for row in all_rows:
        counts_by_factory[row.factory_id] = counts_by_factory.get(row.factory_id, 0) + 1

    filtered = all_rows
    if factory_id and factory_id != "all":
        filtered = [r for r in filtered if r.factory_id == factory_id]
    if context_key and context_key != "all":
        filtered = [r for r in filtered if r.context_key == context_key]
    if kind and kind != "all":
        filtered = [r for r in filtered if r.kind == kind]
    if q and q.strip():
        needle = q.strip().lower()
        filtered = [
            r
            for r in filtered
            if needle in (r.title or "").lower()
            or needle in (r.channel_name or "").lower()
            or needle in (r.context_title or "").lower()
            or needle in (r.description or "").lower()
            or needle in (r.factory_id or "").lower()
        ]

    cfg = get_ai_config(db, include_secret=False)
    return {
        "videos": [_serialize_video(r) for r in filtered],
        "counts_by_factory": counts_by_factory,
        "total": len(all_rows),
        "capabilities": {
            "has_gemini_key": bool(cfg.get("has_gemini_key")),
            "has_ffmpeg": bool(resolve_ffmpeg_exe()),
            "tts_model": TTS_MODEL,
            "tts_voices": TTS_VOICES,
            "omni_model": OMNI_MODEL,
        },
    }


@router.get("/curated")
def get_curated_videos(
    factory_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    pinned_ids = set(
        db.scalars(select(StudioVideo.youtube_id).where(StudioVideo.youtube_id != "")).all()
    )
    return list_curated_packs(pinned_ids, factory_id=factory_id)


@router.post("/curated/install")
def install_curated_video_pack(payload: CuratedInstallRequest, db: Session = Depends(get_db)):
    try:
        res = install_curated_videos(
            db,
            pack_id=payload.pack_id,
            youtube_ids=payload.youtube_ids,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    all_rows = db.scalars(select(StudioVideo)).all()
    counts_by_factory: dict[str, int] = {}
    for r in all_rows:
        counts_by_factory[r.factory_id] = counts_by_factory.get(r.factory_id, 0) + 1

    return {
        "installed": [_serialize_video(r) for r in res["inserted_rows"]],
        "installed_count": res["installed_count"],
        "skipped_count": res["skipped_count"],
        "counts_by_factory": counts_by_factory,
        "total": len(all_rows),
    }


@router.get("/{video_id}")
def get_video(video_id: int, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    return _serialize_video(row)


@router.post("/youtube")
def pin_youtube_video(payload: YoutubePinRequest, db: Session = Depends(get_db)):
    try:
        yt_id, parsed_start = parse_youtube_url(payload.url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    oembed = fetch_youtube_oembed(yt_id)
    title_clean = (payload.title or "").strip()[:240] or oembed["title"]
    start_sec = payload.start_seconds if payload.start_seconds is not None else parsed_start
    canonical_url = f"https://www.youtube.com/watch?v={yt_id}"
    if start_sec > 0:
        canonical_url += f"&t={start_sec}s"

    now = datetime.now(timezone.utc)
    row = StudioVideo(
        factory_id=(payload.factory_id or "global").strip()[:64] or "global",
        context_key=(payload.context_key or "general").strip()[:120] or "general",
        context_title=(payload.context_title or "").strip()[:200],
        kind="youtube",
        title=title_clean,
        description=(payload.notes or "").strip(),
        source_url=canonical_url,
        youtube_id=yt_id,
        channel_name=oembed["channel_name"],
        thumbnail_url=oembed["thumbnail_url"],
        start_seconds=start_sec,
        status="ready",
        created_at=now,
        updated_at=now,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_video(row)


@router.patch("/{video_id}")
def update_video(video_id: int, payload: VideoUpdateRequest, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    if payload.title is not None:
        cleaned = payload.title.strip()[:240]
        if not cleaned:
            raise HTTPException(status_code=400, detail="Video title cannot be empty.")
        row.title = cleaned
    if payload.description is not None:
        row.description = payload.description.strip()
    if payload.start_seconds is not None:
        row.start_seconds = payload.start_seconds
    if payload.bookmarks is not None:
        row.bookmarks_json = json.dumps(payload.bookmarks)
    if payload.storyboard is not None:
        row.storyboard_json = json.dumps(payload.storyboard)
        slides = payload.storyboard.get("slides") if isinstance(payload.storyboard, dict) else None
        if isinstance(slides, list):
            yt_meta = _safe_json_loads(row.youtube_meta_json, {})
            yt_meta["chapters_text"] = build_youtube_chapters_text(slides)
            row.youtube_meta_json = json.dumps(yt_meta)
    if payload.youtube_meta is not None:
        row.youtube_meta_json = json.dumps(payload.youtube_meta)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return _serialize_video(row)


@router.delete("/{video_id}")
def delete_video(video_id: int, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    delete_video_files(row)
    db.delete(row)
    db.commit()
    return {"ok": True, "deleted_id": video_id}


@router.post("/{video_id}/bookmarks")
def add_video_bookmark(video_id: int, payload: BookmarkCreateRequest, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    bookmarks = _safe_json_loads(row.bookmarks_json, [])
    bookmarks.append(
        {
            "id": uuid.uuid4().hex[:10],
            "seconds": int(payload.seconds),
            "timestamp": format_timestamp_mmss(payload.seconds),
            "label": payload.label.strip()[:140],
            "note": payload.note.strip()[:500],
        }
    )
    bookmarks.sort(key=lambda b: int(b.get("seconds", 0)))
    row.bookmarks_json = json.dumps(bookmarks)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return _serialize_video(row)


@router.delete("/{video_id}/bookmarks/{bookmark_id}")
def delete_video_bookmark(video_id: int, bookmark_id: str, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    bookmarks = _safe_json_loads(row.bookmarks_json, [])
    next_bm = [b for b in bookmarks if str(b.get("id")) != bookmark_id]
    row.bookmarks_json = json.dumps(next_bm)
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return _serialize_video(row)


@router.post("/{video_id}/study")
def analyze_youtube_video(video_id: int, payload: StudyVideoRequest = StudyVideoRequest(), db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    if row.kind != "youtube" or not row.youtube_id:
        raise HTTPException(status_code=400, detail="Multimodal YouTube study requires a YouTube video entry.")

    cached = _safe_json_loads(row.study_json, {})
    if cached and cached.get("summary") and not payload.force_refresh and not payload.focus_prompt.strip():
        return _serialize_video(row)

    try:
        study = study_youtube_video(db, row, focus_prompt=payload.focus_prompt)
    except AiUnavailableError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Video study failed: {exc}") from exc

    row.study_json = json.dumps(study)
    row.model_used = str(study.get("model_used") or "")
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return _serialize_video(row)


@router.post("/{video_id}/promote-codex")
def promote_video_to_codex(video_id: int, payload: PromoteCodexRequest = PromoteCodexRequest(), db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    study = _safe_json_loads(row.study_json, {})
    draft = study.get("codex_draft") if isinstance(study.get("codex_draft"), dict) else {}

    heading = (payload.heading or draft.get("heading") or f"Video Notes: {row.title}").strip()[:200]
    body = (payload.body or draft.get("body") or study.get("summary") or row.description).strip()
    if not body:
        raise HTTPException(status_code=400, detail="Run Gemini Video Study first or provide note body content.")

    callout_kind = (payload.callout_kind or draft.get("callout_kind") or "analogy").strip()[:24]
    callout_title = (payload.callout_title or draft.get("callout_title") or "Video Insight").strip()[:160]
    callout_body = (payload.callout_body or draft.get("callout_body") or "").strip()
    target_factory = (payload.factory_id or row.factory_id or "global").strip()[:64] or "global"
    target_chapter = (payload.chapter_id or row.context_key or "general").strip()[:120]

    note = CodexNote(
        factory_id=target_factory,
        chapter_id=target_chapter,
        source_type="video",
        lens="youtube_study",
        heading=heading,
        body=body,
        callout_kind=callout_kind,
        callout_title=callout_title,
        callout_body=callout_body,
        model_used=row.model_used or "gemini-video-study",
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return {
        "video_id": row.id,
        "note": {
            "id": note.id,
            "factory_id": note.factory_id,
            "chapter_id": note.chapter_id,
            "source_type": note.source_type,
            "lens": note.lens,
            "heading": note.heading,
            "body": note.body,
            "callout_kind": note.callout_kind,
            "callout_title": note.callout_title,
            "callout_body": note.callout_body,
            "model_used": note.model_used,
            "created_at": note.created_at.isoformat() if note.created_at else None,
        },
    }


@router.post("/{video_id}/mint-srs")
def mint_video_srs_cards(video_id: int, payload: MintSrsRequest = MintSrsRequest(), db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    study = _safe_json_loads(row.study_json, {})
    raw_cards: list[dict[str, str]] = []
    if payload.cards:
        raw_cards = [c.model_dump() for c in payload.cards]
    else:
        for item in study.get("flashcards") or []:
            if isinstance(item, dict) and item.get("front") and item.get("back"):
                raw_cards.append(
                    {
                        "front": str(item["front"]),
                        "back": str(item["back"]),
                        "hint": str(item.get("hint") or ""),
                        "topic": str(item.get("topic") or row.title),
                    }
                )

    if not raw_cards:
        raise HTTPException(status_code=400, detail="Run Gemini Video Study first or supply cards to mint.")

    unit_id = (payload.unit_id or row.context_key or "video-study").strip()[:64]
    created: list[dict[str, Any]] = []
    for item in raw_cards[:10]:
        card_id = f"{row.factory_id}-vid-{row.id}-{uuid.uuid4().hex[:6]}"
        card = SrsCard(
            id=card_id,
            factory_id=row.factory_id,
            unit_id=unit_id,
            topic=str(item.get("topic") or row.title)[:160],
            difficulty="core",
            card_type="video",
            front=str(item["front"]).strip(),
            back=str(item["back"]).strip(),
            hint=str(item.get("hint") or "").strip(),
            formula_or_smiles="",
        )
        db.add(card)
        created.append(
            {
                "id": card.id,
                "factory_id": card.factory_id,
                "unit_id": card.unit_id,
                "topic": card.topic,
                "front": card.front,
                "back": card.back,
                "hint": card.hint,
            }
        )
    db.commit()
    return {"created_count": len(created), "cards": created}


@router.post("/explainer/draft")
def create_explainer_draft(payload: ExplainerDraftRequest, db: Session = Depends(get_db)):
    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = spec.name if spec else (payload.factory_id or "CogWorks")

    storyboard, yt_meta, total_sec, model_used = generate_explainer_storyboard(
        db=db,
        factory_name=factory_name,
        title=payload.title.strip(),
        source_text=payload.source_text.strip(),
        target_slides=payload.target_slides,
        voice=payload.voice,
        style=payload.style,
        resolution=payload.resolution,
    )

    now = datetime.now(timezone.utc)
    row = StudioVideo(
        factory_id=(payload.factory_id or "global").strip()[:64] or "global",
        context_key=(payload.context_key or "general").strip()[:120] or "general",
        context_title=(payload.context_title or "").strip()[:200],
        kind="explainer",
        title=payload.title.strip()[:240],
        description=str(yt_meta.get("description") or "").strip(),
        duration_seconds=total_sec,
        status="draft",
        model_used=model_used,
        storyboard_json=json.dumps(storyboard),
        youtube_meta_json=json.dumps(yt_meta),
        created_at=now,
        updated_at=now,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_video(row)


@router.post("/{video_id}/explainer/narrate")
def narrate_explainer(video_id: int, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    if row.kind != "explainer":
        raise HTTPException(status_code=400, detail="Only explainer videos can be narrated.")
    try:
        updated = narrate_explainer_slides(db, row)
        return _serialize_video(updated)
    except AiUnavailableError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Narration failed: {exc}") from exc


@router.post("/{video_id}/explainer/render")
def render_explainer(
    video_id: int,
    payload: ExplainerRenderRequest = ExplainerRenderRequest(),
    db: Session = Depends(get_db),
):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    if row.kind != "explainer":
        raise HTTPException(status_code=400, detail="Only explainer videos support MP4 rendering.")
    if not resolve_ffmpeg_exe():
        raise HTTPException(status_code=400, detail="ffmpeg is not installed or available via imageio-ffmpeg.")

    row.status = "rendering"
    row.error_message = ""
    row.updated_at = datetime.now(timezone.utc)
    db.commit()

    if payload.sync:
        run_explainer_render_job(video_id)
        db.expire_all()
        refreshed = db.get(StudioVideo, video_id)
        if not refreshed:
            raise HTTPException(status_code=404, detail="Video not found after render.")
        return _serialize_video(refreshed)

    thread = threading.Thread(target=run_explainer_render_job, args=(video_id,), daemon=True)
    thread.start()
    db.refresh(row)
    return _serialize_video(row)


@router.post("/omni/generate")
def generate_omni_clip(payload: OmniGenerateRequest, db: Session = Depends(get_db)):
    if not payload.confirm:
        raise HTTPException(status_code=400, detail="Explicit confirmation is required before generating a Gemini Omni video clip.")
    if payload.resolution not in ALLOWED_OMNI_RESOLUTIONS:
        raise HTTPException(status_code=400, detail="Resolution must be one of 360p, 720p, or 1080p.")
    if payload.aspect_ratio not in ALLOWED_OMNI_ASPECT_RATIOS:
        raise HTTPException(status_code=400, detail="Aspect ratio must be 16:9 or 9:16.")

    cfg = get_ai_config(db, include_secret=True)
    if not (cfg.get("gemini_api_key") or "").strip():
        raise HTTPException(status_code=400, detail="Configure a Gemini API key in AI Settings before generating Omni video clips.")

    clip_cfg = {
        "model": OMNI_MODEL,
        "prompt": payload.prompt.strip(),
        "duration_sec": payload.duration_sec,
        "resolution": payload.resolution,
        "aspect_ratio": payload.aspect_ratio,
    }
    now = datetime.now(timezone.utc)
    row = StudioVideo(
        factory_id=(payload.factory_id or "global").strip()[:64] or "global",
        context_key=(payload.context_key or "general").strip()[:120] or "general",
        context_title=(payload.context_title or "").strip()[:200],
        kind="omni_clip",
        title=payload.title.strip()[:240],
        description=payload.prompt.strip(),
        duration_seconds=payload.duration_sec,
        status="generating",
        model_used=f"gemini/{OMNI_MODEL}",
        clip_config_json=json.dumps(clip_cfg),
        created_at=now,
        updated_at=now,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    vid_id = row.id

    if payload.sync:
        run_omni_clip_job(vid_id, payload.prompt, payload.duration_sec, payload.resolution, payload.aspect_ratio)
        db.expire_all()
        refreshed = db.get(StudioVideo, vid_id)
        if not refreshed:
            raise HTTPException(status_code=404, detail="Video not found after generation.")
        return _serialize_video(refreshed)

    thread = threading.Thread(
        target=run_omni_clip_job,
        args=(vid_id, payload.prompt, payload.duration_sec, payload.resolution, payload.aspect_ratio),
        daemon=True,
    )
    thread.start()
    return _serialize_video(row)


@router.get("/{video_id}/media")
def stream_video_media(
    video_id: int,
    download: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    row = db.get(StudioVideo, video_id)
    if not row or not row.media_rel_path:
        raise HTTPException(status_code=404, detail="Video media not found.")
    file_path = resolve_media_file(row.media_rel_path)
    if not file_path:
        raise HTTPException(status_code=404, detail="Video file missing from local media store.")
    headers = {"Cache-Control": "no-store"}
    if download:
        safe_slug = "".join(c if c.isalnum() or c in "-_" else "_" for c in row.title[:48]).strip("_") or f"cogworks_{row.id}"
        headers["Content-Disposition"] = f'attachment; filename="{safe_slug}.mp4"'
    return FileResponse(file_path, media_type="video/mp4", headers=headers)


@router.get("/{video_id}/thumbnail")
def stream_video_thumbnail(video_id: int, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row or not row.thumbnail_rel_path:
        raise HTTPException(status_code=404, detail="Video thumbnail not found.")
    file_path = resolve_media_file(row.thumbnail_rel_path)
    if not file_path:
        raise HTTPException(status_code=404, detail="Thumbnail file missing.")
    return FileResponse(file_path, media_type="image/png", headers={"Cache-Control": "no-store"})


@router.get("/{video_id}/audio/{slide_index}")
def stream_explainer_slide_audio(video_id: int, slide_index: int, db: Session = Depends(get_db)):
    row = db.get(StudioVideo, video_id)
    if not row:
        raise HTTPException(status_code=404, detail="Video not found.")
    storyboard = _safe_json_loads(row.storyboard_json, {})
    slides = storyboard.get("slides") if isinstance(storyboard, dict) else []
    if not isinstance(slides, list) or slide_index < 0 or slide_index >= len(slides):
        raise HTTPException(status_code=404, detail="Slide audio not found.")
    rel = str(slides[slide_index].get("audio_rel_path") or "").strip()
    file_path = resolve_media_file(rel) if rel else None
    if not file_path:
        raise HTTPException(status_code=404, detail="Audio file not generated yet.")
    return FileResponse(file_path, media_type="audio/wav", headers={"Cache-Control": "no-store"})
