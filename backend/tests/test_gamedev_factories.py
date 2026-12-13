"""Tests for CogWorks Game Design (gamedesign) and Game Engineering (gameeng) factories."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_gamedev.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_gamedesign_curriculum_feel_economy_quiz_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/gamedesign/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert cdata["factory_id"] == "gamedesign"
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(l["steps"]) for l in cdata["labs"]) == 18
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["glossary"]) >= 20

        feel_dead = client.post(
            "/api/factories/gamedesign/simulate/feel",
            json={"coyote_ms": 0, "buffer_ms": 0, "fall_multiplier": 1.0, "hitstop_ms": 0, "shake_trauma": 0},
        )
        assert feel_dead.status_code == 200
        dead_data = feel_dead.json()

        feel_celeste = client.post(
            "/api/factories/gamedesign/simulate/feel",
            json={"coyote_ms": 110, "buffer_ms": 120, "fall_multiplier": 1.85, "hitstop_ms": 55, "shake_trauma": 0.55},
        )
        assert feel_celeste.status_code == 200
        cel_data = feel_celeste.json()
        assert cel_data["juice_score"] > dead_data["juice_score"]
        assert cel_data["forgiveness_score"] > dead_data["forgiveness_score"]
        assert "JumpZVelocity" in cel_data["ue5_equivalents"]

        add_res = client.post(
            "/api/factories/gamedesign/simulate/economy",
            json={"buff_pct": 40.0, "buff_count": 4, "stacking_mode": "additive", "target_armor": 100.0},
        ).json()
        mult_res = client.post(
            "/api/factories/gamedesign/simulate/economy",
            json={"buff_pct": 40.0, "buff_count": 4, "stacking_mode": "multiplicative", "target_armor": 100.0},
        ).json()
        assert mult_res["buff_multiplier"] > add_res["buff_multiplier"]
        assert abs(add_res["armor_mitigation_pct"] - 50.0) < 0.2
        assert add_res["loot_stats"]["pity_max"] < add_res["loot_stats"]["pure_max"]

        q0 = cdata["quiz_questions"][0]
        quiz_resp = client.post(
            "/api/factories/gamedesign/quiz/submit",
            json={"question_id": q0["id"], "selected_index": q0["correct_index"]},
        )
        assert quiz_resp.status_code == 200
        assert quiz_resp.json()["correct"] is True

        pb = client.get("/api/suite/factories/gamedesign/playbook")
        assert pb.status_code == 200
        assert "Game Design" in pb.text


def test_gameeng_curriculum_pathfinding_procgen_netcode_quiz_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/gameeng/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert cdata["factory_id"] == "gameeng"
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(l["steps"]) for l in cdata["labs"]) == 18
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["glossary"]) >= 20

        mud_band = [[x, y] for x in (8, 9, 10) for y in range(4, 9)]
        bfs = client.post(
            "/api/factories/gameeng/simulate/pathfinding",
            json={"algorithm": "bfs", "start": [2, 6], "goal": [17, 6], "walls": [], "mud": mud_band},
        ).json()
        astar = client.post(
            "/api/factories/gameeng/simulate/pathfinding",
            json={"algorithm": "astar", "start": [2, 6], "goal": [17, 6], "walls": [], "mud": mud_band},
        ).json()
        dijk = client.post(
            "/api/factories/gameeng/simulate/pathfinding",
            json={"algorithm": "dijkstra", "start": [2, 6], "goal": [17, 6], "walls": [], "mud": mud_band},
        ).json()
        assert bfs["found"] and astar["found"] and dijk["found"]
        assert bfs["mud_crossed"] == 3
        assert astar["mud_crossed"] == 0
        assert astar["total_cost"] < bfs["total_cost"]
        assert astar["nodes_explored"] <= dijk["nodes_explored"]

        for algo in ("cellular_caves", "bsp_dungeon", "perlin_biomes"):
            pg = client.post(
                "/api/factories/gameeng/simulate/procgen",
                json={"algorithm": algo, "seed": 2026},
            )
            assert pg.status_code == 200
            pgj = pg.json()
            assert pgj["width"] == 32
            assert pgj["height"] == 20
            assert len(pgj["grid"]) == 20

        naive = client.post(
            "/api/factories/gameeng/simulate/netcode",
            json={"mode": "naive", "ping_ms": 200, "jitter_ms": 30, "packet_loss_pct": 5},
        ).json()
        rewind = client.post(
            "/api/factories/gameeng/simulate/netcode",
            json={"mode": "lag_comp_rewind", "ping_ms": 200, "jitter_ms": 30, "packet_loss_pct": 5},
        ).json()
        assert naive["avg_error"] > rewind["avg_error"]
        assert rewind["hit_without_rewind"] is False
        assert rewind["hit_with_rewind"] is True

        q0 = cdata["quiz_questions"][0]
        quiz_resp = client.post(
            "/api/factories/gameeng/quiz/check",
            json={"question_id": q0["id"], "selected_index": q0["correct_index"]},
        )
        assert quiz_resp.status_code == 200
        assert quiz_resp.json()["correct"] is True

        pb = client.get("/api/suite/factories/gameeng/playbook")
        assert pb.status_code == 200
        assert "Game Engineering" in pb.text
