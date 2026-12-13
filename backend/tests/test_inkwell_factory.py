"""Tests for the Inkwell Writing Lab Knowledge Factory."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_inkwell.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.inkwell.service import (  # noqa: E402
    _AI_PHRASE_MARKERS,
    _detect_essay_header_meta,
    compute_stylometrics,
)
from app.main import app  # noqa: E402


def test_stylometrics_and_header_detection():
    assert len(_AI_PHRASE_MARKERS) >= 20
    advanced_text = (
        "In today's fast-paced world, it is important to note that socioeconomic stratification delineates institutional resilience across metropolitan districts. "
        "Furthermore, multifaceted infrastructural paradigms facilitate equitable pedagogical methodologies throughout contemporary academic environments. "
        "Moreover, researchers must delve into the nuanced tapestry of civic transformation when evaluating long-term administrative interventions."
    )
    stylo = compute_stylometrics(advanced_text, grade_level="Elementary (K-5)")
    assert len(stylo["ai_phrase_hits"]) >= 3
    assert "grade_mismatch_note" in stylo and stylo["grade_mismatch_note"]

    header_sample = (
        "Student Name: Maya Lin\n"
        "Period 3\n"
        "Urban Heat Solutions\n\n"
        "Trees shade asphalt corridors efficiently."
    )
    meta = _detect_essay_header_meta(header_sample)
    assert meta["detected_student"] == "Maya Lin"
    assert "3" in meta["detected_class_period"]


def test_inkwell_rubrics_assignments_grading_and_insights():
    with TestClient(app) as client:
        rubs = client.get("/api/factories/inkwell/rubrics")
        assert rubs.status_code == 200
        r_list = rubs.json()
        assert len(r_list) >= 3
        exp = next(r for r in r_list if r["id"] == "expository")
        assert exp["total_points"] == 125.0

        # Create & edit custom rubric
        cr = client.post(
            "/api/factories/inkwell/rubrics",
            json={
                "name": "Quick Lab Rubric",
                "rubric_type": "Custom",
                "grade_level": "High School",
                "criteria": [
                    {"name": "Claim", "max_points": 50, "description": "Arguable thesis"},
                    {"name": "Support", "max_points": 50, "description": "Quoted evidence"},
                ],
            },
        )
        assert cr.status_code == 200
        custom_id = cr.json()["id"]
        upd_r = client.put(
            f"/api/factories/inkwell/rubrics/{custom_id}",
            json={
                "name": "Quick Lab Rubric v2",
                "criteria": [
                    {"name": "Claim", "max_points": 40, "description": "Arguable thesis"},
                    {"name": "Support", "max_points": 60, "description": "Quoted evidence"},
                ],
            },
        )
        assert upd_r.status_code == 200
        assert upd_r.json()["name"] == "Quick Lab Rubric v2"

        # Create, update, and verify assignment
        asgn = client.post(
            "/api/factories/inkwell/assignments",
            json={
                "name": "Urban Heat Essay",
                "rubric_id": "expository",
                "grade_level": "High School",
                "class_period": "Period 2",
                "prompt_text": "Explain urban canopy cooling.",
            },
        )
        assert asgn.status_code == 200
        asgn_id = asgn.json()["id"]

        upd_a = client.put(
            f"/api/factories/inkwell/assignments/{asgn_id}",
            json={"name": "Urban Heat Final Essay", "class_period": "Period 2"},
        )
        assert upd_a.status_code == 200
        assert upd_a.json()["name"] == "Urban Heat Final Essay"

        # Upload .txt extract with header metadata
        raw_upload = b"Name: Jordan Patel\nPeriod 2\nDraft Essay\n\nAlthough roofs help, street trees cool cities faster because shade blocks heat."
        up = client.post(
            "/api/factories/inkwell/extract-file",
            files={"file": ("draft.txt", raw_upload, "text/plain")},
        )
        assert up.status_code == 200
        assert "street trees" in up.json()["text"]
        assert up.json()["detected_student"] == "Jordan Patel"
        assert "2" in up.json()["detected_class_period"]

        # Grade essay
        essay_body = (
            "Although reflective roofs lower building temperatures, planting continuous urban tree canopy reduces neighborhood heat stress far better because shade prevents concrete from storing solar energy. "
            "Dark asphalt radiates stored heat through the night. For example, shaded corridors stay cooler after dusk.\n\n"
            "Admittedly trees take years to mature. Yet cities need resilient street shade now."
        )
        graded = client.post(
            "/api/factories/inkwell/grade",
            json={
                "title": "Urban Canopy Resilience",
                "student_name": "Jordan Patel",
                "canvas_student_id": "SIS-9042",
                "class_period": "Period 2",
                "assignment_id": asgn_id,
                "rubric_id": "expository",
                "essay_text": essay_body,
                "force_local": True,
            },
        )
        assert graded.status_code == 200
        sub = graded.json()
        sub_id = sub["id"]
        assert sub["overall_score"] > 0
        assert sub["canvas_student_id"] == "SIS-9042"
        assert len(sub["criteria_scores"]) == 6
        assert "stylometrics" in sub["ai_check"]

        # Standalone AI Usage Odds re-run
        ai_res = client.post(
            "/api/factories/inkwell/ai-check",
            json={
                "essay_text": essay_body,
                "grade_level": "High School",
                "submission_id": sub_id,
            },
        )
        assert ai_res.status_code == 200
        assert ai_res.json()["risk_level"] in {"Low", "Moderate", "Elevated", "High"}

        # Manual override
        first_crit = dict(sub["criteria_scores"][0], score=sub["criteria_scores"][0]["max_points"])
        new_scores = [first_crit] + sub["criteria_scores"][1:]
        ov = client.put(f"/api/factories/inkwell/submissions/{sub_id}/scores", json={"criteria_scores": new_scores})
        assert ov.status_code == 200
        assert ov.json()["is_reviewed"] is True

        # Dual-judge calibration (upgraded Credenza schema)
        dj = client.post(f"/api/factories/inkwell/submissions/{sub_id}/dual-judge")
        assert dj.status_code == 200
        dj_report = dj.json()["dual_judge"]
        assert len(dj_report["criteria_diffs"]) == 6
        assert "overall_diff_pct" in dj_report

        # Scoped insights + structured Lesson plan + Playbook
        ins = client.get(f"/api/factories/inkwell/insights?scope=assignment&assignment_id={asgn_id}")
        assert ins.status_code == 200
        ins_data = ins.json()
        assert ins_data["submission_count"] >= 1
        assert len(ins_data["distribution"]) == 10
        assert ins_data["dual_judge_rollup"]["calibrated_count"] >= 1

        lp = client.post(
            "/api/factories/inkwell/lesson-plan",
            json={"scope": "assignment", "assignment_id": asgn_id, "focus_criterion": "IDEAS", "grade_level": "High School"},
        )
        assert lp.status_code == 200
        lp_data = lp.json()
        assert "IDEAS" in lp_data["plan_markdown"]
        assert isinstance(lp_data["focus_on"], list) and len(lp_data["focus_on"]) >= 1
        assert isinstance(lp_data["spend_less_time_on"], list)

        # Archive & unarchive assignment
        arch = client.put(f"/api/factories/inkwell/assignments/{asgn_id}/archive", json={"archived": True})
        assert arch.status_code == 200
        assert arch.json()["is_archived"] is True

        pb = client.get("/api/suite/factories/inkwell/playbook")
        assert pb.status_code == 200
        assert "Inkwell Writing" in pb.text


def test_inkwell_multi_image_and_multi_file_extract(monkeypatch):
    import json
    from app.factories.inkwell import service as inkwell_service

    captured: list[tuple[str, str]] = []

    def fake_multi(db, system_prompt, user_prompt, attachments, temperature=0.1, timeout=120):
        captured.extend((label, mime) for label, mime, _ in attachments)
        payload = {
            "text": (
                "Urban tree canopies absorb solar radiation before concrete stores it.\n\n"
                "Paragraph two continues smoothly from page two across page three and four."
            ),
            "detected_student": "Maya Lin",
            "detected_class_period": "Period 4",
            "detected_title": "Canopy Cooling Across Four Pages",
        }
        return json.dumps(payload), "mock-vision"

    monkeypatch.setattr(inkwell_service, "generate_multimodal_multi_text", fake_multi)

    with TestClient(app) as client:
        # 1) 4-image single essay upload
        imgs = [
            ("files", (f"page-{i}.png", b"\x89PNG\r\n\x1a\nfake", "image/png"))
            for i in range(1, 5)
        ]
        res_img = client.post("/api/factories/inkwell/extract-files", files=imgs)
        assert res_img.status_code == 200
        body = res_img.json()
        assert body["page_count"] == 4
        assert body["source_type"] == "multi_image"
        assert body["filenames"] == ["page-1.png", "page-2.png", "page-3.png", "page-4.png"]
        assert body["detected_student"] == "Maya Lin"
        assert "4" in body["detected_class_period"]
        assert "Canopy Cooling" in body["detected_title"]
        assert len(body["pages"]) == 4
        assert captured == [
            ("page-1.png", "image/png"),
            ("page-2.png", "image/png"),
            ("page-3.png", "image/png"),
            ("page-4.png", "image/png"),
        ]

        # 2) 3-part .txt upload combined in order
        txts = [
            ("files", ("part1.txt", b"Name: Sam Rivera\nPeriod 3\n\nFirst paragraph from page one.", "text/plain")),
            ("files", ("part2.txt", b"Second paragraph from page two.", "text/plain")),
            ("files", ("part3.txt", b"Closing conclusion from page three.", "text/plain")),
        ]
        res_txt = client.post("/api/factories/inkwell/extract-files", files=txts)
        assert res_txt.status_code == 200
        txt_body = res_txt.json()
        assert txt_body["page_count"] == 3
        assert txt_body["source_type"] == "multi_file"
        assert "First paragraph" in txt_body["text"]
        assert "Closing conclusion" in txt_body["text"]
        assert txt_body["detected_student"] == "Sam Rivera"

        # 3) >12 files limit rejected
        too_many = [("files", (f"p{i}.txt", b"hello", "text/plain")) for i in range(13)]
        res_err = client.post("/api/factories/inkwell/extract-files", files=too_many)
        assert res_err.status_code == 400


def test_vision_image_prep_and_ollama_multipage_recovery(monkeypatch):
    import io
    import json
    from PIL import Image
    from app.core import ai_engine
    from app.database import SessionLocal

    # 1) Large 2400x1800 PNG should downscale to JPEG with max dimension <= 1600
    buf = io.BytesIO()
    Image.new("RGB", (2400, 1800), color=(245, 245, 240)).save(buf, format="PNG")
    prep_bytes, prep_mime = ai_engine._prepare_image_for_vision(buf.getvalue(), "image/png", max_dim=1600)
    assert prep_mime == "image/jpeg"
    with Image.open(io.BytesIO(prep_bytes)) as resized:
        assert max(resized.size) <= 1600
        assert resized.size == (1600, 1200)

    # Corrupt/non-image bytes pass through safely
    bad_bytes, bad_mime = ai_engine._prepare_image_for_vision(b"not-an-image", "image/png")
    assert bad_bytes == b"not-an-image" and bad_mime == "image/png"
    pdf_bytes, pdf_mime = ai_engine._prepare_image_for_vision(b"%PDF-1.4", "application/pdf")
    assert pdf_bytes == b"%PDF-1.4" and pdf_mime == "application/pdf"

    # 2) Literal unescaped newlines inside JSON string recover via strict=False
    raw_unescaped = '{"text": "Paragraph one.\n\nParagraph two.", "detected_student": "Alex Kim", "detected_class_period": "Period 2", "detected_title": "Forests"}'
    parsed = ai_engine._extract_json_block(raw_unescaped)
    assert parsed is not None
    assert "Paragraph one.\n\nParagraph two." in parsed["text"]
    assert parsed["detected_student"] == "Alex Kim"

    # 3) Ollama multi-page loop sends single-page prompt per image and stitches malformed JSON cleanly
    prompts_seen: list[str] = []

    class _FakeResp:
        def __init__(self, status_code: int, payload: dict):
            self.status_code = status_code
            self._payload = payload
            self.text = json.dumps(payload)

        def json(self):
            return self._payload

    def fake_post(url, json=None, timeout=120, **kwargs):
        msgs = (json or {}).get("messages") or []
        prompts_seen.append(str(msgs[-1]["content"]))
        if len(prompts_seen) == 1:
            content = '```json\n{"text": "Opening paragraph.\nSecond line on page 1.", "detected_student": "Mia Patel", "detected_class_period": "Period 5", "detected_title": "Green Streets"}\n```'
        else:
            content = '```json\n{"text": "Closing paragraph from page 2."}\n```'
        return _FakeResp(200, {"message": {"content": content}})

    monkeypatch.setattr(ai_engine.requests, "post", fake_post)
    monkeypatch.setattr(
        ai_engine,
        "get_ai_config",
        lambda db, include_secret=True: {
            "provider_mode": "ollama",
            "ollama_url": "http://127.0.0.1:11434",
            "ollama_model": "gemma4:e4b",
            "gemini_api_key": "",
            "gemini_model": "gemini-4-hydrogen",
        },
    )

    with SessionLocal() as db:
        out_raw, model_used = ai_engine.generate_multimodal_multi_text(
            db,
            "System",
            "User",
            [("p1.jfif", "image/jpeg", buf.getvalue()), ("p2.png", "image/png", buf.getvalue())],
        )
    assert model_used == "ollama/gemma4:e4b"
    out = json.loads(out_raw)
    assert "Opening paragraph." in out["text"]
    assert "Closing paragraph from page 2." in out["text"]
    assert out["detected_student"] == "Mia Patel"
    assert len(prompts_seen) == 2
    assert "Page 1 of 2" in prompts_seen[0] and "Do not invent other pages" not in prompts_seen[0]
    assert "Page 2 of 2" in prompts_seen[1] and "Do not invent other pages" in prompts_seen[1]


def test_middle_school_default_grade_level():
    from app.factories.inkwell.service import _EXPECTED_GRADE_CEILING

    assert _EXPECTED_GRADE_CEILING["Middle School (6-8)"] == 9.5

    with TestClient(app) as client:
        rubs = client.get("/api/factories/inkwell/rubrics").json()
        exp = next(r for r in rubs if r["id"] == "expository")
        assert exp["grade_level"] == "Middle School (6-8)"

        cr = client.post(
            "/api/factories/inkwell/rubrics",
            json={
                "name": "Default Grade Check Rubric",
                "criteria": [{"name": "Focus", "max_points": 50, "description": "Clear thesis"}],
            },
        )
        assert cr.status_code == 200
        assert cr.json()["grade_level"] == "Middle School (6-8)"

        asgn = client.post(
            "/api/factories/inkwell/assignments",
            json={"name": "Default Grade Check Assignment", "rubric_id": "expository"},
        )
        assert asgn.status_code == 200
        assert asgn.json()["grade_level"] == "Middle School (6-8)"
