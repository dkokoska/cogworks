"""ORM models for Decision & Argument Forge (Wield)."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class DecisionCase(Base):
    __tablename__ = "decision_cases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    case_type: Mapped[str] = mapped_column(String(48), nullable=False, default="decision")  # decision | argument | article
    context_text: Mapped[str] = mapped_column(Text, nullable=False, default="")
    proposed_action: Mapped[str] = mapped_column(String(280), nullable=False, default="")
    is_builtin: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    steelman_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    biases_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    premortem_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    base_rate_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")

    verdict: Mapped[str] = mapped_column(Text, nullable=False, default="")
    confidence_pct: Mapped[int] = mapped_column(Integer, nullable=False, default=65)
    decision_status: Mapped[str] = mapped_column(String(24), nullable=False, default="open")
    journal_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    ev_model_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    model_used: Mapped[str] = mapped_column(String(120), nullable=False, default="curated-forge")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)


class ThinkingPipelineDossier(Base):
    """Saved 4-lens thinking case study (Systems -> Biases/Logic -> Steelman/Pre-Mortem -> Feynman Brief)."""

    __tablename__ = "thinking_pipeline_dossiers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    problem_statement: Mapped[str] = mapped_column(Text, nullable=False, default="")
    proposed_action: Mapped[str] = mapped_column(String(280), nullable=False, default="")
    domain: Mapped[str] = mapped_column(String(64), nullable=False, default="general")
    is_builtin: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    current_step: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="in_progress")

    lens1_systems_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    lens2_biases_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    lens3_steelman_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    lens4_feynman_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")

    model_used: Mapped[str] = mapped_column(String(120), nullable=False, default="curated-pipeline")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
