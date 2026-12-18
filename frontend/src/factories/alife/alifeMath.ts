// Deterministic mathematical & cellular-automata simulation kernels for Artificial Life (alife).

export const CA_GRID_SIZE = 64;
export const TURING_GRID_SIZE = 84;

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function clampRange(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function createSeededRng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── 1. Conway's Game of Life (B3/S23) & Continuous Lenia ──

export function leniaGrowth(u: number, mu: number, sigma: number): number {
  const s = Math.max(0.004, sigma);
  const diff = u - mu;
  return 2 * Math.exp(-(diff * diff) / (2 * s * s)) - 1;
}

export interface LeniaKernelOffset {
  dx: number;
  dy: number;
  weight: number;
}

export function buildLeniaKernel(radius = 10, beta: number[] = [1]): LeniaKernelOffset[] {
  const rMax = Math.max(3, Math.round(radius));
  const raw: { dx: number; dy: number; w: number }[] = [];
  let sum = 0;

  for (let dy = -rMax; dy <= rMax; dy++) {
    for (let dx = -rMax; dx <= rMax; dx++) {
      const dist = Math.hypot(dx, dy) / rMax;
      if (dist >= 1) continue;
      const scaled = dist * beta.length;
      const idx = Math.min(beta.length - 1, Math.floor(scaled));
      const frac = scaled - Math.floor(scaled);
      const bVal = beta[idx] ?? 1;
      // Smooth concentric shell peak near center of each ring band
      const shell = bVal * Math.exp(-Math.pow(frac - 0.5, 2) / (2 * 0.15 * 0.15));
      if (shell > 1e-4) {
        raw.push({ dx, dy, w: shell });
        sum += shell;
      }
    }
  }

  const inv = sum > 0 ? 1 / sum : 1;
  return raw.map((item) => ({ dx: item.dx, dy: item.dy, weight: item.w * inv }));
}

export function stepLifeGrid(grid: Float32Array, size = CA_GRID_SIZE): Float32Array {
  const next = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const ym = ((y - 1 + size) % size) * size;
    const y0 = y * size;
    const yp = ((y + 1) % size) * size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const neighbors =
        (grid[ym + xm] > 0.5 ? 1 : 0) +
        (grid[ym + x] > 0.5 ? 1 : 0) +
        (grid[ym + xp] > 0.5 ? 1 : 0) +
        (grid[y0 + xm] > 0.5 ? 1 : 0) +
        (grid[y0 + xp] > 0.5 ? 1 : 0) +
        (grid[yp + xm] > 0.5 ? 1 : 0) +
        (grid[yp + x] > 0.5 ? 1 : 0) +
        (grid[yp + xp] > 0.5 ? 1 : 0);
      const alive = grid[y0 + x] > 0.5;
      next[y0 + x] = (alive && (neighbors === 2 || neighbors === 3)) || (!alive && neighbors === 3) ? 1 : 0;
    }
  }
  return next;
}

export function stepLeniaGrid(
  grid: Float32Array,
  kernel: LeniaKernelOffset[],
  mu: number,
  sigma: number,
  dt: number,
  size = CA_GRID_SIZE
): Float32Array {
  const next = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let u = 0;
      for (let k = 0; k < kernel.length; k++) {
        const off = kernel[k];
        const nx = (x + off.dx + size) % size;
        const ny = (y + off.dy + size) % size;
        u += grid[ny * size + nx] * off.weight;
      }
      const g = leniaGrowth(u, mu, sigma);
      next[y * size + x] = clamp01(grid[y * size + x] + dt * g);
    }
  }
  return next;
}

export function seedCaLeniaPreset(presetId: string, size = CA_GRID_SIZE): Float32Array {
  const grid = new Float32Array(size * size);
  const put = (x: number, y: number, val = 1) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    grid[wy * size + wx] = clamp01(Math.max(grid[wy * size + wx], val));
  };

  if (presetId === "conway_glider") {
    const origins = [
      [10, 10],
      [24, 18],
      [40, 12],
      [16, 38],
      [34, 42],
    ];
    for (const [ox, oy] of origins) {
      put(ox + 1, oy, 1);
      put(ox + 2, oy + 1, 1);
      put(ox, oy + 2, 1);
      put(ox + 1, oy + 2, 1);
      put(ox + 2, oy + 2, 1);
    }
    return grid;
  }

  if (presetId === "conway_rpentomino") {
    const cx = Math.floor(size / 2);
    const cy = Math.floor(size / 2);
    put(cx, cy - 1, 1);
    put(cx + 1, cy - 1, 1);
    put(cx - 1, cy, 1);
    put(cx, cy, 1);
    put(cx, cy + 1, 1);
    return grid;
  }

  if (presetId === "conway_gun") {
    // Classic Gosper Glider Gun shifted cleanly near center-left
    const ox = 10;
    const oy = 18;
    const coords: [number, number][] = [
      [0, 4], [0, 5], [1, 4], [1, 5],
      [10, 4], [10, 5], [10, 6], [11, 3], [11, 7], [12, 2], [12, 8], [13, 2], [13, 8],
      [14, 5], [15, 3], [15, 7], [16, 4], [16, 5], [16, 6], [17, 5],
      [20, 2], [20, 3], [20, 4], [21, 2], [21, 3], [21, 4], [22, 1], [22, 5],
      [24, 0], [24, 1], [24, 5], [24, 6],
      [34, 2], [34, 3], [35, 2], [35, 3],
    ];
    for (const [dx, dy] of coords) put(ox + dx, oy + dy, 1);
    return grid;
  }

  if (presetId === "lenia_orbium") {
    // Smooth asymmetric shell soliton tuned to ring radius ~10
    const cx = Math.floor(size * 0.45);
    const cy = Math.floor(size * 0.5);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const r = Math.hypot(dx, dy) / 9;
        if (r > 1) continue;
        // Asymmetric forward crescent ridge + soft nucleus
        const theta = Math.atan2(dy, dx);
        const crescent = 0.85 + 0.25 * Math.cos(theta);
        const ring = Math.exp(-Math.pow((r - 0.56) / 0.23, 2)) * crescent;
        const core = 0.35 * Math.exp(-Math.pow(r / 0.28, 2));
        put(cx + dx, cy + dy, clamp01(ring + core));
      }
    }
    return grid;
  }

  if (presetId === "lenia_geminium") {
    const centers = [
      [Math.floor(size * 0.38), Math.floor(size * 0.5)],
      [Math.floor(size * 0.62), Math.floor(size * 0.5)],
    ];
    for (const [cx, cy] of centers) {
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const r = Math.hypot(dx, dy) / 8;
          if (r > 1) continue;
          const v = Math.exp(-Math.pow((r - 0.5) / 0.26, 2)) * 0.95;
          put(cx + dx, cy + dy, v);
        }
      }
    }
    return grid;
  }

  // Default: lenia_hydro multi-droplet swarm
  const drops = [
    [16, 18],
    [34, 16],
    [46, 30],
    [22, 42],
    [40, 46],
  ];
  for (const [cx, cy] of drops) {
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const r = Math.hypot(dx, dy) / 6;
        if (r > 1) continue;
        put(cx + dx, cy + dy, Math.exp(-Math.pow((r - 0.45) / 0.32, 2)) * 0.92);
      }
    }
  }
  return grid;
}

// ── 2. Gray-Scott Turing Reaction-Diffusion ──

export interface GrayScottState {
  u: Float32Array;
  v: Float32Array;
  size: number;
}

export function createGrayScottState(presetId = "mitosis", size = TURING_GRID_SIZE): GrayScottState {
  const u = new Float32Array(size * size);
  const v = new Float32Array(size * size);
  u.fill(1.0);
  v.fill(0.0);

  const stampPatch = (cx: number, cy: number, rad: number) => {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy <= rad * rad) {
          const wx = ((cx + dx) % size + size) % size;
          const wy = ((cy + dy) % size + size) % size;
          const idx = wy * size + wx;
          u[idx] = 0.5;
          v[idx] = 0.25;
        }
      }
    }
  };

  const c = Math.floor(size / 2);
  if (presetId === "mitosis" || presetId === "spots") {
    stampPatch(c - 10, c - 8, 5);
    stampPatch(c + 11, c + 9, 5);
    stampPatch(c, c, 4);
  } else if (presetId === "coral" || presetId === "labyrinth") {
    stampPatch(c, c, 6);
    stampPatch(c - 16, c + 12, 4);
    stampPatch(c + 15, c - 14, 4);
  } else {
    stampPatch(c, c, 6);
    stampPatch(c - 14, c, 4);
  }
  return { u, v, size };
}

export function stampGrayScottDrop(state: GrayScottState, cx: number, cy: number, radius = 4): void {
  const { u, v, size } = state;
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy > radius * radius) continue;
      const wx = ((ix + dx) % size + size) % size;
      const wy = ((iy + dy) % size + size) % size;
      const idx = wy * size + wx;
      u[idx] = 0.5;
      v[idx] = 0.26;
    }
  }
}

export function stepGrayScott(
  state: GrayScottState,
  feedF: number,
  killK: number,
  du = 0.16,
  dv = 0.08,
  dt = 1.0
): GrayScottState {
  const { u, v, size } = state;
  const nextU = new Float32Array(size * size);
  const nextV = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const ym = ((y - 1 + size) % size) * size;
    const y0 = y * size;
    const yp = ((y + 1) % size) * size;

    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const idx = y0 + x;
      const uVal = u[idx];
      const vVal = v[idx];

      // 9-point isotropic discrete Laplacian
      const lapU =
        -uVal +
        0.2 * (u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x]) +
        0.05 * (u[ym + xm] + u[ym + xp] + u[yp + xm] + u[yp + xp]);

      const lapV =
        -vVal +
        0.2 * (v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x]) +
        0.05 * (v[ym + xm] + v[ym + xp] + v[yp + xm] + v[yp + xp]);

      const uvv = uVal * vVal * vVal;
      nextU[idx] = clamp01(uVal + dt * (du * lapU - uvv + feedF * (1 - uVal)));
      nextV[idx] = clamp01(vVal + dt * (dv * lapV + uvv - (feedF + killK) * vVal));
    }
  }
  return { u: nextU, v: nextV, size };
}

// ── 3. Bioelectric Planarian Tissue Polarity Solver ──

export interface BioelectricSegment {
  index: number;
  vMemMv: number;
  role: "head_pole" | "trunk" | "tail_pole";
}

export interface BioelectricTissueState {
  anatomy: "normal_1head" | "two_headed_planarian";
  headCount: number;
  dnaMutations: number;
  headline: string;
  explanation: string;
  segments: BioelectricSegment[];
}

export function solveBioelectricTissue(params: {
  cutPosition: number;
  gapJunctionPct: number;
  tailDepolarize: boolean;
  secondCut: boolean;
  previousTwoHeaded?: boolean;
}): BioelectricTissueState {
  const cutPos = clampRange(params.cutPosition, 0.2, 0.8);
  const gjPct = clampRange(params.gapJunctionPct, 0, 100);
  const tailDepol = Boolean(params.tailDepolarize);
  const isSecondCut = Boolean(params.secondCut) || Boolean(params.previousTwoHeaded);

  const nSeg = 18;
  const vNormal = Array.from({ length: nSeg }, (_, i) => -20 - (48 * i) / (nSeg - 1));
  const coupling = gjPct / 100;
  const segments: BioelectricSegment[] = [];

  if (isSecondCut) {
    for (let i = 0; i < nSeg; i++) {
      const distEdge = Math.min(i, nSeg - 1 - i) / ((nSeg - 1) / 2);
      const v = -20 - 22 * distEdge;
      segments.push({
        index: i,
        vMemMv: Number(v.toFixed(1)),
        role: i <= 2 || i >= nSeg - 3 ? "head_pole" : "trunk",
      });
    }
    return {
      anatomy: "two_headed_planarian",
      headCount: 2,
      dnaMutations: 0,
      headline: "Two-Headed Planarian Regenerated (Persistent Attractor Memory)",
      explanation:
        "With NO drugs and 0% DNA edits, cutting the previously rewritten worm re-activates its symmetrical two-head voltage attractor—both ends exceed the -30 mV head threshold.",
      segments,
    };
  }

  if (tailDepol) {
    for (let i = 0; i < nSeg; i++) {
      const tailPull = Math.exp(-Math.pow((nSeg - 1 - i) / 4.2, 2)) * 44;
      const v = vNormal[i] + tailPull * (0.45 + 0.55 * (1 - 0.35 * coupling));
      segments.push({
        index: i,
        vMemMv: Number(v.toFixed(1)),
        role: v >= -32 ? "head_pole" : "trunk",
      });
    }
    return {
      anatomy: "two_headed_planarian",
      headCount: 2,
      dnaMutations: 0,
      headline: "Ectopic Posterior Head Induced via Depolarization",
      explanation:
        "Forcing the posterior blastema toward -22 mV shifts tissue voltage across the anterior bifurcation point, compiling a second complete head without altering DNA.",
      segments,
    };
  }

  if (gjPct < 35) {
    const decouple = (35 - gjPct) / 35;
    for (let i = 0; i < nSeg; i++) {
      const distEdge = Math.min(i, nSeg - 1 - i) / ((nSeg - 1) / 2);
      const twoHeadV = -20 - 22 * distEdge;
      const v = (1 - decouple) * vNormal[i] + decouple * twoHeadV;
      segments.push({
        index: i,
        vMemMv: Number(v.toFixed(1)),
        role: v >= -32 ? "head_pole" : v <= -56 ? "tail_pole" : "trunk",
      });
    }
    return {
      anatomy: "two_headed_planarian",
      headCount: 2,
      dnaMutations: 0,
      headline: "Gap-Junction Blockade Broke Long-Range Polarity -> Two Heads",
      explanation: `At ${Math.round(gjPct)}% connexin/innexin conductance, long-range electrical signaling breaks down; the severed posterior wound defaults into an autonomous head attractor (~ -20 mV).`,
      segments,
    };
  }

  for (let i = 0; i < nSeg; i++) {
    segments.push({
      index: i,
      vMemMv: Number(vNormal[i].toFixed(1)),
      role: i <= 2 ? "head_pole" : i >= nSeg - 3 ? "tail_pole" : "trunk",
    });
  }
  return {
    anatomy: "normal_1head",
    headCount: 1,
    dnaMutations: 0,
    headline: "Normal Wild-Type Single Head & Tail Regeneration",
    explanation: `Gap junctions (${Math.round(gjPct)}% coupled) propagate the intact anterior-to-posterior voltage slope cleanly across the cut at ${Math.round(cutPos * 100)}%, restoring single-head morphology.`,
    segments,
  };
}

// ── 4. Deceptive Fitness Landscape & Novelty Search ──

export interface SculptedPeak {
  x: number;
  y: number;
  amplitude: number; // positive adds summit, negative carves valley
  sigma: number;
}

export interface EvoAgent {
  x: number;
  y: number;
  fitness: number;
}

export function evaluateFitnessLandscape(x: number, y: number, extraPeaks: SculptedPeak[] = []): number {
  const localPeak = 0.62 * Math.exp(-((x - 0.28) ** 2 + (y - 0.30) ** 2) / 0.022);
  const globalPeak = 1.0 * Math.exp(-((x - 0.80) ** 2 + (y - 0.78) ** 2) / 0.016);
  const ridge = 0.14 * Math.exp(-((x - y) ** 2) / 0.05);
  const valley = -0.22 * Math.exp(-((x - 0.54) ** 2 + (y - 0.54) ** 2) / 0.018);

  let extra = 0;
  for (const p of extraPeaks) {
    const s2 = Math.max(0.004, p.sigma * p.sigma);
    extra += p.amplitude * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / s2);
  }
  return clampRange(0.08 + localPeak + globalPeak + ridge + valley + extra, 0.01, 1.15);
}

export function spawnEvolutionPopulation(
  popSize: number,
  extraPeaks: SculptedPeak[] = [],
  rng: () => number = Math.random
): EvoAgent[] {
  const agents: EvoAgent[] = [];
  for (let i = 0; i < popSize; i++) {
    const x = clampRange(0.20 + (rng() - 0.5) * 0.1, 0.02, 0.98);
    const y = clampRange(0.22 + (rng() - 0.5) * 0.1, 0.02, 0.98);
    agents.push({ x, y, fitness: evaluateFitnessLandscape(x, y, extraPeaks) });
  }
  return agents;
}

export function computePopulationDiversity(agents: EvoAgent[]): number {
  if (agents.length === 0) return 0;
  const mx = agents.reduce((acc, a) => acc + a.x, 0) / agents.length;
  const my = agents.reduce((acc, a) => acc + a.y, 0) / agents.length;
  const varSum = agents.reduce((acc, a) => acc + (a.x - mx) ** 2 + (a.y - my) ** 2, 0) / agents.length;
  return Math.sqrt(varSum);
}

export function stepEvolutionPopulation(params: {
  agents: EvoAgent[];
  archive: { x: number; y: number }[];
  searchMode: "objective" | "novelty" | "hybrid";
  mutationRate: number;
  selectionPressure: number;
  extraPeaks?: SculptedPeak[];
  rng?: () => number;
}): {
  nextAgents: EvoAgent[];
  nextArchive: { x: number; y: number }[];
  bestFitness: number;
  diversity: number;
  discoveredGlobal: boolean;
} {
  const {
    agents,
    archive,
    searchMode,
    mutationRate,
    selectionPressure,
    extraPeaks = [],
    rng = Math.random,
  } = params;

  const n = Math.max(8, agents.length);
  const refPool = [...agents, ...archive.slice(-80)];

  const scores = agents.map((a) => {
    const dists = refPool
      .map((r) => Math.hypot(a.x - r.x, a.y - r.y))
      .sort((d1, d2) => d1 - d2);
    const knn = dists.slice(1, 6);
    const nov = knn.length > 0 ? knn.reduce((s, v) => s + v, 0) / knn.length : 0;
    if (searchMode === "objective") return a.fitness;
    if (searchMode === "novelty") return nov;
    return 0.52 * a.fitness + 0.48 * clamp01(nov * 3.2);
  });

  const ranked = agents
    .map((a, i) => ({ a, score: scores[i] }))
    .sort((p, q) => q.score - p.score);

  const eliteCount = Math.max(2, Math.round(n * (1 - 0.7 * clampRange(selectionPressure, 0.1, 1))));
  const parents = ranked.slice(0, eliteCount).map((r) => r.a);

  const nextArchive = [...archive];
  if (searchMode !== "objective" && ranked[0]) {
    nextArchive.push({ x: ranked[0].a.x, y: ranked[0].a.y });
  }

  const nextAgents: EvoAgent[] = [];
  if (searchMode !== "novelty" && parents[0] && mutationRate < 0.34) {
    nextAgents.push(parents[0]);
  }
  while (nextAgents.length < n) {
    const p = parents[Math.floor(rng() * parents.length)] || agents[0];
    // Box-Muller-like 2-uniform triangular step for symmetric drift
    const jx = (rng() + rng() - 1) * mutationRate * 0.65;
    const jy = (rng() + rng() - 1) * mutationRate * 0.65;
    const nx = clampRange(p.x + jx, 0.02, 0.98);
    const ny = clampRange(p.y + jy, 0.02, 0.98);
    nextAgents.push({ x: nx, y: ny, fitness: evaluateFitnessLandscape(nx, ny, extraPeaks) });
  }

  const bestFitness = Math.max(...nextAgents.map((a) => a.fitness));
  const diversity = computePopulationDiversity(nextAgents);
  const discoveredGlobal = nextAgents.some((a) => (a.x - 0.80) ** 2 + (a.y - 0.78) ** 2 < 0.016);

  return {
    nextAgents,
    nextArchive: nextArchive.slice(-140),
    bestFitness,
    diversity,
    discoveredGlobal,
  };
}
