"""Verification suite for Pharmacology, Dosing & Immunology (pharma, Factory #71)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v360_pharma.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.pharma.router import export_pharma_snapshot, import_pharma_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_pharma_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 72
        ph_spec = next(f for f in suite["factories"] if f["id"] == "pharma")
        assert ph_spec["wing"] == "lore"
        assert ph_spec["icon"] == "heart-pulse"
        assert ph_spec["status"] == "active"

        curr = client.get("/api/factories/pharma/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["pk_presets"]) == 4
        assert len(cdata["receptor_presets"]) == 4
        assert len(cdata["immunity_presets"]) == 4
        assert len(cdata["resistance_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. PK multi-dose accumulation, loading bolus, renal toxicity & underdose
        maint = client.post("/api/factories/pharma/labs/pk", json={"dose_mg": 100, "interval_h": 8, "half_life_h": 8, "loading_mult": 1.0, "clearance_scale": 1.0}).json()
        assert maint["status"] == "therapeutic" and maint["time_to_mec_h"] == 8.0 and maint["toxic_h"] == 0.0
        load = client.post("/api/factories/pharma/labs/pk", json={"dose_mg": 100, "interval_h": 8, "half_life_h": 8, "loading_mult": 2.0, "clearance_scale": 1.0}).json()
        assert load["time_to_mec_h"] == 0.0 and load["in_window_h"] > 50.0 and load["toxic_h"] == 0.0
        renal = client.post("/api/factories/pharma/labs/pk", json={"dose_mg": 100, "interval_h": 8, "half_life_h": 8, "loading_mult": 1.0, "clearance_scale": 0.4}).json()
        assert renal["status"] == "toxic_accumulation" and renal["peak_conc"] > 35.0
        under = client.post("/api/factories/pharma/labs/pk", json={"dose_mg": 40, "interval_h": 12, "half_life_h": 8, "loading_mult": 1.0, "clearance_scale": 1.0}).json()
        assert under["status"] == "subtherapeutic" and under["time_to_mec_h"] is None

        # 2. Receptor Hill PD curves
        comp = client.post("/api/factories/pharma/labs/receptor", json={"mode": "competitive", "inhibitor_conc": 40, "hill_n": 1.5}).json()
        assert comp["ec50_nm"] == 50.0 and comp["surmountable"] is True and comp["emax_pct"] == 100.0
        noncomp = client.post("/api/factories/pharma/labs/receptor", json={"mode": "noncompetitive", "inhibitor_conc": 20, "hill_n": 1.5}).json()
        assert noncomp["ec50_nm"] == 10.0 and noncomp["surmountable"] is False and noncomp["emax_pct"] < 35.0

        # 3. Naive vs memory immunity
        naive = client.post("/api/factories/pharma/labs/immunity", json={"memory_primed": False, "immune_strength": 1.0, "virulence_rate": 0.85}).json()
        assert naive["symptomatic"] is True and naive["peak_pathogen"] > 50.0
        mem = client.post("/api/factories/pharma/labs/immunity", json={"memory_primed": True, "immune_strength": 1.0, "virulence_rate": 0.85}).json()
        assert mem["symptomatic"] is False and mem["clearance_day"] is not None and mem["clearance_day"] < 3.0

        # 4. Mutant Selection Window vs full course vs early stop vs combo
        msw = client.post("/api/factories/pharma/labs/resistance", json={"antibiotic_conc": 4.5, "stop_day": 10, "combo_therapy": False}).json()
        assert msw["in_msw"] is True and msw["outcome"] == "resistant_takeover" and msw["resistant_share_pct"] > 90.0
        full = client.post("/api/factories/pharma/labs/resistance", json={"antibiotic_conc": 12.0, "stop_day": 10, "combo_therapy": False}).json()
        assert full["cleared"] is True and full["outcome"] == "eradicated"
        early = client.post("/api/factories/pharma/labs/resistance", json={"antibiotic_conc": 12.0, "stop_day": 3, "combo_therapy": False}).json()
        assert early["cleared"] is False and early["outcome"] == "sensitive_relapse"
        combo = client.post("/api/factories/pharma/labs/resistance", json={"antibiotic_conc": 6.5, "stop_day": 10, "combo_therapy": True}).json()
        assert combo["cleared"] is True and combo["outcome"] == "eradicated"

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/pharma/quiz/check", json={"question_id": "ph-q5", "selected_index": 0}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/pharma/playbook")
        assert pb.status_code == 200 and "Mutant Selection" in pb.text
        links = _infer_lore_links("Pharmacokinetics Therapeutic Window, EC50 Antagonists & Antibiotic Resistance")
        assert any(lnk["factory_id"] == "pharma" for lnk in links)

        with database.SessionLocal() as db:
            import_pharma_snapshot(db, {"lab_progress": [{"lab_id": "ph-lab-1", "step_id": "ph-1-s1", "completed": True}]})
            snap = export_pharma_snapshot(db)
            assert any(item["step_id"] == "ph-1-s1" for item in snap["lab_progress"])
