"""SQLite database setup for CogWorks."""

from __future__ import annotations

import os
from pathlib import Path
import threading
from typing import Generator

from sqlalchemy import create_engine, event
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import NullPool

BACKEND_DIR = Path(__file__).resolve().parent.parent


def _resolve_db_path() -> Path:
    custom = os.environ.get("COGWORKS_DB_PATH", "").strip()
    if custom:
        return Path(custom)
    return BACKEND_DIR / "cogworks.db"


DB_PATH = _resolve_db_path()
DB_PATH.parent.mkdir(parents=True, exist_ok=True)
SQLALCHEMY_DATABASE_URL = f"sqlite:///{DB_PATH}"

_INIT_DB_LOCK = threading.Lock()
_DB_GEN_LOCK = threading.Lock()
_DB_WRITE_GENERATION = 0


def get_db_write_generation() -> int:
    """Return the monotonic write generation incremented on every committed Session."""
    with _DB_GEN_LOCK:
        return _DB_WRITE_GENERATION


def bump_db_write_generation() -> int:
    """Increment the DB write generation so short-TTL summary caches invalidate immediately."""
    global _DB_WRITE_GENERATION
    with _DB_GEN_LOCK:
        _DB_WRITE_GENERATION += 1
        return _DB_WRITE_GENERATION


_engine_kwargs: dict[str, object] = {"connect_args": {"check_same_thread": False}}
if ":memory:" not in SQLALCHEMY_DATABASE_URL:
    _engine_kwargs["poolclass"] = NullPool

engine = create_engine(SQLALCHEMY_DATABASE_URL, **_engine_kwargs)


@event.listens_for(Session, "after_commit")
def _on_session_after_commit(_session: Session) -> None:
    bump_db_write_generation()


@event.listens_for(engine, "connect")
def _set_sqlite_pragmas(dbapi_conn, _connection_record) -> None:
    cursor = dbapi_conn.cursor()
    cursor.execute("PRAGMA journal_mode=WAL;")
    cursor.execute("PRAGMA synchronous=NORMAL;")
    cursor.execute("PRAGMA busy_timeout=15000;")
    cursor.execute("PRAGMA foreign_keys=ON;")
    cursor.close()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Base ORM class for CogWorks tables."""


def get_db() -> Generator[Session, None, None]:
    """Yield a SQLAlchemy database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def checkpoint_db(mode: str = "TRUNCATE") -> tuple[int, int, int] | None:
    """Checkpoint the SQLite WAL back into the main database file."""
    normalized = mode.strip().upper()
    if normalized not in {"PASSIVE", "FULL", "RESTART", "TRUNCATE"}:
        raise ValueError(f"Unsupported SQLite WAL checkpoint mode: {mode!r}")
    try:
        with engine.connect() as conn:
            row = conn.exec_driver_sql(f"PRAGMA wal_checkpoint({normalized});").fetchone()
            if row and len(row) >= 3:
                return (int(row[0]), int(row[1]), int(row[2]))
    except SQLAlchemyError:
        return None
    return None


def init_db() -> None:
    """Create all registered ORM tables if they do not exist and run lightweight column migrations."""
    import app.core.models  # noqa: F401
    import app.factories.cissp.models  # noqa: F401
    import app.factories.mcat.models  # noqa: F401
    import app.factories.lsat.models  # noqa: F401
    import app.factories.chemqual.models  # noqa: F401
    import app.factories.decision.models  # noqa: F401
    import app.factories.deepdive.models  # noqa: F401
    import app.factories.distiller.models  # noqa: F401
    import app.factories.feynman.models  # noqa: F401
    import app.factories.inkwell.models  # noqa: F401
    import app.factories.mathlab.models  # noqa: F401
    import app.factories.scoop.models  # noqa: F401

    with _INIT_DB_LOCK:
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        Base.metadata.create_all(bind=engine)

        with engine.begin() as conn:
            cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(inkwell_submissions)").fetchall()}
            if cols and "canvas_student_id" not in cols:
                conn.exec_driver_sql("ALTER TABLE inkwell_submissions ADD COLUMN canvas_student_id TEXT NOT NULL DEFAULT ''")
            if cols and "parent_submission_id" not in cols:
                conn.exec_driver_sql("ALTER TABLE inkwell_submissions ADD COLUMN parent_submission_id INTEGER")

            dd_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(deepdive_dossiers)").fetchall()}
            if dd_cols and "visualizer_kind" not in dd_cols:
                conn.exec_driver_sql("ALTER TABLE deepdive_dossiers ADD COLUMN visualizer_kind TEXT NOT NULL DEFAULT ''")
            if dd_cols:
                conn.exec_driver_sql(
                    "UPDATE deepdive_dossiers SET visualizer_kind = 'riemann' "
                    "WHERE (has_riemann_lab = 1 OR slug = 'riemann-hypothesis') AND visualizer_kind = ''"
                )

            scoop_issue_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(scoop_issues)").fetchall()}
            if scoop_issue_cols:
                if "font_scale" not in scoop_issue_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_issues ADD COLUMN font_scale TEXT NOT NULL DEFAULT 'standard'")
                if "sidebar_widgets_json" not in scoop_issue_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_issues ADD COLUMN sidebar_widgets_json TEXT NOT NULL DEFAULT '[]'")
                if "logo_rel_path" not in scoop_issue_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_issues ADD COLUMN logo_rel_path TEXT NOT NULL DEFAULT ''")
                if "colophon" not in scoop_issue_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_issues ADD COLUMN colophon TEXT NOT NULL DEFAULT ''")
                if "cover_page_enabled" not in scoop_issue_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_issues ADD COLUMN cover_page_enabled INTEGER NOT NULL DEFAULT 0")
                if "cover_image_rel_path" not in scoop_issue_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_issues ADD COLUMN cover_image_rel_path TEXT NOT NULL DEFAULT ''")
                if "cover_teasers_json" not in scoop_issue_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_issues ADD COLUMN cover_teasers_json TEXT NOT NULL DEFAULT '[]'")

            scoop_story_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(scoop_stories)").fetchall()}
            if scoop_story_cols:
                if "image_layout" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN image_layout TEXT NOT NULL DEFAULT 'banner'")
                if "image_credit" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN image_credit TEXT NOT NULL DEFAULT ''")
                if "col_span" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN col_span INTEGER NOT NULL DEFAULT 1")
                if "box_height" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN box_height INTEGER NOT NULL DEFAULT 0")
                if "page_break_before" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN page_break_before INTEGER NOT NULL DEFAULT 0")
                if "image_fit" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN image_fit TEXT NOT NULL DEFAULT 'cover'")
                if "image_position" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN image_position TEXT NOT NULL DEFAULT 'center'")
                if "image_height" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN image_height INTEGER NOT NULL DEFAULT 0")
                if "section_id" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN section_id INTEGER")
                if "editorial_status" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN editorial_status TEXT NOT NULL DEFAULT 'draft'")
                if "target_pages" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN target_pages INTEGER NOT NULL DEFAULT 0")
                if "text_columns" not in scoop_story_cols:
                    conn.exec_driver_sql("ALTER TABLE scoop_stories ADD COLUMN text_columns INTEGER NOT NULL DEFAULT 0")

            distiller_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(distiller_briefs)").fetchall()}
            if distiller_cols:
                if "lens" not in distiller_cols:
                    conn.exec_driver_sql("ALTER TABLE distiller_briefs ADD COLUMN lens TEXT NOT NULL DEFAULT 'study_guide'")
                if "sent_to_codex_chapter" not in distiller_cols:
                    conn.exec_driver_sql("ALTER TABLE distiller_briefs ADD COLUMN sent_to_codex_chapter TEXT NOT NULL DEFAULT ''")
                if "sent_to_scoop_issue_id" not in distiller_cols:
                    conn.exec_driver_sql("ALTER TABLE distiller_briefs ADD COLUMN sent_to_scoop_issue_id INTEGER NOT NULL DEFAULT 0")

            decision_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(decision_cases)").fetchall()}
            if decision_cols:
                if "decision_status" not in decision_cols:
                    conn.exec_driver_sql("ALTER TABLE decision_cases ADD COLUMN decision_status TEXT NOT NULL DEFAULT 'open'")
                if "journal_json" not in decision_cols:
                    conn.exec_driver_sql("ALTER TABLE decision_cases ADD COLUMN journal_json TEXT NOT NULL DEFAULT '{}'")
                if "ev_model_json" not in decision_cols:
                    conn.exec_driver_sql("ALTER TABLE decision_cases ADD COLUMN ev_model_json TEXT NOT NULL DEFAULT '{}'")

            feynman_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(feynman_sessions)").fetchall()}
            if feynman_cols:
                if "minted_srs_count" not in feynman_cols:
                    conn.exec_driver_sql("ALTER TABLE feynman_sessions ADD COLUMN minted_srs_count INTEGER NOT NULL DEFAULT 0")
                if "sent_to_codex_chapter" not in feynman_cols:
                    conn.exec_driver_sql("ALTER TABLE feynman_sessions ADD COLUMN sent_to_codex_chapter TEXT NOT NULL DEFAULT ''")
                if "sent_to_inkwell_id" not in feynman_cols:
                    conn.exec_driver_sql("ALTER TABLE feynman_sessions ADD COLUMN sent_to_inkwell_id INTEGER NOT NULL DEFAULT 0")

            mathlab_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(mathlab_worksheets)").fetchall()}
            if mathlab_cols:
                if "extra_formulas_json" not in mathlab_cols:
                    conn.exec_driver_sql("ALTER TABLE mathlab_worksheets ADD COLUMN extra_formulas_json TEXT NOT NULL DEFAULT '[]'")
                if "params_json" not in mathlab_cols:
                    conn.exec_driver_sql("ALTER TABLE mathlab_worksheets ADD COLUMN params_json TEXT NOT NULL DEFAULT '{}'")

            srs_cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(srs_cards)").fetchall()}
            if srs_cols:
                if "fsrs_stability" not in srs_cols:
                    conn.exec_driver_sql("ALTER TABLE srs_cards ADD COLUMN fsrs_stability REAL NOT NULL DEFAULT 0.0")
                if "fsrs_difficulty" not in srs_cols:
                    conn.exec_driver_sql("ALTER TABLE srs_cards ADD COLUMN fsrs_difficulty REAL NOT NULL DEFAULT 0.0")
