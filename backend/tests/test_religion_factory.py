"""Tests for Comparative Religion & World Traditions factory (CogWorks v2.6.0 Full 16-Worldview Matrix)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.factories.religion.data import RELIGION_SRS_CARDS
from app.factories.religion.playbook import render_religion_playbook_html
from app.main import app


def test_religion_curriculum_and_suite_parity():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert tuple(int(p) for p in suite["suite"]["version"].split(".")) >= (2, 6, 0)
        assert len(suite["factories"]) >= 35
        lore_count = sum(1 for f in suite["factories"] if f["wing"] == "lore")
        forge_count = sum(1 for f in suite["factories"] if f["wing"] == "forge")
        missions_count = sum(1 for f in suite["factories"] if f["wing"] == "missions")
        assert lore_count >= 27 and forge_count >= 9 and missions_count >= 3

        rel_spec = next(f for f in suite["factories"] if f["id"] == "religion")
        assert rel_spec["status"] == "active"
        assert rel_spec["wing"] == "lore"
        assert rel_spec["metrics"]["total_cards"] == 24

        curr = client.get("/api/factories/religion/curriculum").json()
        assert curr["factory_id"] == "religion"
        assert len(curr["units"]) == 7
        assert len(curr["labs"]) == 7
        assert len(curr["quiz_questions"]) == 16
        assert len(curr["rubric_challenges"]) == 6
        assert len(curr["atlas"]["traditions"]) == 16
        assert len(curr["atlas"]["thinkers"]) == 17
        assert len(curr["atlas"]["philosophy_of_religion"]) == 6
        assert len(curr["atlas"]["library"]) >= 16
        assert len(curr["atlas"]["mechanisms"]) == 8
        assert len(curr["glossary"]) == 24

        assert any(t["id"] == "latter_day_saints" and t["interactive"] is True for t in curr["atlas"]["traditions"])
        assert any("Joseph Smith" in th["name"] for th in curr["atlas"]["thinkers"])
        for tr in curr["atlas"]["traditions"]:
            assert tr["interactive"] is True
            assert len(tr["reading_ladder"]) == 3
            assert len(tr["influencers"]) >= 2


def test_religion_engines_quiz_and_playbook():
    with TestClient(app) as client:
        lin = client.post(
            "/api/factories/religion/analyze/lineage",
            json={"era_year": 2026, "focus_trunk": "all"},
        )
        assert lin.status_code == 200
        l_body = lin.json()
        assert l_body["active_branch_count"] >= 20
        assert len(l_body["syncretism_edges"]) >= 4
        assert l_body["active_event"] is not None
        assert any(n["id"] == "lds-restoration" for n in l_body["visible_nodes"])

        fw = client.post(
            "/api/factories/religion/analyze/framework",
            json={"tradition_ids": ["latter_day_saints", "jainism", "effective_altruism"], "dilemma_id": "nonhuman_minds"},
        )
        assert fw.status_code == 200
        f_body = fw.json()
        assert len(f_body["compared"]) == 3
        assert len(f_body["all_traditions"]) == 16
        assert len(f_body["all_dilemmas"]) == 9
        assert len(f_body["axes_meta"]) == 6
        lds_entry = next(x for x in f_body["compared"] if x["id"] == "latter_day_saints")
        assert lds_entry["dilemma_axiom"]

        # Backward compatibility aliases for stoic_secular & mormonism
        alias_fw = client.post(
            "/api/factories/religion/analyze/framework",
            json={"tradition_ids": ["judaism", "mormonism", "stoic_secular"], "dilemma_id": "first_cause"},
        )
        assert alias_fw.status_code == 200
        comp_ids = {c["id"] for c in alias_fw.json()["compared"]}
        assert {"judaism", "latter_day_saints", "stoicism"} <= comp_ids

        mt_sync = client.post(
            "/api/factories/religion/analyze/mindtech",
            json={"mode": "synchrony", "coupling_k": 2.1, "ritual_cost": 65, "free_rider_temptation": 75},
        )
        assert mt_sync.status_code == 200
        ms_body = mt_sync.json()
        assert ms_body["final_synchrony_r"] >= 0.7
        assert ms_body["cooperation_stability"] >= 60.0

        mt_mind = client.post(
            "/api/factories/religion/analyze/mindtech",
            json={"mode": "mindtech", "breath_bpm": 6.0, "attention_anchor": 85, "practice_preset": "nondual"},
        )
        assert mt_mind.status_code == 200
        assert mt_mind.json()["vagal_coherence"] > 90.0

        chk = client.post(
            "/api/factories/religion/quiz/check",
            json={"question_id": "rel-q11", "selected_index": 1},
        )
        assert chk.status_code == 200
        assert chk.json()["correct"] is True

        pb = client.get("/api/suite/factories/religion/playbook")
        assert pb.status_code == 200
        assert "16-Worldview Matrix" in pb.text
        assert "Latter-day Saints" in pb.text

    assert len(RELIGION_SRS_CARDS) == 24
    doc = render_religion_playbook_html()
    assert "<!doctype html>" in doc.lower()
