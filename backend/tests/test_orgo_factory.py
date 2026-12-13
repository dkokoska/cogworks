"""Tests for the Organic Chemistry Knowledge Factory (RDKit, SN/E simulator, Spectroscopy, Playbook)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_orgo.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.orgo.chemistry import analyze_smiles, simulate_substitution_elimination  # noqa: E402
from app.main import app  # noqa: E402


def test_curriculum_completeness():
    with TestClient(app) as client:
        res = client.get("/api/factories/orgo/curriculum")
        assert res.status_code == 200
        data = res.json()
        assert len(data["units"]) == 6
        assert len(data["labs"]) == 6
        assert len(data["mechanisms"]) == 10
        assert len(data["spectroscopy"]) == 6
        assert len(data["rubric_challenges"]) == 6
        assert len(data["quiz_questions"]) == 12
        assert len(data["glossary"]) >= 28


def test_rdkit_molecule_analysis_chiral_and_groups():
    butanol = analyze_smiles("CC[C@H](O)C")
    assert butanol["formula"] == "C4H10O"
    assert butanol["ihd"] == 0.0
    assert len(butanol["chiral_centers"]) == 1
    assert butanol["chiral_centers"][0]["label"] in {"R", "S"}
    assert "<svg" in butanol["svg"]

    aspirin = analyze_smiles("CC(=O)Oc1ccccc1C(=O)O")
    assert aspirin["formula"] == "C9H8O4"
    assert aspirin["ihd"] == 6.0
    group_names = {g["name"] for g in aspirin["functional_groups"]}
    assert "Carboxylic Acid" in group_names
    assert "Ester" in group_names
    assert "Aromatic Ring" in group_names


def test_sne_simulator_core_pathways():
    sn2 = simulate_substitution_elimination("primary", "strong_nu_weak_base", "aprotic", "room")
    assert sn2["major_pathway"] == "SN2"
    assert sn2["percentages"]["SN2"] >= 90

    hofmann_e2 = simulate_substitution_elimination("tertiary", "bulky_base", "aprotic", "warm")
    assert hofmann_e2["major_pathway"] == "E2"
    assert "Hofmann" in hofmann_e2["regiochemistry"]

    sn1_solvolysis = simulate_substitution_elimination("tertiary", "weak_nu_weak_base", "protic", "room")
    assert sn1_solvolysis["major_pathway"] == "SN1"
    assert sn1_solvolysis["percentages"]["SN2"] == 0


def test_spectroscopy_check_and_playbook():
    with TestClient(app) as client:
        ok_res = client.post("/api/factories/orgo/spectroscopy/spec-ethanol/check", json={"candidate_id": "ethanol"})
        assert ok_res.status_code == 200
        assert ok_res.json()["correct"] is True

        wrong_res = client.post("/api/factories/orgo/spectroscopy/spec-ethanol/check", json={"candidate_id": "dme"})
        assert wrong_res.status_code == 200
        assert wrong_res.json()["correct"] is False

        pb = client.get("/api/suite/factories/orgo/playbook")
        assert pb.status_code == 200
        assert "Organic Chemistry Mastery Playbook" in pb.text
