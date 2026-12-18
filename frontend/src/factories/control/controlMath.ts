/**
 * Pure TypeScript mathematics kernels for Control Theory, Cybernetics & Robotics (control).
 * Zero DOM/WebAudio/network side effects; tested in Node tests/control.test.ts.
 */

export interface PidPlantState {
  y: number;
  v: number;
  integral: number;
}

export interface PidStepSample {
  t: number;
  y: number;
  u: number;
  pTerm: number;
  iTerm: number;
  dTerm: number;
}

export function stepPidPlant(
  state: PidPlantState,
  opts: {
    mode: "hover" | "pendulum";
    kp: number;
    ki: number;
    kd: number;
    setpoint: number;
    kick: number;
    antiWindup: boolean;
    dt?: number;
  }
): { next: PidPlantState; u: number; pTerm: number; iTerm: number; dTerm: number } {
  const dt = opts.dt ?? 0.02;
  const target = opts.mode === "pendulum" ? 0 : opts.setpoint;
  const uLimit = opts.mode === "pendulum" ? 8.0 : 5.0;
  const gravityBias = opts.mode === "pendulum" ? 0 : 0.7;

  const err = target - state.y;
  const pTerm = opts.kp * err;
  const dTerm = -opts.kd * state.v;
  const iCand = state.integral + err * dt;
  let iTerm = opts.ki * iCand;
  const uRaw = pTerm + iTerm + dTerm;
  const uSat = Math.max(-uLimit, Math.min(uLimit, uRaw));

  let nextInt = iCand;
  if (
    opts.antiWindup &&
    uRaw !== uSat &&
    ((uRaw > 0 && err > 0) || (uRaw < 0 && err < 0))
  ) {
    nextInt = state.integral;
    iTerm = opts.ki * nextInt;
  }

  const acc =
    opts.mode === "pendulum"
      ? 2.5 * state.y - 0.35 * state.v + uSat + opts.kick
      : uSat - gravityBias - 0.75 * state.v + opts.kick;

  const vNext = state.v + acc * dt;
  const yNext = Math.max(-6, Math.min(6, state.y + vNext * dt));

  return {
    next: { y: yNext, v: vNext, integral: nextInt },
    u: uSat,
    pTerm,
    iTerm,
    dTerm,
  };
}

export function simulatePidTrajectory(params: {
  mode: "hover" | "pendulum";
  kp: number;
  ki: number;
  kd: number;
  setpoint: number;
  antiWindup: boolean;
  disturbance?: number;
  steps?: number;
}): { trace: PidStepSample[]; steadyStateError: number; overshootPct: number; isStable: boolean } {
  const steps = params.steps ?? 250;
  const dt = 0.02;
  const dist = params.disturbance ?? 0;
  const target = params.mode === "pendulum" ? 0 : params.setpoint;
  let state: PidPlantState = {
    y: params.mode === "pendulum" ? (Math.abs(params.setpoint) < 0.05 ? 0.32 : Math.max(-0.6, Math.min(0.6, 0.35 * params.setpoint))) : 0,
    v: 0,
    integral: 0,
  };
  let peak = 0;
  const trace: PidStepSample[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i * dt;
    const kick = t >= 1.6 && t <= 1.8 ? dist : 0;
    const stepped = stepPidPlant(state, {
      mode: params.mode,
      kp: params.kp,
      ki: params.ki,
      kd: params.kd,
      setpoint: params.setpoint,
      kick,
      antiWindup: params.antiWindup,
      dt,
    });
    state = stepped.next;
    peak = params.mode === "hover" ? Math.max(peak, state.y) : Math.max(peak, Math.abs(state.y));
    trace.push({
      t: Number(t.toFixed(2)),
      y: state.y,
      u: stepped.u,
      pTerm: stepped.pTerm,
      iTerm: stepped.iTerm,
      dTerm: stepped.dTerm,
    });
  }
  const err = Math.abs(target - state.y);
  const overshootPct =
    params.mode === "hover" && Math.abs(target) > 1e-6
      ? Math.max(0, ((peak - target) / Math.abs(target)) * 100)
      : peak * 100;
  return {
    trace,
    steadyStateError: err,
    overshootPct,
    isStable: err < 0.25 && peak < 4.5,
  };
}

export interface ComplexPoint {
  re: number;
  im: number;
}

export function solvePolynomialRoots(coeffs: number[]): ComplexPoint[] {
  let clean = [...coeffs];
  while (clean.length > 1 && Math.abs(clean[0]) < 1e-12) clean = clean.slice(1);
  const deg = clean.length - 1;
  if (deg <= 0) return [];
  const norm = clean.map((c) => c / clean[0]);
  if (deg === 1) return [{ re: -norm[1], im: 0 }];
  if (deg === 2) {
    const b = norm[1];
    const c = norm[2];
    const disc = b * b - 4 * c;
    if (disc >= 0) {
      const sd = Math.sqrt(disc);
      return [
        { re: (-b + sd) / 2, im: 0 },
        { re: (-b - sd) / 2, im: 0 },
      ];
    }
    const sd = Math.sqrt(-disc);
    return [
      { re: -b / 2, im: sd / 2 },
      { re: -b / 2, im: -sd / 2 },
    ];
  }

  const radius = 1 + Math.max(...norm.slice(1).map((v) => Math.abs(v)));
  const roots: ComplexPoint[] = Array.from({ length: deg }, (_, k) => {
    const angle = (2 * Math.PI * k) / deg + 0.17;
    return { re: radius * Math.cos(angle), im: radius * Math.sin(angle) };
  });

  for (let iter = 0; iter < 90; iter++) {
    let maxStep = 0;
    for (let i = 0; i < deg; i++) {
      let vr = 1;
      let vi = 0;
      const zr = roots[i].re;
      const zi = roots[i].im;
      for (let c = 1; c < norm.length; c++) {
        const nr = vr * zr - vi * zi + norm[c];
        const ni = vr * zi + vi * zr;
        vr = nr;
        vi = ni;
      }
      let dr = 1;
      let di = 0;
      for (let j = 0; j < deg; j++) {
        if (i === j) continue;
        let xr = zr - roots[j].re;
        let xi = zi - roots[j].im;
        if (Math.hypot(xr, xi) < 1e-12) {
          xr = 1e-12;
          xi = 0;
        }
        const ndr = dr * xr - di * xi;
        const ndi = dr * xi + di * xr;
        dr = ndr;
        di = ndi;
      }
      const dMag2 = dr * dr + di * di || 1e-18;
      const delR = (vr * dr + vi * di) / dMag2;
      const delI = (vi * dr - vr * di) / dMag2;
      roots[i] = { re: zr - delR, im: zi - delI };
      maxStep = Math.max(maxStep, Math.hypot(delR, delI));
    }
    if (maxStep < 1e-9) break;
  }
  return roots.sort((a, b) => a.re - b.re || Math.abs(a.im) - Math.abs(b.im));
}

export function getPlantClosedLoopCoeffs(plantId: string, gainK: number, delayS: number): number[] {
  if (plantId === "second_order_clean") return [1, 4, 3 + gainK];
  if (plantId === "lead_compensator") return [1, 9, 8 + gainK, 2.5 * gainK];
  if (plantId === "non_minimum_phase") return [1, 4 - gainK, 3 + 2 * gainK];
  if (plantId === "time_delay_instability") {
    if (delayS <= 1e-4) return [1, 1.5, 2 * gainK];
    const a = 2 / delayS;
    return [1, 1.5 + a, 1.5 * a - 2 * gainK, 2 * gainK * a];
  }
  return [1, 6, 8, gainK]; // three_pole_breakaway
}

export function computeRootLocusCurve(plantId: string, delayS: number, gains?: number[]): ComplexPoint[][] {
  const kList = gains ?? [0.05, 0.5, 1.2, 2.5, 4, 6, 9, 13, 18, 25, 34, 45, 55, 68, 80];
  return kList.map((k) => solvePolynomialRoots(getPlantClosedLoopCoeffs(plantId, k, delayS)));
}

export interface KalmanPoint {
  t: number;
  truth: number;
  gps: number | null;
  imu: number;
  est: number;
  sigma: number;
}

export function runKalmanSimulation(params: {
  qNoise: number;
  rNoise: number;
  gpsDropout: boolean;
  steps?: number;
  seed?: number;
}): { series: KalmanPoint[]; gpsRmse: number; imuRmse: number; kalmanRmse: number; maxSigma: number } {
  const nSteps = params.steps ?? 40;
  const qVal = Math.max(0.005, params.qNoise);
  const rVal = Math.max(0.05, params.rNoise);
  const dt = 0.25;

  // Deterministic Box–Muller PRNG matching stationary statistics cleanly
  let stateSeed = (params.seed ?? 7) >>> 0 || 1;
  const nextRand = () => {
    stateSeed = (1664525 * stateSeed + 1013904223) >>> 0;
    return (stateSeed + 0.5) / 4294967296;
  };
  const nextGauss = (std: number) => {
    const u1 = Math.max(1e-7, nextRand());
    const u2 = nextRand();
    return std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  let x0 = 0;
  let x1 = 1.0;
  let p00 = 1.0;
  let p01 = 0.0;
  let p10 = 0.0;
  let p11 = 0.5;
  const q00 = qVal * dt * dt;
  const q11 = qVal * 0.45;
  let imuPos = 0;

  let sqGps = 0;
  let cntGps = 0;
  let sqImu = 0;
  let sqKf = 0;
  let maxSigma = 0;
  const series: KalmanPoint[] = [];

  for (let k = 0; k < nSteps; k++) {
    const t = k * dt;
    const truth = 1.4 * t + 1.8 * Math.sin(0.55 * t);
    const truthVel = 1.4 + 1.8 * 0.55 * Math.cos(0.55 * t);

    const pred0 = x0 + dt * x1;
    const pred1 = x1;
    const pp00 = p00 + dt * (p10 + p01) + dt * dt * p11 + q00;
    const pp01 = p01 + dt * p11;
    const pp10 = p10 + dt * p11;
    const pp11 = p11 + q11;

    const imuVel = truthVel + 0.22 + nextGauss(0.14);
    imuPos += imuVel * dt;

    const tunnel = params.gpsDropout && k >= 14 && k <= 27;
    let gps: number | null = null;
    if (!tunnel) {
      gps = truth + nextGauss(Math.sqrt(rVal));
      const sCov = pp00 + rVal;
      const k0 = pp00 / sCov;
      const k1 = pp10 / sCov;
      const innov = gps - pred0;
      x0 = pred0 + k0 * innov;
      x1 = pred1 + k1 * innov;
      p00 = (1 - k0) * pp00;
      p01 = (1 - k0) * pp01;
      p10 = pp10 - k1 * pp00;
      p11 = Math.max(1e-4, pp11 - k1 * pp01);
      sqGps += (gps - truth) ** 2;
      cntGps++;
    } else {
      x0 = pred0;
      x1 = pred1;
      p00 = pp00;
      p01 = pp01;
      p10 = pp10;
      p11 = pp11;
    }

    const sigma = Math.sqrt(Math.max(1e-5, p00));
    maxSigma = Math.max(maxSigma, sigma);
    sqImu += (imuPos - truth) ** 2;
    sqKf += (x0 - truth) ** 2;
    series.push({ t, truth, gps, imu: imuPos, est: x0, sigma });
  }

  return {
    series,
    gpsRmse: Math.sqrt(sqGps / Math.max(1, cntGps)),
    imuRmse: Math.sqrt(sqImu / nSteps),
    kalmanRmse: Math.sqrt(sqKf / nSteps),
    maxSigma,
  };
}

export interface TwoLinkPose {
  reachable: boolean;
  theta1Rad: number;
  theta2Rad: number;
  elbowX: number;
  elbowY: number;
  tipX: number;
  tipY: number;
  manipulability: number;
  nearSingularity: boolean;
}

export function solveTwoLinkIK(
  targetX: number,
  targetY: number,
  l1 = 1.0,
  l2 = 0.85,
  elbowUp = true
): TwoLinkPose {
  const r = Math.hypot(targetX, targetY);
  const rMin = Math.abs(l1 - l2) + 1e-4;
  const rMax = l1 + l2 - 1e-4;
  const reachable = r >= Math.abs(l1 - l2) && r <= l1 + l2;

  let cx = targetX;
  let cy = targetY;
  if (!reachable && r > 1e-6) {
    const scale = Math.max(rMin, Math.min(rMax, r)) / r;
    cx *= scale;
    cy *= scale;
  } else if (r <= 1e-6) {
    cx = rMin;
    cy = 0;
  }

  const cosT2 = Math.max(-1, Math.min(1, (cx * cx + cy * cy - l1 * l1 - l2 * l2) / (2 * l1 * l2)));
  let theta2Rad = Math.acos(cosT2);
  if (elbowUp) theta2Rad = -theta2Rad;

  const theta1Rad = Math.atan2(cy, cx) - Math.atan2(l2 * Math.sin(theta2Rad), l1 + l2 * Math.cos(theta2Rad));
  const elbowX = l1 * Math.cos(theta1Rad);
  const elbowY = l1 * Math.sin(theta1Rad);
  const tipX = elbowX + l2 * Math.cos(theta1Rad + theta2Rad);
  const tipY = elbowY + l2 * Math.sin(theta1Rad + theta2Rad);
  const manipulability = Math.abs(l1 * l2 * Math.sin(theta2Rad));

  return {
    reachable,
    theta1Rad,
    theta2Rad,
    elbowX,
    elbowY,
    tipX,
    tipY,
    manipulability,
    nearSingularity: manipulability < 0.24,
  };
}

export function solveDoubleIntegratorLqr(qWeight: number, rWeight: number): {
  k1: number;
  k2: number;
  naturalFreq: number;
  dampingRatio: number;
  stepResponse: { t: number; x: number; u: number }[];
} {
  const q = Math.max(0.2, qWeight);
  const r = Math.max(0.1, rWeight);
  const k1 = Math.sqrt(q / r);
  const k2 = Math.sqrt(2 * k1 + (0.15 * q) / r);
  const naturalFreq = Math.sqrt(k1);
  const dampingRatio = k2 / (2 * naturalFreq);

  let x = 0;
  let v = 0;
  const dt = 0.025;
  const stepResponse: { t: number; x: number; u: number }[] = [];
  for (let i = 0; i < 120; i++) {
    const u = k1 * (1 - x) - k2 * v;
    v += u * dt;
    x += v * dt;
    stepResponse.push({ t: Number((i * dt).toFixed(2)), x, u });
  }
  return { k1, k2, naturalFreq, dampingRatio, stepResponse };
}
