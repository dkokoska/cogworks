"""Tests for the CISSP Mastery Wield Studio factory."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_cissp.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.cissp.data import (  # noqa: E402
    CISSP_DOMAINS,
    CISSP_MANAGER_DILEMMAS,
    CISSP_QUESTION_BANK,
    CISSP_SRS_CARDS,
)
from app.main import app  # noqa: E402


def test_cissp_curriculum_completeness():
    assert len(CISSP_DOMAINS) == 8
    assert sum(d["weight_pct"] for d in CISSP_DOMAINS) == 100
    assert len(CISSP_QUESTION_BANK) == 48
    assert len(CISSP_MANAGER_DILEMMAS) == 10
    assert len(CISSP_SRS_CARDS) == 32


def test_cissp_cat_lifecycle_labs_dilemmas_and_playbook():
    by_id = {q["id"]: q for q in CISSP_QUESTION_BANK}

    with TestClient(app) as client:
        curr = client.get("/api/factories/cissp/curriculum")
        assert curr.status_code == 200
        c_body = curr.json()
        assert len(c_body["domains"]) == 8
        assert c_body["question_bank_summary"]["total"] == 48

        # 1) CAT Domain Drill lifecycle (6 questions -> auto completes)
        start = client.post(
            "/api/factories/cissp/cat/start",
            json={"mode": "domain_drill", "domain_filter": "d1-risk", "strict_no_backtrack": True},
        )
        assert start.status_code == 200
        att = start.json()
        assert att["status"] == "active"
        assert att["next_question"] is not None
        att_id = att["id"]

        last_theta = att["theta"]
        while att["status"] == "active" and att["next_question"]:
            q = att["next_question"]
            correct_idx = by_id[q["id"]]["correct_index"]
            ans = client.post(
                f"/api/factories/cissp/cat/{att_id}/answer",
                json={"question_id": q["id"], "selected_index": correct_idx},
            )
            assert ans.status_code == 200
            a_body = ans.json()
            assert a_body["review"]["is_correct"] is True
            assert a_body["attempt"]["theta"] > last_theta or a_body["attempt"]["theta"] == 2.8
            last_theta = a_body["attempt"]["theta"]
            att = a_body["attempt"]

        assert att["status"] == "passed"
        assert att["questions_answered"] == 6
        assert att["scaled_score"] >= 700

        # Readiness radar reflects completed answers
        ready = client.get("/api/factories/cissp/readiness")
        assert ready.status_code == 200
        r_body = ready.json()
        assert r_body["total_questions_answered"] == 6
        assert r_body["readiness_score"] > 0

        # Delete attempt cleanly
        d_resp = client.delete(f"/api/factories/cissp/cat/{att_id}")
        assert d_resp.status_code == 200

        # 2) Risk & BCP Calculator (pass + MTD breach)
        rb_ok = client.post(
            "/api/factories/cissp/simulate/risk-bcp",
            json={
                "asset_value": 2_000_000,
                "exposure_factor_pct": 25,
                "aro_before": 0.25,
                "aro_after": 0.05,
                "safeguard_annual_cost": 40_000,
                "mtd_hours": 12,
                "rto_hours": 8,
                "wrt_hours": 2,
                "rpo_hours": 4,
            },
        )
        assert rb_ok.status_code == 200
        rb = rb_ok.json()
        assert rb["sle"] == 500_000.0
        assert rb["ale_before"] == 125_000.0
        assert rb["ale_after"] == 25_000.0
        assert rb["net_annual_roi"] == 60_000.0
        assert rb["mtd_valid"] is True

        rb_breach = client.post(
            "/api/factories/cissp/simulate/risk-bcp",
            json={"mtd_hours": 12, "rto_hours": 14, "wrt_hours": 4},
        )
        assert rb_breach.status_code == 200
        assert rb_breach.json()["mtd_valid"] is False
        assert rb_breach.json()["mtd_slack_hours"] == -6.0

        # 3) All 4 Formal Security Models
        blp_deny = client.post(
            "/api/factories/cissp/simulate/security-model",
            json={"model": "bell_lapadula", "action": "write", "subject_level": "secret", "object_level": "unclassified"},
        )
        assert blp_deny.status_code == 200
        assert blp_deny.json()["allowed"] is False

        biba_deny = client.post(
            "/api/factories/cissp/simulate/security-model",
            json={"model": "biba", "action": "write", "subject_level": "low", "object_level": "high"},
        )
        assert biba_deny.status_code == 200
        assert biba_deny.json()["allowed"] is False

        cw_allow = client.post(
            "/api/factories/cissp/simulate/security-model",
            json={"model": "clark_wilson", "well_formed_tx": True, "separation_of_duties": True},
        )
        assert cw_allow.status_code == 200
        assert cw_allow.json()["allowed"] is True

        bn_deny = client.post(
            "/api/factories/cissp/simulate/security-model",
            json={"model": "brewer_nash", "accessed_same_conflict_class": True, "same_company": False},
        )
        assert bn_deny.status_code == 200
        assert bn_deny.json()["allowed"] is False

        # 4) Manager Dilemma & Playbook HTML
        dil = client.post("/api/factories/cissp/dilemma/dilemma-01-ransom-ethics/check", json={"selected_index": 0})
        assert dil.status_code == 200
        assert dil.json()["correct"] is True
        assert len(dil.json()["priority_ladder"]) >= 4

        pb = client.get("/api/suite/factories/cissp/playbook")
        assert pb.status_code == 200
        assert "CISSP Mastery Playbook" in pb.text
