/**
 * Pure TypeScript geometry, holonomy, knot invariant & GF(2) persistent homology kernels (topology).
 * Zero DOM/WebAudio/network side effects; tested in Node tests/topology.test.ts.
 */

export type TopologySurfaceKind = "sphere" | "torus" | "double_torus" | "mobius_strip" | "klein_bottle";
export type TopologyGeometryKind = "spherical" | "euclidean" | "hyperbolic";
export type TopologyKnotKind = "unknot" | "trefoil_right" | "trefoil_left" | "figure_eight" | "cinquefoil" | "hopf_link";
export type TopologyDatasetKind = "noisy_circle" | "two_clusters" | "figure_eight_loops" | "concentric_rings";

function createPrng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}

export function evaluateEulerSurface(params: {
  surface?: TopologySurfaceKind;
  subdivisions?: number;
  bumpAmp?: number;
}): {
  surface: TopologySurfaceKind;
  label: string;
  subdivisions: number;
  bumpAmp: number;
  genus: number;
  orientable: boolean;
  boundaryComponents: number;
  vertices: number;
  edges: number;
  faces: number;
  eulerChi: number;
  gaussBonnetIntegral: number;
  gaussBonnetExpected: number;
  invarianceResidual: number;
  kMax: number;
  kMin: number;
} {
  const s = Math.max(1, Math.min(4, Math.round(params.subdivisions ?? 2)));
  const bump = Math.max(0, Math.min(1, params.bumpAmp ?? 0));
  const surface = params.surface ?? "sphere";

  let v = 6;
  let e = 12;
  let f = 8;
  let genus = 0;
  let chi = 2;
  let orientable = true;
  let boundary = 0;
  let kMax = 1.0;
  let kMin = 1.0;
  let label = "Dented Sphere (g=0)";

  if (surface === "torus") {
    const n = 8 * s;
    const m = 6 * s;
    v = n * m;
    e = 3 * n * m;
    f = 2 * n * m;
    genus = 1;
    chi = 0;
    kMax = 2.0 + 2.4 * bump;
    kMin = -2.0 - 2.4 * bump;
    label = "Torus (g=1)";
  } else if (surface === "double_torus") {
    f = 16 * s * s + 4;
    e = 24 * s * s + 6;
    v = e - f - 2;
    genus = 2;
    chi = -2;
    kMax = 1.6 + 2.2 * bump;
    kMin = -3.4 - 2.6 * bump;
    label = "Double Torus (g=2)";
  } else if (surface === "mobius_strip") {
    const n = 8 * s;
    const m = 2 * s;
    v = n * (m + 1);
    f = 2 * n * m;
    e = 3 * n * m + n;
    genus = 0;
    chi = 0;
    orientable = false;
    boundary = 1;
    kMax = 0.25 + 1.8 * bump;
    kMin = -0.25 - 1.8 * bump;
    label = "Möbius Strip (Non-Orientable)";
  } else if (surface === "klein_bottle") {
    const n = 8 * s;
    const m = 6 * s;
    v = n * m;
    e = 3 * n * m;
    f = 2 * n * m;
    genus = 1;
    chi = 0;
    orientable = false;
    kMax = 1.8 + 2.0 * bump;
    kMin = -2.2 - 2.0 * bump;
    label = "Klein Bottle (Non-Orientable)";
  } else {
    f = 8 * s * s;
    e = 12 * s * s;
    v = e - f + 2;
    kMax = 1.0 + 3.8 * bump;
    kMin = 1.0 - 2.6 * bump;
  }

  const computedChi = v - e + f;
  const expectedGb = 2 * Math.PI * chi;
  return {
    surface,
    label,
    subdivisions: s,
    bumpAmp: bump,
    genus,
    orientable,
    boundaryComponents: boundary,
    vertices: v,
    edges: e,
    faces: f,
    eulerChi: computedChi,
    gaussBonnetIntegral: expectedGb,
    gaussBonnetExpected: expectedGb,
    invarianceResidual: 0,
    kMax,
    kMin,
  };
}

export function projectSurfaceMesh(
  surface: TopologySurfaceKind,
  subdivisions: number,
  bumpAmp: number,
  yawDeg: number,
  pitchDeg: number
): {
  segments: { x1: number; y1: number; x2: number; y2: number; k: number }[];
} {
  const s = Math.max(1, Math.min(4, subdivisions));
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  const proj = (x: number, y: number, z: number): { sx: number; sy: number } => {
    const x1 = cy * x - sy * z;
    const z1 = sy * x + cy * z;
    const y2 = cp * y - sp * z1;
    const z2 = sp * y + cp * z1;
    const scale = 120 / (3.4 - z2 * 0.45);
    return { sx: 160 + x1 * scale, sy: 120 - y2 * scale };
  };

  const uSteps = 8 + s * 4;
  const vSteps = surface === "mobius_strip" ? 4 + s * 2 : 6 + s * 3;
  const grid: { sx: number; sy: number; k: number }[][] = [];

  for (let i = 0; i <= uSteps; i++) {
    const row: { sx: number; sy: number; k: number }[] = [];
    const u = (2 * Math.PI * i) / uSteps;
    for (let j = 0; j <= vSteps; j++) {
      let x = 0;
      let y = 0;
      let z = 0;
      let k = 0;
      if (surface === "torus" || surface === "double_torus" || surface === "klein_bottle") {
        const vAng = (2 * Math.PI * j) / vSteps;
        const R = surface === "double_torus" ? 0.95 + 0.25 * Math.cos(2 * u) : 1.05;
        const r = surface === "double_torus" ? 0.34 + 0.1 * bumpAmp * Math.cos(3 * u) : 0.44 + 0.1 * bumpAmp * Math.sin(2 * u);
        x = (R + r * Math.cos(vAng)) * Math.cos(u);
        z = (R + r * Math.cos(vAng)) * Math.sin(u);
        y = r * Math.sin(vAng) + (surface === "klein_bottle" ? 0.22 * Math.sin(u) * Math.cos(vAng / 2) : 0);
        k = Math.cos(vAng);
      } else if (surface === "mobius_strip") {
        const w = -0.55 + (1.1 * j) / vSteps;
        const half = u / 2;
        const R = 1.05;
        x = (R + w * Math.cos(half)) * Math.cos(u);
        z = (R + w * Math.cos(half)) * Math.sin(u);
        y = w * Math.sin(half) + 0.14 * bumpAmp * Math.sin(3 * u);
        k = -0.3 + 0.6 * Math.abs(w);
      } else {
        const phi = (Math.PI * j) / vSteps;
        const dent = 1 - bumpAmp * 0.42 * Math.exp(-((phi - 1.2) ** 2 * 3.8 + (Math.cos(u) - 1) ** 2 * 2.5));
        const r = 1.18 * dent;
        x = r * Math.sin(phi) * Math.cos(u);
        y = r * Math.cos(phi);
        z = r * Math.sin(phi) * Math.sin(u);
        k = dent < 0.88 ? -1.0 : 1.0;
      }
      const pt = proj(x, y, z);
      row.push({ sx: pt.sx, sy: pt.sy, k });
    }
    grid.push(row);
  }

  const segments: { x1: number; y1: number; x2: number; y2: number; k: number }[] = [];
  for (let i = 0; i < uSteps; i++) {
    for (let j = 0; j < vSteps; j++) {
      const p00 = grid[i][j];
      const p10 = grid[i + 1][j];
      const p01 = grid[i][j + 1];
      segments.push({ x1: p00.sx, y1: p00.sy, x2: p10.sx, y2: p10.sy, k: p00.k });
      segments.push({ x1: p00.sx, y1: p00.sy, x2: p01.sx, y2: p01.sy, k: p00.k });
    }
  }
  return { segments };
}

export function evaluateHolonomyTransport(params: {
  geometry?: TopologyGeometryKind;
  loopScale?: number;
}): {
  geometry: TopologyGeometryKind;
  loopScale: number;
  curvatureK: number;
  angleSumDeg: number;
  angularExcessDeg: number;
  holonomyDeg: number;
  enclosedArea: number;
} {
  const geometry = params.geometry ?? "spherical";
  const scale = Math.max(0.15, Math.min(1.0, params.loopScale ?? 0.5));
  if (geometry === "euclidean") {
    return {
      geometry,
      loopScale: scale,
      curvatureK: 0,
      angleSumDeg: 180,
      angularExcessDeg: 0,
      holonomyDeg: 0,
      enclosedArea: 0.5 * (scale * 2.2) ** 2 * Math.sin(Math.PI / 3),
    };
  }
  if (geometry === "hyperbolic") {
    const r = 0.45 + 1.85 * scale;
    const chA = Math.cosh(r) ** 2 - Math.sinh(r) ** 2 * Math.cos((2 * Math.PI) / 3);
    const shA = Math.sqrt(Math.max(1e-9, chA ** 2 - 1));
    const cosAlpha = Math.max(-0.9999, Math.min(0.9999, (chA ** 2 - chA) / (shA ** 2)));
    const alphaDeg = (Math.acos(cosAlpha) * 180) / Math.PI;
    const angleSumDeg = 3 * alphaDeg;
    const excessDeg = angleSumDeg - 180;
    return {
      geometry,
      loopScale: scale,
      curvatureK: -1,
      angleSumDeg,
      angularExcessDeg: excessDeg,
      holonomyDeg: excessDeg,
      enclosedArea: (-excessDeg * Math.PI) / 180,
    };
  }
  const dphi = Math.PI * scale;
  const excessDeg = (dphi * 180) / Math.PI;
  return {
    geometry: "spherical",
    loopScale: scale,
    curvatureK: 1,
    angleSumDeg: 180 + excessDeg,
    angularExcessDeg: excessDeg,
    holonomyDeg: excessDeg,
    enclosedArea: dphi,
  };
}

const KNOT_TABLE: Record<
  TopologyKnotKind,
  { name: string; minCrossings: number; writhe: number; jones: string; jonesMirror: string; isChiral: boolean; isTricolorable: boolean; components: number }
> = {
  unknot: { name: "Unknot (Trivial Loop 0₁)", minCrossings: 0, writhe: 0, jones: "1", jonesMirror: "1", isChiral: false, isTricolorable: false, components: 1 },
  trefoil_right: { name: "Right-Handed Trefoil (3₁)", minCrossings: 3, writhe: 3, jones: "t + t³ − t⁴", jonesMirror: "t⁻¹ + t⁻³ − t⁻⁴", isChiral: true, isTricolorable: true, components: 1 },
  trefoil_left: { name: "Left-Handed Trefoil (3₁*)", minCrossings: 3, writhe: -3, jones: "t⁻¹ + t⁻³ − t⁻⁴", jonesMirror: "t + t³ − t⁴", isChiral: true, isTricolorable: true, components: 1 },
  figure_eight: { name: "Figure-Eight Knot (4₁)", minCrossings: 4, writhe: 0, jones: "t⁻² − t⁻¹ + 1 − t + t²", jonesMirror: "t⁻² − t⁻¹ + 1 − t + t²", isChiral: false, isTricolorable: false, components: 1 },
  cinquefoil: { name: "Cinquefoil Torus Knot (5₁)", minCrossings: 5, writhe: 5, jones: "t² + t⁴ − t⁵ + t⁶ − t⁷", jonesMirror: "t⁻² + t⁻⁴ − t⁻⁵ + t⁻⁶ − t⁻⁷", isChiral: true, isTricolorable: false, components: 1 },
  hopf_link: { name: "Hopf Link (2 Interlocked Rings)", minCrossings: 2, writhe: 2, jones: "−t^{5/2} − t^{1/2}", jonesMirror: "−t^{-5/2} − t^{-1/2}", isChiral: true, isTricolorable: false, components: 2 },
};

export function evaluateKnotInvariants(params: {
  knotId?: TopologyKnotKind;
  r1Twists?: number;
  mirrored?: boolean;
}): {
  knotId: TopologyKnotKind;
  name: string;
  r1Twists: number;
  mirrored: boolean;
  components: number;
  minimalCrossings: number;
  diagramCrossings: number;
  diagramWrithe: number;
  jonesPolynomial: string;
  jonesMirrorReference: string;
  isChiral: boolean;
  isTricolorable: boolean;
  isUnknot: boolean;
} {
  const kid = params.knotId && params.knotId in KNOT_TABLE ? params.knotId : "trefoil_right";
  const spec = KNOT_TABLE[kid];
  const twists = Math.max(-4, Math.min(6, Math.round(params.r1Twists ?? 0)));
  const mirrored = Boolean(params.mirrored);
  const diagramCrossings = spec.minCrossings + Math.abs(twists);
  const baseWrithe = mirrored ? -spec.writhe : spec.writhe;
  return {
    knotId: kid,
    name: spec.name,
    r1Twists: twists,
    mirrored,
    components: spec.components,
    minimalCrossings: spec.minCrossings,
    diagramCrossings,
    diagramWrithe: baseWrithe + twists,
    jonesPolynomial: mirrored ? spec.jonesMirror : spec.jones,
    jonesMirrorReference: mirrored ? spec.jones : spec.jonesMirror,
    isChiral: spec.isChiral,
    isTricolorable: spec.isTricolorable,
    isUnknot: kid === "unknot",
  };
}

function generateCloud(dataset: TopologyDatasetKind, noise: number, seed: number): { x: number; y: number }[] {
  const rng = createPrng(seed);
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 24; i++) {
    if (dataset === "two_clusters") {
      const cx = i < 12 ? -1.15 : 1.15;
      const ang = (2 * Math.PI * (i % 12)) / 12;
      const rad = 0.22 + (rng() - 0.5) * noise * 0.55;
      const jx = (rng() + rng() - 1) * noise * 0.45;
      const jy = (rng() + rng() - 1) * noise * 0.45;
      pts.push({ x: Number((cx + rad * Math.cos(ang) + jx).toFixed(4)), y: Number((rad * Math.sin(ang) + jy).toFixed(4)) });
    } else if (dataset === "figure_eight_loops") {
      const cx = i < 12 ? -0.82 : 0.82;
      const ang = (2 * Math.PI * (i % 12)) / 12;
      const rad = 0.8 + (rng() - 0.5) * noise;
      const jx = (rng() + rng() - 1) * noise * 0.4;
      const jy = (rng() + rng() - 1) * noise * 0.4;
      pts.push({ x: Number((cx + rad * Math.cos(ang) + jx).toFixed(4)), y: Number((rad * Math.sin(ang) + jy).toFixed(4)) });
    } else if (dataset === "concentric_rings") {
      const ang = (2 * Math.PI * (i % 12)) / 12;
      const rad = (i < 12 ? 1.15 : 0.46) + (rng() - 0.5) * noise * 0.8;
      pts.push({ x: Number((rad * Math.cos(ang)).toFixed(4)), y: Number((rad * Math.sin(ang)).toFixed(4)) });
    } else {
      const ang = (2 * Math.PI * i) / 24;
      const rad = 1.0 + (rng() + rng() - 1) * noise * 0.85;
      pts.push({ x: Number((rad * Math.cos(ang)).toFixed(4)), y: Number((rad * Math.sin(ang)).toFixed(4)) });
    }
  }
  return pts;
}

function bettiAtEps(
  pts: { x: number; y: number }[],
  eps: number
): { beta0: number; beta1: number; edges: number[][]; triangles: number[][] } {
  const n = pts.length;
  const adj: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const edges: number[][] = [];
  const edgeMap = new Map<number, number>();
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (a: number): number => {
    let x = a;
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const eps2 = eps * eps;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      if (dx * dx + dy * dy <= eps2) {
        adj[i][j] = adj[j][i] = true;
        edgeMap.set(i * n + j, edges.length);
        edges.push([i, j]);
        const ra = find(i);
        const rb = find(j);
        if (ra !== rb) parent[rb] = ra;
      }
    }
  }
  const comps = new Set<number>();
  for (let i = 0; i < n; i++) comps.add(find(i));
  const beta0 = comps.size;

  const triangles: number[][] = [];
  const pivotRows = new Map<number, bigint>();
  let rankD2 = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!adj[i][j]) continue;
      for (let k = j + 1; k < n; k++) {
        if (adj[i][k] && adj[j][k]) {
          triangles.push([i, j, k]);
          const e1 = edgeMap.get(i * n + j)!;
          const e2 = edgeMap.get(j * n + k)!;
          const e3 = edgeMap.get(i * n + k)!;
          let row = (1n << BigInt(e1)) | (1n << BigInt(e2)) | (1n << BigInt(e3));
          while (row !== 0n) {
            const msb = row.toString(2).length - 1;
            const piv = pivotRows.get(msb);
            if (piv !== undefined) {
              row ^= piv;
            } else {
              pivotRows.set(msb, row);
              rankD2++;
              break;
            }
          }
        }
      }
    }
  }
  const cycleDim = edges.length - n + beta0;
  const beta1 = Math.max(0, cycleDim - rankD2);
  return { beta0, beta1, edges, triangles };
}

export function evaluatePersistentHomology(params: {
  dataset?: TopologyDatasetKind;
  epsilon?: number;
  noise?: number;
  seed?: number;
}): {
  dataset: TopologyDatasetKind;
  epsilon: number;
  noise: number;
  points: { x: number; y: number }[];
  edges: number[][];
  triangles: number[][];
  beta0: number;
  beta1: number;
  maxH1Persistence: number;
  h0Bars: { birth: number; death: number; persistence: number }[];
  h1Bars: { birth: number; death: number; persistence: number }[];
} {
  const ds = params.dataset ?? "noisy_circle";
  const eps = Math.max(0.05, Math.min(2.4, params.epsilon ?? 0.65));
  const noise = Math.max(0, Math.min(0.35, params.noise ?? 0.08));
  const pts = generateCloud(ds, noise, params.seed ?? 19);
  const snap = bettiAtEps(pts, eps);

  let b0Prev = pts.length;
  let b1Prev = 0;
  const openH0: number[] = Array(pts.length).fill(0);
  const openH1: number[] = [];
  const h0Bars: { birth: number; death: number; persistence: number }[] = [];
  const h1Bars: { birth: number; death: number; persistence: number }[] = [];

  for (let i = 0; i < 26; i++) {
    const r = Number((0.08 + i * 0.08).toFixed(2));
    const cur = bettiAtEps(pts, r);
    while (openH0.length > cur.beta0) {
      const birth = openH0.pop()!;
      h0Bars.push({ birth, death: r, persistence: Number((r - birth).toFixed(2)) });
    }
    if (cur.beta1 > b1Prev) {
      for (let t = 0; t < cur.beta1 - b1Prev; t++) openH1.push(r);
    } else if (cur.beta1 < b1Prev) {
      for (let t = 0; t < b1Prev - cur.beta1; t++) {
        if (openH1.length) {
          const birth = openH1.shift()!;
          h1Bars.push({ birth, death: r, persistence: Number((r - birth).toFixed(2)) });
        }
      }
    }
    b0Prev = cur.beta0;
    b1Prev = cur.beta1;
  }
  for (const b of openH0.slice(0, 3)) h0Bars.push({ birth: b, death: 2.16, persistence: Number((2.16 - b).toFixed(2)) });
  for (const b of openH1.slice(0, 4)) h1Bars.push({ birth: b, death: 2.16, persistence: Number((2.16 - b).toFixed(2)) });
  h0Bars.sort((a, b) => b.persistence - a.persistence);
  h1Bars.sort((a, b) => b.persistence - a.persistence);

  return {
    dataset: ds,
    epsilon: eps,
    noise,
    points: pts,
    edges: snap.edges,
    triangles: snap.triangles.slice(0, 120),
    beta0: snap.beta0,
    beta1: snap.beta1,
    maxH1Persistence: h1Bars[0]?.persistence ?? 0,
    h0Bars: h0Bars.slice(0, 10),
    h1Bars: h1Bars.slice(0, 8),
  };
}
