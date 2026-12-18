"""Verification suite for Quantum Computing, Circuits & Error Correction (qcomp, Factory #67)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v356_qcomp.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.qcomp.router import export_qcomp_snapshot, import_qcomp_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_qcomp_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 67
        qc_spec = next(f for f in suite["factories"] if f["id"] == "qcomp")
        assert qc_spec["wing"] == "lore"
        assert qc_spec["icon"] == "cpu"
        assert qc_spec["status"] == "active"

        curr = client.get("/api/factories/qcomp/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["circuit_presets"]) == 4
        assert len(cdata["grover_presets"]) == 4
        assert len(cdata["qec_presets"]) == 4
        assert len(cdata["bb84_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Bell entanglement & CHSH nonlocality vs separable product state
        bell = client.post(
            "/api/factories/qcomp/labs/circuit",
            json={"mode": "bell_phi_plus", "ry_theta_deg": 90.0, "apply_cnot": True, "apply_z_flip": False, "apply_h2": False},
        ).json()
        prod = client.post(
            "/api/factories/qcomp/labs/circuit",
            json={"mode": "product_separable", "ry_theta_deg": 90.0, "apply_cnot": False, "apply_z_flip": False, "apply_h2": False},
        ).json()
        assert bell["entanglement_ebits"] >= 0.99
        assert bell["chsh_score"] > 2.8 and bell["violates_bell"] is True
        assert prod["entanglement_ebits"] == 0.0 and prod["chsh_score"] == 2.0 and prod["violates_bell"] is False

        # 2. Grover optimal k=3 vs over-rotated k=6
        opt = client.post("/api/factories/qcomp/labs/grover", json={"target_index": 11, "iterations": 3, "n_qubits": 4}).json()
        over = client.post("/api/factories/qcomp/labs/grover", json={"target_index": 11, "iterations": 6, "n_qubits": 4}).json()
        assert opt["target_prob_pct"] > 95.0 and opt["is_overrotated"] is False
        assert over["target_prob_pct"] < 10.0 and over["is_overrotated"] is True

        # 3. Stabilizer QEC bit-flip rescue vs Z blindspot vs Shor-9 Y rescue
        x_fix = client.post("/api/factories/qcomp/labs/qec", json={"code_type": "bit_flip_3", "error_qubit": 1, "error_type": "X", "physical_p": 0.04}).json()
        z_bad = client.post("/api/factories/qcomp/labs/qec", json={"code_type": "bit_flip_3", "error_qubit": 0, "error_type": "Z", "physical_p": 0.04}).json()
        s9_y = client.post("/api/factories/qcomp/labs/qec", json={"code_type": "shor_9", "error_qubit": 1, "error_type": "Y", "physical_p": 0.03}).json()
        assert x_fix["detected"] is True and x_fix["recovered"] is True and x_fix["logical_corrupted"] is False
        assert z_bad["detected"] is False and z_bad["logical_corrupted"] is True
        assert s9_y["detected"] is True and s9_y["recovered"] is True and s9_y["below_threshold"] is True

        # 4. BB84 QBER clean channel vs Eve wiretap
        clean = client.post("/api/factories/qcomp/labs/bb84", json={"eve_rate": 0.0, "channel_noise": 0.01, "n_photons": 48, "seed": 23}).json()
        eve = client.post("/api/factories/qcomp/labs/bb84", json={"eve_rate": 1.0, "channel_noise": 0.0, "n_photons": 48, "seed": 23}).json()
        assert clean["qber_pct"] <= 6.0 and clean["eve_detected"] is False and clean["key_secure"] is True
        assert eve["qber_pct"] >= 15.0 and eve["eve_detected"] is True and eve["key_secure"] is False

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/qcomp/quiz/check", json={"question_id": "qc-q11", "selected_index": 2}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/qcomp/playbook")
        assert pb.status_code == 200 and "Grover" in pb.text
        links = _infer_lore_links("Grover Amplitude Amplification, Stabilizer QEC & BB84 Cryptography")
        assert any(lnk["factory_id"] == "qcomp" for lnk in links)

        with database.SessionLocal() as db:
            import_qcomp_snapshot(db, {"lab_progress": [{"lab_id": "qc-lab-1", "step_id": "qc-1-s1", "completed": True}]})
            snap = export_qcomp_snapshot(db)
            assert any(item["step_id"] == "qc-1-s1" for item in snap["lab_progress"])
