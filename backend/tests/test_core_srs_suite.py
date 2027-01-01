"""Core tests for CogWorks SM-2 SRS, multi-factory suite API, snapshot import/export, and portable seeding."""

from __future__ import annotations

import os
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_core.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.core.portable_export import inject_live_seed_into_html  # noqa: E402
from app.core.srs import compute_sm2_next  # noqa: E402
from app.main import app  # noqa: E402


def test_sm2_intervals():
    now = datetime(2026, 12, 11, 12, 0, tzinfo=timezone.utc)
    good1 = compute_sm2_next(2.5, 0, 0, 0, rating=3, now=now)
    assert good1["interval_days"] == 1
    assert good1["repetitions"] == 1

    good2 = compute_sm2_next(good1["ease_factor"], good1["interval_days"], good1["repetitions"], 0, rating=3, now=now)
    assert good2["interval_days"] == 6
    assert good2["repetitions"] == 2

    easy = compute_sm2_next(2.5, 0, 0, 0, rating=4, now=now)
    assert easy["interval_days"] == 4

    again = compute_sm2_next(2.5, 6, 2, 0, rating=1, now=now)
    assert again["interval_days"] == 0
    assert again["lapses"] == 1
    assert again["state"] == "learning"


def test_suite_all_active_lore_forge_and_missions_factories():
    with TestClient(app) as client:
        info = client.get("/api/suite/info")
        assert info.status_code == 200
        data = info.json()
        assert data["suite"]["id"] == "cogworks"
        by_id = {f["id"]: f for f in data["factories"]}
        for fid in ("orgo", "genchem", "pchem", "inorg", "analyt", "biochem", "cellbio", "molbio", "physiology", "physics", "em", "relativity", "quantum", "cyber", "ml", "llm", "agents", "linalg", "probstats", "networking", "algebra", "calculus", "diffeq", "infotheory", "comporg", "earthlife", "lawhist", "lingart", "systems", "algorithms", "economics", "finlit", "systhink", "socpub", "neuro", "cogpsych", "logic", "music", "astro", "geopolitics", "religion", "philosophy", "gamedesign", "gameeng", "culinary", "rhetoric", "quantfin", "matfluid", "distsys"):
            assert by_id[fid]["status"] == "active"
            assert by_id[fid]["wing"] == "lore"
        for fid in ("distiller", "decision", "mathlab", "feynman"):
            assert by_id[fid]["status"] == "active"
            assert by_id[fid]["wing"] == "forge"
        for fid in ("inkwell", "scoop"):
            assert by_id[fid]["status"] == "active"
            assert by_id[fid]["wing"] == "press"
        assert "assignments" in by_id["inkwell"]["metrics"]
        assert "ai_flagged" in by_id["inkwell"]["metrics"]
        assert "briefs" in by_id["distiller"]["metrics"]
        assert "cases" in by_id["decision"]["metrics"]
        assert by_id["mathlab"]["metrics"]["presets"] == 12
        for fid in ("cissp", "deepdive", "mcat", "lsat", "chemqual"):
            assert by_id[fid]["status"] == "active"
            assert by_id[fid]["wing"] == "missions"
        assert by_id["cissp"]["metrics"]["domains"] == 8
        assert by_id["cissp"]["metrics"]["total_cards"] == 32
        assert by_id["deepdive"]["metrics"]["dossiers"] >= 1
        assert by_id["mcat"]["metrics"]["sections"] == 4
        assert by_id["mcat"]["metrics"]["total_cards"] == 32

        due = client.get("/api/study/due")
        assert due.status_code == 200
        due_data = due.json()
        initial_total = due_data["total_cards"]
        assert initial_total >= 730
        assert due_data["due_total"] == initial_total

        # Review a card and confirm due count drops by 1
        review_resp = client.post("/api/srs/cards/orgo-srs-01/review", json={"rating": 3})
        assert review_resp.status_code == 200
        assert review_resp.json()["summary"]["due_now"] == 29
        assert client.get("/api/study/due").json()["due_total"] == initial_total - 1

        # Toggle lab step progress
        lab_resp = client.post(
            "/api/labs/progress",
            json={"factory_id": "orgo", "lab_id": "lab-1-ario", "step_id": "orgo-lab1-s1", "completed": True},
        )
        assert lab_resp.status_code == 200
        assert lab_resp.json()["completed_steps"]["orgo-lab1-s1"] is True

        # Export & reset & restore snapshot
        snap = client.get("/api/suite/snapshot").json()
        reset_resp = client.post("/api/suite/progress/reset")
        assert reset_resp.status_code == 200
        assert client.get("/api/study/due").json()["due_total"] == initial_total

        restore_resp = client.post("/api/suite/snapshot", json={"factories": snap["factories"]})
        assert restore_resp.status_code == 200
        assert client.get("/api/study/due").json()["due_total"] == initial_total - 1


def test_ai_rubric_fallback_and_portable_seed_injection():
    with TestClient(app) as client:
        grade_resp = client.post(
            "/api/ai/grade-answer",
            json={
                "factory_id": "orgo",
                "topic": "Acid-Base",
                "prompt": "Why is acetic acid stronger than ethanol?",
                "rubric_criteria": [
                    "Resonance delocalization across two oxygens",
                    "Conjugate base stability",
                ],
                "model_answer": "Acetate stabilizes charge via resonance over two oxygens.",
                "user_answer": "Acetate stabilizes the conjugate base through resonance across two oxygens.",
            },
        )
        assert grade_resp.status_code == 200
        body = grade_resp.json()
        assert body["score"] >= 80
        assert len(body["criteria_scores"]) == 2

        explain_resp = client.post(
            "/api/ai/explain",
            json={
                "factory_id": "gamedesign",
                "term": "coyote time",
                "context_text": "Coyote Time grants a tiny grace timer after stepping off a ledge.",
            },
        )
        assert explain_resp.status_code == 200
        ex_body = explain_resp.json()
        assert ex_body["term"] == "coyote time"
        assert len(ex_body["explanation"]) > 10
        assert "model_used" in ex_body


def test_codex_notes_deep_dive_distill_and_delete():
    with TestClient(app) as client:
        gen_resp = client.post(
            "/api/codex/notes/generate",
            json={
                "factory_id": "gamedesign",
                "chapter_id": "gd-ch1-feel",
                "chapter_title": "Platformer Feel, Coyote Time & Jump Buffers",
                "chapter_context": "Coyote time and jump buffers make platforming responsive.",
                "lens": "worked_example",
            },
        )
        assert gen_resp.status_code == 200
        gen_note = gen_resp.json()
        assert gen_note["factory_id"] == "gamedesign"
        assert gen_note["chapter_id"] == "gd-ch1-feel"
        assert gen_note["source_type"] == "deep_dive"

        raw_resp = client.post(
            "/api/codex/notes/distill",
            json={
                "factory_id": "gamedesign",
                "chapter_id": "gd-ch1-feel",
                "chapter_title": "Platformer Feel, Coyote Time & Jump Buffers",
                "source_text": "Keep FallGravityScale near 1.8x so jumps land sharply.",
                "custom_heading": "Custom Platformer Note",
                "save_raw": True,
            },
        )
        assert raw_resp.status_code == 200
        raw_note = raw_resp.json()
        assert raw_note["source_type"] == "manual"
        assert raw_note["heading"] == "Custom Platformer Note"

        dist_resp = client.post(
            "/api/codex/notes/distill",
            json={
                "factory_id": "gamedesign",
                "chapter_id": "gd-ch1-feel",
                "chapter_title": "Platformer Feel, Coyote Time & Jump Buffers",
                "source_text": "Apex hang gravity reduction lowers GravityScale near Velocity.Z == 0. Fall gravity boosts descending acceleration.",
            },
        )
        assert dist_resp.status_code == 200
        dist_note = dist_resp.json()
        assert dist_note["source_type"] == "material"

        listed = client.get("/api/codex/notes?factory_id=gamedesign&chapter_id=gd-ch1-feel")
        assert listed.status_code == 200
        ids = [n["id"] for n in listed.json()["notes"]]
        assert gen_note["id"] in ids and raw_note["id"] in ids and dist_note["id"] in ids

        for nid in (gen_note["id"], raw_note["id"], dist_note["id"]):
            del_r = client.delete(f"/api/codex/notes/{nid}")
            assert del_r.status_code == 200
            assert del_r.json()["ok"] is True

        assert client.delete("/api/codex/notes/999999").status_code == 404

    html_in = "<html><head><title>CogWorks</title></head><body></body></html>"
    seeded = inject_live_seed_into_html(html_in, {"export_id": "test-123", "srs_cards": [{"id": "c1"}]})
    assert "window.__COGWORKS_LIVE_SEED__=" in seeded
    assert '"test-123"' in seeded


def test_server_control_status_logs_and_validation(monkeypatch, tmp_path):
    from app.core import server_control

    spawned: list[tuple[str, int]] = []
    monkeypatch.setattr(server_control, "RUN_DIR", tmp_path / ".run")
    monkeypatch.setattr(server_control, "_spawn_manage_action", lambda action, port: spawned.append((action, port)))

    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        h_body = health.json()
        assert h_body["status"] == "ok"
        assert h_body["boot_id"]
        assert isinstance(h_body["pid"], int)

        st = client.get("/api/server/status")
        assert st.status_code == 200
        s_body = st.json()
        assert s_body["boot_id"] == h_body["boot_id"]
        assert s_body["manage_script_available"] is True

        logs = client.get("/api/server/logs?lines=25")
        assert logs.status_code == 200
        assert "stdout" in logs.json() and "stderr" in logs.json()

        bad = client.post("/api/server/action", json={"action": "explode"})
        assert bad.status_code == 400

        for act in ("restart", "rebuild", "stop"):
            ok = client.post("/api/server/action", json={"action": act})
            assert ok.status_code == 200
            assert ok.json()["action"] == act
            assert ok.json()["previous_boot_id"] == h_body["boot_id"]

    assert [a for a, _ in spawned] == ["restart", "rebuild", "stop"]


def test_database_wal_checkpoint():
    with TestClient(app):
        res = database.checkpoint_db("PASSIVE")
        assert res is None or (isinstance(res, tuple) and len(res) == 3 and all(isinstance(x, int) for x in res))
    try:
        database.checkpoint_db("INVALID_MODE")
        assert False, "Expected ValueError for invalid checkpoint mode"
    except ValueError:
        pass


def test_concept_bridge_endpoint_and_validation(monkeypatch):
    from app.core import ai_engine

    monkeypatch.setattr(
        ai_engine,
        "generate_text",
        lambda *_args, **_kwargs: (
            '{"headline":"Standing Waves Across Scales","shared_pattern":"Both systems quantize discrete modes under boundary conditions.","shared_formula":"f_n = n * v / (2 * L)","in_a":"Strings lock into harmonic overtones.","in_b":"Electrons form stationary orbitals.","mini_challenge":"Why cannot an electron live at fractional wavelength n=1.5?"}',
            "mock-ai",
        ),
    )

    with TestClient(app) as client:
        ok = client.post(
            "/api/ai/concept-bridge",
            json={"factory_a": "music", "factory_b": "quantum", "graph_path": ["music", "physics", "quantum"]},
        )
        assert ok.status_code == 200
        body = ok.json()
        for key in ("headline", "shared_pattern", "shared_formula", "in_a", "in_b", "mini_challenge", "model_used"):
            assert key in body and body[key]
        assert body["model_used"] == "mock-ai"

        same = client.post("/api/ai/concept-bridge", json={"factory_a": "music", "factory_b": "music"})
        assert same.status_code == 400

        unknown = client.post("/api/ai/concept-bridge", json={"factory_a": "music", "factory_b": "not_a_factory"})
        assert unknown.status_code == 404


def test_saved_tutor_discussions_crud_and_restore():
    with TestClient(app) as client:
        # Empty save without active messages returns 400
        client.delete("/api/ai/tutor/history?factory_id=religion&context_key=general")
        empty_resp = client.post(
            "/api/ai/tutor/saved",
            json={"factory_id": "religion", "context_key": "general", "title": "Empty"},
        )
        assert empty_resp.status_code == 400

        # Save explicit messages for religion (explicit title) and orgo (auto-derived title)
        rel_save = client.post(
            "/api/ai/tutor/saved",
            json={
                "factory_id": "religion",
                "context_key": "general",
                "title": "Euthyphro & Metaethics Debate",
                "topic": "Philosophy of Religion",
                "messages": [
                    {"role": "user", "content": "How does Divine Command Theory respond to Euthyphro?"},
                    {
                        "role": "assistant",
                        "content": "Thomistic natural law grounds goodness in God's unchanging nature rather than arbitrary will.",
                        "model_used": "test-model",
                    },
                ],
            },
        )
        assert rel_save.status_code == 200
        rel_doc = rel_save.json()
        assert rel_doc["factory_id"] == "religion"
        assert rel_doc["title"] == "Euthyphro & Metaethics Debate"
        assert rel_doc["message_count"] == 2
        rel_id = rel_doc["id"]

        orgo_save = client.post(
            "/api/ai/tutor/saved",
            json={
                "factory_id": "orgo",
                "context_key": "general",
                "topic": "SN2 Stereochemistry",
                "messages": [
                    {"role": "user", "content": "Why does SN2 invert stereochemistry cleanly?"},
                    {"role": "assistant", "content": "Backside attack at 180 degrees flips the umbrella.", "model_used": "test-model"},
                ],
            },
        )
        assert orgo_save.status_code == 200
        orgo_doc = orgo_save.json()
        assert orgo_doc["title"] == "Why does SN2 invert stereochemistry cleanly?"
        orgo_id = orgo_doc["id"]

        # List scoped by factory_id vs all factories vs search query
        rel_only = client.get("/api/ai/tutor/saved?factory_id=religion").json()["discussions"]
        assert len(rel_only) == 1 and rel_only[0]["id"] == rel_id

        all_saved = client.get("/api/ai/tutor/saved").json()["discussions"]
        assert {d["id"] for d in all_saved} >= {rel_id, orgo_id}

        search_hit = client.get("/api/ai/tutor/saved?q=thomistic").json()["discussions"]
        assert len(search_hit) == 1 and search_hit[0]["id"] == rel_id

        # Update in place via discussion_id without duplicating
        updated_save = client.post(
            "/api/ai/tutor/saved",
            json={
                "factory_id": "religion",
                "context_key": "general",
                "discussion_id": rel_id,
                "title": "Euthyphro & Thomistic Natural Law",
                "topic": "Philosophy of Religion",
                "messages": [
                    {"role": "user", "content": "How does Divine Command Theory respond to Euthyphro?"},
                    {"role": "assistant", "content": "Thomistic natural law grounds goodness in God's nature.", "model_used": "test-model"},
                    {"role": "user", "content": "Does that constrain divine omnipotence?"},
                    {"role": "assistant", "content": "Not as an external limit—goodness is identical to divine rationality.", "model_used": "test-model"},
                ],
            },
        )
        assert updated_save.status_code == 200
        assert updated_save.json()["id"] == rel_id
        assert updated_save.json()["message_count"] == 4
        assert len(client.get("/api/ai/tutor/saved?factory_id=religion").json()["discussions"]) == 1

        # Rename
        renamed = client.patch(
            f"/api/ai/tutor/saved/{rel_id}",
            json={"title": "Euthyphro Fork & Natural Law"},
        )
        assert renamed.status_code == 200
        assert renamed.json()["title"] == "Euthyphro Fork & Natural Law"

        # Clear active history and restore from saved discussion
        client.delete("/api/ai/tutor/history?factory_id=religion&context_key=general")
        assert client.get("/api/ai/tutor/history?factory_id=religion&context_key=general").json()["messages"] == []

        restored = client.post(
            f"/api/ai/tutor/saved/{rel_id}/restore",
            json={"factory_id": "religion", "context_key": "general"},
        )
        assert restored.status_code == 200
        assert len(restored.json()["messages"]) == 4

        active_hist = client.get("/api/ai/tutor/history?factory_id=religion&context_key=general").json()["messages"]
        assert len(active_hist) == 4
        assert active_hist[2]["content"] == "Does that constrain divine omnipotence?"

        # Delete & 404 checks
        del_resp = client.delete(f"/api/ai/tutor/saved/{rel_id}")
        assert del_resp.status_code == 200
        assert client.delete(f"/api/ai/tutor/saved/{rel_id}").status_code == 404
        assert client.get("/api/ai/tutor/saved?factory_id=religion").json()["discussions"] == []
        client.delete(f"/api/ai/tutor/saved/{orgo_id}")


def test_ensure_default_settings_respects_ollama_url_env(monkeypatch):
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker

    from app.core.ai_engine import ensure_default_settings
    from app.core.models import AppSetting

    monkeypatch.setenv("OLLAMA_URL", "http://127.0.0.1:3000/proxy/cogworks/")
    mem_engine = create_engine("sqlite:///:memory:")
    AppSetting.__table__.create(bind=mem_engine)
    Session = sessionmaker(bind=mem_engine)
    with Session() as db:
        ensure_default_settings(db)
        row = db.get(AppSetting, "ollama_url")
        assert row is not None
        assert row.value == "http://127.0.0.1:3000/proxy/cogworks"
    mem_engine.dispose()


def test_video_engine_load_font_uses_truetype_fallback():
    from PIL import ImageFont

    from app.core.video_engine import _load_font

    for bold, mono in ((False, False), (True, False), (False, True), (True, True)):
        font = _load_font(24, bold=bold, mono=mono)
        assert isinstance(font, ImageFont.FreeTypeFont)


def test_server_control_port_env_and_systemd_mode(monkeypatch):
    from app.core import server_control

    monkeypatch.setenv("PORT", "8001")
    assert server_control.default_server_port() == 8001

    monkeypatch.setenv("PORT", "not-a-port")
    assert server_control.default_server_port() == 8050

    monkeypatch.setenv("PORT", "8001")
    monkeypatch.setenv("INVOCATION_ID", "abc123systemd")
    if server_control.os.name != "nt":
        st = server_control.get_server_status()
        assert st["port"] == 8001
        assert st["manager_mode"] == "systemd"
        assert st["supports_restart"] is True
        assert st["supports_stop"] is False
        try:
            server_control._spawn_manage_action("stop", 8001)
            assert False, "Expected RuntimeError when attempting stop under systemd"
        except RuntimeError as exc:
            assert "systemd" in str(exc)


def test_cors_allows_https_and_tailscale_origins_only():
    with TestClient(app) as client:
        for ok_origin in ("http://127.0.0.1:5150", "http://100.64.1.2:8001"):
            resp = client.options(
                "/api/health",
                headers={"Origin": ok_origin, "Access-Control-Request-Method": "GET"},
            )
            assert resp.headers.get("access-control-allow-origin") == ok_origin

        for bad_origin in (
            "https://evil.example.com",
            "https://evil.ts.net.attacker.com",
            "https://atlas.tail1234.ts.net",
        ):
            resp = client.options(
                "/api/health",
                headers={"Origin": bad_origin, "Access-Control-Request-Method": "GET"},
            )
            assert resp.headers.get("access-control-allow-origin") is None


def test_file_sqlite_uses_nullpool_and_summary_cache_invalidates_on_commit():
    from sqlalchemy.pool import NullPool
    from app import database

    if ":memory:" not in database.SQLALCHEMY_DATABASE_URL:
        assert isinstance(database.engine.pool, NullPool)

    with TestClient(app) as client:
        gen_before = database.get_db_write_generation()
        d1 = client.get("/api/study/due")
        assert d1.status_code == 200
        before_total = d1.json()["total_cards"]
        assert client.get("/api/suite/info").status_code == 200

        # Creating a card commits a Session -> after_commit bumps generation -> cache invalidates immediately
        c_resp = client.post(
            "/api/srs/cards",
            json={
                "factory_id": "gamedesign",
                "unit_id": "gd-ch1-feel",
                "topic": "Cache Check",
                "front": "Cache invalidation check prompt?",
                "back": "Immediate bump via after_commit.",
            },
        )
        assert c_resp.status_code == 200, c_resp.text
        assert database.get_db_write_generation() > gen_before

        d2 = client.get("/api/study/due")
        assert d2.status_code == 200
        assert d2.json()["total_cards"] == before_total + 1

        card_id = c_resp.json()["id"]
        from app.core.models import SrsCard

        with database.SessionLocal() as db:
            row = db.get(SrsCard, card_id)
            if row is not None:
                db.delete(row)
                db.commit()


