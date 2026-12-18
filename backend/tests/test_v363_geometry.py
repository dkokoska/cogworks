"""Verification suite for Visual Geometry, Trigonometry & Spatial Intuition (geometry, Factory #73)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v363_geometry.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.geometry.router import export_geometry_snapshot, import_geometry_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_geometry_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 75
        gspec = next(f for f in suite["factories"] if f["id"] == "geometry")
        assert gspec["wing"] == "lore"
        assert gspec["icon"] == "compass"
        assert gspec["status"] == "active"

        curr = client.get("/api/factories/geometry/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["unit_circle_presets"]) == 4
        assert len(cdata["triangle_presets"]) == 4
        assert len(cdata["conics_presets"]) == 4
        assert len(cdata["spatial_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Unit circle & wave unrolling
        uc30 = client.post("/api/factories/geometry/labs/unit-circle", json={"angle_deg": 30, "radius": 1.0, "freq": 1.0}).json()
        assert abs(uc30["sin_val"] - 0.5) < 1e-3 and uc30["quadrant"] == "Q1" and abs(uc30["pythagorean_check"] - 1.0) < 1e-3
        uc90 = client.post("/api/factories/geometry/labs/unit-circle", json={"angle_deg": 90, "radius": 1.0, "freq": 1.0}).json()
        assert uc90["tan_val"] is None

        # 2. Triangle Law of Cosines
        tri = client.post("/api/factories/geometry/labs/triangle", json={"side_a": 3, "side_b": 4, "angle_c_deg": 90}).json()
        assert tri["classification"] == "right" and abs(tri["side_c"] - 5.0) < 1e-3 and tri["pythag_delta"] == 0.0
        obt = client.post("/api/factories/geometry/labs/triangle", json={"side_a": 4, "side_b": 5, "angle_c_deg": 120}).json()
        assert obt["classification"] == "obtuse" and obt["pythag_delta"] > 0

        # 3. Conic sections eccentricity sweep
        ell = client.post("/api/factories/geometry/labs/conics", json={"eccentricity": 0.65, "semi_latus": 3.0}).json()
        assert ell["conic_type"] == "ellipse" and ell["bound_orbit"] is True and ell["apoapsis"] > ell["periapsis"]
        hyp = client.post("/api/factories/geometry/labs/conics", json={"eccentricity": 1.5, "semi_latus": 3.0}).json()
        assert hyp["conic_type"] == "hyperbola" and hyp["bound_orbit"] is False and hyp["apoapsis"] is None

        # 4. 3D spatial scaling (k^2 vs k^3)
        cube2 = client.post("/api/factories/geometry/labs/spatial", json={"shape": "cube", "scale_k": 2.0, "yaw_deg": 35, "pitch_deg": 22}).json()
        assert cube2["area_multiplier"] == 4.0 and cube2["volume_multiplier"] == 8.0 and cube2["sa_to_vol_ratio"] == 3.0

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/geometry/quiz/check", json={"question_id": "geo-q3", "selected_index": 0}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/geometry/playbook")
        assert pb.status_code == 200 and "Law of Cosines" in pb.text
        links = _infer_lore_links("Unit Circle Trigonometry, Law of Cosines & Conic Eccentricity")
        assert any(lnk["factory_id"] == "geometry" for lnk in links)

        with database.SessionLocal() as db:
            import_geometry_snapshot(db, {"lab_progress": [{"lab_id": "geo-lab-1", "step_id": "geo-1-s1", "completed": True}]})
            snap = export_geometry_snapshot(db)
            assert any(item["step_id"] == "geo-1-s1" for item in snap["lab_progress"])
