"""Core SQLAlchemy ORM models for CogWorks."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class AppSetting(Base):
    """Key-value configuration storage (AI routing, models, preferences)."""

    __tablename__ = "app_settings"

    key: Mapped[str] = mapped_column(String(120), primary_key=True)
    value: Mapped[str] = mapped_column(Text, default="", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class SrsCard(Base):
    """Spaced-repetition flashcard tracked per factory & unit."""

    __tablename__ = "srs_cards"

    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    unit_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    topic: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    difficulty: Mapped[str] = mapped_column(String(32), default="core", nullable=False)
    card_type: Mapped[str] = mapped_column(String(32), default="concept", nullable=False)
    front: Mapped[str] = mapped_column(Text, nullable=False)
    back: Mapped[str] = mapped_column(Text, nullable=False)
    hint: Mapped[str] = mapped_column(Text, default="", nullable=False)
    formula_or_smiles: Mapped[str] = mapped_column(String(256), default="", nullable=False)

    ease_factor: Mapped[float] = mapped_column(Float, default=2.5, nullable=False)
    fsrs_stability: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    fsrs_difficulty: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    interval_days: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    repetitions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    lapses: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    state: Mapped[str] = mapped_column(String(24), default="new", nullable=False)  # new | learning | review | mastered
    due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    last_reviewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    reviews: Mapped[list["SrsReview"]] = relationship(
        back_populates="card",
        cascade="all, delete-orphan",
    )


class SrsReview(Base):
    """Audit log of every SM-2 review event."""

    __tablename__ = "srs_reviews"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    card_id: Mapped[str] = mapped_column(String(120), ForeignKey("srs_cards.id", ondelete="CASCADE"), index=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    rating: Mapped[int] = mapped_column(Integer, nullable=False)  # 1 Again | 2 Hard | 3 Good | 4 Easy
    interval_before: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    interval_after: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    ease_after: Mapped[float] = mapped_column(Float, default=2.5, nullable=False)
    reviewed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)

    card: Mapped[SrsCard] = relationship(back_populates="reviews")


class LabProgress(Base):
    """Tracks completion of Guided Lab steps."""

    __tablename__ = "lab_progress"

    step_id: Mapped[str] = mapped_column(String(120), primary_key=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    lab_id: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    completed: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    completed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class DrillAttempt(Base):
    """Stores spectroscopy solves, quiz submissions, and AI-graded open answers."""

    __tablename__ = "drill_attempts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    drill_type: Mapped[str] = mapped_column(String(64), index=True, nullable=False)  # spectroscopy | quiz | rubric | custom
    topic: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    prompt: Mapped[str] = mapped_column(Text, default="", nullable=False)
    user_answer: Mapped[str] = mapped_column(Text, default="", nullable=False)
    score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    feedback_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)


class TutorMessage(Base):
    """Persistent Socratic tutor chat messages scoped by factory + context key."""

    __tablename__ = "tutor_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    context_key: Mapped[str] = mapped_column(String(120), index=True, default="general", nullable=False)
    role: Mapped[str] = mapped_column(String(24), nullable=False)  # user | assistant
    content: Mapped[str] = mapped_column(Text, nullable=False)
    model_used: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class SavedTutorDiscussion(Base):
    """Saved snapshots of Socratic AI tutor discussions across factories."""

    __tablename__ = "saved_tutor_discussions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    context_key: Mapped[str] = mapped_column(String(120), index=True, default="general", nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    topic: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    summary_preview: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    messages_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    message_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)


class CodexNote(Base):
    """Persistent learner-generated Deep Dives & Distilled Material sections attached to Codex chapters."""

    __tablename__ = "codex_notes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    chapter_id: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    source_type: Mapped[str] = mapped_column(String(24), default="deep_dive", nullable=False)  # deep_dive | material | manual
    lens: Mapped[str] = mapped_column(String(48), default="worked_example", nullable=False)
    heading: Mapped[str] = mapped_column(String(200), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    callout_kind: Mapped[str] = mapped_column(String(24), default="", nullable=False)
    callout_title: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    callout_body: Mapped[str] = mapped_column(Text, default="", nullable=False)
    model_used: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)


class StudioVideo(Base):
    """Persistent YouTube pins, narrated chapter explainers, and Gemini Omni clips."""

    __tablename__ = "studio_videos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    factory_id: Mapped[str] = mapped_column(String(64), index=True, default="global", nullable=False)
    context_key: Mapped[str] = mapped_column(String(120), index=True, default="general", nullable=False)
    context_title: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    kind: Mapped[str] = mapped_column(String(24), index=True, default="youtube", nullable=False)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    source_url: Mapped[str] = mapped_column(Text, default="", nullable=False)
    youtube_id: Mapped[str] = mapped_column(String(32), index=True, default="", nullable=False)
    channel_name: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    thumbnail_url: Mapped[str] = mapped_column(Text, default="", nullable=False)
    start_seconds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    duration_seconds: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="ready", nullable=False)
    error_message: Mapped[str] = mapped_column(Text, default="", nullable=False)
    model_used: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    media_rel_path: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    thumbnail_rel_path: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    bookmarks_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    study_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    storyboard_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    youtube_meta_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    clip_config_json: Mapped[str] = mapped_column(Text, default="{}", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, index=True)
