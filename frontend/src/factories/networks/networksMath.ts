/**
 * Pure TypeScript mathematics kernels for Network Science, Percolation & Synchronization (networks).
 * Zero DOM/WebAudio/network side effects; tested in Node tests/networks.test.ts.
 */

function createSeededPrng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface TopoNode {
  id: number;
  x: number;
  y: number;
  degree: number;
  removed: boolean;
  inGiant: boolean;
}

export function buildTopologyGraph(params: {
  model: "watts_strogatz" | "barabasi_albert";
  nNodes?: number;
  rewireP?: number;
  attackMode?: "none" | "random" | "targeted";
  removeCount?: number;
  seed?: number;
}): {
  nodes: TopoNode[];
  edges: [number, number][];
  avgClustering: number;
  avgPathLength: number;
  giantComponentPct: number;
  maxDegree: number;
  degreeHist: number[];
} {
  const n = Math.max(12, Math.min(48, params.nNodes ?? 28));
  const rewireP = Math.max(0, Math.min(1, params.rewireP ?? 0.12));
  const removeCount = Math.max(0, Math.min(n - 4, params.removeCount ?? 0));
  const rng = createSeededPrng(params.seed ?? 7);

  const adj: Set<number>[] = Array.from({ length: n }, () => new Set<number>());

  if (params.model === "barabasi_albert") {
    const m0 = Math.min(4, n);
    for (let i = 0; i < m0; i++) {
      for (let j = i + 1; j < m0; j++) {
        adj[i].add(j);
        adj[j].add(i);
      }
    }
    const bag: number[] = [];
    for (let i = 0; i < m0; i++) {
      for (let r = 0; r < Math.max(1, adj[i].size); r++) bag.push(i);
    }
    for (let v = m0; v < n; v++) {
      const targets = new Set<number>();
      let tries = 0;
      while (targets.size < 2 && tries < 60) {
        tries++;
        targets.add(bag[Math.floor(rng() * bag.length)]);
      }
      for (let cand = 0; cand < v && targets.size < 2; cand++) targets.add(cand);
      for (const t of targets) {
        adj[v].add(t);
        adj[t].add(v);
        bag.push(v, t);
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      for (const step of [1, 2]) {
        const j = (i + step) % n;
        adj[i].add(j);
        adj[j].add(i);
      }
    }
    for (let i = 0; i < n; i++) {
      for (const step of [1, 2]) {
        const origJ = (i + step) % n;
        if (rng() < rewireP) {
          const cands: number[] = [];
          for (let c = 0; c < n; c++) {
            if (c !== i && !adj[i].has(c)) cands.push(c);
          }
          if (cands.length > 0 && adj[origJ].size > 1) {
            adj[i].delete(origJ);
            adj[origJ].delete(i);
            const t = cands[Math.floor(rng() * cands.length)];
            adj[i].add(t);
            adj[t].add(i);
          }
        }
      }
    }
  }

  const removed = new Set<number>();
  if (removeCount > 0 && (params.attackMode === "random" || params.attackMode === "targeted")) {
    if (params.attackMode === "targeted") {
      const ordered = Array.from({ length: n }, (_, i) => i).sort((a, b) => adj[b].size - adj[a].size || a - b);
      for (let i = 0; i < removeCount; i++) removed.add(ordered[i]);
    } else {
      const pool = Array.from({ length: n }, (_, i) => i);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      for (let i = 0; i < removeCount; i++) removed.add(pool[i]);
    }
  }

  const surviving = Array.from({ length: n }, (_, i) => i).filter((i) => !removed.has(i));
  const survAdj = new Map<number, number[]>();
  for (const u of surviving) {
    survAdj.set(
      u,
      Array.from(adj[u]).filter((v) => !removed.has(v))
    );
  }

  const visited = new Set<number>();
  let giant = new Set<number>();
  for (const s of surviving) {
    if (visited.has(s)) continue;
    const comp: number[] = [];
    const q: number[] = [s];
    visited.add(s);
    while (q.length > 0) {
      const u = q.shift()!;
      comp.push(u);
      for (const v of survAdj.get(u) || []) {
        if (!visited.has(v)) {
          visited.add(v);
          q.push(v);
        }
      }
    }
    if (comp.length > giant.size) giant = new Set(comp);
  }

  const giantComponentPct = (giant.size / Math.max(1, surviving.length)) * 100;

  let clustSum = 0;
  for (const u of surviving) {
    const nbrs = survAdj.get(u) || [];
    const k = nbrs.length;
    if (k < 2) continue;
    let links = 0;
    for (let a = 0; a < k; a++) {
      for (let b = a + 1; b < k; b++) {
        if (adj[nbrs[a]].has(nbrs[b])) links++;
      }
    }
    clustSum += (2 * links) / (k * (k - 1));
  }
  const avgClustering = clustSum / Math.max(1, surviving.length);

  let distSum = 0;
  let distPairs = 0;
  const gSorted = Array.from(giant).sort((a, b) => a - b);
  for (const s of gSorted) {
    const dist = new Map<number, number>([[s, 0]]);
    const q = [s];
    while (q.length > 0) {
      const u = q.shift()!;
      const d = dist.get(u)!;
      for (const v of survAdj.get(u) || []) {
        if (!dist.has(v)) {
          dist.set(v, d + 1);
          q.push(v);
        }
      }
    }
    for (const t of gSorted) {
      if (t > s && dist.has(t)) {
        distSum += dist.get(t)!;
        distPairs++;
      }
    }
  }
  const avgPathLength = distPairs > 0 ? distSum / distPairs : 0;

  const hist = new Array<number>(11).fill(0);
  let maxDegree = 0;
  for (const u of surviving) {
    const d = (survAdj.get(u) || []).length;
    maxDegree = Math.max(maxDegree, d);
    hist[Math.min(10, d)]++;
  }

  const nodes: TopoNode[] = Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    const rad = params.model === "barabasi_albert" && adj[i].size >= 6 ? 0.62 : 1.0;
    return {
      id: i,
      x: rad * Math.cos(angle),
      y: rad * Math.sin(angle),
      degree: (survAdj.get(i) || []).length,
      removed: removed.has(i),
      inGiant: giant.has(i),
    };
  });

  const edges: [number, number][] = [];
  for (const u of surviving) {
    for (const v of survAdj.get(u) || []) {
      if (u < v) edges.push([u, v]);
    }
  }

  return { nodes, edges, avgClustering, avgPathLength, giantComponentPct, maxDegree, degreeHist: hist };
}

export function runSitePercolation(pOpen: number, gridSize = 18, seed = 11): {
  grid: number[];
  spanningCluster: boolean;
  giantFraction: number;
  clusterCount: number;
} {
  const rng = createSeededPrng(seed);
  const sz = gridSize;
  const open = Array.from({ length: sz * sz }, () => (rng() < pOpen ? 1 : 0));
  const labels = new Int32Array(sz * sz).fill(-1);

  let cid = 0;
  let spanningCluster = false;
  let largestCid = -1;
  let largestSz = 0;

  for (let idx = 0; idx < sz * sz; idx++) {
    if (open[idx] === 0 || labels[idx] !== -1) continue;
    const q = [idx];
    labels[idx] = cid;
    let count = 0;
    let minR = sz;
    let maxR = -1;
    while (q.length > 0) {
      const cur = q.shift()!;
      count++;
      const r = Math.floor(cur / sz);
      const c = cur % sz;
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < sz && nc >= 0 && nc < sz) {
          const nidx = nr * sz + nc;
          if (open[nidx] === 1 && labels[nidx] === -1) {
            labels[nidx] = cid;
            q.push(nidx);
          }
        }
      }
    }
    if (minR === 0 && maxR === sz - 1) spanningCluster = true;
    if (count > largestSz) {
      largestSz = count;
      largestCid = cid;
    }
    cid++;
  }

  const grid = open.map((o, i) => (o === 0 ? 0 : labels[i] === largestCid ? 2 : 1));
  return {
    grid,
    spanningCluster,
    giantFraction: largestSz / (sz * sz),
    clusterCount: cid,
  };
}

export function stepKuramotoPhases(
  thetas: Float64Array<ArrayBufferLike>,
  omegas: Float64Array<ArrayBufferLike>,
  couplingK: number,
  dt = 0.08
): { next: Float64Array<ArrayBuffer>; orderR: number; meanPsi: number } {
  const n = thetas.length;
  let cx = 0;
  let sx = 0;
  for (let i = 0; i < n; i++) {
    cx += Math.cos(thetas[i]);
    sx += Math.sin(thetas[i]);
  }
  cx /= n;
  sx /= n;
  const r = Math.hypot(cx, sx);
  const psi = Math.atan2(sx, cx);
  const next = new Float64Array(n);
  const twoPi = Math.PI * 2;
  for (let i = 0; i < n; i++) {
    let val = thetas[i] + dt * (omegas[i] + couplingK * r * Math.sin(psi - thetas[i]));
    val = ((val % twoPi) + twoPi) % twoPi;
    next[i] = val;
  }
  return { next, orderR: r, meanPsi: psi };
}

export function simulateKuramotoOrder(
  couplingK: number,
  freqSpread: number,
  nOsc = 32,
  steps = 120,
  seed = 5
): { orderR: number; criticalKc: number; isSynced: boolean; rHistory: { t: number; r: number }[] } {
  const rng = createSeededPrng(seed);
  const nextGauss = (std: number) => {
    const u1 = Math.max(1e-7, rng());
    const u2 = rng();
    return std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  const omegas = new Float64Array(nOsc);
  let sum = 0;
  for (let i = 0; i < nOsc; i++) {
    omegas[i] = nextGauss(freqSpread);
    sum += omegas[i];
  }
  const mean = sum / nOsc;
  for (let i = 0; i < nOsc; i++) omegas[i] -= mean;

  let thetas = new Float64Array(nOsc);
  for (let i = 0; i < nOsc; i++) thetas[i] = rng() * Math.PI * 2;

  const rHistory: { t: number; r: number }[] = [];
  let lastR = 0;
  const dt = 0.08;
  for (let s = 0; s < steps; s++) {
    const res = stepKuramotoPhases(thetas, omegas, couplingK, dt);
    thetas = res.next;
    lastR = res.orderR;
    if (s % Math.max(1, Math.floor(steps / 30)) === 0 || s === steps - 1) {
      rHistory.push({ t: Number((s * dt).toFixed(2)), r: res.orderR });
    }
  }
  const criticalKc = Math.sqrt(8 / Math.PI) * freqSpread;
  return { orderR: lastR, criticalKc, isSynced: lastR >= 0.65, rHistory };
}

export function stepIsingLattice(
  spins: Int8Array,
  size: number,
  temperature: number,
  rng: () => number
): number {
  let sumS = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const idx = r * size + c;
      const s = spins[idx];
      const nbrSum =
        spins[((r + 1) % size) * size + c] +
        spins[((r - 1 + size) % size) * size + c] +
        spins[r * size + ((c + 1) % size)] +
        spins[r * size + ((c - 1 + size) % size)];
      const dE = 2 * s * nbrSum;
      if (dE <= 0 || rng() < Math.exp(-dE / Math.max(0.2, temperature))) {
        spins[idx] = -s as 1 | -1;
      }
    }
  }
  for (let i = 0; i < spins.length; i++) sumS += spins[i];
  return Math.abs(sumS) / spins.length;
}

export function computePageRankPower(damping = 0.85, hubBoost = false): {
  labels: string[];
  scores: number[];
  edges: [number, number][];
} {
  const labels = ["Home Hub", "Physics", "Networks", "Biology", "ML Papers", "Wiki Index", "Blog A", "Leaf Note"];
  const n = labels.length;
  const edges: [number, number][] = [
    [0, 1], [0, 2], [0, 5],
    [1, 0], [1, 2],
    [2, 0], [2, 4], [2, 5],
    [3, 2], [3, 5],
    [4, 2], [4, 0],
    [5, 0], [5, 1], [5, 3],
    [6, 0], [6, 4],
    [7, 2],
  ];
  if (hubBoost) edges.push([1, 4], [5, 4], [3, 4]);

  const out: number[][] = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) out[u].push(v);

  let ranks = new Array<number>(n).fill(1 / n);
  for (let iter = 0; iter < 32; iter++) {
    const nxt = new Array<number>(n).fill((1 - damping) / n);
    let dangling = 0;
    for (let i = 0; i < n; i++) {
      if (out[i].length === 0) dangling += ranks[i];
      else {
        const share = (damping * ranks[i]) / out[i].length;
        for (const v of out[i]) nxt[v] += share;
      }
    }
    if (dangling > 0) {
      const ds = (damping * dangling) / n;
      for (let j = 0; j < n; j++) nxt[j] += ds;
    }
    ranks = nxt;
  }
  return { labels, scores: ranks, edges };
}
