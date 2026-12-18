"""Verification suite for Earth Science, Geology & Weather Systems (geoscience, Factory #75 — 75-Studio Milestone!)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v365_geoscience.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.geoscience.router import export_geoscience_snapshot, import_geoscience_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_geoscience_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 75
        gspec = next(f for f in suite["factories"] if f["id"] == "geoscience")
        assert gspec["wing"] == "lore"
        assert gspec["icon"] == "globe"
        assert gspec["status"] == "active"

        curr = client.get("/api/factories/geoscience/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["plate_presets"]) == 4
        assert len(cdata["seismic_presets"]) == 4
        assert len(cdata["atmosphere_presets"]) == 4
        assert len(cdata["climate_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Plate tectonics
        sub = client.post("/api/factories/geoscience/labs/plates", json={"boundary_type": "convergent_subduction", "speed_cm_yr": 7.5, "age_myr": 20.0}).json()
        col = client.post("/api/factories/geoscience/labs/plates", json={"boundary_type": "convergent_collision", "speed_cm_yr": 5.0, "age_myr": 35.0}).json()
        assert sub["trench_or_peak_km"] < 0 and sub["quake_depth_km"] > 400 and col["trench_or_peak_km"] > 5

        # 2. Seismic wave shadows & logarithmic Mw energy
        reg = client.post("/api/factories/geoscience/labs/seismic", json={"epicenter_km": 1200.0, "magnitude_mw": 7.0, "core_angle_deg": 40.0}).json()
        shd = client.post("/api/factories/geoscience/labs/seismic", json={"epicenter_km": 8800.0, "magnitude_mw": 7.8, "core_angle_deg": 122.0}).json()
        assert reg["s_wave_blocked"] is False and abs(reg["sp_lag_s"] - 116.67) < 0.2
        assert shd["s_wave_blocked"] is True and shd["p_shadow_zone"] is True

        # 3. Coriolis deflection & Rain shadow
        cyc = client.post("/api/factories/geoscience/labs/atmosphere", json={"latitude_deg": 18.0, "wind_speed_ms": 20.0, "mountain_height_km": 3.0, "sea_temp_c": 29.0}).json()
        eq = client.post("/api/factories/geoscience/labs/atmosphere", json={"latitude_deg": 0.0, "wind_speed_ms": 10.0, "mountain_height_km": 1.0, "sea_temp_c": 30.0}).json()
        assert cyc["cyclone_viable"] is True and cyc["deflection_side"] == "right_nh" and cyc["leeward_foehn_c"] > 25.0
        assert eq["cyclone_viable"] is False and eq["deflection_side"] == "none_equator"

        # 4. Carbon & AMOC collapse
        hol = client.post("/api/factories/geoscience/labs/climate", json={"co2_ppm": 280.0, "albedo": 0.30, "freshwater_melt": 0.05}).json()
        col_amoc = client.post("/api/factories/geoscience/labs/climate", json={"co2_ppm": 520.0, "albedo": 0.27, "freshwater_melt": 0.90}).json()
        assert hol["climate_regime"] == "holocene_temperate" and hol["amoc_state"] == "strong"
        assert col_amoc["amoc_state"] == "collapsed" and col_amoc["amoc_sv"] < 6.5

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/geoscience/quiz/check", json={"question_id": "geos-q3", "selected_index": 0}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/geoscience/playbook")
        assert pb.status_code == 200 and "Thermohaline" in pb.text
        links = _infer_lore_links("Plate Tectonics, Seismic Core Shadows, Coriolis & AMOC Climate")
        assert any(lnk["factory_id"] == "geoscience" for lnk in links)

        with database.SessionLocal() as db:
            import_geoscience_snapshot(db, {"lab_progress": [{"lab_id": "geos-lab-1", "step_id": "geos-1-s1", "completed": True}]})
            snap = export_geoscience_snapshot(db)
            assert any(item["step_id"] == "geos-1-s1" for item in snap["lab_progress"])
