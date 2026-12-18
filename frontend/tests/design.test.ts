import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateCameraOptics,
  evaluateColorContrast,
  evaluateGestaltHierarchy,
  evaluateTypographyGrid,
} from "../src/factories/design/designMath";

describe("design simulation kernels", () => {
  it("Color & WCAG engine exposes HSL luminance swing trap vs perceptual OKLCH flatness", () => {
    const trap = evaluateColorContrast({ hueDeg: 240, lightness: 0.5, chroma: 0.14, bgHexMode: "dark" });
    assert.equal(trap.hsl_wcag, "FAIL");
    assert.ok(trap.hsl_contrast < 2.5, `expected HSL fail <2.5, got ${trap.hsl_contrast}`);
    assert.ok(trap.hsl_lum_swing > 0.7, `expected large HSL swing >0.7, got ${trap.hsl_lum_swing}`);
    assert.ok(trap.oklch_lum_swing < 0.05, `expected flat OKLCH swing <0.05, got ${trap.oklch_lum_swing}`);

    const darkOk = evaluateColorContrast({ hueDeg: 250, lightness: 0.72, chroma: 0.14, bgHexMode: "dark" });
    assert.equal(darkOk.oklch_wcag, "AAA");
    assert.ok(darkOk.oklch_contrast >= 7.0);

    const lightOk = evaluateColorContrast({ hueDeg: 260, lightness: 0.45, chroma: 0.16, bgHexMode: "light" });
    assert.equal(lightOk.oklch_wcag, "AAA");
  });

  it("Typography scale engine scores 64ch Major Third optimally while flagging 110ch walls & 1.067x flat type", () => {
    const ed = evaluateTypographyGrid({ basePx: 16, scaleRatio: 1.25, lineHeight: 1.55, measureCh: 64, gridUnitPx: 8 });
    assert.equal(ed.regime, "optimal_editorial");
    assert.ok(ed.readability_score > 90, `expected >90, got ${ed.readability_score}`);

    const wall = evaluateTypographyGrid({ basePx: 16, scaleRatio: 1.25, lineHeight: 1.15, measureCh: 110, gridUnitPx: 8 });
    assert.equal(wall.regime, "wall_of_text");
    assert.ok(wall.readability_score < 55);

    const flat = evaluateTypographyGrid({ basePx: 16, scaleRatio: 1.067, lineHeight: 1.5, measureCh: 60, gridUnitPx: 8 });
    assert.equal(flat.regime, "flat_hierarchy");
    assert.ok(flat.h1_body_ratio < 1.5);
  });

  it("Gestalt engine distinguishes crisp proximity, uniform soup, 67% over-highlighting & Common Region rescue", () => {
    const crisp = evaluateGestaltHierarchy({ innerGapPx: 10, outerGapPx: 42, colorContrast: 0.85, commonRegion: true, accentRatio: 0.16 });
    assert.equal(crisp.verdict, "crisp_hierarchy");
    assert.ok(crisp.hierarchy_score > 95);

    const soup = evaluateGestaltHierarchy({ innerGapPx: 22, outerGapPx: 22, colorContrast: 0.1, commonRegion: false, accentRatio: 0.1 });
    assert.equal(soup.verdict, "ambiguous_grid");
    assert.equal(soup.dominant_cue, "ambiguous_soup");

    const noisy = evaluateGestaltHierarchy({ innerGapPx: 10, outerGapPx: 40, colorContrast: 0.8, commonRegion: true, accentRatio: 0.67 });
    assert.equal(noisy.verdict, "cluttered_overhighlight");
    assert.ok(noisy.popout_score < 35);

    const region = evaluateGestaltHierarchy({ innerGapPx: 24, outerGapPx: 26, colorContrast: 0.25, commonRegion: true, accentRatio: 0.16 });
    assert.equal(region.verdict, "region_anchored");
    assert.equal(region.dominant_cue, "common_region");
  });

  it("Camera optics engine models 85mm f/1.4 thin portrait DoF & 24mm f/11 hyperfocal infinity", () => {
    const port = evaluateCameraOptics({ focalLengthMm: 85, apertureF: 1.4, subjectDistM: 2.0, sensorCrop: 1.0 });
    assert.equal(port.infinite_dof, false);
    assert.ok(port.dof_m !== null && port.dof_m < 0.06, `expected razor DoF <0.06m, got ${port.dof_m}`);
    assert.ok(port.bg_bokeh_ratio > 65, `expected strong bokeh >65x, got ${port.bg_bokeh_ratio}`);

    const land = evaluateCameraOptics({ focalLengthMm: 24, apertureF: 11.0, subjectDistM: 2.0, sensorCrop: 1.0 });
    assert.equal(land.infinite_dof, true);
    assert.equal(land.far_m, null);
    assert.ok(land.hyperfocal_m < 2.0);
  });
});
