"""SQLAlchemy ORM models for Scoop Publishing Studio stored in cogworks.db."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class ScoopIssue(Base):
    """A newspaper, magazine, or newsletter edition composed in Scoop."""

    __tablename__ = "scoop_issues"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    masthead: Mapped[str] = mapped_column(String(180), default="The Inkwell Gazette", nullable=False)
    tagline: Mapped[str] = mapped_column(String(240), default="Essays, Dispatches & Ideas Worth Reading", nullable=False)
    issue_label: Mapped[str] = mapped_column(String(80), default="Vol. 1 · Issue 1", nullable=False)
    publish_date: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    format_style: Mapped[str] = mapped_column(String(24), default="newspaper", nullable=False)
    paper_theme: Mapped[str] = mapped_column(String(24), default="newsprint", nullable=False)
    accent_color: Mapped[str] = mapped_column(String(24), default="#b91c1c", nullable=False)
    font_scale: Mapped[str] = mapped_column(String(16), default="standard", nullable=False)
    editors_letter: Mapped[str] = mapped_column(Text, default="", nullable=False)
    sidebar_widgets_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    logo_rel_path: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    colophon: Mapped[str] = mapped_column(String(240), default="", nullable=False)
    cover_page_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    cover_image_rel_path: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    cover_teasers_json: Mapped[str] = mapped_column(Text, default="[]", nullable=False)
    is_builtin: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, index=True)

    stories: Mapped[list["ScoopStory"]] = relationship(
        back_populates="issue",
        cascade="all, delete-orphan",
        order_by="ScoopStory.position.asc(), ScoopStory.id.asc()",
    )
    sections: Mapped[list["ScoopSection"]] = relationship(
        back_populates="issue",
        cascade="all, delete-orphan",
        order_by="ScoopSection.position.asc(), ScoopSection.id.asc()",
    )
    media_assets: Mapped[list["ScoopMediaAsset"]] = relationship(
        back_populates="issue",
        cascade="all, delete-orphan",
        order_by="ScoopMediaAsset.created_at.desc(), ScoopMediaAsset.id.desc()",
    )


class ScoopSection(Base):
    """A magazine section / department grouping stories inside a Scoop edition."""

    __tablename__ = "scoop_sections"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    issue_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("scoop_issues.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    kicker: Mapped[str] = mapped_column(String(80), default="SECTION", nullable=False)
    subtitle: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    accent_color: Mapped[str] = mapped_column(String(24), default="", nullable=False)
    target_pages: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    start_on_recto: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, index=True)

    issue: Mapped[ScoopIssue] = relationship(back_populates="sections")


class ScoopStory(Base):
    """An individual story inside a Scoop edition (pulled from Inkwell or external)."""

    __tablename__ = "scoop_stories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    issue_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("scoop_issues.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    section_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("scoop_sections.id", ondelete="SET NULL"),
        index=True,
        nullable=True,
    )
    source_kind: Mapped[str] = mapped_column(String(24), default="external", nullable=False)  # inkwell | external
    inkwell_submission_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True, index=True)
    slot: Mapped[str] = mapped_column(String(24), default="feature", nullable=False)  # lead | feature | column | brief
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    kicker: Mapped[str] = mapped_column(String(80), default="FEATURE", nullable=False)
    headline: Mapped[str] = mapped_column(String(240), nullable=False)
    subhead: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    byline: Mapped[str] = mapped_column(String(160), default="Staff Writer", nullable=False)
    dateline: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    pull_quote: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    image_rel_path: Mapped[str] = mapped_column(String(320), default="", nullable=False)
    image_layout: Mapped[str] = mapped_column(String(16), default="banner", nullable=False)
    image_caption: Mapped[str] = mapped_column(String(240), default="", nullable=False)
    image_credit: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    image_fit: Mapped[str] = mapped_column(String(16), default="cover", nullable=False)
    image_position: Mapped[str] = mapped_column(String(16), default="center", nullable=False)
    image_height: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    col_span: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    text_columns: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    box_height: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    page_break_before: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    editorial_status: Mapped[str] = mapped_column(String(24), default="draft", nullable=False)
    target_pages: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    word_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, index=True)

    issue: Mapped[ScoopIssue] = relationship(back_populates="stories")


class ScoopMediaAsset(Base):
    """Reusable image stored in an edition's persistent Media Tray."""

    __tablename__ = "scoop_media_assets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    issue_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("scoop_issues.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    rel_path: Mapped[str] = mapped_column(String(320), nullable=False)
    label: Mapped[str] = mapped_column(String(180), default="", nullable=False)
    credit: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    source_kind: Mapped[str] = mapped_column(String(24), default="upload", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, index=True)

    issue: Mapped[ScoopIssue] = relationship(back_populates="media_assets")
