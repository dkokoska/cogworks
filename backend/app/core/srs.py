"""SM-2 Spaced Repetition scheduling engine and mastery metrics."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Optional, Sequence

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.models import SrsCard, SrsReview


def _ensure_utc(dt: Optional[datetime]) -> datetime:
    if dt is None:
        return datetime.now(timezone.utc)
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def compute_sm2_next(
    ease_factor: float,
    interval_days: int,
    repetitions: int,
    lapses: int,
    rating: int,
    now: Optional[datetime] = None,
) -> dict[str, Any]:
    """Compute next SM-2 scheduling state for ratings 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)."""
    if rating not in (1, 2, 3, 4):
        raise ValueError("Rating must be 1 (Again), 2 (Hard), 3 (Good), or 4 (Easy).")

    now_utc = _ensure_utc(now)
    ef = max(1.3, float(ease_factor or 2.5))
    prev_interval = max(0, int(interval_days or 0))
    reps = max(0, int(repetitions or 0))
    lapse_count = max(0, int(lapses or 0))

    if rating == 1:
        # Lapse / Again: reset repetitions, show again in 10 minutes
        new_reps = 0
        new_interval = 0
        new_ef = max(1.3, round(ef - 0.20, 2))
        new_lapses = lapse_count + 1
        due_at = now_utc + timedelta(minutes=10)
        state = "learning"
        label = "10m"
    elif rating == 2:
        # Hard: slight ease drop, conservative interval growth
        new_ef = max(1.3, round(ef - 0.14, 2))
        new_lapses = lapse_count
        if reps == 0:
            new_reps = 1
            new_interval = 1
        elif reps == 1:
            new_reps = 2
            new_interval = 3
        else:
            new_reps = reps + 1
            new_interval = max(prev_interval + 1, int(round(prev_interval * 1.2)))
        due_at = now_utc + timedelta(days=new_interval)
        state = "review"
        label = f"{new_interval}d"
    elif rating == 3:
        # Good: classic SM-2 schedule (1d -> 6d -> interval * EF)
        new_ef = max(1.3, round(ef, 2))
        new_lapses = lapse_count
        if reps == 0:
            new_reps = 1
            new_interval = 1
        elif reps == 1:
            new_reps = 2
            new_interval = 6
        else:
            new_reps = reps + 1
            new_interval = max(prev_interval + 1, int(round(prev_interval * new_ef)))
        due_at = now_utc + timedelta(days=new_interval)
        state = "mastered" if new_interval >= 21 else "review"
        label = f"{new_interval}d"
    else:
        # Easy: boost ease and give wider early interval
        new_ef = min(3.2, round(ef + 0.15, 2))
        new_lapses = lapse_count
        if reps == 0:
            new_reps = 1
            new_interval = 4
        elif reps == 1:
            new_reps = 2
            new_interval = 10
        else:
            new_reps = reps + 1
            new_interval = max(prev_interval + 2, int(round(prev_interval * new_ef * 1.3)))
        due_at = now_utc + timedelta(days=new_interval)
        state = "mastered" if new_interval >= 14 else "review"
        label = f"{new_interval}d"

    return {
        "ease_factor": new_ef,
        "interval_days": new_interval,
        "repetitions": new_reps,
        "lapses": new_lapses,
        "state": state,
        "due_at": due_at,
        "label": label,
    }


def preview_next_intervals(card: SrsCard, now: Optional[datetime] = None) -> dict[str, str]:
    """Return human-readable interval labels for ratings 1..4."""
    now_utc = _ensure_utc(now)
    return {
        str(r): compute_sm2_next(
            card.ease_factor,
            card.interval_days,
            card.repetitions,
            card.lapses,
            r,
            now_utc,
        )["label"]
        for r in (1, 2, 3, 4)
    }


def apply_sm2_review(db: Session, card: SrsCard, rating: int, now: Optional[datetime] = None) -> SrsCard:
    """Apply an SM-2 rating to an SrsCard and record an SrsReview row."""
    now_utc = _ensure_utc(now)
    prev_interval = card.interval_days
    nxt = compute_sm2_next(
        card.ease_factor,
        card.interval_days,
        card.repetitions,
        card.lapses,
        rating,
        now_utc,
    )
    card.ease_factor = nxt["ease_factor"]
    card.interval_days = nxt["interval_days"]
    card.repetitions = nxt["repetitions"]
    card.lapses = nxt["lapses"]
    card.state = nxt["state"]
    card.due_at = nxt["due_at"]
    card.last_reviewed_at = now_utc

    review = SrsReview(
        card_id=card.id,
        factory_id=card.factory_id,
        rating=rating,
        interval_before=prev_interval,
        interval_after=nxt["interval_days"],
        ease_after=nxt["ease_factor"],
        reviewed_at=now_utc,
    )
    db.add(review)
    db.commit()
    db.refresh(card)
    return card


def _compute_streak_days(
    db: Session,
    factory_id: Optional[str] = None,
    factory_ids: Optional[Sequence[str]] = None,
    now: Optional[datetime] = None,
) -> int:
    now_utc = _ensure_utc(now)
    stmt = select(SrsReview.reviewed_at)
    if factory_ids:
        stmt = stmt.where(SrsReview.factory_id.in_(list(factory_ids)))
    elif factory_id:
        stmt = stmt.where(SrsReview.factory_id == factory_id)
    rows = db.scalars(stmt.order_by(SrsReview.reviewed_at.desc())).all()
    if not rows:
        return 0
    unique_dates = {_ensure_utc(dt).date() for dt in rows if dt is not None}
    today = now_utc.date()
    cursor = today if today in unique_dates else (today - timedelta(days=1))
    if cursor not in unique_dates:
        return 0
    streak = 0
    while cursor in unique_dates:
        streak += 1
        cursor = cursor - timedelta(days=1)
    return streak


def get_due_summary(
    db: Session,
    factory_id: Optional[str] = None,
    factory_ids: Optional[Sequence[str]] = None,
    now: Optional[datetime] = None,
) -> dict[str, Any]:
    """Compute due counts, mastery %, review streak, and unit breakdown."""
    now_utc = _ensure_utc(now)
    stmt = select(SrsCard)
    if factory_ids:
        stmt = stmt.where(SrsCard.factory_id.in_(list(factory_ids)))
    elif factory_id:
        stmt = stmt.where(SrsCard.factory_id == factory_id)
    cards = db.scalars(stmt).all()

    total = len(cards)
    due_now = 0
    new_count = 0
    learning_count = 0
    mastered_count = 0
    by_unit: dict[str, dict[str, int]] = {}

    for c in cards:
        due_dt = _ensure_utc(c.due_at)
        is_due = due_dt <= now_utc
        if is_due:
            due_now += 1
        if c.state == "new":
            new_count += 1
        elif c.state == "learning":
            learning_count += 1
        elif c.state == "mastered" or c.interval_days >= 14 or c.repetitions >= 2:
            mastered_count += 1

        bucket = by_unit.setdefault(
            c.unit_id,
            {"total": 0, "due": 0, "mastered": 0},
        )
        bucket["total"] += 1
        if is_due:
            bucket["due"] += 1
        if c.state == "mastered" or c.interval_days >= 14 or c.repetitions >= 2:
            bucket["mastered"] += 1

    review_stmt = select(func.count(SrsReview.id))
    if factory_ids:
        review_stmt = review_stmt.where(SrsReview.factory_id.in_(list(factory_ids)))
    elif factory_id:
        review_stmt = review_stmt.where(SrsReview.factory_id == factory_id)
    total_reviews = int(db.scalar(review_stmt) or 0)

    mastery_pct = round((mastered_count / total) * 100.0, 1) if total > 0 else 0.0
    streak_days = _compute_streak_days(db, factory_id=factory_id, factory_ids=factory_ids, now=now_utc)

    return {
        "total_cards": total,
        "due_now": due_now,
        "new_count": new_count,
        "learning_count": learning_count,
        "mastered_count": mastered_count,
        "mastery_pct": mastery_pct,
        "total_reviews": total_reviews,
        "streak_days": streak_days,
        "by_unit": by_unit,
    }
