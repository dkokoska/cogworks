"""Verification suite for Physics Trifecta Phase 2 & 3 (Electromagnetism/Optics & Relativity/Particles, v2.8.0)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


def _ver_tuple(v: str) -> tuple[int, ...]:
    return tuple(int(p) for p in v.split("."))


def test_trifecta_suite_parity_and_em_factory():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert _ver_tuple(suite["suite"]["version"]) >= (2, 8, 0)
        by_id = {f["id"]: f for f in suite["factories"]}
        assert "em" in by_id and by_id["em"]["icon"] == "magnet"
        assert "relativity" in by_id and by_id["relativity"]["icon"] == "clock"
        assert by_id["em"]["metrics"]["total_cards"] == 24
        assert by_id["relativity"]["metrics"]["total_cards"] == 24

        curr = client.get("/api/factories/em/curriculum").json()
        assert curr["factory_id"] == "em"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 6
        assert sum(len(l["steps"]) for l in curr["labs"]) == 18
        assert len(curr["quiz_questions"]) == 10
        assert len(curr["rubric_challenges"]) == 6
        assert len(curr["glossary"]) == 18

        fld = client.post("/api/factories/em/analyze/field", json={"preset": "dipole", "q1_uc": 4.0, "q2_uc": -4.0}).json()
        assert len(fld["grid"]) == 40
        assert abs(fld["net_charge_uc"]) < 1e-6

        circ = client.post("/api/factories/em/analyze/circuit", json={"mode": "circuit_rc", "topology": "parallel", "r1_ohm": 10.0, "r2_ohm": 20.0}).json()
        assert circ["r_eq_ohm"] < 10.0
        assert len(circ["rc_curve"]) == 21

        far = client.post("/api/factories/em/analyze/circuit", json={"mode": "faraday", "rpm": 1500.0, "coil_turns": 80}).json()
        assert len(far["waveform"]) == 25
        assert far["peak_emf_v"] > 100.0

        snell = client.post("/api/factories/em/analyze/optics", json={"mode": "snell", "n1": 1.50, "n2": 1.00, "incident_deg": 50.0}).json()
        assert snell["total_internal_reflection"] is True

        lens = client.post("/api/factories/em/analyze/optics", json={"mode": "lens", "focal_length_cm": 15.0, "object_dist_cm": 10.0}).json()
        assert lens["is_real"] is False and lens["magnification"] > 1.0

        quiz = client.post("/api/factories/em/quiz/submit", json={"question_id": "em-q1", "selected_index": 1}).json()
        assert quiz["correct"] is True

        pb = client.get("/api/suite/factories/em/playbook")
        assert pb.status_code == 200 and "Electromagnetism" in pb.text


def test_relativity_factory_engines_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/relativity/curriculum").json()
        assert curr["factory_id"] == "relativity"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 6
        assert sum(len(l["steps"]) for l in curr["labs"]) == 18
        assert len(curr["quiz_questions"]) == 10
        assert len(curr["rubric_challenges"]) == 6
        assert len(curr["glossary"]) == 18
        assert len(curr["standard_model"]) == 17

        st = client.post("/api/factories/relativity/analyze/spacetime", json={"beta": 0.60, "proper_length_m": 100.0, "outbound_years": 5.0}).json()
        assert abs(st["gamma"] - 1.25) < 0.01
        assert abs(st["contracted_length_m"] - 80.0) < 0.1
        assert st["traveler_roundtrip_yr"] < st["earth_roundtrip_yr"]

        gps = client.post("/api/factories/relativity/analyze/gravity", json={"mass_solar": 1.0, "orbital_altitude_km": 20200.0, "impact_b_rs": 10.0}).json()
        assert gps["sr_clock_drift_us_day"] < -5.0
        assert gps["gr_clock_drift_us_day"] > 40.0
        assert 35.0 < gps["net_clock_drift_us_day"] < 42.0

        part = client.post("/api/factories/relativity/analyze/particles", json={"reaction_id": "dt_fusion", "half_life_s": 10.0, "initial_nuclei": 1000.0, "elapsed_s": 10.0}).json()
        assert abs(part["remaining_at_elapsed"] - 500.0) < 1.0
        assert len(part["binding_curve"]) == 14
        assert len(part["standard_model"]) == 17

        quiz = client.post("/api/factories/relativity/quiz/check", json={"question_id": "relat-q1", "selected_index": 1}).json()
        assert quiz["correct"] is True

        pb = client.get("/api/suite/factories/relativity/playbook")
        assert pb.status_code == 200 and "Relativity" in pb.text
