"""Tests for the ML & Deep Learning Foundations Lore Factory."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_ml.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_ml_curriculum_simulators_quiz_and_playbook():
    with TestClient(app) as client:
        curr = client.get("/api/factories/ml/curriculum")
        assert curr.status_code == 200
        data = curr.json()
        assert data["factory_id"] == "ml"
        assert len(data["units"]) == 6
        assert len(data["srs_cards"]) == 24

        # Optimizer divergence vs AdamW convergence
        opt_sgd = client.post(
            "/api/factories/ml/simulate/optimizer",
            json={"surface": "ill_conditioned_ravine", "optimizer": "sgd", "lr": 0.4, "steps": 25},
        )
        assert opt_sgd.status_code == 200
        assert opt_sgd.json()["diverged"] is True

        opt_adam = client.post(
            "/api/factories/ml/simulate/optimizer",
            json={"surface": "ill_conditioned_ravine", "optimizer": "adamw", "lr": 0.25, "steps": 35},
        )
        assert opt_adam.status_code == 200
        assert opt_adam.json()["diverged"] is False
        assert opt_adam.json()["final_loss"] < opt_adam.json()["initial_loss"]

        # Backprop: sigmoid vanishes without residual vs healthy GELU+residual
        bp_van = client.post(
            "/api/factories/ml/simulate/backprop",
            json={"activation": "sigmoid", "depth": 10, "init_scale": 1.0, "residual": False},
        )
        assert bp_van.status_code == 200
        assert bp_van.json()["status"] == "Vanishing"

        bp_ok = client.post(
            "/api/factories/ml/simulate/backprop",
            json={"activation": "gelu", "depth": 10, "init_scale": 1.0, "residual": True},
        )
        assert bp_ok.status_code == 200
        assert bp_ok.json()["status"] == "Healthy"

        # Bias-variance & PR-AUC threshold evaluation
        bv = client.post("/api/factories/ml/simulate/bias-variance", json={"degree": 10, "reg_lambda": 0.0, "noise": 0.35})
        assert bv.status_code == 200
        assert bv.json()["val_mse"] > bv.json()["train_mse"]

        th = client.post("/api/factories/ml/simulate/threshold", json={"threshold": 0.45, "prevalence": 0.1, "separation": 1.8})
        assert th.status_code == 200
        assert 0.0 < th.json()["roc_auc"] <= 1.0
        assert 0.0 < th.json()["pr_auc"] <= 1.0

        qz = client.post("/api/factories/ml/quiz/submit", json={"question_id": "ml-q-01", "selected_index": 1})
        assert qz.status_code == 200
        assert qz.json()["correct"] is True

        pb = client.get("/api/suite/factories/ml/playbook")
        assert pb.status_code == 200
        assert "ML &amp; Deep Learning Foundations" in pb.text
