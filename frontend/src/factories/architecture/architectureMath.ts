/**
 * Pure TypeScript structural statics, Braess traffic, Passive Solar & Seismic TMD kernels (architecture).
 * Matches backend engine.py bit-for-bit; zero DOM/network side effects; tested in Node tests/architecture.test.ts.
 */

export function evaluateWarrenTruss(params: {
  loadKn?: number;
  trussHeightM?: number;
  loadPos?: "left" | "center" | "right";
  capacityKn?: number;
}) {
  const p = Math.max(10, Math.min(250, params.loadKn ?? 120));
  const h = Math.max(1.5, Math.min(6.0, params.trussHeightM ?? 3.5));
  const cap = Math.max(40, Math.min(300, params.capacityKn ?? 160));
  const pos: "left" | "center" | "right" =
    params.loadPos === "left" || params.loadPos === "right" ? params.loadPos : "center";

  const p1 = pos === "left" ? p : pos === "right" ? 0 : p * 0.5;
  const p2 = pos === "right" ? p : pos === "left" ? 0 : p * 0.5;

  const ra = (2 * p1 + p2) / 3;
  const rb = (p1 + 2 * p2) / 3;
  const lDiag = Math.hypot(2.0, h);
  const sinT = h / lDiag;
  const cosT = 2.0 / lDiag;

  const f5 = -ra / sinT;
  const f0 = -f5 * cosT;
  const f6 = -f5;
  const f3 = (f5 - f6) * cosT;
  const f7 = (p1 - ra) / sinT;
  const f1 = f0 + (f6 - f7) * cosT;
  const f8 = -f7;
  const f4 = f3 + (f7 - f8) * cosT;
  const f9 = rb / sinT;
  const f2 = rb * (2.0 / h);
  const f10 = -rb / sinT;

  const nodes = [
    { id: 0, x: 0.0, y: 0.0, support: "pin", load_kn: 0.0 },
    { id: 1, x: 4.0, y: 0.0, support: "none", load_kn: Number(p1.toFixed(1)) },
    { id: 2, x: 8.0, y: 0.0, support: "none", load_kn: Number(p2.toFixed(1)) },
    { id: 3, x: 12.0, y: 0.0, support: "roller", load_kn: 0.0 },
    { id: 4, x: 2.0, y: Number(h.toFixed(2)), support: "none", load_kn: 0.0 },
    { id: 5, x: 6.0, y: Number(h.toFixed(2)), support: "none", load_kn: 0.0 },
    { id: 6, x: 10.0, y: Number(h.toFixed(2)), support: "none", load_kn: 0.0 },
  ];

  const spec: [string, number, number, string, number][] = [
    ["M0", 0, 1, "bottom_chord", f0],
    ["M1", 1, 2, "bottom_chord", f1],
    ["M2", 2, 3, "bottom_chord", f2],
    ["M3", 4, 5, "top_chord", f3],
    ["M4", 5, 6, "top_chord", f4],
    ["M5", 0, 4, "diagonal", f5],
    ["M6", 4, 1, "diagonal", f6],
    ["M7", 1, 5, "diagonal", f7],
    ["M8", 5, 2, "diagonal", f8],
    ["M9", 2, 6, "diagonal", f9],
    ["M10", 6, 3, "diagonal", f10],
  ];

  let maxAbs = 0;
  let overloadedCount = 0;
  const members = spec.map(([id, u, v, group, fval]) => {
    const af = Math.abs(fval);
    if (af > maxAbs) maxAbs = af;
    const state: "tension" | "compression" | "zero" =
      af < 0.05 ? "zero" : fval > 0 ? "tension" : "compression";
    const utilization_pct = Number(((af / cap) * 100).toFixed(1));
    const overloaded = af > cap;
    if (overloaded) overloadedCount += 1;
    return {
      id,
      u,
      v,
      group,
      force_kn: Number(fval.toFixed(1)),
      state,
      utilization_pct,
      overloaded,
    };
  });

  const factorOfSafety = Number((cap / Math.max(1e-6, maxAbs)).toFixed(2));
  return {
    loadKn: Number(p.toFixed(1)),
    trussHeightM: Number(h.toFixed(2)),
    loadPos: pos,
    capacityKn: Number(cap.toFixed(1)),
    reactionLeftKn: Number(ra.toFixed(1)),
    reactionRightKn: Number(rb.toFixed(1)),
    maxAbsForceKn: Number(maxAbs.toFixed(1)),
    factorOfSafety,
    overloadedCount,
    nodes,
    members,
  };
}

export function evaluateBraessTraffic(params: {
  shortcutOpen?: boolean;
  shortcutDelay?: number;
  demandScale?: number;
}) {
  const open = params.shortcutOpen ?? true;
  const d = Math.max(0.0, Math.min(35.0, params.shortcutDelay ?? 0.0));
  const scale = Math.max(0.5, Math.min(1.5, params.demandScale ?? 1.0));
  const cVal = 45.0 * scale;
  const closedCommute = 45.0 + 0.5 * cVal;

  const eqAt = (isOpen: boolean, delayVal: number): [number, number] => {
    if (!isOpen) return [closedCommute, 0.0];
    const zRaw = (45.0 - 0.5 * cVal - delayVal) / (0.5 * cVal);
    const zVal = Math.max(0.0, Math.min(1.0, zRaw));
    const eqT = zVal >= 1.0 ? cVal * (1.0 + zVal) + delayVal : 45.0 + 0.5 * cVal * (1.0 + zVal);
    return [eqT, zVal];
  };

  const [eqCommute, z] = eqAt(open, d);
  const delta = Number((eqCommute - closedCommute).toFixed(2));
  const paradoxActive = delta > 0.1;
  const priceOfAnarchy = Number((eqCommute / Math.min(closedCommute, eqCommute)).toFixed(3));
  const topShare = Number(((1.0 - z) * 0.5).toFixed(3));
  const bottomShare = Number(((1.0 - z) * 0.5).toFixed(3));

  const tollCurve = [];
  for (let td = 0; td <= 34; td += 2) {
    const [tEq, tZ] = eqAt(true, td);
    tollCurve.push({
      toll_min: td,
      commute_min: Number(tEq.toFixed(1)),
      shortcut_pct: Number((tZ * 100).toFixed(1)),
    });
  }

  return {
    shortcutOpen: open,
    shortcutDelay: Number(d.toFixed(1)),
    demandScale: Number(scale.toFixed(2)),
    closedCommuteMin: Number(closedCommute.toFixed(1)),
    eqCommuteMin: Number(eqCommute.toFixed(1)),
    deltaMin: Number(delta.toFixed(1)),
    paradoxActive,
    priceOfAnarchy,
    shortcutShare: Number(z.toFixed(3)),
    topShare,
    bottomShare,
    edgeFlows: {
      s_a: Number(((1.0 + z) * 0.5).toFixed(3)),
      a_e: Number(((1.0 - z) * 0.5).toFixed(3)),
      s_b: Number(((1.0 - z) * 0.5).toFixed(3)),
      b_e: Number(((1.0 + z) * 0.5).toFixed(3)),
      a_b: Number(z.toFixed(3)),
    },
    tollCurve,
  };
}

export function evaluatePassiveSolar(params: {
  season?: "winter" | "summer";
  overhangM?: number;
  thermalMass?: number;
  rValue?: number;
}) {
  const sea: "winter" | "summer" = params.season === "summer" ? "summer" : "winter";
  const ov = Math.max(0.0, Math.min(2.0, params.overhangM ?? 1.0));
  const mass = Math.max(0.5, Math.min(4.0, params.thermalMass ?? 3.0));
  const rval = Math.max(5.0, Math.min(40.0, params.rValue ?? 32.0));

  const altDeg = sea === "summer" ? 73.0 : 27.0;
  const tMean = sea === "summer" ? 25.5 : 4.0;
  const tAmp = sea === "summer" ? 7.5 : 5.0;
  const sunPeak = sea === "summer" ? 4.8 : 4.1;

  const shadeM = ov * Math.tan((altDeg * Math.PI) / 180.0);
  const fSun = Math.max(0.0, Math.min(1.0, 1.0 - shadeM / 2.0));
  const cCap = 2.4 * mass;
  const rEff = rval / 2.2;
  let tempIn = 21.0;
  const dt = 0.25;

  const hourly: { hour: number; t_out: number; t_in: number; solar_kw: number }[] = [];
  for (let step = 0; step < 4 * 96; step++) {
    const hr = (step * dt) % 24.0;
    const tOut = tMean - tAmp * Math.cos((2.0 * Math.PI * (hr - 3.0)) / 24.0);
    const qSol = hr >= 6.0 && hr <= 18.0 ? sunPeak * Math.sin((Math.PI * (hr - 6.0)) / 12.0) : 0.0;
    const qInt = 0.45;
    const qVent =
      sea === "summer" && (hr >= 22.0 || hr <= 6.0) && tOut < tempIn ? (tOut - tempIn) * 0.45 : 0.0;
    const dTemp = (qSol * fSun + qInt + qVent + (tOut - tempIn) / rEff) / cCap;
    tempIn += dTemp * dt;
    if (step >= 4 * 72 && step % 4 === 0) {
      hourly.push({
        hour: Math.floor(hr),
        t_out: Number(tOut.toFixed(1)),
        t_in: Number(tempIn.toFixed(1)),
        solar_kw: Number((qSol * fSun).toFixed(2)),
      });
    }
  }

  const inVals = hourly.map((p) => p.t_in);
  const minIndoorC = Math.min(...inVals);
  const maxIndoorC = Math.max(...inVals);
  const dailySwingC = Number((maxIndoorC - minIndoorC).toFixed(1));
  const comfortHours = inVals.filter((v) => v >= 18.5 && v <= 25.5).length;
  const sunlitPct = Number((fSun * 100.0).toFixed(1));

  return {
    season: sea,
    overhangM: Number(ov.toFixed(2)),
    thermalMass: Number(mass.toFixed(2)),
    rValue: Number(rval.toFixed(1)),
    solarAltDeg: altDeg,
    sunlitPct,
    comfortHours,
    minIndoorC,
    maxIndoorC,
    dailySwingC,
    hourly,
  };
}

function modalAmp(
  freqHz: number,
  mu: number,
  gam: number,
  z2: number,
  baseIsolated: boolean
): number {
  const f1 = baseIsolated ? 0.10 : 0.25;
  const w1 = 2.0 * Math.PI * f1;
  const m1 = 1.0;
  const k1 = w1 * w1;
  const c1 = 2.0 * 0.02 * w1;
  const m2 = mu;
  const w2 = gam * w1;
  const k2 = m2 * w2 * w2;
  const c2 = 2.0 * z2 * m2 * w2;
  const w = 2.0 * Math.PI * freqHz;

  if (mu <= 1e-6) {
    return k1 / Math.hypot(k1 - m1 * w * w, w * c1);
  }

  const z11r = k1 + k2 - m1 * w * w;
  const z11i = w * (c1 + c2);
  const z12r = -k2;
  const z12i = -w * c2;
  const z22r = k2 - m2 * w * w;
  const z22i = w * c2;

  // det = z11*z22 - z12^2
  const detr = z11r * z22r - z11i * z22i - (z12r * z12r - z12i * z12i);
  const deti = z11r * z22i + z11i * z22r - 2 * z12r * z12i;

  // num = m1*z22 - z12*m2
  const numr = m1 * z22r - z12r * m2;
  const numi = m1 * z22i - z12i * m2;

  const absX1 = Math.hypot(numr, numi) / Math.hypot(detr, deti);
  return k1 * absX1;
}

export function evaluateSeismicDamper(params: {
  tmdMassRatio?: number;
  tmdTuning?: number;
  tmdDamping?: number;
  quakeFreqHz?: number;
  baseIsolated?: boolean;
}) {
  const mu = Math.max(0.0, Math.min(0.12, params.tmdMassRatio ?? 0.05));
  const gam = Math.max(0.6, Math.min(1.4, params.tmdTuning ?? 0.95));
  const z2 = Math.max(0.02, Math.min(0.35, params.tmdDamping ?? 0.14));
  const fq = Math.max(0.05, Math.min(0.60, params.quakeFreqHz ?? 0.25));
  const iso = params.baseIsolated ?? false;

  const quakeAmp = Number(modalAmp(fq, mu, gam, z2, iso).toFixed(2));
  const bareQuakeAmp = Number(modalAmp(fq, 0.0, 0.95, 0.14, false).toFixed(2));
  const swayReductionPct = Number(
    Math.max(0.0, (1.0 - quakeAmp / Math.max(0.01, bareQuakeAmp)) * 100.0).toFixed(1)
  );
  let peakRaw = 0;
  for (let i = 0; i < 56; i++) {
    const val = modalAmp(0.05 + i * 0.01, mu, gam, z2, iso);
    if (val > peakRaw) peakRaw = val;
  }
  const peakAmp = Number(peakRaw.toFixed(2));
  const collapseRisk = quakeAmp >= 12.0;

  const spectrum = Array.from({ length: 51 }, (_, i) => {
    const fPt = Number((0.05 + i * 0.01).toFixed(2));
    return {
      freq_hz: fPt,
      amp: Number(modalAmp(fPt, mu, gam, z2, iso).toFixed(2)),
      bare_amp: Number(modalAmp(fPt, 0.0, 0.95, 0.14, false).toFixed(2)),
    };
  });

  return {
    tmdMassRatio: Number(mu.toFixed(3)),
    tmdTuning: Number(gam.toFixed(2)),
    tmdDamping: Number(z2.toFixed(2)),
    quakeFreqHz: Number(fq.toFixed(2)),
    baseIsolated: iso,
    quakeAmp,
    bareQuakeAmp,
    swayReductionPct,
    peakAmp,
    collapseRisk,
    spectrum,
  };
}
