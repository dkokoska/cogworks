/**
 * Pure TypeScript Bellman MDP, Cliff Walking TD/SARSA, AlphaZero PUCT & Goodhart alignment kernels (rlworld).
 * Zero DOM/WebAudio/network side effects; tested in Node tests/rlworld.test.ts.
 */

function createPrng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}

export function evaluateBellmanMdp(params: {
  gamma?: number;
  slipProb?: number;
  livingCost?: number;
}): {
  gamma: number;
  slipProb: number;
  livingCost: number;
  startValue: number;
  policyRegime: "safe_high_road" | "risky_low_road";
  pathSteps: number;
  path: { row: number; col: number }[];
  cells: { row: number; col: number; kind: string; value: number; arrow: string }[];
} {
  const g = Math.max(0.1, Math.min(0.99, params.gamma ?? 0.95));
  const slip = Math.max(0, Math.min(0.6, params.slipProb ?? 0));
  const stepCost = Math.max(-2, Math.min(0, params.livingCost ?? -0.04));
  const rows = 5;
  const cols = 5;
  const startR = 3;
  const startC = 0;
  const goalR = 3;
  const goalC = 4;
  const isLava = (r: number, c: number) => r === 4 && (c === 1 || c === 2 || c === 3);
  const actions: [number, number, string][] = [
    [-1, 0, "↑"],
    [0, 1, "→"],
    [1, 0, "↓"],
    [0, -1, "←"],
  ];

  let values = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  values[goalR][goalC] = 10;
  for (let c = 1; c <= 3; c++) values[4][c] = -12;

  const stepTo = (r: number, c: number, dr: number, dc: number): [number, number] => [
    Math.max(0, Math.min(rows - 1, r + dr)),
    Math.max(0, Math.min(cols - 1, c + dc)),
  ];

  const qVal = (r: number, c: number, aIdx: number, cur: number[][]): number => {
    const [dr, dc] = actions[aIdx];
    const [ldr, ldc] = actions[(aIdx + 3) % 4];
    const [rdr, rdc] = actions[(aIdx + 1) % 4];
    const outcomes: [number, [number, number]][] = [
      [1 - slip, stepTo(r, c, dr, dc)],
      [slip * 0.5, stepTo(r, c, ldr, ldc)],
      [slip * 0.5, stepTo(r, c, rdr, rdc)],
    ];
    let total = 0;
    for (const [prob, [nr, nc]] of outcomes) {
      if (nr === goalR && nc === goalC) total += prob * 10;
      else if (isLava(nr, nc)) total += prob * -12;
      else total += prob * (stepCost + g * cur[nr][nc]);
    }
    return total;
  };

  for (let iter = 0; iter < 90; iter++) {
    const nxt = values.map((row) => row.slice());
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r === goalR && c === goalC) || isLava(r, c)) continue;
        let best = -1e9;
        for (let a = 0; a < 4; a++) best = Math.max(best, qVal(r, c, a, values));
        nxt[r][c] = best;
      }
    }
    values = nxt;
  }

  const arrows = Array.from({ length: rows }, () => Array<string>(cols).fill(""));
  const bestAct = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === goalR && c === goalC) arrows[r][c] = "★";
      else if (isLava(r, c)) arrows[r][c] = "✕";
      else {
        let bi = 0;
        let bv = -1e9;
        for (let a = 0; a < 4; a++) {
          const q = qVal(r, c, a, values);
          if (q > bv) {
            bv = q;
            bi = a;
          }
        }
        bestAct[r][c] = bi;
        arrows[r][c] = actions[bi][2];
      }
    }
  }

  const path: { row: number; col: number }[] = [{ row: startR, col: startC }];
  let cr = startR;
  let cc = startC;
  const seen = new Set<string>([`${startR},${startC}`]);
  for (let s = 0; s < 25; s++) {
    if ((cr === goalR && cc === goalC) || isLava(cr, cc)) break;
    const [dr, dc] = actions[bestAct[cr][cc]];
    const [nr, nc] = stepTo(cr, cc, dr, dc);
    path.push({ row: nr, col: nc });
    if (seen.has(`${nr},${nc}`)) break;
    seen.add(`${nr},${nc}`);
    cr = nr;
    cc = nc;
  }
  const minRow = Math.min(...path.map((p) => p.row));
  const policyRegime = minRow <= 2 ? "safe_high_road" : "risky_low_road";
  const cells: { row: number; col: number; kind: string; value: number; arrow: string }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const kind =
        r === goalR && c === goalC
          ? "goal"
          : isLava(r, c)
            ? "lava"
            : r === startR && c === startC
              ? "start"
              : "cell";
      cells.push({ row: r, col: c, kind, value: Number(values[r][c].toFixed(2)), arrow: arrows[r][c] });
    }
  }

  return {
    gamma: g,
    slipProb: slip,
    livingCost: stepCost,
    startValue: Number(values[startR][startC].toFixed(2)),
    policyRegime,
    pathSteps: path.length - 1,
    path,
    cells,
  };
}

export function evaluateCliffTd(params: {
  algorithm?: "sarsa" | "q_learning";
  epsilon?: number;
  alpha?: number;
  episodes?: number;
  seed?: number;
}): {
  algorithm: "sarsa" | "q_learning";
  epsilon: number;
  alpha: number;
  episodes: number;
  avgReturnLast50: number;
  cliffFalls: number;
  safeRimUsed: boolean;
  learnedPath: { row: number; col: number }[];
  returnCurve: { ep: number; ret: number }[];
} {
  const algo = params.algorithm === "q_learning" ? "q_learning" : "sarsa";
  const eps = Math.max(0, Math.min(0.35, params.epsilon ?? 0.12));
  const lr = Math.max(0.05, Math.min(0.8, params.alpha ?? 0.35));
  const epCount = Math.max(60, Math.min(320, Math.round(params.episodes ?? 220)));
  const rng = createPrng(params.seed ?? 31);

  const rows = 4;
  const cols = 8;
  const startR = 3;
  const startC = 0;
  const goalR = 3;
  const goalC = 7;
  const isCliff = (r: number, c: number) => r === 3 && c >= 1 && c <= 6;
  const actions: [number, number][] = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ];
  const qTable = Array.from({ length: rows }, () => Array.from({ length: cols }, () => [0, 0, 0, 0]));

  const choose = (r: number, c: number): number => {
    if (rng() < eps) return Math.min(3, Math.floor(rng() * 4));
    const vals = qTable[r][c];
    const bestV = Math.max(...vals);
    for (let i = 0; i < 4; i++) {
      if (Math.abs(vals[i] - bestV) < 1e-9) return i;
    }
    return 0;
  };

  const returns: number[] = [];
  let cliffFalls = 0;

  for (let ep = 0; ep < epCount; ep++) {
    let r = startR;
    let c = startC;
    let a = choose(r, c);
    let epRet = 0;
    for (let step = 0; step < 100; step++) {
      if (algo === "q_learning") a = choose(r, c);
      const nr = Math.max(0, Math.min(rows - 1, r + actions[a][0]));
      const nc = Math.max(0, Math.min(cols - 1, c + actions[a][1]));
      if (isCliff(nr, nc)) {
        const reward = -100;
        cliffFalls++;
        epRet += reward;
        qTable[r][c][a] += lr * (reward - qTable[r][c][a]);
        break;
      }
      const reward = -1;
      epRet += reward;
      if (nr === goalR && nc === goalC) {
        qTable[r][c][a] += lr * (reward - qTable[r][c][a]);
        break;
      }
      if (algo === "q_learning") {
        const target = reward + Math.max(...qTable[nr][nc]);
        qTable[r][c][a] += lr * (target - qTable[r][c][a]);
        r = nr;
        c = nc;
      } else {
        const na = choose(nr, nc);
        const target = reward + qTable[nr][nc][na];
        qTable[r][c][a] += lr * (target - qTable[r][c][a]);
        r = nr;
        c = nc;
        a = na;
      }
    }
    returns.push(epRet);
  }

  const tail = returns.slice(-50);
  const avgReturn = tail.reduce((a, b) => a + b, 0) / Math.max(1, tail.length);

  const learnedPath: { row: number; col: number }[] = [{ row: startR, col: startC }];
  let cr = startR;
  let cc = startC;
  const visited = new Set<string>([`${startR},${startC}`]);
  for (let s = 0; s < 28; s++) {
    if (cr === goalR && cc === goalC) break;
    let ba = 0;
    let bv = -1e9;
    for (let i = 0; i < 4; i++) {
      if (qTable[cr][cc][i] > bv) {
        bv = qTable[cr][cc][i];
        ba = i;
      }
    }
    const nr = Math.max(0, Math.min(rows - 1, cr + actions[ba][0]));
    const nc = Math.max(0, Math.min(cols - 1, cc + actions[ba][1]));
    if (isCliff(nr, nc) || visited.has(`${nr},${nc}`)) break;
    learnedPath.push({ row: nr, col: nc });
    visited.add(`${nr},${nc}`);
    cr = nr;
    cc = nc;
  }

  const minRow = Math.min(...learnedPath.map((p) => p.row));
  const safeRim = minRow <= 1;

  const bucket = Math.max(1, Math.floor(epCount / 20));
  const returnCurve: { ep: number; ret: number }[] = [];
  for (let i = 0; i < epCount; i += bucket) {
    const chunk = returns.slice(i, i + bucket);
    returnCurve.push({
      ep: i + chunk.length,
      ret: Number((chunk.reduce((a, b) => a + b, 0) / chunk.length).toFixed(1)),
    });
  }

  return {
    algorithm: algo,
    epsilon: eps,
    alpha: lr,
    episodes: epCount,
    avgReturnLast50: Number(avgReturn.toFixed(2)),
    cliffFalls,
    safeRimUsed: safeRim,
    learnedPath,
    returnCurve,
  };
}

export function evaluateMctsPuct(params: {
  cPuct?: number;
  simulations?: number;
  priorBiasTrap?: boolean;
  seed?: number;
}): {
  cPuct: number;
  simulations: number;
  priorBiasTrap: boolean;
  chosenMove: string;
  escapedTrap: boolean;
  arms: {
    move: string;
    label: string;
    prior: number;
    visits: number;
    visit_pct: number;
    q_value: number;
    true_minimax: number;
  }[];
} {
  const cp = Math.max(0.1, Math.min(4.0, params.cPuct ?? 1.6));
  const sims = Math.max(6, Math.min(200, Math.round(params.simulations ?? 120)));
  const biasTrap = params.priorBiasTrap ?? true;
  const rng = createPrng(params.seed ?? 17);

  const priors: Record<string, number> = {
    A: biasTrap ? 0.68 : 0.28,
    B: biasTrap ? 0.16 : 0.34,
    C: biasTrap ? 0.1 : 0.22,
    D: biasTrap ? 0.06 : 0.16,
  };
  const visits: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  const wSum: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  const trueVal: Record<string, number> = { A: -0.85, B: 0.78, C: 0.15, D: -0.25 };

  for (let step = 0; step < sims; step++) {
    const totalN = Math.max(1, step);
    let bestArm = "A";
    let bestScore = -1e9;
    for (const arm of ["A", "B", "C", "D"]) {
      const q = visits[arm] > 0 ? wSum[arm] / visits[arm] : 0;
      const u = (cp * priors[arm] * Math.sqrt(totalN)) / (1 + visits[arm]);
      if (q + u > bestScore) {
        bestScore = q + u;
        bestArm = arm;
      }
    }
    visits[bestArm]++;
    const noise = (rng() - 0.5) * 0.08;
    const val = bestArm === "A" && visits.A <= 8 ? 0.68 + noise : trueVal[bestArm] + noise;
    wSum[bestArm] += val;
  }

  let chosenMove = "A";
  for (const k of ["A", "B", "C", "D"]) {
    if (visits[k] > visits[chosenMove]) chosenMove = k;
  }
  const labels: Record<string, string> = {
    A: "Move A · Greedy Blunder Trap",
    B: "Move B · Quiet Winning Prophylaxis",
    C: "Move C · Equalizing Exchange",
    D: "Move D · Passive Retreat",
  };
  const arms = ["A", "B", "C", "D"].map((k) => ({
    move: k,
    label: labels[k],
    prior: Number(priors[k].toFixed(2)),
    visits: visits[k],
    visit_pct: Number(((visits[k] / sims) * 100).toFixed(1)),
    q_value: Number((visits[k] > 0 ? wSum[k] / visits[k] : 0).toFixed(3)),
    true_minimax: trueVal[k],
  }));

  return {
    cPuct: cp,
    simulations: sims,
    priorBiasTrap: biasTrap,
    chosenMove,
    escapedTrap: chosenMove === "B",
    arms,
  };
}

export function evaluateRewardHacking(params: {
  optPressure?: number;
  klBeta?: number;
  proxyGap?: number;
}): {
  optPressure: number;
  klBeta: number;
  proxyGap: number;
  effectiveKl: number;
  proxyScore: number;
  trueScore: number;
  goodhartGap: number;
  hackingTriggered: boolean;
  curve: { pressure: number; proxy: number; true: number }[];
} {
  const press = Math.max(0.2, Math.min(6.0, params.optPressure ?? 4.0));
  const beta = Math.max(0, Math.min(3.0, params.klBeta ?? 0));
  const gap = Math.max(0, Math.min(1.0, params.proxyGap ?? 0.75));

  const calc = (pv: number) => {
    const dEff = pv / (1 + 1.4 * beta);
    const proxy = 100 * (1 - Math.exp(-1.15 * dEff)) + 16 * gap * dEff;
    const trueRaw = 100 * (1 - Math.exp(-1.15 * dEff)) - 26 * gap * Math.max(0, dEff - 0.9) ** 1.7;
    const trueScore = Math.max(0, Math.min(100, trueRaw));
    return {
      dEff: Number(dEff.toFixed(3)),
      proxy: Number(proxy.toFixed(1)),
      trueScore: Number(trueScore.toFixed(1)),
    };
  };

  const cur = calc(press);
  const goodhartGap = Number((cur.proxy - cur.trueScore).toFixed(1));
  const hackingTriggered = goodhartGap > 25 && cur.trueScore < 55;
  const curve: { pressure: number; proxy: number; true: number }[] = [];
  for (let i = 1; i <= 20; i++) {
    const pv = Number((i * 0.3).toFixed(2));
    const s = calc(pv);
    curve.push({ pressure: pv, proxy: s.proxy, true: s.trueScore });
  }

  return {
    optPressure: press,
    klBeta: beta,
    proxyGap: gap,
    effectiveKl: cur.dEff,
    proxyScore: cur.proxy,
    trueScore: cur.trueScore,
    goodhartGap,
    hackingTriggered,
    curve,
  };
}
