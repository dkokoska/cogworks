"""Verification suite for Inorganic, Symmetry & Organometallic Chemistry (inorg)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v317_inorg.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.inorg.router import export_inorg_snapshot, import_inorg_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_inorg_curriculum_symmetry_cft_organomet_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 58
        in_spec = next(f for f in suite["factories"] if f["id"] == "inorg")
        assert in_spec["wing"] == "lore"
        assert in_spec["icon"] == "atom"
        assert in_spec["status"] == "active"

        curr = client.get("/api/factories/inorg/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 3
        assert len(cdata["quiz_questions"]) == 10
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24
        assert len(cdata["equations"]) == 8
        assert len(cdata["glossary"]) >= 16

        # Lab 1: Symmetry & Character Tables (SF6 vs H2O)
        sf6 = client.post(
            "/api/factories/inorg/analyze/symmetry",
            json={"molecule_id": "sf6"},
        ).json()
        assert sf6["point_group"] == "Oh"
        assert sf6["has_inversion"] is True
        assert sf6["mutual_exclusion"] is True

        h2o = client.post(
            "/api/factories/inorg/analyze/symmetry",
            json={"molecule_id": "h2o"},
        ).json()
        assert h2o["point_group"] == "C2v"
        assert h2o["is_polar"] is True
        assert h2o["has_inversion"] is False
        assert h2o["mutual_exclusion"] is False

        # Lab 2: CFT / LFT Spin Crossover & Jahn-Teller
        fe_cn = client.post(
            "/api/factories/inorg/analyze/cft",
            json={"d_electrons": 6, "geometry": "octahedral", "ligand_id": "cn"},
        ).json()
        assert "Low-Spin" in fe_cn["spin_state"]
        assert fe_cn["unpaired_electrons"] == 0
        assert fe_cn["mu_eff_bm"] == 0.0
        assert round(fe_cn["cfse_delta"], 2) == -2.4

        fe_h2o = client.post(
            "/api/factories/inorg/analyze/cft",
            json={"d_electrons": 6, "geometry": "octahedral", "ligand_id": "h2o"},
        ).json()
        assert "High-Spin" in fe_h2o["spin_state"]
        assert fe_h2o["unpaired_electrons"] == 4
        assert fe_h2o["mu_eff_bm"] == 4.9

        cu_d9 = client.post(
            "/api/factories/inorg/analyze/cft",
            json={"d_electrons": 9, "geometry": "octahedral", "ligand_id": "h2o"},
        ).json()
        assert "Strong" in cu_d9["jahn_teller"]

        # Lab 3: 18-Electron Counting & Catalytic Cycles
        ferrocene = client.post(
            "/api/factories/inorg/analyze/organometallic",
            json={"mode": "count", "preset_id": "ferrocene"},
        ).json()
        assert ferrocene["d_count"] == 6
        assert ferrocene["total_ve"] == 18

        wilk = client.post(
            "/api/factories/inorg/analyze/organometallic",
            json={"mode": "count", "preset_id": "wilkinson"},
        ).json()
        assert wilk["d_count"] == 8
        assert wilk["total_ve"] == 16

        suzuki = client.post(
            "/api/factories/inorg/analyze/organometallic",
            json={"mode": "cycle", "cycle_id": "suzuki", "step_index": 1},
        ).json()
        assert suzuki["total_steps"] == 4
        assert "Oxidative Addition" in suzuki["active_step"]["elementary_step"]

        # Quiz + Playbook + Snapshot round-trip
        qc = client.post(
            "/api/factories/inorg/quiz/check",
            json={"question_id": "inorg-q1", "selected_index": 1},
        )
        assert qc.status_code == 200
        assert qc.json()["correct"] is True

        pb = client.get("/api/factories/inorg/playbook")
        assert pb.status_code == 200
        assert "Inorganic, Symmetry" in pb.text

        with database.SessionLocal() as db:
            snap = export_inorg_snapshot(db)
            assert len(snap["srs_cards"]) == 24
            import_inorg_snapshot(db, snap)
            metrics = client.get("/api/factories/inorg/metrics").json()
            assert metrics["cards_total"] == 24
