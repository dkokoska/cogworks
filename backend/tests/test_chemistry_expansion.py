"""Tests for General Chemistry, Biochemistry & Molecular Medicine, and Kitchen & Flavor Chemistry."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_chem_expansion.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.biochem.data import BIOCHEM_PRESET_MOLECULES  # noqa: E402
from app.factories.culinary.data import CULINARY_FLAVOR_PRESETS  # noqa: E402
from app.main import app  # noqa: E402


def test_genchem_curriculum_simulators_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/genchem/curriculum").json()
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 6
        assert sum(len(l["steps"]) for l in curr["labs"]) == 18
        assert len(curr["quiz_questions"]) == 12
        assert len(curr["rubric_challenges"]) == 6
        assert len(curr["glossary"]) >= 20

        vsepr_h2o = client.post("/api/factories/genchem/vsepr", json={"molecule_id": "h2o"}).json()
        assert vsepr_h2o["molecular_geometry"] == "Bent"
        assert vsepr_h2o["polar"] is True

        vsepr_co2 = client.post("/api/factories/genchem/vsepr", json={"molecule_id": "co2"}).json()
        assert vsepr_co2["molecular_geometry"] == "Linear"
        assert vsepr_co2["polar"] is False

        phase_sc = client.post(
            "/api/factories/genchem/phase",
            json={"substance": "co2", "temp_c": 42.0, "pressure_atm": 85.0},
        ).json()
        assert "Supercritical" in phase_sc["phase"]

        titr_half = client.post(
            "/api/factories/genchem/titration",
            json={"acid_id": "acetic", "base_ml": 12.5, "indicator_id": "universal"},
        ).json()
        assert abs(titr_half["ph"] - 4.76) < 0.05

        eq_resp = client.post(
            "/api/factories/genchem/equilibrium",
            json={"reaction_id": "haber", "temp_c": 350.0, "pressure_atm": 200.0, "add_reactant": True},
        ).json()
        assert eq_resp["yield_pct"] > 30.0

        quiz = client.post(
            "/api/factories/genchem/quiz/check",
            json={"question_id": "gc-q1", "selected_index": 1},
        ).json()
        assert quiz["correct"] is True

        pb = client.get("/api/suite/factories/genchem/playbook")
        assert pb.status_code == 200
        assert "General" in pb.text


def test_biochem_kinetics_dna_rdkit_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/biochem/curriculum").json()
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 6
        assert sum(len(l["steps"]) for l in curr["labs"]) == 18
        assert len(curr["presets"]) == 8
        assert len(curr["quiz_questions"]) == 12
        assert len(curr["rubric_challenges"]) == 6
        assert len(curr["glossary"]) >= 20

        kin_comp = client.post(
            "/api/factories/biochem/kinetics",
            json={"vmax": 100, "km": 20, "inhibitor_type": "competitive", "inhibitor_conc": 30, "ki": 15},
        ).json()
        assert kin_comp["vmax_app"] == 100.0
        assert kin_comp["km_app"] > 20.0

        kin_noncomp = client.post(
            "/api/factories/biochem/kinetics",
            json={"vmax": 100, "km": 20, "inhibitor_type": "noncompetitive", "inhibitor_conc": 30, "ki": 15},
        ).json()
        assert kin_noncomp["vmax_app"] < 100.0
        assert kin_noncomp["km_app"] == 20.0

        sickle = client.post(
            "/api/factories/biochem/translate",
            json={"preset_id": "sickle_missense"},
        ).json()
        assert "Missense" in sickle["classification"]
        assert sickle["protein"] != sickle["wild_type_protein"]

        # Verify all 8 biochem preset SMILES parse cleanly via RDKit
        for preset in BIOCHEM_PRESET_MOLECULES:
            res = client.post("/api/factories/biochem/molecule", json={"smiles": preset["smiles"]})
            assert res.status_code == 200
            body = res.json()
            assert "<svg" in body["svg"]
            assert len(body["lipinski_checks"]) == 4

        pb = client.get("/api/suite/factories/biochem/playbook")
        assert pb.status_code == 200
        assert "Biochemistry" in pb.text


def test_culinary_maillard_emulsion_flavors_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/culinary/curriculum").json()
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 6
        assert sum(len(l["steps"]) for l in curr["labs"]) == 18
        assert len(curr["presets"]) == 8
        assert len(curr["quiz_questions"]) == 12
        assert len(curr["rubric_challenges"]) == 6
        assert len(curr["glossary"]) >= 20

        wet = client.post(
            "/api/factories/culinary/maillard",
            json={"temp_c": 175, "moisture_pct": 75, "ph": 6.2, "minutes": 4},
        ).json()
        dry = client.post(
            "/api/factories/culinary/maillard",
            json={"temp_c": 175, "moisture_pct": 12, "ph": 6.2, "minutes": 4},
        ).json()
        assert dry["maillard_score"] > wet["maillard_score"]

        emul_ok = client.post(
            "/api/factories/culinary/emulsion",
            json={"oil_pct": 70, "emulsifier_level": 75, "shear_energy": 85},
        ).json()
        assert "Stable" in emul_ok["state"]

        # Verify all 8 culinary flavor SMILES parse cleanly via RDKit
        for preset in CULINARY_FLAVOR_PRESETS:
            res = client.post("/api/factories/culinary/flavor", json={"smiles": preset["smiles"]})
            assert res.status_code == 200
            assert "<svg" in res.json()["svg"]

        pb = client.get("/api/suite/factories/culinary/playbook")
        assert pb.status_code == 200
        assert "Kitchen" in pb.text
