"""Tests for CogWorks v3.1.2: Custom Deep Dive Lore linking, formula builder & 54-studio offline shareables."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v312_deepdive_and_shareables.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))
sys.path.insert(0, str(BACKEND_DIR / "scripts"))

from fastapi.testclient import TestClient  # noqa: E402

import build_shareables  # noqa: E402
from app.core.registry import REGISTERED_FACTORIES  # noqa: E402
from app.factories.deepdive.service import _detect_visualizer_kind, _infer_lore_links  # noqa: E402
from app.main import app  # noqa: E402


def test_infer_lore_links_and_visualizer_detection():
    lean_links = _infer_lore_links("Lean programming and dependent type theory via Curry-Howard")
    assert lean_links[0]["factory_id"] == "logic"
    assert lean_links[0]["tab"] == "truth-lab"

    shtuka_links = _infer_lore_links("Absolute Shtuka and p-adic cohomology in arithmetic geometry")
    assert any(l["factory_id"] == "linalg" and l["tab"] == "svd-lab" for l in shtuka_links)
    assert any(l["factory_id"] == "calculus" and l["tab"] == "slope-lab" for l in shtuka_links)

    dist_links = _infer_lore_links("Distributed Raft consensus and feedback loop delays")
    assert any(l["factory_id"] == "systhink" and l["tab"] == "ripples-lab" for l in dist_links)
    assert any(l["factory_id"] == "distsys" and l["tab"] == "raft-lab" for l in dist_links)

    neuro_links = _infer_lore_links("Cellular senescence, longevity, and Hodgkin neuron spikes")
    assert any(l["factory_id"] == "neuro" and l["tab"] == "neuron-lab" for l in neuro_links)

    quant_links = _infer_lore_links("ROIC compounder equity screener and Black-Scholes DCF valuation")
    assert any(l["factory_id"] == "quantfin" and l["tab"] == "dcf-lab" for l in quant_links)
    assert any(l["factory_id"] == "finlit" and l["tab"] == "screener-lab" for l in quant_links)

    assert _detect_visualizer_kind("Lawson Fusion Tokamak Confinement") == "fusion-lawson"
    assert _detect_visualizer_kind("Sparse Autoencoder Mechanistic Interpretability") == "ai-mechinterp"


def test_custom_deepdive_refresh_links_and_add_formula():
    with TestClient(app) as client:
        gen = client.post(
            "/api/factories/deepdive/dossiers/generate",
            json={
                "topic": "Lean 4 & Dependent Types",
                "focus": "Propositions as types and proof tactics",
                "source_text": "Curry-Howard correspondence links formal proofs to total functions.",
            },
        )
        assert gen.status_code == 200
        created = gen.json()
        assert created["lore_links"][0]["factory_id"] == "logic"

        added = client.post(
            f"/api/factories/deepdive/dossiers/{created['id']}/formulas",
            json={
                "label": "Euler Characteristic",
                "latex": "V - E + F = 2",
                "note": "Topological invariant across polyhedra.",
            },
        )
        assert added.status_code == 200
        formulas = added.json()["key_formulas"]
        assert any(f["label"] == "Euler Characteristic" and f["latex"] == "V - E + F = 2" for f in formulas)

        refreshed = client.post(f"/api/factories/deepdive/dossiers/{created['id']}/refresh-links")
        assert refreshed.status_code == 200
        assert any(lk["factory_id"] == "logic" and lk["tab"] == "truth-lab" for lk in refreshed.json()["lore_links"])

        deleted = client.delete(f"/api/factories/deepdive/dossiers/{created['id']}")
        assert deleted.status_code == 200


def test_build_shareables_covers_all_62_factories():
    payload = build_shareables.build_embedded_data()
    expected_ids = {f.id for f in REGISTERED_FACTORIES}
    assert len(expected_ids) == 62
    assert {f["id"] for f in payload["factories"]} == expected_ids
    for fid in expected_ids:
        assert fid in payload, f"Missing '{fid}' from embedded shareables payload"
    assert len(payload["srs_cards"]) >= 900
