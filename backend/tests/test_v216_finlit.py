"""Verification suite for CogWorks v2.16.0 Financial Literacy, Markets & Equity Analysis (finlit)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v216.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.core.registry import SUITE_META  # noqa: E402

from app.main import app  # noqa: E402


def test_finlit_curriculum_screener_technicals_sizing_and_playbook():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == SUITE_META["version"]
        assert len(suite["factories"]) == 75
        fl_spec = next(f for f in suite["factories"] if f["id"] == "finlit")
        assert fl_spec["wing"] == "lore"
        assert fl_spec["icon"] == "wallet"

        curr = client.get("/api/factories/finlit/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        qc = client.post("/api/factories/finlit/labs/screener", json={"preset": "quality_compounder"}).json()
        trap = client.post("/api/factories/finlit/labs/screener", json={"preset": "value_trap"}).json()
        assert qc["composite_score"] > trap["composite_score"]
        assert "Value Trap" in trap["verdict"]
        assert len(trap["warnings"]) >= 3

        tech = client.post(
            "/api/factories/finlit/labs/technicals",
            json={"regime": "breakout_accumulation", "vol_ratio": 1.9, "form4_cluster_buys": 3},
        ).json()
        assert len(tech["candles"]) == 16
        assert "Cluster" in tech["insider_signal"]

        sizing = client.post(
            "/api/factories/finlit/labs/sizing",
            json={"account_usd": 100000.0, "risk_pct": 1.0, "entry_price": 100.0, "stop_price": 90.0, "fee_pct": 1.0},
        ).json()
        assert sizing["max_shares"] == 100
        assert sizing["fee_drag_dollars"] > 10000.0

        chk = client.post(
            "/api/factories/finlit/quiz/check",
            json={"question_id": cdata["quiz_questions"][0]["id"], "selected_index": 1},
        ).json()
        assert chk["correct"] is True

        pb = client.get("/api/factories/finlit/playbook")
        assert pb.status_code == 200
        assert "Financial Literacy" in pb.text
