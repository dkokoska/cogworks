"""Regression tests for Wave D CogWorks security and DB integrity hardening."""

from __future__ import annotations

import io
import zipfile

import pytest
from fastapi.testclient import TestClient

from app import database
from app.core import ai_engine, maintenance, math_solver, srs
from app.core.models import CodexNote
from app.factories.distiller import service as distiller_service
from app.factories.inkwell.models import InkwellAssignment, InkwellRubric
from app.factories.scoop.exporters import render_issue_html
from app.factories.scoop.models import ScoopIssue
from app.main import app


def test_sympy_safe_parse_blocks_rce_and_allows_math():
    for bad in (
        "sin.__class__",
        "(1).__class__.__base__",
        "__import__('os')",
        "eval('1+1')",
        "sin(x).subs(x, 1)",
        "[1,2,3]",
        "x + 'a'",
    ):
        with pytest.raises(ValueError):
            math_solver._safe_parse(bad)

    res = math_solver.analyze_formula("L(x,y) = 0.05 x^2 + 5 y^2", values={"x": 2, "y": 1})
    assert res["parsed"] is True
    assert res["evaluated"]["numeric"] == "5.2"

    eq = math_solver.analyze_formula("2x + 5 = 17")
    assert eq["parsed"] is True
    assert eq["solutions"] == ["x = 6"]


def test_csrf_and_origin_policy_blocks_cross_origin_mutations():
    client = TestClient(app)

    r_evil = client.post(
        "/api/server/action",
        json={"action": "restart"},
        headers={"Origin": "https://evil.example"},
    )
    assert r_evil.status_code == 403

    r_sfs = client.put(
        "/api/settings/ai",
        json={"provider_mode": "ollama"},
        headers={"Sec-Fetch-Site": "cross-site"},
    )
    assert r_sfs.status_code == 403

    r_ok = client.post(
        "/api/math/analyze",
        json={"formula": "2x + 1"},
        headers={"Origin": "http://127.0.0.1:5150"},
    )
    assert r_ok.status_code == 200


def test_distiller_url_extractor_blocks_redirect_to_loopback(monkeypatch):
    monkeypatch.setattr(
        distiller_service.socket,
        "getaddrinfo",
        lambda host, *a, **kw: [(None, None, None, None, ("93.184.216.34", 0))],
    )

    class FakeResp:
        status_code = 302
        headers = {"Location": "http://127.0.0.1:8001/api/health"}

        def close(self):
            pass

    monkeypatch.setattr(distiller_service.requests, "get", lambda *a, **kw: FakeResp())

    with pytest.raises(ValueError, match="blocked"):
        distiller_service.extract_text_from_url("https://example.com/start")


def test_ai_engine_validates_ollama_url_and_gemini_model():
    assert ai_engine.validate_ollama_url("http://127.0.0.1:11434") == "http://127.0.0.1:11434"
    assert ai_engine.validate_ollama_url("http://100.83.194.0:11434") == "http://100.83.194.0:11434"
    for bad in ("http://169.254.169.254", "https://example.com", "ftp://127.0.0.1"):
        with pytest.raises(ValueError):
            ai_engine.validate_ollama_url(bad)

    assert ai_engine.validate_gemini_model("gemini-4-hydrogen") == "gemini-4-hydrogen"
    for bad in ("../secret", "model?key=1", "bad model"):
        with pytest.raises(ValueError):
            ai_engine.validate_gemini_model(bad)


def test_scoop_html_export_escapes_script_breakout():
    issue = ScoopIssue(
        id=999,
        masthead="News </script><script>alert(1)</script>",
        issue_label="Vol </script> 1",
        tagline="Tagline",
        publish_date="2026-12-29",
        format_style="newspaper",
        accent_color="#0ea5e9",
        colophon="Footer",
        stories=[],
        sections=[],
    )
    html_out = render_issue_html(issue)
    script_idx = html_out.find("<script>")
    assert script_idx != -1
    script_body = html_out[script_idx + 8 : html_out.rfind("</script>")]
    assert "</script>" not in script_body.lower()
    assert "<\\/script>" in script_body.lower()


def test_inkwell_rubric_delete_returns_409_when_referenced():
    database.init_db()
    rid = "test-wave-d-rubric"
    with database.SessionLocal() as db:
        db.merge(
            InkwellRubric(
                id=rid,
                name="Wave D Temp Rubric",
                is_builtin=False,
                criteria_json="[]",
            )
        )
        db.flush()
        asgn = InkwellAssignment(name="Wave D Temp Assignment", rubric_id=rid)
        db.add(asgn)
        db.commit()
        aid = asgn.id

    client = TestClient(app)
    resp = client.delete(f"/api/factories/inkwell/rubrics/{rid}")
    assert resp.status_code == 409

    with database.SessionLocal() as db:
        db.delete(db.get(InkwellAssignment, aid))
        db.commit()
    resp_ok = client.delete(f"/api/factories/inkwell/rubrics/{rid}")
    assert resp_ok.status_code == 200


def test_obsidian_vault_zip_sanitizes_factory_id():
    database.init_db()
    with database.SessionLocal() as db:
        note = CodexNote(
            factory_id="../../evil",
            chapter_id="c1",
            heading="Escape",
            body="Body text",
            source_type="manual",
        )
        db.add(note)
        db.commit()
        nid = note.id
        zip_bytes = maintenance.build_obsidian_vault_zip(db)
        db.delete(db.get(CodexNote, nid))
        db.commit()

    with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
        for name in zf.namelist():
            assert ".." not in name.split("/")
            assert not name.startswith("/")


def test_snapshot_restore_strips_javascript_video_urls():
    database.init_db()
    client = TestClient(app)
    resp = client.post(
        "/api/suite/snapshot",
        json={
            "factories": {},
            "videos": [
                {
                    "factory_id": "global",
                    "context_key": "wave_d_xss",
                    "kind": "youtube",
                    "title": "Wave D XSS Video",
                    "source_url": "javascript:alert(1)",
                    "thumbnail_url": "javascript:alert(2)",
                }
            ],
        },
    )
    assert resp.status_code == 200
    from app.core.models import StudioVideo
    from sqlalchemy import select

    with database.SessionLocal() as db:
        v = db.scalar(select(StudioVideo).where(StudioVideo.context_key == "wave_d_xss"))
        assert v is not None
        assert v.source_url == ""
        assert v.thumbnail_url == ""
        db.delete(v)
        db.commit()


def test_anki_import_rejects_oversized_db(monkeypatch):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("collection.anki2", b"x" * 1024)

    real_info = zipfile.ZipFile.getinfo

    def _huge_info(self, name):
        info = real_info(self, name)
        info.file_size = 60 * 1024 * 1024
        return info

    monkeypatch.setattr(zipfile.ZipFile, "getinfo", _huge_info)
    with pytest.raises(ValueError, match="maximum safe size"):
        with database.SessionLocal() as db:
            srs.import_anki_payload(db, "orgo", "u1", "bomb.apkg", buf.getvalue())
