"""Verification suite for CogWorks v2.15.0: 9 Frontier Deep-Dive Dossiers & LSAT Mastery Studio."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v215.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_deepdive_nine_flagship_frontier_dossiers():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert tuple(int(p) for p in suite["suite"]["version"].split(".")) >= (2, 15, 0)
        assert len(suite["factories"]) >= 51

        res = client.get("/api/factories/deepdive/dossiers")
        assert res.status_code == 200
        dossiers = res.json()["dossiers"]
        slugs = {d["slug"]: d for d in dossiers}
        expected = {
            "riemann-hypothesis": "riemann",
            "p-vs-np": "p-vs-np",
            "protein-folding": "protein-folding",
            "quantum-error-correction": "quantum-shor",
            "consciousness-hard-problem": "consciousness",
            "origin-of-life-abiogenesis": "abiogenesis",
            "nuclear-fusion-confinement": "fusion-lawson",
            "ai-alignment-interp": "ai-mechinterp",
            "aging-longevity-biology": "aging-hallmarks",
        }
        for slug, vis in expected.items():
            assert slug in slugs, f"Missing flagship dossier {slug}"
            assert slugs[slug]["is_builtin"] is True
            assert slugs[slug]["visualizer_kind"] == vis
            assert len(slugs[slug]["lore_links"]) >= 4
            assert len(slugs[slug]["key_formulas"]) >= 3


def test_lsat_curriculum_exam_labs_rc_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/lsat/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["sections"]) == 3
        assert len(cdata["questions"]) == 18
        assert len(cdata["rc_passages"]) == 2
        assert len(cdata["srs_cards"]) == 24
        assert all(len(q["options"]) == 5 for q in cdata["questions"])

        start = client.post("/api/factories/lsat/exam/start", json={"mode": "full_mix"})
        assert start.status_code == 200
        sdata = start.json()
        attempt_id = sdata["id"]
        q1 = sdata["next_question"]
        assert q1 is not None

        ans = client.post(
            f"/api/factories/lsat/exam/{attempt_id}/answer",
            json={"question_id": q1["id"], "selected_index": 2},
        )
        assert ans.status_code == 200
        adata = ans.json()
        assert 120 <= adata["attempt"]["scaled_score"] <= 180
        assert adata["review"]["linked_factory"]

        cond = client.post("/api/factories/lsat/labs/conditionals", json={"preset_id": "law_brief", "chosen_deduction": "~Cert"})
        assert cond.status_code == 200
        assert cond.json()["is_valid"] is True

        neg = client.post("/api/factories/lsat/labs/negation", json={"case_id": "neg_transit", "selected_index": 0})
        assert neg.status_code == 200
        assert neg.json()["is_correct"] is True

        rc = client.post("/api/factories/lsat/rc/check", json={"passage_id": "lsat-rc-comparative", "answers": [1, 1, 0]})
        assert rc.status_code == 200
        assert rc.json()["correct_count"] == 3

        ready = client.get("/api/factories/lsat/readiness")
        assert ready.status_code == 200
        assert "overall_scaled" in ready.json()
        assert "lore_foundations" in ready.json()

        pb = client.get("/api/factories/lsat/playbook")
        assert pb.status_code == 200
        assert "LSAT" in pb.text
