"""Integration tests for MathLab redesign: calculus syntax, parameter sliders & multi-curve intersections."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v311_mathlab.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app.core.math_solver import analyze_formula  # noqa: E402
from app.main import app  # noqa: E402


def test_explicit_calculus_derivative_and_integral_parsing():
    d_res = analyze_formula("d/dx(sin(x)*x^2)")
    assert d_res["parsed"] is True
    assert d_res["kind"] == "calculus_diff"
    assert d_res["variables"][0] == "x"
    assert d_res["derivatives"][0]["label"] == "d/dx"
    assert "sin(x)" in d_res["derivatives"][0]["expr"]
    assert "cos(x)" in d_res["derivatives"][0]["expr"]

    d2 = analyze_formula("diff(x^3 - 3x, x)")
    assert d2["parsed"] is True
    assert d2["simplified"] == "3*x^2 - 3"

    i_res = analyze_formula("integrate(x^2, x)")
    assert i_res["parsed"] is True
    assert i_res["kind"] == "calculus_integral"
    assert i_res["integral"] == "x^3/3 + C"

    i_sym = analyze_formula("∫(3x^2) dx")
    assert i_sym["parsed"] is True
    assert i_sym["integral"] == "x^3 + C"


def test_mathlab_sliders_multi_curve_intersections_and_presets():
    with TestClient(app) as client:
        presets_res = client.get("/api/factories/mathlab/presets")
        assert presets_res.status_code == 200
        presets = presets_res.json()["presets"]
        assert len(presets) == 12
        assert presets[0]["id"] == "cubic-extrema"

        for p in presets:
            res = client.post(
                "/api/factories/mathlab/plot",
                json={
                    "formula": p["formula"],
                    "x_min": p["x_min"],
                    "x_max": p["x_max"],
                    "y_min": p["y_min"],
                    "y_max": p["y_max"],
                    "params": p.get("params") or {},
                    "extra_formulas": p.get("extra_formulas") or [],
                },
            )
            assert res.status_code == 200
            body = res.json()
            assert body["analysis"]["parsed"] is True
            assert body["plot"]["mode"] in ("1d", "2d")

        # Parameter sliders (1D sine wave + linear y = m*x + b + 2D surface)
        slider_res = client.post(
            "/api/factories/mathlab/plot",
            json={
                "formula": "f(x) = a*sin(b*x)",
                "x_min": -3.14,
                "x_max": 3.14,
                "params": {"a": 2.5, "b": 2.0},
            },
        )
        assert slider_res.status_code == 200
        s_plot = slider_res.json()["plot"]
        assert s_plot["mode"] == "1d"
        assert {p["name"]: p["value"] for p in s_plot["parameters"]} == {"a": 2.5, "b": 2.0}
        ys = [pt["y"] for pt in s_plot["points"] if pt["y"] is not None]
        assert max(ys) > 2.0

        line_res = client.post(
            "/api/factories/mathlab/plot",
            json={"formula": "y = m*x + b", "params": {"m": 2.0, "b": -1.0}},
        )
        assert line_res.status_code == 200
        assert line_res.json()["plot"]["mode"] == "1d"
        assert {p["name"] for p in line_res.json()["plot"]["parameters"]} == {"b", "m"}

        surf_res = client.post(
            "/api/factories/mathlab/plot",
            json={"formula": "f(x, y) = a*x^2 + b*y^2", "params": {"a": 1.0, "b": 2.0}},
        )
        assert surf_res.status_code == 200
        assert surf_res.json()["plot"]["mode"] == "2d"
        assert {p["name"] for p in surf_res.json()["plot"]["parameters"]} == {"a", "b"}

        # Multi-curve comparison & intersection detection: x^2 - 2 = x + 1 -> x ≈ -1.3028, 2.3028
        cmp_res = client.post(
            "/api/factories/mathlab/plot",
            json={
                "formula": "f(x) = x^2 - 2",
                "extra_formulas": ["g(x) = x + 1"],
                "x_min": -3.5,
                "x_max": 4.0,
            },
        )
        assert cmp_res.status_code == 200
        c_plot = cmp_res.json()["plot"]
        assert len(c_plot["extra_series"]) == 1
        assert len(c_plot["intersections"]) == 2
        xs = sorted(ix["x"] for ix in c_plot["intersections"])
        assert abs(xs[0] - (-1.3028)) < 0.02
        assert abs(xs[1] - 2.3028) < 0.02
