"""Tests for CogWorks v2.4.0 Lore Phase B (Music Theory & Acoustics, Astronomy & Astrophysics, Systems & Geopolitics)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.factories.astro.data import ASTRO_SRS_CARDS
from app.factories.astro.playbook import render_astro_playbook_html
from app.factories.geopolitics.data import GEOPOLITICS_SRS_CARDS
from app.factories.geopolitics.playbook import render_geopolitics_playbook_html
from app.factories.music.data import MUSIC_SRS_CARDS
from app.factories.music.playbook import render_music_playbook_html
from app.main import app


def test_lore_phase_b_parity_and_suite_version():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert tuple(int(p) for p in suite["suite"]["version"].split(".")) >= (2, 4, 0)
        assert len(suite["factories"]) >= 34
        lore_count = sum(1 for f in suite["factories"] if f["wing"] == "lore")
        forge_count = sum(1 for f in suite["factories"] if f["wing"] == "forge")
        missions_count = sum(1 for f in suite["factories"] if f["wing"] == "missions")
        assert lore_count >= 42 and forge_count >= 4 and missions_count >= 3

        for fid in ("music", "astro", "geopolitics"):
            curr = client.get(f"/api/factories/{fid}/curriculum").json()
            assert curr["factory_id"] == fid
            assert len(curr["units"]) == 6
            assert len(curr["labs"]) == 6
            assert sum(len(l["steps"]) for l in curr["labs"]) == 18
            assert len(curr["quiz_questions"]) == 12
            assert len(curr["rubric_challenges"]) == 6
            assert len(curr["glossary"]) == 20

            q0 = curr["quiz_questions"][0]
            sub = client.post(
                f"/api/factories/{fid}/quiz/submit",
                json={"question_id": q0["id"], "selected_index": q0["correct_index"]},
            )
            assert sub.status_code == 200 and sub.json()["correct"] is True
            assert client.get(f"/api/factories/{fid}/metrics").status_code == 200

    assert len(MUSIC_SRS_CARDS) == 24
    assert len(ASTRO_SRS_CARDS) == 24
    assert len(GEOPOLITICS_SRS_CARDS) == 24


def test_lore_phase_b_engines_and_playbooks():
    with TestClient(app) as client:
        # Music
        harm = client.post("/api/factories/music/analyze/harmonics", json={"f0_hz": 220}).json()
        assert harm["partials"][1]["freq_hz"] == 440.0 and len(harm["waveform"]) == 128
        iv = client.post("/api/factories/music/analyze/interval", json={"semitones": 4, "base_hz": 261.63}).json()
        assert abs(iv["cents_error"] - 13.69) < 0.2
        rhy = client.post("/api/factories/music/analyze/rhythm", json={"pulses_a": 3, "steps_a": 8, "pulses_b": 4, "steps_b": 8}).json()
        assert rhy["layer_a"]["pattern"] == [1, 0, 0, 1, 0, 0, 1, 0]

        # Astro
        orb = client.post("/api/factories/astro/analyze/orbit", json={"mass_solar": 1.0, "semi_major_au": 4.0, "eccentricity": 0.5}).json()
        assert orb["period_years"] == 8.0 and orb["v_peri_km_s"] > orb["v_apo_km_s"]
        star = client.post("/api/factories/astro/analyze/star", json={"mass_solar": 10.0}).json()
        assert star["lifetime_gyr"] < 0.05 and star["wien_peak_nm"] < 200
        cos = client.post("/api/factories/astro/analyze/cosmos", json={"distance_mpc": 300.0, "bh_mass_solar": 10.0, "radius_ratio": 1.1}).json()
        assert cos["redshift_z"] > 0.06 and cos["time_dilation_factor"] > 3.0

        # Geopolitics
        tr = client.post("/api/factories/geopolitics/analyze/trade", json={"blocked_points": ["suez", "malacca"], "tariff_pct": 10}).json()
        assert tr["extra_transit_days"] == 25.0 and tr["resilience_score"] < 60.0
        emp = client.post("/api/factories/geopolitics/analyze/empire", json={"radius_scale": 2.4, "tax_rate_pct": 22, "frontier_threat": 60}).json()
        assert emp["overstretched"] is True and emp["net_surplus"] < 0
        det = client.post("/api/factories/geopolitics/analyze/deterrence", json={"growth_gap": 85, "arms_reactivity": 85, "signaling_clarity": 20, "diplomacy_buffer": 15}).json()
        assert det["escalation_risk"] >= 65.0

    for doc in (render_music_playbook_html(), render_astro_playbook_html(), render_geopolitics_playbook_html()):
        assert "<!doctype html>" in doc.lower()
