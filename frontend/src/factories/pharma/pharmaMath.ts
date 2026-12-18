import type {
  PharmaImmunityResult,
  PharmaPkResult,
  PharmaReceptorResult,
  PharmaResistanceResult,
} from "../../core/types";

const round1 = (x: number) => Math.round(x * 10) / 10;
const round2 = (x: number) => Math.round(x * 100) / 100;

export function evaluatePkDosing({
  doseMg = 100,
  intervalH = 8,
  halfLifeH = 8,
  loadingMult = 1,
  clearanceScale = 1,
}: {
  doseMg?: number;
  intervalH?: number;
  halfLifeH?: number;
  loadingMult?: number;
  clearanceScale?: number;
} = {}): PharmaPkResult {
  const dose = Math.max(20, Math.min(250, doseMg));
  const tau = Math.max(4, Math.min(24, intervalH));
  const tHalf = Math.max(2, Math.min(24, halfLifeH));
  const loadM = Math.max(1, Math.min(3, loadingMult));
  const cl = Math.max(0.25, Math.min(1.5, clearanceScale));

  const vd = 10.0;
  const mec = 12.0;
  const mtc = 25.0;
  const ke = (Math.LN2 / tHalf) * cl;
  let c = 0.0;
  const dt = 0.5;
  const pts: { hour: number; conc: number }[] = [];
  const profile: { hour: number; conc: number }[] = [];
  const steps = Math.trunc(72.0 / dt);

  for (let step = 0; step <= steps; step++) {
    const t = step * dt;
    if (Math.abs(t % tau) < 1e-6) {
      const dAdd = step === 0 ? dose * loadM : dose;
      c += dAdd / vd;
    }
    const val = round2(c);
    pts.push({ hour: t, conc: val });
    if (step % 2 === 0) profile.push({ hour: t, conc: val });
    c *= Math.exp(-ke * dt);
  }

  const allVals = pts.map((p) => p.conc);
  const lateVals = pts.filter((p) => p.hour >= 36.0).map((p) => p.conc);
  const peakConc = round1(Math.max(...allVals));
  const troughSs = round1(Math.min(...lateVals));
  const ssAvg = round1(lateVals.reduce((acc, v) => acc + v, 0) / lateVals.length);
  const timeToMec = pts.find((p) => p.conc >= mec)?.hour ?? null;
  const inWindowH = round1(allVals.filter((v) => v >= mec && v <= mtc).length * dt);
  const toxicH = round1(allVals.filter((v) => v > mtc).length * dt);

  const status: PharmaPkResult["status"] =
    toxicH > 0 ? "toxic_accumulation" : inWindowH === 0 ? "subtherapeutic" : "therapeutic";

  return {
    dose_mg: round1(dose),
    interval_h: round1(tau),
    half_life_h: round1(tHalf),
    loading_mult: round2(loadM),
    clearance_scale: round2(cl),
    mec_mg_l: mec,
    mtc_mg_l: mtc,
    peak_conc: peakConc,
    trough_ss: troughSs,
    ss_avg: ssAvg,
    time_to_mec_h: timeToMec,
    in_window_h: inWindowH,
    toxic_h: toxicH,
    status,
    profile,
    summary: `PK (${dose.toFixed(0)} mg q${tau.toFixed(0)}h, t1/2=${tHalf.toFixed(1)}h, load=${loadM.toFixed(1)}x, CL=${cl.toFixed(2)}x): peak=${peakConc} mg/L, in-window=${inWindowH}h, toxic=${toxicH}h (${status}).`,
  };
}

export function evaluateReceptorPd({
  mode = "full_agonist",
  inhibitorConc = 0,
  hillN = 1.5,
}: {
  mode?: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist";
  inhibitorConc?: number;
  hillN?: number;
} = {}): PharmaReceptorResult {
  const m =
    mode === "competitive" || mode === "noncompetitive" || mode === "partial_agonist" ? mode : "full_agonist";
  const inh = Math.max(0, Math.min(80, inhibitorConc));
  const n = Math.max(0.5, Math.min(3.0, hillN));
  const ec50Base = 10.0;
  const ki = 10.0;

  let ec50 = ec50Base;
  let emax = 100.0;
  let surmountable = true;

  if (m === "competitive") {
    ec50 = ec50Base * (1 + inh / ki);
    emax = 100.0;
    surmountable = true;
  } else if (m === "noncompetitive") {
    ec50 = ec50Base;
    emax = 100.0 / (1 + inh / ki);
    surmountable = false;
  } else if (m === "partial_agonist") {
    ec50 = ec50Base;
    emax = 55.0;
    surmountable = false;
  }

  const hill = (cVal: number, eMax: number, ec: number) =>
    (eMax * Math.pow(cVal, n)) / (Math.pow(ec, n) + Math.pow(cVal, n));

  const curve: PharmaReceptorResult["curve"] = [];
  for (let idx = 0; idx < 25; idx++) {
    const logC = round1(-1.0 + idx * 0.2);
    const conc = Math.pow(10, logC);
    curve.push({
      log_c: logC,
      conc_nm: round2(conc),
      effect: round1(hill(conc, emax, ec50)),
      baseline_effect: round1(hill(conc, 100.0, ec50Base)),
    });
  }

  const eff10 = round1(hill(10.0, emax, ec50));
  const eff1000 = round1(hill(1000.0, emax, ec50));

  return {
    mode: m,
    inhibitor_conc: round1(inh),
    hill_n: round2(n),
    ec50_nm: round1(ec50),
    emax_pct: round1(emax),
    fold_shift: round2(ec50 / ec50Base),
    surmountable,
    effect_at_10nm: eff10,
    effect_at_1000nm: eff1000,
    curve,
    summary: `Hill PD (${m}, [I]=${inh.toFixed(1)} nM, n=${n.toFixed(1)}): EC50=${ec50.toFixed(1)} nM (${round2(ec50 / ec50Base)}x), Emax=${emax.toFixed(1)}%.`,
  };
}

export function evaluateAdaptiveImmunity({
  memoryPrimed = false,
  immuneStrength = 1.0,
  virulenceRate = 0.85,
}: {
  memoryPrimed?: boolean;
  immuneStrength?: number;
  virulenceRate?: number;
} = {}): PharmaImmunityResult {
  const mem = Boolean(memoryPrimed);
  const strength = Math.max(0.3, Math.min(1.5, immuneStrength));
  const vir = Math.max(0.4, Math.min(1.5, virulenceRate));

  let pLoad = 5.0;
  let bCells = mem ? 18.0 : 1.0;
  let ab = mem ? 12.0 : 0.2;
  const dt = 0.25;

  let peakP = pLoad;
  let peakA = ab;
  let clearDay: number | null = null;
  const series: PharmaImmunityResult["series"] = [];
  const steps = Math.trunc(24.0 / dt);

  for (let step = 0; step <= steps; step++) {
    const day = step * dt;
    if (pLoad > peakP) peakP = pLoad;
    if (ab > peakA) peakA = ab;
    if (clearDay === null && day >= 1.0 && pLoad < 1.0) clearDay = day;
    if (step % 4 === 0) {
      series.push({
        day: Math.trunc(day),
        pathogen: round2(pLoad),
        b_cells: round2(bCells),
        antibody: round2(ab),
      });
    }
    const dp = vir * pLoad * (1 - pLoad / 120) - 0.14 * ab * pLoad;
    const db = 0.38 * strength * bCells * (pLoad / (pLoad + 8)) * (1 - bCells / 80);
    const da = 0.32 * bCells * (pLoad / (pLoad + 4)) - 0.12 * ab;
    pLoad = Math.max(0, pLoad + dp * dt);
    bCells = Math.max(0.5, bCells + db * dt);
    ab = Math.max(0, ab + da * dt);
  }

  const symptomatic = peakP >= 25.0;
  return {
    memory_primed: mem,
    immune_strength: round2(strength),
    virulence_rate: round2(vir),
    peak_pathogen: round1(peakP),
    peak_antibody: round1(peakA),
    clearance_day: clearDay,
    symptomatic,
    series,
    summary: `Immunity (${mem ? "Memory" : "Naive"}, str=${strength.toFixed(2)}x, vir=${vir.toFixed(2)}): peak pathogen=${peakP.toFixed(1)}, cleared=${clearDay !== null ? `Day ${clearDay.toFixed(2)}` : ">24d"}`,
  };
}

export function evaluateResistanceEvolution({
  antibioticConc = 4.5,
  stopDay = 10,
  comboTherapy = false,
}: {
  antibioticConc?: number;
  stopDay?: number;
  comboTherapy?: boolean;
} = {}): PharmaResistanceResult {
  const conc = Math.max(0, Math.min(15, antibioticConc));
  const stopD = Math.max(1, Math.min(14, Math.trunc(stopDay)));
  const combo = Boolean(comboTherapy);

  const mic = 2.0;
  const mpc = combo ? 3.5 : 8.0;
  let sPop = 95.0;
  let rPop = 0.5;
  const dt = 0.25;
  const series: PharmaResistanceResult["series"] = [];
  const steps = Math.trunc(14.0 / dt);

  for (let step = 0; step <= steps; step++) {
    const day = step * dt;
    if (step % 4 === 0) {
      series.push({
        day: Math.trunc(day),
        sensitive: round2(sPop),
        resistant: round2(rPop),
        total: round2(sPop + rPop),
      });
    }
    if (step === steps) break;
    const cEff = day < stopD ? conc : 0.0;
    const kSMax = combo ? 1.95 : 1.6;
    const killS = (kSMax * (cEff * cEff)) / (cEff * cEff + mic * mic);
    const killR = (1.5 * (cEff * cEff)) / (cEff * cEff + mpc * mpc);
    const tot = sPop + rPop;
    const ds = 0.85 * sPop * (1 - tot / 120) - killS * sPop;
    const dr = 0.72 * rPop * (1 - tot / 120) - killR * rPop + 0.002 * sPop;
    sPop = Math.max(0, sPop + ds * dt);
    rPop = Math.max(0, rPop + dr * dt);
    if (sPop < 0.05) sPop = 0;
    if (rPop < 0.05) rPop = 0;
  }

  const endS = round1(sPop);
  const endR = round1(rPop);
  const endTot = sPop + rPop;
  const rShare = endTot > 0.1 ? round1((rPop / Math.max(1e-6, endTot)) * 100) : 0;
  const cleared = endTot < 0.5;
  const inMsw = !combo && conc > 2.0 && conc < 8.0;

  const outcome: PharmaResistanceResult["outcome"] = cleared
    ? "eradicated"
    : rShare >= 50
      ? "resistant_takeover"
      : "sensitive_relapse";

  return {
    antibiotic_conc: round1(conc),
    stop_day: stopD,
    combo_therapy: combo,
    mic,
    mpc,
    end_sensitive: endS,
    end_resistant: endR,
    resistant_share_pct: rShare,
    cleared,
    in_msw: inMsw,
    outcome,
    series,
    summary: `AMR Dynamics (C=${conc.toFixed(1)} vs MIC=${mic}/MPC=${mpc}, stop=d${stopD}): outcome=${outcome}, resistant=${rShare}%.`,
  };
}
