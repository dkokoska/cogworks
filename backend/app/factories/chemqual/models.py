"""SQLAlchemy models for Chem PhD Quals & Oral Committee Defense Mission Studio."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class ChemQualExamAttempt(Base):
    """Persisted written qualifying exam / divisional diagnostic attempt."""

    __tablename__ = "chemqual_exam_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    track: Mapped[str] = mapped_column(String(32), default="broad_core", nullable=False)
    division_filter: Mapped[str] = mapped_column(String(32), default="", nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="active", nullable=False)
    target_questions: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    questions_answered: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    correct_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    score_pct: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    band: Mapped[str] = mapped_column(String(32), default="In Progress", nullable=False)
    division_scores_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    history_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
