"""Shared FastAPI router for CogWorks (/api/suite, /api/study/due, /api/srs, /api/labs, /api/settings/ai, /api/ai)."""

from __future__ import annotations

import base64
import json
import re
import threading
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Literal, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, Response, StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.ai_engine import (
    critique_sketch_reply,
    distill_codex_material,
    explain_concept_briefly,
    generate_audio_briefing_script,
    generate_codex_deep_dive,
    generate_custom_drill,
    get_ai_config,
    grade_open_answer,
    narrate_formula_steps,
    probe_ai_status,
    socratic_tutor_reply,
    stream_socratic_tutor_reply,
    synthesize_concept_bridge,
    update_ai_config,
)
from app.core.maintenance import (
    build_obsidian_vault_zip,
    clean_history,
    compact_database,
    delete_history_item,
    export_study_item,
    get_activity_pulse,
    get_history_summary,
)
from app.core.math_solver import MAX_FORMULA_LEN, analyze_formula
from app.core.models import CodexNote, DrillAttempt, LabProgress, SavedTutorDiscussion, SrsCard, StudioVideo, TutorMessage
from app.core.portable_export import (
    build_live_portable_seed,
    inject_live_seed_into_html,
    resolve_portable_html_path,
)
from app.core.registry import ACTIVE_FACTORIES, FACTORIES_BY_ID, REGISTERED_FACTORIES, SUITE_META
from app.core.search_index import rebuild_search_index, search_library
from app.core.server_control import (
    default_server_port,
    get_server_status,
    read_server_logs,
    trigger_server_action,
)
from app.core.srs import (
    apply_srs_review,
    export_anki_apkg,
    export_anki_tsv,
    get_due_summary,
    get_srs_settings,
    import_anki_payload,
    preview_next_intervals,
    update_srs_settings,
)
from app import database
from app.database import get_db

router = APIRouter(prefix="/api", tags=["core"])


class SrsCardCreateRequest(BaseModel):
    factory_id: str = "orgo"
    unit_id: str
    topic: str
    difficulty: str = "core"
    card_type: str = "custom"
    front: str
    back: str
    hint: str = ""
    formula_or_smiles: str = ""


class SrsReviewRequest(BaseModel):
    rating: int = Field(ge=1, le=4)


class LabProgressToggleRequest(BaseModel):
    factory_id: str = "orgo"
    lab_id: str
    step_id: str
    completed: bool


class AiSettingsUpdateRequest(BaseModel):
    provider_mode: Optional[str] = None
    ollama_url: Optional[str] = None
    ollama_model: Optional[str] = None
    gemini_api_key: Optional[str] = None
    gemini_model: Optional[str] = None
    learning_mode_default: Optional[bool] = None


class TutorAskRequest(BaseModel):
    factory_id: str = "orgo"
    context_key: str = "general"
    topic: str = "Organic Chemistry"
    context_text: str = ""
    message: str
    reveal_answer: bool = False
    use_library_search: bool = False


class SrsSettingsUpdateRequest(BaseModel):
    scheduler: Optional[str] = None
    desired_retention: Optional[float] = Field(default=None, ge=0.80, le=0.97)


class SketchCritiqueRequest(BaseModel):
    factory_id: str = "orgo"
    context_key: str = "chalkboard"
    topic: str = "Diagram Critique"
    prompt: str = "Inspect my sketch and coach me Socratically."
    image_data_url: str
    reveal_answer: bool = False


class AudioBriefingRequest(BaseModel):
    factory_id: str = "orgo"
    title: str = Field(min_length=1, max_length=200)
    source_text: str = Field(min_length=1, max_length=12000)
    focus: str = ""


class LabSnapRequest(BaseModel):
    target: Literal["scoop", "codex"]
    factory_id: str
    title: str = Field(min_length=1, max_length=200)
    caption: str = ""
    image_data_url: str = ""
    lab_url: str = ""
    chapter_id: str = ""
    issue_id: Optional[int] = None


class TutorMessageSnapshot(BaseModel):
    role: str
    content: str
    model_used: str = ""
    created_at: Optional[str] = None


class SaveTutorDiscussionRequest(BaseModel):
    factory_id: str = "orgo"
    context_key: str = "general"
    title: str = ""
    topic: str = ""
    messages: Optional[list[TutorMessageSnapshot]] = None
    discussion_id: Optional[int] = None


class UpdateSavedTutorDiscussionRequest(BaseModel):
    title: str


class RestoreTutorDiscussionRequest(BaseModel):
    factory_id: Optional[str] = None
    context_key: Optional[str] = None


class GradeAnswerRequest(BaseModel):
    factory_id: str = "orgo"
    topic: str
    prompt: str
    rubric_criteria: list[str]
    model_answer: str
    user_answer: str


class GenerateDrillRequest(BaseModel):
    factory_id: str = "orgo"
    unit_title: str
    topic: str
    difficulty: str = "intermediate"


class ExplainConceptRequest(BaseModel):
    factory_id: str = "orgo"
    term: str
    context_text: str = ""


class CodexDeepDiveRequest(BaseModel):
    factory_id: str
    chapter_id: str
    chapter_title: str
    chapter_context: str = ""
    lens: str = "worked_example"
    custom_prompt: str = ""


class CodexDistillRequest(BaseModel):
    factory_id: str
    chapter_id: str
    chapter_title: str
    source_text: str
    custom_heading: str = ""
    save_raw: bool = False


class ConceptBridgeRequest(BaseModel):
    factory_a: str
    factory_b: str
    graph_path: list[str] = Field(default_factory=list)


class SnapshotRestoreRequest(BaseModel):
    factories: dict[str, dict[str, Any]]
    videos: Optional[list[dict[str, Any]]] = None


_SUMMARY_CACHE_TTL_SEC = 15.0
_SUMMARY_CACHE_LOCK = threading.Lock()
_SUMMARY_CACHE: dict[tuple[str, int, int], tuple[float, dict[str, Any]]] = {}
_SUMMARY_KEY_LOCKS: dict[str, threading.Lock] = {}


def _get_cached_summary(endpoint_key: str, db: Session, builder) -> dict[str, Any]:
    """Return a short-TTL summary payload keyed by write generation and bind identity (single-flight)."""
    gen = database.get_db_write_generation()
    cache_key = (endpoint_key, gen, id(db.get_bind()))
    now = time.monotonic()
    with _SUMMARY_CACHE_LOCK:
        hit = _SUMMARY_CACHE.get(cache_key)
        if hit is not None and (now - hit[0]) < _SUMMARY_CACHE_TTL_SEC:
            return hit[1]
        key_lock = _SUMMARY_KEY_LOCKS.setdefault(endpoint_key, threading.Lock())
    with key_lock:
        # Re-check after acquiring per-endpoint lock so concurrent cold hits coalesce into one build
        gen = database.get_db_write_generation()
        cache_key = (endpoint_key, gen, id(db.get_bind()))
        now = time.monotonic()
        with _SUMMARY_CACHE_LOCK:
            hit = _SUMMARY_CACHE.get(cache_key)
            if hit is not None and (now - hit[0]) < _SUMMARY_CACHE_TTL_SEC:
                return hit[1]
        payload = builder()
        with _SUMMARY_CACHE_LOCK:
            if len(_SUMMARY_CACHE) > 16:
                stale = [k for k, (ts, _) in _SUMMARY_CACHE.items() if (now - ts) >= _SUMMARY_CACHE_TTL_SEC or k[1] != gen]
                for k in stale:
                    _SUMMARY_CACHE.pop(k, None)
            _SUMMARY_CACHE[cache_key] = (time.monotonic(), payload)
        return payload


@router.get("/suite/info")
def get_suite_info(db: Session = Depends(get_db)):
    def _build() -> dict[str, Any]:
        factories_payload = []
        for spec in REGISTERED_FACTORIES:
            metrics = spec.summary_metrics_fn(db) if spec.summary_metrics_fn else {}
            factories_payload.append(
                {
                    "id": spec.id,
                    "name": spec.name,
                    "subtitle": spec.subtitle,
                    "domain": spec.domain,
                    "description": spec.description,
                    "accent_color": spec.accent_color,
                    "icon": spec.icon,
                    "wing": spec.wing,
                    "status": spec.status,
                    "tags": spec.tags,
                    "highlights": spec.highlights,
                    "has_playbook": spec.has_playbook,
                    "has_portable": spec.has_portable,
                    "metrics": metrics,
                }
            )
        summary = get_due_summary(db)
        return {
            "suite": SUITE_META,
            "summary": summary,
            "factories": factories_payload,
        }

    return _get_cached_summary("suite_info", db, _build)


@router.get("/study/due")
def get_cross_app_study_due(db: Session = Depends(get_db)):
    """Lightweight due summary endpoint designed for suite/widget integration."""
    def _build() -> dict[str, Any]:
        global_summary = get_due_summary(db)
        by_factory = {}
        for spec in ACTIVE_FACTORIES:
            by_factory[spec.id] = get_due_summary(db, factory_id=spec.id)
        return {
            "suite": SUITE_META["name"],
            "due_total": global_summary["due_now"],
            "total_cards": global_summary["total_cards"],
            "mastered_total": global_summary["mastered_count"],
            "mastery_pct": global_summary["mastery_pct"],
            "streak_days": global_summary["streak_days"],
            "by_factory": by_factory,
        }

    return _get_cached_summary("study_due", db, _build)


@router.get("/suite/snapshot")
def export_suite_snapshot(
    factory_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    targets = [FACTORIES_BY_ID[factory_id]] if factory_id and factory_id in FACTORIES_BY_ID else ACTIVE_FACTORIES
    if factory_id and factory_id not in FACTORIES_BY_ID:
        raise HTTPException(status_code=404, detail=f"Unknown factory '{factory_id}'")
    factories_data = {
        spec.id: spec.export_snapshot_fn(db)
        for spec in targets
        if spec.export_snapshot_fn
    }
    video_rows = db.scalars(select(StudioVideo).order_by(StudioVideo.id.asc())).all()
    if factory_id:
        video_rows = [v for v in video_rows if v.factory_id == factory_id]
    videos_data = [
        {
            "factory_id": v.factory_id,
            "context_key": v.context_key,
            "context_title": v.context_title,
            "kind": v.kind,
            "title": v.title,
            "description": v.description,
            "source_url": v.source_url,
            "youtube_id": v.youtube_id,
            "channel_name": v.channel_name,
            "thumbnail_url": v.thumbnail_url,
            "start_seconds": v.start_seconds,
            "duration_seconds": v.duration_seconds,
            "status": "draft" if v.kind == "explainer" and v.media_rel_path else v.status,
            "model_used": v.model_used,
            "bookmarks_json": v.bookmarks_json,
            "study_json": v.study_json,
            "storyboard_json": v.storyboard_json,
            "youtube_meta_json": v.youtube_meta_json,
            "clip_config_json": v.clip_config_json,
        }
        for v in video_rows
    ]
    return {
        "suite": SUITE_META,
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "factories": factories_data,
        "videos": videos_data,
    }


@router.post("/suite/snapshot")
def import_suite_snapshot(payload: SnapshotRestoreRequest, db: Session = Depends(get_db)):
    restored: list[str] = []
    for fid, fdata in payload.factories.items():
        spec = FACTORIES_BY_ID.get(fid)
        if spec and spec.import_snapshot_fn:
            spec.import_snapshot_fn(db, fdata)
            restored.append(fid)
    restored_videos = 0
    if payload.videos:
        existing_keys = {
            (v.factory_id, v.context_key, v.kind, v.youtube_id, v.title)
            for v in db.scalars(select(StudioVideo)).all()
        }
        for item in payload.videos:
            key = (
                str(item.get("factory_id") or "global"),
                str(item.get("context_key") or "general"),
                str(item.get("kind") or "youtube"),
                str(item.get("youtube_id") or ""),
                str(item.get("title") or ""),
            )
            if not key[4] or key in existing_keys:
                continue
            raw_src = str(item.get("source_url") or "").strip()
            raw_thumb = str(item.get("thumbnail_url") or "").strip()
            safe_src = raw_src if raw_src.lower().startswith(("http://", "https://")) else ""
            safe_thumb = raw_thumb if raw_thumb.lower().startswith(("http://", "https://")) else ""
            db.add(
                StudioVideo(
                    factory_id=key[0][:64],
                    context_key=key[1][:120],
                    context_title=str(item.get("context_title") or "")[:200],
                    kind=key[2][:24],
                    title=key[4][:240],
                    description=str(item.get("description") or ""),
                    source_url=safe_src,
                    youtube_id=key[3][:32],
                    channel_name=str(item.get("channel_name") or "")[:160],
                    thumbnail_url=safe_thumb,
                    start_seconds=int(item.get("start_seconds") or 0),
                    duration_seconds=int(item.get("duration_seconds") or 0),
                    status=str(item.get("status") or "ready")[:24],
                    model_used=str(item.get("model_used") or "")[:120],
                    bookmarks_json=str(item.get("bookmarks_json") or "[]"),
                    study_json=str(item.get("study_json") or "{}"),
                    storyboard_json=str(item.get("storyboard_json") or "{}"),
                    youtube_meta_json=str(item.get("youtube_meta_json") or "{}"),
                    clip_config_json=str(item.get("clip_config_json") or "{}"),
                )
            )
            existing_keys.add(key)
            restored_videos += 1
        if restored_videos:
            db.commit()
    return {"status": "ok", "restored_factories": restored, "restored_videos": restored_videos}


class HistoryCleanRequest(BaseModel):
    scope: Literal["all", "wing", "factory"] = "all"
    wing: Optional[str] = None
    factory_id: Optional[str] = None
    categories: list[str] = Field(default_factory=list)
    older_than_days: Optional[int] = Field(default=None, ge=1, le=3650)
    dry_run: bool = False
    compact_db: bool = False


@router.get("/suite/history/summary")
def suite_history_summary(
    limit: int = Query(default=40, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return get_history_summary(db, limit=limit)


@router.post("/suite/history/clean")
def suite_history_clean(payload: HistoryCleanRequest, db: Session = Depends(get_db)):
    try:
        return clean_history(
            db,
            scope=payload.scope,
            wing=payload.wing,
            factory_id=payload.factory_id,
            categories=payload.categories,
            older_than_days=payload.older_than_days,
            dry_run=payload.dry_run,
            compact_db=payload.compact_db,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/suite/database/compact")
def suite_database_compact():
    return compact_database()


class HistoryExportRequest(BaseModel):
    source_type: Literal["codex_note", "saved_discussion"]
    source_id: int
    destination: Literal["scoop", "inkwell"]
    issue_id: Optional[int] = None


@router.delete("/suite/history/item/{record_type}/{record_id:path}")
def suite_history_delete_item(record_type: str, record_id: str, db: Session = Depends(get_db)):
    try:
        return delete_history_item(db, record_type, record_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/suite/history/export")
def suite_history_export(payload: HistoryExportRequest, db: Session = Depends(get_db)):
    try:
        return export_study_item(
            db,
            source_type=payload.source_type,
            source_id=payload.source_id,
            destination=payload.destination,
            issue_id=payload.issue_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/suite/progress/reset")
def reset_suite_progress(
    factory_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    targets = [FACTORIES_BY_ID[factory_id]] if factory_id and factory_id in FACTORIES_BY_ID else ACTIVE_FACTORIES
    if factory_id and factory_id not in FACTORIES_BY_ID:
        raise HTTPException(status_code=404, detail=f"Unknown factory '{factory_id}'")
    for spec in targets:
        if spec.reset_progress_fn:
            spec.reset_progress_fn(db)
    return {"status": "ok", "reset_factories": [s.id for s in targets]}


@router.get("/suite/factories/{factory_id}/playbook")
def get_factory_playbook(factory_id: str):
    spec = FACTORIES_BY_ID.get(factory_id)
    if not spec or not spec.render_playbook_fn:
        raise HTTPException(status_code=404, detail=f"No playbook available for '{factory_id}'")
    return HTMLResponse(content=spec.render_playbook_fn())


@router.get("/suite/portable")
def download_portable_html(
    app_id: Optional[str] = Query(default="suite"),
    db: Session = Depends(get_db),
):
    """Serve standalone single-file HTML bundle with live SQLite state baked in."""
    if app_id not in {None, "", "suite"} and app_id not in FACTORIES_BY_ID:
        raise HTTPException(status_code=404, detail=f"Unknown portable target '{app_id}'")
    path, filename = resolve_portable_html_path(app_id)
    if not path.is_file():
        raise HTTPException(
            status_code=404,
            detail=f"Portable bundle '{filename}' not built yet. Run build-shareables.sh (or build-shareables.ps1 on Windows) first.",
        )
    raw_html = path.read_text(encoding="utf-8")
    live_seed = build_live_portable_seed(db, app_id)
    injected_html = inject_live_seed_into_html(raw_html, live_seed)
    return HTMLResponse(
        content=injected_html,
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store",
        },
    )


def _serialize_card(
    card: SrsCard,
    now: Optional[datetime] = None,
    scheduler: str = "sm2",
    desired_retention: float = 0.90,
) -> dict[str, Any]:
    now_utc = now or datetime.now(timezone.utc)
    due_at = card.due_at
    if due_at and due_at.tzinfo is None:
        due_at = due_at.replace(tzinfo=timezone.utc)
    is_due = due_at <= now_utc if due_at else True
    return {
        "id": card.id,
        "factory_id": card.factory_id,
        "unit_id": card.unit_id,
        "topic": card.topic,
        "difficulty": card.difficulty,
        "card_type": card.card_type,
        "front": card.front,
        "back": card.back,
        "hint": card.hint,
        "formula_or_smiles": card.formula_or_smiles,
        "ease_factor": card.ease_factor,
        "fsrs_stability": float(getattr(card, "fsrs_stability", 0.0) or 0.0),
        "fsrs_difficulty": float(getattr(card, "fsrs_difficulty", 0.0) or 0.0),
        "interval_days": card.interval_days,
        "repetitions": card.repetitions,
        "lapses": card.lapses,
        "state": card.state,
        "is_due": is_due,
        "due_at": due_at.isoformat() if due_at else None,
        "last_reviewed_at": card.last_reviewed_at.isoformat() if card.last_reviewed_at else None,
        "next_intervals": preview_next_intervals(
            card,
            now_utc,
            scheduler=scheduler,
            desired_retention=desired_retention,
        ),
    }


@router.get("/srs/cards")
def list_srs_cards(
    factory_id: Optional[str] = Query(default=None),
    factory_ids: Optional[str] = Query(default=None),
    unit_id: Optional[str] = Query(default=None),
    due_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    id_list = [x.strip() for x in factory_ids.split(",") if x.strip()] if factory_ids else None
    stmt = select(SrsCard).order_by(SrsCard.due_at.asc(), SrsCard.id.asc())
    if id_list:
        stmt = stmt.where(SrsCard.factory_id.in_(id_list))
    elif factory_id:
        stmt = stmt.where(SrsCard.factory_id == factory_id)
    if unit_id:
        stmt = stmt.where(SrsCard.unit_id == unit_id)
    now_utc = datetime.now(timezone.utc)
    srs_cfg = get_srs_settings(db)
    cards = [
        _serialize_card(
            c,
            now_utc,
            scheduler=srs_cfg["scheduler"],
            desired_retention=srs_cfg["desired_retention"],
        )
        for c in db.scalars(stmt).all()
    ]
    if due_only:
        cards = [c for c in cards if c["is_due"]]
    return {
        "cards": cards,
        "summary": get_due_summary(db, factory_id=None if id_list else factory_id, factory_ids=id_list, now=now_utc),
        "settings": srs_cfg,
    }


@router.post("/srs/cards")
def create_srs_card(payload: SrsCardCreateRequest, db: Session = Depends(get_db)):
    card_id = f"{payload.factory_id}-custom-{uuid.uuid4().hex[:8]}"
    card = SrsCard(
        id=card_id,
        factory_id=payload.factory_id,
        unit_id=payload.unit_id,
        topic=payload.topic,
        difficulty=payload.difficulty,
        card_type="cloze" if "{{c" in payload.front else payload.card_type,
        front=payload.front.strip(),
        back=payload.back.strip(),
        hint=payload.hint.strip(),
        formula_or_smiles=payload.formula_or_smiles.strip(),
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    srs_cfg = get_srs_settings(db)
    return _serialize_card(
        card,
        scheduler=srs_cfg["scheduler"],
        desired_retention=srs_cfg["desired_retention"],
    )


@router.post("/srs/cards/{card_id}/review")
def review_srs_card(card_id: str, payload: SrsReviewRequest, db: Session = Depends(get_db)):
    card = db.get(SrsCard, card_id)
    if not card:
        raise HTTPException(status_code=404, detail=f"Card '{card_id}' not found")
    updated = apply_srs_review(db, card, payload.rating)
    srs_cfg = get_srs_settings(db)
    return {
        "card": _serialize_card(
            updated,
            scheduler=srs_cfg["scheduler"],
            desired_retention=srs_cfg["desired_retention"],
        ),
        "summary": get_due_summary(db, factory_id=updated.factory_id),
    }


@router.get("/srs/export/anki")
def export_srs_anki(
    factory_id: Optional[str] = Query(default=None),
    unit_id: Optional[str] = Query(default=None),
    format: Literal["apkg", "tsv"] = Query(default="apkg"),
    db: Session = Depends(get_db),
):
    stmt = select(SrsCard).order_by(SrsCard.factory_id.asc(), SrsCard.unit_id.asc(), SrsCard.id.asc())
    if factory_id:
        stmt = stmt.where(SrsCard.factory_id == factory_id)
    if unit_id and unit_id != "ALL":
        stmt = stmt.where(SrsCard.unit_id == unit_id)
    cards = db.scalars(stmt).all()
    deck_label = f"CogWorks::{factory_id}" if factory_id else "CogWorks"
    slug = (factory_id or "all").replace("/", "_")
    if format == "tsv":
        tsv = export_anki_tsv(cards)
        return Response(
            content=tsv.encode("utf-8"),
            media_type="text/tab-separated-values; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="cogworks-{slug}.tsv"'},
        )
    apkg_bytes = export_anki_apkg(cards, deck_name=deck_label)
    return Response(
        content=apkg_bytes,
        media_type="application/apkg",
        headers={"Content-Disposition": f'attachment; filename="cogworks-{slug}.apkg"'},
    )


@router.post("/srs/import/anki")
async def import_srs_anki(
    file: UploadFile = File(...),
    factory_id: str = Form(default="orgo"),
    unit_id: str = Form(default="imported"),
    db: Session = Depends(get_db),
):
    raw = await file.read(20 * 1024 * 1024 + 1)
    if len(raw) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Anki import file exceeds 20 MB limit.")
    try:
        res = import_anki_payload(db, factory_id, unit_id, file.filename or "deck.tsv", raw)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    srs_cfg = get_srs_settings(db)
    return {
        "imported": res["imported"],
        "skipped": res["skipped"],
        "cards": [
            _serialize_card(
                c,
                scheduler=srs_cfg["scheduler"],
                desired_retention=srs_cfg["desired_retention"],
            )
            for c in res["cards"]
        ],
    }


@router.get("/settings/srs")
def read_srs_settings(db: Session = Depends(get_db)):
    return get_srs_settings(db)


@router.put("/settings/srs")
def write_srs_settings(payload: SrsSettingsUpdateRequest, db: Session = Depends(get_db)):
    try:
        return update_srs_settings(
            db,
            scheduler=payload.scheduler,
            desired_retention=payload.desired_retention,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/search")
def library_search_endpoint(
    q: str = Query(default="", min_length=0, max_length=300),
    kind: Optional[str] = Query(default=None),
    factory_id: Optional[str] = Query(default=None),
    mode: str = Query(default="hybrid"),
    limit: int = Query(default=15, ge=1, le=50),
    db: Session = Depends(get_db),
):
    return search_library(db, q, kind=kind, factory_id=factory_id, mode=mode, limit=limit)


@router.post("/search/reindex")
def library_reindex_endpoint(db: Session = Depends(get_db)):
    return rebuild_search_index(db)


@router.get("/drills/mistakes")
def read_mistake_replay(
    factory_id: Optional[str] = Query(default=None),
    limit: int = Query(default=30, ge=1, le=100),
    db: Session = Depends(get_db),
):
    d_stmt = select(DrillAttempt).where(DrillAttempt.score < 0.8).order_by(DrillAttempt.created_at.desc()).limit(limit)
    c_stmt = (
        select(SrsCard)
        .where((SrsCard.lapses > 0) | (SrsCard.state == "learning"))
        .order_by(SrsCard.lapses.desc(), SrsCard.due_at.asc())
        .limit(limit)
    )
    if factory_id:
        d_stmt = d_stmt.where(DrillAttempt.factory_id == factory_id)
        c_stmt = c_stmt.where(SrsCard.factory_id == factory_id)

    srs_cfg = get_srs_settings(db)
    drills = []
    for row in db.scalars(d_stmt).all():
        spec = FACTORIES_BY_ID.get(row.factory_id)
        drills.append(
            {
                "id": row.id,
                "factory_id": row.factory_id,
                "factory_name": spec.name if spec else row.factory_id,
                "drill_type": row.drill_type,
                "topic": row.topic,
                "prompt": row.prompt,
                "user_answer": row.user_answer,
                "score": float(row.score),
                "created_at": row.created_at.isoformat() if row.created_at else None,
            }
        )
    cards = [
        _serialize_card(
            c,
            scheduler=srs_cfg["scheduler"],
            desired_retention=srs_cfg["desired_retention"],
        )
        for c in db.scalars(c_stmt).all()
    ]
    return {
        "total": len(drills) + len(cards),
        "drill_mistakes": drills,
        "lapsed_cards": cards,
    }


@router.get("/srs/summary")
def read_srs_summary(
    factory_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    return get_due_summary(db, factory_id=factory_id)


@router.get("/labs/progress")
def read_lab_progress(
    factory_id: str = Query(default="orgo"),
    db: Session = Depends(get_db),
):
    rows = db.scalars(select(LabProgress).where(LabProgress.factory_id == factory_id)).all()
    return {
        "factory_id": factory_id,
        "completed_steps": {r.step_id: bool(r.completed) for r in rows},
    }


@router.post("/labs/progress")
def update_lab_progress(payload: LabProgressToggleRequest, db: Session = Depends(get_db)):
    row = db.get(LabProgress, payload.step_id)
    if row:
        row.completed = payload.completed
        row.completed_at = datetime.now(timezone.utc)
    else:
        row = LabProgress(
            step_id=payload.step_id,
            factory_id=payload.factory_id,
            lab_id=payload.lab_id,
            completed=payload.completed,
        )
        db.add(row)
    db.commit()
    rows = db.scalars(select(LabProgress).where(LabProgress.factory_id == payload.factory_id)).all()
    return {
        "factory_id": payload.factory_id,
        "completed_steps": {r.step_id: bool(r.completed) for r in rows},
    }


@router.get("/settings/ai")
def read_ai_settings(db: Session = Depends(get_db)):
    return get_ai_config(db, include_secret=False)


@router.put("/settings/ai")
def write_ai_settings(payload: AiSettingsUpdateRequest, db: Session = Depends(get_db)):
    try:
        return update_ai_config(db, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/settings/ai/status")
def read_ai_status(db: Session = Depends(get_db)):
    return probe_ai_status(db)


@router.get("/ai/tutor/history")
def read_tutor_history(
    factory_id: str = Query(default="orgo"),
    context_key: str = Query(default="general"),
    db: Session = Depends(get_db),
):
    msgs = db.scalars(
        select(TutorMessage)
        .where(TutorMessage.factory_id == factory_id)
        .where(TutorMessage.context_key == context_key)
        .order_by(TutorMessage.id.asc())
        .limit(40)
    ).all()
    return {
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "model_used": m.model_used,
                "created_at": m.created_at.isoformat() if m.created_at else None,
            }
            for m in msgs
        ]
    }


@router.delete("/ai/tutor/history")
def clear_tutor_history(
    factory_id: str = Query(default="orgo"),
    context_key: str = Query(default="general"),
    db: Session = Depends(get_db),
):
    db.execute(
        delete(TutorMessage)
        .where(TutorMessage.factory_id == factory_id)
        .where(TutorMessage.context_key == context_key)
    )
    db.commit()
    return {"status": "cleared"}


@router.post("/ai/tutor")
def ask_socratic_tutor(payload: TutorAskRequest, db: Session = Depends(get_db)):
    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = (
        spec.name
        if spec
        else ("Curiosity Factory" if payload.factory_id in ("hub", "general", "global") else payload.factory_id)
    )

    prior_rows = db.scalars(
        select(TutorMessage)
        .where(TutorMessage.factory_id == payload.factory_id)
        .where(TutorMessage.context_key == payload.context_key)
        .order_by(TutorMessage.id.desc())
        .limit(8)
    ).all()
    history = [{"role": m.role, "content": m.content} for m in reversed(prior_rows)]

    citations: list[dict[str, Any]] = []
    if payload.use_library_search:
        try:
            search_res = search_library(db, payload.message, mode="hybrid", limit=4)
            citations = search_res.get("results", [])
        except Exception:
            citations = []

    reply, model_used = socratic_tutor_reply(
        db=db,
        factory_name=factory_name,
        topic=payload.topic,
        context_text=payload.context_text,
        user_message=payload.message,
        history=history,
        reveal_answer=payload.reveal_answer,
        citations=citations or None,
    )

    user_row = TutorMessage(
        factory_id=payload.factory_id,
        context_key=payload.context_key,
        role="user",
        content=payload.message,
        model_used="",
    )
    assistant_row = TutorMessage(
        factory_id=payload.factory_id,
        context_key=payload.context_key,
        role="assistant",
        content=reply,
        model_used=model_used,
    )
    db.add(user_row)
    db.add(assistant_row)
    db.commit()
    return {
        "reply": reply,
        "model_used": model_used,
        "citations": citations,
    }


@router.post("/ai/tutor/stream")
def stream_socratic_tutor(payload: TutorAskRequest, db: Session = Depends(get_db)):
    from app import database

    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = (
        spec.name
        if spec
        else ("Curiosity Factory" if payload.factory_id in ("hub", "general", "global") else payload.factory_id)
    )
    prior_rows = db.scalars(
        select(TutorMessage)
        .where(TutorMessage.factory_id == payload.factory_id)
        .where(TutorMessage.context_key == payload.context_key)
        .order_by(TutorMessage.id.desc())
        .limit(8)
    ).all()
    history = [{"role": m.role, "content": m.content} for m in reversed(prior_rows)]

    citations: list[dict[str, Any]] = []
    if payload.use_library_search:
        try:
            search_res = search_library(db, payload.message, mode="hybrid", limit=4)
            citations = search_res.get("results", [])
        except Exception:
            citations = []

    model_used, chunk_iter = stream_socratic_tutor_reply(
        db=db,
        factory_name=factory_name,
        topic=payload.topic,
        context_text=payload.context_text,
        user_message=payload.message,
        history=history,
        reveal_answer=payload.reveal_answer,
        citations=citations or None,
    )

    def _event_gen():
        yield f"data: {json.dumps({'type': 'meta', 'model_used': model_used, 'citations': citations})}\n\n"
        collected: list[str] = []
        try:
            for chunk in chunk_iter:
                if chunk:
                    collected.append(chunk)
                    yield f"data: {json.dumps({'type': 'delta', 'text': chunk})}\n\n"
        except Exception as exc:
            err_msg = f"\n\n*(Stream interrupted: {exc})*"
            collected.append(err_msg)
            yield f"data: {json.dumps({'type': 'delta', 'text': err_msg})}\n\n"
        full_reply = "".join(collected).strip() or "No response generated."
        with database.SessionLocal() as persist_db:
            persist_db.add(
                TutorMessage(
                    factory_id=payload.factory_id,
                    context_key=payload.context_key,
                    role="user",
                    content=payload.message,
                    model_used="",
                )
            )
            persist_db.add(
                TutorMessage(
                    factory_id=payload.factory_id,
                    context_key=payload.context_key,
                    role="assistant",
                    content=full_reply,
                    model_used=model_used,
                )
            )
            persist_db.commit()
        yield f"data: {json.dumps({'type': 'done', 'reply': full_reply, 'model_used': model_used, 'citations': citations})}\n\n"

    return StreamingResponse(
        _event_gen(),
        media_type="text/event-stream; charset=utf-8",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


_DATA_URL_IMAGE_RE = re.compile(r"^data:(image/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\s]+)$")


@router.post("/ai/tutor/sketch")
def critique_chalkboard_sketch(payload: SketchCritiqueRequest, db: Session = Depends(get_db)):
    m = _DATA_URL_IMAGE_RE.match((payload.image_data_url or "").strip())
    if not m:
        raise HTTPException(status_code=400, detail="Invalid image_data_url. Expected base64 PNG/JPEG/WEBP data URL.")
    mime_type = m.group(1)
    try:
        image_bytes = base64.b64decode(m.group(2), validate=False)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Could not decode sketch image bytes.") from exc
    if not image_bytes or len(image_bytes) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Sketch image is empty or exceeds 8 MB limit.")

    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = spec.name if spec else payload.factory_id

    reply, model_used = critique_sketch_reply(
        db=db,
        factory_name=factory_name,
        topic=payload.topic,
        user_prompt=payload.prompt,
        mime_type=mime_type,
        image_bytes=image_bytes,
        reveal_answer=payload.reveal_answer,
    )
    db.add(
        TutorMessage(
            factory_id=payload.factory_id,
            context_key=payload.context_key,
            role="user",
            content=f"[Sketch] {payload.prompt.strip()}",
            model_used="",
        )
    )
    db.add(
        TutorMessage(
            factory_id=payload.factory_id,
            context_key=payload.context_key,
            role="assistant",
            content=reply,
            model_used=model_used,
        )
    )
    db.commit()
    return {"reply": reply, "model_used": model_used}


@router.post("/ai/audio-briefing")
def create_audio_briefing(payload: AudioBriefingRequest, db: Session = Depends(get_db)):
    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = spec.name if spec else payload.factory_id
    res = generate_audio_briefing_script(
        db=db,
        factory_name=factory_name,
        title=payload.title,
        source_text=payload.source_text,
        focus=payload.focus,
    )
    return {
        "factory_id": payload.factory_id,
        "title": res["title"],
        "turns": res["turns"],
        "model_used": res["model_used"],
    }


@router.get("/maintenance/export/vault")
def export_obsidian_vault_endpoint(db: Session = Depends(get_db)):
    zip_bytes = build_obsidian_vault_zip(db)
    return Response(
        content=zip_bytes,
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="cogworks-obsidian-vault.zip"'},
    )


@router.get("/maintenance/activity-pulse")
def read_activity_pulse_endpoint(db: Session = Depends(get_db)):
    return get_activity_pulse(db)


@router.post("/labs/snap")
def snap_lab_to_target(payload: LabSnapRequest, db: Session = Depends(get_db)):
    if payload.target == "codex":
        body_parts = [payload.caption.strip() or f"Captured lab snapshot from [[{payload.factory_id}]]."]
        if payload.lab_url.strip():
            body_parts.append(f"[Reopen Lab Snapshot]({payload.lab_url.strip()})")
        note = CodexNote(
            factory_id=payload.factory_id,
            chapter_id=(payload.chapter_id or "u1").strip(),
            source_type="manual",
            lens="lab_snapshot",
            heading=payload.title.strip(),
            body="\n\n".join(body_parts),
            callout_kind="takeaway",
            callout_title="Lab Snapshot",
            callout_body=f"Linked studio: [[{payload.factory_id}]]",
            model_used="lab-snap",
        )
        db.add(note)
        db.commit()
        db.refresh(note)
        return {"ok": True, "target": "codex", "note_id": note.id, "chapter_id": note.chapter_id}

    # target == "scoop"
    m = _DATA_URL_IMAGE_RE.match((payload.image_data_url or "").strip())
    if not m:
        raise HTTPException(status_code=400, detail="Scoop lab snap requires a base64 PNG/JPEG/WEBP image_data_url.")
    try:
        image_bytes = base64.b64decode(m.group(2), validate=False)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Could not decode lab snapshot image.") from exc
    if not image_bytes or len(image_bytes) > 8 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Lab snapshot image is empty or exceeds 8 MB.")

    from pathlib import Path as _Path
    from app.factories.scoop.media import save_media_asset_bytes
    from app.factories.scoop.models import ScoopIssue, ScoopMediaAsset
    from app.factories.scoop.router import seed_scoop_starter_issue

    issue = db.get(ScoopIssue, payload.issue_id) if payload.issue_id else None
    if not issue:
        seed_scoop_starter_issue(db, force=False)
        issue = db.scalars(select(ScoopIssue).order_by(ScoopIssue.updated_at.desc(), ScoopIssue.id.desc())).first()
    if not issue:
        raise HTTPException(status_code=404, detail="No Scoop issue available.")

    rel_path = save_media_asset_bytes(issue.id, image_bytes)
    asset = ScoopMediaAsset(
        issue_id=issue.id,
        rel_path=rel_path,
        label=(payload.caption or payload.title).strip()[:200],
        credit=f"CogWorks Lab · {payload.factory_id}",
        source_kind="lab",
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    filename = _Path(rel_path).name
    return {
        "ok": True,
        "target": "scoop",
        "issue_id": issue.id,
        "asset_id": asset.id,
        "asset_url": f"/api/factories/scoop/media/{filename}",
    }


def _serialize_saved_discussion(row: SavedTutorDiscussion) -> dict[str, Any]:
    try:
        parsed = json.loads(row.messages_json or "[]")
        messages = parsed if isinstance(parsed, list) else []
    except Exception:
        messages = []
    spec = FACTORIES_BY_ID.get(row.factory_id)
    return {
        "id": row.id,
        "factory_id": row.factory_id,
        "factory_name": spec.name if spec else row.factory_id,
        "context_key": row.context_key,
        "title": row.title,
        "topic": row.topic,
        "summary_preview": row.summary_preview,
        "message_count": row.message_count,
        "messages": messages,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


@router.get("/ai/tutor/saved")
def list_saved_tutor_discussions(
    factory_id: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = select(SavedTutorDiscussion)
    if factory_id:
        stmt = stmt.where(SavedTutorDiscussion.factory_id == factory_id)
    rows = db.scalars(
        stmt.order_by(SavedTutorDiscussion.updated_at.desc(), SavedTutorDiscussion.id.desc())
    ).all()
    if q and q.strip():
        needle = q.strip().lower()
        rows = [
            r
            for r in rows
            if needle in (r.title or "").lower()
            or needle in (r.topic or "").lower()
            or needle in (r.summary_preview or "").lower()
            or needle in (r.messages_json or "").lower()
        ]
    return {"discussions": [_serialize_saved_discussion(r) for r in rows]}


_SAFE_FACTORY_ID_RE = re.compile(r"^[a-z0-9_-]{1,64}$")


def _validate_note_factory_id(factory_id: str) -> str:
    clean = (factory_id or "").strip().lower()
    if not _SAFE_FACTORY_ID_RE.fullmatch(clean):
        raise HTTPException(status_code=400, detail="Invalid factory_id.")
    return clean


@router.post("/ai/tutor/saved")
def save_tutor_discussion(payload: SaveTutorDiscussionRequest, db: Session = Depends(get_db)):
    _validate_note_factory_id(payload.factory_id)
    raw_messages: list[dict[str, Any]] = []
    if payload.messages:
        for m in payload.messages:
            role = (m.role or "").strip().lower()
            content = (m.content or "").strip()
            if role in {"user", "assistant"} and content:
                raw_messages.append(
                    {
                        "role": role,
                        "content": content,
                        "model_used": (m.model_used or "").strip(),
                        "created_at": m.created_at,
                    }
                )
    else:
        active_rows = db.scalars(
            select(TutorMessage)
            .where(TutorMessage.factory_id == payload.factory_id)
            .where(TutorMessage.context_key == payload.context_key)
            .order_by(TutorMessage.id.asc())
        ).all()
        for m in active_rows:
            role = (m.role or "").strip().lower()
            content = (m.content or "").strip()
            if role in {"user", "assistant"} and content:
                raw_messages.append(
                    {
                        "role": role,
                        "content": content,
                        "model_used": m.model_used or "",
                        "created_at": m.created_at.isoformat() if m.created_at else None,
                    }
                )

    if not raw_messages:
        raise HTTPException(status_code=400, detail="No tutor messages to save yet.")

    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = (
        spec.name
        if spec
        else ("Curiosity Factory" if payload.factory_id in ("hub", "general", "global") else payload.factory_id)
    )
    topic_clean = (payload.topic or "").strip() or factory_name

    title_clean = (payload.title or "").strip()[:200]
    if not title_clean:
        first_user = next((m["content"] for m in raw_messages if m["role"] == "user"), "")
        first_line = " ".join(first_user.split()).strip()
        if first_line:
            title_clean = (first_line[:69] + "...") if len(first_line) > 72 else first_line
        elif topic_clean:
            title_clean = topic_clean[:200]
        else:
            title_clean = f"{factory_name} Discussion"[:200]

    preview_source = next(
        (m["content"] for m in raw_messages if m["role"] == "assistant"),
        raw_messages[0]["content"],
    )
    collapsed = " ".join(preview_source.split()).strip()
    summary_preview = (collapsed[:217] + "...") if len(collapsed) > 220 else collapsed

    now = datetime.now(timezone.utc)
    if payload.discussion_id is not None:
        row = db.get(SavedTutorDiscussion, payload.discussion_id)
        if not row:
            raise HTTPException(status_code=404, detail="Saved discussion not found.")
        row.title = title_clean
        row.topic = topic_clean[:200]
        row.summary_preview = summary_preview
        row.messages_json = json.dumps(raw_messages)
        row.message_count = len(raw_messages)
        row.updated_at = now
    else:
        row = SavedTutorDiscussion(
            factory_id=payload.factory_id,
            context_key=payload.context_key,
            title=title_clean,
            topic=topic_clean[:200],
            summary_preview=summary_preview,
            messages_json=json.dumps(raw_messages),
            message_count=len(raw_messages),
            created_at=now,
            updated_at=now,
        )
        db.add(row)

    db.commit()
    db.refresh(row)
    return _serialize_saved_discussion(row)


@router.patch("/ai/tutor/saved/{discussion_id}")
def rename_saved_tutor_discussion(
    discussion_id: int,
    payload: UpdateSavedTutorDiscussionRequest,
    db: Session = Depends(get_db),
):
    row = db.get(SavedTutorDiscussion, discussion_id)
    if not row:
        raise HTTPException(status_code=404, detail="Saved discussion not found.")
    title_clean = (payload.title or "").strip()[:200]
    if not title_clean:
        raise HTTPException(status_code=400, detail="Discussion title cannot be empty.")
    row.title = title_clean
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return _serialize_saved_discussion(row)


@router.post("/ai/tutor/saved/{discussion_id}/restore")
def restore_saved_tutor_discussion(
    discussion_id: int,
    payload: RestoreTutorDiscussionRequest = RestoreTutorDiscussionRequest(),
    db: Session = Depends(get_db),
):
    row = db.get(SavedTutorDiscussion, discussion_id)
    if not row:
        raise HTTPException(status_code=404, detail="Saved discussion not found.")
    serialized = _serialize_saved_discussion(row)
    target_factory_id = (payload.factory_id or row.factory_id).strip() or row.factory_id
    target_context_key = (payload.context_key or row.context_key).strip() or row.context_key

    db.execute(
        delete(TutorMessage)
        .where(TutorMessage.factory_id == target_factory_id)
        .where(TutorMessage.context_key == target_context_key)
    )
    restored_rows: list[TutorMessage] = []
    for m in serialized["messages"]:
        role = str(m.get("role", "")).strip().lower()
        content = str(m.get("content", "")).strip()
        if role not in {"user", "assistant"} or not content:
            continue
        msg_row = TutorMessage(
            factory_id=target_factory_id,
            context_key=target_context_key,
            role=role,
            content=content,
            model_used=str(m.get("model_used", "")),
        )
        db.add(msg_row)
        restored_rows.append(msg_row)
    db.commit()
    for r in restored_rows:
        db.refresh(r)

    return {
        "status": "restored",
        "discussion": serialized,
        "messages": [
            {
                "id": r.id,
                "role": r.role,
                "content": r.content,
                "model_used": r.model_used,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in restored_rows
        ],
    }


@router.delete("/ai/tutor/saved/{discussion_id}")
def delete_saved_tutor_discussion(discussion_id: int, db: Session = Depends(get_db)):
    row = db.get(SavedTutorDiscussion, discussion_id)
    if not row:
        raise HTTPException(status_code=404, detail="Saved discussion not found.")
    db.delete(row)
    db.commit()
    return {"status": "deleted", "id": discussion_id}


@router.post("/ai/grade-answer")
def grade_learner_answer(payload: GradeAnswerRequest, db: Session = Depends(get_db)):
    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = (
        spec.name
        if spec
        else ("Curiosity Factory" if payload.factory_id in ("hub", "general", "global") else payload.factory_id)
    )
    result = grade_open_answer(
        db=db,
        factory_name=factory_name,
        prompt=payload.prompt,
        rubric_criteria=payload.rubric_criteria,
        model_answer=payload.model_answer,
        user_answer=payload.user_answer,
    )
    db.add(
        DrillAttempt(
            factory_id=payload.factory_id,
            drill_type="rubric",
            topic=payload.topic,
            prompt=payload.prompt,
            user_answer=payload.user_answer,
            score=float(result.get("score", 0.0)),
            feedback_json=json.dumps(result),
        )
    )
    db.commit()
    return result


@router.post("/ai/generate-drill")
def create_ai_drill(payload: GenerateDrillRequest, db: Session = Depends(get_db)):
    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = (
        spec.name
        if spec
        else ("Curiosity Factory" if payload.factory_id in ("hub", "general", "global") else payload.factory_id)
    )
    return generate_custom_drill(
        db=db,
        factory_name=factory_name,
        unit_title=payload.unit_title,
        topic=payload.topic,
        difficulty=payload.difficulty,
    )


@router.post("/ai/explain")
def explain_selected_concept(payload: ExplainConceptRequest, db: Session = Depends(get_db)):
    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = (
        spec.name
        if spec
        else ("Curiosity Factory" if payload.factory_id in ("hub", "general", "global") else payload.factory_id)
    )
    explanation, model_used = explain_concept_briefly(
        db=db,
        factory_name=factory_name,
        term=payload.term,
        context_text=payload.context_text,
    )
    return {
        "term": payload.term,
        "explanation": explanation,
        "model_used": model_used,
    }


def _serialize_codex_note(row: CodexNote) -> dict[str, Any]:
    return {
        "id": row.id,
        "factory_id": row.factory_id,
        "chapter_id": row.chapter_id,
        "source_type": row.source_type,
        "lens": row.lens,
        "heading": row.heading,
        "body": row.body,
        "callout_kind": row.callout_kind,
        "callout_title": row.callout_title,
        "callout_body": row.callout_body,
        "model_used": row.model_used,
        "created_at": row.created_at.isoformat() if row.created_at else None,
    }


@router.get("/codex/notes")
def list_codex_notes(
    factory_id: str = Query(...),
    chapter_id: str = Query(...),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(CodexNote)
        .where(CodexNote.factory_id == factory_id)
        .where(CodexNote.chapter_id == chapter_id)
        .order_by(CodexNote.id.asc())
    ).all()
    return {"notes": [_serialize_codex_note(r) for r in rows]}


@router.post("/codex/notes/generate")
def create_codex_deep_dive(payload: CodexDeepDiveRequest, db: Session = Depends(get_db)):
    _validate_note_factory_id(payload.factory_id)
    spec = FACTORIES_BY_ID.get(payload.factory_id)
    factory_name = (
        spec.name
        if spec
        else ("Curiosity Factory" if payload.factory_id in ("hub", "general", "global") else payload.factory_id)
    )
    res = generate_codex_deep_dive(
        db=db,
        factory_name=factory_name,
        chapter_title=payload.chapter_title,
        chapter_context=payload.chapter_context,
        lens=payload.lens,
        custom_prompt=payload.custom_prompt,
    )
    row = CodexNote(
        factory_id=payload.factory_id,
        chapter_id=payload.chapter_id,
        source_type="deep_dive",
        lens=payload.lens,
        heading=res["heading"],
        body=res["body"],
        callout_kind=res.get("callout_kind", ""),
        callout_title=res.get("callout_title", ""),
        callout_body=res.get("callout_body", ""),
        model_used=res.get("model_used", ""),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_codex_note(row)


@router.post("/codex/notes/distill")
def create_codex_material_note(payload: CodexDistillRequest, db: Session = Depends(get_db)):
    _validate_note_factory_id(payload.factory_id)
    cleaned = payload.source_text.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Source material cannot be empty")
    if payload.save_raw:
        row = CodexNote(
            factory_id=payload.factory_id,
            chapter_id=payload.chapter_id,
            source_type="manual",
            lens="raw",
            heading=(payload.custom_heading.strip() or f"Personal Notes: {payload.chapter_title}")[:180],
            body=cleaned[:12000],
            callout_kind="",
            callout_title="",
            callout_body="",
            model_used="user-notes",
        )
    else:
        spec = FACTORIES_BY_ID.get(payload.factory_id)
        factory_name = spec.name if spec else payload.factory_id
        res = distill_codex_material(
            db=db,
            factory_name=factory_name,
            chapter_title=payload.chapter_title,
            source_text=cleaned,
            custom_heading=payload.custom_heading,
        )
        row = CodexNote(
            factory_id=payload.factory_id,
            chapter_id=payload.chapter_id,
            source_type="material",
            lens="distilled",
            heading=res["heading"],
            body=res["body"],
            callout_kind=res.get("callout_kind", ""),
            callout_title=res.get("callout_title", ""),
            callout_body=res.get("callout_body", ""),
            model_used=res.get("model_used", ""),
        )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_codex_note(row)


@router.delete("/codex/notes/{note_id}")
def remove_codex_note(note_id: int, db: Session = Depends(get_db)):
    row = db.get(CodexNote, note_id)
    if not row:
        raise HTTPException(status_code=404, detail="Codex note not found")
    db.delete(row)
    db.commit()
    return {"ok": True, "deleted_id": note_id}


@router.get("/drills/history")
def read_drills_history(
    factory_id: str = Query(default="orgo"),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    rows = db.scalars(
        select(DrillAttempt)
        .where(DrillAttempt.factory_id == factory_id)
        .order_by(DrillAttempt.created_at.desc(), DrillAttempt.id.desc())
        .limit(limit)
    ).all()
    return {
        "attempts": [
            {
                "id": r.id,
                "drill_type": r.drill_type,
                "topic": r.topic,
                "prompt": r.prompt,
                "user_answer": r.user_answer,
                "score": r.score,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]
    }


class ServerActionRequest(BaseModel):
    action: str


@router.get("/server/status")
def server_status_endpoint(request: Request):
    port = request.url.port or default_server_port()
    return get_server_status(port=int(port))


@router.get("/server/logs")
def server_logs_endpoint(lines: int = Query(default=80, ge=10, le=300)):
    return read_server_logs(tail_lines=lines)


@router.post("/server/action")
def server_action_endpoint(payload: ServerActionRequest, request: Request):
    port = request.url.port or default_server_port()
    try:
        return trigger_server_action(payload.action, port=int(port))
    except (ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


class MathAnalyzeRequest(BaseModel):
    formula: str = Field(min_length=1, max_length=MAX_FORMULA_LEN)
    values: dict[str, float] = Field(default_factory=dict)
    solve_for: Optional[str] = None


@router.post("/math/analyze")
def analyze_math_endpoint(payload: MathAnalyzeRequest):
    try:
        return analyze_formula(payload.formula, values=payload.values, solve_for=payload.solve_for)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


class MathNarrateRequest(BaseModel):
    formula: str = Field(min_length=1, max_length=MAX_FORMULA_LEN)
    factory_id: str = ""
    values: dict[str, float] = Field(default_factory=dict)
    solve_for: Optional[str] = None
    prefer_local: bool = True


@router.post("/math/narrate")
def narrate_math_endpoint(payload: MathNarrateRequest, db: Session = Depends(get_db)):
    try:
        analysis = analyze_formula(payload.formula, values=payload.values, solve_for=payload.solve_for)
        return narrate_formula_steps(
            db,
            formula=payload.formula.strip(),
            analysis=analysis,
            factory_id=payload.factory_id,
            prefer_local=payload.prefer_local,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/ai/concept-bridge")
def synthesize_concept_bridge_endpoint(payload: ConceptBridgeRequest, db: Session = Depends(get_db)):
    fid_a = payload.factory_a.strip()
    fid_b = payload.factory_b.strip()
    if fid_a == fid_b:
        raise HTTPException(status_code=400, detail="Choose two different factories to bridge")
    spec_a = FACTORIES_BY_ID.get(fid_a)
    if not spec_a:
        raise HTTPException(status_code=404, detail=f"Unknown factory '{fid_a}'")
    spec_b = FACTORIES_BY_ID.get(fid_b)
    if not spec_b:
        raise HTTPException(status_code=404, detail=f"Unknown factory '{fid_b}'")
    return synthesize_concept_bridge(
        db=db,
        factory_a_id=spec_a.id,
        factory_a_name=spec_a.name,
        factory_b_id=spec_b.id,
        factory_b_name=spec_b.name,
        graph_path=payload.graph_path,
    )
