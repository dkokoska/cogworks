"""Offline tests for CogWorks v2.18.0 Scoop Publishing Studio."""

from __future__ import annotations

import base64
import io
import json
import os
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path
from unittest.mock import patch

from PIL import Image

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v218_scoop.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.core.models import AppSetting  # noqa: E402
from app.core.registry import SUITE_META  # noqa: E402
from app.factories.inkwell.models import InkwellAssignment, InkwellSubmission  # noqa: E402
from app.main import app  # noqa: E402


def _make_png_bytes(color=(30, 144, 255)) -> bytes:
    img = Image.new("RGB", (64, 48), color=color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _make_docx_bytes(paragraphs: list[str]) -> bytes:
    """Create a minimal valid .docx archive in memory without external dependencies."""
    from xml.sax.saxutils import escape

    body_xml = "".join(f"<w:p><w:r><w:t>{escape(p)}</w:t></w:r></w:p>" for p in paragraphs)
    doc_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        f"<w:body>{body_xml}</w:body></w:document>"
    )
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("word/document.xml", doc_xml)
    return buf.getvalue()


class _FakeResp:
    def __init__(self, status_code: int = 200, json_data=None):
        self.status_code = status_code
        self._json = json_data
        self.text = json.dumps(json_data or {})
        self.encoding = "utf-8"

    def json(self):
        return self._json


def test_scoop_suite_registration_and_starter_issue():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == SUITE_META["version"]
        assert len(suite["factories"]) == 75
        scoop_spec = next(f for f in suite["factories"] if f["id"] == "scoop")
        inkwell_spec = next(f for f in suite["factories"] if f["id"] == "inkwell")
        assert scoop_spec["wing"] == "press"
        assert inkwell_spec["wing"] == "press"
        assert scoop_spec["icon"] == "newspaper"

        res = client.get("/api/factories/scoop/issues")
        assert res.status_code == 200
        data = res.json()
        assert len(data["issues"]) >= 1
        assert len(data["issues"][0]["stories"]) >= 2

        pb = client.get("/api/suite/factories/scoop/playbook")
        assert pb.status_code == 200
        assert "Scoop Publishing Studio" in pb.text


def test_scoop_inkwell_import_external_art_ai_polish_and_exports(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_bytes = _make_png_bytes()
    b64_art = base64.b64encode(_make_png_bytes((220, 120, 40))).decode("ascii")

    with TestClient(app) as client:
        with database.SessionLocal() as db:
            assign = InkwellAssignment(
                name="Climate Argument Essay",
                rubric_id="expository",
                grade_level="High School (9-12)",
                class_period="Period 2",
            )
            db.add(assign)
            db.flush()
            sub = InkwellSubmission(
                title="Why Grid Storage Changes Everything",
                student_name="Maya Lin",
                class_period="Period 2",
                assignment_id=assign.id,
                assignment_name=assign.name,
                grade_level="High School (9-12)",
                rubric_id="expository",
                rubric_name="Expository Essay",
                essay_text=(
                    "Utility-scale batteries turn midday solar surpluses into evening reliability. "
                    "When storage drops below peaking gas costs, the entire grid dispatch merit order flips.\n\n"
                    "Cities that pair transmission upgrades with four-hour storage cut curtailment sharply."
                ),
                word_count=34,
                overall_score=94.0,
                earned_points=94.0,
                max_points=100.0,
                letter_grade="A",
                summary="Analyzes how grid-scale batteries reshape solar dispatch economics.",
            )
            db.add(sub)
            row = db.get(AppSetting, "gemini_api_key")
            if row:
                row.value = "test-dummy-scoop-gemini-key-only"
            else:
                db.add(AppSetting(key="gemini_api_key", value="test-dummy-scoop-gemini-key-only"))
            db.commit()
            sub_id = sub.id

        # 1. Create fresh issue
        created_issue = client.post(
            "/api/factories/scoop/issues",
            json={
                "masthead": "Oakridge Chronicle",
                "tagline": "Science, Civic Essays & Culture",
                "issue_label": "Vol. 2 · Winter",
                "format_style": "newspaper",
                "paper_theme": "newsprint",
            },
        )
        assert created_issue.status_code == 200
        issue_id = created_issue.json()["id"]

        # 2. Verify Inkwell candidate listing & full student_name import
        cands = client.get("/api/factories/scoop/inkwell/candidates", params={"q": "Maya"})
        assert cands.status_code == 200
        assert any(s["id"] == sub_id and s["student_name"] == "Maya Lin" for s in cands.json()["submissions"])

        pulled = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/from-inkwell",
            json={"submission_ids": [sub_id]},
        )
        assert pulled.status_code == 200
        stories = pulled.json()["stories"]
        assert len(stories) == 1
        st1 = stories[0]
        assert st1["source_kind"] == "inkwell"
        assert st1["byline"] == "Maya Lin"
        assert st1["slot"] == "lead"

        # 3. External story JSON + Markdown file upload + reorder
        ext = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "feature",
                "kicker": "LOCAL LAB",
                "headline": "Students Build Tabletop Muon Detector",
                "byline": "Jordan Vega",
                "body": "Plastic scintillators and silicon photomultipliers catch cosmic muons on a classroom bench.",
            },
        )
        assert ext.status_code == 200
        assert len(ext.json()["stories"]) == 2

        md_upload = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/upload-text?byline=Guest",
            files={"file": ("campus_note.md", b"# Cafeteria Solar Bench\n\nSolar chargers landed outside today.", "text/markdown")},
        )
        assert md_upload.status_code == 200
        assert len(md_upload.json()["stories"]) == 3

        sids = [s["id"] for s in md_upload.json()["stories"]]
        reordered = client.post(f"/api/factories/scoop/issues/{issue_id}/reorder", json={"story_ids": list(reversed(sids))})
        assert reordered.status_code == 200
        assert reordered.json()["stories"][0]["id"] == sids[-1]

        # 4. Upload PNG photo (converted to JPEG & served) + Gemini Nano Banana art replacement
        img_up = client.post(
            f"/api/factories/scoop/stories/{st1['id']}/image?caption=Battery+Array",
            files={"file": ("grid.png", png_bytes, "image/png")},
        )
        assert img_up.status_code == 200
        assert img_up.json()["image_url"].startswith("/api/factories/scoop/media/")
        first_img_url = img_up.json()["image_url"]
        assert client.get(first_img_url).status_code == 200

        with patch(
            "app.factories.scoop.service.requests.post",
            return_value=_FakeResp(200, {"output_image": {"mime_type": "image/jpeg", "data": b64_art}}),
        ):
            gen_art = client.post(f"/api/factories/scoop/stories/{st1['id']}/generate-art", json={})
            assert gen_art.status_code == 200
            second_img_url = gen_art.json()["image_url"]
            assert second_img_url != first_img_url
            assert client.get(second_img_url).status_code == 200

        # 5. AI Managing Editor polish + Editor's Letter
        polish_payload = json.dumps(
            {
                "kicker": "ENERGY",
                "headline": "Grid Batteries Flip Power Markets",
                "subhead": "Storage beats peaker gas after sundown.",
                "pull_quote": "Midday solar surpluses now power evening grids cleanly.",
                "editor_note": "Tightened headline for broadsheet impact.",
            }
        )
        with patch("app.factories.scoop.service.generate_text", return_value=(polish_payload, "gemini/gemini-4-hydrogen")):
            polished = client.post(f"/api/factories/scoop/stories/{st1['id']}/ai-polish", json={"mode": "headline_pack", "apply": True})
            assert polished.status_code == 200
            assert polished.json()["story"]["headline"] == "Grid Batteries Flip Power Markets"

        with patch("app.factories.scoop.service.generate_text", return_value=("Welcome to our Winter Edition.", "gemini/gemini-4-hydrogen")):
            letter = client.post(f"/api/factories/scoop/issues/{issue_id}/ai-editors-letter")
            assert letter.status_code == 200
            assert "Winter Edition" in letter.json()["issue"]["editors_letter"]

        # 6. Format × Theme HTML & Markdown Exports
        for fmt in ("newspaper", "magazine", "newsletter"):
            for theme in ("newsprint", "cream", "dark"):
                client.patch(f"/api/factories/scoop/issues/{issue_id}", json={"format_style": fmt, "paper_theme": theme})
                exp = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html")
                assert exp.status_code == 200
                assert "Oakridge Chronicle" in exp.text
                assert f"edition-{fmt}" in exp.text
                assert "data:image/jpeg;base64," in exp.text

        md_exp = client.get(f"/api/factories/scoop/issues/{issue_id}/export/markdown")
        assert md_exp.status_code == 200
        assert "# Oakridge Chronicle" in md_exp.json()["markdown"]
        assert "Maya Lin" in md_exp.json()["markdown"]

        # 7. Delete issue cleans up local image files
        img_filename = Path(second_img_url).name
        assert (media_dir / "scoop" / img_filename).is_file()
        deleted = client.delete(f"/api/factories/scoop/issues/{issue_id}")
        assert deleted.status_code == 200
        assert not (media_dir / "scoop" / img_filename).exists()


def test_scoop_v219_cleanup_docx_duplicate_widgets_email_and_video_briefing(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_v219"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_bytes = _make_png_bytes((40, 180, 120))
    docx_bytes = _make_docx_bytes(
        [
            "Name: Elena Brooks",
            "Period 2",
            "Solar Microgrids Keep Campus Labs Running During Storms.",
            "Engineers paired battery banks with smart switchgear to maintain zero downtime.",
        ]
    )

    with TestClient(app) as client:
        with database.SessionLocal() as db:
            dirty_sub = InkwellSubmission(
                title="Why Middle Schools Need Later Start Times",
                student_name="N/A",
                class_period="Period 2",
                grade_level="Middle School (6-8)",
                rubric_id="expository",
                rubric_name="Expository Essay",
                essay_text=(
                    "Name: Jordan Vega\n"
                    "Period 2\n"
                    "Mrs. Kokoska\n"
                    "Why Middle Schools Need Later Start Times\n\n"
                    "Adolescent circadian rhythms shift later during middle school years, making 7:30 a.m. bells counterproductive. "
                    "Districts that moved first bell past 8:30 a.m. observed stronger attendance and fewer drowsy morning commutes."
                ),
                word_count=38,
                overall_score=91.0,
                earned_points=91.0,
                max_points=100.0,
                letter_grade="A-",
                summary="Circadian science favors later morning school start times.",
            )
            db.add(dirty_sub)
            db.commit()
            sub_id = dirty_sub.id

        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Press Herald", "issue_label": "Vol. 3", "font_scale": "large"},
        ).json()
        issue_id = issue["id"]
        assert issue["font_scale"] == "large"

        # 1. Inkwell auto-clean strips Name/Period/Teacher/Duplicate-title and normalizes N/A -> Staff Writer
        cleaned_import = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/from-inkwell",
            json={"submission_ids": [sub_id], "clean_headers": True},
        )
        assert cleaned_import.status_code == 200
        st_clean = cleaned_import.json()["stories"][0]
        assert st_clean["byline"] == "Staff Writer"
        assert not st_clean["body"].startswith("Name: Jordan Vega")
        assert st_clean["body"].startswith("Adolescent circadian rhythms")

        # Opt-out keeps original header intact
        raw_import = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/from-inkwell",
            json={"submission_ids": [sub_id], "clean_headers": False},
        )
        assert raw_import.status_code == 200
        assert raw_import.json()["stories"][-1]["body"].startswith("Name: Jordan Vega")

        # 2. Rich .docx external story upload + float image layout + photo credit
        up_docx = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/upload-text?clean_headers=true",
            files={
                "file": (
                    "microgrid_dispatch.docx",
                    docx_bytes,
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
        )
        assert up_docx.status_code == 200
        st_docx = up_docx.json()["stories"][-1]
        assert st_docx["byline"] == "Elena Brooks"
        assert "Solar Microgrids Keep Campus Labs Running" in st_docx["body"]

        img_res = client.post(
            f"/api/factories/scoop/stories/{st_clean['id']}/image?caption=School+Campus",
            files={"file": ("campus.png", png_bytes, "image/png")},
        )
        assert img_res.status_code == 200
        patched_story = client.patch(
            f"/api/factories/scoop/stories/{st_clean['id']}",
            json={"image_layout": "float_left", "image_credit": "Elena Brooks Photo"},
        )
        assert patched_story.status_code == 200
        assert patched_story.json()["image_layout"] == "float_left"
        assert patched_story.json()["image_credit"] == "Elena Brooks Photo"

        # 3. Sidebar widgets, font_scale, @page print CSS & email-safe HTML export
        updated_iss = client.patch(
            f"/api/factories/scoop/issues/{issue_id}",
            json={
                "font_scale": "compact",
                "sidebar_widgets": [
                    {"id": "w1", "kind": "facts", "title": "Fast Facts", "items": ["52 graded essays", "2 student dispatches"]},
                    {"id": "w2", "kind": "quote", "title": "Quote of the Issue", "items": ["Curiosity scales when shared.", "Editorial Desk"]},
                ],
            },
        )
        assert updated_iss.status_code == 200
        assert len(updated_iss.json()["sidebar_widgets"]) == 2

        html_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html").text
        assert "fig-float_left" in html_out
        assert "Elena Brooks Photo" in html_out
        assert "Fast Facts" in html_out
        assert "@page" in html_out
        assert "scale-compact" in html_out

        email_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/email-html")
        assert email_out.status_code == 200
        assert 'role="presentation"' in email_out.json()["html"]
        assert "Press Herald" in email_out.json()["html"]

        # 4. Duplicate issue clones stories & image independently
        dup = client.post(f"/api/factories/scoop/issues/{issue_id}/duplicate")
        assert dup.status_code == 200
        dup_id = dup.json()["id"]
        assert dup_id != issue_id
        assert "(Copy)" in dup.json()["issue_label"]
        assert len(dup.json()["stories"]) == len(updated_iss.json()["stories"])
        dup_img_url = dup.json()["stories"][0]["image_url"]
        assert dup_img_url and dup_img_url != img_res.json()["image_url"]

        # Deleting source issue leaves duplicated issue's artwork intact
        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200
        assert client.get(dup_img_url).status_code == 200

        # 5. Scoop -> Video Studio Narrated Briefing bridge
        brief_resp = client.post(
            f"/api/factories/scoop/issues/{dup_id}/video-briefing",
            json={"voice": "Kore", "target_slides": 4},
        )
        assert brief_resp.status_code == 200
        video = brief_resp.json()
        assert video["factory_id"] == "scoop"
        assert video["kind"] == "explainer"
        assert "Press Herald" in video["title"]
        assert len(video["storyboard"]["slides"]) >= 3

        assert client.delete(f"/api/videos/{video['id']}").status_code == 200
        assert client.delete(f"/api/factories/scoop/issues/{dup_id}").status_code == 200


def test_scoop_standard_paper_print_controls_page_breaks_and_booklet_zine(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_print"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_bytes = _make_png_bytes((25, 110, 210))

    with TestClient(app) as client:
        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Standard Press", "issue_label": "Vol. 4 · Print Test", "paper_theme": "dark"},
        ).json()
        issue_id = issue["id"]

        created_1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "lead",
                "headline": "Why Letter-Sized Layout Matters",
                "byline": "Samira Patel",
                "body": "Paragraph one explores multi-column readability.\n\nParagraph two keeps widows and orphans clean.",
            },
        ).json()
        st1_id = created_1["stories"][0]["id"]
        client.post(f"/api/factories/scoop/stories/{st1_id}/image?caption=Press+Proof", files={"file": ("proof.png", png_bytes, "image/png")})

        created_2 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "feature",
                "headline": "Second Story On Fresh Sheet",
                "byline": "Leo Wu",
                "body": "Second story body text that can start on its own printed page.",
            },
        ).json()
        st2_id = created_2["stories"][1]["id"]

        # Persist page_break_before and verify duplication preserves it
        patched = client.patch(f"/api/factories/scoop/stories/{st2_id}", json={"page_break_before": True})
        assert patched.status_code == 200
        assert patched.json()["page_break_before"] is True

        # Default Print HTML: scoped @media screen (max-width: 720px), default Ink-Saver white paper, toolbar selectors
        print_default = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html")
        assert print_default.status_code == 200
        html_def = print_default.text
        assert "@media screen and (max-width: 720px)" in html_def
        assert "\n    @media (max-width: 720px)" not in html_def
        assert 'data-ink="white"' in html_def
        assert 'data-paper="letter"' in html_def
        assert 'data-page-break="true"' in html_def
        assert "scoop-paper-sel" in html_def
        assert "scoop-ink-sel" in html_def
        assert "export/booklet" in html_def

        # Landscape + B&W Laser + story_per_page params
        print_custom = client.get(
            f"/api/factories/scoop/issues/{issue_id}/export/html?paper=letter_landscape&ink=bw&margins=narrow&flow=story_per_page"
        )
        assert print_custom.status_code == 200
        assert 'data-paper="letter_landscape"' in print_custom.text
        assert 'data-ink="bw"' in print_custom.text
        assert 'data-margins="narrow"' in print_custom.text
        assert 'data-flow="story_per_page"' in print_custom.text

        # Duplicate preserves page_break_before
        dup = client.post(f"/api/factories/scoop/issues/{issue_id}/duplicate")
        assert dup.status_code == 200
        assert dup.json()["stories"][1]["page_break_before"] is True
        dup_id = dup.json()["id"]

        # Folded Booklet / Zine export (Letter & A4 B&W)
        bk_letter = client.get(f"/api/factories/scoop/issues/{issue_id}/export/booklet")
        assert bk_letter.status_code == 200
        assert 'data-paper="letter"' in bk_letter.text
        assert 'data-ink="white"' in bk_letter.text
        assert "buildBooklet" in bk_letter.text
        assert "Flip on Short Edge" in bk_letter.text
        assert "data:image/jpeg;base64," in bk_letter.text
        assert "Why Letter-Sized Layout Matters" in bk_letter.text

        bk_a4 = client.get(f"/api/factories/scoop/issues/{issue_id}/export/booklet?paper=a4&ink=bw")
        assert bk_a4.status_code == 200
        assert 'data-paper="a4"' in bk_a4.text
        assert 'data-ink="bw"' in bk_a4.text

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200
        assert client.delete(f"/api/factories/scoop/issues/{dup_id}").status_code == 200


def test_scoop_resizable_article_boxes_and_ai_write_from_headline():
    with TestClient(app) as client:
        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Layout Lab Gazette", "issue_label": "Vol. 5"},
        ).json()
        issue_id = issue["id"]

        # 1. AI Write from Headline (mocked JSON response + plain-text fallback)
        ai_json = json.dumps(
            {
                "kicker": "SCIENCE DESK",
                "subhead": "Local students calibrate seismic sensors across three school basements.",
                "dateline": "OAKRIDGE",
                "pull_quote": "Low-cost accelerometers turn everyday hallways into a living earth-science observatory.",
                "body": "Three student engineering teams mounted Raspberry Pi seismographs along concrete foundation walls.\n\nData already distinguishes bus traffic from micro-tremors across the valley.",
            }
        )
        with patch("app.factories.scoop.service.generate_text", return_value=(ai_json, "gemini/gemini-4-hydrogen")):
            drafted = client.post(
                f"/api/factories/scoop/issues/{issue_id}/stories/ai-draft",
                json={
                    "headline": "Campus Seismographs Map Micro-Tremors in Real Time",
                    "target_words": 250,
                    "slot": "feature",
                    "angle_notes": "Focus on student hands-on engineering",
                },
            )
            assert drafted.status_code == 200
            d = drafted.json()["draft"]
            assert d["kicker"] == "SCIENCE DESK"
            assert "Micro-Tremors" not in d["body"] or d["word_count"] >= 20
            assert "Low-cost accelerometers" in d["pull_quote"]
            assert d["word_count"] >= 20

        with patch("app.factories.scoop.service.generate_text", return_value=("First fallback paragraph.\n\nSecond fallback paragraph.", "ollama/gemma4")):
            plain = client.post(
                f"/api/factories/scoop/issues/{issue_id}/stories/ai-draft",
                json={"headline": "Plain Prose Fallback Test", "target_words": 150},
            )
            assert plain.status_code == 200
            assert "First fallback paragraph." in plain.json()["draft"]["body"]

        # 2. Add Lead + Secondary story and resize secondary box (col_span=2, box_height=380)
        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "lead", "headline": "Lead Anchor Story", "byline": "Maya Lin", "body": "Lead opening paragraph."},
        )
        with_sec = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "feature", "headline": "Wide Feature Box", "byline": "Samira Patel", "body": "Secondary feature body text."},
        ).json()
        sec_id = with_sec["stories"][1]["id"]

        resized = client.patch(f"/api/factories/scoop/stories/{sec_id}", json={"col_span": 2, "box_height": 380})
        assert resized.status_code == 200
        assert resized.json()["col_span"] == 2
        assert resized.json()["box_height"] == 380

        html_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html").text
        assert "story-span-2" in html_out
        assert "min-height: 380px;" in html_out
        assert "column-span: all;" in html_out

        # Duplication preserves col_span & box_height
        dup = client.post(f"/api/factories/scoop/issues/{issue_id}/duplicate")
        assert dup.status_code == 200
        assert dup.json()["stories"][1]["col_span"] == 2
        assert dup.json()["stories"][1]["box_height"] == 380
        dup_id = dup.json()["id"]

        # Reset back to Auto (1, 0)
        reset_sz = client.patch(f"/api/factories/scoop/stories/{sec_id}", json={"col_span": 1, "box_height": 0})
        assert reset_sz.status_code == 200
        assert reset_sz.json()["col_span"] == 1
        assert reset_sz.json()["box_height"] == 0

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200
        assert client.delete(f"/api/factories/scoop/issues/{dup_id}").status_code == 200


def test_scoop_insert_photo_box_and_transfer_detach_images(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_photos"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_blue = _make_png_bytes((20, 100, 220))
    png_amber = _make_png_bytes((220, 140, 25))

    with TestClient(app) as client:
        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Photo Desk Daily", "issue_label": "Vol. 6"},
        ).json()
        issue_id = issue["id"]

        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "lead", "headline": "City Harbor Sunrise", "byline": "Elena Brooks", "body": "Lead opening story body."},
        )
        with_two = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "feature", "headline": "Transit Hub Upgrades", "byline": "Samira Patel", "body": "Feature story paragraphs."},
        ).json()
        st1_id = with_two["stories"][0]["id"]
        st2_id = with_two["stories"][1]["id"]

        # 1. Insert standalone Photo Box via multipart upload
        ins = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/insert-photo",
            data={"caption": "Morning Ferry Dock", "credit": "Staff Lens", "kicker": "PHOTO FEATURE", "col_span": "2"},
            files={"file": ("ferry.png", png_blue, "image/png")},
        )
        assert ins.status_code == 200
        ins_body = ins.json()
        photo_box = ins_body["story"]
        photo_box_id = photo_box["id"]
        assert photo_box["slot"] == "photo"
        assert photo_box["kicker"] == "PHOTO FEATURE"
        assert photo_box["image_caption"] == "Morning Ferry Dock"
        assert photo_box["image_credit"] == "Staff Lens"
        assert photo_box["col_span"] == 2
        assert photo_box["word_count"] == 0
        assert client.get(photo_box["image_url"]).status_code == 200

        # 2. Render HTML checks photo box renders cleanly (no Byline/0 words) & supports bottom image_layout
        client.post(
            f"/api/factories/scoop/stories/{st1_id}/image?caption=Harbor+View",
            files={"file": ("harbor.png", png_amber, "image/png")},
        )
        patched_bottom = client.patch(
            f"/api/factories/scoop/stories/{st1_id}",
            json={"image_layout": "bottom", "image_credit": "Aria Cho"},
        )
        assert patched_bottom.status_code == 200
        assert patched_bottom.json()["image_layout"] == "bottom"

        html_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html").text
        assert "slot-photo" in html_out
        assert "fig-bottom" in html_out
        assert "Morning Ferry Dock" in html_out
        assert "· 0 words" not in html_out

        # 3. Transfer image: MOVE from st1 -> st2
        moved = client.post(
            f"/api/factories/scoop/stories/{st1_id}/transfer-image",
            json={"target_story_id": st2_id, "mode": "move"},
        )
        assert moved.status_code == 200
        stories_by_id = {s["id"]: s for s in moved.json()["stories"]}
        assert stories_by_id[st1_id]["image_url"] == ""
        assert stories_by_id[st2_id]["image_url"] != ""
        assert stories_by_id[st2_id]["image_caption"] == "Harbor View"
        assert stories_by_id[st2_id]["image_credit"] == "Aria Cho"

        # 4. Transfer image: COPY from st2 -> st1 creates independent file (survives st2 image delete)
        copied = client.post(
            f"/api/factories/scoop/stories/{st2_id}/transfer-image",
            json={"target_story_id": st1_id, "mode": "copy"},
        )
        assert copied.status_code == 200
        copied_map = {s["id"]: s for s in copied.json()["stories"]}
        st1_copy_url = copied_map[st1_id]["image_url"]
        st2_orig_url = copied_map[st2_id]["image_url"]
        assert st1_copy_url and st2_orig_url and st1_copy_url != st2_orig_url

        # 5. SWAP between st1 and photo_box
        swapped = client.post(
            f"/api/factories/scoop/stories/{st1_id}/transfer-image",
            json={"target_story_id": photo_box_id, "mode": "swap"},
        )
        assert swapped.status_code == 200
        swapped_map = {s["id"]: s for s in swapped.json()["stories"]}
        assert swapped_map[photo_box_id]["image_url"] == st1_copy_url
        assert swapped_map[st1_id]["image_url"] == photo_box["image_url"]

        # 6. Delete st2's image -> st1 and photo_box images stay intact; then DETACH st2? First detach st1 -> new photo box
        assert client.delete(f"/api/factories/scoop/stories/{st2_id}/image").status_code == 200
        assert client.get(swapped_map[photo_box_id]["image_url"]).status_code == 200

        detached = client.post(
            f"/api/factories/scoop/stories/{st1_id}/detach-image",
            json={"keep_original": False},
        )
        assert detached.status_code == 200
        det_body = detached.json()
        det_box = det_body["story"]
        assert det_box["slot"] == "photo"
        assert det_box["position"] == 1  # placed right after st1 (position 0)
        det_map = {s["id"]: s for s in det_body["issue"]["stories"]}
        assert det_map[st1_id]["image_url"] == ""
        assert client.get(det_box["image_url"]).status_code == 200

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_photo_framing_fit_position_height_and_exports(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_framing"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_bytes = _make_png_bytes((40, 120, 200))

    with TestClient(app) as client:
        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Framing Press", "issue_label": "Vol. 7"},
        ).json()
        issue_id = issue["id"]

        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "lead", "headline": "Portrait Framing Test", "byline": "Elena Brooks", "body": "Lead opening body."},
        )
        with_two = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "feature", "headline": "Second Story", "byline": "Samira Patel", "body": "Feature body."},
        ).json()
        st1_id = with_two["stories"][0]["id"]
        st2_id = with_two["stories"][1]["id"]

        client.post(
            f"/api/factories/scoop/stories/{st1_id}/image?caption=Framed+Portrait",
            files={"file": ("portrait.png", png_bytes, "image/png")},
        )

        # Invalid image_fit or image_position rejected cleanly
        assert client.patch(f"/api/factories/scoop/stories/{st1_id}", json={"image_fit": "stretch"}).status_code == 400
        assert client.patch(f"/api/factories/scoop/stories/{st1_id}", json={"image_position": "diagonal"}).status_code == 400

        # Valid framing values persist
        patched = client.patch(
            f"/api/factories/scoop/stories/{st1_id}",
            json={"image_fit": "contain", "image_position": "top", "image_height": 320},
        )
        assert patched.status_code == 200
        p = patched.json()
        assert p["image_fit"] == "contain"
        assert p["image_position"] == "top"
        assert p["image_height"] == 320

        # HTML & Booklet exports carry object-fit, object-position, and height
        html_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html").text
        assert "object-fit: contain" in html_out
        assert "object-position: 50% 0%" in html_out
        assert "height: 320px" in html_out

        booklet_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/booklet").text
        assert '"image_fit": "contain"' in booklet_out
        assert '"image_position": "top"' in booklet_out

        # Duplication & Copy preserve framing metadata
        dup = client.post(f"/api/factories/scoop/issues/{issue_id}/duplicate")
        assert dup.status_code == 200
        dup_id = dup.json()["id"]
        assert dup.json()["stories"][0]["image_fit"] == "contain"
        assert dup.json()["stories"][0]["image_position"] == "top"
        assert dup.json()["stories"][0]["image_height"] == 320

        copied = client.post(
            f"/api/factories/scoop/stories/{st1_id}/transfer-image",
            json={"target_story_id": st2_id, "mode": "copy"},
        )
        assert copied.status_code == 200
        st2_copied = next(s for s in copied.json()["stories"] if s["id"] == st2_id)
        assert st2_copied["image_fit"] == "contain"
        assert st2_copied["image_position"] == "top"
        assert st2_copied["image_height"] == 320

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200
        assert client.delete(f"/api/factories/scoop/issues/{dup_id}").status_code == 200


def test_scoop_phase2_rich_text_logo_colophon_sections_and_media_tray(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_phase2"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_crest = _make_png_bytes((15, 70, 140))
    png_photo_1 = _make_png_bytes((200, 90, 40))
    png_photo_2 = _make_png_bytes((40, 170, 90))

    with TestClient(app) as client:
        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Oakridge Tribune", "issue_label": "Vol. 8"},
        ).json()
        issue_id = issue["id"]

        # 1. Custom Logo Upload + Editable Colophon Footer
        logo_up = client.post(
            f"/api/factories/scoop/issues/{issue_id}/logo",
            files={"file": ("crest.png", png_crest, "image/png")},
        )
        assert logo_up.status_code == 200
        logo_url = logo_up.json()["logo_url"]
        assert logo_url.endswith(".png")
        assert client.get(logo_url).status_code == 200

        patched_issue = client.patch(
            f"/api/factories/scoop/issues/{issue_id}",
            json={"colophon": "Oakridge Student Press · Printed Weekly"},
        )
        assert patched_issue.status_code == 200
        assert patched_issue.json()["colophon"] == "Oakridge Student Press · Printed Weekly"

        # 2. Rich Markdown Story + Safe HTML Escaping
        rich_body = (
            "## Key Findings\n\n"
            "This lead includes **bold highlights**, *italic emphasis*, and <script>alert(1)</script>.\n\n"
            "- First verified point\n"
            "- Second **bold** point\n\n"
            "> Community reporting turns curiosity into shared memory.\n\n"
            "---"
        )
        created_rich = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "lead",
                "headline": "Campus Newsroom Upgrade",
                "byline": "Elena Brooks",
                "body": rich_body,
            },
        ).json()
        st1_id = created_rich["stories"][0]["id"]

        # 3. Section Divider
        created_sec = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "section",
                "kicker": "DESK",
                "headline": "ARTS & CULTURE",
                "subhead": "Spring gallery openings and student reviews",
                "byline": "",
                "body": "",
            },
        )
        assert created_sec.status_code == 200
        sec_story = created_sec.json()["stories"][1]
        assert sec_story["slot"] == "section"
        assert sec_story["word_count"] == 0

        # 4. Edition Media Tray: batch upload, apply-media, delete from story preserves tray, to-photo-box, permanent delete
        tray_up = client.post(
            f"/api/factories/scoop/issues/{issue_id}/media",
            data={"credit": "Press Pool"},
            files=[
                ("files", ("campus_1.png", png_photo_1, "image/png")),
                ("files", ("campus_2.png", png_photo_2, "image/png")),
            ],
        )
        assert tray_up.status_code == 200
        assets = tray_up.json()["media_assets"]
        assert len(assets) == 2
        a1, a2 = assets[0], assets[1]

        applied = client.post(
            f"/api/factories/scoop/stories/{st1_id}/apply-media",
            json={"asset_id": a1["id"]},
        )
        assert applied.status_code == 200
        applied_story = next(s for s in applied.json()["stories"] if s["id"] == st1_id)
        assert applied_story["image_url"] == a1["url"]

        # Removing image from story keeps it alive in Media Tray
        removed_from_story = client.delete(f"/api/factories/scoop/stories/{st1_id}/image")
        assert removed_from_story.status_code == 200
        assert removed_from_story.json()["image_url"] == ""
        assert client.get(a1["url"]).status_code == 200
        issue_after_remove = client.get(f"/api/factories/scoop/issues/{issue_id}").json()
        assert any(a["id"] == a1["id"] and not a["in_use"] for a in issue_after_remove["media_assets"])

        # Convert tray asset into standalone Photo Box
        to_box = client.post(
            f"/api/factories/scoop/issues/{issue_id}/media/{a2['id']}/to-photo-box",
            json={"col_span": 2},
        )
        assert to_box.status_code == 200
        assert to_box.json()["story"]["slot"] == "photo"
        assert to_box.json()["story"]["col_span"] == 2

        # Permanently delete unreferenced asset a1 from tray -> file removed
        del_a1 = client.delete(f"/api/factories/scoop/issues/{issue_id}/media/{a1['id']}")
        assert del_a1.status_code == 200
        assert client.get(a1["url"]).status_code == 404

        # 5. Check HTML, Booklet, Email & Markdown exports
        html_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html").text
        assert "data:image/png;base64," in html_out
        assert "Oakridge Student Press · Printed Weekly" in html_out
        assert "section-divider" in html_out
        assert "ARTS &amp; CULTURE" in html_out
        assert "<h3 class=\"body-subhead\">Key Findings</h3>" in html_out
        assert "<strong>bold highlights</strong>" in html_out
        assert "<em>italic emphasis</em>" in html_out
        assert "&lt;script&gt;alert(1)&lt;/script&gt;" in html_out
        assert "<script>alert(1)</script>" not in html_out
        assert '<ul class="body-list">' in html_out
        assert '<blockquote class="inline-quote">' in html_out

        booklet_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/booklet").text
        assert "Oakridge Student Press · Printed Weekly" in booklet_out
        assert "data:image/png;base64," in booklet_out

        email_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/email-html").json()["html"]
        assert "Oakridge Student Press · Printed Weekly" in email_out
        assert "ARTS &amp; CULTURE" in email_out
        assert "<strong>bold highlights</strong>" in email_out

        md_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/markdown").json()["markdown"]
        assert "Oakridge Student Press · Printed Weekly" in md_out
        assert "## [DESK] ARTS & CULTURE" in md_out

        # Duplication clones colophon & logo independently, and DELETE logo cleans up
        dup = client.post(f"/api/factories/scoop/issues/{issue_id}/duplicate")
        assert dup.status_code == 200
        dup_id = dup.json()["id"]
        assert dup.json()["colophon"] == "Oakridge Student Press · Printed Weekly"
        assert dup.json()["logo_url"] and dup.json()["logo_url"] != logo_url

        del_logo = client.delete(f"/api/factories/scoop/issues/{issue_id}/logo")
        assert del_logo.status_code == 200
        assert del_logo.json()["logo_url"] == ""
        assert client.get(dup.json()["logo_url"]).status_code == 200

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200
        assert client.delete(f"/api/factories/scoop/issues/{dup_id}").status_code == 200


def test_scoop_media_tray_refcount_delete_story_and_transfer_edge_cases(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_refcount"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_bytes = _make_png_bytes((220, 120, 40))

    with TestClient(app) as client:
        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Refcount Gazettes", "issue_label": "Vol. 9"},
        ).json()
        issue_id = issue["id"]

        st1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "lead", "headline": "First Dispatch", "body": "Lead prose."},
        ).json()["stories"][-1]
        st2 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "feature", "headline": "Second Dispatch", "body": "Feature prose."},
        ).json()["stories"][-1]
        st3 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "column", "headline": "Third Dispatch", "body": "Column prose."},
        ).json()["stories"][-1]

        # 1. Upload PNG to st1 -> asset tracked with in_use=True
        up = client.post(
            f"/api/factories/scoop/stories/{st1['id']}/image?caption=Ref+Photo",
            files={"file": ("ref.png", png_bytes, "image/png")},
        )
        assert up.status_code == 200
        asset_url = up.json()["image_url"]
        assert client.get(asset_url).status_code == 200

        iss1 = client.get(f"/api/factories/scoop/issues/{issue_id}").json()
        asset = next(a for a in iss1["media_assets"] if a["url"] == asset_url)
        assert asset["in_use"] is True

        # 2. Delete st1 -> asset remains in Media Tray with in_use=False & file preserved
        assert client.delete(f"/api/factories/scoop/stories/{st1['id']}").status_code == 200
        iss2 = client.get(f"/api/factories/scoop/issues/{issue_id}").json()
        asset2 = next(a for a in iss2["media_assets"] if a["id"] == asset["id"])
        assert asset2["in_use"] is False
        assert client.get(asset_url).status_code == 200

        # 3. Apply tray asset to st2 -> in_use flips back to True
        applied = client.post(
            f"/api/factories/scoop/stories/{st2['id']}/apply-media",
            json={"asset_id": asset["id"]},
        )
        assert applied.status_code == 200
        assert any(a["id"] == asset["id"] and a["in_use"] is True for a in applied.json()["media_assets"])

        # 4. Delete asset from Media Tray while st2 still uses it -> image file remains live
        del_tray = client.delete(f"/api/factories/scoop/issues/{issue_id}/media/{asset['id']}")
        assert del_tray.status_code == 200
        assert not any(a["id"] == asset["id"] for a in del_tray.json()["media_assets"])
        assert client.get(asset_url).status_code == 200

        # 5. Transfer (move) photo from st2 to st3 -> st2 cleared, st3 holds it
        moved = client.post(
            f"/api/factories/scoop/stories/{st2['id']}/transfer-image",
            json={"target_story_id": st3["id"], "mode": "move"},
        )
        assert moved.status_code == 200
        stories_map = {s["id"]: s for s in moved.json()["stories"]}
        assert stories_map[st2["id"]]["image_url"] == ""
        assert stories_map[st3["id"]]["image_url"] == asset_url
        assert client.get(asset_url).status_code == 200

        # 6. Delete st3 -> zero references left, file removed from disk (404)
        assert client.delete(f"/api/factories/scoop/stories/{st3['id']}").status_code == 200
        assert client.get(asset_url).status_code == 404

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_all_formats_with_mixed_photo_section_and_logo_generation(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_layouts"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_crest_gen = _make_png_bytes((20, 40, 120))
    png_crest_up = _make_png_bytes((160, 60, 30))
    png_story = _make_png_bytes((40, 140, 80))
    png_box = _make_png_bytes((120, 40, 140))

    with TestClient(app) as client:
        with database.SessionLocal() as db:
            row = db.get(AppSetting, "gemini_api_key")
            if row:
                row.value = "test-dummy-scoop-gemini-key-only"
            else:
                db.add(AppSetting(key="gemini_api_key", value="test-dummy-scoop-gemini-key-only"))
            db.commit()

        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Spectrum Press", "issue_label": "Vol. 10"},
        ).json()
        issue_id = issue["id"]

        # Section divider at position 0
        sec = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "section",
                "kicker": "SECTION",
                "headline": "FRONT SECTION",
                "subhead": "Science & Campus Reporting",
                "byline": "",
                "body": "",
            },
        )
        assert sec.status_code == 200

        # Lead story with rich markdown + image
        rich_body = (
            "## Heading\n\n"
            "Paragraph with **bold** and *italic* words.\n\n"
            "- bullet one\n\n"
            "> quote callout\n\n"
            "---"
        )
        lead_res = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "lead",
                "headline": "Quantum Lab Opens",
                "byline": "Maya Patel",
                "pull_quote": "Precision measurement invites clearer questions.",
                "body": rich_body,
            },
        ).json()
        lead_id = lead_res["stories"][-1]["id"]
        assert (
            client.post(
                f"/api/factories/scoop/stories/{lead_id}/image?caption=Lab+Optics",
                files={"file": ("lead.png", png_story, "image/png")},
            ).status_code
            == 200
        )

        # Standalone Photo Box (col_span=2)
        pbox = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/insert-photo",
            data={"kicker": "PHOTO", "caption": "Wide Horizon", "credit": "Photo Desk", "col_span": "2"},
            files={"file": ("box.png", png_box, "image/png")},
        )
        assert pbox.status_code == 200

        # Brief with page_break_before=True
        brief = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "brief", "headline": "Campus Brief", "byline": "Sam Lee", "body": "Short update."},
        ).json()["stories"][-1]
        assert (
            client.patch(
                f"/api/factories/scoop/stories/{brief['id']}",
                json={"page_break_before": True},
            ).status_code
            == 200
        )

        # AI generate-logo then replace with manual upload -> old generated logo removed
        b64_gen = base64.b64encode(png_crest_gen).decode("ascii")
        with patch(
            "app.factories.scoop.service.requests.post",
            return_value=_FakeResp(200, {"output_image": {"data": b64_gen}}),
        ):
            gen_logo = client.post(
                f"/api/factories/scoop/issues/{issue_id}/generate-logo",
                json={"custom_prompt": "Minimalist owl seal"},
            )
        assert gen_logo.status_code == 200
        gen_logo_url = gen_logo.json()["logo_url"]
        assert gen_logo_url.endswith(".png")
        assert client.get(gen_logo_url).status_code == 200

        up_logo = client.post(
            f"/api/factories/scoop/issues/{issue_id}/logo",
            files={"file": ("crest2.png", png_crest_up, "image/png")},
        )
        assert up_logo.status_code == 200
        up_logo_url = up_logo.json()["logo_url"]
        assert up_logo_url != gen_logo_url
        assert client.get(up_logo_url).status_code == 200
        assert client.get(gen_logo_url).status_code == 404

        for fmt in ("newspaper", "magazine", "newsletter"):
            assert (
                client.patch(
                    f"/api/factories/scoop/issues/{issue_id}",
                    json={"format_style": fmt},
                ).status_code
                == 200
            )
            html_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html").text
            assert "data:image/png;base64," in html_out
            assert "FRONT SECTION" in html_out
            assert "section-divider" in html_out
            assert "page-break-before" in html_out
            assert "<strong>bold</strong>" in html_out
            assert "<em>italic</em>" in html_out

            booklet_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/booklet").text
            assert "FRONT SECTION" in booklet_out
            assert "·" in booklet_out
            assert "\\u00b7" not in booklet_out
            assert "data:image/png;base64," in booklet_out

            email_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/email-html").json()["html"]
            assert "FRONT SECTION" in email_out
            assert "<strong>bold</strong>" in email_out

            md_out = client.get(f"/api/factories/scoop/issues/{issue_id}/export/markdown").json()["markdown"]
            assert "## [SECTION] FRONT SECTION" in md_out
            assert "**PHOTO**: Wide Horizon" in md_out

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_modular_refactor_imports_and_validation_guardrails(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_guardrails"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))

    from app.factories.scoop import ai_desk, constants, exporters, media, schemas, service

    # Facade compatibility & submodule exports
    assert service.IMAGE_MODEL == constants.IMAGE_MODEL
    assert service.render_issue_html is exporters.render_issue_html
    assert service.generate_story_illustration is ai_desk.generate_story_illustration
    assert service.transfer_story_image is media.transfer_story_image
    assert schemas.IssueCreateRequest is not None

    # Byline & header cleanup unit edge cases
    assert service.normalize_byline("") == "Staff Writer"
    assert service.normalize_byline("N/A") == "Staff Writer"
    assert service.normalize_byline("n/a") == "Staff Writer"
    assert service.normalize_byline("Anonymous") == "Staff Writer"
    assert service.normalize_byline("  Elena   Brooks  ") == "Elena Brooks"

    raw_essay = (
        "Name: Jordan Vega\n"
        "Period 4\n"
        "10/14/2026\n\n"
        "Solar microgrids help neighborhoods keep critical clinics powered through heatwaves."
    )
    cleaned = service.clean_classroom_header(raw_essay, student_name="Jordan Vega")
    assert cleaned.startswith("Solar microgrids")

    # Protects short essays against over-stripping (>40% safety threshold)
    tiny_essay = "Name: Sam\nShort body."
    assert service.clean_classroom_header(tiny_essay, student_name="Sam") == tiny_essay

    with TestClient(app) as client:
        iss1 = client.post("/api/factories/scoop/issues", json={"masthead": "Issue Alpha"}).json()
        iss2 = client.post("/api/factories/scoop/issues", json={"masthead": "Issue Beta"}).json()

        st1 = client.post(
            f"/api/factories/scoop/issues/{iss1['id']}/stories",
            json={"slot": "feature", "headline": "Alpha One", "body": "Body"},
        ).json()["stories"][-1]
        st2 = client.post(
            f"/api/factories/scoop/issues/{iss2['id']}/stories",
            json={"slot": "feature", "headline": "Beta One", "body": "Body"},
        ).json()["stories"][-1]

        assert (
            client.post(
                f"/api/factories/scoop/stories/{st1['id']}/image",
                files={"file": ("one.png", _make_png_bytes((50, 80, 110)), "image/png")},
            ).status_code
            == 200
        )

        # Tray asset uploaded to iss1
        tray_res = client.post(
            f"/api/factories/scoop/issues/{iss1['id']}/media",
            files=[("files", ("tray.png", _make_png_bytes((90, 90, 90)), "image/png"))],
        ).json()
        iss1_asset_id = tray_res["media_assets"][-1]["id"]

        # Guardrail HTTP assertions
        assert client.get("/api/factories/scoop/issues/999999").status_code == 404
        assert client.get("/api/factories/scoop/media/nonexistent_999.png").status_code == 404
        assert (
            client.post(
                f"/api/factories/scoop/stories/{st1['id']}/transfer-image",
                json={"target_story_id": st1["id"], "mode": "move"},
            ).status_code
            == 400
        )
        assert (
            client.post(
                f"/api/factories/scoop/stories/{st1['id']}/transfer-image",
                json={"target_story_id": st2["id"], "mode": "move"},
            ).status_code
            == 400
        )
        assert (
            client.patch(
                f"/api/factories/scoop/stories/{st1['id']}",
                json={"image_fit": "stretch"},
            ).status_code
            == 400
        )
        assert (
            client.patch(
                f"/api/factories/scoop/stories/{st1['id']}",
                json={"image_position": "diagonal"},
            ).status_code
            == 400
        )
        assert (
            client.delete(
                f"/api/factories/scoop/issues/{iss2['id']}/media/{iss1_asset_id}"
            ).status_code
            == 404
        )

        assert client.delete(f"/api/factories/scoop/issues/{iss1['id']}").status_code == 200
        assert client.delete(f"/api/factories/scoop/issues/{iss2['id']}").status_code == 200


def test_scoop_inkwell_import_hygiene_and_magazine_dateline_dropcap(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_hygiene"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))

    from app.factories.scoop import service

    # Unit checks for messy Inkwell submissions
    abi_fields = service.extract_inkwell_import_fields(
        "The Fall of the Berlin Wall: The Day Germany Became One Again\n\n"
        + "Imagine living in a city where a wall separates people from friends and family for decades across Europe. "
        + "For many citizens, daily life revolved around checkpoints, divided streets, and quiet hope.",
        raw_title="Abi",
        raw_student_name="",
    )
    assert abi_fields["headline"] == "The Fall of the Berlin Wall: The Day Germany Became One Again"
    assert abi_fields["byline"] == "Abi"
    assert abi_fields["body"].startswith("Imagine living in a city")

    marlee_fields = service.extract_inkwell_import_fields(
        "Genre #1: Expository Article\n\n"
        "“Fighting that Fight”\n\n"
        "Marlee S. E. Cardwell\n\n"
        "Today, women's rights remain one of the most closely debated topics across generations and borders, "
        "from voting protections to workplace equality and civic representation.",
        raw_title="Marlee",
        raw_student_name="",
    )
    assert marlee_fields["headline"] == "Fighting that Fight"
    assert marlee_fields["byline"] == "Marlee S. E. Cardwell"
    assert marlee_fields["body"].startswith("Today, women's rights")

    canvas_fields = service.extract_inkwell_import_fields(
        "Supercars: Why They Are So Interesting\n\n"
        "Introduction\n\n"
        "By Gavinveer Singh\n\n"
        "Supercars are engineered at the edge of aerodynamics, lightweight carbon composites, and high-revving powertrains "
        "built to turn wind-tunnel math into road-holding grip.",
        raw_title="singhgavinveer_83889_31521279_Genre 1",
        raw_student_name="",
    )
    assert canvas_fields["headline"] == "Supercars: Why They Are So Interesting"
    assert canvas_fields["byline"] == "Gavinveer Singh"
    assert canvas_fields["body"].startswith("Supercars are engineered")

    mla_fields = service.extract_inkwell_import_fields(
        "Anderson 1\n"
        "Colin Anderson\n"
        "Kristy Kokoska\n"
        "English Comp 8\n"
        "14 December 2026\n\n"
        "The Roots, Events, and Solutions to the 1994 Rwandan Genocide\n\n"
        "In just one hundred days, neighboring communities endured an unthinkable collapse of civic trust, "
        "leaving historians and legal scholars to trace how state-backed radio propaganda escalated local tensions "
        "into mass violence while international peacekeepers struggled with restricted mandates and slow diplomacy.",
        raw_title="The Roots, Events, and Solutions to the 1994 Rwandan Genocide",
        raw_student_name="Colin Anderson",
    )
    assert mla_fields["headline"] == "The Roots, Events, and Solutions to the 1994 Rwandan Genocide"
    assert mla_fields["byline"] == "Colin Anderson"
    assert mla_fields["body"].startswith("In just one hundred days")

    with TestClient(app) as client:
        with database.SessionLocal() as db:
            sub = InkwellSubmission(
                title="Marlee",
                student_name="",
                class_period="",
                assignment_name="Research Essay",
                grade_level="High School (9-12)",
                rubric_id="expository",
                rubric_name="Expository Essay",
                essay_text=(
                    "Genre #1: Expository Article\n\n"
                    "“Fighting that Fight”\n\n"
                    "Marlee S. E. Cardwell\n\n"
                    "Women's rights across nations reflect differing legal histories and civic advocacy movements "
                    "that continue reshaping public institutions around the world."
                ),
                word_count=26,
                overall_score=96.0,
                earned_points=96.0,
                max_points=100.0,
                letter_grade="A",
                summary="TEACHER RUBRIC FEEDBACK: Well researched essay; check spacing compliance.",
            )
            db.add(sub)
            db.commit()
            sub_id = sub.id

        issue = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Hygiene Magazine", "format_style": "magazine", "paper_theme": "cream"},
        ).json()
        issue_id = issue["id"]

        pulled = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories/from-inkwell",
            json={"submission_ids": [sub_id], "clean_headers": True},
        )
        assert pulled.status_code == 200
        st = pulled.json()["stories"][-1]
        assert st["headline"] == "Fighting that Fight"
        assert st["byline"] == "Marlee S. E. Cardwell"
        assert st["subhead"] == ""
        assert "Genre #1" not in st["body"]

        # Verify dateline sits outside story-body for magazine lead drop-cap export
        exp = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html")
        assert exp.status_code == 200
        html_out = exp.text
        lead_dl_pos = html_out.find('<div class="dateline-lead">Research Essay</div>')
        body_pos = html_out.find('<div class="story-body">')
        assert lead_dl_pos != -1 and body_pos != -1 and lead_dl_pos < body_pos
        assert '<div class="story-body"><p><span class="dateline">' not in html_out

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_auto_layout_keep_lead_parity_dividers_and_undo(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_scoop_autolayout"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    png_bytes = _make_png_bytes()

    with TestClient(app) as client:
        iss = client.post(
            "/api/factories/scoop/issues",
            json={"masthead": "Auto Layout Review", "format_style": "magazine", "paper_theme": "cream"},
        ).json()
        issue_id = iss["id"]

        sec1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Science", "kicker": "SCIENCE"},
        ).json()["section"]
        sec2 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/sections",
            json={"title": "Voices", "kicker": "VOICES"},
        ).json()["section"]

        # Odd-count section (sec1: 1 divider + 3 stories -> 1 anchor promoted to col_span=2)
        s_f1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "feature",
                "section_id": sec1["id"],
                "headline": "Short Feature",
                "body": "Short text body.",
                "pull_quote": "Concise insight.",
            },
        ).json()["stories"][-1]
        s_f2 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "feature",
                "section_id": sec1["id"],
                "headline": "Deep Illustrated Science Feature",
                "body": " ".join(["science"] * 120),
            },
        ).json()["stories"][-1]
        s_f3 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "column",
                "section_id": sec1["id"],
                "headline": "Side Column",
                "body": " ".join(["notes"] * 60),
            },
        ).json()["stories"][-1]
        # Stranded divider added AFTER stories in sec1
        s_div = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "section", "section_id": sec1["id"], "kicker": "SCIENCE", "headline": "SCIENCE"},
        ).json()["stories"][-1]

        # Even-count section (sec2: 2 stories -> col_span=1 each)
        s_v1 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "feature", "section_id": sec2["id"], "headline": "Voices One", "body": "First essay text."},
        ).json()["stories"][-1]
        s_v2 = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={"slot": "feature", "section_id": sec2["id"], "headline": "Voices Two", "body": "Second essay text."},
        ).json()["stories"][-1]

        # Intentional Cover Lead placed LATER in lineup to prove keep_current_lead=True preserves it & moves to #0
        s_lead = client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "lead",
                "headline": "Pinned Cover Story",
                "body": "Editorial cover prose.",
                "pull_quote": "Deliberate reading builds lasting insight.",
            },
        ).json()["stories"][-1]

        # Attach artwork to Lead, Deep Science Anchor (2-col), and Side Column (1-col floated wrongly)
        for st_obj in (s_lead, s_f2, s_f3):
            assert (
                client.post(
                    f"/api/factories/scoop/stories/{st_obj['id']}/image",
                    files={"file": ("art.png", png_bytes, "image/png")},
                ).status_code
                == 200
            )
        client.patch(f"/api/factories/scoop/stories/{s_lead['id']}", json={"image_layout": "bottom"})
        client.patch(f"/api/factories/scoop/stories/{s_f3['id']}", json={"image_layout": "float_right"})

        orig_order = [
            s["id"]
            for s in client.get(f"/api/factories/scoop/issues/{issue_id}").json()["stories"]
        ]
        assert orig_order[-1] == s_lead["id"]

        res = client.post(
            f"/api/factories/scoop/issues/{issue_id}/auto-layout",
            json={"keep_current_lead": True},
        )
        assert res.status_code == 200
        payload = res.json()
        assert payload["changed_count"] > 0
        stories_after = payload["issue"]["stories"]
        by_id = {s["id"]: s for s in stories_after}

        # Lead pinned to position 0 with banner artwork
        assert stories_after[0]["id"] == s_lead["id"]
        assert stories_after[0]["slot"] == "lead"
        assert stories_after[0]["image_layout"] == "banner"

        # Section divider pinned immediately before sec1's stories
        sec1_stories = [s for s in stories_after if s["section_id"] == sec1["id"]]
        assert sec1_stories[0]["id"] == s_div["id"]
        assert sec1_stories[1]["id"] == s_f2["id"]
        assert sec1_stories[1]["col_span"] == 2
        assert by_id[s_f3["id"]]["col_span"] == 1
        assert by_id[s_f3["id"]]["image_layout"] == "banner"
        assert by_id[s_f1["id"]]["col_span"] == 1

        # Even section stays 1-col symmetric
        assert by_id[s_v1["id"]]["col_span"] == 1
        assert by_id[s_v2["id"]]["col_span"] == 1

        # Text columns persistence (2-col and 3-col prose flow) & HTML export CSS
        p2 = client.patch(f"/api/factories/scoop/stories/{s_lead['id']}", json={"text_columns": 2})
        assert p2.status_code == 200 and p2.json()["text_columns"] == 2
        p3 = client.patch(f"/api/factories/scoop/stories/{s_v1['id']}", json={"text_columns": 3})
        assert p3.status_code == 200 and p3.json()["text_columns"] == 3

        # Magazine HTML export has distinct rule-top/bottom pull quote rule + text-cols CSS
        exp_html = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html").text
        assert ".edition-magazine .pull-quote {" in exp_html
        assert ".story.text-cols-2:not(.has-float-fig) .story-body" in exp_html
        assert ".story.text-cols-3:not(.has-float-fig) .story-body" in exp_html
        assert "text-cols-2" in exp_html
        assert "text-cols-3" in exp_html

        # Restore exact layout via undo endpoint
        restored = client.post(
            f"/api/factories/scoop/issues/{issue_id}/restore-layout",
            json={"stories": payload["previous_snapshot"]},
        )
        assert restored.status_code == 200
        restored_order = [s["id"] for s in restored.json()["stories"]]
        assert restored_order == orig_order
        restored_by_id = {s["id"]: s for s in restored.json()["stories"]}
        assert restored_by_id[s_lead["id"]]["image_layout"] == "bottom"
        assert restored_by_id[s_f3["id"]]["image_layout"] == "float_right"
        assert restored_by_id[s_f2["id"]]["col_span"] == 1

        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200


def test_scoop_magazine_cover_mode_upload_flatplan_and_exports():
    with TestClient(app) as client:
        created = client.post(
            "/api/factories/scoop/issues",
            json={
                "masthead": "The Winter Review",
                "tagline": "Cover Mode Dispatch",
                "issue_label": "No. 4",
                "format_style": "magazine",
                "paper_theme": "cream",
            },
        )
        assert created.status_code == 200
        issue_id = created.json()["id"]

        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "lead",
                "kicker": "COVER FEATURE",
                "headline": "Slow Optics in a Hurried Century",
                "subhead": "Long-exposure thinking across craft and science.",
                "body": "Paragraph one explores deep focus.\n\nParagraph two tests cover page layout.",
            },
        )
        client.post(
            f"/api/factories/scoop/issues/{issue_id}/stories",
            json={
                "slot": "feature",
                "kicker": "FIELD NOTE",
                "headline": "Glassblowing at Midnight",
                "body": "Inside the furnace studio.",
            },
        )

        # Baseline outline without cover starts first story on Page 1
        base_outline = client.get(f"/api/factories/scoop/issues/{issue_id}/outline").json()
        assert base_outline["cover_page_enabled"] is False
        assert base_outline["sections"][0]["stories"][0]["start_page"] == 1

        # Enable cover mode and save custom teaser lines
        patched = client.patch(
            f"/api/factories/scoop/issues/{issue_id}",
            json={
                "cover_page_enabled": True,
                "cover_teasers": [
                    {"kicker": "FEATURE", "headline": "Glassblowing at Midnight"},
                    {"kicker": "ARCHIVE", "headline": "Letters from 1928"},
                ],
            },
        )
        assert patched.status_code == 200
        issue_data = patched.json()
        assert issue_data["cover_page_enabled"] is True
        assert len(issue_data["cover_teasers"]) == 2
        assert issue_data["cover_teasers"][1]["headline"] == "Letters from 1928"

        # Upload dedicated front cover art
        buf = io.BytesIO()
        Image.new("RGB", (64, 48), color=(42, 95, 130)).save(buf, format="PNG")
        up = client.post(
            f"/api/factories/scoop/issues/{issue_id}/cover-image",
            files={"file": ("cover.png", buf.getvalue(), "image/png")},
        )
        assert up.status_code == 200
        assert up.json()["cover_image_url"].startswith("/api/factories/scoop/media/")

        # Outline now reserves Page 1 for Front Cover and shifts stories to Page 2+
        cover_outline = client.get(f"/api/factories/scoop/issues/{issue_id}/outline").json()
        assert cover_outline["cover_page_enabled"] is True
        assert cover_outline["sections"][0]["stories"][0]["start_page"] >= 2

        # HTML print export includes full cover section & custom teaser lines
        exp_html = client.get(f"/api/factories/scoop/issues/{issue_id}/export/html?embed_images=false").text
        assert 'data-scoop-cover-page="true"' in exp_html
        assert "Letters from 1928" in exp_html
        assert "inside-masthead" in exp_html

        # 2-up booklet export embeds cover_page_enabled payload
        bk_html = client.get(f"/api/factories/scoop/issues/{issue_id}/export/booklet").text
        assert '"cover_page_enabled": true' in bk_html
        assert "Letters from 1928" in bk_html

        # Duplicating preserves cover settings and clones dedicated cover art
        dup = client.post(f"/api/factories/scoop/issues/{issue_id}/duplicate")
        assert dup.status_code == 200
        dup_data = dup.json()
        assert dup_data["cover_page_enabled"] is True
        assert dup_data["cover_image_url"].startswith("/api/factories/scoop/media/")
        assert dup_data["cover_image_url"] != up.json()["cover_image_url"]

        # Remove dedicated cover image cleanly
        rem = client.delete(f"/api/factories/scoop/issues/{issue_id}/cover-image")
        assert rem.status_code == 200
        assert rem.json()["cover_image_url"] == ""

        assert client.delete(f"/api/factories/scoop/issues/{dup_data['id']}").status_code == 200
        assert client.delete(f"/api/factories/scoop/issues/{issue_id}").status_code == 200
