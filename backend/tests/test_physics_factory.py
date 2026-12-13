"""Tests for Classical Physics & Thermodynamics Knowledge Factory (parity, engines, routes, playbook)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_physics.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.physics.data import (  # noqa: E402
    PHYSICS_ATLAS,
    PHYSICS_LABS,
    PHYSICS_QUIZ_QUESTIONS,
    PHYSICS_RUBRIC_CHALLENGES,
    PHYSICS_SRS_CARDS,
    PHYSICS_UNITS,
    get_full_physics_curriculum,
)
from app.factories.physics.engine import (  # noqa: E402
    analyze_heat_conduction,
    analyze_wave_superposition,
    simulate_projectile,
)
from app.factories.physics.playbook import render_physics_playbook_html  # noqa: E402
from app.main import app  # noqa: E402


def test_physics_curriculum_parity():
    assert len(PHYSICS_UNITS) == 6
    assert len(PHYSICS_LABS) == 6
    assert sum(len(l["steps"]) for l in PHYSICS_LABS) == 18
    assert len(PHYSICS_QUIZ_QUESTIONS) == 12
    assert len(PHYSICS_RUBRIC_CHALLENGES) == 6
    assert len(PHYSICS_ATLAS["glossary"]) == 20
    assert len(PHYSICS_SRS_CARDS) == 24
    curr = get_full_physics_curriculum()
    assert curr["factory_id"] == "physics"


def test_physics_simulation_engines():
    vac = simulate_projectile(30.0, 45.0, gravity_ms2=9.81, drag_coeff=0.0)
    assert abs(vac["range_m"] - 91.74) < 0.25
    assert abs(vac["max_height_m"] - 22.94) < 0.25

    drag = simulate_projectile(30.0, 45.0, gravity_ms2=9.81, drag_coeff=0.02)
    assert drag["range_m"] < vac["range_m"]
    assert drag["impact_speed_ms"] < vac["impact_speed_ms"]

    cancel = analyze_wave_superposition(2.4, 2.4, phase_deg=180.0, harmonic_n=3)
    assert cancel["constructive_factor"] == 0.0
    assert cancel["nodes_count"] == 4

    beats = analyze_wave_superposition(3.0, 3.6, phase_deg=0.0, harmonic_n=1)
    assert abs(beats["beat_hz"] - 0.6) < 1e-6

    cu = analyze_heat_conduction(401.0, 300.0, 25.0, length_m=0.25)
    st = analyze_heat_conduction(16.0, 300.0, 25.0, length_m=0.25)
    assert cu["heat_flux_w_m2"] > st["heat_flux_w_m2"] * 20.0
    assert 40.0 < cu["carnot_max_efficiency_pct"] < 55.0


def test_physics_api_endpoints_and_playbook():
    with TestClient(app) as client:
        info = client.get("/api/suite/info")
        assert info.status_code == 200
        by_id = {f["id"]: f for f in info.json()["factories"]}
        assert by_id["physics"]["wing"] == "lore"
        assert by_id["physics"]["status"] == "active"

        curr = client.get("/api/factories/physics/curriculum")
        assert curr.status_code == 200
        assert curr.json()["factory_id"] == "physics"

        p = client.post("/api/factories/physics/analyze/projectile", json={"speed_ms": 30, "angle_deg": 45, "gravity_ms2": 1.62})
        assert p.status_code == 200
        assert p.json()["range_m"] > 500.0

        w = client.post("/api/factories/physics/analyze/waves", json={"freq1_hz": 2.0, "freq2_hz": 2.0, "phase_deg": 180.0})
        assert w.status_code == 200
        assert w.json()["constructive_factor"] == 0.0

        h = client.post("/api/factories/physics/analyze/heat", json={"k_w_mk": 401.0, "t_hot_c": 300.0, "t_cold_c": 25.0})
        assert h.status_code == 200
        assert h.json()["heat_flux_w_m2"] > 400000.0

        q = client.post("/api/factories/physics/quiz/check", json={"question_id": "phys-q1", "selected_index": 0})
        assert q.status_code == 200
        assert q.json()["correct"] is True

        m_res = client.post(
            "/api/factories/physics/analyze/mechanics",
            json={"mode": "collision", "m1_kg": 4.0, "v1_ms": 6.0, "m2_kg": 2.0, "v2_ms": 0.0, "restitution": 0.0},
        )
        assert m_res.status_code == 200
        m = m_res.json()
        assert abs(m["p_initial"] - m["p_final"]) < 0.01
        assert m["ke_lost_pct"] > 20.0

        em_res = client.post(
            "/api/factories/physics/analyze/em",
            json={"voltage_v": 12.0, "r1_ohm": 4.0, "r2_ohm": 8.0, "circuit_mode": "parallel", "coil_speed_rpm": 1200.0},
        )
        assert em_res.status_code == 200
        assert em_res.json()["r_eq_ohm"] < 4.0
        assert em_res.json()["peak_emf_v"] > 40.0

    pb = render_physics_playbook_html()
    assert "Classical Physics" in pb
    assert "Carnot" in pb
