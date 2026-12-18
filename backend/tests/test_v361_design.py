"""Verification suite for Visual Design, Typography & Color Science (design, Factory #72)."""

from __future__ import annotations

import os
import sys
import tempfile
from pathlib import Path

_TMP_DB = Path(tempfile.gettempdir()) / "cogworks_test_v361_design.db"
if _TMP_DB.exists():
    _TMP_DB.unlink()
os.environ["COGWORKS_DB_PATH"] = str(_TMP_DB)

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402

from app import database  # noqa: E402
from app.factories.deepdive.service import _infer_lore_links  # noqa: E402
from app.factories.design.router import export_design_snapshot, import_design_snapshot  # noqa: E402
from app.main import app  # noqa: E402


def test_design_curriculum_labs_quiz_deepdive_and_snapshot():
    with TestClient(app) as client:
        suite = client.get("/api/suite/info").json()
        assert len(suite["factories"]) == 74
        des_spec = next(f for f in suite["factories"] if f["id"] == "design")
        assert des_spec["wing"] == "lore"
        assert des_spec["icon"] == "palette"
        assert des_spec["status"] == "active"

        curr = client.get("/api/factories/design/curriculum")
        assert curr.status_code == 200
        cdata = curr.json()
        assert len(cdata["units"]) == 6
        assert len(cdata["labs"]) == 6
        assert sum(len(lab["steps"]) for lab in cdata["labs"]) == 18
        assert len(cdata["color_presets"]) == 4
        assert len(cdata["type_presets"]) == 4
        assert len(cdata["gestalt_presets"]) == 4
        assert len(cdata["optics_presets"]) == 4
        assert len(cdata["quiz_questions"]) == 12
        assert len(cdata["rubric_challenges"]) == 6
        assert len(cdata["srs_cards"]) == 36
        assert len(cdata["related_videos"]) == 4

        # 1. Color & WCAG contrast (HSL swing vs OKLCH uniformity)
        trap = client.post("/api/factories/design/labs/color", json={"hue_deg": 240, "lightness": 0.50, "chroma": 0.14, "bg_hex_mode": "dark"}).json()
        assert trap["hsl_wcag"] == "FAIL" and trap["hsl_contrast"] < 2.5
        assert trap["hsl_lum_swing"] > 0.70 and trap["oklch_lum_swing"] < 0.05
        uni = client.post("/api/factories/design/labs/color", json={"hue_deg": 250, "lightness": 0.72, "chroma": 0.14, "bg_hex_mode": "dark"}).json()
        assert uni["oklch_wcag"] == "AAA" and uni["oklch_contrast"] >= 7.0
        light_ok = client.post("/api/factories/design/labs/color", json={"hue_deg": 260, "lightness": 0.45, "chroma": 0.16, "bg_hex_mode": "light"}).json()
        assert light_ok["oklch_wcag"] == "AAA"

        # 2. Typography scale & measure
        ed = client.post("/api/factories/design/labs/typography", json={"base_px": 16, "scale_ratio": 1.25, "line_height": 1.55, "measure_ch": 64, "grid_unit_px": 8}).json()
        assert ed["regime"] == "optimal_editorial" and ed["readability_score"] > 90.0
        wall = client.post("/api/factories/design/labs/typography", json={"base_px": 16, "scale_ratio": 1.25, "line_height": 1.15, "measure_ch": 110, "grid_unit_px": 8}).json()
        assert wall["regime"] == "wall_of_text" and wall["readability_score"] < 55.0
        flat = client.post("/api/factories/design/labs/typography", json={"base_px": 16, "scale_ratio": 1.067, "line_height": 1.50, "measure_ch": 60, "grid_unit_px": 8}).json()
        assert flat["regime"] == "flat_hierarchy" and flat["h1_body_ratio"] < 1.5

        # 3. Gestalt proximity vs soup vs everything-highlighted vs common region
        crisp = client.post("/api/factories/design/labs/gestalt", json={"inner_gap_px": 10, "outer_gap_px": 42, "color_contrast": 0.85, "common_region": True, "accent_ratio": 0.16}).json()
        assert crisp["verdict"] == "crisp_hierarchy" and crisp["hierarchy_score"] > 95.0
        soup = client.post("/api/factories/design/labs/gestalt", json={"inner_gap_px": 22, "outer_gap_px": 22, "color_contrast": 0.10, "common_region": False, "accent_ratio": 0.10}).json()
        assert soup["verdict"] == "ambiguous_grid" and soup["dominant_cue"] == "ambiguous_soup"
        noisy = client.post("/api/factories/design/labs/gestalt", json={"inner_gap_px": 10, "outer_gap_px": 40, "color_contrast": 0.80, "common_region": True, "accent_ratio": 0.67}).json()
        assert noisy["verdict"] == "cluttered_overhighlight" and noisy["popout_score"] < 35.0
        reg = client.post("/api/factories/design/labs/gestalt", json={"inner_gap_px": 24, "outer_gap_px": 26, "color_contrast": 0.25, "common_region": True, "accent_ratio": 0.16}).json()
        assert reg["verdict"] == "region_anchored" and reg["dominant_cue"] == "common_region"

        # 4. Thin-lens camera optics
        port = client.post("/api/factories/design/labs/optics", json={"focal_length_mm": 85, "aperture_f": 1.4, "subject_dist_m": 2.0, "sensor_crop": 1.0}).json()
        assert port["infinite_dof"] is False and port["dof_m"] < 0.06 and port["bg_bokeh_ratio"] > 65.0
        land = client.post("/api/factories/design/labs/optics", json={"focal_length_mm": 24, "aperture_f": 11.0, "subject_dist_m": 2.0, "sensor_crop": 1.0}).json()
        assert land["infinite_dof"] is True and land["far_m"] is None and land["hyperfocal_m"] < 2.0

        # 5. Quiz, Playbook, Deep Dive auto-linking & snapshot round-trip
        qres = client.post("/api/factories/design/quiz/check", json={"question_id": "des-q2", "selected_index": 0}).json()
        assert qres["correct"] is True
        pb = client.get("/api/factories/design/playbook")
        assert pb.status_code == 200 and "OKLCH" in pb.text
        links = _infer_lore_links("OKLCH Perceptual Color Contrast, Modular Typography & Camera Depth of Field")
        assert any(lnk["factory_id"] == "design" for lnk in links)

        with database.SessionLocal() as db:
            import_design_snapshot(db, {"lab_progress": [{"lab_id": "des-lab-1", "step_id": "des-1-s1", "completed": True}]})
            snap = export_design_snapshot(db)
            assert any(item["step_id"] == "des-1-s1" for item in snap["lab_progress"])
