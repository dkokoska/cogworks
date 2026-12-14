"""Verification suite for CogWorks v2.13.0 World History/Law (lawhist) & Linguistics/Visual Architecture (lingart)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v213.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_lawhist_curriculum_voting_checks_coase_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/lawhist/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        # 1) Voting Spoiler Effect & Condorcet Cycle
        spoiler = client.post("/api/factories/lawhist/labs/voting", json={"preset": "spoiler_effect"}).json()
        assert spoiler["plurality_winner"] == "A"
        assert spoiler["condorcet_winner"] == "B"
        assert spoiler["spoiler_detected"] is True

        cycle = client.post("/api/factories/lawhist/labs/voting", json={"preset": "condorcet_cycle"}).json()
        assert cycle["has_cycle"] is True
        assert cycle["condorcet_winner"] is None

        # 2) Constitutional Checks vs Autocracy
        pres = client.post(
            "/api/factories/lawhist/labs/checks",
            json={"system_type": "presidential", "bill_type": "rights_curtailment", "bicameral": True, "independent_judiciary": True},
        ).json()
        assert pres["bill_outcome"] == "Struck Down by Judiciary"
        assert pres["rule_of_law_index"] >= 80

        auto = client.post(
            "/api/factories/lawhist/labs/checks",
            json={"system_type": "autocracy", "bill_type": "rights_curtailment"},
        ).json()
        assert auto["bill_outcome"] == "Decreed Unilaterally"
        assert auto["rule_of_law_index"] < 30

        # 3) Coase Invariance ($0 friction) vs High Friction ($65) & 100-yr Institutions
        c_polluter = client.post(
            "/api/factories/lawhist/labs/institutions",
            json={"mode": "coase", "tx_cost": 0.0, "entitlement": "polluter_right"},
        ).json()
        c_victim = client.post(
            "/api/factories/lawhist/labs/institutions",
            json={"mode": "coase", "tx_cost": 0.0, "entitlement": "victim_right"},
        ).json()
        assert c_polluter["actual_outcome"] == "Install Filter"
        assert c_victim["actual_outcome"] == "Install Filter"

        c_blocked = client.post(
            "/api/factories/lawhist/labs/institutions",
            json={"mode": "coase", "tx_cost": 65.0, "entitlement": "polluter_right"},
        ).json()
        assert c_blocked["coase_efficiency_achieved"] is False

        inst_inc = client.post(
            "/api/factories/lawhist/labs/institutions",
            json={"mode": "institutions", "property_security": 0.9, "broad_access": 0.9, "elite_extraction": 0.1},
        ).json()
        inst_ext = client.post(
            "/api/factories/lawhist/labs/institutions",
            json={"mode": "institutions", "property_security": 0.2, "broad_access": 0.2, "elite_extraction": 0.8},
        ).json()
        assert inst_inc["final_gdp_index"] > inst_ext["final_gdp_index"]

        # 4) Quiz & Playbook
        q = client.post("/api/factories/lawhist/quiz/check", json={"question_id": "lh-q05", "selected_index": 1})
        assert q.status_code == 200 and q.json()["correct"] is True
        pb = client.get("/api/factories/lawhist/playbook")
        assert pb.status_code == 200 and "World History, Law" in pb.text


def test_lingart_curriculum_phonetics_syntax_visual_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/lingart/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        # 1) Acoustic Phonetics & Grimm's Law
        ph = client.post(
            "/api/factories/lingart/labs/phonetics",
            json={"f1_hz": 290.0, "f2_hz": 2260.0, "rounded": False, "cognate_id": "pater"},
        ).json()
        assert ph["nearest_ipa"] == "/i/"
        assert "father" in ph["cognate"]["english"]

        # 2) Syntax Trees Structural Ambiguity
        syn_a = client.post("/api/factories/lingart/labs/syntax", json={"sentence_id": "telescope", "interpretation": "A"}).json()
        syn_b = client.post("/api/factories/lingart/labs/syntax", json={"sentence_id": "telescope", "interpretation": "B"}).json()
        assert syn_a["meaning"] != syn_b["meaning"]
        assert len(syn_a["nodes"]) >= 5 and len(syn_b["edges"]) >= 5

        # 3) Arch Statics & Linear Perspective
        lintel = client.post(
            "/api/factories/lingart/labs/visual",
            json={"mode": "arch", "structure_type": "lintel", "span_m": 16.0, "load_kn_m": 40.0},
        ).json()
        gothic_tall = client.post(
            "/api/factories/lingart/labs/visual",
            json={"mode": "arch", "structure_type": "pointed_gothic", "span_m": 16.0, "rise_m": 12.0, "load_kn_m": 40.0},
        ).json()
        gothic_low = client.post(
            "/api/factories/lingart/labs/visual",
            json={"mode": "arch", "structure_type": "pointed_gothic", "span_m": 16.0, "rise_m": 4.0, "load_kn_m": 40.0},
        ).json()
        assert lintel["tensile_stress_index"] > 50.0
        assert gothic_tall["horizontal_thrust_kn"] < gothic_low["horizontal_thrust_kn"]

        persp = client.post(
            "/api/factories/lingart/labs/visual",
            json={"mode": "perspective", "horizon_y": 0.45, "vanishing_x": 0.50, "harmony": "triadic"},
        ).json()
        assert abs(persp["golden_ratio"] - 1.618034) < 0.001
        assert len(persp["palette"]) == 4

        # 4) Quiz & Playbook
        q = client.post("/api/factories/lingart/quiz/check", json={"question_id": "la-q05", "selected_index": 1})
        assert q.status_code == 200 and q.json()["correct"] is True
        pb = client.get("/api/factories/lingart/playbook")
        assert pb.status_code == 200 and "Visual Architecture" in pb.text
