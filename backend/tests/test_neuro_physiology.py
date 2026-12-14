"""Verification tests for Human Physiology & Organ Systems + Neuroscience & Brain Circuits (v2.10.0)."""

from __future__ import annotations

import math
import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_neuro_physio.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_physiology_curriculum_labs_quiz_playbook_and_snapshot():
    with TestClient(app) as client:
        curr = client.get("/api/factories/physiology/curriculum").json()
        assert curr["factory_id"] == "physiology"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 4
        assert len(curr["quiz_questions"]) == 12
        assert len(curr["srs_cards"]) == 24

        # Cardio PV Loop & Poiseuille r=0.5 -> 16x TPR
        base_cardio = client.post("/api/factories/physiology/labs/cardio", json={"arteriole_radius_factor": 1.0}).json()
        constrict = client.post("/api/factories/physiology/labs/cardio", json={"arteriole_radius_factor": 0.5}).json()
        assert base_cardio["cardiac_output_l_min"] > 3.5
        assert len(base_cardio["pv_loop"]) >= 5
        assert abs(constrict["tpr_relative"] - 16.0) < 0.01

        # Bohr O2 Right Shift (acidosis pH 7.15 increases P50 & unloading) + Winter's ABG
        normal_resp = client.post("/api/factories/physiology/labs/resp-renal", json={"ph": 7.40, "paco2_mmhg": 40, "hco3_meq": 24}).json()
        acid_resp = client.post("/api/factories/physiology/labs/resp-renal", json={"ph": 7.15, "paco2_mmhg": 29, "hco3_meq": 14}).json()
        assert acid_resp["p50_mmhg"] > normal_resp["p50_mmhg"]
        assert "Metabolic Acidosis" in acid_resp["primary_disorder"]

        # Endocrine Glucose (T1D hyperglycemic vs healthy) + Primary vs Secondary IgG surge
        healthy_g = client.post("/api/factories/physiology/labs/endo-immune", json={"mode": "glucose", "carb_load_g": 75, "beta_cell_capacity": 1.0}).json()
        t1d_g = client.post("/api/factories/physiology/labs/endo-immune", json={"mode": "glucose", "carb_load_g": 75, "beta_cell_capacity": 0.08}).json()
        assert t1d_g["peak_glucose_mg_dl"] > healthy_g["peak_glucose_mg_dl"]

        prim = client.post("/api/factories/physiology/labs/endo-immune", json={"mode": "immune", "exposure_type": "primary"}).json()
        sec = client.post("/api/factories/physiology/labs/endo-immune", json={"mode": "immune", "exposure_type": "secondary"}).json()
        assert sec["peak_igg_titer"] > prim["peak_igg_titer"] * 3.0
        assert sec["lag_days"] < prim["lag_days"]

        # Quiz + Playbook + Snapshot roundtrip
        q_res = client.post("/api/factories/physiology/quiz/check", json={"question_id": "physio-q04", "selected_index": 3}).json()
        assert q_res["correct"] is True
        pb = client.get("/api/factories/physiology/playbook")
        assert pb.status_code == 200 and "Human Physiology" in pb.text

        assert client.post("/api/srs/cards/physio-srs-01/review", json={"rating": 4}).status_code == 200
        snap = client.get("/api/suite/snapshot").json()
        assert "physiology" in snap["factories"]
        assert client.post("/api/suite/progress/reset").status_code == 200
        assert client.post("/api/suite/snapshot", json={"factories": snap["factories"]}).status_code == 200


def test_neuro_curriculum_hodgkin_huxley_ltp_circuits_and_snapshot():
    with TestClient(app) as client:
        curr = client.get("/api/factories/neuro/curriculum").json()
        assert curr["factory_id"] == "neuro"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 4
        assert len(curr["quiz_questions"]) == 12
        assert len(curr["srs_cards"]) == 24

        # Hodgkin-Huxley spike vs TTX sodium block vs hyperkalemic block vs unmyelinated slowdown
        spike = client.post("/api/factories/neuro/labs/neuron", json={"stim_ua_cm2": 15, "ttx_block": 0.0, "myelinated": True}).json()
        assert spike["fired"] is True
        assert spike["peak_mv"] > 10.0
        for pt in spike["trace"]:
            assert not math.isnan(pt["v_mv"])

        ttx = client.post("/api/factories/neuro/labs/neuron", json={"stim_ua_cm2": 15, "ttx_block": 0.95, "myelinated": True}).json()
        assert ttx["fired"] is False

        hyperk = client.post("/api/factories/neuro/labs/neuron", json={"stim_ua_cm2": 15, "extracellular_k_mm": 15.0}).json()
        assert hyperk["e_k_mv"] > spike["e_k_mv"]
        assert hyperk["fired"] is False

        bare = client.post("/api/factories/neuro/labs/neuron", json={"stim_ua_cm2": 15, "myelinated": False, "axon_diameter_um": 10.0}).json()
        assert spike["conduction_velocity_m_s"] > bare["conduction_velocity_m_s"] * 5.0

        # Synapse LTP potentiation vs Benzo GABA-A inhibition
        ltp = client.post("/api/factories/neuro/labs/synapse", json={"epsp_count": 4, "ipsp_count": 1, "isi_ms": 6, "paired_post_depol": True, "drug": "none"}).json()
        assert ltp["fired_spike"] is True
        assert ltp["ltp_weight_multiplier"] > 1.2

        benzo = client.post("/api/factories/neuro/labs/synapse", json={"epsp_count": 3, "ipsp_count": 2, "isi_ms": 8, "paired_post_depol": False, "drug": "benzo"}).json()
        assert benzo["peak_mv"] < ltp["peak_mv"]

        # Retinal lateral inhibition + Patient H.M. lesion
        edge = client.post("/api/factories/neuro/labs/circuits", json={"circuit_id": "hippocampus_memory", "lesion_node": "lesion", "stimulus_center": 1.0, "stimulus_surround": 0.0}).json()
        flood = client.post("/api/factories/neuro/labs/circuits", json={"circuit_id": "hippocampus_memory", "lesion_node": "none", "stimulus_center": 1.0, "stimulus_surround": 1.0}).json()
        assert edge["ganglion_firing_hz"] > flood["ganglion_firing_hz"] + 25.0
        assert "amnesia" in edge["circuit"]["lesion_syndrome"].lower()

        # Quiz + Playbook + Snapshot
        q_res = client.post("/api/factories/neuro/quiz/check", json={"question_id": "neuro-q05", "selected_index": 1}).json()
        assert q_res["correct"] is True
        pb = client.get("/api/factories/neuro/playbook")
        assert pb.status_code == 200 and "Neuroscience" in pb.text
