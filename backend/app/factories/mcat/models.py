"""SQLAlchemy models for the MCAT Mastery Missions Studio."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class McatExamAttempt(Base):
    """Persisted MCAT practice exam or section drill session."""

    __tablename__ = "mcat_exam_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mode: Mapped[str] = mapped_column(String(32), default="full_mix", nullable=False)  # full_mix | section_drill | cars_sprint
    section_filter: Mapped[str] = mapped_column(String(16), default="", nullable=False)  # "" | cpbs | cars | bbls | psbb
    status: Mapped[str] = mapped_column(String(24), default="active", nullable=False)  # active | completed
    target_questions: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    questions_answered: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    correct_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    scaled_total: Mapped[int] = mapped_column(Integer, default=500, nullable=False)
    section_scores_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    history_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
