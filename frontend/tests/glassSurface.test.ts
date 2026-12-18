import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_GLASS_OPACITY,
  MAX_GLASS_OPACITY,
  MIN_GLASS_OPACITY,
  clampFrostedOpacity,
  computeGlassSurfaceProps,
} from "../src/core/glassSurface";

describe("glassSurface helpers", () => {
  it("clamps frosted opacity cleanly into the 0-99% window", () => {
    assert.equal(MIN_GLASS_OPACITY, 0);
    assert.equal(MAX_GLASS_OPACITY, 100);
    assert.equal(DEFAULT_GLASS_OPACITY, 45);
    assert.equal(clampFrostedOpacity(-5), 0);
    assert.equal(clampFrostedOpacity(44.6), 45);
    assert.equal(clampFrostedOpacity(105), 99);
  });

  it("computes frosted CSS custom properties across clear, default, and high frosted settings", () => {
    const clear = computeGlassSurfaceProps(0);
    assert.equal(clear.isFrosted, true);
    assert.equal(clear.glassCardAlpha, 15);
    assert.deepEqual(clear.style, {
      "--cw-glass-alpha": "0%",
      "--cw-glass-card-alpha": "15%",
      "--cw-glass-blur": "22px",
    });

    const def = computeGlassSurfaceProps(45);
    assert.equal(def.isFrosted, true);
    assert.equal(def.glassCardAlpha, 60);
    assert.deepEqual(def.style, {
      "--cw-glass-alpha": "45%",
      "--cw-glass-card-alpha": "60%",
      "--cw-glass-blur": "22px",
    });

    const high = computeGlassSurfaceProps(80);
    assert.equal(high.isFrosted, true);
    assert.equal(high.glassCardAlpha, 95);
    assert.equal((high.style as Record<string, string>)["--cw-glass-blur"], "22px");
  });

  it("turns off blur and forces 100% alpha in Solid mode", () => {
    const solid = computeGlassSurfaceProps(100);
    assert.equal(solid.isFrosted, false);
    assert.equal(solid.glassCardAlpha, 100);
    assert.deepEqual(solid.style, {
      "--cw-glass-alpha": "100%",
      "--cw-glass-card-alpha": "100%",
      "--cw-glass-blur": "0px",
    });
  });
});
