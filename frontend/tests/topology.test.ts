import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateEulerSurface,
  evaluateHolonomyTransport,
  evaluateKnotInvariants,
  evaluatePersistentHomology,
} from "../src/factories/topology/topologyMath";

describe("topologyMath kernels", () => {
  it("preserves Euler characteristic V-E+F and Gauss-Bonnet integral across subdivision and denting", () => {
    const s1 = evaluateEulerSurface({ surface: "sphere", subdivisions: 1, bumpAmp: 0 });
    const s4 = evaluateEulerSurface({ surface: "sphere", subdivisions: 4, bumpAmp: 0.9 });
    const torus = evaluateEulerSurface({ surface: "torus", subdivisions: 3, bumpAmp: 0.3 });
    const dtor = evaluateEulerSurface({ surface: "double_torus", subdivisions: 2, bumpAmp: 0.3 });
    const mob = evaluateEulerSurface({ surface: "mobius_strip", subdivisions: 2, bumpAmp: 0.1 });

    assert.equal(s1.eulerChi, 2);
    assert.equal(s4.eulerChi, 2);
    assert.ok(s4.faces > s1.faces);
    assert.equal(s4.gaussBonnetIntegral, s1.gaussBonnetIntegral);
    assert.ok(s4.kMin < s1.kMin);
    assert.equal(torus.eulerChi, 0);
    assert.equal(dtor.eulerChi, -2);
    assert.equal(mob.orientable, false);
    assert.equal(mob.boundaryComponents, 1);
  });

  it("computes positive spherical holonomy, zero flat holonomy, and negative hyperbolic holonomy", () => {
    const sph = evaluateHolonomyTransport({ geometry: "spherical", loopScale: 0.5 });
    const euc = evaluateHolonomyTransport({ geometry: "euclidean", loopScale: 0.5 });
    const hyp = evaluateHolonomyTransport({ geometry: "hyperbolic", loopScale: 0.7 });
    assert.ok(Math.abs(sph.holonomyDeg - 90) < 1e-6);
    assert.ok(Math.abs(sph.angleSumDeg - 270) < 1e-6);
    assert.equal(euc.holonomyDeg, 0);
    assert.equal(euc.angleSumDeg, 180);
    assert.ok(hyp.holonomyDeg < -20);
    assert.ok(hyp.angleSumDeg < 180);
  });

  it("keeps Jones polynomials invariant across R1 twists while detecting trefoil mirror chirality", () => {
    const clean = evaluateKnotInvariants({ knotId: "trefoil_right", r1Twists: 0, mirrored: false });
    const twisted = evaluateKnotInvariants({ knotId: "trefoil_right", r1Twists: 3, mirrored: false });
    const mirror = evaluateKnotInvariants({ knotId: "trefoil_right", r1Twists: 0, mirrored: true });
    const fig8 = evaluateKnotInvariants({ knotId: "figure_eight", r1Twists: 0, mirrored: false });

    assert.equal(clean.jonesPolynomial, twisted.jonesPolynomial);
    assert.equal(twisted.diagramCrossings, clean.minimalCrossings + 3);
    assert.equal(clean.isChiral, true);
    assert.notEqual(mirror.jonesPolynomial, clean.jonesPolynomial);
    assert.equal(fig8.isChiral, false);
  });

  it("computes exact GF(2) Betti numbers beta0 and beta1 for noisy circles, two clusters, and dual loops", () => {
    const ring = evaluatePersistentHomology({ dataset: "noisy_circle", epsilon: 0.65, noise: 0.06, seed: 19 });
    const clusters = evaluatePersistentHomology({ dataset: "two_clusters", epsilon: 0.65, noise: 0.06, seed: 19 });
    const fig8 = evaluatePersistentHomology({ dataset: "figure_eight_loops", epsilon: 0.68, noise: 0.04, seed: 19 });

    assert.equal(ring.beta0, 1);
    assert.ok(ring.beta1 >= 1);
    assert.equal(clusters.beta0, 2);
    assert.equal(clusters.beta1, 0);
    assert.ok(fig8.beta1 >= 2);
  });
});
