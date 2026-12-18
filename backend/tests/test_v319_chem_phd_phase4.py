"""Tests for Chem PhD Phase 4: Orgo PhysOrg Lab, Inkwell Chem PhD Rubrics & ChemQual Mission Studio #60."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v319_chem_phd_phase4.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.database import SessionLocal  # noqa: E402
from app.factories.chemqual.router import export_chemqual_snapshot, import_chemqual_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_orgo_physorg_hammett_pericyclic_kie_curtin():
    with TestClient(app) as client:
        # 1. Hammett SN1 cumyl solvolysis with p-OMe (sigma+ = -0.78, rho = -4.54 -> >3,400x acceleration!)
        ham = client.post(
            "/api/factories/orgo/analyze/physorg",
            json={"mode": "hammett", "reaction_id": "sn1_cumyl", "substituent_id": "p-OMe"},
        ).json()["hammett"]
        assert ham["sigma_scale"] == "sigma_plus"
        assert ham["log_kx_kh"] > 3.4
        assert ham["kx_kh_ratio"] > 2500.0
        assert len(ham["plot_points"]) == 8

        # 2. Woodward-Hoffmann: 6pi thermal electrocyclization -> Disrotatory; 2+2 thermal -> Forbidden, h*nu -> Allowed
        w_6_th = client.post(
            "/api/factories/orgo/analyze/physorg",
            json={"mode": "pericyclic", "pericyclic_id": "electro_6e", "condition": "thermal"},
        ).json()["pericyclic"]
        assert "Disrotatory" in w_6_th["mode_result"]
        assert w_6_th["allowed"] is True

        w_22_th = client.post(
            "/api/factories/orgo/analyze/physorg",
            json={"mode": "pericyclic", "pericyclic_id": "cycloadd_2_2", "condition": "thermal"},
        ).json()["pericyclic"]
        assert w_22_th["allowed"] is False

        w_22_hv = client.post(
            "/api/factories/orgo/analyze/physorg",
            json={"mode": "pericyclic", "pericyclic_id": "cycloadd_2_2", "condition": "photochemical"},
        ).json()["pericyclic"]
        assert w_22_hv["allowed"] is True

        # 3. KIE & Curtin-Hammett: symmetric KIE ~ 6.9 at 298 K; minor conformer yields >95% product if TS barrier is 9 kJ/mol lower
        kc = client.post(
            "/api/factories/orgo/analyze/physorg",
            json={"mode": "kie_curtin", "temp_k": 298.15, "ts_symmetry": "symmetric", "dg_conf_kj": 7.0, "ddg_ts_kj": 9.0},
        ).json()["kie_curtin"]
        assert 5.5 < kc["primary_kie"] < 8.0
        assert kc["minor_conformer_pct"] < 10.0
        assert kc["minor_path_product_pct"] > 95.0


def test_inkwell_chemphd_labeled_rubrics_and_grading():
    with TestClient(app) as client:
        rubrics = client.get("/api/factories/inkwell/rubrics").json()
        chem = [r for r in rubrics if str(r["id"]).startswith("chemphd_")]
        assert {r["id"] for r in chem} == {
            "chemphd_jacs_manuscript",
            "chemphd_nsf_grfp",
            "chemphd_qual_proposal",
        }
        for r in chem:
            assert r["rubric_type"] == "Chem PhD & Graduate Research"
            assert r["grade_level"] == "Chem PhD / Graduate Research"
            assert r["name"].startswith("Chem PhD · ")

        graded = client.post(
            "/api/factories/inkwell/grade",
            json={
                "title": "Selectivity Switch in Pd-Catalyzed Cross-Coupling",
                "student_name": "Jordan Patel",
                "rubric_id": "chemphd_jacs_manuscript",
                "grade_level": "Chem PhD / Graduate Research",
                "essay_text": (
                    "Palladium-catalyzed C(sp2)-C(sp3) cross-coupling frequently fails when beta-hydride elimination outcompetes reductive elimination. "
                    "We hypothesized that a bulky bidentate biaryl phosphine forces cis geometry while accelerating reductive elimination. "
                    "Kinetic isotope labeling (kH/kD = 1.04) and Hg(0) amalgamation poisoning confirm homogeneous molecular PdL2 turnover rather than nanoparticle catalysis. "
                    "All isolated coupling products were unambiguously characterized by 2D HSQC/HMBC NMR, Orbitrap HRMS within 1.8 ppm mass accuracy, and chiral HPLC. "
                    "Control omissions of K2CO3 base halted transmetallation cleanly at oxidative addition intermediate Ar-Pd(II)-Br, defining substrate scope boundaries across electron-poor heterocycles."
                ),
                "force_local": True,
            },
        )
        assert graded.status_code == 200
        gdata = graded.json()
        assert gdata["rubric_id"] == "chemphd_jacs_manuscript"
        assert gdata["overall_score"] > 0


def test_chemqual_mission_exam_oral_chalk_readiness_playbook_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 69
        cq_spec = next(f for f in suite["factories"] if f["id"] == "chemqual")
        assert cq_spec["wing"] == "missions"
        assert cq_spec["status"] == "active"

        curr = client.get("/api/factories/chemqual/curriculum").json()
        assert len(curr["divisions"]) == 4
        assert curr["question_count"] == 24
        assert all("correct_index" not in q for q in curr["questions"])
        assert len(curr["oral_cases"]) == 4
        assert len(curr["chalk_talks"]) == 8
        assert len(curr["srs_cards"]) == 24

        # Start Organic Track exam (6 questions), answer 1 question, complete
        started = client.post(
            "/api/factories/chemqual/exam/start",
            json={"track": "org_track", "division_filter": "org_physorg"},
        ).json()
        assert started["target_questions"] == 6
        assert started["next_question"]["division"] == "org_physorg"

        answered = client.post(
            f"/api/factories/chemqual/exam/{started['id']}/answer",
            json={"question_id": started["next_question"]["id"], "selected_index": 1},
        ).json()
        assert answered["attempt"]["questions_answered"] == 1
        assert answered["review"]["linked_factory"] == "orgo"

        # Oral committee defense evaluation rewards rigorous controls & experimental verification
        weak_oral = client.post(
            "/api/factories/chemqual/oral/evaluate",
            json={"case_id": "oral_suzuki_cat", "response_text": "We just heat it up and it works fast.", "use_ai": False},
        ).json()
        strong_oral = client.post(
            "/api/factories/chemqual/oral/evaluate",
            json={
                "case_id": "oral_suzuki_cat",
                "response_text": (
                    "First, to distinguish homogeneous PdL2 catalysis from leached nanoparticles, I would run an Hg(0) amalgamation drop test, "
                    "a Maitlis hot-filtration / three-phase test, ICP-MS trace blank control, and monitor kinetic profiles for sigmoidal induction. "
                    "Second, base K2CO3 is strictly needed at the Transmetallation step (forming [R-B(OH)3]- and Ar-Pd-OH) rather than Oxidative Addition. "
                    "Third, electron-rich bulky biaryl phosphine ligands accelerate both Ar-Cl oxidative addition and steric-driven reductive elimination."
                ),
                "use_ai": False,
            },
        ).json()
        assert strong_oral["score_100"] > weak_oral["score_100"]
        assert strong_oral["band"] == "Committee Pass"

        # Rapid Chalk-Talk Check
        chalk_ok = client.post(
            "/api/factories/chemqual/chalk-talk/check",
            json={"drill_id": "ct-01", "selected_index": 0},
        ).json()
        assert chalk_ok["is_correct"] is True
        assert chalk_ok["linked_factory"] == "orgo"

        # Readiness & Playbook
        rd = client.get("/api/factories/chemqual/readiness").json()
        assert rd["srs_total"] == 24
        assert set(rd["divisions"].keys()) == {"org_physorg", "pchem_quantum", "inorg_cat", "analyt_spec"}

        pb = client.get("/api/factories/chemqual/playbook")
        assert pb.status_code == 200
        assert "Oral Committee Defense" in pb.text

    # Snapshot round-trip
    db = SessionLocal()
    try:
        snap = export_chemqual_snapshot(db)
        assert len(snap["srs_cards"]) == 24
        assert len(snap["attempts"]) >= 1
        import_chemqual_snapshot(db, snap)
        snap2 = export_chemqual_snapshot(db)
        assert len(snap2["srs_cards"]) == 24
    finally:
        db.close()
