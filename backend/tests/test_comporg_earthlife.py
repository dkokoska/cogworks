"""Verification suite for CogWorks v2.12.0 Digital Logic (comporg) & Earth/Evolution (earthlife)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v212.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_comporg_curriculum_labs_quiz_playbook_and_snapshot():
    with TestClient(app) as client:
        curr = client.get("/api/factories/comporg/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        # 1) CMOS & NAND-XOR Lab
        gates = client.post(
            "/api/factories/comporg/labs/gates",
            json={"gate": "NAND_XOR", "a": 1, "b": 0, "vdd_v": 1.4, "freq_ghz": 3.0},
        )
        assert gates.status_code == 200
        gdata = gates.json()
        assert gdata["out"] == 1
        assert gdata["nand_chain"]["u1"] == 1
        assert gdata["voltage_ratio_vs_1v"] == 1.96

        # 2) 4-Bit ALU Signed Overflow + Subtraction
        alu_ov = client.post(
            "/api/factories/comporg/labs/alu",
            json={"a": 7, "b": 1, "op": "ADD", "signed_mode": True},
        )
        assert alu_ov.status_code == 200
        ov_data = alu_ov.json()
        assert ov_data["result_bin"] == "1000"
        assert ov_data["result_signed"] == -8
        assert ov_data["flags"]["V"] == 1
        assert ov_data["flags"]["N"] == 1

        alu_sub = client.post(
            "/api/factories/comporg/labs/alu",
            json={"a": 5, "b": 5, "op": "SUB", "signed_mode": True},
        )
        assert alu_sub.status_code == 200
        assert alu_sub.json()["flags"]["Z"] == 1
        assert alu_sub.json()["flags"]["C"] == 1
        assert alu_sub.json()["flags"]["V"] == 0

        # 3) 5-Stage RISC Pipeline Forwarding & Load-Use
        pipe_nofwd = client.post(
            "/api/factories/comporg/labs/pipeline",
            json={"program_id": "raw_alu", "forwarding": False},
        ).json()
        pipe_fwd = client.post(
            "/api/factories/comporg/labs/pipeline",
            json={"program_id": "raw_alu", "forwarding": True},
        ).json()
        assert pipe_nofwd["stalls"] > 0
        assert pipe_fwd["stalls"] == 0
        assert pipe_fwd["total_cycles"] < pipe_nofwd["total_cycles"]

        pipe_lu = client.post(
            "/api/factories/comporg/labs/pipeline",
            json={"program_id": "load_use", "forwarding": True},
        ).json()
        assert pipe_lu["stalls"] == 1

        # 4) Quiz + Playbook + Metrics + Snapshot
        q = client.post("/api/factories/comporg/quiz/check", json={"question_id": "co-q01", "selected_index": 1})
        assert q.status_code == 200 and q.json()["correct"] is True
        pb = client.get("/api/factories/comporg/playbook")
        assert pb.status_code == 200 and "Digital Logic" in pb.text

        m = client.get("/api/factories/comporg/metrics").json()
        assert m["total_cards"] == 24
        assert m["drills_completed"] >= 1


def test_earthlife_curriculum_labs_quiz_playbook_and_snapshot():
    with TestClient(app) as client:
        curr = client.get("/api/factories/earthlife/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 4
        assert len(cdata["srs_cards"]) == 24

        # 1) PopGen Heterozygote Advantage vs Drift
        pg = client.post(
            "/api/factories/earthlife/labs/popgen",
            json={"p0": 0.2, "w_aa": 0.8, "w_ab": 1.0, "w_bb": 0.6, "pop_size_n": 3000, "generations": 80},
        ).json()
        assert pg["equilibrium_p"] == 0.6667
        assert abs(pg["final_p_det"] - 0.6667) < 0.02

        pg_small = client.post(
            "/api/factories/earthlife/labs/popgen",
            json={"p0": 0.4, "w_aa": 1.0, "w_ab": 0.99, "w_bb": 0.98, "pop_size_n": 20, "generations": 60, "seed": 7},
        ).json()
        assert pg_small["drift_dominant"] is True

        # 2) Hawk-Dove ESS & Trophic Cascade
        hd = client.post(
            "/api/factories/earthlife/labs/ecology",
            json={"mode": "hawk_dove", "resource_v": 40.0, "injury_cost_c": 100.0, "init_hawk": 0.15},
        ).json()
        assert abs(hd["ess_hawk"] - 0.40) < 0.001
        assert abs(hd["ess_series"][-1]["p_hawk"] - 0.40) < 0.03

        tc_intact = client.post(
            "/api/factories/earthlife/labs/ecology",
            json={"mode": "trophic_cascade", "apex_removed": False},
        ).json()
        tc_removed = client.post(
            "/api/factories/earthlife/labs/ecology",
            json={"mode": "trophic_cascade", "apex_removed": True},
        ).json()
        assert tc_removed["final_apex"] == 0.0
        assert tc_removed["final_producers"] < tc_intact["final_producers"]

        # 3) Stefan-Boltzmann Planetary Climate EBM
        pre = client.post(
            "/api/factories/earthlife/labs/climate",
            json={"albedo": 0.30, "solar_wm2": 1361.0, "co2_ppm": 280.0, "sensitivity_c_per_doubling": 3.0},
        ).json()
        assert -19.0 < pre["t_bare_c"] < -17.5
        assert 14.0 < pre["t_surface_c"] < 15.5
        assert abs(pre["delta_f_wm2"]) < 0.01

        dbl = client.post(
            "/api/factories/earthlife/labs/climate",
            json={"preset": "doubled_co2", "sensitivity_c_per_doubling": 3.0},
        ).json()
        assert 3.65 < dbl["delta_f_wm2"] < 3.76
        assert abs((dbl["t_surface_c"] - pre["t_surface_c"]) - 3.0) < 0.15

        # 4) Quiz + Playbook + Metrics
        q = client.post("/api/factories/earthlife/quiz/check", json={"question_id": "el-q06", "selected_index": 1})
        assert q.status_code == 200 and q.json()["correct"] is True
        pb = client.get("/api/factories/earthlife/playbook")
        assert pb.status_code == 200 and "Evolution, Ecology" in pb.text

        m = client.get("/api/factories/earthlife/metrics").json()
        assert m["total_cards"] == 24
        assert m["drills_completed"] >= 1
