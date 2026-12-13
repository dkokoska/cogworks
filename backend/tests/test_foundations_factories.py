"""Tests for CogWorks Shared Foundations factories: linalg, probstats, networking."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_foundations.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def _assert_full_lore_parity(client: TestClient, fid: str) -> dict:
    curr = client.get(f"/api/factories/{fid}/curriculum")
    assert curr.status_code == 200
    cdata = curr.json()
    assert cdata["factory_id"] == fid
    assert len(cdata["units"]) == 6
    assert len(cdata["labs"]) == 6
    assert sum(len(l["steps"]) for l in cdata["labs"]) == 18
    assert len(cdata["quiz_questions"]) == 12
    assert len(cdata["rubric_challenges"]) == 6
    assert len(cdata["glossary"]) >= 20

    q0 = cdata["quiz_questions"][0]
    qres = client.post(
        f"/api/factories/{fid}/quiz/submit",
        json={"question_id": q0["id"], "selected_index": q0["correct_index"]},
    )
    assert qres.status_code == 200
    assert qres.json()["correct"] is True

    srs = client.get(f"/api/srs/cards?factory_id={fid}")
    assert srs.status_code == 200
    assert len(srs.json()["cards"]) == 24

    pb = client.get(f"/api/suite/factories/{fid}/playbook")
    assert pb.status_code == 200
    return cdata


def test_linalg_curriculum_engines_and_playbook():
    with TestClient(app) as client:
        _assert_full_lore_parity(client, "linalg")

        hadamard = client.post(
            "/api/factories/linalg/analyze/matrix",
            json={"a": 0.7071, "b": 0.7071, "c": 0.7071, "d": -0.7071},
        )
        assert hadamard.status_code == 200
        hdata = hadamard.json()
        assert abs(hdata["det"] + 1.0) < 0.01
        assert hdata["rank"] == 2

        singular = client.post(
            "/api/factories/linalg/analyze/matrix",
            json={"a": 2.0, "b": 4.0, "c": 1.0, "d": 2.0},
        ).json()
        assert singular["is_singular"] is True
        assert singular["rank"] == 1

        dot_ortho = client.post(
            "/api/factories/linalg/analyze/dot",
            json={"ax": 0.0, "ay": 5.0, "bx": 3.0, "by": 0.0},
        ).json()
        assert dot_ortho["orthogonal"] is True
        assert abs(dot_ortho["angle_deg"] - 90.0) < 0.1


def test_probstats_curriculum_engines_and_playbook():
    with TestClient(app) as client:
        _assert_full_lore_parity(client, "probstats")

        rare = client.post(
            "/api/factories/probstats/analyze/bayes",
            json={"prevalence_pct": 1.0, "sensitivity_pct": 95.0, "false_positive_pct": 5.0, "population": 1000},
        )
        assert rare.status_code == 200
        rdata = rare.json()
        assert rdata["posterior_pct"] < 20.0

        clt = client.post(
            "/api/factories/probstats/analyze/clt",
            json={"pop_std": 1.0, "sample_n": 25},
        ).json()
        assert abs(clt["standard_error"] - 0.2) < 0.01


def test_networking_curriculum_engines_and_playbook():
    with TestClient(app) as client:
        _assert_full_lore_parity(client, "networking")

        cidr = client.post(
            "/api/factories/networking/analyze/cidr",
            json={"ip_cidr": "192.168.10.42/26"},
        )
        assert cidr.status_code == 200
        cdata = cidr.json()
        assert cdata["usable_hosts"] == 62
        assert cdata["network_address"] == "192.168.10.0"
        assert cdata["broadcast_address"] == "192.168.10.63"

        bdp = client.post(
            "/api/factories/networking/analyze/bdp",
            json={"bandwidth_mbps": 100.0, "rtt_ms": 80.0},
        ).json()
        assert abs(bdp["bdp_bytes"] - 1_000_000.0) < 5.0
