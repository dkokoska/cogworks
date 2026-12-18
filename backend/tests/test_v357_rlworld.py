"""Verification suite for Reinforcement Learning, Control Games & World Models (rlworld, Factory #68)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v357_rlworld.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.rlworld.router import export_rlworld_snapshot, import_rlworld_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_rlworld_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 72
        rl_spec = next(f for f in suite["factories"] if f["id"] == "rlworld")
        assert rl_spec["wing"] == "lore"
        assert rl_spec["icon"] == "gamepad-2"
        assert rl_spec["status"] == "active"

        curr = client.get("/api/factories/rlworld/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["mdp_presets"]) == 4
        assert len(cdata["cliff_presets"]) == 4
        assert len(cdata["mcts_presets"]) == 4
        assert len(cdata["align_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Bellman MDP deterministic shortcut vs icy slip high-road detour
        det = client.post("/api/factories/rlworld/labs/mdp", json={"gamma": 0.95, "slip_prob": 0.0, "living_cost": -0.04}).json()
        icy = client.post("/api/factories/rlworld/labs/mdp", json={"gamma": 0.95, "slip_prob": 0.35, "living_cost": -0.04}).json()
        assert det["policy_regime"] == "risky_low_road"
        assert icy["policy_regime"] == "safe_high_road"
        assert det["start_value"] > icy["start_value"]

        # 2. On-policy SARSA vs Off-policy Q-Learning on Cliff Walking
        sarsa = client.post("/api/factories/rlworld/labs/cliff", json={"algorithm": "sarsa", "epsilon": 0.12, "alpha": 0.35, "episodes": 220, "seed": 31}).json()
        ql = client.post("/api/factories/rlworld/labs/cliff", json={"algorithm": "q_learning", "epsilon": 0.12, "alpha": 0.35, "episodes": 220, "seed": 31}).json()
        assert sarsa["safe_rim_used"] is True
        assert sarsa["avg_return_last50"] > ql["avg_return_last50"]

        # 3. AlphaZero MCTS PUCT escaping Trap A onto optimal B
        shallow = client.post("/api/factories/rlworld/labs/mcts", json={"c_puct": 1.4, "simulations": 10, "prior_bias_trap": True, "seed": 17}).json()
        deep = client.post("/api/factories/rlworld/labs/mcts", json={"c_puct": 1.6, "simulations": 120, "prior_bias_trap": True, "seed": 17}).json()
        assert shallow["chosen_move"] == "A" and shallow["escaped_trap"] is False
        assert deep["chosen_move"] == "B" and deep["escaped_trap"] is True

        # 4. Goodhart reward hacking collapse vs KL-regularized RLHF
        hack = client.post("/api/factories/rlworld/labs/align", json={"opt_pressure": 4.0, "kl_beta": 0.0, "proxy_gap": 0.75}).json()
        sweet = client.post("/api/factories/rlworld/labs/align", json={"opt_pressure": 4.0, "kl_beta": 1.4, "proxy_gap": 0.75}).json()
        assert hack["hacking_triggered"] is True and hack["true_score"] < 15.0
        assert sweet["hacking_triggered"] is False and sweet["true_score"] > 65.0

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/rlworld/quiz/check", json={"question_id": "rl-q3", "selected_index": 1}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/rlworld/playbook")
        assert pb.status_code == 200 and "Bellman" in pb.text
        links = _infer_lore_links("Bellman Q-Learning SARSA, AlphaZero MCTS & RLHF Reward Hacking")
        assert any(lnk["factory_id"] == "rlworld" for lnk in links)

        with database.SessionLocal() as db:
            import_rlworld_snapshot(db, {"lab_progress": [{"lab_id": "rl-lab-1", "step_id": "rl-1-s1", "completed": True}]})
            snap = export_rlworld_snapshot(db)
            assert any(item["step_id"] == "rl-1-s1" for item in snap["lab_progress"])
