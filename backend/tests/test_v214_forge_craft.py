"""Verification suite for CogWorks v2.14.0 Applied Craft Forge Studios (quantfin, matfluid, distsys)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v214.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_quantfin_curriculum_dcf_options_portfolio_and_playbook():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert tuple(int(p) for p in suite["suite"]["version"].split(".")) >= (2, 14, 0)
        assert len(suite["factories"]) >= 50

        curr = client.get("/api/factories/quantfin/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        dcf = client.post(
            "/api/factories/quantfin/labs/dcf",
            json={"revenue_m": 120.0, "wacc_pct": 9.5, "terminal_g_pct": 2.5},
        )
        assert dcf.status_code == 200
        ddata = dcf.json()
        assert ddata["enterprise_value_m"] > 0
        assert len(ddata["years"]) == 5

        opt = client.post(
            "/api/factories/quantfin/labs/options",
            json={"spot": 100.0, "strike": 100.0, "vol_pct": 25.0, "years": 1.0, "option_type": "call"},
        )
        assert opt.status_code == 200
        odata = opt.json()
        assert 0.45 < odata["delta"] < 0.75
        assert odata["active_price"] > 0

        port = client.post(
            "/api/factories/quantfin/labs/portfolio",
            json={"corr": -0.2, "weight_a": 0.6},
        )
        assert port.status_code == 200
        pdata = port.json()
        assert len(pdata["frontier"]) >= 11
        assert pdata["max_sharpe"]["sharpe"] > 0

        qcheck = client.post(
            "/api/factories/quantfin/quiz/check",
            json={"question_id": cdata["quiz_questions"][0]["id"], "selected_index": 0},
        )
        assert qcheck.status_code == 200
        assert "correct" in qcheck.json()

        pb = client.get("/api/factories/quantfin/playbook")
        assert pb.status_code == 200
        assert "Quant" in pb.text or "DCF" in pb.text


def test_matfluid_curriculum_stress_aero_engine_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/matfluid/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        stress = client.post(
            "/api/factories/matfluid/labs/stress",
            json={"material": "steel_1045", "applied_strain_pct": 0.12},
        )
        assert stress.status_code == 200
        sdata = stress.json()
        assert "ELASTIC" in sdata["state"]
        assert sdata["current_stress_mpa"] > 0

        aero = client.post(
            "/api/factories/matfluid/labs/aero",
            json={"airspeed_ms": 60.0, "aoa_deg": 20.0, "chord_m": 1.5, "fluid": "air"},
        )
        assert aero.status_code == 200
        adata = aero.json()
        assert adata["stalled"] is True
        assert adata["reynolds"] > 1_000_000

        engine = client.post(
            "/api/factories/matfluid/labs/engine",
            json={"cycle": "otto", "t_cold_k": 300.0, "t_hot_k": 1500.0, "comp_ratio": 10.0},
        )
        assert engine.status_code == 200
        edata = engine.json()
        assert 0 < edata["cycle_eff_pct"] < edata["carnot_eff_pct"] < 100.0

        pb = client.get("/api/factories/matfluid/playbook")
        assert pb.status_code == 200
        assert "Stress" in pb.text or "Materials" in pb.text


def test_distsys_curriculum_raft_sharding_queue_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/distsys/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        raft = client.post(
            "/api/factories/distsys/labs/raft",
            json={"scenario": "split_3_2", "cap_mode": "cp"},
        )
        assert raft.status_code == 200
        rdata = raft.json()
        assert rdata["split_brain_risk"] is False
        assert rdata["quorum_size"] == 3

        shard = client.post(
            "/api/factories/distsys/labs/sharding",
            json={"num_servers": 4, "vnodes_per_server": 32, "num_keys": 800},
        )
        assert shard.status_code == 200
        shdata = shard.json()
        assert shdata["ideal_moved_pct"] < shdata["naive_moved_pct"]

        queue = client.post(
            "/api/factories/distsys/labs/queue",
            json={"arrival_rps": 97.0, "service_rps": 100.0, "fanout_k": 10, "p99_single_ms": 40.0, "backpressure_shed": False},
        )
        assert queue.status_code == 200
        qdata = queue.json()
        assert qdata["utilization_pct"] > 90.0
        assert qdata["effective_p99_ms"] > 50.0

        pb = client.get("/api/factories/distsys/playbook")
        assert pb.status_code == 200
        assert "Raft" in pb.text or "Distributed" in pb.text
