"""Tests for Wave 2: S-Pen Sketch Critique & 2-Voice Audio Briefings."""

from __future__ import annotations

import base64
import json
import os
import sys
import tempfile
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v360_wave2.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

_TINY_PNG = base64.b64encode(
    bytes.fromhex(
        "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489"
        "0000000d49444154789c63606060f80f0001040100643b8c9d0000000049454e44ae426082"
    )
).decode("ascii")


def test_sketch_critique_endpoint_and_validation(monkeypatch):
    from app.core import ai_engine

    with TestClient(app) as client:
        bad = client.post(
            "/api/ai/tutor/sketch",
            json={"factory_id": "orgo", "image_data_url": "not-a-data-url"},
        )
        assert bad.status_code == 400

        monkeypatch.setattr(
            ai_engine,
            "generate_multimodal_text",
            lambda *args, **kwargs: ("Nice arrow placement; check your formal charge on O.", "mock/vision"),
        )
        ok = client.post(
            "/api/ai/tutor/sketch",
            json={
                "factory_id": "orgo",
                "context_key": "sketch-test",
                "topic": "SN2 Transition State",
                "prompt": "Did I draw the backside attack right?",
                "image_data_url": f"data:image/png;base64,{_TINY_PNG}",
            },
        )
        assert ok.status_code == 200
        assert ok.json()["model_used"] == "mock/vision"
        assert "formal charge" in ok.json()["reply"]

        hist = client.get("/api/ai/tutor/history?factory_id=orgo&context_key=sketch-test")
        assert hist.status_code == 200
        msgs = hist.json()["messages"]
        assert len(msgs) == 2
        assert msgs[0]["content"].startswith("[Sketch]")

        # Offline fallback path
        def _fail(*args, **kwargs):
            raise ai_engine.AiUnavailableError("offline")

        monkeypatch.setattr(ai_engine, "generate_multimodal_text", _fail)
        off = client.post(
            "/api/ai/tutor/sketch",
            json={
                "factory_id": "physics",
                "context_key": "sketch-offline",
                "topic": "Free Body Diagram",
                "image_data_url": f"data:image/png;base64,{_TINY_PNG}",
            },
        )
        assert off.status_code == 200
        assert off.json()["model_used"] == "offline-heuristic"


def test_audio_briefing_endpoint_and_fallback(monkeypatch):
    from app.core import ai_engine

    with TestClient(app) as client:
        bad = client.post(
            "/api/ai/audio-briefing",
            json={"factory_id": "orgo", "title": "", "source_text": ""},
        )
        assert bad.status_code == 422

        monkeypatch.setattr(
            ai_engine,
            "generate_text",
            lambda *args, **kwargs: (
                json.dumps(
                    {
                        "turns": [
                            {"speaker": "Host", "text": "Why does SN2 invert stereochemistry?"},
                            {"speaker": "Athena", "text": "The nucleophile attacks the sigma star orbital from the back."},
                        ]
                    }
                ),
                "mock/llm",
            ),
        )
        ok = client.post(
            "/api/ai/audio-briefing",
            json={
                "factory_id": "orgo",
                "title": "SN2 Inversion",
                "source_text": "Backside attack into sigma star drives Walden inversion in a single concerted step.",
            },
        )
        assert ok.status_code == 200
        body = ok.json()
        assert body["model_used"] == "mock/llm"
        assert len(body["turns"]) == 2
        assert body["turns"][1]["speaker"] == "Athena"

        def _offline(*args, **kwargs):
            raise ai_engine.AiUnavailableError("offline")

        monkeypatch.setattr(ai_engine, "generate_text", _offline)
        fb = client.post(
            "/api/ai/audio-briefing",
            json={
                "factory_id": "physics",
                "title": "Newton's Third Law",
                "source_text": "Forces always come in equal and opposite pairs acting on different bodies. Action and reaction never cancel on a single object.",
            },
        )
        assert fb.status_code == 200
        assert fb.json()["model_used"] == "offline-heuristic"
        assert len(fb.json()["turns"]) == 6
