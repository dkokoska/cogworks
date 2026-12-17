from __future__ import annotations

from fastapi.testclient import TestClient

from app.database import SessionLocal
from app.factories.scoop.models import ScoopStory
from app.main import app


def test_decision_case_patch_journal_ev_promote_and_scoop():
    with TestClient(app) as client:
        forged = client.post(
            "/api/factories/decision/cases/forge",
            json={
                "title": "Adopt Monolith Worker Queue vs Split Microservices?",
                "case_type": "decision",
                "proposed_action": "Keep monolith and extract background jobs",
                "context_text": "Two engineers support 100 req/s and splitting services risks slowing velocity.",
            },
        )
        assert forged.status_code == 200
        case_id = forged.json()["id"]
        assert forged.json()["decision_status"] == "open"

        pipeline_id = None
        scoop_story_id = None
        try:
            # 1) Patch Verdict, Steelman, Decision Journal & EV Model
            patched = client.patch(
                f"/api/factories/decision/cases/{case_id}",
                json={
                    "verdict": "Keep modular monolith for 12 months with isolated worker queue.",
                    "confidence_pct": 82,
                    "decision_status": "decided",
                    "steelman": {
                        "for_case": "Fast deploys and shared SQLite transactions.",
                        "against_case": "Independent worker scaling limited to single host.",
                        "crux": "Queue latency stays under 50ms p99.",
                    },
                    "journal": {
                        "chosen_action": "Kept modular monolith + async worker",
                        "reversal_trigger": "Queue p99 latency > 200ms for 7 consecutive days",
                        "review_date": "2027-03-01",
                        "outcome_notes": "Initial deploy cut p95 latency cleanly.",
                    },
                    "ev_model": {
                        "prior_pct": 68,
                        "evidence_lr": 2.1,
                        "regret_weight": 0.3,
                        "reversible": True,
                        "compare_enabled": True,
                    },
                },
            )
            assert patched.status_code == 200
            pdata = patched.json()
            assert pdata["confidence_pct"] == 82
            assert pdata["decision_status"] == "decided"
            assert pdata["journal"]["chosen_action"] == "Kept modular monolith + async worker"
            assert pdata["ev_model"]["prior_pct"] == 68
            assert pdata["base_rate"]["prior_pct"] == 68

            # 2) Promote to 4-Lens Thinking Pipeline
            promoted = client.post(f"/api/factories/decision/cases/{case_id}/promote-pipeline")
            assert promoted.status_code == 200
            pipe = promoted.json()
            pipeline_id = pipe["id"]
            assert pipe["title"] == "Adopt Monolith Worker Queue vs Split Microservices?"
            assert "modular monolith" in pipe["lens3_steelman"]["verdict"]

            # 3) Export Decision Memo to Scoop
            scoop_res = client.post(f"/api/factories/decision/cases/{case_id}/send-scoop", json={})
            assert scoop_res.status_code == 200
            sdata = scoop_res.json()
            scoop_story_id = sdata["story_id"]
            assert sdata["headline"] == "Adopt Monolith Worker Queue vs Split Microservices?"
        finally:
            if pipeline_id:
                client.delete(f"/api/factories/decision/pipelines/{pipeline_id}")
            if scoop_story_id:
                with SessionLocal() as db:
                    st = db.get(ScoopStory, scoop_story_id)
                    if st:
                        db.delete(st)
                        db.commit()
            client.delete(f"/api/factories/decision/cases/{case_id}")


def test_decision_upload_extract_txt():
    with TestClient(app) as client:
        res = client.post(
            "/api/factories/decision/extract-upload",
            files=[("files", ("policy-claim.txt", b"Claim Audit\nAll startups always double revenue after adopting AI.", "text/plain"))],
        )
        assert res.status_code == 200
        data = res.json()
        assert data["word_count"] >= 8
        assert "double revenue" in data["text"]
