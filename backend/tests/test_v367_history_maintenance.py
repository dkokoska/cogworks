"""Tests for CogWorks v3.6.7: User history summary, dry-run/scoped cleaning & SQLite compaction."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v367_history_maintenance.db"
for suffix in ("", "-wal", "-shm"):
    p = Path(f"{_TMP_DB}{suffix}")
    if p.exists():
        p.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import select  # noqa: E402

from app.core.models import (  # noqa: E402
    AppSetting,
    CodexNote,
    DrillAttempt,
    LabProgress,
    SavedTutorDiscussion,
    SrsCard,
    SrsReview,
    TutorMessage,
)
from app.database import SessionLocal, init_db  # noqa: E402
from app.factories.deepdive.models import DeepDiveDossier  # noqa: E402
from app.main import app  # noqa: E402


def test_history_summary_dry_run_scoped_clean_and_compact():
    init_db()
    client = TestClient(app)

    # Clear any leftover rows from earlier test modules in shared pytest DB runs
    with SessionLocal() as db:
        for model in (TutorMessage, SavedTutorDiscussion, CodexNote, LabProgress, DrillAttempt, SrsReview):
            db.query(model).delete()
        db.query(SrsCard).filter(SrsCard.id == "test-srs-card-v367").delete()
        db.query(DeepDiveDossier).filter(DeepDiveDossier.slug == "user-custom-test-dossier").delete()
        db.query(AppSetting).filter(AppSetting.key == "test_setting_keep").delete()
        db.commit()

        db.add(AppSetting(key="test_setting_keep", value="preserve-me"))
        db.add(
            TutorMessage(
                factory_id="orgo",
                context_key="general",
                role="user",
                content="Why does SN2 invert stereochemistry?",
            )
        )
        db.add(
            TutorMessage(
                factory_id="quantum",
                context_key="general",
                role="user",
                content="Explain quantum tunneling briefly.",
            )
        )
        db.add(
            SavedTutorDiscussion(
                factory_id="orgo",
                context_key="general",
                title="Saved SN2 Thread",
                topic="SN2",
                summary_preview="Inversion walkthrough",
                messages_json="[]",
                message_count=1,
            )
        )
        db.add(
            CodexNote(
                factory_id="orgo",
                chapter_id="unit-1",
                source_type="deep_dive",
                lens="worked_example",
                heading="Walden Inversion Note",
                body="Backside attack inverts tetrahedral center.",
            )
        )
        db.add(LabProgress(step_id="orgo-lab-step-1", factory_id="orgo", lab_id="sn2-lab", completed=True))
        db.add(
            DrillAttempt(
                factory_id="orgo",
                drill_type="quiz",
                topic="Stereochemistry",
                prompt="Q",
                user_answer="A",
                score=1.0,
            )
        )
        card = SrsCard(
            id="test-srs-card-v367",
            factory_id="orgo",
            unit_id="unit-1",
            topic="SN2",
            front="What does SN2 do to stereochemistry?",
            back="Inverts it (Walden inversion).",
            repetitions=2,
            state="review",
            interval_days=6,
        )
        db.add(card)
        db.flush()
        db.add(
            SrsReview(
                card_id=card.id,
                factory_id=card.factory_id,
                rating=3,
                interval_before=1,
                interval_after=6,
                ease_after=2.5,
            )
        )
        db.add(
            DeepDiveDossier(
                slug="user-custom-test-dossier",
                title="User Custom Dossier",
                is_builtin=False,
            )
        )
        db.commit()

    r_sum = client.get("/api/suite/history/summary?limit=20")
    assert r_sum.status_code == 200
    summary = r_sum.json()
    assert summary["db_stats"]["total_bytes"] > 0
    assert summary["buckets"]["athena_messages"] == 2
    assert summary["buckets"]["saved_discussions"] == 1
    assert summary["buckets"]["codex_notes"] == 1
    assert summary["buckets"]["lab_progress"] == 1
    assert summary["buckets"]["drill_attempts"] == 1
    assert summary["buckets"]["srs_reviews"] == 1
    assert summary["buckets"]["custom_deep_dives"] == 1
    assert len(summary["by_factory"]) >= 2
    assert len(summary["timeline"]) >= 5
    timestamps = [item["timestamp"] for item in summary["timeline"]]
    assert timestamps == sorted(timestamps, reverse=True)

    # Dry run must leave rows untouched
    r_dry = client.post(
        "/api/suite/history/clean",
        json={"scope": "all", "categories": ["athena_messages"], "dry_run": True},
    )
    assert r_dry.status_code == 200
    dry = r_dry.json()
    assert dry["dry_run"] is True
    assert dry["counts"]["athena_messages"] == 2
    assert dry["protected_untouched"]["saved_discussions"] == 1
    assert dry["protected_untouched"]["codex_notes"] == 1

    # Scoped clean deletes only 'orgo' Athena messages; preserves 'quantum', saved chats, notes, settings & custom dossier
    r_scoped = client.post(
        "/api/suite/history/clean",
        json={"scope": "factory", "factory_id": "orgo", "categories": ["athena_messages"], "dry_run": False},
    )
    assert r_scoped.status_code == 200
    assert r_scoped.json()["counts"]["athena_messages"] == 1

    with SessionLocal() as db:
        remaining_msgs = db.scalars(select(TutorMessage)).all()
        assert len(remaining_msgs) == 1
        assert remaining_msgs[0].factory_id == "quantum"
        assert len(db.scalars(select(SavedTutorDiscussion)).all()) == 1
        assert len(db.scalars(select(CodexNote)).all()) == 1
        assert len(db.scalars(select(DeepDiveDossier).where(DeepDiveDossier.slug == "user-custom-test-dossier")).all()) == 1
        setting = db.get(AppSetting, "test_setting_keep")
        assert setting is not None and setting.value == "preserve-me"

    # Per-item delete removes only that single message; second attempt returns 404
    with SessionLocal() as db:
        kept_msg = db.scalar(select(TutorMessage))
        assert kept_msg is not None
        kept_msg_id = kept_msg.id
        note_id = db.scalar(select(CodexNote.id))
        saved_id = db.scalar(select(SavedTutorDiscussion.id))
        assert note_id is not None and saved_id is not None

    r_del_one = client.delete(f"/api/suite/history/item/athena_message/{kept_msg_id}")
    assert r_del_one.status_code == 200
    assert r_del_one.json()["status"] == "ok"
    r_del_again = client.delete(f"/api/suite/history/item/athena_message/{kept_msg_id}")
    assert r_del_again.status_code == 404

    # Cross-studio export: CodexNote -> Scoop story, SavedTutorDiscussion -> Inkwell submission
    r_exp_scoop = client.post(
        "/api/suite/history/export",
        json={"source_type": "codex_note", "source_id": note_id, "destination": "scoop"},
    )
    assert r_exp_scoop.status_code == 200
    exp_scoop = r_exp_scoop.json()
    assert exp_scoop["ok"] is True
    assert exp_scoop["destination"] == "scoop"
    assert exp_scoop["story_id"] > 0

    r_exp_ink = client.post(
        "/api/suite/history/export",
        json={"source_type": "saved_discussion", "source_id": saved_id, "destination": "inkwell"},
    )
    assert r_exp_ink.status_code == 200
    exp_ink = r_exp_ink.json()
    assert exp_ink["ok"] is True
    assert exp_ink["destination"] == "inkwell"
    assert exp_ink["submission_id"] > 0

    # Compact SQLite returns ok & non-negative byte counts
    r_compact = client.post("/api/suite/database/compact")
    assert r_compact.status_code == 200
    compact = r_compact.json()
    assert compact["status"] == "ok"
    assert compact["before_bytes"] >= 0
    assert compact["after_bytes"] >= 0
    assert compact["reclaimed_bytes"] >= 0
