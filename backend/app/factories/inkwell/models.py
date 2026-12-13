"""SQLAlchemy ORM models for Inkwell Writing Lab stored in cogworks.db."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class InkwellRubric(Base):
    """Analytic grading rubric with multi-level criteria descriptors."""

    __tablename__ = "inkwell_rubrics"

    id: Mapped[str] = mapped_column(String(80), primary_key=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    rubric_type: Mapped[str] = mapped_column(String(64), default="Expository", nullable=False)
    scoring_mode: Mapped[str] = mapped_column(String(32), default="points", nullable=False)
    total_points: Mapped[float] = mapped_column(Float, default=100.0, nullable=False)
    grade_level: Mapped[str] = mapped_column(String(64), default="Middle School (6-8)", nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    criteria_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    is_builtin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class InkwellAssignment(Base):
    """Classroom or self-study writing assignment tied to a rubric."""

    __tablename__ = "inkwell_assignments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    rubric_id: Mapped[str] = mapped_column(String(80), ForeignKey("inkwell_rubrics.id"), nullable=False)
    grade_level: Mapped[str] = mapped_column(String(64), default="Middle School (6-8)", nullable=False)
    class_period: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    due_date: Mapped[str] = mapped_column(String(40), default="", nullable=False)
    prompt_text: Mapped[str] = mapped_column(Text, default="", nullable=False)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class InkwellSubmission(Base):
    """Graded essay or draft submission with criterion scores, stylometrics, and dual-judge data."""

    __tablename__ = "inkwell_submissions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(240), default="Untitled Essay", nullable=False)
    student_name: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    class_period: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    assignment_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True, index=True)
    assignment_name: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    grade_level: Mapped[str] = mapped_column(String(64), default="Middle School (6-8)", nullable=False)
    rubric_id: Mapped[str] = mapped_column(String(80), index=True, nullable=False)
    rubric_name: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    prompt_text: Mapped[str] = mapped_column(Text, default="", nullable=False)
    essay_text: Mapped[str] = mapped_column(Text, nullable=False)
    word_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    overall_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    earned_points: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    max_points: Mapped[float] = mapped_column(Float, default=100.0, nullable=False)
    scoring_mode: Mapped[str] = mapped_column(String(32), default="points", nullable=False)
    letter_grade: Mapped[str] = mapped_column(String(8), default="C", nullable=False)
    summary: Mapped[str] = mapped_column(Text, default="", nullable=False)
    criteria_scores_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    strengths_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    improvements_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    line_edits_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    sample_rewrite: Mapped[str] = mapped_column(Text, default="", nullable=False)
    ai_risk_level: Mapped[str] = mapped_column(String(32), default="Low", nullable=False)
    ai_risk_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    ai_check_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    dual_judge_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    teacher_notes: Mapped[str] = mapped_column(Text, default="", nullable=False)
    is_reviewed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    canvas_student_id: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    parent_submission_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    model_used: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)
