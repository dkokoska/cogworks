"""Tests for Wave 1: FSRS-5, Anki .apkg/.tsv interop, SQLite FTS5 hybrid search, SSE Athena, and Mistake Replay."""

from __future__ import annotations

import json
import os
import sys
import tempfile
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v360_wave1.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.core.models import DrillAttempt, SrsCard  # noqa: E402
from app.core.srs import compute_fsrs_next  # noqa: E402
from app.main import app  # noqa: E402


def test_fsrs5_math_and_retention_sensitivity():
    r1 = compute_fsrs_next(0.0, 0.0, 0.0, 0, 0, rating=3, desired_retention=0.90)
    assert r1["fsrs_stability"] > 0
    assert 1.0 <= r1["fsrs_difficulty"] <= 10.0
    assert r1["interval_days"] >= 1
    assert r1["repetitions"] == 1

    # Higher retention target -> shorter or equal interval on the same memory state
    r_high = compute_fsrs_next(
        r1["fsrs_stability"], r1["fsrs_difficulty"], r1["interval_days"], 1, 0, rating=3, desired_retention=0.96
    )
    r_low = compute_fsrs_next(
        r1["fsrs_stability"], r1["fsrs_difficulty"], r1["interval_days"], 1, 0, rating=3, desired_retention=0.82
    )
    assert r_high["interval_days"] <= r_low["interval_days"]

    # Lapse drops interval to 0 (10m learning step) and increments lapses
    lapse = compute_fsrs_next(
        r_low["fsrs_stability"], r_low["fsrs_difficulty"], 5.0, 2, 0, rating=1, desired_retention=0.90
    )
    assert lapse["state"] == "learning"
    assert lapse["interval_days"] == 0
    assert lapse["lapses"] == 1
    assert lapse["label"] == "10m"


def test_srs_settings_and_anki_roundtrip():
    with TestClient(app) as client:
        s0 = client.get("/api/settings/srs")
        assert s0.status_code == 200
        assert s0.json()["scheduler"] == "fsrs"

        s1 = client.put("/api/settings/srs", json={"scheduler": "fsrs", "desired_retention": 0.92})
        assert s1.status_code == 200
        assert s1.json()["desired_retention"] == 0.92

        bad = client.put("/api/settings/srs", json={"scheduler": "bogus"})
        assert bad.status_code == 400

        # Export TSV & APKG
        tsv_resp = client.get("/api/srs/export/anki?factory_id=orgo&format=tsv")
        assert tsv_resp.status_code == 200
        assert "#separator:tab" in tsv_resp.text

        apkg_resp = client.get("/api/srs/export/anki?factory_id=orgo&format=apkg")
        assert apkg_resp.status_code == 200
        assert apkg_resp.content[:2] == b"PK"

        # Import TSV with one new cloze card and one duplicate
        sample_tsv = "SN2 causes {{c1::Walden inversion}}.\tConcerted backside attack\torgochem\n"
        imp1 = client.post(
            "/api/srs/import/anki",
            data={"factory_id": "orgo", "unit_id": "u1-structure"},
            files={"file": ("deck.tsv", sample_tsv.encode("utf-8"), "text/tab-separated-values")},
        )
        assert imp1.status_code == 200
        assert imp1.json()["imported"] == 1
        assert imp1.json()["cards"][0]["card_type"] == "cloze"

        # Deduplicate on repeat import
        imp2 = client.post(
            "/api/srs/import/anki",
            data={"factory_id": "orgo", "unit_id": "u1-structure"},
            files={"file": ("deck.tsv", sample_tsv.encode("utf-8"), "text/tab-separated-values")},
        )
        assert imp2.status_code == 200
        assert imp2.json()["imported"] == 0
        assert imp2.json()["skipped"] == 1

        # Round-trip APKG import into another factory
        imp_apkg = client.post(
            "/api/srs/import/anki",
            data={"factory_id": "physics", "unit_id": "imported"},
            files={"file": ("orgo.apkg", apkg_resp.content, "application/apkg")},
        )
        assert imp_apkg.status_code == 200
        assert imp_apkg.json()["imported"] >= 1


def test_fts5_search_special_chars_and_reindex():
    with TestClient(app) as client:
        reidx = client.post("/api/search/reindex")
        assert reidx.status_code == 200
        assert reidx.json()["total"] > 10

        # Ensure special punctuation does not break FTS5
        for q in ("SN2", "C++", "pK_a", '"unmatched quote'):
            resp = client.get(f"/api/search?mode=fts5&q={q}")
            assert resp.status_code == 200
            assert "results" in resp.json()

        hit = client.get("/api/search?mode=fts5&q=Organic&limit=5")
        assert hit.status_code == 200
        assert hit.json()["total"] >= 1


def test_athena_sse_streaming_and_citations(monkeypatch):
    from app.core import ai_engine

    monkeypatch.setattr(
        ai_engine,
        "stream_text",
        lambda db, system_prompt, user_prompt, history=None, temperature=0.35: (
            "mock/stream",
            iter(["Check ", "the ", "leaving group [1]."]),
        ),
    )

    with TestClient(app) as client:
        client.post("/api/search/reindex")
        with client.stream(
            "POST",
            "/api/ai/tutor/stream",
            json={
                "factory_id": "orgo",
                "context_key": "wave1-stream-test",
                "topic": "SN2",
                "context_text": "Backside attack",
                "message": "Explain Organic SN2 inversion",
                "reveal_answer": True,
                "use_library_search": True,
            },
        ) as resp:
            assert resp.status_code == 200
            assert "text/event-stream" in resp.headers.get("content-type", "")
            events = []
            for line in resp.iter_lines():
                if line.startswith("data:"):
                    events.append(json.loads(line[5:].strip()))

        types = [e["type"] for e in events]
        assert types[0] == "meta"
        assert "delta" in types
        assert types[-1] == "done"
        assert events[-1]["reply"] == "Check the leaving group [1]."
        assert events[-1]["model_used"] == "mock/stream"

        hist = client.get("/api/ai/tutor/history?factory_id=orgo&context_key=wave1-stream-test")
        assert hist.status_code == 200
        assert len(hist.json()["messages"]) == 2


def test_mistake_replay_endpoint():
    with TestClient(app) as client:
        with database.SessionLocal() as db:
            db.add(
                DrillAttempt(
                    factory_id="orgo",
                    drill_type="rubric",
                    topic="SN2 Solvents",
                    prompt="Why prefer polar aprotic?",
                    user_answer="H-bonds help",
                    score=0.4,
                )
            )
            card = db.query(SrsCard).filter(SrsCard.factory_id == "orgo").first()
            assert card is not None
            card.lapses = 2
            card.state = "learning"
            db.commit()

        resp = client.get("/api/drills/mistakes?factory_id=orgo")
        assert resp.status_code == 200
        body = resp.json()
        assert body["total"] >= 2
        assert len(body["drill_mistakes"]) >= 1
        assert len(body["lapsed_cards"]) >= 1
