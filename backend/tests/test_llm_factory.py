"""Tests for the Transformers & LLMs Lore Factory."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_llm.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_llm_curriculum_simulators_quiz_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/llm/curriculum")
        assert curr.status_code == 200
        data = curr.json()
        assert data["factory_id"] == "llm"
        assert len(data["units"]) == 6
        assert len(data["srs_cards"]) == 24

        # Self-attention causal triangle zeroes upper-triangle entries
        att = client.post(
            "/api/factories/llm/simulate/attention",
            json={"tokens": ["The", "cat", "sat", "tired"], "head_mode": "semantic", "causal_mask": True},
        )
        assert att.status_code == 200
        mat = att.json()["matrix"]
        assert len(mat) == 4
        assert mat[0][1] == 0.0
        assert abs(sum(mat[2]) - 1.0) < 0.02

        # Token sampling temperature collapse
        samp = client.post(
            "/api/factories/llm/simulate/sampling",
            json={"preset": "code_completion", "temperature": 0.15, "top_k": 5, "top_p": 0.9, "repeat_penalty": 1.1},
        )
        assert samp.status_code == 200
        assert samp.json()["candidates"][0]["token"] == "return"
        assert samp.json()["candidates"][0]["final_prob"] > 0.9

        # VRAM estimator: q8_0 KV smaller than fp16 KV
        v_fp16 = client.post(
            "/api/factories/llm/simulate/vram",
            json={"params_b": 8.0, "context_len": 16384, "weight_quant": "q4_k_m", "kv_quant": "fp16", "lora_rank": 0},
        ).json()
        v_q8 = client.post(
            "/api/factories/llm/simulate/vram",
            json={"params_b": 8.0, "context_len": 16384, "weight_quant": "q4_k_m", "kv_quant": "q8_0", "lora_rank": 0},
        ).json()
        assert v_q8["kv_cache_gb"] < v_fp16["kv_cache_gb"]

        # Embedding analogy: king - man + woman -> queen
        emb = client.post(
            "/api/factories/llm/simulate/embeddings",
            json={"query_word": "king", "analogy_a": "king", "analogy_b": "man", "analogy_c": "woman"},
        )
        assert emb.status_code == 200
        assert emb.json()["analogy"]["result_word"] == "queen"

        qz = client.post("/api/factories/llm/quiz/submit", json={"question_id": "llm-q-05", "selected_index": 0})
        assert qz.status_code == 200
        assert qz.json()["correct"] is True

        pb = client.get("/api/suite/factories/llm/playbook")
        assert pb.status_code == 200
        assert "Transformers &amp; LLMs" in pb.text
