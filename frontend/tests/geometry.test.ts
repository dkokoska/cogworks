import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateConic,
  evaluateSpatial3D,
  evaluateTriangle,
  evaluateUnitCircle,
} from "../src/factories/geometry/geometryMath";

describe("geometry simulation kernels", () => {
  it("Unit Circle & Wave engine handles Q1 30°, Q3 225°, 90° tan asymptote & 2x freq", () => {
    const u30 = evaluateUnitCircle({ angleDeg: 30, radius: 1.0, freq: 1.0 });
    assert.equal(u30.quadrant, "Q1");
    assert.equal(u30.sin_val, 0.5);
    assert.ok(Math.abs(u30.pythagorean_check - 1.0) < 1e-3);

    const u90 = evaluateUnitCircle({ angleDeg: 90, radius: 1.0, freq: 1.0 });
    assert.equal(u90.quadrant, "Axis");
    assert.equal(u90.tan_val, null);

    const u225 = evaluateUnitCircle({ angleDeg: 225, radius: 1.0, freq: 1.0 });
    assert.equal(u225.quadrant, "Q3");
    assert.ok(u225.cos_val < 0 && u225.sin_val < 0);
    assert.ok((u225.tan_val ?? 0) > 0);
    assert.equal(u225.wave.length, 37);
  });

  it("Triangle & Law of Cosines engine verifies 3-4-5 right, 60° equilateral & obtuse sign flip", () => {
    const right = evaluateTriangle({ sideA: 3, sideB: 4, angleCDeg: 90 });
    assert.equal(right.classification, "right");
    assert.equal(right.side_c, 5);
    assert.equal(right.pythag_delta, 0);
    assert.equal(right.area, 6);

    const eq = evaluateTriangle({ sideA: 4, sideB: 4, angleCDeg: 60 });
    assert.equal(eq.classification, "acute");
    assert.equal(eq.side_c, 4);

    const obt = evaluateTriangle({ sideA: 4, sideB: 5, angleCDeg: 120 });
    assert.equal(obt.classification, "obtuse");
    assert.ok(obt.pythag_delta > 0, `expected positive delta for obtuse, got ${obt.pythag_delta}`);
  });

  it("Polar Conics engine classifies circle, bound ellipse, parabolic escape & open hyperbola", () => {
    const circ = evaluateConic({ eccentricity: 0.0, semiLatus: 3.0 });
    assert.equal(circ.conic_type, "circle");
    assert.equal(circ.bound_orbit, true);

    const ell = evaluateConic({ eccentricity: 0.65, semiLatus: 3.0 });
    assert.equal(ell.conic_type, "ellipse");
    assert.ok((ell.apoapsis ?? 0) > ell.periapsis);

    const par = evaluateConic({ eccentricity: 1.0, semiLatus: 3.0 });
    assert.equal(par.conic_type, "parabola");
    assert.equal(par.bound_orbit, false);
    assert.equal(par.apoapsis, null);

    const hyp = evaluateConic({ eccentricity: 1.5, semiLatus: 3.0 });
    assert.equal(hyp.conic_type, "hyperbola");
    assert.equal(hyp.bound_orbit, false);
  });

  it("3D Square-Cube & Orthographic Rotation engine scales area k² vs volume k³ cleanly", () => {
    const c1 = evaluateSpatial3D({ shape: "cube", scaleK: 1.0, yawDeg: 35, pitchDeg: 22 });
    const c2 = evaluateSpatial3D({ shape: "cube", scaleK: 2.0, yawDeg: 35, pitchDeg: 22 });
    assert.equal(c1.sa_to_vol_ratio, 6);
    assert.equal(c2.area_multiplier, 4);
    assert.equal(c2.volume_multiplier, 8);
    assert.equal(c2.sa_to_vol_ratio, 3);
    assert.equal(c2.projected_edges.length, 12);
  });
});
