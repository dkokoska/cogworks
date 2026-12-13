"""Tests for the Quantum Mechanics Knowledge Factory."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_quantum.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.quantum.physics import (  # noqa: E402
    compute_barrier_tunneling,
    compute_well_wavefunction,
    simulate_single_qubit,
    simulate_two_qubit_circuit,
)
from app.main import app  # noqa: E402


def test_quantum_curriculum_and_playbook():
    with TestClient(app) as client:
        res = client.get("/api/factories/quantum/curriculum")
        assert res.status_code == 200
        data = res.json()
        assert len(data["units"]) == 6
        assert len(data["labs"]) == 6
        assert len(data["circuit_presets"]) == 4
        assert len(data["quiz_questions"]) == 12

        pb = client.get("/api/suite/factories/quantum/playbook")
        assert pb.status_code == 200
        assert "Quantum Mechanics" in pb.text


def test_well_wavefunction_and_tunneling_physics():
    w3 = compute_well_wavefunction(n=3, width_nm=1.0)
    assert w3["nodes"] == 2
    assert abs(w3["integral_check"] - 1.0) < 0.02
    assert abs(w3["energy_ev"] - 9 * w3["energy_levels"][0]["energy_ev"]) < 0.01

    thin = compute_barrier_tunneling(energy_ev=2.0, barrier_ev=4.0, width_nm=0.25)
    thick = compute_barrier_tunneling(energy_ev=2.0, barrier_ev=4.0, width_nm=0.60)
    assert abs(thin["transmission"] + thin["reflection"] - 1.0) < 1e-4
    assert thin["transmission"] > thick["transmission"]


def test_bloch_and_bell_entanglement():
    hadamard = simulate_single_qubit(["H"], shots=100)
    assert abs(hadamard["probabilities"]["0"] - 0.5) < 1e-4
    assert abs(hadamard["bloch"]["x"] - 1.0) < 1e-4

    bell = simulate_two_qubit_circuit(
        [{"gate": "H", "target": 0}, {"gate": "CNOT", "control": 0, "target": 1}],
        shots=200,
    )
    assert bell["entangled"] is True
    assert abs(bell["purity"] - 0.5) < 1e-4
    by_basis = {a["basis"]: a["prob"] for a in bell["amplitudes"]}
    assert abs(by_basis["00"] - 0.5) < 1e-4
    assert abs(by_basis["11"] - 0.5) < 1e-4
    assert by_basis["01"] == 0.0
