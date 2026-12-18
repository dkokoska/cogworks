/**
 * Pure TypeScript quantum circuit, Grover search, stabilizer QEC & BB84 kernels (qcomp).
 * Zero DOM/WebAudio/network side effects; tested in Node tests/qcomp.test.ts.
 */

export type QcompCircuitMode = "bell_phi_plus" | "bell_psi_minus" | "product_separable" | "ghz_3qubit";
export type QcompQecCode = "bit_flip_3" | "phase_flip_3" | "shor_9";
export type QcompPauliError = "none" | "X" | "Z" | "Y";

function createPrng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}

export function evaluateCircuitEntanglement(params: {
  mode?: QcompCircuitMode;
  ryThetaDeg?: number;
  applyCnot?: boolean;
  applyZFlip?: boolean;
  applyH2?: boolean;
}): {
  mode: QcompCircuitMode;
  nQubits: number;
  ryThetaDeg: number;
  applyCnot: boolean;
  applyZFlip: boolean;
  applyH2: boolean;
  entanglementEbits: number;
  concurrence: number;
  chshScore: number;
  violatesBell: boolean;
  basisStates: { label: string; amp: number; prob: number }[];
} {
  const mode = params.mode ?? "bell_phi_plus";
  const thetaDeg = Math.max(0, Math.min(180, params.ryThetaDeg ?? 90));
  const c = Math.cos(((thetaDeg * Math.PI) / 180) / 2);
  const s = Math.sin(((thetaDeg * Math.PI) / 180) / 2);
  const useCnot = params.applyCnot ?? true;
  const useZ = Boolean(params.applyZFlip);
  const useH2 = Boolean(params.applyH2);

  if (mode === "ghz_3qubit") {
    let amps = useCnot ? [c, 0, 0, 0, 0, 0, 0, s] : [c, 0, 0, 0, s, 0, 0, 0];
    if (useZ) {
      for (let i = 4; i < 8; i++) amps[i] = -amps[i];
    }
    if (useH2) {
      const inv = 1 / Math.SQRT2;
      const out = Array<number>(8).fill(0);
      for (let idx = 0; idx < 8; idx++) {
        const b2 = idx & 1;
        const other = idx & 6;
        if (b2 === 0) {
          out[other] += amps[idx] * inv;
          out[other | 1] += amps[idx] * inv;
        } else {
          out[other] += amps[idx] * inv;
          out[other | 1] -= amps[idx] * inv;
        }
      }
      amps = out;
    }
    const p0 = amps.slice(0, 4).reduce((acc, a) => acc + a * a, 0);
    const p1 = amps.slice(4, 8).reduce((acc, a) => acc + a * a, 0);
    const concurrence = useCnot ? 2 * Math.abs(c * s) : 0;
    let ebits = 0;
    for (const p of useCnot ? [p0, p1] : [1, 0]) {
      if (p > 1e-9 && p < 1 - 1e-9) ebits -= p * Math.log2(p);
    }
    const chshScore = 2 * Math.sqrt(1 + concurrence * concurrence);
    return {
      mode,
      nQubits: 3,
      ryThetaDeg: thetaDeg,
      applyCnot: useCnot,
      applyZFlip: useZ,
      applyH2: useH2,
      entanglementEbits: ebits,
      concurrence,
      chshScore,
      violatesBell: chshScore > 2.02,
      basisStates: amps.map((amp, i) => ({
        label: `|${i.toString(2).padStart(3, "0")}⟩`,
        amp: Number(amp.toFixed(4)),
        prob: Number((amp * amp).toFixed(4)),
      })),
    };
  }

  let amps = mode === "bell_psi_minus" ? [0, c, 0, s] : [c, 0, s, 0];
  if (useCnot) amps = [amps[0], amps[1], amps[3], amps[2]];
  if (useZ) amps = [amps[0], amps[1], -amps[2], -amps[3]];
  if (useH2) {
    const inv = 1 / Math.SQRT2;
    amps = [
      (amps[0] + amps[1]) * inv,
      (amps[0] - amps[1]) * inv,
      (amps[2] + amps[3]) * inv,
      (amps[2] - amps[3]) * inv,
    ];
  }

  const concurrence = Math.min(1, 2 * Math.abs(amps[0] * amps[3] - amps[1] * amps[2]));
  const disc = Math.sqrt(Math.max(0, 1 - concurrence * concurrence));
  const l1 = 0.5 * (1 + disc);
  const l2 = 0.5 * (1 - disc);
  let ebits = 0;
  for (const l of [l1, l2]) {
    if (l > 1e-9) ebits -= l * Math.log2(l);
  }
  const chshScore = 2 * Math.sqrt(1 + concurrence * concurrence);
  const labels = ["|00⟩", "|01⟩", "|10⟩", "|11⟩"];
  return {
    mode,
    nQubits: 2,
    ryThetaDeg: thetaDeg,
    applyCnot: useCnot,
    applyZFlip: useZ,
    applyH2: useH2,
    entanglementEbits: ebits,
    concurrence,
    chshScore,
    violatesBell: chshScore > 2.02,
    basisStates: amps.map((amp, i) => ({
      label: labels[i],
      amp: Number(amp.toFixed(4)),
      prob: Number((amp * amp).toFixed(4)),
    })),
  };
}

export function evaluateGroverSearch(params: {
  targetIndex?: number;
  iterations?: number;
  nQubits?: number;
}): {
  nQubits: number;
  nStates: number;
  targetIndex: number;
  iterations: number;
  optimalK: number;
  targetProbPct: number;
  rotationDeg: number;
  isOverrotated: boolean;
  classicalAvgQueries: number;
  amplitudes: { index: number; state: string; amp: number; prob_pct: number; is_target: boolean }[];
  probCurve: { k: number; prob_pct: number }[];
} {
  const nq = Math.max(3, Math.min(5, Math.round(params.nQubits ?? 4)));
  const nStates = 1 << nq;
  const tIdx = (((params.targetIndex ?? 11) % nStates) + nStates) % nStates;
  const kSteps = Math.max(0, Math.min(10, Math.round(params.iterations ?? 3)));
  const thetaG = Math.asin(1 / Math.sqrt(nStates));
  const optimalK = Math.max(1, Math.round(Math.PI / (4 * thetaG) - 0.5));

  const run = (lim: number): number[] => {
    let amps = Array<number>(nStates).fill(1 / Math.sqrt(nStates));
    for (let step = 0; step < lim; step++) {
      amps[tIdx] = -amps[tIdx];
      const mean = amps.reduce((a, b) => a + b, 0) / nStates;
      amps = amps.map((a) => 2 * mean - a);
    }
    return amps;
  };

  const finalAmps = run(kSteps);
  const probCurve: { k: number; prob_pct: number }[] = [];
  for (let k = 0; k <= 8; k++) {
    const ak = run(k);
    probCurve.push({ k, prob_pct: Number(((ak[tIdx] ** 2) * 100).toFixed(2)) });
  }

  return {
    nQubits: nq,
    nStates,
    targetIndex: tIdx,
    iterations: kSteps,
    optimalK,
    targetProbPct: (finalAmps[tIdx] ** 2) * 100,
    rotationDeg: (((2 * kSteps + 1) * thetaG * 180) / Math.PI),
    isOverrotated: kSteps > optimalK,
    classicalAvgQueries: Math.floor(nStates / 2),
    amplitudes: finalAmps.slice(0, Math.min(16, nStates)).map((amp, i) => ({
      index: i,
      state: `|${i.toString(2).padStart(nq, "0")}⟩`,
      amp: Number(amp.toFixed(4)),
      prob_pct: Number(((amp * amp) * 100).toFixed(2)),
      is_target: i === tIdx,
    })),
    probCurve,
  };
}

export function evaluateQecSyndrome(params: {
  codeType?: QcompQecCode;
  errorQubit?: number;
  errorType?: QcompPauliError;
  physicalP?: number;
}): {
  codeType: QcompQecCode;
  errorQubit: number;
  errorType: QcompPauliError;
  physicalP: number;
  logicalP: number;
  belowThreshold: boolean;
  s0: number;
  s1: number;
  syndromeLabel: string;
  detected: boolean;
  recovered: boolean;
  logicalCorrupted: boolean;
  thresholdCurve: { p: number; physical: number; logical: number }[];
} {
  const code = params.codeType ?? "bit_flip_3";
  const q = Math.round(params.errorQubit ?? 1);
  const err = params.errorType ?? "X";
  const p = Math.max(0.001, Math.min(0.35, params.physicalP ?? 0.04));

  let s0 = 0;
  let s1 = 0;
  let detected = false;
  let recovered = true;
  let corrupted = false;
  let syndromeLabel = "(0, 0) · No Fault";

  if (q >= 0 && q <= 2 && err !== "none") {
    if (code === "bit_flip_3") {
      const hasX = err === "X" || err === "Y";
      const hasZ = err === "Z" || err === "Y";
      s0 = hasX && (q === 0 || q === 1) ? 1 : 0;
      s1 = hasX && (q === 1 || q === 2) ? 1 : 0;
      detected = hasX;
      recovered = hasX && !hasZ;
      corrupted = hasZ;
      syndromeLabel = `(${s0}, ${s1}) · ${recovered ? `Caught X on q${q}` : "PHASE Z BLINDSPOT!"}`;
    } else if (code === "phase_flip_3") {
      const hasZ = err === "Z" || err === "Y";
      const hasX = err === "X" || err === "Y";
      s0 = hasZ && (q === 0 || q === 1) ? 1 : 0;
      s1 = hasZ && (q === 1 || q === 2) ? 1 : 0;
      detected = hasZ;
      recovered = hasZ && !hasX;
      corrupted = hasX;
      syndromeLabel = `(${s0}, ${s1}) · ${recovered ? `Caught Z on q${q}` : "BIT-FLIP X BLINDSPOT!"}`;
    } else {
      s0 = q === 0 || q === 1 ? 1 : 0;
      s1 = q === 1 || q === 2 ? 1 : 0;
      detected = true;
      recovered = true;
      corrupted = false;
      syndromeLabel = `(${s0}, ${s1}) + Phase Block · Shor-9 Fixes ${err} on q${q}`;
    }
  }

  const calcLogical = (tp: number): number => {
    if (code === "shor_9") {
      const pb = (1 - tp) ** 3 + 3 * tp * (1 - tp) ** 2;
      return 1 - pb ** 3;
    }
    return 3 * tp ** 2 - 2 * tp ** 3;
  };

  const logicalP = calcLogical(p);
  const thresholdCurve: { p: number; physical: number; logical: number }[] = [];
  for (let i = 1; i <= 12; i++) {
    const tp = Number((i * 0.02).toFixed(3));
    thresholdCurve.push({ p: tp, physical: tp, logical: Number(calcLogical(tp).toFixed(5)) });
  }

  return {
    codeType: code,
    errorQubit: q,
    errorType: err,
    physicalP: p,
    logicalP,
    belowThreshold: logicalP < p,
    s0,
    s1,
    syndromeLabel,
    detected,
    recovered,
    logicalCorrupted: corrupted,
    thresholdCurve,
  };
}

export function evaluateBb84Qkd(params: {
  eveRate?: number;
  channelNoise?: number;
  nPhotons?: number;
  seed?: number;
}): {
  nPhotons: number;
  eveRate: number;
  channelNoise: number;
  siftedBits: number;
  errorBits: number;
  qberPct: number;
  eveDetected: boolean;
  keySecure: boolean;
  samplePhotons: {
    idx: number;
    alice_bit: number;
    alice_basis: string;
    eve_intercepted: boolean;
    bob_basis: string;
    sifted: boolean;
    match: boolean;
  }[];
} {
  const eve = Math.max(0, Math.min(1, params.eveRate ?? 0));
  const noise = Math.max(0, Math.min(0.35, params.channelNoise ?? 0.01));
  const n = Math.max(24, Math.min(96, Math.round(params.nPhotons ?? 48)));
  const rng = createPrng(params.seed ?? 23);

  let siftedCount = 0;
  let errorCount = 0;
  const samplePhotons: {
    idx: number;
    alice_bit: number;
    alice_basis: string;
    eve_intercepted: boolean;
    bob_basis: string;
    sifted: boolean;
    match: boolean;
  }[] = [];

  for (let i = 0; i < n; i++) {
    const aliceBit = rng() < 0.5 ? 1 : 0;
    const aliceBasis = rng() < 0.5 ? "+" : "×";
    const eveHit = rng() < eve;
    const eveBasis = rng() < 0.5 ? "+" : "×";
    const bobBasis = rng() < 0.5 ? "+" : "×";
    const noiseFlip = rng() < noise;
    const eveScramble = rng() < 0.5;

    let transmitted = aliceBit;
    if (eveHit && eveBasis !== aliceBasis) {
      transmitted = eveScramble ? 1 : 0;
    }

    const sifted = aliceBasis === bobBasis;
    let bobBit = transmitted;
    if (!sifted) {
      bobBit = rng() < 0.5 ? 1 : 0;
    } else if (noiseFlip) {
      bobBit = 1 - bobBit;
    }

    const match = aliceBit === bobBit;
    if (sifted) {
      siftedCount++;
      if (!match) errorCount++;
    }
    if (i < 20) {
      samplePhotons.push({
        idx: i + 1,
        alice_bit: aliceBit,
        alice_basis: aliceBasis,
        eve_intercepted: eveHit,
        bob_basis: bobBasis,
        sifted,
        match,
      });
    }
  }

  const qberPct = (errorCount / Math.max(1, siftedCount)) * 100;
  const eveDetected = qberPct > 11.0;
  return {
    nPhotons: n,
    eveRate: eve,
    channelNoise: noise,
    siftedBits: siftedCount,
    errorBits: errorCount,
    qberPct,
    eveDetected,
    keySecure: !eveDetected,
    samplePhotons,
  };
}
