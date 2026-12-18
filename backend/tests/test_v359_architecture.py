"""Verification suite for Architecture, Structures & Urban Systems (architecture, Factory #70)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v359_architecture.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.architecture.router import export_architecture_snapshot, import_architecture_snapshot  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.main import app  # noqa: E402


def test_architecture_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 74
        arch_spec = next(f for f in suite["factories"] if f["id"] == "architecture")
        assert arch_spec["wing"] == "lore"
        assert arch_spec["icon"] == "compass"
        assert arch_spec["status"] == "active"

        curr = client.get("/api/factories/architecture/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["truss_presets"]) == 4
        assert len(cdata["braess_presets"]) == 4
        assert len(cdata["solar_presets"]) == 4
        assert len(cdata["seismic_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Warren truss depth vs chord stress
        bal = client.post("/api/factories/architecture/labs/truss", json={"load_kn": 120, "truss_height_m": 3.5, "load_pos": "center", "capacity_kn": 160}).json()
        assert bal["overloaded_count"] == 0 and bal["max_abs_force_kn"] < 70.0
        shallow = client.post("/api/factories/architecture/labs/truss", json={"load_kn": 180, "truss_height_m": 1.5, "load_pos": "center", "capacity_kn": 160}).json()
        assert shallow["overloaded_count"] >= 2 and shallow["max_abs_force_kn"] == 240.0
        asym = client.post("/api/factories/architecture/labs/truss", json={"load_kn": 150, "truss_height_m": 3.5, "load_pos": "left", "capacity_kn": 160}).json()
        m7 = next(m for m in asym["members"] if m["id"] == "M7")
        assert abs(m7["force_kn"]) > 50.0

        # 2. Braess's Paradox open vs closed vs Pigouvian toll vs off-peak
        open_p = client.post("/api/factories/architecture/labs/braess", json={"shortcut_open": True, "shortcut_delay": 0.0, "demand_scale": 1.0}).json()
        closed_p = client.post("/api/factories/architecture/labs/braess", json={"shortcut_open": False, "shortcut_delay": 0.0, "demand_scale": 1.0}).json()
        assert open_p["paradox_active"] is True and open_p["eq_commute_min"] == 90.0
        assert closed_p["paradox_active"] is False and closed_p["eq_commute_min"] == 67.5
        tolled = client.post("/api/factories/architecture/labs/braess", json={"shortcut_open": True, "shortcut_delay": 24.0, "demand_scale": 1.0}).json()
        assert tolled["eq_commute_min"] == 67.5 and tolled["paradox_active"] is False
        offpeak = client.post("/api/factories/architecture/labs/braess", json={"shortcut_open": True, "shortcut_delay": 0.0, "demand_scale": 0.6}).json()
        assert offpeak["delta_min"] < 0.0

        # 3. Passive Solar solstice angle & thermal comfort
        win = client.post("/api/factories/architecture/labs/solar", json={"season": "winter", "overhang_m": 1.0, "thermal_mass": 3.0, "r_value": 32.0}).json()
        assert win["sunlit_pct"] == 74.5 and win["comfort_hours"] == 24
        sum_ok = client.post("/api/factories/architecture/labs/solar", json={"season": "summer", "overhang_m": 1.0, "thermal_mass": 3.0, "r_value": 32.0}).json()
        assert sum_ok["sunlit_pct"] == 0.0 and sum_ok["comfort_hours"] == 24
        bake = client.post("/api/factories/architecture/labs/solar", json={"season": "summer", "overhang_m": 0.0, "thermal_mass": 0.6, "r_value": 10.0}).json()
        assert bake["max_indoor_c"] > 40.0

        # 4. Seismic TMD & Base Isolation
        bare = client.post("/api/factories/architecture/labs/seismic", json={"tmd_mass_ratio": 0.0, "tmd_tuning": 0.95, "tmd_damping": 0.14, "quake_freq_hz": 0.25, "base_isolated": False}).json()
        assert bare["collapse_risk"] is True and bare["quake_amp"] == 25.0
        tmd = client.post("/api/factories/architecture/labs/seismic", json={"tmd_mass_ratio": 0.05, "tmd_tuning": 0.95, "tmd_damping": 0.14, "quake_freq_hz": 0.25, "base_isolated": False}).json()
        assert tmd["collapse_risk"] is False and tmd["sway_reduction_pct"] > 75.0
        iso = client.post("/api/factories/architecture/labs/seismic", json={"tmd_mass_ratio": 0.0, "tmd_tuning": 0.95, "tmd_damping": 0.14, "quake_freq_hz": 0.25, "base_isolated": True}).json()
        assert iso["sway_reduction_pct"] > 98.0

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/architecture/quiz/check", json={"question_id": "arch-q5", "selected_index": 0}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/architecture/playbook")
        assert pb.status_code == 200 and "Braess" in pb.text
        links = _infer_lore_links("Warren Truss Statics, Braess's Paradox, Passive Solar & Tuned Mass Damper")
        assert any(lnk["factory_id"] == "architecture" for lnk in links)

        with database.SessionLocal() as db:
            import_architecture_snapshot(db, {"lab_progress": [{"lab_id": "arch-lab-1", "step_id": "arch-1-s1", "completed": True}]})
            snap = export_architecture_snapshot(db)
            assert any(item["step_id"] == "arch-1-s1" for item in snap["lab_progress"])
