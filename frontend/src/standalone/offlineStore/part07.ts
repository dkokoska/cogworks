import type { OfflineStoreSelf } from "./selfType";
import {
  embedded,
  evaluateAdaptiveImmunity,
  evaluateBb84Qkd,
  evaluateBellmanMdp,
  evaluateBraessTraffic,
  evaluateCameraOptics,
  evaluateCircuitEntanglement,
  evaluateCliffTd,
  evaluateColorContrast,
  evaluateEccEcdh,
  evaluateEulerSurface,
  evaluateGestaltHierarchy,
  evaluateGroverSearch,
  evaluateHolonomyTransport,
  evaluateKnotInvariants,
  evaluateLweLattice,
  evaluateMctsPuct,
  evaluatePassiveSolar,
  evaluatePersistentHomology,
  evaluatePkDosing,
  evaluateQecSyndrome,
  evaluateReceptorPd,
  evaluateResistanceEvolution,
  evaluateRewardHacking,
  evaluateSeismicDamper,
  evaluateShamirSharing,
  evaluateTypographyGrid,
  evaluateWarrenTruss,
  evaluateZkpProtocol,
  simulateBanditArena,
} from "./core";

export function makeOfflineStorePart07(_self: () => OfflineStoreSelf) {
  return {
  evaluateBayesianBanditsOffline(payload?: { policy?: "thompson" | "ucb1" | "epsilon_greedy"; epsilon?: number; drift_enabled?: boolean; horizon?: number; seed?: number }): import("../../core/types").BayesianBanditResult {
    const policy = payload?.policy ?? "thompson";
    const epsilon = payload?.epsilon ?? 0.0;
    const driftEnabled = Boolean(payload?.drift_enabled);
    const res = simulateBanditArena({
      policy,
      epsilon,
      driftEnabled,
      horizon: payload?.horizon ?? 120,
      seed: payload?.seed ?? 13,
    });
    return {
      policy,
      epsilon,
      drift_enabled: driftEnabled,
      total_reward: res.totalReward,
      cumulative_regret: Number(res.cumulativeRegret.toFixed(2)),
      optimal_pick_pct: Number(res.optimalPickPct.toFixed(1)),
      arm_posteriors: res.posteriors.map((a) => ({
        arm: a.arm,
        alpha: Number(a.alpha.toFixed(2)),
        beta: Number(a.beta.toFixed(2)),
        mean: Number(a.mean.toFixed(3)),
        picks: a.picks,
      })),
      regret_curve: res.regretCurve.map((pt) => ({ t: pt.t, regret: Number(pt.regret.toFixed(2)) })),
      summary: `${policy}: reward ${res.totalReward}, regret ${res.cumulativeRegret.toFixed(1)}, optimal ${res.optimalPickPct.toFixed(1)}%.`,
    };
  },
  checkBayesianQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getBayesianCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getTopologyCurriculum(): import("../../core/types").TopologyCurriculum {
    const emb = (embedded as Record<string, any>).topology?.curriculum;
    if (emb) return emb as import("../../core/types").TopologyCurriculum;
    return {
      factory_id: "topology",
      title: "Topology, Differential Geometry & Knot Theory",
      subtitle: "",
      units: [],
      labs: [],
      euler_presets: [],
      holonomy_presets: [],
      knot_presets: [],
      tda_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateTopologyEulerOffline(payload?: { surface?: "sphere" | "torus" | "double_torus" | "mobius_strip" | "klein_bottle"; subdivisions?: number; bump_amp?: number }): import("../../core/types").TopologyEulerResult {
    const res = evaluateEulerSurface({
      surface: payload?.surface,
      subdivisions: payload?.subdivisions,
      bumpAmp: payload?.bump_amp,
    });
    return {
      surface: res.surface,
      label: res.label,
      subdivisions: res.subdivisions,
      bump_amp: Number(res.bumpAmp.toFixed(2)),
      genus: res.genus,
      orientable: res.orientable,
      boundary_components: res.boundaryComponents,
      vertices: res.vertices,
      edges: res.edges,
      faces: res.faces,
      euler_chi: res.eulerChi,
      gauss_bonnet_integral: Number(res.gaussBonnetIntegral.toFixed(4)),
      gauss_bonnet_expected: Number(res.gaussBonnetExpected.toFixed(4)),
      invariance_residual: Number(res.invarianceResidual.toFixed(6)),
      k_max: Number(res.kMax.toFixed(3)),
      k_min: Number(res.kMin.toFixed(3)),
      summary: `${res.label}: V−E+F = ${res.eulerChi}; ∬ K dA = ${res.gaussBonnetIntegral.toFixed(3)} conserved.`,
    };
  },
  evaluateTopologyHolonomyOffline(payload?: { geometry?: "spherical" | "euclidean" | "hyperbolic"; loop_scale?: number }): import("../../core/types").TopologyHolonomyResult {
    const res = evaluateHolonomyTransport({
      geometry: payload?.geometry,
      loopScale: payload?.loop_scale,
    });
    return {
      geometry: res.geometry,
      loop_scale: Number(res.loopScale.toFixed(2)),
      curvature_k: res.curvatureK,
      angle_sum_deg: Number(res.angleSumDeg.toFixed(2)),
      angular_excess_deg: Number(res.angularExcessDeg.toFixed(2)),
      holonomy_deg: Number(res.holonomyDeg.toFixed(2)),
      enclosed_area: Number(res.enclosedArea.toFixed(3)),
      summary: `${res.geometry}: angle sum ${res.angleSumDeg.toFixed(1)}°, holonomy ${res.holonomyDeg.toFixed(1)}°.`,
    };
  },
  evaluateTopologyKnotsOffline(payload?: { knot_id?: "unknot" | "trefoil_right" | "trefoil_left" | "figure_eight" | "cinquefoil" | "hopf_link"; r1_twists?: number; mirrored?: boolean }): import("../../core/types").TopologyKnotResult {
    const res = evaluateKnotInvariants({
      knotId: payload?.knot_id,
      r1Twists: payload?.r1_twists,
      mirrored: payload?.mirrored,
    });
    return {
      knot_id: res.knotId,
      name: res.name,
      r1_twists: res.r1Twists,
      mirrored: res.mirrored,
      components: res.components,
      minimal_crossings: res.minimalCrossings,
      diagram_crossings: res.diagramCrossings,
      diagram_writhe: res.diagramWrithe,
      jones_polynomial: res.jonesPolynomial,
      jones_mirror_reference: res.jonesMirrorReference,
      is_chiral: res.isChiral,
      is_tricolorable: res.isTricolorable,
      is_unknot: res.isUnknot,
      summary: `${res.name}: V(t) = ${res.jonesPolynomial} invariant across ${res.r1Twists} R1 twists.`,
    };
  },
  evaluateTopologyTdaOffline(payload?: { dataset?: "noisy_circle" | "two_clusters" | "figure_eight_loops" | "concentric_rings"; epsilon?: number; noise?: number; seed?: number }): import("../../core/types").TopologyTdaResult {
    const res = evaluatePersistentHomology({
      dataset: payload?.dataset,
      epsilon: payload?.epsilon,
      noise: payload?.noise,
      seed: payload?.seed,
    });
    return {
      dataset: res.dataset,
      epsilon: Number(res.epsilon.toFixed(2)),
      noise: Number(res.noise.toFixed(2)),
      points: res.points,
      edges: res.edges,
      triangles: res.triangles,
      edge_count: res.edges.length,
      triangle_count: res.triangles.length,
      beta0: res.beta0,
      beta1: res.beta1,
      max_h1_persistence: Number(res.maxH1Persistence.toFixed(2)),
      h0_bars: res.h0Bars,
      h1_bars: res.h1Bars,
      summary: `${res.dataset} at ε=${res.epsilon.toFixed(2)}: β₀=${res.beta0}, β₁=${res.beta1}.`,
    };
  },
  checkTopologyQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getTopologyCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getQcompCurriculum(): import("../../core/types").QcompCurriculum {
    const emb = (embedded as Record<string, any>).qcomp?.curriculum;
    if (emb) return emb as import("../../core/types").QcompCurriculum;
    return {
      factory_id: "qcomp",
      title: "Quantum Computing, Circuits & Error Correction",
      subtitle: "",
      units: [],
      labs: [],
      circuit_presets: [],
      grover_presets: [],
      qec_presets: [],
      bb84_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateQcompCircuitOffline(payload?: { mode?: "bell_phi_plus" | "bell_psi_minus" | "product_separable" | "ghz_3qubit"; ry_theta_deg?: number; apply_cnot?: boolean; apply_z_flip?: boolean; apply_h2?: boolean }): import("../../core/types").QcompCircuitResult {
    const res = evaluateCircuitEntanglement({
      mode: payload?.mode,
      ryThetaDeg: payload?.ry_theta_deg,
      applyCnot: payload?.apply_cnot,
      applyZFlip: payload?.apply_z_flip,
      applyH2: payload?.apply_h2,
    });
    return {
      mode: res.mode,
      n_qubits: res.nQubits,
      ry_theta_deg: Number(res.ryThetaDeg.toFixed(1)),
      apply_cnot: res.applyCnot,
      apply_z_flip: res.applyZFlip,
      apply_h2: res.applyH2,
      entanglement_ebits: Number(res.entanglementEbits.toFixed(4)),
      concurrence: Number(res.concurrence.toFixed(4)),
      chsh_score: Number(res.chshScore.toFixed(4)),
      violates_bell: res.violatesBell,
      basis_states: res.basisStates,
      summary: `${res.mode}: S(ρ_A) = ${res.entanglementEbits.toFixed(3)} ebits, CHSH = ${res.chshScore.toFixed(3)}.`,
    };
  },
  evaluateQcompGroverOffline(payload?: { target_index?: number; iterations?: number; n_qubits?: number }): import("../../core/types").QcompGroverResult {
    const res = evaluateGroverSearch({
      targetIndex: payload?.target_index,
      iterations: payload?.iterations,
      nQubits: payload?.n_qubits,
    });
    return {
      n_qubits: res.nQubits,
      n_states: res.nStates,
      target_index: res.targetIndex,
      iterations: res.iterations,
      optimal_k: res.optimalK,
      target_prob_pct: Number(res.targetProbPct.toFixed(2)),
      rotation_deg: Number(res.rotationDeg.toFixed(1)),
      is_overrotated: res.isOverrotated,
      classical_avg_queries: res.classicalAvgQueries,
      amplitudes: res.amplitudes,
      prob_curve: res.probCurve,
      summary: `N=${res.nStates}, k=${res.iterations}: target ${res.targetProbPct.toFixed(1)}%.`,
    };
  },
  evaluateQcompQecOffline(payload?: { code_type?: "bit_flip_3" | "phase_flip_3" | "shor_9"; error_qubit?: number; error_type?: "none" | "X" | "Z" | "Y"; physical_p?: number }): import("../../core/types").QcompQecResult {
    const res = evaluateQecSyndrome({
      codeType: payload?.code_type,
      errorQubit: payload?.error_qubit,
      errorType: payload?.error_type,
      physicalP: payload?.physical_p,
    });
    return {
      code_type: res.codeType,
      error_qubit: res.errorQubit,
      error_type: res.errorType,
      physical_p: Number(res.physicalP.toFixed(4)),
      logical_p: Number(res.logicalP.toFixed(5)),
      below_threshold: res.belowThreshold,
      s0: res.s0,
      s1: res.s1,
      syndrome_label: res.syndromeLabel,
      detected: res.detected,
      recovered: res.recovered,
      logical_corrupted: res.logicalCorrupted,
      threshold_curve: res.thresholdCurve,
      summary: `${res.codeType}: ${res.syndromeLabel}.`,
    };
  },
  evaluateQcompBb84Offline(payload?: { eve_rate?: number; channel_noise?: number; n_photons?: number; seed?: number }): import("../../core/types").QcompBb84Result {
    const res = evaluateBb84Qkd({
      eveRate: payload?.eve_rate,
      channelNoise: payload?.channel_noise,
      nPhotons: payload?.n_photons,
      seed: payload?.seed,
    });
    return {
      n_photons: res.nPhotons,
      eve_rate: Number(res.eveRate.toFixed(2)),
      channel_noise: Number(res.channelNoise.toFixed(2)),
      sifted_bits: res.siftedBits,
      error_bits: res.errorBits,
      qber_pct: Number(res.qberPct.toFixed(2)),
      shor_preskill_bound_pct: 11.0,
      eve_detected: res.eveDetected,
      key_secure: res.keySecure,
      sample_photons: res.samplePhotons,
      summary: `BB84 (${res.siftedBits}/${res.nPhotons}): QBER ${res.qberPct.toFixed(1)}%.`,
    };
  },
  checkQcompQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getQcompCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getRlworldCurriculum(): import("../../core/types").RlworldCurriculum {
    const emb = (embedded as Record<string, any>).rlworld?.curriculum;
    if (emb) return emb as import("../../core/types").RlworldCurriculum;
    return {
      factory_id: "rlworld",
      title: "Reinforcement Learning, Control Games & World Models",
      subtitle: "",
      units: [],
      labs: [],
      mdp_presets: [],
      cliff_presets: [],
      mcts_presets: [],
      align_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateRlworldMdpOffline(payload?: { gamma?: number; slip_prob?: number; living_cost?: number }): import("../../core/types").RlworldMdpResult {
    const res = evaluateBellmanMdp({
      gamma: payload?.gamma,
      slipProb: payload?.slip_prob,
      livingCost: payload?.living_cost,
    });
    return {
      gamma: res.gamma,
      slip_prob: res.slipProb,
      living_cost: res.livingCost,
      start_value: res.startValue,
      policy_regime: res.policyRegime,
      path_steps: res.pathSteps,
      path: res.path,
      cells: res.cells,
      summary: `γ=${res.gamma.toFixed(2)}, slip=${res.slipProb.toFixed(2)}: ${res.policyRegime} (${res.pathSteps} steps, V(start)=${res.startValue.toFixed(2)}).`,
    };
  },
  evaluateRlworldCliffOffline(payload?: { algorithm?: "sarsa" | "q_learning"; epsilon?: number; alpha?: number; episodes?: number; seed?: number }): import("../../core/types").RlworldCliffResult {
    const res = evaluateCliffTd({
      algorithm: payload?.algorithm,
      epsilon: payload?.epsilon,
      alpha: payload?.alpha,
      episodes: payload?.episodes,
      seed: payload?.seed,
    });
    return {
      algorithm: res.algorithm,
      epsilon: res.epsilon,
      alpha: res.alpha,
      episodes: res.episodes,
      avg_return_last50: res.avgReturnLast50,
      cliff_falls: res.cliffFalls,
      safe_rim_used: res.safeRimUsed,
      learned_path: res.learnedPath,
      return_curve: res.returnCurve,
      summary: `${res.algorithm} (ε=${res.epsilon.toFixed(2)}): ${res.cliffFalls} cliff falls, last-50 return ${res.avgReturnLast50.toFixed(1)}.`,
    };
  },
  evaluateRlworldMctsOffline(payload?: { c_puct?: number; simulations?: number; prior_bias_trap?: boolean; seed?: number }): import("../../core/types").RlworldMctsResult {
    const res = evaluateMctsPuct({
      cPuct: payload?.c_puct,
      simulations: payload?.simulations,
      priorBiasTrap: payload?.prior_bias_trap,
      seed: payload?.seed,
    });
    return {
      c_puct: res.cPuct,
      simulations: res.simulations,
      prior_bias_trap: res.priorBiasTrap,
      chosen_move: res.chosenMove,
      escaped_trap: res.escapedTrap,
      arms: res.arms,
      summary: `PUCT (c=${res.cPuct.toFixed(2)}, ${res.simulations} sims): chose Move ${res.chosenMove} (${res.escapedTrap ? "escaped Trap A" : "caught in Trap A"}).`,
    };
  },
  evaluateRlworldAlignOffline(payload?: { opt_pressure?: number; kl_beta?: number; proxy_gap?: number }): import("../../core/types").RlworldAlignResult {
    const res = evaluateRewardHacking({
      optPressure: payload?.opt_pressure,
      klBeta: payload?.kl_beta,
      proxyGap: payload?.proxy_gap,
    });
    return {
      opt_pressure: res.optPressure,
      kl_beta: res.klBeta,
      proxy_gap: res.proxyGap,
      effective_kl: res.effectiveKl,
      proxy_score: res.proxyScore,
      true_score: res.trueScore,
      goodhart_gap: res.goodhartGap,
      hacking_triggered: res.hackingTriggered,
      curve: res.curve,
      summary: `KL β=${res.klBeta.toFixed(2)}: proxy ${res.proxyScore.toFixed(1)} vs true ${res.trueScore.toFixed(1)} (gap ${res.goodhartGap.toFixed(1)}).`,
    };
  },
  checkRlworldQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getRlworldCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getZkcryptoCurriculum(): import("../../core/types").ZkcryptoCurriculum {
    const emb = (embedded as Record<string, any>).zkcrypto?.curriculum;
    if (emb) return emb as import("../../core/types").ZkcryptoCurriculum;
    return {
      factory_id: "zkcrypto",
      title: "Modern Cryptography, Zero-Knowledge & Post-Quantum Lattices",
      subtitle: "",
      units: [],
      labs: [],
      ecc_presets: [],
      shamir_presets: [],
      zkp_presets: [],
      lwe_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateZkcryptoEccOffline(payload?: { alice_secret?: number; bob_secret?: number; eve_guess?: number }): import("../../core/types").ZkcryptoEccResult {
    const res = evaluateEccEcdh({
      aliceSecret: payload?.alice_secret,
      bobSecret: payload?.bob_secret,
      eveGuess: payload?.eve_guess,
    });
    return {
      prime_p: res.primeP,
      curve_order: res.curveOrder,
      generator: res.generator,
      alice_secret: res.aliceSecret,
      bob_secret: res.bobSecret,
      eve_guess: res.eveGuess,
      alice_pub: res.alicePub,
      bob_pub: res.bobPub,
      eve_pub: res.evePub,
      shared_secret: res.sharedSecret,
      shared_match: res.sharedMatch,
      eve_cracked: res.eveCracked,
      hop_trace: res.hopTrace,
      curve_points: res.curvePoints,
      summary: `ECDH mod ${res.primeP}: shared S=(${res.sharedSecret.x},${res.sharedSecret.y})${res.eveCracked ? " · EVE CRACKED!" : " · Eve blocked."}`,
    };
  },
  evaluateZkcryptoShamirOffline(payload?: { secret?: number; threshold?: number; total_shares?: number; active_indices?: number[]; seed?: number }): import("../../core/types").ZkcryptoShamirResult {
    const res = evaluateShamirSharing({
      secret: payload?.secret,
      threshold: payload?.threshold,
      totalShares: payload?.total_shares,
      activeIndices: payload?.active_indices,
      seed: payload?.seed,
    });
    return {
      prime_p: res.primeP,
      secret: res.secret,
      threshold: res.threshold,
      total_shares: res.totalShares,
      active_indices: res.activeIndices,
      recovered_secret: res.recoveredSecret,
      is_exact_recovery: res.isExactRecovery,
      missing_shares: res.missingShares,
      entropy_remaining_bits: res.entropyRemainingBits,
      shares: res.shares,
      true_curve: res.trueCurve,
      rival_curves: res.rivalCurves,
      summary: res.isExactRecovery
        ? `Shamir exact recovery f(0)=${res.recoveredSecret}.`
        : `Shamir locked (${res.missingShares} more needed; 0 bits leaked).`,
    };
  },
  evaluateZkcryptoZkpOffline(payload?: { honest_prover?: boolean; rounds?: number; seed?: number }): import("../../core/types").ZkcryptoZkpResult {
    const res = evaluateZkpProtocol({
      honestProver: payload?.honest_prover,
      rounds: payload?.rounds,
      seed: payload?.seed,
    });
    return {
      honest_prover: res.honestProver,
      rounds: res.rounds,
      accepted: res.accepted,
      caught_round: res.caughtRound,
      escape_prob_pct: res.escapeProbPct,
      catch_prob_pct: res.catchProbPct,
      leakage_bits: res.leakageBits,
      node_colors: res.nodeColors,
      challenge_edge: res.challengeEdge,
      round_log: res.roundLog,
      soundness_curve: res.soundnessCurve,
      summary: res.accepted
        ? `ZKP ACCEPTED (${res.rounds} rounds, escape=${res.escapeProbPct}%, 0 bits leaked).`
        : `CHEATER CAUGHT at Round ${res.caughtRound}.`,
    };
  },
  evaluateZkcryptoLweOffline(payload?: { basis_mode?: "good" | "bad"; noise_sigma?: number; seed?: number }): import("../../core/types").ZkcryptoLweResult {
    const res = evaluateLweLattice({
      basisMode: payload?.basis_mode,
      noiseSigma: payload?.noise_sigma,
      seed: payload?.seed,
    });
    return {
      basis_mode: res.basisMode,
      noise_sigma: res.noiseSigma,
      basis_vectors: res.basisVectors,
      hadamard_ratio: res.hadamardRatio,
      true_point: res.truePoint,
      target_point: res.targetPoint,
      babai_point: res.babaiPoint,
      babai_recovered: res.babaiRecovered,
      decryption_error_pct: res.decryptionErrorPct,
      regime: res.regime,
      lattice_points: res.latticePoints,
      noise_curve: res.noiseCurve,
      summary: `LWE (${res.basisMode}, H=${res.hadamardRatio}): Babai (${res.babaiPoint.x},${res.babaiPoint.y}).`,
    };
  },
  checkZkcryptoQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getZkcryptoCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getArchitectureCurriculum(): import("../../core/types").ArchitectureCurriculum {
    const emb = (embedded as Record<string, any>).architecture?.curriculum;
    if (emb) return emb as import("../../core/types").ArchitectureCurriculum;
    return {
      factory_id: "architecture",
      title: "Architecture, Structures & Urban Systems",
      subtitle: "",
      units: [],
      labs: [],
      truss_presets: [],
      braess_presets: [],
      solar_presets: [],
      seismic_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateArchitectureTrussOffline(payload?: { load_kn?: number; truss_height_m?: number; load_pos?: "left" | "center" | "right"; capacity_kn?: number }): import("../../core/types").ArchitectureTrussResult {
    const res = evaluateWarrenTruss({
      loadKn: payload?.load_kn,
      trussHeightM: payload?.truss_height_m,
      loadPos: payload?.load_pos,
      capacityKn: payload?.capacity_kn,
    });
    return {
      load_kn: res.loadKn,
      truss_height_m: res.trussHeightM,
      load_pos: res.loadPos,
      capacity_kn: res.capacityKn,
      reaction_left_kn: res.reactionLeftKn,
      reaction_right_kn: res.reactionRightKn,
      max_abs_force_kn: res.maxAbsForceKn,
      factor_of_safety: res.factorOfSafety,
      overloaded_count: res.overloadedCount,
      nodes: res.nodes,
      members: res.members,
      summary: `Warren Truss (H=${res.trussHeightM.toFixed(1)} m): max |F|=${res.maxAbsForceKn} kN (FoS=${res.factorOfSafety}).`,
    };
  },
  evaluateArchitectureBraessOffline(payload?: { shortcut_open?: boolean; shortcut_delay?: number; demand_scale?: number }): import("../../core/types").ArchitectureBraessResult {
    const res = evaluateBraessTraffic({
      shortcutOpen: payload?.shortcut_open,
      shortcutDelay: payload?.shortcut_delay,
      demandScale: payload?.demand_scale,
    });
    return {
      shortcut_open: res.shortcutOpen,
      shortcut_delay: res.shortcutDelay,
      demand_scale: res.demandScale,
      closed_commute_min: res.closedCommuteMin,
      eq_commute_min: res.eqCommuteMin,
      delta_min: res.deltaMin,
      paradox_active: res.paradoxActive,
      price_of_anarchy: res.priceOfAnarchy,
      shortcut_share: res.shortcutShare,
      top_share: res.topShare,
      bottom_share: res.bottomShare,
      edge_flows: res.edgeFlows,
      toll_curve: res.tollCurve,
      summary: `Braess (${res.shortcutOpen ? "OPEN" : "CLOSED"}): ${res.eqCommuteMin} min.`,
    };
  },
  evaluateArchitectureSolarOffline(payload?: { season?: "winter" | "summer"; overhang_m?: number; thermal_mass?: number; r_value?: number }): import("../../core/types").ArchitectureSolarResult {
    const res = evaluatePassiveSolar({
      season: payload?.season,
      overhangM: payload?.overhang_m,
      thermalMass: payload?.thermal_mass,
      rValue: payload?.r_value,
    });
    return {
      season: res.season,
      overhang_m: res.overhangM,
      thermal_mass: res.thermalMass,
      r_value: res.rValue,
      solar_alt_deg: res.solarAltDeg,
      sunlit_pct: res.sunlitPct,
      comfort_hours: res.comfortHours,
      min_indoor_c: res.minIndoorC,
      max_indoor_c: res.maxIndoorC,
      daily_swing_c: res.dailySwingC,
      hourly: res.hourly,
      summary: `Passive Solar (${res.season}): ${res.minIndoorC}–${res.maxIndoorC}°C (${res.comfortHours}/24h comfort).`,
    };
  },
  evaluateArchitectureSeismicOffline(payload?: { tmd_mass_ratio?: number; tmd_tuning?: number; tmd_damping?: number; quake_freq_hz?: number; base_isolated?: boolean }): import("../../core/types").ArchitectureSeismicResult {
    const res = evaluateSeismicDamper({
      tmdMassRatio: payload?.tmd_mass_ratio,
      tmdTuning: payload?.tmd_tuning,
      tmdDamping: payload?.tmd_damping,
      quakeFreqHz: payload?.quake_freq_hz,
      baseIsolated: payload?.base_isolated,
    });
    return {
      tmd_mass_ratio: res.tmdMassRatio,
      tmd_tuning: res.tmdTuning,
      tmd_damping: res.tmdDamping,
      quake_freq_hz: res.quakeFreqHz,
      base_isolated: res.baseIsolated,
      quake_amp: res.quakeAmp,
      bare_quake_amp: res.bareQuakeAmp,
      sway_reduction_pct: res.swayReductionPct,
      peak_amp: res.peakAmp,
      collapse_risk: res.collapseRisk,
      spectrum: res.spectrum,
      summary: `Seismic response: ${res.quakeAmp}x (−${res.swayReductionPct}%).`,
    };
  },
  checkArchitectureQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getArchitectureCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getPharmaCurriculum(): import("../../core/types").PharmaCurriculum {
    const emb = (embedded as Record<string, any>).pharma?.curriculum;
    if (emb) return emb as import("../../core/types").PharmaCurriculum;
    return {
      factory_id: "pharma",
      title: "Pharmacology, Dosing & Immunology",
      subtitle: "",
      units: [],
      labs: [],
      pk_presets: [],
      receptor_presets: [],
      immunity_presets: [],
      resistance_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluatePharmaPkOffline(payload?: { dose_mg?: number; interval_h?: number; half_life_h?: number; loading_mult?: number; clearance_scale?: number }): import("../../core/types").PharmaPkResult {
    return evaluatePkDosing({
      doseMg: payload?.dose_mg,
      intervalH: payload?.interval_h,
      halfLifeH: payload?.half_life_h,
      loadingMult: payload?.loading_mult,
      clearanceScale: payload?.clearance_scale,
    });
  },
  evaluatePharmaReceptorOffline(payload?: { mode?: "full_agonist" | "competitive" | "noncompetitive" | "partial_agonist"; inhibitor_conc?: number; hill_n?: number }): import("../../core/types").PharmaReceptorResult {
    return evaluateReceptorPd({
      mode: payload?.mode,
      inhibitorConc: payload?.inhibitor_conc,
      hillN: payload?.hill_n,
    });
  },
  evaluatePharmaImmunityOffline(payload?: { memory_primed?: boolean; immune_strength?: number; virulence_rate?: number }): import("../../core/types").PharmaImmunityResult {
    return evaluateAdaptiveImmunity({
      memoryPrimed: payload?.memory_primed,
      immuneStrength: payload?.immune_strength,
      virulenceRate: payload?.virulence_rate,
    });
  },
  evaluatePharmaResistanceOffline(payload?: { antibiotic_conc?: number; stop_day?: number; combo_therapy?: boolean }): import("../../core/types").PharmaResistanceResult {
    return evaluateResistanceEvolution({
      antibioticConc: payload?.antibiotic_conc,
      stopDay: payload?.stop_day,
      comboTherapy: payload?.combo_therapy,
    });
  },
  checkPharmaQuizOffline(payload: { question_id: string; selected_index: number }): { correct: boolean; correct_index: number; explanation: string; score: number } {
    const curr = _self().getPharmaCurriculum();
    const q = curr.quiz_questions.find((x) => x.id === payload.question_id);
    if (!q) return { correct: false, correct_index: 0, explanation: "Offline check", score: 0 };
    const ok = Number(payload.selected_index) === Number(q.correct_index);
    return { correct: ok, correct_index: q.correct_index, explanation: q.explanation, score: ok ? 1 : 0 };
  },
  getDesignCurriculum(): import("../../core/types").DesignCurriculum {
    const emb = (embedded as Record<string, any>).design?.curriculum;
    if (emb) return emb as import("../../core/types").DesignCurriculum;
    return {
      factory_id: "design",
      title: "Visual Design, Typography & Color Science",
      subtitle: "",
      units: [],
      labs: [],
      color_presets: [],
      type_presets: [],
      gestalt_presets: [],
      optics_presets: [],
      quiz_questions: [],
      rubric_challenges: [],
      srs_cards: [],
      landmarks: [],
      library: [],
      glossary: [],
      related_videos: [],
    };
  },
  evaluateDesignColorOffline(payload?: { hue_deg?: number; lightness?: number; chroma?: number; bg_hex_mode?: "dark" | "light" }): import("../../core/types").DesignColorResult {
    return evaluateColorContrast({
      hueDeg: payload?.hue_deg,
      lightness: payload?.lightness,
      chroma: payload?.chroma,
      bgHexMode: payload?.bg_hex_mode,
    });
  },
  evaluateDesignTypographyOffline(payload?: { base_px?: number; scale_ratio?: number; line_height?: number; measure_ch?: number; grid_unit_px?: number }): import("../../core/types").DesignTypographyResult {
    return evaluateTypographyGrid({
      basePx: payload?.base_px,
      scaleRatio: payload?.scale_ratio,
      lineHeight: payload?.line_height,
      measureCh: payload?.measure_ch,
      gridUnitPx: payload?.grid_unit_px,
    });
  },
  evaluateDesignGestaltOffline(payload?: { inner_gap_px?: number; outer_gap_px?: number; color_contrast?: number; common_region?: boolean; accent_ratio?: number }): import("../../core/types").DesignGestaltResult {
    return evaluateGestaltHierarchy({
      innerGapPx: payload?.inner_gap_px,
      outerGapPx: payload?.outer_gap_px,
      colorContrast: payload?.color_contrast,
      commonRegion: payload?.common_region,
      accentRatio: payload?.accent_ratio,
    });
  },
  evaluateDesignOpticsOffline(payload?: { focal_length_mm?: number; aperture_f?: number; subject_dist_m?: number; sensor_crop?: number }): import("../../core/types").DesignOpticsResult {
    return evaluateCameraOptics({
      focalLengthMm: payload?.focal_length_mm,
      apertureF: payload?.aperture_f,
      subjectDistM: payload?.subject_dist_m,
      sensorCrop: payload?.sensor_crop,
    });
  },
  };
}
