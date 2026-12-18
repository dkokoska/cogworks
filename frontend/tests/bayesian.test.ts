import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  runMcmcSampler,
  simulateActiveInfMaze,
  simulateBanditArena,
  solveCausalDag,
} from "../src/factories/bayesian/bayesianMath";

describe("bayesianMath kernels", () => {
  it("achieves much higher Effective Sample Size and ridge coverage with HMC than isotropic MH on banana_ridge", () => {
    const mh = runMcmcSampler({ target: "banana_ridge", sampler: "mh", stepSize: 0.32, nSamples: 160, seed: 7 });
    const hmc = runMcmcSampler({ target: "banana_ridge", sampler: "hmc", stepSize: 0.14, leapfrogSteps: 12, nSamples: 160, seed: 7 });
    assert.ok(hmc.essEst > mh.essEst);
    assert.ok(hmc.ridgeCoveragePct >= mh.ridgeCoveragePct);
  });

  it("removes Simpson confounding via do(X) while Berkson collider conditioning invents spurious bias", () => {
    const naive = solveCausalDag("confounder_simpson", false, false);
    const intervened = solveCausalDag("confounder_simpson", true, false);
    assert.ok(naive.biasError > 1.0);
    assert.equal(intervened.biasError, 0);
    assert.equal(intervened.estimatedEffect, intervened.trueAte);

    const colliderTrap = solveCausalDag("collider_berkson_trap", false, true);
    assert.equal(colliderTrap.colliderBiasTriggered, true);
    assert.ok(colliderTrap.biasError > 0.5);
  });

  it("forages the epistemic cue cleanly under Active Inference vs myopic greedy pragmatic baseline", () => {
    const active = simulateActiveInfMaze({ policyMode: "active_inference", epistemicWeight: 1.0, pragmaticWeight: 1.0, cueReliability: 0.92, trials: 40, seed: 11 });
    const blind = simulateActiveInfMaze({ policyMode: "greedy_pragmatic", epistemicWeight: 0.0, pragmaticWeight: 1.0, cueReliability: 0.92, trials: 40, seed: 11 });
    assert.ok(active.cueCheckedPct >= 90);
    assert.equal(blind.cueCheckedPct, 0);
    assert.ok(active.successRatePct > blind.successRatePct);
  });

  it("outperforms stuck epsilon_greedy with lower cumulative regret under Thompson Sampling", () => {
    const thompson = simulateBanditArena({ policy: "thompson", epsilon: 0.0, driftEnabled: false, horizon: 120, seed: 13 });
    const greedy = simulateBanditArena({ policy: "epsilon_greedy", epsilon: 0.0, driftEnabled: false, horizon: 120, seed: 13 });
    assert.ok(thompson.cumulativeRegret < greedy.cumulativeRegret);
    assert.ok(thompson.optimalPickPct > greedy.optimalPickPct);
  });
});
