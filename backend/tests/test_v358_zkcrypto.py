"""Verification suite for Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices (zkcrypto, Factory #69)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v358_zkcrypto.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.zkcrypto.router import export_zkcrypto_snapshot, import_zkcrypto_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_zkcrypto_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 74
        zk_spec = next(f for f in suite["factories"] if f["id"] == "zkcrypto")
        assert zk_spec["wing"] == "lore"
        assert zk_spec["icon"] == "shield"
        assert zk_spec["status"] == "active"

        curr = client.get("/api/factories/zkcrypto/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["ecc_presets"]) == 4
        assert len(cdata["shamir_presets"]) == 4
        assert len(cdata["zkp_presets"]) == 4
        assert len(cdata["lwe_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Elliptic Curve ECDH over F_97 + order-wrap negation + Eve guess
        std = client.post("/api/factories/zkcrypto/labs/ecc", json={"alice_secret": 17, "bob_secret": 41, "eve_guess": 12}).json()
        assert std["shared_match"] is True
        assert std["eve_cracked"] is False
        assert len(std["curve_points"]) == 88
        wrap = client.post("/api/factories/zkcrypto/labs/ecc", json={"alice_secret": 88, "bob_secret": 19, "eve_guess": 5}).json()
        assert wrap["alice_pub"] == {"x": 0, "y": 95}
        lucky_eve = client.post("/api/factories/zkcrypto/labs/ecc", json={"alice_secret": 23, "bob_secret": 54, "eve_guess": 23}).json()
        assert lucky_eve["eve_cracked"] is True

        # 2. Shamir Secret Sharing exact Lagrange recovery vs k-1 zero leakage
        exact = client.post("/api/factories/zkcrypto/labs/shamir", json={"secret": 42, "threshold": 3, "total_shares": 5, "active_indices": [1, 2, 3]}).json()
        assert exact["is_exact_recovery"] is True
        assert exact["recovered_secret"] == 42
        assert exact["rival_curves"] == []
        short = client.post("/api/factories/zkcrypto/labs/shamir", json={"secret": 42, "threshold": 3, "total_shares": 5, "active_indices": [1, 2]}).json()
        assert short["is_exact_recovery"] is False
        assert short["recovered_secret"] is None
        assert len(short["rival_curves"]) == 3

        # 3. Zero-Knowledge 3-Coloring completeness vs soundness catch vs lucky 3 rounds
        honest = client.post("/api/factories/zkcrypto/labs/zkp", json={"honest_prover": True, "rounds": 20, "seed": 42}).json()
        assert honest["accepted"] is True
        assert honest["caught_round"] is None
        assert honest["leakage_bits"] == 0.0
        cheater = client.post("/api/factories/zkcrypto/labs/zkp", json={"honest_prover": False, "rounds": 25, "seed": 42}).json()
        assert cheater["accepted"] is False
        assert cheater["caught_round"] == 3
        lucky = client.post("/api/factories/zkcrypto/labs/zkp", json={"honest_prover": False, "rounds": 3, "seed": 19}).json()
        assert lucky["accepted"] is True
        assert lucky["caught_round"] is None

        # 4. LWE Lattice Babai CVP good vs bad basis & Goldilocks noise window
        good = client.post("/api/factories/zkcrypto/labs/lwe", json={"basis_mode": "good", "noise_sigma": 1.4, "seed": 42}).json()
        assert good["babai_recovered"] is True
        assert good["regime"] == "goldilocks_secure"
        assert good["decryption_error_pct"] == 0.0
        bad = client.post("/api/factories/zkcrypto/labs/lwe", json={"basis_mode": "bad", "noise_sigma": 1.4, "seed": 42}).json()
        assert bad["babai_recovered"] is False
        zero = client.post("/api/factories/zkcrypto/labs/lwe", json={"basis_mode": "good", "noise_sigma": 0.0, "seed": 42}).json()
        assert zero["regime"] == "insecure_linear_break"
        wrap_fail = client.post("/api/factories/zkcrypto/labs/lwe", json={"basis_mode": "good", "noise_sigma": 5.2, "seed": 42}).json()
        assert wrap_fail["regime"] == "decryption_wrap_failure"
        assert wrap_fail["decryption_error_pct"] > 15.0

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/zkcrypto/quiz/check", json={"question_id": "zk-q3", "selected_index": 0}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/zkcrypto/playbook")
        assert pb.status_code == 200 and "Shamir" in pb.text
        links = _infer_lore_links("Elliptic Curve ECDH, Shamir Secret Sharing, Zero-Knowledge Proofs & LWE Lattices")
        assert any(lnk["factory_id"] == "zkcrypto" for lnk in links)

        with database.SessionLocal() as db:
            import_zkcrypto_snapshot(db, {"lab_progress": [{"lab_id": "zk-lab-1", "step_id": "zk-1-s1", "completed": True}]})
            snap = export_zkcrypto_snapshot(db)
            assert any(item["step_id"] == "zk-1-s1" for item in snap["lab_progress"])
