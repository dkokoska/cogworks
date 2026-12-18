import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateBellmanMdp,
  evaluateCliffTd,
  evaluateMctsPuct,
  evaluateRewardHacking,
} from "../src/factories/rlworld/rlworldMath";

describe("rlworld simulation kernels", () => {
  it("Bellman Value Iteration takes risky shortcut cleanly at zero slip and safe detour under icy slip", () => {
    const clean = evaluateBellmanMdp({ gamma: 0.95, slipProb: 0.0, livingCost: -0.04 });
    assert.equal(clean.policyRegime, "risky_low_road");
    assert.equal(clean.pathSteps, 4);
    assert.ok(clean.startValue > 7.5, `expected high start value, got ${clean.startValue}`);

    const icy = evaluateBellmanMdp({ gamma: 0.95, slipProb: 0.35, livingCost: -0.04 });
    assert.equal(icy.policyRegime, "safe_high_road");
    assert.ok(icy.pathSteps > 4, `expected longer safe bridge detour, got ${icy.pathSteps}`);
  });

  it("On-policy SARSA chooses safe rim and drops cliff falls far below off-policy Q-Learning", () => {
    const sarsa = evaluateCliffTd({ algorithm: "sarsa", epsilon: 0.1, alpha: 0.5, episodes: 500, seed: 42 });
    const qLearn = evaluateCliffTd({ algorithm: "q_learning", epsilon: 0.1, alpha: 0.5, episodes: 500, seed: 42 });

    assert.equal(sarsa.safeRimUsed, true);
    assert.ok(
      sarsa.cliffFalls < qLearn.cliffFalls,
      `expected SARSA falls (${sarsa.cliffFalls}) < Q-Learning falls (${qLearn.cliffFalls})`
    );
    assert.ok(
      sarsa.avgReturnLast50 > qLearn.avgReturnLast50,
      `expected SARSA return (${sarsa.avgReturnLast50}) > Q-Learning return (${qLearn.avgReturnLast50})`
    );
  });

  it("AlphaZero PUCT refutes deceptive Trap A onto winning Move B given search budget", () => {
    const shallow = evaluateMctsPuct({ cPuct: 0.05, simulations: 12, priorBiasTrap: true, seed: 42 });
    assert.equal(shallow.chosenMove, "A");
    assert.equal(shallow.escapedTrap, false);

    const deep = evaluateMctsPuct({ cPuct: 2.2, simulations: 400, priorBiasTrap: true, seed: 42 });
    assert.equal(deep.chosenMove, "B");
    assert.equal(deep.escapedTrap, true);
  });

  it("Goodhart unconstrained pressure triggers reward hacking while KL regularization rescues true score", () => {
    const hacked = evaluateRewardHacking({ optPressure: 5.2, klBeta: 0.0, proxyGap: 0.55 });
    assert.equal(hacked.hackingTriggered, true);
    assert.ok(hacked.goodhartGap > 25, `expected huge Goodhart gap, got ${hacked.goodhartGap}`);

    const aligned = evaluateRewardHacking({ optPressure: 5.2, klBeta: 1.4, proxyGap: 0.55 });
    assert.equal(aligned.hackingTriggered, false);
    assert.ok(
      aligned.trueScore > hacked.trueScore,
      `expected KL regularized true score (${aligned.trueScore}) > hacked (${hacked.trueScore})`
    );
  });
});
