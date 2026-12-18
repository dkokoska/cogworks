"""User history, SQLite footprint, selective cleaning & compaction service for CogWorks."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from sqlalchemy import delete, func, or_, select, update
from sqlalchemy.orm import Session

from app.core.models import (
    CodexNote,
    DrillAttempt,
    LabProgress,
    SavedTutorDiscussion,
    SrsCard,
    SrsReview,
    StudioVideo,
    TutorMessage,
    utcnow,
)
from app.core.registry import ACTIVE_FACTORIES, FACTORIES_BY_ID
from app.database import DB_PATH, checkpoint_db, engine
from app.factories.chemqual.models import ChemQualExamAttempt
from app.factories.cissp.models import CisspExamAttempt
from app.factories.decision.models import DecisionCase, ThinkingPipelineDossier
from app.factories.deepdive.models import DeepDiveDossier
from app.factories.distiller.models import DistillerBrief
from app.factories.feynman.models import FeynmanSession
from app.factories.inkwell.models import InkwellAssignment, InkwellRubric, InkwellSubmission
from app.factories.lsat.models import LsatExamAttempt
from app.factories.mathlab.models import MathLabWorksheet
from app.factories.mcat.models import McatExamAttempt
from app.factories.scoop.models import ScoopIssue

VALID_WINGS = {"lore", "forge", "press", "missions"}

STUDY_CATEGORIES = {
    "athena_messages",
    "srs_progress",
    "lab_progress",
    "drill_attempts",
    "exam_attempts",
}
PROTECTED_WORK_CATEGORIES = {
    "saved_discussions",
    "codex_notes",
    "custom_deep_dives",
    "forge_items",
    "press_items",
    "videos",
}
CLEANABLE_CATEGORIES = STUDY_CATEGORIES | PROTECTED_WORK_CATEGORIES

_EXAM_SPECS: list[tuple[str, str, Any]] = [
    ("mcat", "MCAT", McatExamAttempt),
    ("cissp", "CISSP", CisspExamAttempt),
    ("lsat", "LSAT", LsatExamAttempt),
    ("chemqual", "ChemQual", ChemQualExamAttempt),
]


def _to_utc(dt: Optional[datetime]) -> datetime:
    if dt is None:
        return datetime.fromtimestamp(0, tz=timezone.utc)
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _db_file_stats() -> dict[str, int]:
    db_bytes = DB_PATH.stat().st_size if DB_PATH.is_file() else 0
    wal_path = DB_PATH.with_name(DB_PATH.name + "-wal")
    wal_bytes = wal_path.stat().st_size if wal_path.is_file() else 0
    return {
        "db_size_bytes": int(db_bytes),
        "wal_size_bytes": int(wal_bytes),
        "total_bytes": int(db_bytes + wal_bytes),
    }


def _factory_label(factory_id: str) -> str:
    spec = FACTORIES_BY_ID.get(factory_id)
    return spec.name if spec else factory_id.title()


def resolve_target_factory_ids(
    scope: str,
    wing: Optional[str] = None,
    factory_id: Optional[str] = None,
) -> Optional[set[str]]:
    if scope == "all":
        return None
    if scope == "wing":
        norm_wing = (wing or "").strip().lower()
        if norm_wing not in VALID_WINGS:
            raise ValueError(f"Invalid wing '{wing}'. Expected one of: {', '.join(sorted(VALID_WINGS))}.")
        return {s.id for s in ACTIVE_FACTORIES if s.wing == norm_wing}
    if scope == "factory":
        fid = (factory_id or "").strip()
        if fid not in FACTORIES_BY_ID:
            raise ValueError(f"Unknown factory '{factory_id}'.")
        return {fid}
    raise ValueError(f"Invalid scope '{scope}'. Expected 'all', 'wing', or 'factory'.")


def _count_by_factory(db: Session, model: Any, extra_cond: Any = None) -> dict[str, int]:
    stmt = select(model.factory_id, func.count()).group_by(model.factory_id)
    if extra_cond is not None:
        stmt = stmt.where(extra_cond)
    return {str(fid): int(cnt) for fid, cnt in db.execute(stmt).all()}


def _scalar_count(db: Session, model: Any, *conds: Any) -> int:
    stmt = select(func.count()).select_from(model)
    for c in conds:
        stmt = stmt.where(c)
    return int(db.scalar(stmt) or 0)


def _apply_scope_and_cutoff(
    stmt: Any,
    *,
    factory_col: Any = None,
    target_ids: Optional[set[str]] = None,
    time_col: Any = None,
    cutoff: Optional[datetime] = None,
) -> Any:
    if factory_col is not None and target_ids is not None:
        stmt = stmt.where(factory_col.in_(target_ids))
    if time_col is not None and cutoff is not None:
        stmt = stmt.where(time_col < cutoff)
    return stmt


def get_history_summary(db: Session, limit: int = 40) -> dict[str, Any]:
    """Return SQLite footprint, per-category row counts, active studio breakdown & merged timeline."""
    capped_limit = max(1, min(int(limit or 40), 100))
    db_stats = _db_file_stats()

    exam_breakdown: dict[str, int] = {}
    for fid, _label, model in _EXAM_SPECS:
        exam_breakdown[fid] = _scalar_count(db, model)

    srs_reviews = _scalar_count(db, SrsReview)
    srs_reviewed_cards = _scalar_count(
        db,
        SrsCard,
        or_(SrsCard.repetitions > 0, SrsCard.lapses > 0, SrsCard.state != "new"),
    )
    lab_progress = _scalar_count(db, LabProgress, LabProgress.completed.is_(True))
    drill_attempts = _scalar_count(db, DrillAttempt)
    athena_messages = _scalar_count(db, TutorMessage)
    saved_discussions = _scalar_count(db, SavedTutorDiscussion)
    codex_notes = _scalar_count(db, CodexNote)
    custom_deep_dives = _scalar_count(db, DeepDiveDossier, DeepDiveDossier.is_builtin.is_(False))
    forge_items = (
        _scalar_count(db, DecisionCase, DecisionCase.is_builtin.is_(False))
        + _scalar_count(db, ThinkingPipelineDossier, ThinkingPipelineDossier.is_builtin.is_(False))
        + _scalar_count(db, DistillerBrief)
        + _scalar_count(db, FeynmanSession, FeynmanSession.is_builtin.is_(False))
        + _scalar_count(db, MathLabWorksheet)
    )
    press_items = (
        _scalar_count(db, InkwellSubmission)
        + _scalar_count(db, InkwellAssignment)
        + _scalar_count(db, InkwellRubric, InkwellRubric.is_builtin.is_(False))
        + _scalar_count(db, ScoopIssue, ScoopIssue.is_builtin.is_(False))
    )
    videos = _scalar_count(db, StudioVideo)

    buckets = {
        "srs_reviews": srs_reviews,
        "srs_reviewed_cards": srs_reviewed_cards,
        "lab_progress": lab_progress,
        "drill_attempts": drill_attempts,
        "exam_attempts": sum(exam_breakdown.values()),
        "exam_breakdown": exam_breakdown,
        "athena_messages": athena_messages,
        "saved_discussions": saved_discussions,
        "codex_notes": codex_notes,
        "custom_deep_dives": custom_deep_dives,
        "forge_items": forge_items,
        "press_items": press_items,
        "videos": videos,
    }

    srs_by_f = _count_by_factory(db, SrsReview)
    lab_by_f = _count_by_factory(db, LabProgress, LabProgress.completed.is_(True))
    drill_by_f = _count_by_factory(db, DrillAttempt)
    athena_by_f = _count_by_factory(db, TutorMessage)
    saved_by_f = _count_by_factory(db, SavedTutorDiscussion)
    notes_by_f = _count_by_factory(db, CodexNote)
    videos_by_f = _count_by_factory(db, StudioVideo)

    by_factory: list[dict[str, Any]] = []
    for spec in ACTIVE_FACTORIES:
        fid = spec.id
        row_srs = srs_by_f.get(fid, 0)
        row_labs = lab_by_f.get(fid, 0)
        row_drills = drill_by_f.get(fid, 0)
        row_athena = athena_by_f.get(fid, 0)
        row_saved = saved_by_f.get(fid, 0)
        row_notes = notes_by_f.get(fid, 0)
        row_exams = exam_breakdown.get(fid, 0)
        row_videos = videos_by_f.get(fid, 0)
        total = row_srs + row_labs + row_drills + row_athena + row_saved + row_notes + row_exams + row_videos
        if total > 0:
            by_factory.append(
                {
                    "factory_id": fid,
                    "factory_name": spec.name,
                    "wing": spec.wing,
                    "accent_color": spec.accent_color,
                    "srs_reviews": row_srs,
                    "labs": row_labs,
                    "drills": row_drills,
                    "athena_messages": row_athena,
                    "saved_discussions": row_saved,
                    "codex_notes": row_notes,
                    "exam_attempts": row_exams,
                    "videos": row_videos,
                    "total": total,
                }
            )
    by_factory.sort(key=lambda r: (-r["total"], r["factory_name"].lower()))

    timeline_raw: list[tuple[datetime, dict[str, Any]]] = []
    per_kind_cap = max(12, capped_limit)

    for m in db.scalars(
        select(TutorMessage)
        .where(TutorMessage.role == "user")
        .order_by(TutorMessage.created_at.desc(), TutorMessage.id.desc())
        .limit(per_kind_cap)
    ).all():
        ts = _to_utc(m.created_at)
        snippet = (m.content or "").strip().replace("\n", " ")
        if len(snippet) > 90:
            snippet = snippet[:87] + "..."
        timeline_raw.append(
            (
                ts,
                {
                    "id": f"athena-{m.id}",
                    "kind": "athena",
                    "factory_id": m.factory_id,
                    "factory_name": _factory_label(m.factory_id),
                    "title": snippet or "Athena question",
                    "subtitle": f"Context: {m.context_key}",
                    "timestamp": ts.isoformat(),
                },
            )
        )

    rating_labels = {1: "Again", 2: "Hard", 3: "Good", 4: "Easy"}
    for r in db.scalars(
        select(SrsReview).order_by(SrsReview.reviewed_at.desc(), SrsReview.id.desc()).limit(per_kind_cap)
    ).all():
        ts = _to_utc(r.reviewed_at)
        timeline_raw.append(
            (
                ts,
                {
                    "id": f"srs-{r.id}",
                    "kind": "srs",
                    "factory_id": r.factory_id,
                    "factory_name": _factory_label(r.factory_id),
                    "title": f"Reviewed card ({rating_labels.get(r.rating, str(r.rating))})",
                    "subtitle": f"Interval {r.interval_before}d → {r.interval_after}d",
                    "timestamp": ts.isoformat(),
                },
            )
        )

    for lp in db.scalars(
        select(LabProgress)
        .where(LabProgress.completed.is_(True))
        .order_by(LabProgress.completed_at.desc())
        .limit(per_kind_cap)
    ).all():
        ts = _to_utc(lp.completed_at)
        timeline_raw.append(
            (
                ts,
                {
                    "id": f"lab-{lp.step_id}",
                    "kind": "lab",
                    "factory_id": lp.factory_id,
                    "factory_name": _factory_label(lp.factory_id),
                    "title": f"Completed lab step: {lp.step_id}",
                    "subtitle": f"Lab: {lp.lab_id}",
                    "timestamp": ts.isoformat(),
                },
            )
        )

    for d in db.scalars(
        select(DrillAttempt).order_by(DrillAttempt.created_at.desc(), DrillAttempt.id.desc()).limit(per_kind_cap)
    ).all():
        ts = _to_utc(d.created_at)
        timeline_raw.append(
            (
                ts,
                {
                    "id": f"drill-{d.id}",
                    "kind": "drill",
                    "factory_id": d.factory_id,
                    "factory_name": _factory_label(d.factory_id),
                    "title": d.topic or d.drill_type.title(),
                    "subtitle": f"{d.drill_type.title()} · Score {round(d.score * 100) if d.score <= 1 else round(d.score)}%",
                    "timestamp": ts.isoformat(),
                },
            )
        )

    for n in db.scalars(
        select(CodexNote).order_by(CodexNote.created_at.desc(), CodexNote.id.desc()).limit(per_kind_cap)
    ).all():
        ts = _to_utc(n.created_at)
        timeline_raw.append(
            (
                ts,
                {
                    "id": f"note-{n.id}",
                    "kind": "note",
                    "factory_id": n.factory_id,
                    "factory_name": _factory_label(n.factory_id),
                    "title": n.heading,
                    "subtitle": f"Living Codex · {n.source_type.replace('_', ' ')}",
                    "timestamp": ts.isoformat(),
                },
            )
        )

    for sd in db.scalars(
        select(SavedTutorDiscussion)
        .order_by(SavedTutorDiscussion.updated_at.desc(), SavedTutorDiscussion.id.desc())
        .limit(per_kind_cap)
    ).all():
        ts = _to_utc(sd.updated_at or sd.created_at)
        timeline_raw.append(
            (
                ts,
                {
                    "id": f"saved-{sd.id}",
                    "kind": "note",
                    "factory_id": sd.factory_id,
                    "factory_name": _factory_label(sd.factory_id),
                    "title": sd.title,
                    "subtitle": f"Saved Athena Discussion · {sd.message_count} msgs",
                    "timestamp": ts.isoformat(),
                },
            )
        )

    for fid, label, model in _EXAM_SPECS:
        for ex in db.scalars(select(model).order_by(model.created_at.desc(), model.id.desc()).limit(per_kind_cap)).all():
            ts = _to_utc(ex.created_at)
            mode_label = getattr(ex, "mode", None) or getattr(ex, "track", "session")
            timeline_raw.append(
                (
                    ts,
                    {
                        "id": f"exam-{fid}-{ex.id}",
                        "kind": "exam",
                        "factory_id": fid,
                        "factory_name": _factory_label(fid),
                        "title": f"{label} {str(mode_label).replace('_', ' ').title()}",
                        "subtitle": f"{ex.questions_answered} answered · {ex.correct_count} correct · {ex.status}",
                        "timestamp": ts.isoformat(),
                    },
                )
            )

    timeline_raw.sort(key=lambda pair: pair[0], reverse=True)
    timeline = [item for _ts, item in timeline_raw[:capped_limit]]

    return {
        "db_stats": db_stats,
        "buckets": buckets,
        "by_factory": by_factory,
        "timeline": timeline,
    }


def compact_database() -> dict[str, Any]:
    """Checkpoint SQLite WAL and VACUUM safely in autocommit mode."""
    before = _db_file_stats()
    wal_cp = checkpoint_db("TRUNCATE")
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        conn.exec_driver_sql("VACUUM;")
    after = _db_file_stats()
    return {
        "status": "ok",
        "before_bytes": before["total_bytes"],
        "after_bytes": after["total_bytes"],
        "reclaimed_bytes": max(0, before["total_bytes"] - after["total_bytes"]),
        "wal_checkpoint": list(wal_cp) if wal_cp else None,
    }


def clean_history(
    db: Session,
    *,
    scope: str = "all",
    wing: Optional[str] = None,
    factory_id: Optional[str] = None,
    categories: list[str],
    older_than_days: Optional[int] = None,
    dry_run: bool = False,
    compact_db: bool = False,
) -> dict[str, Any]:
    """Preview or selectively clean user history categories without touching AppSetting or built-ins."""
    target_ids = resolve_target_factory_ids(scope, wing, factory_id)

    unknown = [c for c in categories if c not in CLEANABLE_CATEGORIES]
    if unknown:
        raise ValueError(f"Unknown cleanup categories: {', '.join(unknown)}.")

    unique_cats = list(dict.fromkeys(categories))
    cutoff = (
        datetime.now(timezone.utc) - timedelta(days=int(older_than_days))
        if older_than_days is not None and older_than_days > 0
        else None
    )

    counts: dict[str, int] = {}

    def _has_factory(fid: str) -> bool:
        return target_ids is None or fid in target_ids

    for cat in unique_cats:
        if cat == "athena_messages":
            stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(TutorMessage),
                factory_col=TutorMessage.factory_id,
                target_ids=target_ids,
                time_col=TutorMessage.created_at,
                cutoff=cutoff,
            )
            cnt = int(db.scalar(stmt) or 0)
            counts[cat] = cnt
            if not dry_run and cnt:
                d_stmt = _apply_scope_and_cutoff(
                    delete(TutorMessage),
                    factory_col=TutorMessage.factory_id,
                    target_ids=target_ids,
                    time_col=TutorMessage.created_at,
                    cutoff=cutoff,
                )
                db.execute(d_stmt)

        elif cat == "srs_progress":
            r_stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(SrsReview),
                factory_col=SrsReview.factory_id,
                target_ids=target_ids,
                time_col=SrsReview.reviewed_at,
                cutoff=cutoff,
            )
            rev_cnt = int(db.scalar(r_stmt) or 0)
            card_cnt = 0
            if cutoff is None:
                c_stmt = _apply_scope_and_cutoff(
                    select(func.count())
                    .select_from(SrsCard)
                    .where(or_(SrsCard.repetitions > 0, SrsCard.lapses > 0, SrsCard.state != "new")),
                    factory_col=SrsCard.factory_id,
                    target_ids=target_ids,
                )
                card_cnt = int(db.scalar(c_stmt) or 0)
            counts[cat] = rev_cnt + card_cnt
            if not dry_run:
                if rev_cnt:
                    d_rev = _apply_scope_and_cutoff(
                        delete(SrsReview),
                        factory_col=SrsReview.factory_id,
                        target_ids=target_ids,
                        time_col=SrsReview.reviewed_at,
                        cutoff=cutoff,
                    )
                    db.execute(d_rev)
                if cutoff is None and card_cnt:
                    u_cards = _apply_scope_and_cutoff(
                        update(SrsCard).values(
                            ease_factor=2.5,
                            interval_days=0,
                            repetitions=0,
                            lapses=0,
                            state="new",
                            last_reviewed_at=None,
                            due_at=utcnow(),
                        ),
                        factory_col=SrsCard.factory_id,
                        target_ids=target_ids,
                    )
                    db.execute(u_cards)

        elif cat == "lab_progress":
            stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(LabProgress),
                factory_col=LabProgress.factory_id,
                target_ids=target_ids,
                time_col=LabProgress.completed_at,
                cutoff=cutoff,
            )
            cnt = int(db.scalar(stmt) or 0)
            counts[cat] = cnt
            if not dry_run and cnt:
                d_stmt = _apply_scope_and_cutoff(
                    delete(LabProgress),
                    factory_col=LabProgress.factory_id,
                    target_ids=target_ids,
                    time_col=LabProgress.completed_at,
                    cutoff=cutoff,
                )
                db.execute(d_stmt)

        elif cat == "drill_attempts":
            stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(DrillAttempt),
                factory_col=DrillAttempt.factory_id,
                target_ids=target_ids,
                time_col=DrillAttempt.created_at,
                cutoff=cutoff,
            )
            cnt = int(db.scalar(stmt) or 0)
            counts[cat] = cnt
            if not dry_run and cnt:
                d_stmt = _apply_scope_and_cutoff(
                    delete(DrillAttempt),
                    factory_col=DrillAttempt.factory_id,
                    target_ids=target_ids,
                    time_col=DrillAttempt.created_at,
                    cutoff=cutoff,
                )
                db.execute(d_stmt)

        elif cat == "exam_attempts":
            total_ex = 0
            for fid, _label, model in _EXAM_SPECS:
                if not _has_factory(fid):
                    continue
                stmt = _apply_scope_and_cutoff(
                    select(func.count()).select_from(model),
                    time_col=model.created_at,
                    cutoff=cutoff,
                )
                cnt = int(db.scalar(stmt) or 0)
                total_ex += cnt
                if not dry_run and cnt:
                    d_stmt = _apply_scope_and_cutoff(
                        delete(model),
                        time_col=model.created_at,
                        cutoff=cutoff,
                    )
                    db.execute(d_stmt)
            counts[cat] = total_ex

        elif cat == "saved_discussions":
            stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(SavedTutorDiscussion),
                factory_col=SavedTutorDiscussion.factory_id,
                target_ids=target_ids,
                time_col=SavedTutorDiscussion.updated_at,
                cutoff=cutoff,
            )
            cnt = int(db.scalar(stmt) or 0)
            counts[cat] = cnt
            if not dry_run and cnt:
                d_stmt = _apply_scope_and_cutoff(
                    delete(SavedTutorDiscussion),
                    factory_col=SavedTutorDiscussion.factory_id,
                    target_ids=target_ids,
                    time_col=SavedTutorDiscussion.updated_at,
                    cutoff=cutoff,
                )
                db.execute(d_stmt)

        elif cat == "codex_notes":
            stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(CodexNote),
                factory_col=CodexNote.factory_id,
                target_ids=target_ids,
                time_col=CodexNote.created_at,
                cutoff=cutoff,
            )
            cnt = int(db.scalar(stmt) or 0)
            counts[cat] = cnt
            if not dry_run and cnt:
                d_stmt = _apply_scope_and_cutoff(
                    delete(CodexNote),
                    factory_col=CodexNote.factory_id,
                    target_ids=target_ids,
                    time_col=CodexNote.created_at,
                    cutoff=cutoff,
                )
                db.execute(d_stmt)

        elif cat == "custom_deep_dives":
            if not _has_factory("deepdive"):
                counts[cat] = 0
                continue
            stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(DeepDiveDossier).where(DeepDiveDossier.is_builtin.is_(False)),
                time_col=DeepDiveDossier.created_at,
                cutoff=cutoff,
            )
            cnt = int(db.scalar(stmt) or 0)
            counts[cat] = cnt
            if not dry_run and cnt:
                d_stmt = _apply_scope_and_cutoff(
                    delete(DeepDiveDossier).where(DeepDiveDossier.is_builtin.is_(False)),
                    time_col=DeepDiveDossier.created_at,
                    cutoff=cutoff,
                )
                db.execute(d_stmt)

        elif cat == "forge_items":
            total_forge = 0
            specs = [
                ("decision", DecisionCase, DecisionCase.is_builtin.is_(False)),
                ("decision", ThinkingPipelineDossier, ThinkingPipelineDossier.is_builtin.is_(False)),
                ("distiller", DistillerBrief, None),
                ("feynman", FeynmanSession, FeynmanSession.is_builtin.is_(False)),
                ("mathlab", MathLabWorksheet, None),
            ]
            for fid, model, extra in specs:
                if not _has_factory(fid):
                    continue
                stmt = select(func.count()).select_from(model)
                if extra is not None:
                    stmt = stmt.where(extra)
                stmt = _apply_scope_and_cutoff(stmt, time_col=model.created_at, cutoff=cutoff)
                cnt = int(db.scalar(stmt) or 0)
                total_forge += cnt
                if not dry_run and cnt:
                    d_stmt = delete(model)
                    if extra is not None:
                        d_stmt = d_stmt.where(extra)
                    d_stmt = _apply_scope_and_cutoff(d_stmt, time_col=model.created_at, cutoff=cutoff)
                    db.execute(d_stmt)
            counts[cat] = total_forge

        elif cat == "press_items":
            total_press = 0
            if _has_factory("inkwell"):
                for model, extra in (
                    (InkwellSubmission, None),
                    (InkwellAssignment, None),
                    (InkwellRubric, InkwellRubric.is_builtin.is_(False)),
                ):
                    stmt = select(func.count()).select_from(model)
                    if extra is not None:
                        stmt = stmt.where(extra)
                    stmt = _apply_scope_and_cutoff(stmt, time_col=model.created_at, cutoff=cutoff)
                    cnt = int(db.scalar(stmt) or 0)
                    total_press += cnt
                    if not dry_run and cnt:
                        d_stmt = delete(model)
                        if extra is not None:
                            d_stmt = d_stmt.where(extra)
                        d_stmt = _apply_scope_and_cutoff(d_stmt, time_col=model.created_at, cutoff=cutoff)
                        db.execute(d_stmt)
            if _has_factory("scoop"):
                stmt = _apply_scope_and_cutoff(
                    select(func.count()).select_from(ScoopIssue).where(ScoopIssue.is_builtin.is_(False)),
                    time_col=ScoopIssue.created_at,
                    cutoff=cutoff,
                )
                cnt = int(db.scalar(stmt) or 0)
                total_press += cnt
                if not dry_run and cnt:
                    # Delete via ORM so cascade removes child sections/stories/media assets cleanly
                    rows = db.scalars(
                        _apply_scope_and_cutoff(
                            select(ScoopIssue).where(ScoopIssue.is_builtin.is_(False)),
                            time_col=ScoopIssue.created_at,
                            cutoff=cutoff,
                        )
                    ).all()
                    for row in rows:
                        db.delete(row)
            counts[cat] = total_press

        elif cat == "videos":
            stmt = _apply_scope_and_cutoff(
                select(func.count()).select_from(StudioVideo),
                factory_col=StudioVideo.factory_id,
                target_ids=target_ids,
                time_col=StudioVideo.created_at,
                cutoff=cutoff,
            )
            cnt = int(db.scalar(stmt) or 0)
            counts[cat] = cnt
            if not dry_run and cnt:
                d_stmt = _apply_scope_and_cutoff(
                    delete(StudioVideo),
                    factory_col=StudioVideo.factory_id,
                    target_ids=target_ids,
                    time_col=StudioVideo.created_at,
                    cutoff=cutoff,
                )
                db.execute(d_stmt)

    protected_untouched = {
        "saved_discussions": 0 if "saved_discussions" in unique_cats else _scalar_count(db, SavedTutorDiscussion),
        "codex_notes": 0 if "codex_notes" in unique_cats else _scalar_count(db, CodexNote),
        "custom_deep_dives": (
            0
            if "custom_deep_dives" in unique_cats
            else _scalar_count(db, DeepDiveDossier, DeepDiveDossier.is_builtin.is_(False))
        ),
        "videos": 0 if "videos" in unique_cats else _scalar_count(db, StudioVideo),
    }

    if dry_run:
        return {
            "dry_run": True,
            "scope": scope,
            "wing": wing,
            "factory_id": factory_id,
            "older_than_days": older_than_days,
            "counts": counts,
            "total": sum(counts.values()),
            "protected_untouched": protected_untouched,
            "compact": None,
        }

    db.commit()
    compact_result = compact_database() if compact_db else None
    return {
        "dry_run": False,
        "scope": scope,
        "wing": wing,
        "factory_id": factory_id,
        "older_than_days": older_than_days,
        "counts": counts,
        "total": sum(counts.values()),
        "protected_untouched": protected_untouched,
        "compact": compact_result,
    }
