"""Verification suite for Control Theory, Cybernetics & Robotics (control, Factory #63)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v352_control.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.control.router import export_control_snapshot, import_control_snapshot  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.main import app  # noqa: E402


def test_control_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 71
        ctl_spec = next(f for f in suite["factories"] if f["id"] == "control")
        assert ctl_spec["wing"] == "lore"
        assert ctl_spec["icon"] == "compass"
        assert ctl_spec["status"] == "active"

        curr = client.get("/api/factories/control/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["pid_presets"]) == 5
        assert len(cdata["locus_presets"]) == 5
        assert len(cdata["kalman_presets"]) == 4
        assert len(cdata["robotics_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. PID Hover: P-only droop vs Balanced PID vs Unstable Inverted Pendulum
        droop = client.post(
            "/api/factories/control/labs/pid",
            json={"mode": "hover", "kp": 3.2, "ki": 0.0, "kd": 1.8, "setpoint": 1.0, "anti_windup": True},
        ).json()
        assert droop["is_stable"] is True
        assert droop["steady_state_error"] > 0.08

        balanced = client.post(
            "/api/factories/control/labs/pid",
            json={"mode": "hover", "kp": 6.0, "ki": 2.6, "kd": 3.2, "setpoint": 1.0, "anti_windup": True},
        ).json()
        assert balanced["is_stable"] is True
        assert balanced["steady_state_error"] < 0.04

        fallen = client.post(
            "/api/factories/control/labs/pid",
            json={"mode": "pendulum", "kp": 1.5, "ki": 0.0, "kd": 0.5, "setpoint": 0.0},
        ).json()
        assert fallen["is_stable"] is False

        # 2. s-Plane Root Locus: stable K=10 vs unstable K=60 on 3-pole plant, plus delay collapse
        loc_ok = client.post(
            "/api/factories/control/labs/locus",
            json={"plant_id": "three_pole_breakaway", "gain_k": 10.0, "delay_s": 0.0},
        ).json()
        assert loc_ok["bibo_stable"] is True
        assert len(loc_ok["poles"]) == 3
        assert loc_ok["phase_margin_deg"] > 20.0

        loc_bad = client.post(
            "/api/factories/control/labs/locus",
            json={"plant_id": "three_pole_breakaway", "gain_k": 60.0, "delay_s": 0.0},
        ).json()
        assert loc_bad["bibo_stable"] is False
        assert any(p["re"] > 0.0 for p in loc_bad["poles"])

        loc_delay = client.post(
            "/api/factories/control/labs/locus",
            json={"plant_id": "time_delay_instability", "gain_k": 4.0, "delay_s": 0.75},
        ).json()
        assert loc_delay["bibo_stable"] is False

        # 3. Kalman Filter: fusion beats GPS RMSE & dropout grows 2-sigma corridor
        kf = client.post(
            "/api/factories/control/labs/kalman",
            json={"q_noise": 0.14, "r_noise": 1.4, "gps_dropout": False, "steps": 40},
        ).json()
        assert kf["kalman_rmse"] < kf["gps_rmse"]
        assert kf["kalman_rmse"] < kf["imu_rmse"]
        assert len(kf["series"]) == 40

        kf_drop = client.post(
            "/api/factories/control/labs/kalman",
            json={"q_noise": 0.18, "r_noise": 1.2, "gps_dropout": True, "steps": 40},
        ).json()
        assert kf_drop["max_sigma"] > kf["max_sigma"]

        # 4. Robotics 2-Link IK & CARE LQR
        rob = client.post(
            "/api/factories/control/labs/robotics",
            json={"target_x": 1.15, "target_y": 0.85, "l1": 1.0, "l2": 0.85, "elbow_up": True, "q_weight": 12.0, "r_weight": 1.0},
        ).json()
        assert rob["reachable"] is True
        assert rob["near_singularity"] is False
        assert abs(rob["damping_ratio"] - 0.707) < 0.15

        sing = client.post(
            "/api/factories/control/labs/robotics",
            json={"target_x": 1.84, "target_y": 0.02, "l1": 1.0, "l2": 0.85, "elbow_up": True},
        ).json()
        assert sing["near_singularity"] is True

        # 5. Quiz, Playbook & Deep Dive Linking
        qres = client.post(
            "/api/factories/control/quiz/check",
            json={"question_id": "ctl-q5", "selected_index": 1},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/control/playbook")
        assert pb.status_code == 200 and "Control Theory" in pb.text

        dd_links = _infer_lore_links("PID anti-windup, Kalman filter fusion, LQR Riccati & root locus stability")
        assert any(lk["factory_id"] == "control" for lk in dd_links)

        # 6. Snapshot Export / Import
        with database.SessionLocal() as db:
            snap = export_control_snapshot(db)
            assert len(snap["srs_cards"]) == 36
            import_control_snapshot(db, snap)
            assert len(export_control_snapshot(db)["srs_cards"]) == 36
