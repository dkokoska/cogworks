"""Tests for CogWorks v1.9.0 Phase A Prerequisite factories (algebra, calculus, systems, cellbio)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_phase_a.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.factories.algebra.data import ALGEBRA_SRS_CARDS  # noqa: E402
from app.factories.algebra.playbook import render_algebra_playbook_html  # noqa: E402
from app.factories.calculus.data import CALCULUS_SRS_CARDS  # noqa: E402
from app.factories.calculus.playbook import render_calculus_playbook_html  # noqa: E402
from app.factories.cellbio.data import CELLBIO_SRS_CARDS  # noqa: E402
from app.factories.cellbio.playbook import render_cellbio_playbook_html  # noqa: E402
from app.factories.systems.data import SYSTEMS_SRS_CARDS  # noqa: E402
from app.factories.systems.playbook import render_systems_playbook_html  # noqa: E402
from app.main import app  # noqa: E402


def test_phase_a_curriculum_parity_and_suite_version():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) >= 21
        assert all(f["status"] == "active" for f in suite["factories"])

        for fid in ("algebra", "calculus", "systems", "cellbio"):
            curr = client.get(f"/api/factories/{fid}/curriculum").json()
            assert curr["factory_id"] == fid
            assert len(curr["units"]) == 6
            assert len(curr["labs"]) == 6
            assert sum(len(l["steps"]) for l in curr["labs"]) == 18
            assert len(curr["quiz_questions"]) == 12
            assert len(curr["rubric_challenges"]) == 6
            assert len(curr["glossary"]) == 20

            first_q = curr["quiz_questions"][0]
            sub = client.post(
                f"/api/factories/{fid}/quiz/submit",
                json={"question_id": first_q["id"], "selected_index": first_q["correct_index"]},
            )
            assert sub.status_code == 200
            assert sub.json()["correct"] is True

            chk = client.post(
                f"/api/factories/{fid}/quiz/check",
                json={"question_id": first_q["id"], "selected_index": (first_q["correct_index"] + 1) % len(first_q["options"])},
            )
            assert chk.status_code == 200
            assert chk.json()["correct"] is False

            m = client.get(f"/api/factories/{fid}/metrics")
            assert m.status_code == 200

    assert len(ALGEBRA_SRS_CARDS) == 24
    assert len(CALCULUS_SRS_CARDS) == 24
    assert len(SYSTEMS_SRS_CARDS) == 24
    assert len(CELLBIO_SRS_CARDS) == 24


def test_phase_a_engines_and_playbooks():
    with TestClient(app) as client:
        # Algebra engines
        sys_res = client.post("/api/factories/algebra/analyze/system", json={"m1": 2.0, "b1": 0.0, "m2": -1.0, "b2": 6.0}).json()
        assert sys_res["parallel"] is False
        assert sys_res["x"] == 2.0 and sys_res["y"] == 4.0

        par_res = client.post("/api/factories/algebra/analyze/system", json={"m1": 2.0, "b1": 1.0, "m2": 2.0, "b2": 5.0}).json()
        assert par_res["parallel"] is True

        exp_res = client.post("/api/factories/algebra/analyze/explog", json={"base": 2.0, "exponent": -2.0}).json()
        assert abs(exp_res["value"] - 0.25) < 1e-4

        quad_res = client.post("/api/factories/algebra/analyze/quadratic", json={"a": 1.0, "h": 2.0, "k": -4.0}).json()
        assert quad_res["vertex"] == [2.0, -4.0]

        # Calculus engines
        deriv = client.post("/api/factories/calculus/analyze/derivative", json={"fn_id": "quadratic", "x": 2.0, "dx": 0.01}).json()
        assert abs(deriv["secant_slope"] - deriv["exact_derivative"]) < 0.05

        riem = client.post("/api/factories/calculus/analyze/riemann", json={"fn_id": "quadratic", "a": 0.0, "b": 3.0, "n": 40}).json()
        assert riem["n"] == 40
        assert riem["abs_error"] < 0.05

        grad = client.post("/api/factories/calculus/analyze/gradient", json={"surface": "bowl", "x": 1.5, "y": 1.0}).json()
        assert "grad_x" in grad and "grad_y" in grad

        # Systems engines
        bits = client.post("/api/factories/systems/analyze/bits", json={"value": 255, "bits": 8}).json()
        assert bits["signed_twos"] == -1
        assert bits["hex"] == "0xFF"

        row_cache = client.post("/api/factories/systems/analyze/cache", json={"order": "row_major", "matrix_n": 8, "line_elems": 4}).json()
        col_cache = client.post("/api/factories/systems/analyze/cache", json={"order": "col_major", "matrix_n": 8, "line_elems": 4}).json()
        assert row_cache["hit_rate_pct"] > col_cache["hit_rate_pct"]

        frames = client.post("/api/factories/systems/analyze/frames", json={"mode": "raii_cpp", "alloc_kb_per_frame": 256}).json()
        assert frames["mode"] == "raii_cpp"

        # Cell Biology engines
        hypo = client.post("/api/factories/cellbio/analyze/osmosis", json={"inside_solute_m": 0.3, "outside_solute_m": 0.0}).json()
        assert "Hypotonic" in hypo["tonicity"]

        punnett = client.post("/api/factories/cellbio/analyze/punnett", json={"parent1": "Aa", "parent2": "Aa"}).json()
        assert punnett["genotype_counts"]["aa"] == 1

        atp_o2 = client.post("/api/factories/cellbio/analyze/atp", json={"oxygen_present": True, "glucose_moles": 1}).json()
        atp_no = client.post("/api/factories/cellbio/analyze/atp", json={"oxygen_present": False, "glucose_moles": 1}).json()
        assert atp_o2["total_atp"] > atp_no["total_atp"]

    for html_doc in (
        render_algebra_playbook_html(),
        render_calculus_playbook_html(),
        render_systems_playbook_html(),
        render_cellbio_playbook_html(),
    ):
        assert "<!doctype html>" in html_doc.lower()
        assert len(html_doc) > 2000
