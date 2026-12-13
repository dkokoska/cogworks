"""ORM models for the Target Deep Dive Zone Wield studio."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class DeepDiveDossier(Base):
    __tablename__ = "deepdive_dossiers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    subtitle: Mapped[str] = mapped_column(String(260), nullable=False, default="")
    tagline: Mapped[str] = mapped_column(String(320), nullable=False, default="")
    accent_color: Mapped[str] = mapped_column(String(32), nullable=False, default="#06b6d4")
    is_builtin: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    has_riemann_lab: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    visualizer_kind: Mapped[str] = mapped_column(String(48), nullable=False, default="")

    why_now_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    depth_ladder_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    key_formulas_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    lore_links_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    milestones_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    notes_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
