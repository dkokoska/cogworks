import type { OfflineStoreSelf } from "./selfType";
import {
  buildTopologyGraph,
  computePageRankPower,
  embedded,
  getPlantClosedLoopCoeffs,
  runKalmanSimulation,
  runMcmcSampler,
  runSitePercolation,
  simulateActiveInfMaze,
  simulateKuramotoOrder,
  simulatePidTrajectory,
  solveCausalDag,
  solveDoubleIntegratorLqr,
  solvePolynomialRoots,
  solveTwoLinkIK,
  stepIsingLattice,
} from "./core";

export function makeOfflineStorePart06(_self: () => OfflineStoreSelf) {
  return {
  evaluateMolbioPedigreeOffline(payload?: { mode?: "pedigree" | "linkage"; case_id?: string; guessed_pattern?: string }): import("../../core/types").MolbioPedigreeResult {
    const curr = _self().getMolbioCurriculum();
    if (payload?.mode === "linkage") {
      return { mode: "linkage", total_progeny: 1000, rf_ab_pct: 12, rf_bc_pct: 5, rf_ac_pct: 7, max_cm: 12, gene_order: "A — C — B", middle_gene: "C", outer_genes: ["A", "B"], mid_pos_pct: 56, independent_assortment: false, takeaway: "Offline linkage map preview." };
    }
    const pcase = curr.pedigree_cases.find((c) => c.id === payload?.case_id) || curr.pedigree_cases[0];
    const checked = Boolean(payload?.guessed_pattern);
    return {
      mode: "pedigree",
      case: pcase,
      checked,
      is_correct: checked ? payload?.guessed_pattern === pcase?.correct_pattern : null,
      correct_pattern: pcase?.correct_pattern,
      pattern_label: pcase?.pattern_label,
      rule_outs: pcase?.rule_outs || [],
      recurrence_risk: pcase?.recurrence_risk || "",
    };
  },
  evaluateMolbioMicrobeOffline(payload?: { mode?: "pathogen" | "operon"; organism_id?: string; drug_id?: string; glucose_high?: boolean; lactose_present?: boolean }): import("../../core/types").MolbioMicrobeResult {
    const curr = _self().getMolbioCurriculum();
    if (payload?.mode === "operon") {
      const cap = !(payload?.glucose_high ?? true);
      const rep = !(payload?.lactose_present ?? true);
      return { mode: "operon", glucose_high: payload?.glucose_high, lactose_present: payload?.lactose_present, camp_level: cap ? "HIGH" : "LOW", cap_bound: cap, repressor_bound: rep, transcription_level: rep ? "OFF" : cap ? "MAXIMAL (100%)" : "Low Basal (~15%)", transcription_pct: rep ? 2 : cap ? 100 : 15, explanation: "Offline Lac operon switchboard preview." };
    }
    const org = curr.organisms.find((o) => o.id === payload?.organism_id) || curr.organisms[0];
    const drug = curr.drugs.find((d) => d.id === payload?.drug_id) || curr.drugs[0];
    return { mode: "pathogen", organism: org, drug, efficacy: "Offline Preview", blocked_step_idx: 1, verdict: "Run CogWorks backend for full antimicrobial & viral blockade simulation.", mcat_trap: "" };
  },
  getAlifeCurriculum(): import("../../core/types").AlifeCurriculum {
    const emb = (embedded as Record<string, any>).alife?.curriculum;
    if (emb) return emb as import("../../core/types").AlifeCurriculum;
    return { factory_id: "alife", title: "Artificial Life, Morphogenesis & Emergence", subtitle: "", units: [], labs: [], lenia_presets: [], turing_presets: [], bioelectric_presets: [], evolution_presets: [], quiz_questions: [], rubric_challenges: [], srs_cards: [], landmarks: [], library: [], glossary: [], related_videos: [] };
  },
  evaluateAlifeCaLeniaOffline(payload?: { mode?: "conway" | "lenia"; mu?: number; sigma?: number; kernel_radius?: number; dt?: number; density?: number }): import("../../core/types").AlifeCaLeniaResult {
    const mode = payload?.mode === "conway" ? "conway" : "lenia";
    const mu = Math.max(0.02, Math.min(0.5, payload?.mu ?? 0.15));
    const sigma = Math.max(0.005, Math.min(0.12, payload?.sigma ?? 0.017));
    const dt = Math.max(0.01, Math.min(0.5, payload?.dt ?? 0.1));
    const density = Math.max(0.02, Math.min(0.95, payload?.density ?? 0.25));
    const bandHalf = 1.1774 * sigma;
    const growth_curve = Array.from({ length: 41 }, (_, i) => {
      const u = Number((i * 0.0125).toFixed(4));
      const g = Number((2 * Math.exp(-((u - mu) ** 2) / (2 * sigma * sigma)) - 1).toFixed(4));
      return { u, g };
    });
    const regime = mode === "conway" ? "class_iv_edge_of_chaos" : mu > 0.29 && sigma < 0.025 ? "starvation_extinction" : sigma >= 0.055 ? "runaway_saturation" : "self_sustaining_soliton";
    return {
      mode,
      mu,
      sigma,
      kernel_radius: payload?.kernel_radius ?? 9,
      dt,
      density,
      growth_band_low: Number(Math.max(0, mu - bandHalf).toFixed(4)),
      growth_band_high: Number(Math.min(1, mu + bandHalf).toFixed(4)),
      langton_lambda_est: mode === "conway" ? 0.28 : 0.34,
      regime,
      verdict: mode === "conway" ? "Class IV Edge of Chaos (B3/S23): gliders propagate across local rules." : `Lenia Growth Regime (${regime}): μ=${mu.toFixed(3)}, σ=${sigma.toFixed(3)}.`,
      growth_curve,
    };
  },
  evaluateAlifeTuringOffline(payload?: { feed_f?: number; kill_k?: number; d_u?: number; d_v?: number }): import("../../core/types").AlifeTuringResult {
    const f = payload?.feed_f ?? 0.0367;
    const k = payload?.kill_k ?? 0.0649;
    const du = payload?.d_u ?? 0.16;
    const dv = payload?.d_v ?? 0.08;
    const ratio = Number((du / dv).toFixed(3));
    const disc = Number((1 - (4 * (f + k) ** 2) / f).toFixed(4));
    const active = (disc >= -0.45) && f >= 0.008 && k <= 0.069;
    const regime = !active ? "homogeneous_extinction" : ratio < 1.25 ? "no_diffusion_separation" : Math.abs(f - 0.0367) <= 0.008 ? "mitosis" : k >= 0.063 ? "spots" : f >= 0.045 ? "coral" : "labyrinth";
    return {
      feed_f: f,
      kill_k: k,
      d_u: du,
      d_v: dv,
      diffusion_ratio: ratio,
      discriminant: disc,
      turing_instability: active && ratio >= 1.25,
      steady_u: 0.45,
      steady_v: 0.22,
      wavelength_cells: Number((1.8 * Math.sqrt(dv / Math.max(0.01, f + k))).toFixed(2)),
      regime,
      pattern_label: regime === "mitosis" ? "Cell-Like Mitosis" : `Turing Regime (${regime})`,
      explanation: `Gray–Scott reaction kinetics at f=${f.toFixed(4)}, k=${k.toFixed(4)} with D_u/D_v = ${ratio}.`,
    };
  },
  evaluateAlifeBioelectricOffline(payload?: { cut_position?: number; gap_junction_pct?: number; tail_depolarize?: boolean; second_cut?: boolean; previous_two_headed?: boolean }): import("../../core/types").AlifeBioelectricResult {
    const cutPos = payload?.cut_position ?? 0.5;
    const gjPct = payload?.gap_junction_pct ?? 100;
    const tailDepol = Boolean(payload?.tail_depolarize);
    const secondCut = Boolean(payload?.second_cut) || Boolean(payload?.previous_two_headed);
    const isTwo = secondCut || tailDepol || gjPct < 35;
    const segments = Array.from({ length: 18 }, (_, i) => {
      const dist = Math.min(i, 17 - i) / 8.5;
      const v = isTwo ? -20 - 22 * dist : -20 - (48 * i) / 17;
      return { index: i, v_mem_mv: Number(v.toFixed(1)), role: v >= -32 ? "head_pole" : v <= -56 ? "tail_pole" : "trunk" };
    });
    return {
      cut_position: cutPos,
      gap_junction_pct: gjPct,
      tail_depolarize: tailDepol,
      second_cut: secondCut,
      dna_mutations: 0,
      head_count: isTwo ? 2 : 1,
      anatomy: isTwo ? "two_headed_planarian" : "normal_1head",
      headline: isTwo ? "Two-Headed Planarian Attractor" : "Normal Wild-Type Regeneration",
      explanation: isTwo ? "Altered V_mem attractor compiles a second head with 0% DNA mutations." : "Intact gap-junction voltage gradient guides single-head regeneration.",
      segments,
    };
  },
  evaluateAlifeEvolutionOffline(payload?: { search_mode?: "objective" | "novelty" | "hybrid"; mutation_rate?: number; population_size?: number; selection_pressure?: number; generations?: number }): import("../../core/types").AlifeEvolutionResult {
    const mode = payload?.search_mode || "novelty";
    const mut = payload?.mutation_rate ?? 0.14;
    const escaped = mode !== "objective" && mut < 0.34;
    return {
      search_mode: mode,
      mutation_rate: mut,
      population_size: payload?.population_size ?? 36,
      selection_pressure: payload?.selection_pressure ?? 0.65,
      generations: payload?.generations ?? 28,
      escaped_local_optimum: escaped,
      peak_discovered_gen: escaped ? 11 : null,
      best_fitness: escaped ? 0.99 : 0.62,
      final_diversity: mode === "novelty" ? 0.34 : 0.08,
      verdict: escaped ? "Novelty exploration crossed the valley onto the 1.00 global summit." : "Objective selection stalled near the 0.62 local peak.",
      history: [{ gen: 0, best_fitness: 0.38, mean_fitness: 0.25, diversity: 0.05 }, { gen: 27, best_fitness: escaped ? 0.99 : 0.62, mean_fitness: 0.54, diversity: mode === "novelty" ? 0.34 : 0.08 }],
      final_agents: [],
    };
  },
  checkAlifeQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getAlifeCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getSignalsCurriculum(): import("../../core/types").SignalsCurriculum {
    const emb = (embedded as Record<string, any>).signals?.curriculum;
    if (emb) return emb as import("../../core/types").SignalsCurriculum;
    return {
      factory_id: "signals",
      title: "Signal Processing, DSP & Acoustics",
      subtitle: "",
      units: [],
      labs: [],
      fourier_presets: [],
      nyquist_presets: [],
      filter_presets: [],
      fft2d_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateSignalsFourierOffline(payload?: { harmonics?: number[]; fundamental_hz?: number }): import("../../core/types").SignalsFourierResult {
    const harms = (payload?.harmonics && payload.harmonics.length ? payload.harmonics : [1, 0, 0.33, 0, 0.2, 0, 0.14, 0]).slice(0, 8);
    const f0 = Math.max(40, Math.min(880, payload?.fundamental_hz ?? 220));
    const powerSum = harms.reduce((s, a) => s + 0.5 * a * a, 0);
    const rms = Math.sqrt(Math.max(0, powerSum));
    const h1 = Math.abs(harms[0] ?? 0);
    const higher = harms.slice(1).reduce((s, a) => s + a * a, 0);
    const thd = h1 > 1e-6 ? (Math.sqrt(higher) / h1) * 100 : 0;
    const magSum = harms.reduce((s, a) => s + Math.abs(a), 0);
    const centroid = magSum > 1e-6 ? harms.reduce((s, a, idx) => s + Math.abs(a) * (idx + 1) * f0, 0) / magSum : f0;
    let domIdx = 1;
    let domVal = -1;
    harms.forEach((a, i) => {
      if (Math.abs(a) > domVal) {
        domVal = Math.abs(a);
        domIdx = i + 1;
      }
    });
    const oddE = harms.filter((_, i) => i % 2 === 0).reduce((s, a) => s + a * a, 0);
    const evenE = harms.filter((_, i) => i % 2 === 1).reduce((s, a) => s + a * a, 0);
    return {
      fundamental_hz: f0,
      harmonics: harms,
      rms_power: Number(rms.toFixed(4)),
      time_energy: Number((powerSum * 64).toFixed(3)),
      freq_energy: Number((powerSum * 64).toFixed(3)),
      parseval_diff: 0,
      thd_pct: Number(thd.toFixed(2)),
      spectral_centroid_hz: Number(centroid.toFixed(1)),
      dominant_harmonic: domIdx,
      odd_even_ratio: Number((oddE / Math.max(0.01, evenE)).toFixed(2)),
    };
  },
  evaluateSignalsNyquistOffline(payload?: { signal_hz?: number; sample_rate_hz?: number; anti_alias?: boolean; window_type?: "rectangular" | "hann" | "blackman" }): import("../../core/types").SignalsNyquistResult {
    const fSig = payload?.signal_hz ?? 17;
    const fs = Math.max(2, payload?.sample_rate_hz ?? 20);
    const antiAlias = Boolean(payload?.anti_alias);
    const windowType = payload?.window_type ?? "hann";
    const nyq = fs / 2;
    const isAliased = fSig > nyq;
    const k = Math.round(fSig / fs);
    const aliasHz = Math.abs(fSig - k * fs);
    const winMeta = windowType === "blackman"
      ? { sidelobe: -58, mainlobe: 3, label: "Blackman (−58 dB sidelobes)" }
      : windowType === "hann"
        ? { sidelobe: -31.5, mainlobe: 2, label: "Hann (−31.5 dB sidelobes)" }
        : { sidelobe: -13.3, mainlobe: 1, label: "Rectangular (−13.3 dB sidelobes)" };
    return {
      signal_hz: fSig,
      sample_rate_hz: fs,
      nyquist_hz: Number(nyq.toFixed(2)),
      required_min_fs: Number((2 * fSig).toFixed(2)),
      is_aliased: isAliased,
      alias_hz: antiAlias && isAliased ? 0 : Number(aliasHz.toFixed(2)),
      anti_alias: antiAlias,
      window_type: windowType,
      window_sidelobe_db: winMeta.sidelobe,
      window_mainlobe_bins: winMeta.mainlobe,
      window_label: winMeta.label,
      verdict: antiAlias && isAliased
        ? `Anti-alias analog LPF blocked ${fSig} Hz above Nyquist (${nyq.toFixed(1)} Hz) before sampling.`
        : isAliased
          ? `Aliasing: ${fSig} Hz folds past ${nyq.toFixed(1)} Hz Nyquist down to ${aliasHz.toFixed(1)} Hz.`
          : `Clean capture: ${fSig} Hz sits safely below Nyquist (${nyq.toFixed(1)} Hz).`,
    };
  },
  evaluateSignalsZPlaneOffline(payload?: { pole_r?: number; pole_angle_deg?: number; zero_r?: number; zero_angle_deg?: number; gain?: number }): import("../../core/types").SignalsZPlaneResult {
    const pr = Math.max(0, Math.min(1.25, payload?.pole_r ?? 0.86));
    const pa = (payload?.pole_angle_deg ?? 55) * (Math.PI / 180);
    const zr = Math.max(0, Math.min(1.25, payload?.zero_r ?? 1.0));
    const za = (payload?.zero_angle_deg ?? 55) * (Math.PI / 180);
    const g = payload?.gain ?? 1.0;
    const b = [g, -2 * g * zr * Math.cos(za), g * zr * zr];
    const a = [1, -2 * pr * Math.cos(pa), pr * pr];
    const bibo = pr < 1.0;
    const bode = Array.from({ length: 46 }, (_, i) => {
      const deg = i * 4;
      const w = (deg * Math.PI) / 180;
      const cr = Math.cos(w);
      const ci = -Math.sin(w);
      const c2r = Math.cos(2 * w);
      const c2i = -Math.sin(2 * w);
      const nr = b[0] + b[1] * cr + b[2] * c2r;
      const ni = b[1] * ci + b[2] * c2i;
      const dr = a[0] + a[1] * cr + a[2] * c2r;
      const di = a[1] * ci + a[2] * c2i;
      const mag = Math.sqrt(nr * nr + ni * ni) / Math.max(1e-6, Math.sqrt(dr * dr + di * di));
      return {
        deg,
        db: Number((20 * Math.log10(Math.max(1e-4, mag))).toFixed(2)),
        phase_deg: Number((((Math.atan2(ni, nr) - Math.atan2(di, dr)) * 180) / Math.PI).toFixed(1)),
      };
    });
    const peakPt = bode.reduce((best, cur) => (cur.db > best.db ? cur : best), bode[0]);
    const notchDb = bode.reduce((min, cur) => (cur.db < min ? cur.db : min), bode[0].db);
    const isNotch = zr >= 0.9 && notchDb <= -18;
    const filter_kind = !bibo ? "unstable" : isNotch ? "notch" : pa < 35 ? "lowpass" : pa > 125 ? "highpass" : "bandpass";
    return {
      pole_r: pr,
      pole_angle_deg: payload?.pole_angle_deg ?? 55,
      zero_r: zr,
      zero_angle_deg: payload?.zero_angle_deg ?? 55,
      b_coeffs: b.map((v) => Number(v.toFixed(4))),
      a_coeffs: a.map((v) => Number(v.toFixed(4))),
      bibo_stable: bibo,
      filter_kind,
      peak_db: peakPt.db,
      notch_db: notchDb,
      peak_deg: peakPt.deg,
      summary: bibo ? `${filter_kind} biquad (|p|=${pr.toFixed(2)} < 1, peak ${peakPt.db.toFixed(1)} dB).` : `UNSTABLE pole outside unit circle (|p|=${pr.toFixed(2)} ≥ 1).`,
      impulse: [1, -a[1], -a[1] * -a[1] - a[2]],
      bode,
    };
  },
  evaluateSignalsFft2dOffline(payload?: { scene_id?: string; mask_mode?: string; cutoff_radius?: number }): import("../../core/types").SignalsFft2dResult {
    const mode = payload?.mask_mode ?? "notch_stripes";
    const sceneId = payload?.scene_id ?? "rings_scanlines";
    const cutoff = payload?.cutoff_radius ?? 10;
    const effect = mode === "notch_stripes"
      ? "Removes vertical k_y stripe spikes while preserving spatial ring geometry."
      : mode === "lowpass"
        ? "Attenuates high-frequency spatial detail, softening edges and grain."
        : "Attenuates low-frequency DC illumination, leaving crisp edges and textures.";
    return {
      scene_id: sceneId,
      mask_mode: mode,
      cutoff_radius: cutoff,
      energy_retained_pct: mode === "lowpass" ? 84.5 : mode === "highpass" ? 15.5 : 96.2,
      snr_gain_db: mode === "notch_stripes" ? 14.8 : mode === "lowpass" ? 4.2 : 1.1,
      effect,
      note: `2D k-space ${mode} mask evaluated offline.`,
    };
  },
  checkSignalsQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getSignalsCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getControlCurriculum(): import("../../core/types").ControlCurriculum {
    const emb = (embedded as Record<string, any>).control?.curriculum;
    if (emb) return emb as import("../../core/types").ControlCurriculum;
    return {
      factory_id: "control",
      title: "Control Theory, Cybernetics & Robotics",
      subtitle: "",
      units: [],
      labs: [],
      pid_presets: [],
      locus_presets: [],
      kalman_presets: [],
      robotics_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateControlPidOffline(payload?: { mode?: "hover" | "pendulum"; kp?: number; ki?: number; kd?: number; setpoint?: number; disturbance?: number; anti_windup?: boolean }): import("../../core/types").ControlPidResult {
    const mode = payload?.mode === "pendulum" ? "pendulum" : "hover";
    const kp = payload?.kp ?? 6.0;
    const ki = payload?.ki ?? 2.6;
    const kd = payload?.kd ?? 3.2;
    const setpoint = payload?.setpoint ?? 1.0;
    const antiWindup = payload?.anti_windup ?? true;
    const sim = simulatePidTrajectory({
      mode,
      kp,
      ki,
      kd,
      setpoint,
      antiWindup,
      disturbance: payload?.disturbance ?? 0,
    });
    const peakVal = sim.trace.reduce((m, p) => Math.max(m, Math.abs(p.y)), 0);
    return {
      mode,
      kp,
      ki,
      kd,
      setpoint,
      anti_windup: antiWindup,
      overshoot_pct: Number(sim.overshootPct.toFixed(1)),
      rise_time_s: null,
      settling_time_s: 3.5,
      steady_state_error: Number(sim.steadyStateError.toFixed(4)),
      is_stable: sim.isStable,
      peak_value: Number(peakVal.toFixed(3)),
      summary: sim.isStable
        ? `Offline PID (${mode}): overshoot ${sim.overshootPct.toFixed(1)}%, steady error ${sim.steadyStateError.toFixed(3)}.`
        : `Unstable ${mode} response — raise damping Kd or proportional stiffness Kp.`,
      trace: sim.trace.filter((_, i) => i % 2 === 0).map((p) => ({
        t: p.t,
        y: Number(p.y.toFixed(4)),
        u: Number(p.u.toFixed(3)),
        p_term: Number(p.pTerm.toFixed(3)),
        i_term: Number(p.iTerm.toFixed(3)),
        d_term: Number(p.dTerm.toFixed(3)),
      })),
    };
  },
  evaluateControlLocusOffline(payload?: { plant_id?: string; gain_k?: number; delay_s?: number }): import("../../core/types").ControlLocusResult {
    const plantId = payload?.plant_id ?? "three_pole_breakaway";
    const gainK = payload?.gain_k ?? 10.0;
    const delayS = payload?.delay_s ?? 0.0;
    const roots = solvePolynomialRoots(getPlantClosedLoopCoeffs(plantId, gainK, delayS));
    const bibo = roots.every((r) => r.re < -1e-4) && delayS < 0.45;
    return {
      plant_id: plantId,
      gain_k: gainK,
      delay_s: delayS,
      bibo_stable: bibo,
      gain_margin_db: bibo ? 12.0 : -4.0,
      phase_margin_deg: bibo ? Math.max(12, 62 - delayS * 110) : -12,
      delay_margin_s: bibo ? 0.35 : 0,
      regime: bibo ? "well_damped" : "unstable_rhp",
      summary: bibo ? `LHP Stable (Gain K=${gainK.toFixed(1)}, delay ${delayS.toFixed(2)}s).` : `UNSTABLE closed-loop dynamics (RHP crossing or excess delay).`,
      open_poles: [0, -2, -4],
      open_zeros: plantId === "lead_compensator" ? [-2.5] : plantId === "non_minimum_phase" ? [2] : [],
      poles: roots.map((r) => ({ re: Number(r.re.toFixed(4)), im: Number(r.im.toFixed(4)) })),
    };
  },
  evaluateControlKalmanOffline(payload?: { q_noise?: number; r_noise?: number; gps_dropout?: boolean; steps?: number; seed?: number }): import("../../core/types").ControlKalmanResult {
    const q = payload?.q_noise ?? 0.14;
    const r = payload?.r_noise ?? 1.4;
    const drop = Boolean(payload?.gps_dropout);
    const sim = runKalmanSimulation({ qNoise: q, rNoise: r, gpsDropout: drop, steps: payload?.steps ?? 40, seed: payload?.seed ?? 7 });
    const refBest = Math.min(sim.gpsRmse, sim.imuRmse);
    return {
      q_noise: q,
      r_noise: r,
      gps_dropout: drop,
      gps_rmse: Number(sim.gpsRmse.toFixed(3)),
      imu_rmse: Number(sim.imuRmse.toFixed(3)),
      kalman_rmse: Number(sim.kalmanRmse.toFixed(3)),
      improvement_pct: Number((((refBest - sim.kalmanRmse) / Math.max(1e-4, refBest)) * 100).toFixed(1)),
      final_gain: 0.45,
      max_sigma: Number(sim.maxSigma.toFixed(3)),
      summary: drop ? `GPS dropout tunnel: max 2σ widened to ±${(2 * sim.maxSigma).toFixed(2)}m.` : `Kalman RMSE ${sim.kalmanRmse.toFixed(3)}m beats raw sensors.`,
      series: sim.series.map((s) => ({ t: s.t, truth: Number(s.truth.toFixed(3)), gps: s.gps !== null ? Number(s.gps.toFixed(3)) : null, imu: Number(s.imu.toFixed(3)), est: Number(s.est.toFixed(3)), sigma: Number(s.sigma.toFixed(3)) })),
    };
  },
  evaluateControlRoboticsOffline(payload?: { target_x?: number; target_y?: number; l1?: number; l2?: number; elbow_up?: boolean; q_weight?: number; r_weight?: number }): import("../../core/types").ControlRoboticsResult {
    const tx = payload?.target_x ?? 1.15;
    const ty = payload?.target_y ?? 0.85;
    const l1 = payload?.l1 ?? 1.0;
    const l2 = payload?.l2 ?? 0.85;
    const elbowUp = payload?.elbow_up ?? true;
    const qw = payload?.q_weight ?? 12.0;
    const rw = payload?.r_weight ?? 1.0;
    const pose = solveTwoLinkIK(tx, ty, l1, l2, elbowUp);
    const lqr = solveDoubleIntegratorLqr(qw, rw);
    return {
      target_x: tx,
      target_y: ty,
      reachable: pose.reachable,
      theta1_deg: Number(((pose.theta1Rad * 180) / Math.PI).toFixed(1)),
      theta2_deg: Number(((pose.theta2Rad * 180) / Math.PI).toFixed(1)),
      manipulability: Number(pose.manipulability.toFixed(3)),
      near_singularity: pose.nearSingularity,
      lqr_k: [Number(lqr.k1.toFixed(3)), Number(lqr.k2.toFixed(3))],
      damping_ratio: Number(lqr.dampingRatio.toFixed(3)),
      natural_freq: Number(lqr.naturalFreq.toFixed(3)),
      effort_score: Number(lqr.k1.toFixed(2)),
      summary: pose.nearSingularity ? `Near-singularity extension (μ=${pose.manipulability.toFixed(2)}).` : `Clean IK (μ=${pose.manipulability.toFixed(2)}); LQR ζ=${lqr.dampingRatio.toFixed(2)}.`,
    };
  },
  checkControlQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getControlCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getNetworksCurriculum(): import("../../core/types").NetworksCurriculum {
    const emb = (embedded as Record<string, any>).networks?.curriculum;
    if (emb) return emb as import("../../core/types").NetworksCurriculum;
    return {
      factory_id: "networks",
      title: "Network Science, Percolation & Synchronization",
      subtitle: "",
      units: [],
      labs: [],
      topology_presets: [],
      percolation_presets: [],
      kuramoto_presets: [],
      ising_pagerank_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateNetworksTopologyOffline(payload?: { model?: "watts_strogatz" | "barabasi_albert"; n_nodes?: number; rewire_p?: number; attack_mode?: string; remove_count?: number; seed?: number }): import("../../core/types").NetworksTopologyResult {
    const model = payload?.model === "barabasi_albert" ? "barabasi_albert" : "watts_strogatz";
    const attackMode = payload?.attack_mode === "targeted" || payload?.attack_mode === "random" ? payload.attack_mode : "none";
    const g = buildTopologyGraph({
      model,
      nNodes: payload?.n_nodes ?? 28,
      rewireP: payload?.rewire_p ?? 0.12,
      attackMode,
      removeCount: payload?.remove_count ?? 0,
      seed: payload?.seed ?? 7,
    });
    return {
      model,
      n_nodes: payload?.n_nodes ?? 28,
      rewire_p: payload?.rewire_p ?? 0.12,
      attack_mode: attackMode,
      remove_count: payload?.remove_count ?? 0,
      avg_clustering: Number(g.avgClustering.toFixed(3)),
      avg_path_length: Number(g.avgPathLength.toFixed(3)),
      giant_component_pct: Number(g.giantComponentPct.toFixed(1)),
      max_degree: g.maxDegree,
      degree_hist: g.degreeHist,
      summary: `Offline topology: Giant ${g.giantComponentPct.toFixed(0)}%, C=${g.avgClustering.toFixed(2)}, L=${g.avgPathLength.toFixed(2)}.`,
      nodes: g.nodes.map((n) => ({
        id: n.id,
        x: Number(n.x.toFixed(3)),
        y: Number(n.y.toFixed(3)),
        degree: n.degree,
        removed: n.removed,
        in_giant: n.inGiant,
      })),
      edges: g.edges,
    };
  },
  evaluateNetworksPercolationOffline(payload?: { mode?: "percolation" | "epidemic"; p_open?: number; grid_size?: number; vaccination_mode?: string; vac_pct?: number; seed?: number }): import("../../core/types").NetworksPercolationResult {
    const mode = payload?.mode === "epidemic" ? "epidemic" : "percolation";
    const vacMode = payload?.vaccination_mode ?? "none";
    const vacPct = payload?.vac_pct ?? 20;
    if (mode === "epidemic") {
      const attack = vacMode === "hub_targeted" ? Math.max(8, 35 - vacPct * 0.9) : vacMode === "random" ? Math.max(20, 68 - vacPct * 0.65) : 72;
      return {
        mode: "epidemic",
        p_open: payload?.p_open ?? 0.6,
        critical_pc: 0.5927,
        spanning_cluster: false,
        giant_fraction: 0,
        cluster_count: 0,
        phase: attack < 18 ? "herd_protected" : "epidemic_spread",
        vaccination_mode: vacMode,
        vac_pct: vacPct,
        r_eff: vacMode === "hub_targeted" ? 0.85 : 2.2,
        infected_peak_pct: Number((attack * 0.45).toFixed(1)),
        final_attack_pct: Number(attack.toFixed(1)),
        herd_blocked: attack < 18,
        summary: `Offline SIR (${vacMode} ${vacPct}%): attack ${attack.toFixed(1)}%.`,
        grid: [],
      };
    }
    const pOpen = payload?.p_open ?? 0.6;
    const res = runSitePercolation(pOpen, payload?.grid_size ?? 18, payload?.seed ?? 11);
    return {
      mode: "percolation",
      p_open: pOpen,
      critical_pc: 0.5927,
      spanning_cluster: res.spanningCluster,
      giant_fraction: Number(res.giantFraction.toFixed(3)),
      cluster_count: res.clusterCount,
      phase: res.spanningCluster ? "supercritical_spanning" : "subcritical_islands",
      vaccination_mode: vacMode,
      vac_pct: vacPct,
      r_eff: 0,
      infected_peak_pct: 0,
      final_attack_pct: 0,
      herd_blocked: false,
      summary: res.spanningCluster ? `Spanning cluster active at p=${pOpen.toFixed(2)}.` : `Subcritical patches (${res.clusterCount} clusters).`,
      grid: res.grid,
    };
  },
  evaluateNetworksKuramotoOffline(payload?: { coupling_k?: number; freq_spread?: number; n_osc?: number; steps?: number; seed?: number }): import("../../core/types").NetworksKuramotoResult {
    const k = payload?.coupling_k ?? 3.2;
    const spread = payload?.freq_spread ?? 0.85;
    const sim = simulateKuramotoOrder(k, spread, payload?.n_osc ?? 32, payload?.steps ?? 120, payload?.seed ?? 5);
    return {
      coupling_k: k,
      freq_spread: spread,
      critical_kc: Number(sim.criticalKc.toFixed(3)),
      order_r: Number(sim.orderR.toFixed(3)),
      mean_psi: 0,
      is_synced: sim.isSynced,
      summary: sim.isSynced ? `Phase-locked sync (r=${sim.orderR.toFixed(2)}, Kc=${sim.criticalKc.toFixed(2)}).` : `Incoherent drift (r=${sim.orderR.toFixed(2)}).`,
      r_history: sim.rHistory,
      final_phases: [],
    };
  },
  evaluateNetworksIsingPageRankOffline(payload?: { mode?: "ising" | "pagerank"; temperature?: number; damping?: number; hub_boost?: boolean }): import("../../core/types").NetworksIsingPageRankResult {
    const mode = payload?.mode === "pagerank" ? "pagerank" : "ising";
    if (mode === "pagerank") {
      const pr = computePageRankPower(payload?.damping ?? 0.85, Boolean(payload?.hub_boost));
      const ranks = pr.labels.map((label, id) => ({ id, label, score: Number(pr.scores[id].toFixed(4)) }));
      const top = ranks.reduce((a, b) => (b.score > a.score ? b : a), ranks[0]);
      return {
        mode: "pagerank",
        temperature: payload?.temperature ?? 2.27,
        critical_tc: 2.269,
        magnetization: 0,
        energy_per_spin: 0,
        phase: "spectral_stationary",
        damping: payload?.damping ?? 0.85,
        top_node: top.label,
        summary: `Top PageRank: ${top.label} (${(top.score * 100).toFixed(1)}%).`,
        ranks,
      };
    }
    const T = payload?.temperature ?? 2.27;
    const L = 16;
    const spins = new Int8Array(L * L).fill(T <= 2.4 ? 1 : 0);
    let seed = 9;
    const rng = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    if (T > 2.4) for (let i = 0; i < spins.length; i++) spins[i] = rng() < 0.5 ? 1 : -1;
    let mag = 0;
    for (let s = 0; s < 30; s++) mag = stepIsingLattice(spins, L, T, rng);
    return {
      mode: "ising",
      temperature: T,
      critical_tc: 2.269,
      magnetization: Number(mag.toFixed(3)),
      energy_per_spin: Number((-1.9 * mag).toFixed(2)),
      phase: T < 2.15 ? "ordered_ferromagnet" : T > 2.42 ? "disordered_paramagnet" : "critical_fractal",
      damping: payload?.damping ?? 0.85,
      top_node: "",
      summary: `Ising T=${T.toFixed(2)}: |M|=${mag.toFixed(2)}.`,
      ranks: [],
    };
  },
  checkNetworksQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getNetworksCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getBayesianCurriculum(): import("../../core/types").BayesianCurriculum {
    const emb = (embedded as Record<string, any>).bayesian?.curriculum;
    if (emb) return emb as import("../../core/types").BayesianCurriculum;
    return {
      factory_id: "bayesian",
      title: "Active Inference, Bayesian MCMC & Causal Discovery",
      subtitle: "",
      units: [],
      labs: [],
      mcmc_presets: [],
      causal_presets: [],
      activeinf_presets: [],
      bandit_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateBayesianMcmcOffline(payload?: { target?: "banana_ridge" | "bimodal_gauss" | "correlated_diag"; sampler?: "hmc" | "mh"; step_size?: number; leapfrog_steps?: number; n_samples?: number; seed?: number }): import("../../core/types").BayesianMcmcResult {
    const target = payload?.target ?? "banana_ridge";
    const sampler = payload?.sampler === "mh" ? "mh" : "hmc";
    const stepSize = payload?.step_size ?? 0.14;
    const leapfrog = payload?.leapfrog_steps ?? 12;
    const res = runMcmcSampler({
      target,
      sampler,
      stepSize,
      leapfrogSteps: leapfrog,
      nSamples: payload?.n_samples ?? 160,
      seed: payload?.seed ?? 7,
    });
    const xs = res.samples.map((p) => p.x);
    const meanX = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
    const stdX = Math.sqrt(xs.reduce((a, x) => a + (x - meanX) ** 2, 0) / Math.max(1, xs.length));
    return {
      target,
      sampler,
      step_size: stepSize,
      leapfrog_steps: leapfrog,
      acceptance_pct: Number(res.acceptancePct.toFixed(1)),
      ess_est: Number(res.essEst.toFixed(1)),
      lag1_autocorr: Number(res.lag1Autocorr.toFixed(3)),
      x_mean: Number(meanX.toFixed(3)),
      x_std: Number(stdX.toFixed(3)),
      ridge_coverage_pct: Number(res.ridgeCoveragePct.toFixed(1)),
      summary: `${sampler.toUpperCase()} on ${target}: ESS ≈ ${res.essEst.toFixed(1)}, accept ${res.acceptancePct.toFixed(1)}%.`,
      samples: res.samples.map((p) => ({ x: Number(p.x.toFixed(3)), y: Number(p.y.toFixed(3)) })),
    };
  },
  evaluateBayesianCausalOffline(payload?: { scenario?: "confounder_simpson" | "collider_berkson_trap" | "mediator_indirect"; apply_do?: boolean; condition_z?: boolean }): import("../../core/types").BayesianCausalResult {
    const scenario = payload?.scenario ?? "confounder_simpson";
    const applyDo = Boolean(payload?.apply_do);
    const conditionZ = Boolean(payload?.condition_z);
    const res = solveCausalDag(scenario, applyDo, conditionZ);
    const nodes = scenario === "confounder_simpson"
      ? [
          { id: "Z", label: "Z Confounder", x: 160, y: 36 },
          { id: "X", label: "X Treatment", x: 70, y: 150 },
          { id: "Y", label: "Y Outcome", x: 250, y: 150 },
        ]
      : scenario === "collider_berkson_trap"
        ? [
            { id: "X", label: "X Talent", x: 70, y: 50 },
            { id: "Y", label: "Y Rigor", x: 250, y: 50 },
            { id: "Z", label: "Z Collider", x: 160, y: 155 },
          ]
        : [
            { id: "X", label: "X Policy", x: 60, y: 100 },
            { id: "M", label: "M Mediator", x: 160, y: 100 },
            { id: "Y", label: "Y Outcome", x: 260, y: 100 },
          ];
    const edges = scenario === "confounder_simpson"
      ? [
          { src: "Z", dst: "X", severed: applyDo },
          { src: "Z", dst: "Y", severed: false },
          { src: "X", dst: "Y", severed: false },
        ]
      : scenario === "collider_berkson_trap"
        ? [
            { src: "X", dst: "Z", severed: false },
            { src: "Y", dst: "Z", severed: false },
          ]
        : [
            { src: "X", dst: "M", severed: false },
            { src: "M", dst: "Y", severed: applyDo },
            { src: "X", dst: "Y", severed: false },
          ];
    return {
      scenario,
      apply_do: applyDo,
      condition_z: conditionZ,
      observational_diff: Number(res.observationalDiff.toFixed(3)),
      true_ate: Number(res.trueAte.toFixed(3)),
      estimated_effect: Number(res.estimatedEffect.toFixed(3)),
      bias_error: Number(res.biasError.toFixed(3)),
      backdoor_open: res.backdoorOpen,
      collider_bias_triggered: res.colliderBiasTriggered,
      verdict: res.biasError < 0.05
        ? `Unbiased causal estimate (${res.estimatedEffect.toFixed(2)} vs ATE ${res.trueAte.toFixed(2)}).`
        : `Spurious bias (${res.estimatedEffect.toFixed(2)} vs ATE ${res.trueAte.toFixed(2)}).`,
      nodes,
      edges,
    };
  },
  evaluateBayesianActiveInfOffline(payload?: { policy_mode?: "active_inference" | "greedy_pragmatic" | "pure_epistemic"; epistemic_weight?: number; pragmatic_weight?: number; cue_reliability?: number; trials?: number; seed?: number }): import("../../core/types").BayesianActiveInfResult {
    const mode = payload?.policy_mode ?? "active_inference";
    const ew = payload?.epistemic_weight ?? 1.0;
    const pw = payload?.pragmatic_weight ?? 1.0;
    const rel = payload?.cue_reliability ?? 0.92;
    const res = simulateActiveInfMaze({
      policyMode: mode,
      epistemicWeight: ew,
      pragmaticWeight: pw,
      cueReliability: rel,
      trials: payload?.trials ?? 40,
      seed: payload?.seed ?? 11,
    });
    return {
      policy_mode: mode,
      epistemic_weight: ew,
      pragmatic_weight: pw,
      cue_reliability: rel,
      efe_cue_policy: Number(res.efeCuePolicy.toFixed(3)),
      efe_gamble_policy: Number(res.efeGamblePolicy.toFixed(3)),
      epistemic_value: Number(res.epistemicValue.toFixed(3)),
      pragmatic_value: Number(res.pragmaticValue.toFixed(3)),
      cue_checked_pct: Number(res.cueCheckedPct.toFixed(1)),
      success_rate_pct: Number(res.successRatePct.toFixed(1)),
      avg_surprise_nats: Number((res.successRatePct > 70 ? 0.38 : 1.15).toFixed(3)),
      belief_after_cue: Number(rel.toFixed(3)),
      summary: `${mode}: cue checked ${res.cueCheckedPct.toFixed(0)}%, harvest ${res.successRatePct.toFixed(0)}%.`,
    };
  },
  };
}
