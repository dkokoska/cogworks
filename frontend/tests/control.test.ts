import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getPlantClosedLoopCoeffs,
  runKalmanSimulation,
  simulatePidTrajectory,
  solveDoubleIntegratorLqr,
  solvePolynomialRoots,
  solveTwoLinkIK,
} from "../src/factories/control/controlMath";

describe("controlMath kernels", () => {
  it("distinguishes P-only steady droop from integral-trimmed PID and inverted pendulum instability", () => {
    const droop = simulatePidTrajectory({
      mode: "hover",
      kp: 3.2,
      ki: 0.0,
      kd: 1.8,
      setpoint: 1.0,
      antiWindup: true,
    });
    assert.equal(droop.isStable, true);
    assert.ok(droop.steadyStateError > 0.08, `Expected gravity droop > 0.08, got ${droop.steadyStateError}`);

    const tuned = simulatePidTrajectory({
      mode: "hover",
      kp: 6.0,
      ki: 2.6,
      kd: 3.2,
      setpoint: 1.0,
      antiWindup: true,
    });
    assert.equal(tuned.isStable, true);
    assert.ok(tuned.steadyStateError < 0.04, `Expected tuned error < 0.04, got ${tuned.steadyStateError}`);

    const fallen = simulatePidTrajectory({
      mode: "pendulum",
      kp: 1.5,
      ki: 0.0,
      kd: 0.5,
      setpoint: 0.0,
      antiWindup: true,
    });
    assert.equal(fallen.isStable, false);
  });

  it("solves s-plane root locus crossings accurately past critical K = 48", () => {
    const stablePoles = solvePolynomialRoots(getPlantClosedLoopCoeffs("three_pole_breakaway", 10, 0));
    assert.equal(stablePoles.length, 3);
    assert.ok(stablePoles.every((p) => p.re < 0));

    const unstablePoles = solvePolynomialRoots(getPlantClosedLoopCoeffs("three_pole_breakaway", 60, 0));
    assert.equal(unstablePoles.length, 3);
    assert.ok(unstablePoles.some((p) => p.re > 0), "Expected RHP crossing for K=60");
  });

  it("fuses GPS and drifting IMU strictly better than raw GPS and expands 2-sigma during dropout", () => {
    const clean = runKalmanSimulation({ qNoise: 0.14, rNoise: 1.4, gpsDropout: false, steps: 40, seed: 7 });
    assert.ok(clean.kalmanRmse < clean.gpsRmse, `Kalman ${clean.kalmanRmse} should beat GPS ${clean.gpsRmse}`);
    assert.ok(clean.kalmanRmse < clean.imuRmse, `Kalman ${clean.kalmanRmse} should beat IMU ${clean.imuRmse}`);

    const dropout = runKalmanSimulation({ qNoise: 0.18, rNoise: 1.2, gpsDropout: true, steps: 40, seed: 7 });
    assert.ok(dropout.maxSigma > clean.maxSigma, "Expected 2-sigma uncertainty expansion during tunnel dropout");
  });

  it("solves 2-link planar IK round-trip, detects singularities, and computes optimal CARE LQR", () => {
    const pose = solveTwoLinkIK(1.15, 0.85, 1.0, 0.85, true);
    assert.equal(pose.reachable, true);
    assert.equal(pose.nearSingularity, false);
    assert.ok(Math.abs(pose.tipX - 1.15) < 1e-4 && Math.abs(pose.tipY - 0.85) < 1e-4);

    const sing = solveTwoLinkIK(1.84, 0.02, 1.0, 0.85, true);
    assert.equal(sing.nearSingularity, true);

    const oob = solveTwoLinkIK(3.0, 3.0, 1.0, 0.85, true);
    assert.equal(oob.reachable, false);

    const lqr = solveDoubleIntegratorLqr(12.0, 1.0);
    assert.ok(lqr.dampingRatio >= 0.7 && lqr.dampingRatio <= 0.85);
    const finalX = lqr.stepResponse[lqr.stepResponse.length - 1].x;
    assert.ok(Math.abs(finalX - 1.0) < 0.05, `Expected LQR step convergence, got ${finalX}`);
  });
});
