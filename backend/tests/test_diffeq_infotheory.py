"""Verification tests for Differential Equations & Chaos + Information Theory & Discrete Math (v2.11.0)."""

from __future__ import annotations

import math
import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_diffeq_info.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_diffeq_curriculum_phase_coupled_chaos_playbook_and_snapshot():
    with TestClient(app) as client:
        curr = client.get("/api/factories/diffeq/curriculum").json()
        assert curr["factory_id"] == "diffeq"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 4
        assert len(curr["quiz_questions"]) == 12
        assert len(curr["srs_cards"]) == 24

        # Underdamped Spiral vs Saddle Point eigenvalues
        spiral = client.post("/api/factories/diffeq/labs/phase", json={"preset": "underdamped"}).json()
        assert "Spiral" in spiral["classification"]
        assert spiral["discriminant"] < 0
        assert len(spiral["trajectory"]) >= 50

        saddle = client.post("/api/factories/diffeq/labs/phase", json={"preset": "saddle"}).json()
        assert "Saddle" in saddle["classification"]
        assert saddle["det"] < 0

        # SIR Herd Immunity (R0 = 3.0 -> HIT = 66.7%) + Lotka-Volterra
        sir_unvax = client.post("/api/factories/diffeq/labs/coupled", json={"mode": "sir", "beta": 0.45, "gamma": 0.15, "vaccination_pct": 0}).json()
        sir_vax = client.post("/api/factories/diffeq/labs/coupled", json={"mode": "sir", "beta": 0.45, "gamma": 0.15, "vaccination_pct": 70}).json()
        assert abs(sir_unvax["r0"] - 3.0) < 0.01
        assert abs(sir_unvax["herd_immunity_pct"] - 66.7) < 0.2
        assert sir_vax["r_eff"] < 1.0
        assert sir_vax["peak_infected_pct"] < sir_unvax["peak_infected_pct"]

        lv = client.post("/api/factories/diffeq/labs/coupled", json={"mode": "lotka"}).json()
        assert lv["eq_prey"] > 0 and lv["eq_pred"] > 0
        assert len(lv["lotka_series"]) >= 40

        # Logistic Chaos positive Lyapunov vs stable + Lorenz finite check
        stable = client.post("/api/factories/diffeq/labs/chaos", json={"mode": "logistic", "r": 2.8}).json()
        chaos = client.post("/api/factories/diffeq/labs/chaos", json={"mode": "logistic", "r": 3.9}).json()
        assert stable["lyapunov"] < 0
        assert chaos["lyapunov"] > 0.2

        lorenz = client.post("/api/factories/diffeq/labs/chaos", json={"mode": "lorenz", "rho": 28.0}).json()
        assert "Butterfly" in lorenz["lorenz_regime"]
        for pt in lorenz["lorenz_trace"]:
            assert not math.isnan(pt["x1"]) and not math.isnan(pt["z1"])

        # Quiz + Playbook + Snapshot roundtrip
        q_res = client.post("/api/factories/diffeq/quiz/check", json={"question_id": "de-q05", "selected_index": 2}).json()
        assert q_res["correct"] is True
        pb = client.get("/api/factories/diffeq/playbook")
        assert pb.status_code == 200 and "Differential Equations" in pb.text

        assert client.post("/api/srs/cards/diffeq-srs-01/review", json={"rating": 4}).status_code == 200
        snap = client.get("/api/suite/snapshot").json()
        assert "diffeq" in snap["factories"]


def test_infotheory_curriculum_huffman_kl_hamming_playbook_and_snapshot():
    with TestClient(app) as client:
        curr = client.get("/api/factories/infotheory/curriculum").json()
        assert curr["factory_id"] == "infotheory"
        assert len(curr["units"]) == 6
        assert len(curr["labs"]) == 4
        assert len(curr["quiz_questions"]) == 12
        assert len(curr["srs_cards"]) == 24

        # Uniform 4-symbol entropy == 2.0 & Skewed Huffman < Fixed Length
        unif = client.post("/api/factories/infotheory/labs/entropy", json={"text": "AAAABBBBCCCCDDDD"}).json()
        assert abs(unif["entropy_bits"] - 2.0) < 0.001
        assert unif["avg_code_len"] >= unif["entropy_bits"] - 1e-6

        skew = client.post("/api/factories/infotheory/labs/entropy", json={"text": "AAAAAAAAAABBBBCCDE"}).json()
        assert skew["avg_code_len"] >= skew["entropy_bits"] - 1e-6
        assert skew["avg_code_len"] < skew["fixed_len_bits"]

        # KL(P||P) == 0 & Asymmetric KL(P||Q) != KL(Q||P)
        matched = client.post("/api/factories/infotheory/labs/kl", json={"p_weights": [0.7, 0.2, 0.08, 0.02], "q_weights": [0.7, 0.2, 0.08, 0.02]}).json()
        assert matched["forward_kl_bits"] < 1e-4

        asym = client.post("/api/factories/infotheory/labs/kl", json={"p_weights": [0.75, 0.15, 0.08, 0.02], "q_weights": [0.04, 0.46, 0.3, 0.2]}).json()
        assert abs(asym["forward_kl_bits"] - asym["reverse_kl_bits"]) > 0.05
        assert asym["perplexity"] > 2.0

        # BSC Capacity bounds + Hamming (7,4) single-bit auto-recovery across all 7 bit positions
        noise_max = client.post("/api/factories/infotheory/labs/channel", json={"bsc_flip_p": 0.5}).json()
        noise_zero = client.post("/api/factories/infotheory/labs/channel", json={"bsc_flip_p": 0.0}).json()
        assert noise_max["bsc_capacity_bits"] == 0.0
        assert noise_zero["bsc_capacity_bits"] == 1.0

        for pos in range(1, 8):
            ecc = client.post("/api/factories/infotheory/labs/channel", json={"data_bits": "1011", "flip_bit_pos": pos}).json()
            assert ecc["syndrome_pos"] == pos
            assert ecc["decoded_data"] == "1011"
            assert ecc["recovery_success"] is True

        # Quiz + Playbook + Snapshot
        q_res = client.post("/api/factories/infotheory/quiz/check", json={"question_id": "info-q05", "selected_index": 1}).json()
        assert q_res["correct"] is True
        pb = client.get("/api/factories/infotheory/playbook")
        assert pb.status_code == 200 and "Information Theory" in pb.text

        assert client.post("/api/srs/cards/info-srs-01/review", json={"rating": 4}).status_code == 200
        snap = client.get("/api/suite/snapshot").json()
        assert "infotheory" in snap["factories"]
