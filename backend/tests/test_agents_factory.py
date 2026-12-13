"""Tests for the Agentic AI, RAG & Evals Lore Factory."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_agents.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_agents_curriculum_rag_trace_evals_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/agents/curriculum")
        assert curr.status_code == 200
        data = curr.json()
        assert data["factory_id"] == "agents"
        assert len(data["units"]) == 6
        assert len(data["srs_cards"]) == 24
        assert len(data["trace_scenarios"]) == 5

        # Dense misses exact ERR_4092 code while Hybrid RRF recovers it #1
        rag_dense = client.post(
            "/api/factories/agents/simulate/rag",
            json={"query": "ERR_4092_KV_SYNC rollback", "chunk_size": 240, "mode": "dense", "top_k": 3},
        ).json()
        rag_hyb = client.post(
            "/api/factories/agents/simulate/rag",
            json={"query": "ERR_4092_KV_SYNC rollback", "chunk_size": 240, "mode": "hybrid_rrf", "top_k": 3},
        ).json()
        assert rag_hyb["recall_at_k"] >= rag_dense["recall_at_k"]
        assert rag_hyb["results"][0]["relevant"] is True

        # Trace debugger check
        tr = client.post("/api/factories/agents/trace/trace-retry-loop/check", json={"selected_fix_index": 1})
        assert tr.status_code == 200
        assert tr.json()["correct"] is True

        # Eval harness exposes verbosity bias on verbose_fluff_v3
        ev_bias = client.post(
            "/api/factories/agents/simulate/evals",
            json={"variant_id": "verbose_fluff_v3", "judge_bias_mode": "verbosity_biased"},
        )
        assert ev_bias.status_code == 200
        assert ev_bias.json()["bias_gap"] > 20.0

        ev_cal = client.post(
            "/api/factories/agents/simulate/evals",
            json={"variant_id": "structured_rubric_v2", "judge_bias_mode": "calibrated"},
        )
        assert ev_cal.status_code == 200
        assert ev_cal.json()["true_pass_rate"] == 100.0
        assert ev_cal.json()["bias_gap"] == 0.0

        qz = client.post("/api/factories/agents/quiz/submit", json={"question_id": "ag-q-03", "selected_index": 1})
        assert qz.status_code == 200
        assert qz.json()["correct"] is True

        pb = client.get("/api/suite/factories/agents/playbook")
        assert pb.status_code == 200
        assert "Agentic AI, RAG &amp; Evals" in pb.text
