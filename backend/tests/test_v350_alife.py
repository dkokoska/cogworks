"""Verification suite for Artificial Life, Morphogenesis & Emergence (alife, Factory #61, v3.5.0)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v350_alife.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.core.registry import SUITE_META  # noqa: E402

from app import database  # noqa: E402
from app.factories.alife.router import export_alife_snapshot, import_alife_snapshot  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.main import app  # noqa: E402


def test_alife_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert suite["suite"]["version"] == SUITE_META["version"]
        assert len(suite["factories"]) == 75
        alife_spec = next(f for f in suite["factories"] if f["id"] == "alife")
        assert alife_spec["wing"] == "lore"
        assert alife_spec["icon"] == "sprout"
        assert alife_spec["status"] == "active"

        curr = client.get("/api/factories/alife/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["lenia_presets"]) == 6
        assert len(cdata["turing_presets"]) == 6
        assert len(cdata["bioelectric_presets"]) == 4
        assert len(cdata["evolution_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Conway & Lenia Growth Curve Lab
        orbium = client.post(
            "/api/factories/alife/labs/ca-lenia",
            json={"mode": "lenia", "mu": 0.15, "sigma": 0.017, "kernel_radius": 13, "dt": 0.1, "density": 0.25},
        ).json()
        assert orbium["regime"] == "self_sustaining_soliton"
        assert len(orbium["growth_curve"]) == 41

        starved = client.post(
            "/api/factories/alife/labs/ca-lenia",
            json={"mode": "lenia", "mu": 0.36, "sigma": 0.012, "kernel_radius": 13, "dt": 0.1, "density": 0.2},
        ).json()
        assert starved["regime"] == "starvation_extinction"

        # 2. Turing Reaction-Diffusion Lab
        mitosis = client.post(
            "/api/factories/alife/labs/turing",
            json={"feed_f": 0.0367, "kill_k": 0.0649, "d_u": 0.16, "d_v": 0.08},
        ).json()
        assert mitosis["turing_instability"] is True
        assert mitosis["regime"] == "mitosis"

        extinct = client.post(
            "/api/factories/alife/labs/turing",
            json={"feed_f": 0.01, "kill_k": 0.08, "d_u": 0.16, "d_v": 0.08},
        ).json()
        assert extinct["regime"] == "homogeneous_extinction"

        # 3. Bioelectric Morphospace & 2-Head Persistent Memory
        wild = client.post(
            "/api/factories/alife/labs/bioelectric",
            json={"cut_position": 0.5, "gap_junction_pct": 100, "tail_depolarize": False, "second_cut": False},
        ).json()
        assert wild["head_count"] == 1
        assert wild["dna_mutations"] == 0
        assert len(wild["segments"]) == 18

        blocked = client.post(
            "/api/factories/alife/labs/bioelectric",
            json={"cut_position": 0.5, "gap_junction_pct": 10, "tail_depolarize": False, "second_cut": False},
        ).json()
        assert blocked["head_count"] == 2
        assert blocked["anatomy"] == "two_headed_planarian"

        second_cut = client.post(
            "/api/factories/alife/labs/bioelectric",
            json={"cut_position": 0.5, "gap_junction_pct": 100, "tail_depolarize": False, "second_cut": True},
        ).json()
        assert second_cut["head_count"] == 2
        assert second_cut["dna_mutations"] == 0

        # 4. Evolution Deceptive Trap vs Novelty Search
        obj = client.post(
            "/api/factories/alife/labs/evolution",
            json={"search_mode": "objective", "mutation_rate": 0.08, "population_size": 36, "selection_pressure": 0.85, "generations": 28, "seed": 42},
        ).json()
        assert obj["escaped_local_optimum"] is False

        nov = client.post(
            "/api/factories/alife/labs/evolution",
            json={"search_mode": "novelty", "mutation_rate": 0.18, "population_size": 40, "selection_pressure": 0.65, "generations": 35, "seed": 42},
        ).json()
        assert nov["escaped_local_optimum"] is True
        assert nov["final_diversity"] > obj["final_diversity"]

        # 5. Quiz, Playbook & Deep Dive Linking
        qres = client.post(
            "/api/factories/alife/quiz/check",
            json={"question_id": "al_q7", "selected_index": 0},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/alife/playbook")
        assert pb.status_code == 200 and "Artificial Life" in pb.text

        dd_links = _infer_lore_links("Bioelectric planaria morphogenesis, Lenia solitons and Gray-Scott Turing patterns")
        assert any(lk["factory_id"] == "alife" for lk in dd_links)

        # 6. Snapshot export/import parity
        with database.SessionLocal() as db:
            snap = export_alife_snapshot(db)
            assert len(snap["srs_cards"]) == 36
            import_alife_snapshot(db, snap)
            assert len(export_alife_snapshot(db)["srs_cards"]) == 36
