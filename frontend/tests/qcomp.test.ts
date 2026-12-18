import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateBb84Qkd,
  evaluateCircuitEntanglement,
  evaluateGroverSearch,
  evaluateQecSyndrome,
} from "../src/factories/qcomp/qcompMath";

describe("qcompMath kernels", () => {
  it("computes maximal Bell entanglement and CHSH > 2.8 vs zero-entropy separable states", () => {
    const bell = evaluateCircuitEntanglement({ mode: "bell_phi_plus", ryThetaDeg: 90, applyCnot: true });
    const prod = evaluateCircuitEntanglement({ mode: "product_separable", ryThetaDeg: 90, applyCnot: false });
    assert.ok(bell.entanglementEbits >= 0.99);
    assert.ok(bell.chshScore > 2.8);
    assert.equal(bell.violatesBell, true);
    assert.equal(prod.entanglementEbits, 0);
    assert.equal(prod.chshScore, 2);
    assert.equal(prod.violatesBell, false);
  });

  it("amplifies Grover target odds above 95% at k=3 on N=16 and over-rotates down at k=6", () => {
    const opt = evaluateGroverSearch({ targetIndex: 11, iterations: 3, nQubits: 4 });
    const over = evaluateGroverSearch({ targetIndex: 11, iterations: 6, nQubits: 4 });
    assert.ok(opt.targetProbPct > 95);
    assert.equal(opt.isOverrotated, false);
    assert.ok(over.targetProbPct < 10);
    assert.equal(over.isOverrotated, true);
  });

  it("exposes 3-qubit bit-flip Z blindspots while Shor 9-qubit recovers X, Z, and Y faults cleanly", () => {
    const xFix = evaluateQecSyndrome({ codeType: "bit_flip_3", errorQubit: 1, errorType: "X", physicalP: 0.04 });
    const zBlind = evaluateQecSyndrome({ codeType: "bit_flip_3", errorQubit: 0, errorType: "Z", physicalP: 0.04 });
    const s9Y = evaluateQecSyndrome({ codeType: "shor_9", errorQubit: 1, errorType: "Y", physicalP: 0.03 });
    assert.equal(xFix.detected, true);
    assert.equal(xFix.recovered, true);
    assert.equal(xFix.logicalCorrupted, false);
    assert.equal(zBlind.detected, false);
    assert.equal(zBlind.logicalCorrupted, true);
    assert.equal(s9Y.recovered, true);
    assert.equal(s9Y.belowThreshold, true);
  });

  it("keeps clean BB84 channels secure below 11% QBER and alarms on active Eve wiretaps", () => {
    const clean = evaluateBb84Qkd({ eveRate: 0.0, channelNoise: 0.01, nPhotons: 48, seed: 23 });
    const eve = evaluateBb84Qkd({ eveRate: 1.0, channelNoise: 0.0, nPhotons: 48, seed: 23 });
    assert.ok(clean.qberPct <= 6);
    assert.equal(clean.eveDetected, false);
    assert.equal(clean.keySecure, true);
    assert.ok(eve.qberPct >= 15);
    assert.equal(eve.eveDetected, true);
    assert.equal(eve.keySecure, false);
  });
});
