"""Verification suite for Sociology, Behavior & Public Health (socpub) and Pre-Med MCAT links."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v313_socpub.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.socpub.router import export_socpub_snapshot, import_socpub_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_socpub_curriculum_biostats_epi_sociology_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 73
        sp_spec = next(f for f in suite["factories"] if f["id"] == "socpub")
        assert sp_spec["wing"] == "lore"
        assert sp_spec["icon"] == "heart-pulse"
        assert sp_spec["status"] == "active"

        curr = client.get("/api/factories/socpub/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert len(cdata["biostats_presets"]) == 5
        assert len(cdata["epi_presets"]) == 5
        assert len(cdata["soc_cases"]) == 4
        assert len(cdata["dev_cases"]) == 8
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 24
        assert len(cdata["formulas"]) == 10

        # 1. Biostats Lab: low prevalence PPV paradox & NNT calculation
        hiv = client.post(
            "/api/factories/socpub/labs/biostats",
            json={"preset": "hiv_elisa", "sensitivity_pct": 99.0, "specificity_pct": 98.0, "prevalence_pct": 0.5, "population_size": 10000},
        ).json()
        assert hiv["ppv_pct"] < 25.0
        assert hiv["npv_pct"] > 99.5
        assert hiv["lr_pos"] > 40.0
        assert len(hiv["ppv_curve"]) >= 10
        assert len(hiv["roc_points"]) >= 10

        statin = client.post(
            "/api/factories/socpub/labs/biostats",
            json={
                "preset": "statin_trial",
                "sensitivity_pct": 88.0,
                "specificity_pct": 90.0,
                "prevalence_pct": 12.0,
                "exposed_disease": 30,
                "exposed_healthy": 970,
                "unexposed_disease": 50,
                "unexposed_healthy": 950,
            },
        ).json()
        assert statin["exposure_table"]["is_protective"] is True
        assert abs(statin["exposure_table"]["arr_pct"] - 2.0) < 0.05
        assert statin["exposure_table"]["nnt"] == 50

        # 2. Epi & Study Design Lab: confounder inflation vs RCT & lead-time bias
        confounded = client.post(
            "/api/factories/socpub/labs/epi",
            json={"preset": "coffee_confounder", "study_type": "cohort", "inject_confounder": True, "true_hr": 0.98},
        ).json()
        assert confounded["crude_effect"] > confounded["adjusted_effect"]
        assert "Relative Risk" in confounded["valid_measure"]
        assert len(confounded["kaplan_meier"]) == 11

        lead = client.post(
            "/api/factories/socpub/labs/epi",
            json={"preset": "cancer_lead_time", "study_type": "cohort", "inject_lead_time": True, "true_hr": 0.96},
        ).json()
        assert lead["apparent_survival_gain_mo"] > lead["true_survival_gain_mo"]

        cc = client.post(
            "/api/factories/socpub/labs/epi",
            json={"preset": "mesothelioma_case_control", "study_type": "case_control", "inject_recall_bias": True, "true_hr": 2.4},
        ).json()
        assert "Odds Ratio" in cc["valid_measure"]

        # 3. Sociology Lenses & SDOH Intervention Lab + Case Check
        lens_low = client.post(
            "/api/factories/socpub/labs/lens",
            json={"case_id": "uncontrolled_asthma", "paradigm": "conflict", "income_support": 20, "clinic_access": 25, "neighborhood_safety": 20, "health_literacy": 30},
        ).json()
        lens_high = client.post(
            "/api/factories/socpub/labs/lens",
            json={"case_id": "uncontrolled_asthma", "paradigm": "conflict", "income_support": 90, "clinic_access": 90, "neighborhood_safety": 85, "health_literacy": 85},
        ).json()
        assert lens_high["composite_sdoh_index"] > lens_low["composite_sdoh_index"]
        assert lens_high["projected_readmission_risk_pct"] < lens_low["projected_readmission_risk_pct"]

        case_ok = client.post(
            "/api/factories/socpub/labs/case-check",
            json={"case_id": "case-piaget-conservation", "selected_index": 1},
        ).json()
        assert case_ok["is_correct"] is True

        # 4. Quiz, Playbook, MCAT Shared SRS & Snapshot round-trip
        qres = client.post(
            "/api/factories/socpub/quiz/check",
            json={"question_id": "sp-q3", "selected_index": 2},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/socpub/playbook")
        assert pb.status_code == 200 and "Sociology, Behavior" in pb.text

        shared = client.get("/api/srs/cards?factory_ids=mcat,socpub").json()
        assert {c["factory_id"] for c in shared["cards"]} == {"mcat", "socpub"}

        with database.SessionLocal() as db:
            snap = export_socpub_snapshot(db)
            assert len(snap["srs_cards"]) == 24
            import_socpub_snapshot(db, snap)
            assert len(export_socpub_snapshot(db)["srs_cards"]) == 24
