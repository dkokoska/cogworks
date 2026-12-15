"""Verification suite for Molecular Genetics, Lab Methods & Microbiology (molbio) and MCAT BBLS links."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v314_molbio.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.molbio.router import export_molbio_snapshot, import_molbio_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_molbio_curriculum_assays_pedigrees_micro_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 57
        mb_spec = next(f for f in suite["factories"] if f["id"] == "molbio")
        assert mb_spec["wing"] == "lore"
        assert mb_spec["icon"] == "dna"
        assert mb_spec["status"] == "active"

        curr = client.get("/api/factories/molbio/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert len(cdata["protein_presets"]) == 4
        assert len(cdata["dna_presets"]) == 2
        assert len(cdata["pedigree_cases"]) == 5
        assert len(cdata["organisms"]) == 6
        assert len(cdata["drugs"]) == 9
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 24

        # 1. Protein SDS-PAGE & Blots: IgG 150 kDa non-reducing vs 50 + 25 kDa reducing
        igg_nonred = client.post(
            "/api/factories/molbio/labs/gel-blot",
            json={"mode": "protein", "protein_preset": "igg_antibody", "gel_condition": "sds_nonreducing", "blot_type": "coomassie"},
        ).json()
        assert [b["size"] for b in igg_nonred["bands"]] == [150]

        igg_red = client.post(
            "/api/factories/molbio/labs/gel-blot",
            json={"mode": "protein", "protein_preset": "igg_antibody", "gel_condition": "sds_reducing", "blot_type": "coomassie"},
        ).json()
        assert [b["size"] for b in igg_red["bands"]] == [50, 25]

        igg_western = client.post(
            "/api/factories/molbio/labs/gel-blot",
            json={"mode": "protein", "protein_preset": "igg_antibody", "gel_condition": "sds_reducing", "blot_type": "western"},
        ).json()
        assert [b["size"] for b in igg_western["bands"]] == [50]

        # DNA Circular vs Linear cuts + RT-qPCR ΔΔCt
        circ = client.post(
            "/api/factories/molbio/labs/gel-blot",
            json={"mode": "dna", "dna_preset": "circular_plasmid_6kb", "enzymes": ["EcoRI"], "delta_delta_ct": -3.0},
        ).json()
        assert [b["size"] for b in circ["bands"]] == [3.5, 2.5]
        assert abs(circ["qpcr_fold_change"] - 8.0) < 0.01

        lin = client.post(
            "/api/factories/molbio/labs/gel-blot",
            json={"mode": "dna", "dna_preset": "linear_amplicon_45kb", "enzymes": ["EcoRI"]},
        ).json()
        assert len(lin["bands"]) == 3

        # 2. Pedigrees & Linkage (cM)
        ped = client.post(
            "/api/factories/molbio/labs/pedigree",
            json={"mode": "pedigree", "case_id": "hemophilia_xlr", "guessed_pattern": "x_linked_recessive"},
        ).json()
        assert ped["is_correct"] is True

        link = client.post(
            "/api/factories/molbio/labs/pedigree",
            json={"mode": "linkage", "parental_count": 760, "recom_ab": 120, "recom_bc": 50, "recom_ac": 70},
        ).json()
        assert link["gene_order"] == "A — C — B"

        # 3. Microbe / Viral Pharmacology & Lac Operon
        vanc_ecoli = client.post(
            "/api/factories/molbio/labs/microbe",
            json={"mode": "pathogen", "organism_id": "e_coli", "drug_id": "vancomycin"},
        ).json()
        assert "Intrinsic Resistance" in vanc_ecoli["efficacy"]

        vanc_staph = client.post(
            "/api/factories/molbio/labs/microbe",
            json={"mode": "pathogen", "organism_id": "staph_aureus", "drug_id": "vancomycin"},
        ).json()
        assert "Effective" in vanc_staph["efficacy"]

        azt_hiv = client.post(
            "/api/factories/molbio/labs/microbe",
            json={"mode": "pathogen", "organism_id": "hiv_retrovirus", "drug_id": "azt_nrti"},
        ).json()
        assert "Effective" in azt_hiv["efficacy"]

        lac_basal = client.post(
            "/api/factories/molbio/labs/microbe",
            json={"mode": "operon", "glucose_high": True, "lactose_present": True, "mutant_mode": "wild_type"},
        ).json()
        assert "Low Basal" in lac_basal["transcription_level"]

        lac_max = client.post(
            "/api/factories/molbio/labs/microbe",
            json={"mode": "operon", "glucose_high": False, "lactose_present": True, "mutant_mode": "wild_type"},
        ).json()
        assert "MAXIMAL" in lac_max["transcription_level"]

        # 4. Quiz, Playbook, MCAT Shared SRS & Snapshot round-trip
        qres = client.post(
            "/api/factories/molbio/quiz/check",
            json={"question_id": "mb-q3", "selected_index": 1},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/molbio/playbook")
        assert pb.status_code == 200 and "Molecular Genetics" in pb.text

        shared = client.get("/api/srs/cards?factory_ids=mcat,molbio").json()
        assert {c["factory_id"] for c in shared["cards"]} == {"mcat", "molbio"}

        with database.SessionLocal() as db:
            snap = export_molbio_snapshot(db)
            assert len(snap["srs_cards"]) == 24
            import_molbio_snapshot(db, snap)
            assert len(export_molbio_snapshot(db)["srs_cards"]) == 24
