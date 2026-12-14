"""SQLAlchemy models for the LSAT Mastery Studio (Missions)."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class LsatExamAttempt(Base):
    """Persisted LSAT practice exam or targeted drill session."""

    __tablename__ = "lsat_exam_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mode: Mapped[str] = mapped_column(String(32), default="full_mix", nullable=False)  # full_mix | lr_drill | rc_sprint
    section_filter: Mapped[str] = mapped_column(String(24), default="", nullable=False)  # "" | lr_assumptions | lr_formal | rc
    status: Mapped[str] = mapped_column(String(24), default="active", nullable=False)
    target_questions: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    questions_answered: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    correct_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    scaled_score: Mapped[int] = mapped_column(Integer, default=150, nullable=False)
    section_scores_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    history_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
