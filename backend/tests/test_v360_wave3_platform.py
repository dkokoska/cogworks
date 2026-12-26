"""Tests for Wave 3: Obsidian Vault ZIP, Activity Pulse, Lab Snap, and Typst Export."""

from __future__ import annotations

import base64
import io
import os
import sys
import tempfile
import zipfile
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v360_wave3.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.core.models import CodexNote, SavedTutorDiscussion  # noqa: E402
from app.main import app  # noqa: E402

_TINY_PNG = base64.b64encode(
    bytes.fromhex(
        "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489"
        "0000000d49444154789c63606060f80f0001040100643b8c9d0000000049454e44ae426082"
    )
).decode("ascii")


def test_obsidian_vault_zip_and_activity_pulse():
    with TestClient(app) as client:
        with database.SessionLocal() as db:
            db.add(
                CodexNote(
                    factory_id="orgo",
                    chapter_id="u1-structure",
                    source_type="manual",
                    lens="note",
                    heading="ARIO Shortcut",
                    body="Check Atom, Resonance, Induction, Orbital against [[genchem]].",
                )
            )
            db.add(
                SavedTutorDiscussion(
                    factory_id="physics",
                    context_key="general",
                    title="Newton Pairs",
                    topic="Third Law",
                    summary_preview="Pairs act on different bodies.",
                    messages_json='[{"role":"user","content":"Why?"},{"role":"assistant","content":"Different objects."}]',
                    message_count=2,
                )
            )
            db.commit()

        pulse = client.get("/api/maintenance/activity-pulse")
        assert pulse.status_code == 200
        p_body = pulse.json()
        assert "orgo" in p_body["active_factory_ids"]
        assert "physics" in p_body["active_factory_ids"]
        assert p_body["by_factory"]["orgo"]["notes"] >= 1

        vault = client.get("/api/maintenance/export/vault")
        assert vault.status_code == 200
        assert "application/zip" in vault.headers.get("content-type", "")
        with zipfile.ZipFile(io.BytesIO(vault.content), mode="r") as zf:
            names = set(zf.namelist())
            assert "Index.md" in names
            assert any(n.startswith("Codex Notes/orgo/") for n in names)
            assert any(n.startswith("Saved Athena/physics/") for n in names)
            index_txt = zf.read("Index.md").decode("utf-8")
            assert "[[Codex Notes/orgo/" in index_txt


def test_lab_snap_codex_and_scoop_and_typst_export():
    with TestClient(app) as client:
        codex_snap = client.post(
            "/api/labs/snap",
            json={
                "target": "codex",
                "factory_id": "orgo",
                "chapter_id": "u1-structure",
                "title": "SN2 Snapshot",
                "caption": "Observed inversion angle.",
                "lab_url": "#/factory/orgo?tab=mechanisms",
            },
        )
        assert codex_snap.status_code == 200
        assert codex_snap.json()["ok"] is True
        assert codex_snap.json()["target"] == "codex"
        assert codex_snap.json()["note_id"] > 0

        scoop_snap = client.post(
            "/api/labs/snap",
            json={
                "target": "scoop",
                "factory_id": "mathlab",
                "title": "Cubic Curve",
                "caption": "y = x^3 - 3x",
                "image_data_url": f"data:image/png;base64,{_TINY_PNG}",
            },
        )
        assert scoop_snap.status_code == 200
        s_body = scoop_snap.json()
        assert s_body["ok"] is True
        assert s_body["target"] == "scoop"
        assert s_body["asset_url"].startswith("/api/factories/scoop/media/")

        typ_resp = client.get(f"/api/factories/scoop/issues/{s_body['issue_id']}/export/typst?format=typ")
        assert typ_resp.status_code == 200
        assert "#set page" in typ_resp.text
        assert "align(center)" in typ_resp.text
