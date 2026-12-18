"""Verification suite for Signal Processing, DSP & Acoustics (signals, Factory #62)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v351_signals.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.signals.router import export_signals_snapshot, import_signals_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_signals_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 62
        sig_spec = next(f for f in suite["factories"] if f["id"] == "signals")
        assert sig_spec["wing"] == "lore"
        assert sig_spec["icon"] == "radio"
        assert sig_spec["status"] == "active"

        curr = client.get("/api/factories/signals/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["fourier_presets"]) == 6
        assert len(cdata["nyquist_presets"]) == 5
        assert len(cdata["filter_presets"]) == 5
        assert len(cdata["fft2d_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Fourier Synth & Parseval Energy Conservation
        sq = client.post(
            "/api/factories/signals/labs/fourier",
            json={"harmonics": [1.0, 0.0, 0.333, 0.0, 0.2, 0.0, 0.143, 0.0], "fundamental_hz": 220},
        ).json()
        assert sq["parseval_diff"] < 1e-4
        assert sq["dominant_harmonic"] == 1
        assert sq["thd_pct"] > 30.0

        # 2. Nyquist Sampling Folding
        aliased = client.post(
            "/api/factories/signals/labs/nyquist",
            json={"signal_hz": 17.0, "sample_rate_hz": 20.0, "anti_alias": False, "window_type": "blackman"},
        ).json()
        assert aliased["is_aliased"] is True
        assert abs(aliased["alias_hz"] - 3.0) < 0.01
        assert aliased["window_sidelobe_db"] == -58.1

        # 3. Z-Plane Filter (60 Hz Notch vs Unstable Pole |p| > 1)
        notch = client.post(
            "/api/factories/signals/labs/zplane",
            json={"pole_r": 0.86, "pole_angle_deg": 55.0, "zero_r": 1.0, "zero_angle_deg": 55.0, "gain": 1.0},
        ).json()
        assert notch["bibo_stable"] is True
        assert notch["filter_kind"] == "notch"
        assert notch["notch_db"] < -30.0
        assert len(notch["impulse"]) == 32
        assert len(notch["bode"]) == 91

        unstable = client.post(
            "/api/factories/signals/labs/zplane",
            json={"pole_r": 1.06, "pole_angle_deg": 50.0, "zero_r": 0.5, "zero_angle_deg": 180.0, "gain": 1.0},
        ).json()
        assert unstable["bibo_stable"] is False
        assert unstable["filter_kind"] == "unstable_oscillator"
        assert unstable["impulse"][-1] > unstable["impulse"][0]

        # 4. 2D k-Space Mask
        notch2d = client.post(
            "/api/factories/signals/labs/fft2d",
            json={"scene_id": "rings_scanlines", "mask_mode": "notch_stripes", "cutoff_radius": 10.0},
        ).json()
        assert notch2d["effect"] == "periodic_stripe_removed"
        assert notch2d["snr_gain_db"] > 10.0

        # 5. Quiz, Playbook & Deep Dive Linking
        qres = client.post(
            "/api/factories/signals/quiz/check",
            json={"question_id": "sig_q5", "selected_index": 0},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/signals/playbook")
        assert pb.status_code == 200 and "Signal Processing" in pb.text

        dd_links = _infer_lore_links("Nyquist aliasing, Cooley-Tukey FFT, Z-plane pole-zero filter & 2D MRI k-space")
        assert any(lk["factory_id"] == "signals" for lk in dd_links)

        # 6. Snapshot Export / Import
        with database.SessionLocal() as db:
            snap = export_signals_snapshot(db)
            assert len(snap["srs_cards"]) == 36
            import_signals_snapshot(db, snap)
            assert len(export_signals_snapshot(db)["srs_cards"]) == 36
