import type {
  GeometryConicResult,
  GeometrySpatialResult,
  GeometryTriangleResult,
  GeometryUnitCircleResult,
} from "../../core/types";

function clamp(val: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, val));
}

function roundTo(val: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function evaluateUnitCircle({
  angleDeg = 30.0,
  radius = 1.0,
  freq = 1.0,
}: {
  angleDeg?: number;
  radius?: number;
  freq?: number;
}): GeometryUnitCircleResult {
  const ang = clamp(angleDeg, 0.0, 360.0);
  const r = clamp(radius, 0.5, 3.0);
  const f = clamp(freq, 0.5, 3.0);
  const rad = toRadians(ang);

  const cRaw = Math.cos(rad);
  const sRaw = Math.sin(rad);
  const cosV = roundTo(cRaw, 4);
  const sinV = roundTo(sRaw, 4);
  const tanV = Math.abs(cRaw) < 1e-4 ? null : roundTo(Math.tan(rad), 3);

  const angMod = ((ang % 360.0) + 360.0) % 360.0;
  let quad = "Q4";
  if (Math.abs(angMod % 90.0) < 1e-6) quad = "Axis";
  else if (angMod < 90.0) quad = "Q1";
  else if (angMod < 180.0) quad = "Q2";
  else if (angMod < 270.0) quad = "Q3";

  const wave: { deg: number; sin_val: number; cos_val: number }[] = [];
  for (let k = 0; k < 37; k += 1) {
    const d = k * 10.0;
    const dr = toRadians(d);
    wave.push({
      deg: d,
      sin_val: roundTo(r * Math.sin(f * dr), 3),
      cos_val: roundTo(r * Math.cos(f * dr), 3),
    });
  }

  return {
    angle_deg: roundTo(ang, 1),
    radius: roundTo(r, 2),
    freq: roundTo(f, 2),
    radians: roundTo(rad, 4),
    cos_val: cosV,
    sin_val: sinV,
    tan_val: tanV,
    x: roundTo(r * cRaw, 3),
    y: roundTo(r * sRaw, 3),
    quadrant: quad,
    arc_length: roundTo(r * rad, 3),
    pythagorean_check: roundTo(cosV * cosV + sinV * sinV, 4),
    wave,
    summary: `Unit Circle (θ=${ang.toFixed(1)}°, r=${r.toFixed(2)}, freq=${f.toFixed(1)}x): cos=${cosV.toFixed(3)}, sin=${sinV.toFixed(3)} (${quad}), arc=${roundTo(r * rad, 2)}.`,
  };
}

export function evaluateTriangle({
  sideA = 3.0,
  sideB = 4.0,
  angleCDeg = 90.0,
}: {
  sideA?: number;
  sideB?: number;
  angleCDeg?: number;
}): GeometryTriangleResult {
  const a = clamp(sideA, 1.0, 12.0);
  const b = clamp(sideB, 1.0, 12.0);
  const angC = clamp(angleCDeg, 10.0, 165.0);
  const cRad = toRadians(angC);

  const cSq = a * a + b * b - 2.0 * a * b * Math.cos(cRad);
  const sideC = Math.sqrt(Math.max(1e-6, cSq));
  const cosA = clamp((b * b + sideC * sideC - a * a) / (2.0 * b * sideC), -1.0, 1.0);
  const angA = toDegrees(Math.acos(cosA));
  const angB = 180.0 - angA - angC;

  const area = roundTo(0.5 * a * b * Math.sin(cRad), 2);
  const perim = roundTo(a + b + sideC, 2);
  const pythagDelta = roundTo(sideC * sideC - (a * a + b * b), 2);
  const maxAng = Math.max(angA, angB, angC);

  let classification: GeometryTriangleResult["classification"] = "acute";
  if (Math.abs(maxAng - 90.0) < 0.5) classification = "right";
  else if (maxAng > 90.0) classification = "obtuse";

  return {
    side_a: roundTo(a, 2),
    side_b: roundTo(b, 2),
    angle_c_deg: roundTo(angC, 1),
    side_c: roundTo(sideC, 3),
    angle_a_deg: roundTo(angA, 1),
    angle_b_deg: roundTo(angB, 1),
    area,
    perimeter: perim,
    pythag_delta: pythagDelta,
    classification,
    vertices: [
      { x: 0.0, y: 0.0 },
      { x: roundTo(a, 3), y: 0.0 },
      { x: roundTo(b * Math.cos(cRad), 3), y: roundTo(b * Math.sin(cRad), 3) },
    ],
    summary: `Triangle (${a.toFixed(1)}, ${b.toFixed(1)}, ∠C=${angC.toFixed(1)}°): c=${roundTo(sideC, 2)}, area=${area}, class=${classification} (Δpythag=${pythagDelta}).`,
  };
}

export function evaluateConic({
  eccentricity = 0.65,
  semiLatus = 3.0,
}: {
  eccentricity?: number;
  semiLatus?: number;
}): GeometryConicResult {
  const e = clamp(eccentricity, 0.0, 2.2);
  const p = clamp(semiLatus, 1.0, 6.0);

  let ctype: GeometryConicResult["conic_type"] = "hyperbola";
  if (e < 0.03) ctype = "circle";
  else if (e < 0.99) ctype = "ellipse";
  else if (e <= 1.01) ctype = "parabola";

  const bound = e < 0.99;
  const peri = roundTo(p / (1.0 + e), 2);
  const apo = bound ? roundTo(p / (1.0 - e), 2) : null;
  const denom = Math.abs(1.0 - e * e);
  const semiA = denom > 0.02 ? roundTo(p / denom, 2) : null;
  const semiB = denom > 0.02 ? roundTo(p / Math.sqrt(denom), 2) : null;

  const points: { x: number; y: number }[] = [];
  for (let k = 0; k < 48; k += 1) {
    const th = (2.0 * Math.PI * k) / 48.0;
    const d = 1.0 + e * Math.cos(th);
    if (d > 0.18) {
      const r = Math.min(14.0, p / d);
      const px = clamp(r * Math.cos(th), -12.0, 12.0);
      const py = clamp(r * Math.sin(th), -12.0, 12.0);
      points.push({ x: roundTo(px, 2), y: roundTo(py, 2) });
    }
  }

  return {
    eccentricity: roundTo(e, 2),
    semi_latus: roundTo(p, 2),
    conic_type: ctype,
    bound_orbit: bound,
    periapsis: peri,
    apoapsis: apo,
    semi_major_a: semiA,
    semi_minor_b: semiB,
    points,
    summary: `Conic (e=${e.toFixed(2)}, p=${p.toFixed(1)}): type=${ctype}, r_min=${peri}, r_max=${apo !== null ? apo : "∞"}.`,
  };
}

export function evaluateSpatial3D({
  shape = "cube",
  scaleK = 2.0,
  yawDeg = 35.0,
  pitchDeg = 22.0,
}: {
  shape?: "cube" | "sphere" | "cone" | "pyramid";
  scaleK?: number;
  yawDeg?: number;
  pitchDeg?: number;
}): GeometrySpatialResult {
  const sh: GeometrySpatialResult["shape"] =
    shape === "sphere" || shape === "cone" || shape === "pyramid" ? shape : "cube";
  const k = clamp(scaleK, 0.5, 4.0);
  const yaw = toRadians(clamp(yawDeg, -180.0, 180.0));
  const pitch = toRadians(clamp(pitchDeg, -80.0, 80.0));

  let sa = 6.0 * (k * k);
  let vol = k ** 3;
  const verts: [number, number, number][] = [];
  const edgeIdx: [number, number][] = [];

  if (sh === "sphere") {
    sa = 4.0 * Math.PI * k * k;
    vol = (4.0 / 3.0) * Math.PI * (k ** 3);
    for (let latI = 0; latI < 4; latI += 1) {
      const phi = (-0.5 + (latI + 1) / 5.0) * Math.PI;
      for (let lonI = 0; lonI < 8; lonI += 1) {
        const th = (2.0 * Math.PI * lonI) / 8.0;
        verts.push([k * Math.cos(phi) * Math.cos(th), k * Math.sin(phi), k * Math.cos(phi) * Math.sin(th)]);
        const cur = latI * 8 + lonI;
        const nxt = latI * 8 + ((lonI + 1) % 8);
        edgeIdx.push([cur, nxt]);
        if (latI > 0) edgeIdx.push([(latI - 1) * 8 + lonI, cur]);
      }
    }
  } else if (sh === "cone") {
    sa = Math.PI * k * k * (1.0 + Math.sqrt(5.0));
    vol = (2.0 / 3.0) * Math.PI * (k ** 3);
    for (let i = 0; i < 8; i += 1) {
      verts.push([k * Math.cos((2 * Math.PI * i) / 8.0), -k, k * Math.sin((2 * Math.PI * i) / 8.0)]);
    }
    verts.push([0.0, k, 0.0]);
    for (let i = 0; i < 8; i += 1) edgeIdx.push([i, (i + 1) % 8]);
    for (let i = 0; i < 8; i += 1) edgeIdx.push([i, 8]);
  } else if (sh === "pyramid") {
    sa = k * k * (1.0 + 2.0 * Math.sqrt(1.25));
    vol = (1.0 / 3.0) * (k ** 3);
    const h = k * 0.65;
    verts.push([-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], [0.0, h * 1.4, 0.0]);
    edgeIdx.push([0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]);
  } else {
    const h = k * 0.55;
    verts.push(
      [-h, -h, -h],
      [h, -h, -h],
      [h, h, -h],
      [-h, h, -h],
      [-h, -h, h],
      [h, -h, h],
      [h, h, h],
      [-h, h, h]
    );
    edgeIdx.push(
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7]
    );
  }

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  const proj = (pt: [number, number, number]): [number, number] => {
    const [x0, y0, z0] = pt;
    const x1 = x0 * cy + z0 * sy;
    const z1 = -x0 * sy + z0 * cy;
    const y2 = y0 * cp - z1 * sp;
    return [roundTo(155.0 + x1 * 22.0, 1), roundTo(98.0 - y2 * 22.0, 1)];
  };

  const projPts = verts.map(proj);
  const edges = edgeIdx.map(([u, v]) => ({
    x1: projPts[u][0],
    y1: projPts[u][1],
    x2: projPts[v][0],
    y2: projPts[v][1],
  }));

  const titleShape = sh.charAt(0).toUpperCase() + sh.slice(1);
  return {
    shape: sh,
    scale_k: roundTo(k, 2),
    yaw_deg: roundTo(toDegrees(yaw), 1),
    pitch_deg: roundTo(toDegrees(pitch), 1),
    surface_area: roundTo(sa, 2),
    volume: roundTo(vol, 2),
    area_multiplier: roundTo(k * k, 2),
    volume_multiplier: roundTo(k ** 3, 2),
    sa_to_vol_ratio: roundTo(sa / Math.max(1e-6, vol), 3),
    projected_edges: edges,
    summary: `3D ${titleShape} (k=${k.toFixed(2)}x): Area=${sa.toFixed(1)} (${(k * k).toFixed(2)}x), Vol=${vol.toFixed(1)} (${(k ** 3).toFixed(2)}x), SA/V=${roundTo(sa / Math.max(1e-6, vol), 2)}.`,
  };
}
