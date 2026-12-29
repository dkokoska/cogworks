"""Local media storage, Edition Media Tray sync, and story photo transfer helpers for Scoop."""

from __future__ import annotations

import base64
import io
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional

from PIL import Image, ImageOps
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.video_engine import get_media_root, resolve_media_file
from app.factories.scoop.constants import (
    ALLOWED_IMAGE_FITS,
    ALLOWED_IMAGE_LAYOUTS,
    ALLOWED_IMAGE_POSITIONS,
)
from app.factories.scoop.models import ScoopIssue, ScoopMediaAsset, ScoopStory


def get_scoop_media_dir() -> Path:
    """Return local media directory for Scoop images inside the gitignored CogWorks media root."""
    scoop_dir = get_media_root() / "scoop"
    scoop_dir.mkdir(parents=True, exist_ok=True)
    return scoop_dir.resolve()


def _normalize_jpeg_bytes(raw_bytes: bytes, prefix: str) -> str:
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
        filename = f"{prefix}_{uuid.uuid4().hex[:8]}.jpg"
        out_path = scoop_dir / filename
        img.save(str(out_path), format="JPEG", quality=86, optimize=True)
    return f"scoop/{filename}"


def save_story_image_bytes(story_id: int, raw_bytes: bytes) -> str:
    """Normalize uploaded or generated image bytes into an optimized JPEG cached in media/scoop."""
    return _normalize_jpeg_bytes(raw_bytes, f"story_{story_id}")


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
    return _normalize_jpeg_bytes(raw_bytes, f"asset_{issue_id}")


def save_issue_cover_bytes(issue_id: int, raw_bytes: bytes) -> str:
    """Save a dedicated magazine front-cover photo normalized to JPEG."""
    return _normalize_jpeg_bytes(raw_bytes, f"cover_{issue_id}")


def safe_delete_scoop_image_file(db: Session, rel_path: str) -> None:
    """Delete a Scoop image file only when no story, logo, cover, or Media Tray row references it."""
    if not rel_path:
        return
    story_ref = db.scalars(select(ScoopStory.id).where(ScoopStory.image_rel_path == rel_path).limit(1)).first()
    if story_ref is not None:
        return
    logo_ref = db.scalars(select(ScoopIssue.id).where(ScoopIssue.logo_rel_path == rel_path).limit(1)).first()
    if logo_ref is not None:
        return
    cover_ref = db.scalars(select(ScoopIssue.id).where(ScoopIssue.cover_image_rel_path == rel_path).limit(1)).first()
    if cover_ref is not None:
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

    cleanup_rel = ""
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
            cleanup_rel = old_target_rel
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
            cleanup_rel = old_target_rel

    now = datetime.now(timezone.utc)
    src.updated_at = now
    target.updated_at = now
    if src.issue:
        src.issue.updated_at = now
    db.commit()
    if cleanup_rel:
        safe_delete_scoop_image_file(db, cleanup_rel)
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
