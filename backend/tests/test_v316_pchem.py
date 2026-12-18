"""Verification suite for Physical Chemistry: Stat Mech, Quantum MOs & Dynamics (pchem)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v316_pchem.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.pchem.router import export_pchem_snapshot, import_pchem_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_pchem_curriculum_statmech_huckel_morse_phase_marcus_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 72
        pc_spec = next(f for f in suite["factories"] if f["id"] == "pchem")
        assert pc_spec["wing"] == "lore"
        assert pc_spec["icon"] == "flame"
        assert pc_spec["status"] == "active"

        curr = client.get("/api/factories/pchem/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 3
        assert len(cdata["quiz_questions"]) == 10
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24
        assert len(cdata["equations"]) == 8
        assert len(cdata["glossary"]) >= 16

        # Lab 1: Stat Mech Freeze-Out + Eyring TST
        sm_cold = client.post(
            "/api/factories/pchem/analyze/statmech",
            json={"molecule_id": "n2", "temp_k": 100.0, "activation_dh_kj": 65.0, "activation_ds_j": -45.0},
        ).json()
        sm_hot = client.post(
            "/api/factories/pchem/analyze/statmech",
            json={"molecule_id": "n2", "temp_k": 2200.0, "activation_dh_kj": 65.0, "activation_ds_j": -45.0},
        ).json()
        assert sm_cold["cv_total_r"] < sm_hot["cv_total_r"]
        assert sm_cold["cv_vib_r"] < 0.01
        assert sm_hot["cv_vib_r"] > 0.7
        assert len(sm_cold["cv_curve"]) >= 20
        assert "s^-1" in sm_cold["k_eyring_sci"]

        # Lab 2a: Huckel pi-MOs (Benzene aromatic vs Cyclobutadiene diradical)
        benz = client.post(
            "/api/factories/pchem/analyze/quantum-mo",
            json={"mode": "huckel", "system_id": "benzene"},
        ).json()
        assert "Aromatic" in benz["aromaticity"]
        assert benz["unpaired_electrons"] == 0
        assert benz["delocalization_beta"] == 2.0

        cbd = client.post(
            "/api/factories/pchem/analyze/quantum-mo",
            json={"mode": "huckel", "system_id": "cyclobutadiene"},
        ).json()
        assert "Antiaromatic" in cbd["aromaticity"]
        assert cbd["unpaired_electrons"] == 2
        assert cbd["delocalization_beta"] == 0.0

        # Lab 2b: Morse Anharmonic Oscillator
        morse = client.post(
            "/api/factories/pchem/analyze/quantum-mo",
            json={"mode": "morse", "de_ev": 4.5, "alpha_a": 1.9, "delta_r_a": 0.16},
        ).json()
        levels = morse["bound_levels"]
        assert len(levels) >= 4
        gap0 = levels[1]["energy_ev"] - levels[0]["energy_ev"]
        gap2 = levels[3]["energy_ev"] - levels[2]["energy_ev"]
        assert gap2 < gap0

        # Lab 3a: Binary Phase T-x Lever Rule
        phase = client.post(
            "/api/factories/pchem/analyze/phase-dynamics",
            json={"mode": "phase", "system_id": "eutectic_sn_pb", "x_b": 0.65, "temp_k": 490.0},
        ).json()
        assert round(phase["frac_left_pct"] + phase["frac_right_pct"], 1) == 100.0
        assert "Two-Phase" in phase["region"]

        # Lab 3b: Marcus Electron Transfer Inverted Region
        marcus_inv = client.post(
            "/api/factories/pchem/analyze/phase-dynamics",
            json={"mode": "marcus", "dg0_ev": -1.8, "lambda_ev": 1.0, "temp_et_k": 298.0},
        ).json()
        assert "Inverted" in marcus_inv["regime"]
        assert round(marcus_inv["dg_act_ev"], 3) == 0.16

        # Quiz + Playbook + Snapshot round-trip
        qc = client.post(
            "/api/factories/pchem/quiz/check",
            json={"question_id": "pchem-q3", "selected_index": 2},
        )
        assert qc.status_code == 200
        assert qc.json()["correct"] is True

        pb = client.get("/api/factories/pchem/playbook")
        assert pb.status_code == 200
        assert "Physical Chemistry" in pb.text

        with database.SessionLocal() as db:
            snap = export_pchem_snapshot(db)
            assert len(snap["srs_cards"]) == 24
            import_pchem_snapshot(db, snap)
            metrics = client.get("/api/factories/pchem/metrics").json()
            assert metrics["cards_total"] == 24
