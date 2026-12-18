import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildTopologyGraph,
  computePageRankPower,
  runSitePercolation,
  simulateKuramotoOrder,
  stepIsingLattice,
} from "../src/factories/networks/networksMath";

describe("networksMath kernels", () => {
  it("shortens Small-World paths without destroying clustering and exposes scale-free hub fragility", () => {
    const ring = buildTopologyGraph({ model: "watts_strogatz", nNodes: 28, rewireP: 0.0, seed: 7 });
    const sw = buildTopologyGraph({ model: "watts_strogatz", nNodes: 28, rewireP: 0.15, seed: 7 });
    assert.ok(sw.avgPathLength < ring.avgPathLength);
    assert.ok(sw.avgClustering >= 0.2);

    const randAttack = buildTopologyGraph({ model: "barabasi_albert", nNodes: 28, attackMode: "random", removeCount: 5, seed: 7 });
    const hubAttack = buildTopologyGraph({ model: "barabasi_albert", nNodes: 28, attackMode: "targeted", removeCount: 5, seed: 7 });
    assert.ok(hubAttack.giantComponentPct < randAttack.giantComponentPct);
  });

  it("crosses the 2D site percolation spanning threshold sharply past p_c ~ 0.593", () => {
    const sub = runSitePercolation(0.34, 18, 11);
    const sup = runSitePercolation(0.74, 18, 11);
    assert.equal(sub.spanningCluster, false);
    assert.equal(sup.spanningCluster, true);
    assert.ok(sup.giantFraction > sub.giantFraction);
  });

  it("synchronizes Kuramoto oscillators above critical coupling Kc", () => {
    const incoh = simulateKuramotoOrder(0.35, 0.85, 32, 120, 5);
    const sync = simulateKuramotoOrder(3.2, 0.85, 32, 120, 5);
    assert.equal(incoh.isSynced, false);
    assert.equal(sync.isSynced, true);
    assert.ok(sync.orderR > 0.75);
  });

  it("orders 2D Ising spins below Tc and computes stochastic PageRank summing to 1", () => {
    let s = 9;
    const rng = () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const spinsCold = new Int8Array(16 * 16).fill(1);
    let mCold = 1;
    for (let i = 0; i < 35; i++) mCold = stepIsingLattice(spinsCold, 16, 1.5, rng);
    assert.ok(mCold > 0.85);

    const spinsHot = new Int8Array(16 * 16);
    for (let i = 0; i < spinsHot.length; i++) spinsHot[i] = rng() < 0.5 ? 1 : -1;
    let mHot = 0;
    for (let i = 0; i < 35; i++) mHot = stepIsingLattice(spinsHot, 16, 3.8, rng);
    assert.ok(mHot < 0.35);

    const pr = computePageRankPower(0.85, false);
    const sum = pr.scores.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 1e-6);
  });
});
