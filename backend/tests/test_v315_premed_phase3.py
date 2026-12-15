"""Verification suite for Phase 3 Pre-Med & Clinical Science: MCAT Mental Math, MMI Bioethics, Passage Generator & Labeled Inkwell Pre-Med Rubrics."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v315_premed_phase3.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_mcat_mental_math_mmi_passage_gen_and_inkwell_premed_rubrics():
    with TestClient(app) as client:
        # 1. MCAT curriculum includes 12 mental math drills and 6 bioethics MMI stations
        curr = client.get("/api/factories/mcat/curriculum").json()
        assert len(curr["mental_math_drills"]) == 12
        assert len(curr["mmi_cases"]) == 6
        assert all("correct_index" not in d for d in curr["mental_math_drills"])

        # 2. Check no-calculator mental math endpoint
        ok_math = client.post(
            "/api/factories/mcat/labs/mental-math/check",
            json={"drill_id": "mm-01", "selected_index": 1},
        )
        assert ok_math.status_code == 200
        assert ok_math.json()["is_correct"] is True
        assert "5 − log10(3.2)" in ok_math.json()["shortcut_steps"]

        bad_math = client.post(
            "/api/factories/mcat/labs/mental-math/check",
            json={"drill_id": "mm-01", "selected_index": 0},
        ).json()
        assert bad_math["is_correct"] is False
        assert bad_math["correct_index"] == 1

        # 3. MMI Bioethics evaluation rewards 4-pillar & empathetic framing over thin/dismissive answers
        weak = client.post(
            "/api/factories/mcat/mmi/evaluate",
            json={"case_id": "mmi_refusal_transfusion", "response_text": "Wait until unconscious and force them.", "use_ai": False},
        ).json()
        strong = client.post(
            "/api/factories/mcat/mmi/evaluate",
            json={
                "case_id": "mmi_refusal_transfusion",
                "response_text": (
                    "First, I would privately assess decision-making capacity to ensure she understands and appreciates the lethal risk. "
                    "Once capacity is confirmed, patient Autonomy requires honoring her explicit refusal directive even if she loses consciousness—never waiting until she passes out. "
                    "I would pursue Beneficence within consent boundaries using IV fluids, TXA, cell salvage if permitted, and urgent surgical control, while compassionately validating the spouse's fear."
                ),
                "use_ai": False,
            },
        ).json()
        assert strong["score_100"] > weak["score_100"]
        assert strong["band"] == "Admissions-Ready"
        assert "Autonomy" in strong["pillars_covered"]

        # 4. On-demand experimental passage generator covers all 4 sections cleanly
        for sec in ("cpbs", "bbls", "psbb", "cars"):
            gen = client.post(
                "/api/factories/mcat/passage/generate",
                json={"section_id": sec, "use_ai": False},
            )
            assert gen.status_code == 200
            gdata = gen.json()
            assert gdata["section_id"] == sec
            assert len(gdata["data_table"]["rows"]) >= 2
            assert len(gdata["questions"]) == 3

        # 5. Inkwell seeds 3 clearly labeled Pre-Med / Medical School rubrics and grades a Personal Statement
        rubrics = client.get("/api/factories/inkwell/rubrics").json()
        premed = [r for r in rubrics if str(r["id"]).startswith("premed_")]
        assert {r["id"] for r in premed} == {"premed_amcas_ps", "premed_secondary_mme", "premed_research_abstract"}
        for r in premed:
            assert r["rubric_type"] == "Pre-Med & Medical School"
            assert r["grade_level"] == "Pre-Med / Medical School Admissions"
            assert r["name"].startswith("Pre-Med · ")

        grade = client.post(
            "/api/factories/inkwell/grade",
            json={
                "title": "Hands at the Bedside: Why Medicine",
                "student_name": "Alex Chen",
                "rubric_id": "premed_amcas_ps",
                "grade_level": "Pre-Med / Medical School Admissions",
                "essay_text": (
                    "When Mrs. Alvarez arrived in our free clinic complaining of worsening shortness of breath, I expected a textbook inhaler refill. "
                    "Instead, holding the cracked peak-flow meter between both hands, she whispered that two canceled bus lines kept her from refilling budesonide for weeks. "
                    "Listening carefully taught me that clinical physiology is inseparable from trust and structural access. Working alongside our nurse coordinator, "
                    "we arranged 90-day mail delivery and practiced teach-back inhaler steps until her posture relaxed. Months later in our biochemistry bench lab, "
                    "even pipetting airway cytokines felt newly grounded: every mechanism matters most when translated patiently for a real human being."
                ),
                "use_ai": False,
            },
        )
        assert grade.status_code == 200
        assert grade.json()["rubric_id"] == "premed_amcas_ps"
