"""Verification suite for Systems Thinking & Mental Models (systhink)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v302_systhink.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.core.registry import SUITE_META  # noqa: E402

from app import database  # noqa: E402
from app.factories.systhink.router import export_systhink_snapshot, import_systhink_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_systhink_curriculum_labs_quiz_playbook_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == SUITE_META["version"]
        assert len(suite["factories"]) == 75
        st_spec = next(f for f in suite["factories"] if f["id"] == "systhink")
        assert st_spec["wing"] == "lore"
        assert st_spec["icon"] == "workflow"
        assert st_spec["status"] == "active"

        curr = client.get("/api/factories/systhink/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert len(cdata["srs_cards"]) == 24
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6

        # 1. Stocks & Delays: higher perception lag amplifies overshoot & oscillation
        calm = client.post(
            "/api/factories/systhink/labs/stocks",
            json={"preset": "supply_bullwhip", "delay_steps": 0, "feedback_gain": 0.45, "inflow_rate": 12, "outflow_rate": 10},
        ).json()
        bullwhip = client.post(
            "/api/factories/systhink/labs/stocks",
            json={"preset": "supply_bullwhip", "delay_steps": 6, "feedback_gain": 0.65, "inflow_rate": 12, "outflow_rate": 10},
        ).json()
        assert len(bullwhip["points"]) == 36
        assert bullwhip["overshoot_pct"] > calm["overshoot_pct"]
        assert bullwhip["oscillation_index"] > calm["oscillation_index"]

        # 2. System Archetypes across all 4 presets
        for arch in ("shifting_burden", "limits_growth", "tragedy_commons", "cobra_effect"):
            ares = client.post(
                "/api/factories/systhink/labs/archetypes",
                json={"archetype": arch, "short_term_fix": 0.85, "fundamental_invest": 0.15, "shared_extractors": 8},
            )
            assert ares.status_code == 200
            ap = ares.json()
            assert ap["archetype"] == arch
            assert len(ap["nodes"]) >= 4
            assert len(ap["edges"]) >= 4
            assert ap["trap_triggered"] is True

        # 3. Meadows' 12 Leverage Points: #3 Goals & #6 Info beat #12 Parameters
        lvl12 = client.post(
            "/api/factories/systhink/labs/leverage",
            json={"scenario": "product_team", "intervention_level": 12, "effort_budget": 50},
        ).json()
        lvl6 = client.post(
            "/api/factories/systhink/labs/leverage",
            json={"scenario": "product_team", "intervention_level": 6, "effort_budget": 50},
        ).json()
        lvl3 = client.post(
            "/api/factories/systhink/labs/leverage",
            json={"scenario": "product_team", "intervention_level": 3, "effort_budget": 50},
        ).json()
        assert len(lvl12["all_levels"]) == 12
        assert lvl3["impact_score"] > lvl6["impact_score"] > lvl12["impact_score"]
        assert lvl3["durability_score"] > lvl12["durability_score"]

        # 4. 2nd/3rd-Order Ripple Mapper: preset & deterministic custom offline action
        cobra_rip = client.post(
            "/api/factories/systhink/labs/ripples",
            json={"scenario": "cobra_bounty", "horizon_months": 24},
        ).json()
        assert len(cobra_rip["first_order"]) >= 1
        assert len(cobra_rip["second_order"]) >= 1
        assert len(cobra_rip["third_order"]) >= 1
        assert cobra_rip["chesterton_check"]

        custom_rip = client.post(
            "/api/factories/systhink/labs/ripples",
            json={
                "scenario": "custom",
                "custom_action": "Remove QA staging checks to deploy faster",
                "custom_domain": "engineering",
                "horizon_months": 18,
                "use_ai": False,
            },
        ).json()
        assert custom_rip["scenario"] == "custom"
        assert custom_rip["ai_enriched"] is False
        assert len(custom_rip["second_order"]) >= 1

        # 5. Quiz & Playbook & SRS
        qres = client.post(
            "/api/factories/systhink/quiz/check",
            json={"question_id": "st-q1", "selected_index": 1},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/systhink/playbook")
        assert pb.status_code == 200
        assert "Systems Thinking" in pb.text

        db = database.SessionLocal()
        try:
            snap = export_systhink_snapshot(db)
            assert len(snap["srs_cards"]) == 24
            import_systhink_snapshot(db, snap)
        finally:
            db.close()
