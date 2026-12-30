"""Integration tests for CogWorks v3.1.0: Thinking Pipeline (Decision) & Scoop Book/EPUB 3 Finishing."""

from __future__ import annotations

import io
import os
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v310_thinking_and_scoop_book.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.core.registry import SUITE_META  # noqa: E402

from app.main import app  # noqa: E402


def test_thinking_pipeline_lifecycle_and_publish():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == SUITE_META["version"]

        listed = client.get("/api/factories/decision/pipelines")
        assert listed.status_code == 200
        pipelines = listed.json()["pipelines"]
        assert len(pipelines) >= 1
        starter = pipelines[0]
        assert starter["is_builtin"] is True
        assert starter["lens1_systems"].get("stocks")
        assert starter["lens4_feynman"].get("plain_summary")

        # Built-in starter cannot be deleted
        del_builtin = client.delete(f"/api/factories/decision/pipelines/{starter['id']}")
        assert del_builtin.status_code == 400

        # Create custom multi-lens dossier (keyless heuristics)
        created_res = client.post(
            "/api/factories/decision/pipelines",
            json={
                "title": "Build Custom Metrics Daemon vs. Extend OpenTelemetry",
                "problem_statement": "We have invested years into internal agents, and everyone thinks rolling our own is faster.",
                "proposed_action": "Pilot an OpenTelemetry exporter seam on two services for 30 days.",
                "domain": "systems",
            },
        )
        assert created_res.status_code == 200
        created = created_res.json()
        pid = created["id"]
        assert created["is_builtin"] is False
        assert created["current_step"] == 1
        assert len(created["lens2_biases"]["biases"]) >= 2

        # Update lens notes & advance step
        patch_res = client.patch(
            f"/api/factories/decision/pipelines/{pid}",
            json={
                "current_step": 4,
                "status": "completed",
                "lens3_steelman": {
                    **created["lens3_steelman"],
                    "verdict": "Extend OpenTelemetry behind a reversible adapter.",
                },
            },
        )
        assert patch_res.status_code == 200
        patched = patch_res.json()
        assert patched["current_step"] == 4
        assert patched["status"] == "completed"
        assert "reversible adapter" in patched["lens3_steelman"]["verdict"]

        # Keyless synthesize fallback keeps valid fields
        synth_res = client.post(f"/api/factories/decision/pipelines/{pid}/synthesize", json={"lens": "all"})
        assert synth_res.status_code == 200
        assert synth_res.json()["lens4_feynman"]["plain_summary"]

        # Publish to Scoop & Send to Inkwell
        scoop_res = client.post(f"/api/factories/decision/pipelines/{pid}/send-scoop")
        assert scoop_res.status_code == 200
        scoop_payload = scoop_res.json()
        assert scoop_payload["ok"] is True
        assert scoop_payload["story_id"] > 0

        ink_res = client.post(f"/api/factories/decision/pipelines/{pid}/send-inkwell")
        assert ink_res.status_code == 200
        ink_payload = ink_res.json()
        assert ink_payload["ok"] is True
        assert ink_payload["submission_id"] > 0

        # Clean up created story, submission, and pipeline
        client.delete(f"/api/factories/scoop/stories/{scoop_payload['story_id']}")
        client.delete(f"/api/factories/inkwell/submissions/{ink_payload['submission_id']}")
        del_res = client.delete(f"/api/factories/decision/pipelines/{pid}")
        assert del_res.status_code == 200


def test_scoop_book_html_toc_gutters_and_epub3_export():
    with TestClient(app) as client:
        issues_res = client.get("/api/factories/scoop/issues?summary=true")
        assert issues_res.status_code == 200
        issue_id = issues_res.json()["issues"][0]["id"]

        # Book HTML mode with Auto-TOC and recto/verso gutters
        book_res = client.get(
            f"/api/factories/scoop/issues/{issue_id}/export/html?book_mode=true&include_toc=true&embed_images=false"
        )
        assert book_res.status_code == 200
        html_txt = book_res.text
        assert 'id="scoop-toc"' in html_txt
        assert "@page :left" in html_txt
        assert "@page :right" in html_txt
        assert "@page :first" in html_txt
        assert "Book Spec:" in html_txt

        # Valid EPUB 3 archive check
        epub_res = client.get(f"/api/factories/scoop/issues/{issue_id}/export/epub")
        assert epub_res.status_code == 200
        assert "application/epub+zip" in epub_res.headers.get("content-type", "")

        zf = zipfile.ZipFile(io.BytesIO(epub_res.content))
        names = zf.namelist()
        assert names[0] == "mimetype"
        info = zf.getinfo("mimetype")
        assert info.compress_type == zipfile.ZIP_STORED
        assert zf.read("mimetype") == b"application/epub+zip"
        assert "META-INF/container.xml" in names
        assert "OEBPS/content.opf" in names
        assert "OEBPS/nav.xhtml" in names
        assert "OEBPS/cover.xhtml" in names

        # Every XML / OPF / XHTML file in the archive must parse cleanly
        for member in names:
            if member.endswith((".xml", ".opf", ".xhtml")):
                raw = zf.read(member).decode("utf-8")
                ET.fromstring(raw)
