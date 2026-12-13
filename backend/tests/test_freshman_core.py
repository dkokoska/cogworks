"""Tests for CogWorks v2.0.0 Freshman College Core: Ideas & Patterns (5 new factories)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_freshman_core.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.algorithms.data import ALGORITHMS_SRS_CARDS  # noqa: E402
from app.factories.algorithms.playbook import render_algorithms_playbook_html  # noqa: E402
from app.factories.cogpsych.data import COGPSYCH_SRS_CARDS  # noqa: E402
from app.factories.cogpsych.playbook import render_cogpsych_playbook_html  # noqa: E402
from app.factories.economics.data import ECONOMICS_SRS_CARDS  # noqa: E402
from app.factories.economics.playbook import render_economics_playbook_html  # noqa: E402
from app.factories.logic.data import LOGIC_SRS_CARDS  # noqa: E402
from app.factories.logic.playbook import render_logic_playbook_html  # noqa: E402
from app.factories.rhetoric.data import RHETORIC_SRS_CARDS  # noqa: E402
from app.factories.rhetoric.playbook import render_rhetoric_playbook_html  # noqa: E402
from app.main import app  # noqa: E402


def test_freshman_core_parity_and_version():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] in ("2.0.0", "2.1.0", "2.2.0", "2.3.0", "2.4.0", "2.5.0", "2.6.0")
        assert len(suite["factories"]) >= 26
        assert all(f["status"] == "active" for f in suite["factories"])

        for fid in ("algorithms", "economics", "rhetoric", "cogpsych", "logic"):
            curr = client.get(f"/api/factories/{fid}/curriculum").json()
            assert curr["factory_id"] == fid
            assert len(curr["units"]) == 6
            assert len(curr["labs"]) == 6
            assert sum(len(l["steps"]) for l in curr["labs"]) == 18
            assert len(curr["quiz_questions"]) == 12
            assert len(curr["rubric_challenges"]) == 6
            assert len(curr["glossary"]) == 20

            q0 = curr["quiz_questions"][0]
            sub = client.post(
                f"/api/factories/{fid}/quiz/submit",
                json={"question_id": q0["id"], "selected_index": q0["correct_index"]},
            )
            assert sub.status_code == 200 and sub.json()["correct"] is True

            chk = client.post(
                f"/api/factories/{fid}/quiz/check",
                json={"question_id": q0["id"], "selected_index": (q0["correct_index"] + 1) % len(q0["options"])},
            )
            assert chk.status_code == 200 and chk.json()["correct"] is False
            assert client.get(f"/api/factories/{fid}/metrics").status_code == 200

    assert len(ALGORITHMS_SRS_CARDS) == 24
    assert len(ECONOMICS_SRS_CARDS) == 24
    assert len(RHETORIC_SRS_CARDS) == 24
    assert len(COGPSYCH_SRS_CARDS) == 24
    assert len(LOGIC_SRS_CARDS) == 24


def test_freshman_core_engines_and_playbooks():
    with TestClient(app) as client:
        # Algorithms
        bigo = client.post("/api/factories/algorithms/analyze/bigo", json={"n": 64}).json()
        assert bigo["o_n2"] == 4096 and bigo["o_log_n"] == 6.0
        srch = client.post("/api/factories/algorithms/analyze/search", json={"size": 64, "target_index": 63}).json()
        assert srch["binary_steps"] < srch["linear_steps"]
        dp = client.post("/api/factories/algorithms/analyze/dp", json={"n": 10}).json()
        assert dp["dp_calls"] < dp["naive_calls"]

        # Economics
        eq = client.post("/api/factories/economics/analyze/equilibrium", json={"demand_shift": 0, "supply_shift": 0, "price_cap": 20}).json()
        assert eq["shortage"] > 0
        gt = client.post("/api/factories/economics/analyze/game", json={"strat_a": "tit_for_tat", "strat_b": "tit_for_tat", "rounds": 20}).json()
        assert gt["score_a"] == 60
        comp = client.post("/api/factories/economics/analyze/compound", json={"principal": 1000, "nominal_rate_pct": 8, "inflation_pct": 3, "years": 20}).json()
        assert comp["nominal_end"] > comp["real_end"]

        # Rhetoric
        arg = client.post("/api/factories/rhetoric/analyze/argument", json={"claim_present": True, "evidence_count": 2, "warrant_present": True, "steelman_present": True}).json()
        assert arg["score"] == 100
        cl = client.post("/api/factories/rhetoric/analyze/clarity", json={"text": "It is actually very multifaceted and basically pivotal."}).json()
        assert cl["filler_count"] >= 4
        rh = client.post("/api/factories/rhetoric/analyze/rhythm", json={"lengths": [5, 25, 6, 28]}).json()
        assert rh["burstiness_sd"] > 5.5

        # CogPsych
        f_sm2 = client.post("/api/factories/cogpsych/analyze/forgetting", json={"days": 30, "mode": "sm2_spaced"}).json()
        f_cram = client.post("/api/factories/cogpsych/analyze/forgetting", json={"days": 30, "mode": "cram"}).json()
        assert f_sm2["retention_pct"] > f_cram["retention_pct"]
        ch = client.post("/api/factories/cogpsych/analyze/chunking", json={"raw_items": 12, "chunked": True, "task_switches": 0}).json()
        assert ch["overloaded"] is False
        bi = client.post("/api/factories/cogpsych/analyze/bias", json={"anchor_high": True, "loss_framed": True}).json()
        assert bi["prospect_multiplier"] > 2.0

        # Logic
        tr = client.post("/api/factories/logic/analyze/truth", json={"op": "implies"}).json()
        assert tr["true_count"] == 3
        simp = client.post("/api/factories/logic/analyze/simpson", json={"mild_share_a": 0.85, "mild_share_b": 0.2}).json()
        assert simp["paradox_triggered"] is True
        dag = client.post("/api/factories/logic/analyze/causal", json={"structure": "collider", "condition_middle": True}).json()
        assert dag["spurious_bias_active"] is True

    for doc in (
        render_algorithms_playbook_html(),
        render_economics_playbook_html(),
        render_rhetoric_playbook_html(),
        render_cogpsych_playbook_html(),
        render_logic_playbook_html(),
    ):
        assert "<!doctype html>" in doc.lower() and len(doc) > 2000
