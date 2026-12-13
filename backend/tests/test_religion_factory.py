"""Tests for Comparative Religion & World Traditions factory (CogWorks v2.6.0 Deep & Wide)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.factories.religion.data import RELIGION_SRS_CARDS
from app.factories.religion.playbook import render_religion_playbook_html
from app.main import app


def test_religion_curriculum_and_suite_parity():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == "2.6.0"
        assert len(suite["factories"]) == 35
        lore_count = sum(1 for f in suite["factories"] if f["wing"] == "lore")
        wield_count = sum(1 for f in suite["factories"] if f["wing"] == "wield")
        assert lore_count == 28 and wield_count == 7

        rel_spec = next(f for f in suite["factories"] if f["id"] == "religion")
        assert rel_spec["status"] == "active"
        assert rel_spec["wing"] == "lore"
        assert rel_spec["metrics"]["total_cards"] == 24

        curr = client.get("/api/factories/religion/curriculum").json()
        assert curr["factory_id"] == "religion"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 6
        assert len(curr["quiz_questions"]) == 10
        assert len(curr["rubric_challenges"]) == 4
        assert len(curr["atlas"]["traditions"]) == 15
        assert len(curr["atlas"]["thinkers"]) == 16
        assert len(curr["atlas"]["philosophy_of_religion"]) == 6
        assert len(curr["atlas"]["library"]) >= 12
        assert len(curr["atlas"]["mechanisms"]) == 8
        assert len(curr["glossary"]) == 20

        for tr in curr["atlas"]["traditions"]:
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
        assert l_body["active_branch_count"] >= 15
        assert l_body["active_event"] is not None

        fw = client.post(
            "/api/factories/religion/analyze/framework",
            json={"tradition_ids": ["stoicism", "humanism", "effective_altruism"], "dilemma_id": "wealth_and_interest"},
        )
        assert fw.status_code == 200
        f_body = fw.json()
        assert len(f_body["compared"]) == 3
        assert len(f_body["all_traditions"]) == 11
        ea_entry = next(x for x in f_body["compared"] if x["id"] == "effective_altruism")
        assert "10%" in ea_entry["dilemma_axiom"]

        # Backward compatibility alias for stoic_secular
        alias_fw = client.post(
            "/api/factories/religion/analyze/framework",
            json={"tradition_ids": ["judaism", "buddhism", "stoic_secular"], "dilemma_id": "first_cause"},
        )
        assert alias_fw.status_code == 200
        assert any(c["id"] == "stoicism" for c in alias_fw.json()["compared"])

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
            json={"question_id": "rel-q3", "selected_index": 1},
        )
        assert chk.status_code == 200
        assert chk.json()["correct"] is True

        pb = client.get("/api/suite/factories/religion/playbook")
        assert pb.status_code == 200
        assert "Philosophy of Religion" in pb.text

    assert len(RELIGION_SRS_CARDS) == 24
    doc = render_religion_playbook_html()
    assert "<!doctype html>" in doc.lower()
