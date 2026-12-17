"""ORM models for the Feynman Teach-Back Studio (Wield)."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class FeynmanSession(Base):
    """Persistent teach-back attempt and zero-grade clarity audit log."""

    __tablename__ = "feynman_sessions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    concept_title: Mapped[str] = mapped_column(String(200), nullable=False)
    source_factory_id: Mapped[str] = mapped_column(String(48), nullable=False, default="")
    audience_persona: Mapped[str] = mapped_column(String(48), nullable=False, default="curious_kid")
    user_explanation: Mapped[str] = mapped_column(Text, nullable=False, default="")
    revision_count: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    audit_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    history_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    model_used: Mapped[str] = mapped_column(String(100), nullable=False, default="offline-feynman")
    minted_srs_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    sent_to_codex_chapter: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    sent_to_inkwell_id: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_builtin: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
