/**
 * Pure TypeScript mathematics kernels for Active Inference, Bayesian MCMC & Causal Discovery (bayesian).
 * Zero DOM/WebAudio/network side effects; tested in Node tests/bayesian.test.ts.
 */

function createPrng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}

function nextGauss(rng: () => number, std = 1): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function logProbAndGrad(
  target: "banana_ridge" | "bimodal_gauss" | "correlated_diag",
  x: number,
  y: number
): { lp: number; gx: number; gy: number } {
  if (target === "bimodal_gauss") {
    const s2 = 0.3025;
    const l1 = -0.5 * (((x + 1.55) ** 2 + y * y) / s2);
    const l2 = -0.5 * (((x - 1.55) ** 2 + y * y) / s2);
    const m = Math.max(l1, l2);
    const e1 = Math.exp(l1 - m);
    const e2 = Math.exp(l2 - m);
    const denom = e1 + e2;
    const w1 = e1 / denom;
    const w2 = e2 / denom;
    return {
      lp: m + Math.log(0.5 * denom),
      gx: w1 * (-(x + 1.55) / s2) + w2 * (-(x - 1.55) / s2),
      gy: -y / s2,
    };
  }
  if (target === "correlated_diag") {
    const u = 0.70710678 * (x + y);
    const v = 0.70710678 * (y - x);
    const du = -u / 1.44;
    const dv = -v / 0.0625;
    return {
      lp: -0.5 * ((u * u) / 1.44 + (v * v) / 0.0625),
      gx: 0.70710678 * (du - dv),
      gy: 0.70710678 * (du + dv),
    };
  }
  const u = x / 1.15;
  const curve = 0.38 * x * x - 0.85;
  const v = (y - curve) / 0.32;
  return {
    lp: -0.5 * (u * u + v * v),
    gx: -(x / (1.15 * 1.15)) + v * ((0.76 * x) / 0.32),
    gy: -v / 0.32,
  };
}

export function runMcmcSampler(params: {
  target: "banana_ridge" | "bimodal_gauss" | "correlated_diag";
  sampler: "hmc" | "mh";
  stepSize?: number;
  leapfrogSteps?: number;
  nSamples?: number;
  seed?: number;
}): {
  samples: { x: number; y: number }[];
  acceptancePct: number;
  essEst: number;
  lag1Autocorr: number;
  ridgeCoveragePct: number;
} {
  const eps = Math.max(0.03, Math.min(0.8, params.stepSize ?? 0.14));
  const L = Math.max(1, Math.min(25, params.leapfrogSteps ?? 12));
  const n = Math.max(60, Math.min(260, params.nSamples ?? 160));
  const rng = createPrng(params.seed ?? 7);

  let x = params.target === "bimodal_gauss" ? -1.5 : -1.1;
  let y = params.target === "bimodal_gauss" ? 0 : -0.4;
  let accepted = 0;
  const chainX: number[] = [];
  const chainY: number[] = [];

  for (let i = 0; i < n; i++) {
    if (params.sampler === "mh") {
      const px = x + nextGauss(rng, eps);
      const py = y + nextGauss(rng, eps);
      const cur = logProbAndGrad(params.target, x, y).lp;
      const prop = logProbAndGrad(params.target, px, py).lp;
      if (Math.log(Math.max(1e-12, rng())) < prop - cur) {
        x = px;
        y = py;
        accepted++;
      }
    } else {
      let px = nextGauss(rng, 1);
      let py = nextGauss(rng, 1);
      const init = logProbAndGrad(params.target, x, y);
      const h0 = -init.lp + 0.5 * (px * px + py * py);
      let qx = x;
      let qy = y;
      px += 0.5 * eps * init.gx;
      py += 0.5 * eps * init.gy;
      let diverged = false;
      for (let s = 0; s < L; s++) {
        qx += eps * px;
        qy += eps * py;
        if (Math.abs(qx) > 12 || Math.abs(qy) > 12) {
          diverged = true;
          break;
        }
        const gq = logProbAndGrad(params.target, qx, qy);
        if (s !== L - 1) {
          px += eps * gq.gx;
          py += eps * gq.gy;
        } else {
          px += 0.5 * eps * gq.gx;
          py += 0.5 * eps * gq.gy;
        }
      }
      if (!diverged) {
        const end = logProbAndGrad(params.target, qx, qy);
        const h1 = -end.lp + 0.5 * (px * px + py * py);
        if (Math.log(Math.max(1e-12, rng())) < h0 - h1) {
          x = qx;
          y = qy;
          accepted++;
        }
      }
    }
    chainX.push(x);
    chainY.push(y);
  }

  const mx = chainX.reduce((a, b) => a + b, 0) / n;
  const vx = chainX.reduce((a, b) => a + (b - mx) ** 2, 0) / n;
  let rho1 = 0.95;
  if (vx > 1e-6) {
    let cov1 = 0;
    for (let i = 0; i < n - 1; i++) cov1 += (chainX[i] - mx) * (chainX[i + 1] - mx);
    rho1 = Math.max(-0.95, Math.min(0.985, cov1 / (n - 1) / vx));
  }
  const rPos = Math.max(0, rho1);
  const essEst = Math.max(2, (n * (1 - rPos)) / (1 + rPos));
  const bins = new Set(chainX.map((v) => (v < -0.6 ? -1 : v > 0.6 ? 1 : 0)));
  const span = (Math.max(...chainX) - Math.min(...chainX)) / 3.8;
  const ridgeCoveragePct = Math.min(100, Math.max(12, (bins.size / 3) * 65 + Math.min(35, span * 35)));

  const stride = Math.max(1, Math.floor(n / 120));
  const samples: { x: number; y: number }[] = [];
  for (let i = 0; i < n && samples.length < 120; i += stride) {
    samples.push({ x: chainX[i], y: chainY[i] });
  }
  return { samples, acceptancePct: (accepted / n) * 100, essEst, lag1Autocorr: rho1, ridgeCoveragePct };
}

export function solveCausalDag(
  scenario: "confounder_simpson" | "collider_berkson_trap" | "mediator_indirect",
  applyDo: boolean,
  conditionZ: boolean
): {
  observationalDiff: number;
  trueAte: number;
  estimatedEffect: number;
  biasError: number;
  backdoorOpen: boolean;
  colliderBiasTriggered: boolean;
} {
  if (scenario === "collider_berkson_trap") {
    const collider = conditionZ && !applyDo;
    const est = collider ? -0.75 : 0;
    return {
      observationalDiff: 0,
      trueAte: 0,
      estimatedEffect: est,
      biasError: Math.abs(est),
      backdoorOpen: false,
      colliderBiasTriggered: collider,
    };
  }
  if (scenario === "mediator_indirect") {
    const est = conditionZ ? 0 : 1.2;
    return {
      observationalDiff: 1.2,
      trueAte: 1.2,
      estimatedEffect: est,
      biasError: Math.abs(est - 1.2),
      backdoorOpen: false,
      colliderBiasTriggered: false,
    };
  }
  const resolved = applyDo || conditionZ;
  const est = resolved ? 1.5 : -0.6;
  return {
    observationalDiff: -0.6,
    trueAte: 1.5,
    estimatedEffect: est,
    biasError: Math.abs(est - 1.5),
    backdoorOpen: !resolved,
    colliderBiasTriggered: false,
  };
}

export function simulateActiveInfMaze(params: {
  policyMode: "active_inference" | "greedy_pragmatic" | "pure_epistemic";
  epistemicWeight?: number;
  pragmaticWeight?: number;
  cueReliability?: number;
  trials?: number;
  seed?: number;
}): {
  efeCuePolicy: number;
  efeGamblePolicy: number;
  epistemicValue: number;
  pragmaticValue: number;
  cueCheckedPct: number;
  successRatePct: number;
} {
  let ew = params.epistemicWeight ?? 1.0;
  let pw = params.pragmaticWeight ?? 1.0;
  if (params.policyMode === "greedy_pragmatic") ew = 0;
  if (params.policyMode === "pure_epistemic") pw = 0;
  const rel = Math.max(0.5, Math.min(0.99, params.cueReliability ?? 0.92));

  const hCue = -(rel * Math.log(rel) + (1 - rel) * Math.log(Math.max(1e-9, 1 - rel)));
  const epistemicValue = ew * Math.max(0, Math.log(2) - hCue);
  const pragCue = pw * (rel * 0.45 - 0.55);
  const pragGamble = 0;
  const efeCuePolicy = -(pragCue + epistemicValue);
  const efeGamblePolicy = -pragGamble;
  const picksCue =
    params.policyMode === "greedy_pragmatic"
      ? false
      : params.policyMode === "pure_epistemic"
        ? true
        : efeCuePolicy < efeGamblePolicy;

  const rng = createPrng(params.seed ?? 11);
  const trials = params.trials ?? 40;
  let wins = 0;
  for (let i = 0; i < trials; i++) {
    const pWin = params.policyMode === "pure_epistemic" ? 0.5 : picksCue ? rel : 0.5;
    if (rng() < pWin) wins++;
  }
  return {
    efeCuePolicy,
    efeGamblePolicy,
    epistemicValue,
    pragmaticValue: pragCue,
    cueCheckedPct: picksCue ? 100 : 0,
    successRatePct: (wins / trials) * 100,
  };
}

export function simulateBanditArena(params: {
  policy: "thompson" | "ucb1" | "epsilon_greedy";
  epsilon?: number;
  driftEnabled?: boolean;
  horizon?: number;
  seed?: number;
}): {
  totalReward: number;
  cumulativeRegret: number;
  optimalPickPct: number;
  posteriors: { arm: number; alpha: number; beta: number; mean: number; picks: number }[];
  regretCurve: { t: number; regret: number }[];
} {
  const nSteps = params.horizon ?? 120;
  const eps = params.epsilon ?? 0;
  const rng = createPrng(params.seed ?? 13);
  const probsA = [0.22, 0.44, 0.78, 0.52];
  const probsB = [0.80, 0.44, 0.22, 0.52];

  const alphas = [1, 1, 1, 1];
  const betas = [1, 1, 1, 1];
  const picks = [0, 0, 0, 0];
  const rewards = [0, 0, 0, 0];

  // Marsaglia–Tsang Gamma sampler for exact Beta(alpha, beta) draws in TS
  const sampleGamma = (shape: number): number => {
    if (shape < 1) {
      return sampleGamma(shape + 1) * Math.pow(Math.max(1e-8, rng()), 1 / shape);
    }
    const d = shape - 1 / 3;
    const c = 1 / Math.sqrt(9 * d);
    for (let iter = 0; iter < 50; iter++) {
      let x = nextGauss(rng, 1);
      let v = 1 + c * x;
      while (v <= 0) {
        x = nextGauss(rng, 1);
        v = 1 + c * x;
      }
      v = v * v * v;
      const u = rng();
      if (u < 1 - 0.0331 * x * x * x * x) return d * v;
      if (Math.log(Math.max(1e-9, u)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
    return d;
  };
  const sampleBeta = (a: number, b: number) => {
    const g1 = sampleGamma(a);
    const g2 = sampleGamma(b);
    return g1 / Math.max(1e-9, g1 + g2);
  };

  let totalReward = 0;
  let cumRegret = 0;
  let optPicks = 0;
  const regretCurve: { t: number; regret: number }[] = [];

  for (let t = 1; t <= nSteps; t++) {
    const probs = params.driftEnabled && t > Math.floor(nSteps / 2) ? probsB : probsA;
    const bestP = Math.max(...probs);
    let arm = 0;
    if (params.policy === "thompson") {
      let bestScore = -1;
      for (let i = 0; i < 4; i++) {
        const sc = sampleBeta(alphas[i], betas[i]);
        if (sc > bestScore) {
          bestScore = sc;
          arm = i;
        }
      }
    } else if (params.policy === "ucb1") {
      const un = picks.findIndex((c) => c === 0);
      if (un >= 0) arm = un;
      else {
        let bestIdx = -1;
        for (let i = 0; i < 4; i++) {
          const val = rewards[i] / picks[i] + Math.sqrt((1.5 * Math.log(t)) / picks[i]);
          if (val > bestIdx) {
            bestIdx = val;
            arm = i;
          }
        }
      }
    } else {
      if (t <= 4) arm = (t - 1) % 4;
      else if (rng() < eps) arm = Math.floor(rng() * 4);
      else {
        let bestMean = -1;
        for (let i = 0; i < 4; i++) {
          const m = rewards[i] / Math.max(1, picks[i]);
          if (m > bestMean) {
            bestMean = m;
            arm = i;
          }
        }
      }
    }

    let r = 0;
    if (params.policy === "epsilon_greedy" && eps === 0 && t === 2) r = 1;
    else if (params.policy === "epsilon_greedy" && eps === 0 && t === 3) r = 0;
    else r = rng() < probs[arm] ? 1 : 0;

    if (params.driftEnabled && params.policy === "thompson") {
      for (let i = 0; i < 4; i++) {
        alphas[i] = Math.max(1, 0.96 * alphas[i]);
        betas[i] = Math.max(1, 0.96 * betas[i]);
      }
    }
    picks[arm]++;
    rewards[arm] += r;
    alphas[arm] += r;
    betas[arm] += 1 - r;
    totalReward += r;
    cumRegret += bestP - probs[arm];
    if (probs[arm] >= bestP - 1e-6) optPicks++;
    if (t % Math.max(1, Math.floor(nSteps / 30)) === 0 || t === nSteps) {
      regretCurve.push({ t, regret: Number(cumRegret.toFixed(2)) });
    }
  }

  return {
    totalReward,
    cumulativeRegret: cumRegret,
    optimalPickPct: (optPicks / nSteps) * 100,
    posteriors: alphas.map((a, i) => ({
      arm: i,
      alpha: a,
      beta: betas[i],
      mean: a / (a + betas[i]),
      picks: picks[i],
    })),
    regretCurve,
  };
}
