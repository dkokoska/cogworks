"""ORM models for Formula & Graph Workbench (Wield)."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class MathLabWorksheet(Base):
    __tablename__ = "mathlab_worksheets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    formula: Mapped[str] = mapped_column(String(240), nullable=False)
    extra_formulas_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    params_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    notes: Mapped[str] = mapped_column(Text, nullable=False, default="")
    x_min: Mapped[float] = mapped_column(Float, nullable=False, default=-6.0)
    x_max: Mapped[float] = mapped_column(Float, nullable=False, default=6.0)
    y_min: Mapped[float] = mapped_column(Float, nullable=False, default=-6.0)
    y_max: Mapped[float] = mapped_column(Float, nullable=False, default=6.0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
