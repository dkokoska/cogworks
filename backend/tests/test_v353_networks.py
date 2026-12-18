"""Verification suite for Network Science, Percolation & Synchronization (networks, Factory #64)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v353_networks.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.networks.router import export_networks_snapshot, import_networks_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_networks_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 71
        net_spec = next(f for f in suite["factories"] if f["id"] == "networks")
        assert net_spec["wing"] == "lore"
        assert net_spec["icon"] == "share-2"
        assert net_spec["status"] == "active"

        curr = client.get("/api/factories/networks/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["topology_presets"]) == 4
        assert len(cdata["percolation_presets"]) == 4
        assert len(cdata["kuramoto_presets"]) == 4
        assert len(cdata["ising_pagerank_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Small-World shortcuts vs Ring + Targeted Hub Attack fragility
        ring = client.post(
            "/api/factories/networks/labs/topology",
            json={"model": "watts_strogatz", "n_nodes": 28, "rewire_p": 0.0, "attack_mode": "none", "remove_count": 0},
        ).json()
        sw = client.post(
            "/api/factories/networks/labs/topology",
            json={"model": "watts_strogatz", "n_nodes": 28, "rewire_p": 0.15, "attack_mode": "none", "remove_count": 0},
        ).json()
        assert sw["avg_path_length"] < ring["avg_path_length"]
        assert sw["avg_clustering"] >= 0.2

        rand_hit = client.post(
            "/api/factories/networks/labs/topology",
            json={"model": "barabasi_albert", "n_nodes": 28, "attack_mode": "random", "remove_count": 5},
        ).json()
        hub_hit = client.post(
            "/api/factories/networks/labs/topology",
            json={"model": "barabasi_albert", "n_nodes": 28, "attack_mode": "targeted", "remove_count": 5},
        ).json()
        assert hub_hit["giant_component_pct"] < rand_hit["giant_component_pct"]

        # 2. Percolation Phase Transition & Hub Vaccination
        sub = client.post(
            "/api/factories/networks/labs/percolation",
            json={"mode": "percolation", "p_open": 0.34, "grid_size": 18},
        ).json()
        sup = client.post(
            "/api/factories/networks/labs/percolation",
            json={"mode": "percolation", "p_open": 0.74, "grid_size": 18},
        ).json()
        assert sub["spanning_cluster"] is False
        assert sup["spanning_cluster"] is True
        assert sup["giant_fraction"] > sub["giant_fraction"]

        epi_rand = client.post(
            "/api/factories/networks/labs/percolation",
            json={"mode": "epidemic", "vaccination_mode": "random", "vac_pct": 20},
        ).json()
        epi_hub = client.post(
            "/api/factories/networks/labs/percolation",
            json={"mode": "epidemic", "vaccination_mode": "hub_targeted", "vac_pct": 20},
        ).json()
        assert epi_hub["final_attack_pct"] < epi_rand["final_attack_pct"]

        # 3. Kuramoto Sync: below Kc vs above Kc
        incoh = client.post(
            "/api/factories/networks/labs/kuramoto",
            json={"coupling_k": 0.35, "freq_spread": 0.85},
        ).json()
        synced = client.post(
            "/api/factories/networks/labs/kuramoto",
            json={"coupling_k": 3.2, "freq_spread": 0.85},
        ).json()
        assert incoh["is_synced"] is False
        assert synced["is_synced"] is True
        assert synced["order_r"] > 0.75

        # 4. Ising Model Ordering & Spectral PageRank
        cold = client.post(
            "/api/factories/networks/labs/ising-pagerank",
            json={"mode": "ising", "temperature": 1.5},
        ).json()
        hot = client.post(
            "/api/factories/networks/labs/ising-pagerank",
            json={"mode": "ising", "temperature": 3.8},
        ).json()
        assert cold["magnetization"] > 0.85
        assert hot["magnetization"] < 0.35

        pr = client.post(
            "/api/factories/networks/labs/ising-pagerank",
            json={"mode": "pagerank", "damping": 0.85},
        ).json()
        assert len(pr["ranks"]) == 8
        assert abs(sum(r["score"] for r in pr["ranks"]) - 1.0) < 0.02

        # 5. Quiz, Playbook & Deep Dive Linking
        qres = client.post(
            "/api/factories/networks/quiz/check",
            json={"question_id": "net-q5", "selected_index": 1},
        ).json()
        assert qres["correct"] is True

        pb = client.get("/api/factories/networks/playbook")
        assert pb.status_code == 200 and "Network Science" in pb.text

        dd_links = _infer_lore_links("Scale-free hubs, targeted attack, percolation threshold & Kuramoto sync")
        assert any(lk["factory_id"] == "networks" for lk in dd_links)

        # 6. Snapshot Export / Import
        with database.SessionLocal() as db:
            snap = export_networks_snapshot(db)
            assert len(snap["srs_cards"]) == 36
            import_networks_snapshot(db, snap)
            assert len(export_networks_snapshot(db)["srs_cards"]) == 36
