"""Tests for the Cybersecurity Knowledge Factory."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_cyber.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.cyber.security import analyze_password_and_hash, evaluate_tls_config, inspect_jwt_scenario  # noqa: E402
from app.main import app  # noqa: E402


def test_cyber_curriculum_owasp_soc_and_playbook():
    with TestClient(app) as client:
        res = client.get("/api/factories/cyber/curriculum")
        assert res.status_code == 200
        data = res.json()
        assert len(data["units"]) == 6
        assert len(data["labs"]) == 6
        assert len(data["owasp_challenges"]) == 6
        assert len(data["soc_scenarios"]) == 4

        ow = client.post("/api/factories/cyber/owasp/owasp-sqli/check", json={"patch_index": 0})
        assert ow.status_code == 200
        assert ow.json()["correct"] is True

        soc = client.post(
            "/api/factories/cyber/soc/soc-cred-stuffing/check",
            json={"tactic": "Credential Access (TA0006)", "containment_index": 0},
        )
        assert soc.status_code == 200
        assert soc.json()["correct"] is True

        pb = client.get("/api/suite/factories/cyber/playbook")
        assert pb.status_code == 200
        assert "Cybersecurity Defense Playbook" in pb.text


def test_jwt_hash_and_tls_evaluators():
    valid = inspect_jwt_scenario("valid")
    assert valid["valid"] is True

    alg_none = inspect_jwt_scenario("alg_none")
    assert alg_none["valid"] is False
    assert alg_none["header"]["alg"] == "none"

    tampered = inspect_jwt_scenario("tampered_role")
    assert tampered["valid"] is False

    h = analyze_password_and_hash("correct-horse-battery-staple!")
    assert h["entropy_bits"] > 100
    assert len(h["pbkdf2_100k_salted"]) == 64

    strong_tls = evaluate_tls_config()
    weak_tls = evaluate_tls_config(self_signed=True, legacy_tls10=True)
    assert strong_tls["grade"] == "A+"
    assert weak_tls["score"] < 40
    assert weak_tls["grade"] == "F"
