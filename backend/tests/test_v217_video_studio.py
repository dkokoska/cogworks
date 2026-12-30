"""Offline tests for CogWorks v2.17.0 Video Studio (YouTube Shelf, Gemini Study, Narrated Explainers & Omni Clips)."""

from __future__ import annotations

import base64
import io
import json
import os
import shutil
import sys
import tempfile
import wave
from pathlib import Path
from unittest.mock import patch

import pytest

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v217_videos.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.core.models import AppSetting  # noqa: E402
from app.core.registry import FACTORIES_BY_ID, SUITE_META  # noqa: E402
from app.core.video_curated_packs import CURATED_VIDEO_PACKS  # noqa: E402
from app.core.video_engine import parse_youtube_url  # noqa: E402
from app.main import app  # noqa: E402


def _make_dummy_wav_bytes(duration_sec: float = 0.6, rate: int = 24000) -> bytes:
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(rate)
        wf.writeframes(b"\x00\x00" * int(rate * duration_sec))
    return buf.getvalue()


class _FakeResp:
    def __init__(self, status_code: int = 200, json_data=None, content: bytes = b"", text: str = ""):
        self.status_code = status_code
        self._json = json_data
        self.content = content
        self.text = text or (json.dumps(json_data) if json_data is not None else "")
        self.encoding = "utf-8"

    def json(self):
        return self._json


def test_parse_youtube_url_variants():
    assert parse_youtube_url("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=4m12s") == ("dQw4w9WgXcQ", 252)
    assert parse_youtube_url("https://youtu.be/9hE5-98ZeCg?t=90") == ("9hE5-98ZeCg", 90)
    assert parse_youtube_url("https://youtube.com/shorts/aircAruvnKk") == ("aircAruvnKk", 0)
    assert parse_youtube_url("https://www.youtube.com/embed/aircAruvnKk?start=45") == ("aircAruvnKk", 45)
    assert parse_youtube_url("aircAruvnKk") == ("aircAruvnKk", 0)

    with pytest.raises(ValueError):
        parse_youtube_url("https://example.com/not-youtube")
    with pytest.raises(ValueError):
        parse_youtube_url("https://www.youtube.com/watch?v=short")


def test_youtube_pin_study_promote_codex_and_mint_srs():
    fake_study_json = json.dumps(
        {
            "summary": "Explains multi-head self-attention with Q, K, V projections.",
            "outline": [
                {"timestamp": "01:15", "seconds": 75, "title": "Queries & Keys", "takeaway": "Dot product alignment."},
                {"timestamp": "04:20", "seconds": 260, "title": "Scaled Softmax", "takeaway": "Dividing by sqrt(d_k)."},
            ],
            "key_concepts": ["Self-Attention", "Softmax Scaling"],
            "codex_draft": {
                "heading": "Video Notes: Attention Geometry",
                "body": "Queries match keys via scaled dot product before weighting value vectors.",
                "callout_kind": "analogy",
                "callout_title": "Soft Library Search",
                "callout_body": "Think of attention as fuzzy key-value lookup.",
            },
            "flashcards": [
                {
                    "front": "Why scale dot products by 1/sqrt(d_k)?",
                    "back": "To keep variance bounded so softmax gradients do not saturate.",
                    "hint": "Variance grows with dimension",
                    "topic": "Transformers",
                },
                {
                    "front": "What do Value vectors carry?",
                    "back": "The content aggregated by attention weights.",
                    "hint": "Q/K score, V carries",
                    "topic": "Transformers",
                },
            ],
        }
    )

    with TestClient(app) as client:
        with database.SessionLocal() as db:
            row = db.get(AppSetting, "gemini_api_key")
            if row:
                row.value = "test-dummy-gemini-key-offline-only"
            else:
                db.add(AppSetting(key="gemini_api_key", value="test-dummy-gemini-key-offline-only"))
            db.commit()

        def fake_get(url, **_kwargs):
            if "youtube.com/oembed" in url:
                return _FakeResp(
                    200,
                    {"title": "Attention in Transformers", "author_name": "3Blue1Brown", "thumbnail_url": "https://i.ytimg.com/vi/eMlx5fFNoYc/hqdefault.jpg"},
                )
            return _FakeResp(404)

        post_calls = {"count": 0}

        def fake_post(url, **_kwargs):
            post_calls["count"] += 1
            return _FakeResp(
                200,
                {
                    "steps": [
                        {
                            "type": "model_output",
                            "content": [{"type": "text", "text": fake_study_json}],
                        }
                    ]
                },
            )

        with patch("app.core.video_engine.requests.get", side_effect=fake_get), patch(
            "app.core.video_engine.requests.post", side_effect=fake_post
        ):
            pin = client.post(
                "/api/videos/youtube",
                json={
                    "url": "https://www.youtube.com/watch?v=eMlx5fFNoYc&t=35s",
                    "factory_id": "llm",
                    "context_key": "llm-ch-0",
                    "context_title": "Transformers & Attention",
                },
            )
            assert pin.status_code == 200
            vid = pin.json()
            assert vid["youtube_id"] == "eMlx5fFNoYc"
            assert vid["start_seconds"] == 35
            assert vid["channel_name"] == "3Blue1Brown"

            # Bookmark add & delete
            bm_add = client.post(f"/api/videos/{vid['id']}/bookmarks", json={"seconds": 125, "label": "Softmax trick"})
            assert bm_add.status_code == 200
            assert bm_add.json()["bookmarks"][0]["timestamp"] == "02:05"
            bm_id = bm_add.json()["bookmarks"][0]["id"]
            bm_del = client.delete(f"/api/videos/{vid['id']}/bookmarks/{bm_id}")
            assert bm_del.status_code == 200
            assert bm_del.json()["bookmarks"] == []

            # Gemini study + SQLite cache check
            st1 = client.post(f"/api/videos/{vid['id']}/study", json={})
            assert st1.status_code == 200
            assert st1.json()["study"]["outline"][0]["seconds"] == 75
            assert post_calls["count"] == 1

            st2 = client.post(f"/api/videos/{vid['id']}/study", json={})
            assert st2.status_code == 200
            assert post_calls["count"] == 1  # cached!

            # Promote to Codex + Mint SM-2 flashcards
            promoted = client.post(f"/api/videos/{vid['id']}/promote-codex", json={})
            assert promoted.status_code == 200
            note = promoted.json()["note"]
            assert note["source_type"] == "video"
            assert note["chapter_id"] == "llm-ch-0"

            minted = client.post(f"/api/videos/{vid['id']}/mint-srs", json={})
            assert minted.status_code == 200
            assert minted.json()["created_count"] == 2

            listed = client.get("/api/videos", params={"factory_id": "llm"})
            assert listed.status_code == 200
            assert listed.json()["counts_by_factory"]["llm"] >= 1


def test_explainer_draft_narrate_render_and_delete_cleanup(monkeypatch, tmp_path):
    media_dir = tmp_path / "media_v217"
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(media_dir))
    wav_b64 = base64.b64encode(_make_dummy_wav_bytes(0.5)).decode("ascii")

    with TestClient(app) as client:
        with database.SessionLocal() as db:
            row = db.get(AppSetting, "gemini_api_key")
            if row:
                row.value = "test-dummy-gemini-key-offline-only"
            else:
                db.add(AppSetting(key="gemini_api_key", value="test-dummy-gemini-key-offline-only"))
            db.commit()

        with patch("app.core.video_engine.generate_text", side_effect=RuntimeError("use deterministic fallback")):
            draft = client.post(
                "/api/videos/explainer/draft",
                json={
                    "factory_id": "physics",
                    "context_key": "phys-ch-1",
                    "context_title": "Newton's Second Law",
                    "title": "Force, Mass & Acceleration",
                    "source_text": "Net force equals mass times acceleration. Doubling mass halves acceleration. Friction opposes motion.",
                    "target_slides": 3,
                    "voice": "Kore",
                    "resolution": "720p",
                },
            )
            assert draft.status_code == 200
            vid = draft.json()
            assert vid["kind"] == "explainer"
            assert vid["status"] == "draft"
            assert len(vid["storyboard"]["slides"]) == 3
            assert "00:00" in vid["youtube_meta"]["chapters_text"]

        def fake_tts_post(url, **_kwargs):
            return _FakeResp(
                200,
                {
                    "steps": [
                        {
                            "type": "model_output",
                            "content": [{"type": "audio", "mime_type": "audio/wav", "data": wav_b64}],
                        }
                    ]
                },
            )

        with patch("app.core.video_engine.requests.post", side_effect=fake_tts_post):
            narrated = client.post(f"/api/videos/{vid['id']}/explainer/narrate")
            assert narrated.status_code == 200
            n_vid = narrated.json()
            assert n_vid["storyboard"]["slides"][0]["audio_url"].endswith("/audio/0")

        audio_resp = client.get(f"/api/videos/{vid['id']}/audio/0")
        assert audio_resp.status_code == 200
        assert audio_resp.headers["content-type"].startswith("audio/wav")

        rendered = client.post(f"/api/videos/{vid['id']}/explainer/render", json={"sync": True})
        assert rendered.status_code == 200
        r_vid = rendered.json()
        assert r_vid["status"] == "ready"
        assert r_vid["media_url"] == f"/api/videos/{vid['id']}/media"
        assert "00:00" in r_vid["youtube_meta"]["chapters_text"]

        media_resp = client.get(f"/api/videos/{vid['id']}/media")
        assert media_resp.status_code == 200
        assert media_resp.headers["content-type"] == "video/mp4"
        assert len(media_resp.content) > 1000

        thumb_resp = client.get(f"/api/videos/{vid['id']}/thumbnail")
        assert thumb_resp.status_code == 200
        assert thumb_resp.headers["content-type"] == "image/png"

        mp4_path = media_dir / "videos" / f"explainer_{vid['id']}.mp4"
        assert mp4_path.is_file()

        # Verify exact A/V stream sync (no progressive drift / trailing silent video)
        import re
        import subprocess
        from app.core.video_engine import resolve_ffmpeg_exe

        ff = resolve_ffmpeg_exe()
        assert ff
        v_probe = subprocess.run([ff, "-i", str(mp4_path), "-map", "0:v:0", "-f", "null", "-"], capture_output=True, text=True).stderr
        a_probe = subprocess.run([ff, "-i", str(mp4_path), "-map", "0:a:0", "-f", "null", "-"], capture_output=True, text=True).stderr

        def _last_time_sec(log: str) -> float:
            matches = re.findall(r"time=(\d+):(\d+):(\d+\.\d+)", log)
            assert matches
            h, m, s = matches[-1]
            return int(h) * 3600 + int(m) * 60 + float(s)

        v_dur = _last_time_sec(v_probe)
        a_dur = _last_time_sec(a_probe)
        expected_dur = sum(float(s["duration_sec"]) for s in r_vid["storyboard"]["slides"])
        assert abs(v_dur - a_dur) < 0.25
        assert abs(v_dur - expected_dur) < 0.35

        deleted = client.delete(f"/api/videos/{vid['id']}")
        assert deleted.status_code == 200
        assert not mp4_path.exists()


def test_omni_clip_guardrails_and_sync_generation(monkeypatch, tmp_path):
    monkeypatch.setenv("COGWORKS_MEDIA_DIR", str(tmp_path / "media_omni"))
    with TestClient(app) as client:
        # Must reject confirm=False
        denied = client.post(
            "/api/videos/omni/generate",
            json={
                "factory_id": "astro",
                "title": "Gravitational Lensing",
                "prompt": "Light bending around a massive galaxy cluster.",
                "confirm": False,
            },
        )
        assert denied.status_code == 400

        # Ensure API key set
        with database.SessionLocal() as db:
            row = db.get(AppSetting, "gemini_api_key")
            if row:
                row.value = "test-dummy-gemini-key-offline-only"
            else:
                db.add(AppSetting(key="gemini_api_key", value="test-dummy-gemini-key-offline-only"))
            db.commit()

        fake_mp4_bytes = b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom" + (b"\x01" * 256)

        def fake_omni_post(url, **_kwargs):
            return _FakeResp(
                200,
                {
                    "output_video": {
                        "mime_type": "video/mp4",
                        "uri": "https://generativelanguage.googleapis.com/v1beta/files/omni-test-123",
                    }
                },
            )

        def fake_omni_get(url, **_kwargs):
            if ":download" in url:
                return _FakeResp(200, content=fake_mp4_bytes)
            if "files/omni-test-123" in url:
                return _FakeResp(200, {"name": "files/omni-test-123", "state": "ACTIVE"})
            return _FakeResp(404)

        with patch("app.core.video_engine.requests.post", side_effect=fake_omni_post), patch(
            "app.core.video_engine.requests.get", side_effect=fake_omni_get
        ):
            created = client.post(
                "/api/videos/omni/generate",
                json={
                    "factory_id": "astro",
                    "context_key": "astro-ch-3",
                    "context_title": "Black-Hole Relativity",
                    "title": "Gravitational Lensing Simulation",
                    "prompt": "Cinematic orbital view of Einstein ring distortion around a black hole.",
                    "duration_sec": 8,
                    "resolution": "720p",
                    "aspect_ratio": "16:9",
                    "confirm": True,
                    "sync": True,
                },
            )
            assert created.status_code == 200
            clip = created.json()
            assert clip["status"] == "ready"
            assert clip["model_used"] == "gemini/gemini-omni-1.2-flash"
            assert clip["media_url"] == f"/api/videos/{clip['id']}/media"

        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == SUITE_META["version"]


def test_curated_frontier_packs_integrity_and_idempotent_install():
    assert len(CURATED_VIDEO_PACKS) == 7
    seen_ids: set[str] = set()
    seen_factories: set[str] = set()
    for pack in CURATED_VIDEO_PACKS:
        assert len(pack["items"]) >= 5
        for item in pack["items"]:
            yt_id = item["youtube_id"]
            assert yt_id and yt_id not in seen_ids
            seen_ids.add(yt_id)
            assert item["factory_id"] in FACTORIES_BY_ID
            seen_factories.add(item["factory_id"])
            assert item["url"] == f"https://www.youtube.com/watch?v={yt_id}"
            assert item["format"] in {"explainer", "talk"}

    total_curated = len(seen_ids)
    assert total_curated == 45
    expected_new_15 = {
        "alife", "signals", "control", "networks", "bayesian",
        "topology", "qcomp", "rlworld", "zkcrypto",
        "architecture", "pharma", "design",
        "geometry", "coding", "geoscience",
    }
    assert expected_new_15 <= seen_factories

    with TestClient(app) as client:
        cur = client.get("/api/videos/curated", params={"factory_id": "cellbio"})
        assert cur.status_code == 200
        cdata = cur.json()
        assert cdata["total_videos"] == total_curated
        assert cdata["studio_match_count"] >= 1

        # Single-video pin
        single = client.post(
            "/api/videos/curated/install",
            json={"youtube_ids": ["Qp0rCU49lMs"]},
        )
        assert single.status_code == 200
        sdata = single.json()
        assert sdata["installed_count"] == 1
        pinned_row = sdata["installed"][0]
        assert pinned_row["youtube_id"] == "Qp0rCU49lMs"
        assert pinned_row["factory_id"] == "cellbio"

        # Full-pack install
        pack_res = client.post(
            "/api/videos/curated/install",
            json={"pack_id": "math-dynamics"},
        )
        assert pack_res.status_code == 200
        pdata = pack_res.json()
        assert pdata["installed_count"] == 6

        # Repeat install must be strictly idempotent
        repeat = client.post(
            "/api/videos/curated/install",
            json={"pack_id": "math-dynamics"},
        )
        assert repeat.status_code == 200
        rdata = repeat.json()
        assert rdata["installed_count"] == 0
        assert rdata["skipped_count"] == 6

        # Deleting a pinned curated video marks already_pinned False without auto-re-seeding
        del_res = client.delete(f"/api/videos/{pinned_row['id']}")
        assert del_res.status_code == 200
        after_del = client.get("/api/videos/curated").json()
        minds_pack = next(p for p in after_del["packs"] if p["id"] == "minds-emergence")
        levin_item = next(i for i in minds_pack["items"] if i["youtube_id"] == "Qp0rCU49lMs")
        assert levin_item["already_pinned"] is False
