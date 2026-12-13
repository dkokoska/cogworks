"""Curated starter presets for Formula & Graph Workbench."""

from __future__ import annotations

from typing import Any

MATHLAB_PRESETS: list[dict[str, Any]] = [
    {
        "id": "ravine-loss",
        "title": "2D Ravine Loss Landscape (ML Ch. 1)",
        "formula": "L(x, y) = 0.05 x^2 + 5 y^2",
        "tag": "2D Contour + Gradient",
        "x_min": -8.0,
        "x_max": 8.0,
        "y_min": -3.0,
        "y_max": 3.0,
        "note": "Narrow oval canyon: steep gradient walls along y, gentle slope along x.",
    },
    {
        "id": "cubic-extrema",
        "title": "Cubic Curve, Derivative & Extrema",
        "formula": "f(x) = x^3 - 3x",
        "tag": "1D + Derivative",
        "x_min": -3.0,
        "x_max": 3.0,
        "y_min": -6.0,
        "y_max": 6.0,
        "note": "Notice f'(x) = 0 cleanly lines up with the local peak and valley at x = ±1.",
    },
    {
        "id": "damped-wave",
        "title": "Damped Harmonic Oscillation",
        "formula": "f(x) = sin(2*x) * exp(-0.18*x)",
        "tag": "1D Physics Wave",
        "x_min": -2.0,
        "x_max": 10.0,
        "y_min": -2.0,
        "y_max": 2.0,
        "note": "Product & Chain rules combine exponential decay with trig oscillation.",
    },
    {
        "id": "saddle-surface",
        "title": "Hyperbolic Saddle Surface",
        "formula": "z(x, y) = x^2 - y^2",
        "tag": "2D Saddle",
        "x_min": -5.0,
        "x_max": 5.0,
        "y_min": -5.0,
        "y_max": 5.0,
        "note": "Minimum along x-axis, maximum along y-axis: classic zero-gradient saddle point at (0, 0).",
    },
    {
        "id": "quadratic-roots",
        "title": "Quadratic Roots Intersection",
        "formula": "x^2 - 5x + 6 = 0",
        "tag": "Equation Roots",
        "x_min": -1.0,
        "x_max": 6.0,
        "y_min": -3.0,
        "y_max": 8.0,
        "note": "Factors to (x - 2)(x - 3) = 0; graph crosses y = 0 right at x = 2 and x = 3.",
    },
    {
        "id": "double-well",
        "title": "Double-Well Potential Energy",
        "formula": "V(x) = 0.25*x^4 - 2*x^2 + 3",
        "tag": "1D Physics/Chem",
        "x_min": -3.5,
        "x_max": 3.5,
        "y_min": -2.0,
        "y_max": 8.0,
        "note": "Two symmetric stable minima at x = ±2 separated by a central barrier at x = 0.",
    },
]
