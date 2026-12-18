"""Tests for Analytical Chemistry, Instrumentation & Structure Elucidation (analyt) — Studio #59."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v318_analyt.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.core.models import LabProgress  # noqa: E402
from app.database import SessionLocal  # noqa: E402
from app.factories.analyt.router import export_analyt_snapshot, import_analyt_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_analyt_registered_and_curriculum_seeded():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 75
        analyt = next((f for f in suite["factories"] if f["id"] == "analyt"), None)
        assert analyt is not None
        assert analyt["wing"] == "lore"
        assert analyt["status"] == "active"

        curr = client.get("/api/factories/analyt/curriculum").json()
        assert curr["factory_id"] == "analyt"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 3
        assert len(curr["quiz_questions"]) == 10
        assert len(curr["rubric_challenges"]) == 4
        assert len(curr["srs_cards"]) == 24
        assert len(curr["equations"]) == 8

        metrics = client.get("/api/factories/analyt/metrics").json()
        assert metrics["cards_total"] == 24

        pb = client.get("/api/factories/analyt/playbook")
        assert pb.status_code == 200
        assert "Van Deemter" in pb.text


def test_analyt_spec_detective_and_hrms_isotopes():
    with TestClient(app) as client:
        # Unknown wrong guess hides revealed answer
        wrong = client.post(
            "/api/factories/analyt/analyze/spec",
            json={"mode": "unknown", "unknown_id": "4_bromoacetophenone", "guess_id": "4_chloroacetophenone"},
        ).json()
        assert wrong["verdict"] == "incorrect"
        assert wrong["revealed_name"] is None

        # Correct guess unlocks name + SMILES (+ SVG when RDKit installed)
        ok = client.post(
            "/api/factories/analyt/analyze/spec",
            json={"mode": "unknown", "unknown_id": "4_bromoacetophenone", "guess_id": "4_bromoacetophenone"},
        ).json()
        assert ok["verdict"] == "correct"
        assert ok["revealed_name"] == "4-Bromoacetophenone"
        assert ok["unknown"]["ihd"] == 5.0

        # HRMS formula check: 1 Cl + 1 Br -> 3:4:1 (M : M+2 : M+4) -> ~100 : ~131 : ~32
        hrms = client.post(
            "/api/factories/analyt/analyze/spec",
            json={"mode": "hrms", "c": 6, "h": 4, "n": 0, "o": 0, "cl": 1, "br": 1},
        ).json()["hrms_calc"]
        assert hrms["formula"] == "C6H4BrCl"
        assert hrms["ihd"] == 4.0
        bars = {b["label"]: b["intensity"] for b in hrms["isotope_bars"]}
        assert bars["M+2"] > 100.0 * 0.9 or bars["M+"] > 70.0  # Max normalized = 100; M+2 is tallest (4 vs 3)
        assert abs(bars["M+"] / bars["M+2"] - 0.76) < 0.08
        assert abs(bars["M+4"] / bars["M+2"] - 0.25) < 0.05


def test_analyt_chromatography_van_deemter_and_purnell():
    with TestClient(app) as client:
        # Sub-2 um UHPLC has much lower plate height C*u loss at 1.5 mL/min than 5 um HPLC
        hplc = client.post(
            "/api/factories/analyt/analyze/chromatography",
            json={"column_id": "hplc_5um", "flow_rate": 1.5, "length_mm": 150.0, "alpha": 1.25, "k2": 4.0},
        ).json()
        uhplc = client.post(
            "/api/factories/analyt/analyze/chromatography",
            json={"column_id": "uhplc_1_7um", "flow_rate": 1.5, "length_mm": 150.0, "alpha": 1.25, "k2": 4.0},
        ).json()
        assert hplc["h_curr_um"] > uhplc["h_curr_um"]
        assert uhplc["plates_n"] > hplc["plates_n"]
        assert uhplc["resolution_rs"] > hplc["resolution_rs"]
        assert len(hplc["van_deemter_curve"]) >= 12
        assert len(hplc["chromatogram_profile"]) >= 40

        gc = client.post(
            "/api/factories/analyt/analyze/chromatography",
            json={"column_id": "gc_capillary", "flow_rate": 2.0, "length_mm": 30000.0, "alpha": 1.15, "k2": 3.0},
        ).json()
        assert gc["a_um"] == 0.0  # Open-tubular GC eliminates eddy term A


def test_analyt_electrochem_cv_and_calib_grubbs_and_quiz_snapshot():
    with TestClient(app) as client:
        # N=2 fast reversible couple -> ~29.6 mV
        cv_rev = client.post(
            "/api/factories/analyt/analyze/electrochem",
            json={"mode": "cv", "n_electrons": 2, "scan_rate_mv_s": 50.0, "k0_cm_s": 0.5, "conc_mm": 2.0},
        ).json()["cv"]
        assert abs(cv_rev["delta_ep_nernst_mv"] - 29.6) < 0.2
        assert cv_rev["regime"] == "Nernstian Reversible"
        assert len(cv_rev["cv_points"]) == 72

        # Sluggish k0 at fast scan widens Delta E_p past Nernstian limit
        cv_quasi = client.post(
            "/api/factories/analyt/analyze/electrochem",
            json={"mode": "cv", "n_electrons": 1, "scan_rate_mv_s": 500.0, "k0_cm_s": 0.001, "conc_mm": 2.0},
        ).json()["cv"]
        assert cv_quasi["delta_ep_mv"] > 100.0

        # Grubbs outlier test
        clean = client.post(
            "/api/factories/analyt/analyze/electrochem",
            json={"mode": "calib", "inject_outlier": False},
        ).json()["calibration"]
        dirty = client.post(
            "/api/factories/analyt/analyze/electrochem",
            json={"mode": "calib", "inject_outlier": True},
        ).json()["calibration"]
        assert clean["outlier_rejected"] is False
        assert dirty["outlier_rejected"] is True
        assert dirty["grubbs_g_calc"] > dirty["grubbs_g_crit"]
        assert clean["loq_mm"] > clean["lod_mm"] > 0

        # Quiz endpoint check
        q_ok = client.post("/api/factories/analyt/quiz/check", json={"question_id": "aq-01", "selected_index": 0}).json()
        assert q_ok["correct"] is True

    # Snapshot export / import round-trip
    db = SessionLocal()
    try:
        db.add(LabProgress(factory_id="analyt", lab_id="spec-lab", step_id="an-spec-1", completed=True))
        db.commit()
        snap = export_analyt_snapshot(db)
        assert len(snap["srs_cards"]) == 24
        assert any(lp["step_id"] == "an-spec-1" for lp in snap["lab_progress"])
        import_analyt_snapshot(db, snap)
        snap2 = export_analyt_snapshot(db)
        assert len(snap2["srs_cards"]) == 24
    finally:
        db.close()
