"""ORM models for Source Distiller Studio (Wield)."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class DistillerBrief(Base):
    __tablename__ = "distiller_briefs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    source_type: Mapped[str] = mapped_column(String(32), nullable=False, default="text")
    source_label: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    target_factory_id: Mapped[str] = mapped_column(String(64), nullable=False, default="ml")
    source_excerpt: Mapped[str] = mapped_column(Text, nullable=False, default="")

    summary: Mapped[str] = mapped_column(Text, nullable=False, default="")
    claims_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    formulas_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    glossary_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    questions_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    flashcards_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")

    minted_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    lens: Mapped[str] = mapped_column(String(32), nullable=False, default="study_guide")
    sent_to_codex: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    sent_to_codex_chapter: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    sent_to_deepdive_slug: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    sent_to_scoop_issue_id: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    model_used: Mapped[str] = mapped_column(String(120), nullable=False, default="offline-distiller")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
