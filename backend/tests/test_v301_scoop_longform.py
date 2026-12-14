"""Offline tests for Scoop Publishing Studio Longform Phase 1 (Sections, Flatplan, Lazy Loading & Bulk Docs)."""

from __future__ import annotations

import io
import os
import sys
import tempfile
import zipfile
from pathlib import Path

from PIL import Image

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v301_scoop_longform.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from xml.sax.saxutils import escape  # noqa: E402

from app import database  # noqa: E402
from app.factories.scoop.router import export_scoop_snapshot, import_scoop_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def _make_png_bytes(color=(14, 165, 233)) -> bytes:
    img = Image.new("RGB", (64, 48), color=color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _make_styled_docx_bytes(items: list[tuple[str, str]], author: str = "") -> bytes:
    """Create a synthetic DOCX archive with optional Heading1/Heading2 paragraph styles and core author."""
    p_chunks: list[str] = []
    for style, text in items:
        if style:
            p_chunks.append(
                f'<w:p><w:pPr><w:pStyle w:val="{escape(style)}"/></w:pPr>'
                f"<w:r><w:t>{escape(text)}</w:t></w:r></w:p>"
            )
        else:
            p_chunks.append(f"<w:p><w:r><w:t>{escape(text)}</w:t></w:r></w:p>")
    doc_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        f'<w:body>{"".join(p_chunks)}</w:body></w:document>'
    )
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("word/document.xml", doc_xml)
        if author:
            core_xml = (
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
                'xmlns:dc="http://purl.org/dc/elements/1.1/">'
                f"<dc:creator>{escape(author)}</dc:creator>"
                "</cp:coreProperties>"
            )
            zf.writestr("docProps/core.xml", core_xml)
    return buf.getvalue()


def test_scoop_sections_crud_reorder_and_safe_delete():
    with TestClient(app) as client:
        created = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Quarterly Almanac", "format_style": "magazine", "paper_theme": "cream"},
        )
        assert created.status_code == 200
        issue_id = created.json()["id"]

        sec_a = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Features", "kicker": "FEATURES", "target_pages": 12, "start_on_recto": True},
        )
        assert sec_a.status_code == 200
        sec_a_id = sec_a.json()["section"]["id"]

        sec_b = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Science Desk", "kicker": "SCIENCE", "target_pages": 8, "start_on_recto": False},
        )
        assert sec_b.status_code == 200
        sec_b_id = sec_b.json()["section"]["id"]

        reordered = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections/reorder",
            json={"section_ids": [sec_b_id, sec_a_id]},
        )
        assert reordered.status_code == 200
        assert [s["id"] for s in reordered.json()["sections"]] == [sec_b_id, sec_a_id]

        st_res = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "headline": "Deep Aquifer Mapping",
                "byline": "Aria Lin",
                "body": " ".join(["Telemetry"] * 300),
                "section_id": sec_b_id,
                "editorial_status": "review",
                "target_pages": 3,
            },
        )
        assert st_res.status_code == 200
        st_id = st_res.json()["stories"][0]["id"]
        assert st_res.json()["stories"][0]["section_id"] == sec_b_id
        assert st_res.json()["stories"][0]["editorial_status"] == "review"
        assert st_res.json()["stories"][0]["target_pages"] == 3

        patched = client.patch(
            f"/api/factories/scoop/stories/{st_id}",
            json={"editorial_status": "ready", "target_pages": 4},
        )
        assert patched.status_code == 200
        assert patched.json()["editorial_status"] == "ready"
        assert patched.json()["target_pages"] == 4

        deleted_sec = client.delete(f"/api/factories/scoop/sections/{sec_b_id}")
        assert deleted_sec.status_code == 200
        remaining_secs = [s["id"] for s in deleted_sec.json()["sections"]]
        assert sec_b_id not in remaining_secs
        remaining_story = next(s for s in deleted_sec.json()["stories"] if s["id"] == st_id)
        assert remaining_story["section_id"] is None

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_lazy_summary_outline_recto_and_spine():
    with TestClient(app) as client:
        iss = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Longform Review", "format_style": "magazine", "font_scale": "standard"},
        ).json()
        issue_id = iss["id"]

        sec1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Part One", "kicker": "PART I", "start_on_recto": False},
        ).json()["section"]["id"]
        sec2 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Part Two", "kicker": "PART II", "start_on_recto": True},
        ).json()["section"]["id"]

        # 450 words = 1.0 page in standard scale, so Part One occupies p. 1 -> next page is p. 2 (even/verso)
        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "headline": "Opening Essay",
                "byline": "Samira Rao",
                "body": " ".join(["Word"] * 450),
                "section_id": sec1,
            },
        )
        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "headline": "Second Part Chapter",
                "byline": "Devon Price",
                "body": " ".join(["Matter"] * 900),
                "section_id": sec2,
            },
        )

        summary_list = client.get("/api/factories/scoop/issues?summary=true")
        assert summary_list.status_code == 200
        target_summary = next(i for i in summary_list.json()["issues"] if i["id"] == issue_id)
        assert target_summary["story_count"] == 2
        assert target_summary["section_count"] == 2
        assert target_summary["stories"] == []
        assert target_summary["est_pages"] >= 4

        outline = client.get(f"/api/factories/scoop/issues/{issue_id}/outline").json()
        p2_outline = next(s for s in outline["sections"] if s["id"] == sec2)
        assert p2_outline["inserted_blank_verso"] is True
        assert p2_outline["start_page"] % 2 == 1
        assert outline["padded_pages"] % 2 == 0
        assert outline["spine_mm_60lb_cream"] > outline["spine_mm_50lb_white"] > 0

        lazy_iss = client.get(
            f"/api/factories/scoop/issues/{issue_id}?summary_bodies=true&hydrate_section_id={sec1}"
        ).json()
        s_one = next(s for s in lazy_iss["stories"] if s["section_id"] == sec1)
        s_two = next(s for s in lazy_iss["stories"] if s["section_id"] == sec2)
        assert s_one["body_loaded"] is True
        assert len(s_one["body"]) > 100
        assert s_two["body_loaded"] is False
        assert s_two["body"] == ""
        assert "Matter" in s_two["excerpt"]

        hydrated = client.get(f"/api/factories/scoop/stories/{s_two['id']}").json()
        assert hydrated["body_loaded"] is True
        assert len(hydrated["body"].split()) == 900

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_bulk_import_markdown_docx_headings_and_multi_txt():
    with TestClient(app) as client:
        iss = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Compendium Press", "format_style": "magazine"},
        ).json()
        issue_id = iss["id"]

        md_manuscript = (
            "# Part I: Energy Systems\n\n"
            "## Solar Microgrids\n"
            "Neighborhood batteries stabilize evening peak loads across clinics and schools.\n\n"
            "## Grid Interconnects\n"
            "High-voltage direct current lines carry desert wind hundreds of miles cleanly.\n\n"
            "# Part II: Urban Form\n\n"
            "## Regional Rail\n"
            "Timed transfers turn scattered commuter towns into one connected metro region.\n"
        ).encode("utf-8")

        res_md = client.post(
            f"/api/factories/scoop/issues/{issue_id}/documents/import-bulk",
            data={"split_mode": "auto", "byline": "Editorial Collective"},
            files=[("files", ("energy_book.md", md_manuscript, "text/markdown"))],
        )
        assert res_md.status_code == 200
        body_md = res_md.json()
        assert body_md["created_sections"] == 2
        assert body_md["imported_stories"] == 3
        sec_titles = [s["title"] for s in body_md["issue"]["sections"]]
        assert "Part I: Energy Systems" in sec_titles
        assert "Part II: Urban Form" in sec_titles

        docx_bytes = _make_styled_docx_bytes(
            [
                ("Heading1", "Part Alpha"),
                ("Heading2", "Chapter One"),
                ("", "First chapter body paragraph with structured prose."),
                ("Heading2", "Chapter Two"),
                ("", "Second chapter body paragraph explaining field methodology."),
            ],
            author="Dr. Maya Thorne",
        )
        res_docx = client.post(
            f"/api/factories/scoop/issues/{issue_id}/documents/import-bulk",
            data={"split_mode": "h2", "byline": "Staff Writer"},
            files=[("files", ("alpha_guide.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))],
        )
        assert res_docx.status_code == 200
        assert res_docx.json()["imported_stories"] == 2
        docx_stories = res_docx.json()["issue"]["stories"][-2:]
        assert docx_stories[0]["headline"] == "Chapter One"
        assert docx_stories[0]["byline"] == "Dr. Maya Thorne"

        res_multi = client.post(
            f"/api/factories/scoop/issues/{issue_id}/documents/import-bulk",
            data={"split_mode": "single", "create_sections_from_files": "true", "byline": "Contributors"},
            files=[
                ("files", ("field_notes.txt", b"Field observation notes from the winter station.", "text/plain")),
                ("files", ("closing_appendix.txt", b"Appendix summary and reference tables.", "text/plain")),
            ],
        )
        assert res_multi.status_code == 200
        assert res_multi.json()["created_sections"] == 2
        assert res_multi.json()["imported_stories"] == 2

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_scoped_section_print_non_embedded_images_and_duplicate_snapshot():
    with TestClient(app) as client:
        iss = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Bound Edition", "format_style": "magazine"},
        ).json()
        issue_id = iss["id"]

        sec1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Dispatch Wing", "kicker": "WING ONE"},
        ).json()["section"]["id"]
        sec2 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Archive Wing", "kicker": "WING TWO"},
        ).json()["section"]["id"]

        r1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"headline": "First Wing Report", "byline": "Reporter One", "body": "Content inside wing one.", "section_id": sec1, "editorial_status": "ready"},
        ).json()
        st1_id = r1["stories"][0]["id"]
        client.post(
            f"/api/factories/scoop/stories/{st1_id}/image?caption=Wing+One+Photo",
            files={"file": ("wing1.png", _make_png_bytes(), "image/png")},
        )
        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"headline": "Second Wing Essay", "byline": "Reporter Two", "body": "Content inside wing two.", "section_id": sec2},
        )

        scoped_html = client.get(
            f"/api/factories/scoop/issues/{issue_id}/export/html?section_id={sec1}&embed_images=false"
        )
        assert scoped_html.status_code == 200
        assert "First Wing Report" in scoped_html.text
        assert "Second Wing Essay" not in scoped_html.text
        assert "/api/factories/scoop/media/" in scoped_html.text
        assert "data:image/png;base64," not in scoped_html.text

        dup = client.post(f"/api/factories/scoop/issues/{issue_id}/duplicate").json()
        assert len(dup["sections"]) == 2
        dup_sec_ids = {s["id"] for s in dup["sections"]}
        assert all(s["section_id"] in dup_sec_ids for s in dup["stories"])
        assert dup["stories"][0]["editorial_status"] == "ready"

        db = database.SessionLocal()
        try:
            snap = export_scoop_snapshot(db)
            exported_target = next(i for i in snap["issues"] if i["id"] == issue_id)
            assert len(exported_target["sections"]) == 2
            # Clean and re-import snapshot round-trip
            import_scoop_snapshot(db, {"issues": [{**exported_target, "masthead": "Restored Compendium"}]})
        finally:
            db.close()

        all_issues = client.get("/api/factories/scoop/issues").json()["issues"]
        restored = next(i for i in all_issues if i["masthead"] == "Restored Compendium")
        assert len(restored["sections"]) == 2
        restored_secs = {s["id"] for s in restored["sections"]}
        assert restored["stories"][0]["section_id"] in restored_secs
        assert restored["stories"][0]["editorial_status"] == "ready"

        for kill_id in (issue_id, dup["id"], restored["id"]):
            assert client.delete(f"/api/factories/scoop/issues/{kill_id}").status_code == 200
