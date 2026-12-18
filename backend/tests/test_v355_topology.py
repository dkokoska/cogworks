"""Verification suite for Topology, Differential Geometry & Knot Theory (topology, Factory #66)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v355_topology.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.topology.router import export_topology_snapshot, import_topology_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_topology_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 67
        top_spec = next(f for f in suite["factories"] if f["id"] == "topology")
        assert top_spec["wing"] == "lore"
        assert top_spec["icon"] == "orbit"
        assert top_spec["status"] == "active"

        curr = client.get("/api/factories/topology/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["euler_presets"]) == 4
        assert len(cdata["holonomy_presets"]) == 4
        assert len(cdata["knot_presets"]) == 4
        assert len(cdata["tda_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Euler characteristic & Gauss-Bonnet invariance across subdivisions and denting
        sp1 = client.post("/api/factories/topology/labs/euler", json={"surface": "sphere", "subdivisions": 1, "bump_amp": 0.0}).json()
        sp4 = client.post("/api/factories/topology/labs/euler", json={"surface": "sphere", "subdivisions": 4, "bump_amp": 0.85}).json()
        tor = client.post("/api/factories/topology/labs/euler", json={"surface": "torus", "subdivisions": 2, "bump_amp": 0.25}).json()
        dtor = client.post("/api/factories/topology/labs/euler", json={"surface": "double_torus", "subdivisions": 2, "bump_amp": 0.35}).json()
        mob = client.post("/api/factories/topology/labs/euler", json={"surface": "mobius_strip", "subdivisions": 2, "bump_amp": 0.15}).json()
        assert sp1["euler_chi"] == 2 and sp4["euler_chi"] == 2
        assert sp4["gauss_bonnet_integral"] == sp1["gauss_bonnet_integral"]
        assert sp4["k_min"] < sp1["k_min"]
        assert tor["euler_chi"] == 0 and tor["gauss_bonnet_integral"] == 0.0
        assert dtor["euler_chi"] == -2 and dtor["gauss_bonnet_integral"] < -12.5
        assert mob["orientable"] is False and mob["boundary_components"] == 1

        # 2. Geodesic holonomy across K=+1, K=0, K=-1
        sph = client.post("/api/factories/topology/labs/holonomy", json={"geometry": "spherical", "loop_scale": 0.5}).json()
        euc = client.post("/api/factories/topology/labs/holonomy", json={"geometry": "euclidean", "loop_scale": 0.5}).json()
        hyp = client.post("/api/factories/topology/labs/holonomy", json={"geometry": "hyperbolic", "loop_scale": 0.7}).json()
        assert abs(sph["holonomy_deg"] - 90.0) < 0.01
        assert abs(sph["angle_sum_deg"] - 270.0) < 0.01
        assert euc["holonomy_deg"] == 0.0 and euc["angle_sum_deg"] == 180.0
        assert hyp["holonomy_deg"] < -20.0 and hyp["angle_sum_deg"] < 180.0

        # 3. Knot chirality & Reidemeister I Jones invariance
        tr_clean = client.post("/api/factories/topology/labs/knots", json={"knot_id": "trefoil_right", "r1_twists": 0, "mirrored": False}).json()
        tr_twisted = client.post("/api/factories/topology/labs/knots", json={"knot_id": "trefoil_right", "r1_twists": 3, "mirrored": False}).json()
        tr_mirror = client.post("/api/factories/topology/labs/knots", json={"knot_id": "trefoil_right", "r1_twists": 0, "mirrored": True}).json()
        fig8 = client.post("/api/factories/topology/labs/knots", json={"knot_id": "figure_eight", "r1_twists": 0, "mirrored": False}).json()
        assert tr_clean["jones_polynomial"] == tr_twisted["jones_polynomial"]
        assert tr_twisted["diagram_crossings"] == tr_clean["minimal_crossings"] + 3
        assert tr_clean["is_chiral"] is True and tr_clean["is_tricolorable"] is True
        assert tr_mirror["jones_polynomial"] != tr_clean["jones_polynomial"]
        assert fig8["is_chiral"] is False

        # 4. GF(2) Persistent Homology on point clouds
        ring = client.post("/api/factories/topology/labs/tda", json={"dataset": "noisy_circle", "epsilon": 0.65, "noise": 0.06, "seed": 19}).json()
        clusters = client.post("/api/factories/topology/labs/tda", json={"dataset": "two_clusters", "epsilon": 0.65, "noise": 0.06, "seed": 19}).json()
        fig_loops = client.post("/api/factories/topology/labs/tda", json={"dataset": "figure_eight_loops", "epsilon": 0.68, "noise": 0.04, "seed": 19}).json()
        assert ring["beta0"] == 1 and ring["beta1"] >= 1
        assert clusters["beta0"] == 2 and clusters["beta1"] == 0
        assert fig_loops["beta1"] >= 2

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/topology/quiz/check", json={"question_id": "top-q5", "selected_index": 2}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/topology/playbook")
        assert pb.status_code == 200 and "Gauss" in pb.text
        links = _infer_lore_links("Gauss-Bonnet Curvature, Knot Invariants & Persistent Homology")
        assert any(lnk["factory_id"] == "topology" for lnk in links)

        with database.SessionLocal() as db:
            import_topology_snapshot(db, {"lab_progress": [{"lab_id": "top-lab-1", "step_id": "top-1-s1", "completed": True}]})
            snap = export_topology_snapshot(db)
            assert any(item["step_id"] == "top-1-s1" for item in snap["lab_progress"])
