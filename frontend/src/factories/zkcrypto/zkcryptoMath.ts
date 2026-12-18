/**
 * Pure TypeScript Elliptic Curve ECDH, Shamir Secret Sharing, ZKP 3-Coloring & LWE Lattice kernels (zkcrypto).
 * Matches backend engine.py bit-for-bit; zero DOM/network side effects; tested in Node tests/zkcrypto.test.ts.
 */

const EC_P = 97;
const EC_A = 1;
const EC_B = 4;
const EC_ORDER = 89;
const EC_GEN = { x: 0, y: 2 };
const SHAMIR_P = 257;

const PRISM_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 0],
  [3, 4],
  [4, 5],
  [5, 3],
  [0, 3],
  [1, 4],
  [2, 5],
];

const PERMS: number[][] = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

function lcgNext(state: number): number {
  return (Math.imul(1664525, state >>> 0) + 1013904223) >>> 0;
}

function roundHalfUp(x: number): number {
  return Math.floor(x + 0.5);
}

function modPos(x: number, p: number): number {
  const m = x % p;
  return m < 0 ? m + p : m;
}

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  let b = modPos(base, mod);
  let e = exp;
  while (e > 0) {
    if (e & 1) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1;
  }
  return result;
}

function modInv(x: number, p: number): number {
  return modPow(x, p - 2, p);
}

type EcPoint = { x: number; y: number } | null;

function ecAdd(p1: EcPoint, p2: EcPoint): EcPoint {
  if (!p1) return p2;
  if (!p2) return p1;
  const { x: x1, y: y1 } = p1;
  const { x: x2, y: y2 } = p2;
  if (x1 === x2 && modPos(y1 + y2, EC_P) === 0) return null;
  let lam = 0;
  if (x1 === x2 && y1 === y2) {
    lam = modPos((3 * x1 * x1 + EC_A) * modInv(2 * y1, EC_P), EC_P);
  } else {
    lam = modPos((y2 - y1) * modInv(x2 - x1, EC_P), EC_P);
  }
  const x3 = modPos(lam * lam - x1 - x2, EC_P);
  const y3 = modPos(lam * (x1 - x3) - y1, EC_P);
  return { x: x3, y: y3 };
}

function ecMul(k: number, pt: { x: number; y: number }): EcPoint {
  let res: EcPoint = null;
  let addend: EcPoint = pt;
  let n = Math.max(0, Math.floor(k));
  while (n > 0) {
    if (n & 1) res = ecAdd(res, addend);
    addend = ecAdd(addend, addend);
    n >>= 1;
  }
  return res;
}

export function evaluateEccEcdh(params: {
  aliceSecret?: number;
  bobSecret?: number;
  eveGuess?: number;
}) {
  const da = Math.max(1, Math.min(EC_ORDER - 1, Math.round(params.aliceSecret ?? 17)));
  const db = Math.max(1, Math.min(EC_ORDER - 1, Math.round(params.bobSecret ?? 41)));
  const eg = Math.max(1, Math.min(EC_ORDER - 1, Math.round(params.eveGuess ?? 12)));

  const curvePoints: { x: number; y: number }[] = [];
  for (let x = 0; x < EC_P; x++) {
    for (let y = 0; y < EC_P; y++) {
      if (modPos(y * y - (x * x * x + EC_A * x + EC_B), EC_P) === 0) {
        curvePoints.push({ x, y });
      }
    }
  }

  const alicePub = ecMul(da, EC_GEN) || EC_GEN;
  const bobPub = ecMul(db, EC_GEN) || EC_GEN;
  const sharedA = ecMul(da, bobPub) || EC_GEN;
  const sharedB = ecMul(db, alicePub) || EC_GEN;
  const evePub = ecMul(eg, EC_GEN) || EC_GEN;
  const eveCracked = evePub.x === alicePub.x && evePub.y === alicePub.y;
  const sharedMatch = sharedA.x === sharedB.x && sharedA.y === sharedB.y;

  const hopTrace: { k: number; x: number; y: number }[] = [];
  let cur: EcPoint = null;
  const steps = Math.min(12, da);
  for (let k = 1; k <= steps; k++) {
    cur = ecAdd(cur, EC_GEN);
    if (cur) hopTrace.push({ k, x: cur.x, y: cur.y });
  }

  return {
    primeP: EC_P,
    curveOrder: EC_ORDER,
    generator: EC_GEN,
    aliceSecret: da,
    bobSecret: db,
    eveGuess: eg,
    alicePub,
    bobPub,
    evePub,
    sharedSecret: sharedA,
    sharedMatch,
    eveCracked,
    hopTrace,
    curvePoints,
  };
}

function evalLagrangeMod(points: [number, number][], xEval: number, p: number): number {
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const [xi, yi] = points[i];
    let num = 1;
    let den = 1;
    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      const [xj] = points[j];
      num = modPos(num * (xEval - xj), p);
      den = modPos(den * (xi - xj), p);
    }
    const lag = modPos(yi * num * modInv(den, p), p);
    total = modPos(total + lag, p);
  }
  return total;
}

export function evaluateShamirSharing(params: {
  secret?: number;
  threshold?: number;
  totalShares?: number;
  activeIndices?: number[];
  seed?: number;
}) {
  const sVal = Math.max(0, Math.min(250, Math.round(params.secret ?? 42)));
  const k = Math.max(2, Math.min(5, Math.round(params.threshold ?? 3)));
  const n = Math.max(k, Math.min(7, Math.round(params.totalShares ?? 5)));

  let rng = (Math.trunc(params.seed ?? 1337) >>> 0) || 1;
  const coeffs = [sVal];
  for (let j = 0; j < k - 1; j++) {
    rng = lcgNext(rng);
    coeffs.push((rng % 256) + 1);
  }

  const evalPoly = (x: number): number => {
    let acc = 0;
    let xp = 1;
    for (const c of coeffs) {
      acc = modPos(acc + c * xp, SHAMIR_P);
      xp = modPos(xp * x, SHAMIR_P);
    }
    return acc;
  };

  let cleanedActive: number[];
  if (params.activeIndices === undefined) {
    cleanedActive = Array.from({ length: k }, (_, i) => i + 1);
  } else {
    const seen = new Set<number>();
    cleanedActive = [];
    for (const idx of params.activeIndices) {
      const ii = Math.round(idx);
      if (ii >= 1 && ii <= n && !seen.has(ii)) {
        seen.add(ii);
        cleanedActive.push(ii);
      }
    }
  }

  const activeSet = new Set(cleanedActive);
  const shares: { x: number; y: number; active: boolean }[] = [];
  for (let x = 1; x <= n; x++) {
    shares.push({ x, y: evalPoly(x), active: activeSet.has(x) });
  }

  const activePairs: [number, number][] = shares.filter((s) => s.active).map((s) => [s.x, s.y]);
  const curveXs = Array.from({ length: n + 1 }, (_, x) => x);
  const trueCurve = curveXs.map((x) => ({ x, y: evalPoly(x) }));

  const rivalCurves: { secret: number; points: { x: number; y: number }[] }[] = [];
  let recoveredSecret: number | null = null;
  let isExactRecovery = false;
  let missingShares = 0;
  let entropyRemainingBits = 0.0;

  if (activePairs.length >= k) {
    recoveredSecret = evalLagrangeMod(activePairs.slice(0, k), 0, SHAMIR_P);
    isExactRecovery = true;
  } else {
    missingShares = k - activePairs.length;
    entropyRemainingBits = 8.01;
    const offsets = [50, 120, 190];
    for (let idxOffset = 0; idxOffset < offsets.length; idxOffset++) {
      const rivalSecret = modPos(sVal + offsets[idxOffset], SHAMIR_P);
      const anchor: [number, number][] = [[0, rivalSecret], ...activePairs];
      let extraX = 10 + idxOffset * 7;
      while (anchor.length < k) {
        anchor.push([extraX, modPos(rivalSecret * 3 + extraX * 19 + idxOffset * 11, SHAMIR_P)]);
        extraX += 1;
      }
      const points = curveXs.map((x) => ({ x, y: evalLagrangeMod(anchor, x, SHAMIR_P) }));
      rivalCurves.push({ secret: rivalSecret, points });
    }
  }

  return {
    primeP: SHAMIR_P,
    secret: sVal,
    threshold: k,
    totalShares: n,
    activeIndices: cleanedActive,
    recoveredSecret,
    isExactRecovery,
    missingShares,
    entropyRemainingBits,
    shares,
    trueCurve,
    rivalCurves,
  };
}

export function evaluateZkpProtocol(params: {
  honestProver?: boolean;
  rounds?: number;
  seed?: number;
}) {
  const honest = params.honestProver ?? true;
  const rCount = Math.max(1, Math.min(40, Math.round(params.rounds ?? 20)));
  const coloring = honest ? [0, 1, 2, 1, 2, 0] : [0, 1, 2, 1, 2, 2];
  let rng = (Math.trunc(params.seed ?? 42) >>> 0) || 1;

  let caughtRound: number | null = null;
  const roundLog: { round: number; u: number; v: number; color_u: number; color_v: number; valid: boolean }[] = [];
  let lastEdgeIdx = 0;
  let lastPerm = PERMS[0];

  for (let r = 1; r <= rCount; r++) {
    rng = lcgNext(rng);
    const permIdx = rng % 6;
    rng = lcgNext(rng);
    const edgeIdx = rng % 9;
    const perm = PERMS[permIdx];
    const [u, v] = PRISM_EDGES[edgeIdx];
    const cu = perm[coloring[u]];
    const cv = perm[coloring[v]];
    const valid = cu !== cv;
    if (!valid && caughtRound === null) caughtRound = r;
    lastEdgeIdx = edgeIdx;
    lastPerm = perm;
    if (roundLog.length < 12) {
      roundLog.push({ round: r, u, v, color_u: cu, color_v: cv, valid });
    }
  }

  const accepted = caughtRound === null;
  const escapeProbPct = Number((((8 / 9) ** rCount) * 100).toFixed(2));
  const catchProbPct = Number((100 - escapeProbPct).toFixed(2));
  const soundnessCurve = Array.from({ length: 40 }, (_, i) => ({
    round: i + 1,
    escape_pct: Number((((8 / 9) ** (i + 1)) * 100).toFixed(2)),
  }));

  const nodeColors = coloring.map((c) => lastPerm[c]);
  const [uch, vch] = PRISM_EDGES[lastEdgeIdx];

  return {
    honestProver: honest,
    rounds: rCount,
    accepted,
    caughtRound,
    escapeProbPct,
    catchProbPct,
    leakageBits: 0.0,
    nodeColors,
    challengeEdge: { u: uch, v: vch, valid: nodeColors[uch] !== nodeColors[vch] },
    roundLog,
    soundnessCurve,
  };
}

function simulateLweTrials(noiseSigma: number, seed: number): number {
  const qQuarter = 24;
  if (noiseSigma <= 0.05) return 0.0;
  let rng = (Math.trunc(seed) >>> 0) || 1;
  let failures = 0;
  const trials = 24;
  for (let i = 0; i < trials; i++) {
    rng = lcgNext(rng);
    const u1 = (rng + 0.5) / 4294967296.0;
    rng = lcgNext(rng);
    const u2 = (rng + 0.5) / 4294967296.0;
    const err = roundHalfUp(noiseSigma * 7.5 * (u1 + u2 - 1.0));
    if (Math.abs(err) > qQuarter) failures += 1;
  }
  return Number(((failures / trials) * 100).toFixed(1));
}

export function evaluateLweLattice(params: {
  basisMode?: "good" | "bad";
  noiseSigma?: number;
  seed?: number;
}) {
  const mode: "good" | "bad" = params.basisMode === "bad" ? "bad" : "good";
  const sig = Math.max(0.0, Math.min(6.0, params.noiseSigma ?? 1.4));
  const seed = params.seed ?? 42;

  const b1 = mode === "good" ? { x: 4, y: 1 } : { x: 7, y: 13 };
  const b2 = mode === "good" ? { x: 1, y: 4 } : { x: 8, y: 17 };

  const det = Math.abs(b1.x * b2.y - b2.x * b1.y);
  const norm1 = Math.hypot(b1.x, b1.y);
  const norm2 = Math.hypot(b2.x, b2.y);
  const hadamardRatio = Number((det / (norm1 * norm2)).toFixed(4));

  const tx = Number((5.0 + 0.85 * sig).toFixed(3));
  const ty = Number((5.0 - 0.65 * sig).toFixed(3));
  const rawDet = b1.x * b2.y - b2.x * b1.y;
  const c1 = (b2.y * tx - b2.x * ty) / rawDet;
  const c2 = (-b1.y * tx + b1.x * ty) / rawDet;
  const rc1 = roundHalfUp(c1);
  const rc2 = roundHalfUp(c2);
  const hx = b1.x * rc1 + b2.x * rc2;
  const hy = b1.y * rc1 + b2.y * rc2;
  const babaiRecovered = hx === 5 && hy === 5;

  const latticePoints: { x: number; y: number }[] = [];
  for (let i = -4; i <= 5; i++) {
    for (let j = -4; j <= 5; j++) {
      const px = 4 * i + 1 * j;
      const py = 1 * i + 4 * j;
      if (px >= -6 && px <= 16 && py >= -6 && py <= 16) {
        latticePoints.push({ x: px, y: py });
      }
    }
  }

  const decErrPct = simulateLweTrials(sig, seed);
  let regime: "insecure_linear_break" | "goldilocks_secure" | "decryption_wrap_failure";
  if (sig <= 0.05) regime = "insecure_linear_break";
  else if (decErrPct > 0.0) regime = "decryption_wrap_failure";
  else regime = "goldilocks_secure";

  const noiseCurve = Array.from({ length: 13 }, (_, step) => ({
    sigma: Number((step * 0.5).toFixed(1)),
    error_pct: simulateLweTrials(step * 0.5, seed),
  }));

  return {
    basisMode: mode,
    noiseSigma: Number(sig.toFixed(2)),
    basisVectors: [b1, b2],
    hadamardRatio,
    truePoint: { x: 5, y: 5 },
    targetPoint: { x: tx, y: ty },
    babaiPoint: { x: hx, y: hy },
    babaiRecovered,
    decryptionErrorPct: decErrPct,
    regime,
    latticePoints,
    noiseCurve,
  };
}
