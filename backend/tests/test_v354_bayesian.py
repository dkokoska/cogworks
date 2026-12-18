"""Verification suite for Active Inference, Bayesian MCMC & Causal Discovery (bayesian, Factory #65)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v354_bayesian.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.bayesian.router import export_bayesian_snapshot, import_bayesian_snapshot  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.main import app  # noqa: E402


def test_bayesian_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 66
        bay_spec = next(f for f in suite["factories"] if f["id"] == "bayesian")
        assert bay_spec["wing"] == "lore"
        assert bay_spec["icon"] == "sparkles"
        assert bay_spec["status"] == "active"

        curr = client.get("/api/factories/bayesian/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["mcmc_presets"]) == 4
        assert len(cdata["causal_presets"]) == 4
        assert len(cdata["activeinf_presets"]) == 4
        assert len(cdata["bandit_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. HMC vs MH on curved banana ridge
        mh = client.post(
            "/api/factories/bayesian/labs/mcmc",
            json={"target": "banana_ridge", "sampler": "mh", "step_size": 0.32, "leapfrog_steps": 1, "n_samples": 160},
        ).json()
        hmc = client.post(
            "/api/factories/bayesian/labs/mcmc",
            json={"target": "banana_ridge", "sampler": "hmc", "step_size": 0.14, "leapfrog_steps": 12, "n_samples": 160},
        ).json()
        assert hmc["ess_est"] > mh["ess_est"]
        assert hmc["acceptance_pct"] >= 60.0
        assert len(hmc["samples"]) > 40

        # 2. Causal Surgery do(X) & Berkson Collider Trap
        conf = client.post(
            "/api/factories/bayesian/labs/causal",
            json={"scenario": "confounder_simpson", "apply_do": False, "condition_z": False},
        ).json()
        do_fix = client.post(
            "/api/factories/bayesian/labs/causal",
            json={"scenario": "confounder_simpson", "apply_do": True, "condition_z": False},
        ).json()
        assert conf["backdoor_open"] is True
        assert conf["bias_error"] > 1.0
        assert do_fix["backdoor_open"] is False
        assert do_fix["bias_error"] < 0.01

        col_clean = client.post(
            "/api/factories/bayesian/labs/causal",
            json={"scenario": "collider_berkson_trap", "apply_do": False, "condition_z": False},
        ).json()
        col_bad = client.post(
            "/api/factories/bayesian/labs/causal",
            json={"scenario": "collider_berkson_trap", "apply_do": False, "condition_z": True},
        ).json()
        assert col_clean["collider_bias_triggered"] is False
        assert col_bad["collider_bias_triggered"] is True
        assert abs(col_bad["estimated_effect"]) > 0.5

        # 3. Active Inference Epistemic T-Maze
        ai = client.post(
            "/api/factories/bayesian/labs/active-inf",
            json={"policy_mode": "active_inference", "epistemic_weight": 1.0, "pragmatic_weight": 1.0, "cue_reliability": 0.92},
        ).json()
        blind = client.post(
            "/api/factories/bayesian/labs/active-inf",
            json={"policy_mode": "greedy_pragmatic", "epistemic_weight": 0.0, "pragmatic_weight": 1.0, "cue_reliability": 0.92},
        ).json()
        assert ai["cue_checked_pct"] == 100.0
        assert blind["cue_checked_pct"] == 0.0
        assert ai["success_rate_pct"] > blind["success_rate_pct"]

        # 4. Thompson Bandits vs Stuck Greedy
        ts = client.post(
            "/api/factories/bayesian/labs/bandits",
            json={"policy": "thompson", "epsilon": 0.0, "horizon": 120},
        ).json()
        greedy = client.post(
            "/api/factories/bayesian/labs/bandits",
            json={"policy": "epsilon_greedy", "epsilon": 0.0, "horizon": 120},
        ).json()
        assert ts["cumulative_regret"] < greedy["cumulative_regret"]
        assert len(ts["arm_posteriors"]) == 4

        # 5. Quiz, Playbook & Deep Dive Linking
        qres = client.post(
            "/api/factories/bayesian/quiz/check",
            json={"question_id": "bay-q8", "selected_index": 1},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/bayesian/playbook")
        assert pb.status_code == 200 and "Active Inference" in pb.text

        dd_links = _infer_lore_links("Hamiltonian Monte Carlo, do-calculus collider bias, Friston active inference & Thompson sampling")
        assert any(lk["factory_id"] == "bayesian" for lk in dd_links)

        # 6. Snapshot Export / Import
        with database.SessionLocal() as db:
            snap = export_bayesian_snapshot(db)
            assert len(snap["srs_cards"]) == 36
            import_bayesian_snapshot(db, snap)
            assert len(export_bayesian_snapshot(db)["srs_cards"]) == 36
