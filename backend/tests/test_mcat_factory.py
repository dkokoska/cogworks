"""Verification suite for CogWorks v2.9.0 Forge/Lore/Missions reorg & MCAT Mastery Studio."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_mcat.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.core.registry import SUITE_META  # noqa: E402

from app.factories.mcat.data import MCAT_QUESTION_BANK, MCAT_SRS_CARDS  # noqa: E402
from app.main import app  # noqa: E402


def test_suite_v290_three_wings_and_mcat_curriculum():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == SUITE_META["version"]
        by_wing: dict[str, list[str]] = {"forge": [], "press": [], "lore": [], "missions": []}
        for f in suite["factories"]:
            by_wing.setdefault(f["wing"], []).append(f["id"])

        assert len(suite["factories"]) == 75
        assert len(by_wing["forge"]) == 4
        assert set(by_wing["forge"]) == {"distiller", "decision", "mathlab", "feynman"}
        assert len(by_wing["press"]) == 2
        assert set(by_wing["press"]) == {"inkwell", "scoop"}
        assert len(by_wing["lore"]) == 64
        assert len(by_wing["missions"]) == 5
        assert set(by_wing["missions"]) == {"deepdive", "cissp", "mcat", "lsat", "chemqual"}
        assert {"gamedesign", "gameeng", "culinary", "rhetoric", "quantfin", "matfluid", "distsys"} <= set(by_wing["lore"])

        curr = client.get("/api/factories/mcat/curriculum").json()
        assert len(curr["sections"]) == 4
        assert curr["question_count"] == 32
        assert len(curr["cars_passages"]) == 3
        assert len(curr["amino_acids"]) == 20
        assert curr["srs_count"] == 32
        assert len(MCAT_SRS_CARDS) == 32


def test_mcat_exam_labs_cars_playbook_and_snapshot():
    with TestClient(app) as client:
        # Start full 4-section exam session
        start = client.post("/api/factories/mcat/exam/start", json={"mode": "full_mix"})
        assert start.status_code == 200
        attempt = start.json()
        assert attempt["status"] == "active"
        assert attempt["target_questions"] == 12
        q = attempt["next_question"]
        assert q is not None
        assert "correct_index" not in q

        q_bank_map = {item["id"]: item for item in MCAT_QUESTION_BANK}
        # Answer first 3 questions correctly
        current_att = attempt
        for _ in range(3):
            cur_q = current_att["next_question"]
            ans_idx = q_bank_map[cur_q["id"]]["correct_index"]
            ans = client.post(
                f"/api/factories/mcat/exam/{attempt['id']}/answer",
                json={"question_id": cur_q["id"], "selected_index": ans_idx},
            )
            assert ans.status_code == 200
            body = ans.json()
            assert body["review"]["is_correct"] is True
            current_att = body["attempt"]

        readiness = client.get("/api/factories/mcat/readiness").json()
        assert readiness["total_questions_answered"] >= 3
        assert 472 <= readiness["projected_score"] <= 528

        # Biochem & Buffer Lab
        buf_eq = client.post(
            "/api/factories/mcat/labs/biochem-buffer",
            json={"pka": 4.76, "acid_m": 0.25, "base_m": 0.25, "ph_target": 7.4, "peptide_seq": "DEKRH"},
        ).json()
        assert abs(buf_eq["buffer_ph"] - 4.76) < 0.01
        assert buf_eq["in_buffer_zone"] is True
        assert 4.0 < buf_eq["isoelectric_pi"] < 10.0

        acidic = client.post(
            "/api/factories/mcat/labs/biochem-buffer",
            json={"pka": 4.76, "acid_m": 0.25, "base_m": 0.25, "ph_target": 7.4, "peptide_seq": "DDD"},
        ).json()
        assert acidic["net_charge"] < -2.0
        assert acidic["gel_migration"] == "Anode (+)"

        # Enzyme Kinetics & Poiseuille Flow Lab
        comp = client.post(
            "/api/factories/mcat/labs/kinetics-physio",
            json={"vmax": 100, "km": 20, "inhibitor_type": "competitive", "ki_ratio": 2.0, "radius_factor": 0.5},
        ).json()
        assert comp["vmax_app"] == 100.0
        assert comp["km_app"] > 20.0
        assert abs(comp["poiseuille_resistance_rel"] - 16.0) < 0.01

        noncomp = client.post(
            "/api/factories/mcat/labs/kinetics-physio",
            json={"vmax": 100, "km": 20, "inhibitor_type": "noncompetitive", "ki_ratio": 1.0},
        ).json()
        assert noncomp["km_app"] == 20.0
        assert noncomp["vmax_app"] < 100.0

        # CARS Check & Playbook
        cars = client.post(
            "/api/factories/mcat/cars/check",
            json={"passage_id": "cars-p1", "answers": [1, 1, 0]},
        )
        assert cars.status_code == 200
        assert cars.json()["correct_count"] == 3
        assert cars.json()["accuracy_pct"] == 100.0

        pb = client.get("/api/factories/mcat/playbook")
        assert pb.status_code == 200 and "MCAT Mastery Studio" in pb.text

        # Snapshot persistence
        snap = client.get("/api/suite/snapshot").json()
        assert "mcat" in snap["factories"]
        assert client.post("/api/suite/progress/reset").status_code == 200
        assert client.get("/api/factories/mcat/readiness").json()["total_questions_answered"] == 0
        assert client.post("/api/suite/snapshot", json={"factories": snap["factories"]}).status_code == 200
        assert client.get("/api/factories/mcat/readiness").json()["total_questions_answered"] >= 3


def test_mcat_lore_deep_links_foundations_and_shared_srs():
    with TestClient(app) as client:
        curr = client.get("/api/factories/mcat/curriculum").json()
        for q in MCAT_QUESTION_BANK:
            assert q["linked_factory"]
            assert q["linked_tab"]
            assert q["linked_chapter"]
        for eq in curr["equations"]:
            assert eq["linked_factory"]
            assert eq["linked_tab"]
            assert eq["linked_chapter"]

        ready_before = client.get("/api/factories/mcat/readiness").json()
        assert len(ready_before["lore_foundations"]) == 14
        assert len(ready_before["prescription_queue"]) == 3
        found_ids = {x["factory_id"] for x in ready_before["lore_foundations"]}
        assert {"physiology", "neuro", "socpub", "molbio"} <= found_ids
        biochem_before = next(x for x in ready_before["lore_foundations"] if x["factory_id"] == "biochem")
        assert biochem_before["cards_total"] >= 24

        # Shared multi-factory SRS fetch returns MCAT + Biochem + Physiology + Neuro cards together
        shared = client.get("/api/srs/cards?factory_ids=mcat,biochem,physiology,neuro").json()
        fids = {c["factory_id"] for c in shared["cards"]}
        assert fids == {"mcat", "biochem", "physiology", "neuro"}
        assert len(shared["cards"]) >= 104

        # Reviewing a biochem SRS card via shared deck updates MCAT's live Lore Foundation readiness
        bc_card = next(c for c in shared["cards"] if c["factory_id"] == "biochem")
        assert client.post(f"/api/srs/cards/{bc_card['id']}/review", json={"rating": 4}).status_code == 200
        ready_after = client.get("/api/factories/mcat/readiness").json()
        biochem_after = next(x for x in ready_after["lore_foundations"] if x["factory_id"] == "biochem")
        assert biochem_after["cards_due"] == biochem_before["cards_due"] - 1

