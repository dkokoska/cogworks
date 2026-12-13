"""SQLAlchemy models for the CISSP Mastery Wield Studio."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class CisspExamAttempt(Base):
    """Persisted adaptive CAT exam or domain drill session."""

    __tablename__ = "cissp_exam_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    mode: Mapped[str] = mapped_column(String(32), default="cat_quick", nullable=False)  # cat_quick | cat_full | domain_drill
    domain_filter: Mapped[str] = mapped_column(String(32), default="", nullable=False)
    strict_no_backtrack: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="active", nullable=False)  # active | passed | failed | completed
    target_min_q: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    target_max_q: Mapped[int] = mapped_column(Integer, default=20, nullable=False)
    questions_answered: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    correct_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    theta: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    se_theta: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    scaled_score: Mapped[int] = mapped_column(Integer, default=700, nullable=False)
    domain_stats_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    history_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
