"""Verification suite for Programming Foundations & How Code Runs (coding, Factory #74)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v364_coding.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.coding.router import export_coding_snapshot, import_coding_snapshot  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.main import app  # noqa: E402


def test_coding_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 74
        cspec = next(f for f in suite["factories"] if f["id"] == "coding")
        assert cspec["wing"] == "lore"
        assert cspec["icon"] == "binary"
        assert cspec["status"] == "active"

        curr = client.get("/api/factories/coding/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["exec_presets"]) == 4
        assert len(cdata["stack_presets"]) == 4
        assert len(cdata["logic_presets"]) == 4
        assert len(cdata["collections_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Execution trace & alias mutation
        ex = client.post("/api/factories/coding/labs/exec", json={"program_id": "sum_loop", "n_value": 5, "step_limit": 24}).json()
        assert ex["final_vars"]["total"] == 15 and ex["hit_limit"] is False
        al = client.post("/api/factories/coding/labs/exec", json={"program_id": "alias_mutation", "n_value": 5, "step_limit": 24}).json()
        assert "50" in al["final_vars"]["b"]

        # 2. Call stack, recursion overflow & memoization
        fib_raw = client.post("/api/factories/coding/labs/stack", json={"mode": "fibonacci", "n_arg": 6, "memoize": False}).json()
        fib_mem = client.post("/api/factories/coding/labs/stack", json={"mode": "fibonacci", "n_arg": 6, "memoize": True}).json()
        assert fib_raw["result"] == 8 and fib_mem["result"] == 8 and fib_mem["total_calls"] < fib_raw["total_calls"]
        ov = client.post("/api/factories/coding/labs/stack", json={"mode": "countdown_bug", "n_arg": 5, "memoize": False}).json()
        assert ov["overflowed"] is True and ov["result"] is None

        # 3. Short-circuit logic & De Morgan
        sc = client.post("/api/factories/coding/labs/logic", json={"op_mode": "and_guard", "cond_a": False, "cond_b": True, "cond_c": True}).json()
        assert sc["short_circuited"] is True and sc["result_bool"] is False

        # 4. Collection lookup Big-O
        hm = client.post("/api/factories/coding/labs/collections", json={"structure": "hashmap", "size_n": 32, "lookup_mode": "key_lookup"}).json()
        arr_ins = client.post("/api/factories/coding/labs/collections", json={"structure": "array", "size_n": 32, "lookup_mode": "insert_front"}).json()
        assert hm["ops_count"] == 1 and hm["speedup_vs_scan"] == 32.0 and arr_ins["ops_count"] == 32

        # 5. Quiz, Playbook, Deep Dive links & snapshot round-trip
        qres = client.post("/api/factories/coding/quiz/check", json={"question_id": "code-q3", "selected_index": 0}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/coding/playbook")
        assert pb.status_code == 200 and "Call Stack Frames" in pb.text
        links = _infer_lore_links("Call Stack Recursion, Memoization & Hash Map Lookups")
        assert any(lnk["factory_id"] == "coding" for lnk in links)

        with database.SessionLocal() as db:
            import_coding_snapshot(db, {"lab_progress": [{"lab_id": "code-lab-1", "step_id": "code-1-s1", "completed": True}]})
            snap = export_coding_snapshot(db)
            assert any(item["step_id"] == "code-1-s1" for item in snap["lab_progress"])
