import type { OfflineStoreSelf } from "./selfType";
import type {
  AgentsCurriculum,
  AgentsEvalResult,
  AgentsRagResult,
  AudioBriefingResponse,
  CyberCurriculum,
  FactoryInfo,
  GenChemCurriculum,
  GenChemPhaseResult,
  GenChemVseprResult,
  HashAnalyzeResult,
  JwtInspectResult,
  LibrarySearchResponse,
  LlmAttentionResult,
  LlmCurriculum,
  LlmEmbeddingResult,
  LlmSamplingResult,
  LlmVramResult,
  MistakeReplayResponse,
  MlBackpropResult,
  MlBiasVarianceResult,
  MlCurriculum,
  MlOptimizerResult,
  MlThresholdResult,
  MoleculeAnalysis,
  OrgoCurriculum,
  QuantumBlochResult,
  QuantumCircuitResult,
  QuantumCurriculum,
  QuantumTunnelResult,
  QuantumWaveResult,
  SneSimulationResult,
  SrsSettings,
  SuiteInfoResponse,
  TlsEvaluateResult,
  TutorCitation,
} from "../../core/types";
import type {
  Cpx,
} from "./core";
import {
  buildObsidianVaultFiles,
  buildZipUint8Array,
  cAbs2,
  cAdd,
  cConj,
  cFmt,
  cMul,
  callGeminiBrowser,
  computeSummary,
  embedded,
  ensureStandaloneSeedReady,
  gateMat,
  getByokGeminiKey,
  getEffectiveSrsSettings,
  loadState,
  parseAudioBriefingJson,
  saveState,
  searchEmbeddedLibrary,
  streamGeminiBrowser,
} from "./core";

export function makeOfflineStorePart01(_self: () => OfflineStoreSelf) {
  return {
  ensureReady(): Promise<void> {
    return ensureStandaloneSeedReady();
  },
  getSrsSettings(): SrsSettings {
    return { ...getEffectiveSrsSettings(loadState()) };
  },
  updateSrsSettings(payload: Partial<SrsSettings>): SrsSettings {
    const state = loadState();
    const prev = getEffectiveSrsSettings(state);
    const next: SrsSettings = {
      scheduler: payload.scheduler === "sm2" ? "sm2" : payload.scheduler === "fsrs" ? "fsrs" : prev.scheduler,
      desired_retention: Math.max(0.8, Math.min(0.97, Number(payload.desired_retention ?? prev.desired_retention))),
    };
    state.srs_settings = next;
    saveState(state);
    return { ...next };
  },
  searchLibraryOffline(
    q: string,
    opts?: { kind?: string; factory_id?: string; limit?: number }
  ): LibrarySearchResponse {
    return searchEmbeddedLibrary(embedded as Record<string, any>, loadState(), q, opts);
  },
  getMistakeReplayOffline(factoryId?: string, limit = 30): MistakeReplayResponse {
    const state = loadState();
    const factories = Array.isArray(embedded.factories) ? embedded.factories : [];
    const nameMap = new Map(factories.map((f) => [f.id, f.name]));
    const drillMistakes = state.drills
      .filter((d) => d.score < 100 && (!factoryId || d.factory_id === factoryId))
      .slice(0, limit)
      .map((d) => ({
        id: d.id,
        factory_id: d.factory_id,
        factory_name: nameMap.get(d.factory_id) || d.factory_id,
        drill_type: d.drill_type,
        topic: d.topic,
        prompt: d.prompt,
        user_answer: d.user_answer,
        score: d.score,
        created_at: d.created_at,
      }));
    const lapsedCards = state.cards
      .filter((c) => c.lapses > 0 && (!factoryId || c.factory_id === factoryId))
      .slice(0, limit);
    return { total: drillMistakes.length + lapsedCards.length, drill_mistakes: drillMistakes, lapsed_cards: lapsedCards };
  },
  getActivityPulseOffline(): { active_factory_ids: string[]; by_factory: Record<string, { notes: number; discussions: number; reviews: number; drills: number; total: number }> } {
    const state = loadState();
    const byFactory: Record<string, { notes: number; discussions: number; reviews: number; drills: number; total: number }> = {};
    const ensure = (fid: string) => (byFactory[fid] = byFactory[fid] || { notes: 0, discussions: 0, reviews: 0, drills: 0, total: 0 });
    for (const n of state.codex_notes || []) { ensure(n.factory_id).notes += 1; }
    for (const d of state.saved_tutor_discussions || []) { ensure(d.factory_id).discussions += 1; }
    for (const c of state.cards || []) { if (c.last_reviewed_at) ensure(c.factory_id).reviews += 1; }
    for (const dr of state.drills || []) { ensure(dr.factory_id).drills += 1; }
    const active: string[] = [];
    for (const [fid, rec] of Object.entries(byFactory)) {
      rec.total = rec.notes + rec.discussions + rec.reviews + rec.drills;
      if (rec.total > 0) active.push(fid);
    }
    return { active_factory_ids: active, by_factory: byFactory };
  },
  downloadObsidianVaultZip(): void {
    const files = buildObsidianVaultFiles(loadState(), embedded as Record<string, any>);
    const zipBytes = buildZipUint8Array(files);
    const blob = new Blob([zipBytes as BlobPart], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cogworks-obsidian-vault.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  async askTutorLiveOrOffline(
    payload: {
      factory_id: string;
      context_key: string;
      topic: string;
      context_text: string;
      message: string;
      reveal_answer?: boolean;
      use_library_search?: boolean;
    },
    callbacks?: {
      onMeta?: (meta: { model_used: string; citations: TutorCitation[] }) => void;
      onDelta?: (text: string) => void;
      onDone?: (done: { reply: string; model_used: string; citations: TutorCitation[] }) => void;
    }
  ): Promise<{ reply: string; model_used: string; citations: TutorCitation[] }> {
    const state = loadState();
    const citations: TutorCitation[] = payload.use_library_search
      ? searchEmbeddedLibrary(embedded as Record<string, any>, state, payload.message, { limit: 4 }).results
      : [];
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      const r = _self().getTutorReplyOffline(payload.context_key, payload.topic, payload.context_text, payload.message, Boolean(payload.reveal_answer));
      const done = { reply: r.reply, model_used: r.model_used, citations };
      callbacks?.onMeta?.({ model_used: done.model_used, citations });
      callbacks?.onDelta?.(done.reply);
      callbacks?.onDone?.(done);
      return done;
    }
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const list = (state.tutor_history[payload.context_key] = state.tutor_history[payload.context_key] || []);
    const historySnapshot = [...list];
    const citeBlock = citations.length
      ? `\n\nRelevant CogWorks library passages:\n${citations.map((c, i) => `[${i + 1}] ${c.title} (${c.factory_name}): ${c.snippet}`).join("\n")}\nCite relevant passages inline like [1].`
      : "";
    const systemInstruction = payload.reveal_answer
      ? `You are Athena, the CogWorks Socratic Coach. Give a clear, accurate, direct walkthrough for "${payload.topic}" in studio "${payload.factory_id}". Context: ${payload.context_text}${citeBlock}`
      : `You are Athena, the CogWorks Socratic Coach. Guide the learner with curiosity, intuition, and concise Socratic questions (do not dump the full final answer immediately) for "${payload.topic}" in studio "${payload.factory_id}". Context: ${payload.context_text}${citeBlock}`;
    callbacks?.onMeta?.({ model_used: `byok:${model}`, citations });
    const reply = await streamGeminiBrowser({
      apiKey,
      model,
      systemInstruction,
      history: historySnapshot,
      userMessage: payload.message,
      onDelta: callbacks?.onDelta,
    });
    const finalReply = reply || "No response text returned from Gemini.";
    list.push({ role: "user", content: payload.message });
    list.push({ role: "assistant", content: finalReply, model_used: `byok:${model}`, citations });
    saveState(state);
    const done = { reply: finalReply, model_used: `byok:${model}`, citations };
    callbacks?.onDone?.(done);
    return done;
  },
  async critiqueSketchLiveOrOffline(payload: {
    factory_id: string;
    context_key?: string;
    topic: string;
    prompt: string;
    image_data_url: string;
    reveal_answer?: boolean;
  }): Promise<{ reply: string; model_used: string }> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      return {
        reply: `**Athena · Visual Self-Check (${payload.topic} — Browser Mode)**\n\nAdd a Gemini API key in **AI Settings** for live multimodal sketch critique.\n\nQuick self-check: verify labels/units, arrow direction from cause to effect, and one extreme boundary case on your sketch.`,
        model_used: "offline-heuristic",
      };
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const base64 = (payload.image_data_url || "").replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
    const reply = await callGeminiBrowser({
      apiKey,
      model,
      systemInstruction: payload.reveal_answer
        ? `You are Athena inspecting a learner's chalkboard sketch for "${payload.topic}" (${payload.factory_id}). Give clear, specific visual feedback and corrections.`
        : `You are Athena inspecting a learner's chalkboard sketch for "${payload.topic}" (${payload.factory_id}). Highlight what looks right and ask 1–2 targeted Socratic questions about any error or missing label.`,
      parts: [
        { text: payload.prompt || "Review my sketch and check for accuracy, signs, and missing labels." },
        { inline_data: { mime_type: "image/png", data: base64 } },
      ],
    });
    return { reply: reply || "Could not read a critique from Gemini.", model_used: `byok:${model}` };
  },
  async generateAudioBriefingLiveOrOffline(payload: {
    factory_id: string;
    title: string;
    source_text: string;
    focus?: string;
  }): Promise<AudioBriefingResponse> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      const lead = (payload.source_text || "").replace(/\s+/g, " ").trim().slice(0, 180);
      return {
        factory_id: payload.factory_id,
        title: payload.title,
        model_used: "offline-heuristic",
        turns: [
          { speaker: "Host", text: `Today we are unpacking ${payload.title}. What is the core intuition?` },
          { speaker: "Athena", text: lead || `${payload.title} connects simple local rules to big-picture patterns.` },
          { speaker: "Host", text: "What common trap should I watch for?" },
          { speaker: "Athena", text: "Test an extreme boundary case first — most misunderstandings show up at the edges." },
          { speaker: "Host", text: "What should I try next?" },
          { speaker: "Athena", text: "Open the matching Play Lab or do a 2-card recall check right inside the unit." },
        ],
      };
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const raw = await callGeminiBrowser({
      apiKey,
      model,
      responseMimeType: "application/json",
      systemInstruction: "Generate a crisp 6-turn educational podcast dialogue between speakers \"Host\" and \"Athena\". Return JSON: {\"turns\":[{\"speaker\":\"Host\",\"text\":\"...\"},{\"speaker\":\"Athena\",\"text\":\"...\"}]}.",
      parts: [
        {
          text: `Topic: ${payload.title} (${payload.factory_id})\nFocus: ${payload.focus || "core intuition, common misconception, and next experiment"}\nSource:\n${(payload.source_text || "").slice(0, 3500)}`,
        },
      ],
    });
    return {
      factory_id: payload.factory_id,
      title: payload.title,
      model_used: `byok:${model}`,
      turns: parseAudioBriefingJson(raw, payload.title),
    };
  },
  getSuiteInfo(): SuiteInfoResponse {
    const state = loadState();
    const loreSummary = computeSummary(state);
    const factories: FactoryInfo[] = embedded.factories.map((f): FactoryInfo => {
      const wing =
        (f as FactoryInfo).wing ||
        (f.id === "inkwell" || f.id === "scoop"
          ? "press"
          : f.id === "cissp" || f.id === "mcat" || f.id === "deepdive" || f.id === "lsat" || f.id === "chemqual"
          ? "missions"
          : "lore");
      if (f.status !== "active") {
        const emptyMetrics: Record<string, string | number> = {};
        return { ...f, wing, metrics: emptyMetrics };
      }
      if ((wing === "press" || wing === "forge") && f.id === "inkwell") {
        const aiFlagged = state.inkwell_submissions.filter(
          (x) => x.ai_risk_level === "High" || x.ai_risk_level === "Elevated"
        ).length;
        const metrics: Record<string, string | number> = {
          submissions: state.inkwell_submissions.length,
          assignments: state.inkwell_assignments.length,
          rubrics: state.inkwell_rubrics.length,
          ai_flagged: aiFlagged,
        };
        return { ...f, wing, metrics };
      }
      if (wing === "missions" && f.id === "cissp") {
        const attempts = state.cissp_attempts || [];
        const readiness = _self().getCisspReadiness();
        const metrics: Record<string, string | number> = {
          domains: 8,
          cat_sessions: attempts.length,
          readiness_score: readiness.readiness_score,
          questions_answered: readiness.total_questions_answered,
        };
        return { ...f, wing, metrics };
      }
      if (wing === "missions" && f.id === "mcat") {
        const readiness = _self().getMcatReadiness();
        const metrics: Record<string, string | number> = {
          sections: 4,
          exam_sessions: 0,
          projected_score: readiness.projected_score,
          questions_answered: readiness.total_questions_answered,
        };
        return { ...f, wing, metrics };
      }
      const fSum = computeSummary(state, f.id);
      const labsList =
        f.id === "orgo"
          ? embedded.orgo.curriculum.labs
          : f.id === "quantum"
          ? embedded.quantum.curriculum.labs
          : f.id === "cyber"
          ? embedded.cyber.curriculum.labs
          : f.id === "ml"
          ? embedded.ml.curriculum.labs
          : f.id === "llm"
          ? embedded.llm.curriculum.labs
          : f.id === "gamedesign"
          ? embedded.gamedesign.curriculum.labs
          : f.id === "gameeng"
          ? embedded.gameeng.curriculum.labs
          : embedded.agents.curriculum.labs;
      const prefix =
        f.id === "orgo"
          ? "orgo-"
          : f.id === "quantum"
          ? "q-"
          : f.id === "cyber"
          ? "c-"
          : f.id === "ml"
          ? "ml-"
          : f.id === "llm"
          ? "llm-"
          : f.id === "gamedesign"
          ? "gd-"
          : f.id === "gameeng"
          ? "ge-"
          : "ag-";
      const totalLabSteps = labsList.reduce((acc, l) => acc + l.steps.length, 0);
      const doneSteps = Object.entries(state.lab_steps).filter(([k, v]) => v && k.startsWith(prefix)).length;
      const metrics: Record<string, string | number> = {
        units: 6,
        due_cards: fSum.due_now,
        total_cards: fSum.total_cards,
        mastered_cards: fSum.mastered_count,
        mastery_pct: fSum.mastery_pct,
        lab_steps_done: doneSteps,
        lab_steps_total: totalLabSteps,
        drills_completed: state.drills.filter((d) => d.factory_id === f.id).length,
      };
      return { ...f, wing, metrics };
    });
    return { suite: embedded.suite, summary: loreSummary, factories };
  },

  // ── Orgo ──
  getOrgoCurriculum(): OrgoCurriculum { return embedded.orgo.curriculum; },
  analyzeSmiles(smiles: string): MoleculeAnalysis {
    const clean = smiles.trim();
    const hit = embedded.orgo.molecules_by_smiles[clean] || Object.values(embedded.orgo.molecules_by_smiles).find((m) => m.canonical_smiles === clean);
    if (hit) return hit;
    throw new Error("Offline portable mode includes all 37 pre-rendered curriculum RDKit molecules.");
  },
  simulateSne(substrate: string, reagent: string, solvent: string, temperature: string): SneSimulationResult {
    const scores = { SN2: 0, SN1: 0, E2: 0, E1: 0 };
    const rules: string[] = [];
    if (substrate === "methyl") { scores.SN2 = 100; rules.push("Methyl has no β-H and zero steric hindrance."); }
    else if (substrate === "primary") {
      if (reagent === "bulky_base") { scores.E2 = 90; scores.SN2 = 10; }
      else { scores.SN2 = 90; scores.E2 = 10; }
      rules.push("Unhindered 1° α-carbon favors backside SN2 unless base is bulky.");
    } else if (substrate === "secondary") {
      if (reagent === "bulky_base" || reagent === "strong_nu_strong_base") { scores.E2 = 85; scores.SN2 = 15; }
      else if (reagent === "strong_nu_weak_base") { scores.SN2 = solvent === "aprotic" ? 92 : 76; scores.SN1 = 14; scores.E2 = 100 - scores.SN2 - 14; }
      else { scores.SN1 = temperature === "room" ? 70 : 42; scores.E1 = 100 - scores.SN1; }
      rules.push("2° sits at the crossroads of nucleophile strength, sterics, and solvent.");
    } else {
      if (reagent === "bulky_base" || reagent === "strong_nu_strong_base") { scores.E2 = 98; scores.E1 = 2; }
      else { scores.SN1 = temperature === "room" ? 68 : 32; scores.E1 = 100 - scores.SN1; }
      rules.push("3° blocks backside SN2 (0%).");
    }
    const major = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
    return {
      inputs: { substrate, reagent, solvent, temperature },
      percentages: scores,
      major_pathway: major,
      rate_law: major === "SN2" ? "Rate = k[Sub][Nu]" : major === "E2" ? "Rate = k[Sub][Base]" : "Rate = k[Sub]",
      stereochemistry: major === "SN2" ? "Backside inversion" : major === "E2" ? "Anti-periplanar 180°" : "Planar intermediate",
      regiochemistry: major === "E2" && reagent === "bulky_base" ? "Hofmann" : "Zaitsev / Direct",
      rules,
    };
  },
  checkSpectroscopy(mysteryId: string, candidateId: string) {
    const m = embedded.orgo.curriculum.spectroscopy.find((x) => x.id === mysteryId);
    if (!m) throw new Error("Mystery not found");
    const correct = m.correct_id === candidateId;
    const chosen = m.candidates.find((c) => c.id === candidateId);
    return { correct, chosen_name: chosen?.name || candidateId, correct_id: m.correct_id, walkthrough: correct ? m.walkthrough : m.hints[0] };
  },
  analyzeOrgoPhysOrgOffline(payload?: { mode?: "hammett" | "pericyclic" | "kie_curtin" }): import("../../core/types").OrgoPhysOrgResult {
    return {
      mode: payload?.mode || "hammett",
      hammett: {
        reactions: [{ id: "sn1_cumyl", label: "Cumyl Chloride Solvolysis (sigma+)", rho: -4.54 }],
        substituents: [{ id: "p-OMe", label: "p-OMe", sigma: -0.27, sigma_plus: -0.78, sigma_minus: -0.26 }],
        reaction_id: "sn1_cumyl",
        reaction_label: "Cumyl Chloride Solvolysis (sigma+)",
        rho: -4.54,
        sigma_scale: "sigma_plus",
        substituent_id: "p-OMe",
        sigma_value: -0.78,
        log_kx_kh: 3.541,
        kx_kh_ratio: 3476.96,
        charge_sign: "Strong positive benzylic carbocation buildup",
        intuition: "Run live backend for interactive Hammett sigma+/sigma-, Woodward-Hoffmann & KIE plots.",
        plot_points: [],
      },
      pericyclic: {
        reactions: [{ id: "electro_6e", label: "6pi Electrocyclization", pi_electrons: 6 }],
        reaction_id: "electro_6e",
        label: "6pi Electrocyclization (1,3,5-Hexatriene <-> Cyclohexadiene)",
        pi_electrons: 6,
        huckel_class: "4n+2 (Aromatic TS thermally)",
        condition: "thermal",
        mode_result: "Disrotatory Allowed",
        frontier_mo: "Psi3 HOMO (2 nodes)",
        stereochem: "Thermal 6pi ring closure puts trans,trans ends cis.",
        allowed: true,
        explanation: "Run live backend for interactive Woodward-Hoffmann thermal vs UV flipping.",
      },
      kie_curtin: {
        temp_k: 298.15,
        ts_symmetry: "symmetric",
        primary_kie: 6.95,
        secondary_alpha_normal: 1.19,
        secondary_alpha_inverse: 0.84,
        dg_conf_kj: 7.0,
        ddg_ts_kj: 9.0,
        minor_conformer_pct: 5.6,
        minor_path_product_pct: 97.4,
        product_ratio: 37.7,
        kie_note: "Symmetric linear H-transfer maximizes ZPE KIE (~6.9 at 298 K).",
        curtin_note: "Minor conformer produces 97.4% of product when its TS barrier sits 9 kJ/mol lower.",
      },
    };
  },

  // ── Quantum ──
  getQuantumCurriculum(): QuantumCurriculum { return embedded.quantum.curriculum; },
  solveWavefunction(n: number, width_nm: number, mix_n2?: number | null, phase_rad = 0): QuantumWaveResult {
    const e1 = 0.37603 / (width_nm * width_nm);
    const norm = Math.sqrt(2 / width_nm);
    const points: QuantumWaveResult["points"] = [];
    const pts = 101;
    const dx = width_nm / (pts - 1);
    let mX = 0; let mX2 = 0;
    const n2 = mix_n2 && mix_n2 !== n ? mix_n2 : null;
    for (let i = 0; i < pts; i++) {
      const x = i * dx;
      const p1 = norm * Math.sin((n * Math.PI * x) / width_nm);
      let pr = p1; let pi = 0; let prob = p1 * p1;
      if (n2) {
        const p2 = norm * Math.sin((n2 * Math.PI * x) / width_nm);
        pr = Math.SQRT1_2 * (p1 + Math.cos(phase_rad) * p2);
        pi = Math.SQRT1_2 * (Math.sin(phase_rad) * p2);
        prob = pr * pr + pi * pi;
      }
      const w = i === 0 || i === pts - 1 ? 0.5 * dx : dx;
      mX += x * prob * w;
      mX2 += x * x * prob * w;
      points.push({ x: Number(x.toFixed(4)), psi_real: Number(pr.toFixed(4)), psi_imag: Number(pi.toFixed(4)), prob: Number(prob.toFixed(4)) });
    }
    return {
      n,
      mix_n2: n2,
      phase_rad,
      width_nm,
      energy_ev: Number((n * n * e1).toFixed(4)),
      energy_levels: [1, 2, 3, 4, 5, 6].map((k) => ({ n: k, energy_ev: Number((k * k * e1).toFixed(4)) })),
      nodes: n2 ? null : n - 1,
      integral_check: 1.0,
      mean_x_nm: Number(mX.toFixed(4)),
      delta_x_nm: Number(Math.sqrt(Math.max(0, mX2 - mX * mX)).toFixed(4)),
      points,
    };
  },
  solveTunneling(energy_ev: number, barrier_ev: number, width_nm: number): QuantumTunnelResult {
    const kC = 5.12317;
    let kappa = 0; let t = 1; let regime = "threshold";
    if (energy_ev < barrier_ev - 1e-4) {
      kappa = kC * Math.sqrt(barrier_ev - energy_ev);
      const arg = Math.min(50, kappa * width_nm);
      t = 1 / (1 + (barrier_ev * barrier_ev / (4 * energy_ev * (barrier_ev - energy_ev))) * Math.sinh(arg) ** 2);
      regime = "sub_barrier_tunneling";
    } else if (energy_ev > barrier_ev + 1e-4) {
      kappa = kC * Math.sqrt(energy_ev - barrier_ev);
      t = 1 / (1 + (barrier_ev * barrier_ev / (4 * energy_ev * (energy_ev - barrier_ev))) * Math.sin(kappa * width_nm) ** 2);
      regime = "above_barrier_resonance";
    }
    const r = Math.max(0, 1 - t);
    const kOut = kC * Math.sqrt(energy_ev);
    const ampOut = Math.sqrt(Math.max(0.002, t));
    const envelope: { x: number; psi: number }[] = [];
    for (let i = 0; i < 100; i++) {
      const x = -0.7 + (i / 99) * (width_nm + 1.4);
      const psi = x < 0 ? Math.cos(kOut * x) + 0.4 * Math.sqrt(r) * Math.cos(-kOut * x + 0.4) : x <= width_nm ? (energy_ev < barrier_ev ? Math.exp(-Math.min(20, kappa * x)) : Math.cos(kappa * x)) : ampOut * Math.cos(kOut * (x - width_nm));
      envelope.push({ x: Number(x.toFixed(3)), psi: Number(psi.toFixed(4)) });
    }
    return { energy_ev, barrier_ev, width_nm, regime, kappa_nm_inv: Number(kappa.toFixed(3)), transmission: Number(t.toFixed(6)), transmission_pct: Number((t * 100).toFixed(3)), reflection: Number(r.toFixed(6)), reflection_pct: Number((r * 100).toFixed(3)), envelope };
  },
  runBloch(gates: string[], shots = 100): QuantumBlochResult {
    let a: Cpx = [1, 0]; let b: Cpx = [0, 0];
    for (const g of gates) {
      const [u00, u01, u10, u11] = gateMat(g);
      const na = cAdd(cMul(u00, a), cMul(u01, b));
      const nb = cAdd(cMul(u10, a), cMul(u11, b));
      a = na; b = nb;
    }
    const p0 = cAbs2(a); const p1 = cAbs2(b);
    const ab = cMul(cConj(a), b);
    const bx = Number((2 * ab[0]).toFixed(4));
    const by = Number((2 * ab[1]).toFixed(4));
    const bz = Number((p0 - p1).toFixed(4));
    return {
      gates,
      alpha: { real: Number(a[0].toFixed(4)), imag: Number(a[1].toFixed(4)), text: cFmt(a) },
      beta: { real: Number(b[0].toFixed(4)), imag: Number(b[1].toFixed(4)), text: cFmt(b) },
      ket_display: `(${cFmt(a)})|0⟩ + (${cFmt(b)})|1⟩`,
      bloch: { x: bx, y: by, z: bz, theta_deg: Number((Math.acos(Math.max(-1, Math.min(1, bz))) * 180 / Math.PI).toFixed(1)), phi_deg: Number((Math.atan2(by, bx) * 180 / Math.PI).toFixed(1)) },
      probabilities: { "0": Number(p0.toFixed(4)), "1": Number(p1.toFixed(4)) },
      counts: { "0": Math.round(p0 * shots), "1": shots - Math.round(p0 * shots) },
    };
  },
  runCircuit(ops: { gate: string; target: number; control?: number }[], shots = 200): QuantumCircuitResult {
    let st: Cpx[] = [[1, 0], [0, 0], [0, 0], [0, 0]];
    for (const op of ops) {
      const g = op.gate.toUpperCase();
      if (g === "CNOT") {
        st = (op.control ?? 0) === 0 ? [st[0], st[1], st[3], st[2]] : [st[0], st[3], st[2], st[1]];
      } else if (g === "CZ") {
        st = [st[0], st[1], st[2], [-st[3][0], -st[3][1]]];
      } else {
        const [u00, u01, u10, u11] = gateMat(g);
        const nxt: Cpx[] = [[0, 0], [0, 0], [0, 0], [0, 0]];
        if (op.target === 0) {
          for (const q1 of [0, 1]) {
            nxt[q1] = cAdd(cMul(u00, st[q1]), cMul(u01, st[2 + q1]));
            nxt[2 + q1] = cAdd(cMul(u10, st[q1]), cMul(u11, st[2 + q1]));
          }
        } else {
          for (const q0 of [0, 1]) {
            nxt[q0 * 2] = cAdd(cMul(u00, st[q0 * 2]), cMul(u01, st[q0 * 2 + 1]));
            nxt[q0 * 2 + 1] = cAdd(cMul(u10, st[q0 * 2]), cMul(u11, st[q0 * 2 + 1]));
          }
        }
        st = nxt;
      }
    }
    const labels = ["00", "01", "10", "11"];
    const rho00 = cAbs2(st[0]) + cAbs2(st[1]);
    const rho11 = cAbs2(st[2]) + cAbs2(st[3]);
    const rho01 = cAdd(cMul(st[0], cConj(st[2])), cMul(st[1], cConj(st[3])));
    const purity = Number(Math.max(0.5, Math.min(1, rho00 * rho00 + rho11 * rho11 + 2 * cAbs2(rho01))).toFixed(4));
    return {
      ops,
      amplitudes: labels.map((basis, i) => {
        const p = cAbs2(st[i]);
        return { basis, prob: Number(p.toFixed(4)), pct: Number((p * 100).toFixed(1)), real: Number(st[i][0].toFixed(4)), imag: Number(st[i][1].toFixed(4)), text: cFmt(st[i]), phase_deg: Number((Math.atan2(st[i][1], st[i][0]) * 180 / Math.PI).toFixed(1)), shots: Math.round(p * shots) };
      }),
      purity,
      entangled: purity < 0.99,
      classification: purity <= 0.55 ? "Maximally Entangled (Bell)" : purity < 0.99 ? "Partially Entangled" : "Separable Product State",
    };
  },

  // ── Cyber ──
  getCyberCurriculum(): CyberCurriculum { return embedded.cyber.curriculum; },
  inspectJwt(scenario: string): JwtInspectResult {
    const header = { alg: scenario === "alg_none" ? "none" : "HS256", typ: "JWT" };
    const payload = { sub: "usr_1042", email: "analyst@cogworks.local", role: scenario === "alg_none" || scenario === "tampered_role" ? "admin" : "student", exp: scenario === "expired" ? 1600000000 : 1999999999 };
    const enc = (o: any) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const token = `${enc(header)}.${enc(payload)}.${scenario === "alg_none" ? "" : "offlineDemoHmacSig"}`;
    const valid = scenario === "valid";
    const findings = valid
      ? [{ severity: "PASS", detail: "Strict alg allowlist + valid signature + unexpired token." }]
      : [{ severity: "CRITICAL", detail: `Failed verification for scenario '${scenario}' — reject token on server.` }];
    return { scenario, token, valid, signature_verified: valid, header, payload, findings, remediation: "Enforce explicit algorithm allowlist on server, strong keys, and validate exp." };
  },
  analyzeHash(password: string, salt = "cogworks-salt-01"): HashAnalyzeResult {
    let pool = 0;
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(password)) pool += 33;
    const entropy = password ? Number((password.length * Math.log2(Math.max(1, pool))).toFixed(1)) : 0;
    return {
      length: password.length,
      charset_pool: Math.max(1, pool),
      entropy_bits: entropy,
      strength_tier: entropy < 35 ? "Weak (Instant GPU Crack)" : entropy < 60 ? "Moderate" : "Strong Entropy",
      common_dictionary_hit: ["password", "password123", "123456", "admin"].includes(password.toLowerCase()),
      sha256_unsalted: "(run live server for WebCrypto/SHA-256 digest preview)",
      pbkdf2_100k_salted: "(run live server for 100k PBKDF2-HMAC-SHA256 digest)",
      salt_used: salt,
      recommendation: "Use Argon2id or PBKDF2 with a unique random per-user salt.",
    };
  },
  evaluateTls(cfg: { expired_cert: boolean; self_signed: boolean; legacy_tls10: boolean; missing_hsts: boolean }): TlsEvaluateResult {
    let score = 100;
    const issues: TlsEvaluateResult["issues"] = [];
    if (cfg.expired_cert) { score -= 35; issues.push({ control: "X.509 Validity", risk: "HIGH", msg: "Expired cert fails browser trust." }); }
    if (cfg.self_signed) { score -= 40; issues.push({ control: "CA Trust", risk: "CRITICAL", msg: "Self-signed cert allows active MITM impersonation." }); }
    if (cfg.legacy_tls10) { score -= 30; issues.push({ control: "Protocol Floor", risk: "HIGH", msg: "TLS 1.0/1.1 enables downgrade attacks." }); }
    if (cfg.missing_hsts) { score -= 15; issues.push({ control: "HSTS", risk: "MEDIUM", msg: "Initial HTTP hop susceptible to SSL stripping." }); }
    score = Math.max(0, score);
    return { score, grade: score === 100 ? "A+" : score >= 85 ? "A" : score >= 70 ? "B" : score >= 50 ? "C" : "F", forward_secrecy: !cfg.legacy_tls10, issues: issues.length ? issues : [{ control: "TLS 1.3", risk: "OK", msg: "Strong baseline active." }] };
  },
  checkOwasp(challengeId: string, patchIndex: number) {
    const ch = embedded.cyber.curriculum.owasp_challenges.find((x) => x.id === challengeId);
    if (!ch) throw new Error("Challenge not found");
    return { correct: patchIndex === ch.correct_index, correct_index: ch.correct_index, explanation: ch.explanation };
  },
  checkSoc(scenarioId: string, tactic: string, containmentIndex: number) {
    const sc = embedded.cyber.curriculum.soc_scenarios.find((x) => x.id === scenarioId);
    if (!sc) throw new Error("Scenario not found");
    return {
      correct: tactic === sc.correct_tactic && containmentIndex === sc.correct_containment,
      tactic_ok: tactic === sc.correct_tactic,
      contain_ok: containmentIndex === sc.correct_containment,
      correct_tactic: sc.correct_tactic,
      correct_containment: sc.correct_containment,
      debrief: sc.debrief,
    };
  },

  // ── ML Foundations Offline ──
  getMlCurriculum(): MlCurriculum { return embedded.ml.curriculum; },
  simulateMlOptimizer(p: { surface: string; optimizer: string; lr: number; steps?: number; momentum?: number }): MlOptimizerResult {
    const steps = Math.max(5, Math.min(80, p.steps || 35));
    const lr = Math.max(0.005, Math.min(1.5, p.lr || 0.15));
    const beta1 = p.momentum ?? 0.85;
    let x = p.surface === "saddle_point" ? 2.6 : p.surface === "convex_bowl" ? 3.2 : 3.6;
    let y = p.surface === "saddle_point" ? 0.08 : p.surface === "convex_bowl" ? 2.8 : 2.1;
    let vx = 0, vy = 0, mx = 0, my = 0, v2x = 0, v2y = 0, diverged = false;
    const lossFn = (xv: number, yv: number): [number, number, number] => {
      if (p.surface === "convex_bowl") return [xv * xv + 1.4 * yv * yv, 2 * xv, 2.8 * yv];
      if (p.surface === "saddle_point") return [0.6 * xv * xv - 0.5 * yv * yv + 0.08 * yv ** 4 + 1, 1.2 * xv, -yv + 0.32 * yv ** 3];
      return [0.5 * (0.2 * xv * xv + 6 * yv * yv), 0.2 * xv, 6 * yv];
    };
    const [loss0] = lossFn(x, y);
    const trajectory: MlOptimizerResult["trajectory"] = [{ step: 0, x: Number(x.toFixed(4)), y: Number(y.toFixed(4)), loss: Number(loss0.toFixed(4)) }];
    for (let t = 1; t <= steps; t++) {
      const [, gx, gy] = lossFn(x, y);
      if (p.optimizer === "sgd") { x -= lr * gx; y -= lr * gy; }
      else if (p.optimizer === "momentum") { vx = beta1 * vx + gx; vy = beta1 * vy + gy; x -= lr * vx; y -= lr * vy; }
      else {
        mx = 0.9 * mx + 0.1 * gx; my = 0.9 * my + 0.1 * gy;
        v2x = 0.99 * v2x + 0.01 * gx * gx; v2y = 0.99 * v2y + 0.01 * gy * gy;
        const mxh = mx / (1 - 0.9 ** t), myh = my / (1 - 0.9 ** t);
        const vxh = v2x / (1 - 0.99 ** t), vyh = v2y / (1 - 0.99 ** t);
        x = x * (1 - lr * 0.01) - lr * mxh / (Math.sqrt(vxh) + 1e-8);
        y = y * (1 - lr * 0.01) - lr * myh / (Math.sqrt(vyh) + 1e-8);
      }
      const [nl] = lossFn(x, y);
      if (!Number.isFinite(nl) || Math.abs(x) > 50 || Math.abs(y) > 50) { diverged = true; break; }
      trajectory.push({ step: t, x: Number(x.toFixed(4)), y: Number(y.toFixed(4)), loss: Number(nl.toFixed(4)) });
    }
    const fl = trajectory[trajectory.length - 1]?.loss ?? loss0;
    return { surface: p.surface, optimizer: p.optimizer, lr, steps, diverged, initial_loss: Number(loss0.toFixed(4)), final_loss: fl, trajectory, takeaway: diverged ? "Learning rate exceeded local curvature limit." : `${p.optimizer.toUpperCase()} converged to loss ${fl}.` };
  },
  simulateMlBackprop(p: { activation: string; depth: number; init_scale: number; residual: boolean }): MlBackpropResult {
    const derivGain = p.activation === "sigmoid" ? 0.25 : p.activation === "tanh" ? 0.65 : p.activation === "relu" ? 0.72 : 0.78;
    const fwdGain = p.activation === "sigmoid" ? 0.62 : p.activation === "tanh" ? 0.78 : 0.97;
    const acts: number[] = [];
    let a = 1;
    for (let i = 0; i < p.depth; i++) { a = p.residual ? Math.min(25, a * (0.94 + 0.14 * Math.min(1.5, fwdGain * p.init_scale))) : Math.max(1e-6, a * fwdGain * p.init_scale); acts.push(a); }
    const grads = new Array(p.depth).fill(0);
    let g = 1;
    for (let i = p.depth - 1; i >= 0; i--) { grads[i] = g; g = p.residual ? Math.max(1e-5, Math.min(1e4, g * (0.88 + 0.25 * derivGain * p.init_scale))) : Math.max(1e-9, Math.min(1e5, g * derivGain * p.init_scale)); }
    const layers = acts.map((an, i) => ({ layer: i + 1, activation_norm: Number(an.toFixed(5)), grad_norm: Number(grads[i].toFixed(6)) }));
    const early = grads[0];
    const status = early < 0.02 ? "Vanishing" : early > 12 ? "Exploding" : "Healthy";
    return { activation: p.activation, depth: p.depth, init_scale: p.init_scale, residual: p.residual, status, early_grad_norm: Number(early.toFixed(6)), layers, takeaway: `Layer-1 gradient status: ${status} (${early.toExponential(2)}).` };
  },
  simulateMlBiasVariance(p: { degree: number; reg_lambda: number; noise: number }): MlBiasVarianceResult {
    const train_points = Array.from({ length: 12 }, (_, i) => { const x = -0.9 + (1.8 * i) / 11; return { x: Number(x.toFixed(2)), y: Number((Math.sin(Math.PI * x) + p.noise * ((i % 2 === 0 ? 1 : -1) * 0.4)).toFixed(3)) }; });
    const true_curve = Array.from({ length: 31 }, (_, i) => { const x = -1 + (2 * i) / 30; return { x: Number(x.toFixed(2)), y: Number(Math.sin(Math.PI * x).toFixed(3)) }; });
    const scale = p.degree <= 2 || p.reg_lambda >= 3 ? 0.55 : 0.96;
    const fit_curve = true_curve.map((pt) => ({ x: pt.x, y: Number((pt.y * scale).toFixed(3)) }));
    const train_mse = Number((p.degree >= 6 && p.reg_lambda < 0.05 ? 0.02 : p.degree <= 2 ? 0.28 : 0.07).toFixed(3));
    const val_mse = Number((p.degree >= 6 && p.reg_lambda < 0.05 ? 0.42 : p.degree <= 2 ? 0.31 : 0.09).toFixed(3));
    const regime = p.degree <= 2 || p.reg_lambda >= 3 ? "Underfitting (High Bias)" : val_mse > train_mse * 2.2 ? "Overfitting (High Variance)" : "Balanced Generalization";
    return { degree: p.degree, reg_lambda: p.reg_lambda, noise: p.noise, train_mse, val_mse, regime, train_points, val_points: [], true_curve, fit_curve, takeaway: `${regime} (portable offline preview).` };
  },
  evaluateMlThreshold(p: { threshold: number; prevalence: number; separation: number }): MlThresholdResult {
    const nPos = Math.max(5, Math.round(1000 * p.prevalence)), nNeg = 1000 - nPos;
    const tp = Math.round(nPos * Math.max(0.1, Math.min(0.98, 1 - p.threshold * 0.72)));
    const fp = Math.round(nNeg * Math.max(0.01, (1 - p.threshold) * (0.28 / p.separation)));
    const fn = nPos - tp, tn = Math.max(0, nNeg - fp);
    const precision = tp / Math.max(1, tp + fp), recall = tp / Math.max(1, tp + fn);
    const f1 = (2 * precision * recall) / Math.max(1e-9, precision + recall);
    return { threshold: p.threshold, prevalence: p.prevalence, separation: p.separation, tp, fp, tn, fn, precision: Number(precision.toFixed(4)), recall: Number(recall.toFixed(4)), f1: Number(f1.toFixed(4)), accuracy: Number(((tp + tn) / 1000).toFixed(4)), fpr: Number((fp / Math.max(1, nNeg)).toFixed(4)), roc_auc: 0.89, pr_auc: 0.64, roc_curve: [{ fpr: 0, tpr: 0 }, { fpr: fp / Math.max(1, nNeg), tpr: recall }, { fpr: 1, tpr: 1 }], pr_curve: [{ recall: 0.1, precision: 0.92 }, { recall, precision }, { recall: 1, precision: p.prevalence }], takeaway: `Precision ${(precision * 100).toFixed(1)}% vs Recall ${(recall * 100).toFixed(1)}% in portable preview.` };
  },

  // ── Transformers & LLMs Offline ──
  getLlmCurriculum(): LlmCurriculum { return embedded.llm.curriculum; },
  simulateLlmAttention(p: { tokens?: string[]; head_mode: string; causal_mask: boolean; temperature?: number }): LlmAttentionResult {
    const tokens = p.tokens && p.tokens.length >= 2 ? p.tokens.slice(0, 10) : ["The", "cat", "sat", "because", "it", "was", "tired"];
    const n = tokens.length;
    const matrix = tokens.map((_, i) => {
      const scores = tokens.map((__, j) => (p.causal_mask && j > i ? -1e9 : p.head_mode === "uniform_sink" && j === 0 ? 4 : 2.5 - 0.5 * Math.abs(i - j)));
      const maxS = Math.max(...scores);
      const exps = scores.map((s) => (s < -1e8 ? 0 : Math.exp((s - maxS) / (p.temperature || 1))));
      const sum = exps.reduce((a, b) => a + b, 0) || 1;
      return exps.map((e) => Number((e / sum).toFixed(3)));
    });
    return { tokens, head_mode: p.head_mode, causal_mask: p.causal_mask, temperature: p.temperature || 1, d_k: 8, matrix, row_entropies: matrix.map(() => 1.4), top_links: tokens.map((t, i) => ({ query_idx: i, query_token: t, target_idx: 0, target_token: tokens[0], weight: matrix[i][0] })), takeaway: `Rendered ${n}x${n} attention weights (${p.head_mode}) cleanly.` };
  },
  simulateLlmSampling(p: { preset: string; temperature: number; top_k: number; top_p: number; repeat_penalty: number }): LlmSamplingResult {
    const base = p.preset === "creative_story" ? ["lantern", "shadow", "harbor", "echo", "velvet", "whisper"] : ["return", "raise", "if", "yield", "assert", "pass"];
    const logits = base.map((t, idx) => ({ token: t, raw_logit: Number((9.5 - idx * 1.1).toFixed(2)), adj_logit: Number(((9.5 - idx * 1.1) / Math.max(0.1, p.temperature)).toFixed(2)), base_prob: 0.2, final_prob: 0, kept: idx < p.top_k, is_repeat: idx === 2 }));
    const exps = logits.map((c) => (c.kept ? Math.exp(c.adj_logit) : 0));
    const sum = exps.reduce((a, b) => a + b, 0) || 1;
    logits.forEach((c, i) => { c.final_prob = Number((exps[i] / sum).toFixed(4)); });
    return { preset: p.preset, temperature: p.temperature, top_k: p.top_k, top_p: p.top_p, repeat_penalty: p.repeat_penalty, active_count: p.top_k, entropy_bits: 1.5, candidates: logits, takeaway: `Reshaped sampling over ${p.top_k} active candidates.` };
  },
  estimateLlmVram(p: { params_b: number; context_len: number; weight_quant: string; kv_quant: string; lora_rank: number; num_layers?: number; kv_heads?: number; head_dim?: number }): LlmVramResult {
    const wb = p.weight_quant === "fp16" ? 2 : p.weight_quant === "q8_0" ? 1.06 : p.weight_quant === "q6_k" ? 0.82 : 0.58;
    const kb = p.kv_quant === "fp16" ? 2 : p.kv_quant === "q4_0" ? 0.52 : 1;
    const weights_gb = Number(((p.params_b * 1e9 * wb) / 1024 ** 3).toFixed(2));
    const kv_cache_gb = Number(((2 * (p.num_layers || 32) * (p.kv_heads || 8) * (p.head_dim || 128) * p.context_len * kb) / 1024 ** 3).toFixed(2));
    const activations_gb = Number((0.45 + 0.08 * (p.context_len / 4096)).toFixed(2));
    const lora_gb = Number((p.lora_rank * (p.num_layers || 32) * 0.0025).toFixed(2));
    const total_gb = Number((weights_gb + kv_cache_gb + activations_gb + lora_gb).toFixed(2));
    return { params_b: p.params_b, context_len: p.context_len, weight_quant: p.weight_quant, kv_quant: p.kv_quant, lora_rank: p.lora_rank, weights_gb, kv_cache_gb, kv_per_1k_gb: Number((kv_cache_gb / (p.context_len / 1000)).toFixed(3)), activations_gb, lora_gb, total_gb, fits_tiers: { "8gb_gpu": total_gb <= 7.6, "16gb_gpu": total_gb <= 15.2, "24gb_gpu": total_gb <= 23.2, "48gb_gpu": total_gb <= 46.5 }, takeaway: `Estimated total footprint: ${total_gb} GB (${weights_gb} GB weights + ${kv_cache_gb} GB KV).` };
  },
  computeLlmEmbeddings(p: { query_word: string; analogy_a: string; analogy_b: string; analogy_c: string }): LlmEmbeddingResult {
    const pts = [
      { word: "king", x: 0.82, y: 0.78, group: "Royalty", cosine_sim: 1, is_query: p.query_word === "king" },
      { word: "queen", x: 0.8, y: 0.35, group: "Royalty", cosine_sim: 0.84, is_query: p.query_word === "queen" },
      { word: "transformer", x: -0.72, y: 0.78, group: "AI Systems", cosine_sim: 0.12, is_query: p.query_word === "transformer" },
      { word: "attention", x: -0.6, y: 0.64, group: "AI Systems", cosine_sim: 0.15, is_query: p.query_word === "attention" },
    ];
    return { query_word: p.query_word, points: pts, analogy: { a: p.analogy_a, b: p.analogy_b, c: p.analogy_c, result_word: "queen", result_similarity: 0.91, top_candidates: [{ word: "queen", cosine_sim: 0.91 }] }, takeaway: `${p.analogy_a} - ${p.analogy_b} + ${p.analogy_c} points near queen.` };
  },

  // ── Agentic AI, RAG & Evals Offline ──
  getAgentsCurriculum(): AgentsCurriculum { return embedded.agents.curriculum; },
  simulateAgentsRag(p: { query: string; chunk_size: number; overlap?: number; mode: string; top_k: number }): AgentsRagResult {
    const isCode = p.query.includes("ERR_");
    const hitFirst = p.mode !== "dense" || !isCode;
    return { query: p.query, mode: p.mode, chunk_size: p.chunk_size, overlap: p.overlap || 40, top_k: p.top_k, total_chunks: 12, relevant_total: 2, hits_in_k: hitFirst ? 2 : 0, recall_at_k: hitFirst ? 1 : 0, mrr: hitFirst ? 1 : 0, lost_in_middle_warning: p.top_k >= 5, results: [{ rank: 1, chunk_id: "doc#c0", doc_title: hitFirst ? "GPU Cluster Sync Runbook" : "Generic Notes", text: hitFirst ? "Incident ERR_4092_KV_SYNC: pin -ctk q8_0 -ctv q8_0 and rollback batch size." : "General system troubleshooting overview.", bm25_score: hitFirst ? 6.4 : 0.4, dense_score: 0.62, rrf_score: 0.032, relevant: hitFirst }], takeaway: hitFirst ? "Hybrid RRF recovered exact match cleanly." : "Pure dense missed exact error identifier." };
  },
  checkAgentTrace(scenarioId: string, selectedFixIndex: number) {
    const sc = embedded.agents.curriculum.trace_scenarios.find((x) => x.id === scenarioId);
    if (!sc) throw new Error("Trace scenario not found");
    return { scenario_id: scenarioId, correct: selectedFixIndex === sc.correct_index, correct_index: sc.correct_index, failure_mode: sc.failure_mode, debrief: sc.debrief, defense_pattern: sc.defense_pattern };
  },
  runAgentsEvalHarness(p: { variant_id: string; judge_bias_mode: string }): AgentsEvalResult {
    const trueRate = p.variant_id === "structured_rubric_v2" ? 100 : p.variant_id === "baseline_v1" ? 62.5 : 50;
    const judgeScore = p.judge_bias_mode === "verbosity_biased" && p.variant_id === "verbose_fluff_v3" ? 87.5 : trueRate;
    return { variant_id: p.variant_id, judge_bias_mode: p.judge_bias_mode, total_cases: 8, true_pass_rate: trueRate, judge_score: judgeScore, bias_gap: judgeScore - trueRate, avg_latency_ms: p.variant_id === "verbose_fluff_v3" ? 1180 : 490, cases: [{ id: "ev-01", task: "Extract SKU strictly in JSON", true_pass: p.variant_id !== "verbose_fluff_v3", judge_pass: judgeScore >= 80, discrepancy: judgeScore !== trueRate }], takeaway: judgeScore !== trueRate ? "Verbosity bias inflated judge score above ground truth!" : "Calibrated eval aligned with golden checks." };
  },

  // ── General Chemistry Offline ──
  getGenChemCurriculum(): GenChemCurriculum { return embedded.genchem.curriculum; },
  analyzeGenChemVsepr(moleculeId: string): GenChemVseprResult {
    const db: Record<string, GenChemVseprResult> = {
      h2o: { id: "h2o", formula: "H₂O", name: "Water", central: "O", outer: "H", bonding_pairs: 2, lone_pairs: 2, hybridization: "sp³", electron_geometry: "Tetrahedral", molecular_geometry: "Bent", bond_angle: "104.5°", polar: true, dipole_note: "Two lone pairs bend O–H bonds down so bond dipoles sum upward.", nodes: [{ label: "H", angle_deg: 218, dist: 1.0, type: "atom", charge: "δ+" }, { label: "H", angle_deg: 322, dist: 1.0, type: "atom", charge: "δ+" }, { label: "LP", angle_deg: 65, dist: 0.72, type: "lone_pair", charge: "δ−" }, { label: "LP", angle_deg: 115, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      co2: { id: "co2", formula: "CO₂", name: "Carbon Dioxide", central: "C", outer: "O", bonding_pairs: 2, lone_pairs: 0, hybridization: "sp", electron_geometry: "Linear", molecular_geometry: "Linear", bond_angle: "180°", polar: false, dipole_note: "Two identical C=O bonds pull 180° opposite and cancel to zero.", nodes: [{ label: "O", angle_deg: 180, dist: 1.0, type: "atom", charge: "δ−" }, { label: "O", angle_deg: 0, dist: 1.0, type: "atom", charge: "δ−" }] },
      nh3: { id: "nh3", formula: "NH₃", name: "Ammonia", central: "N", outer: "H", bonding_pairs: 3, lone_pairs: 1, hybridization: "sp³", electron_geometry: "Tetrahedral", molecular_geometry: "Trigonal Pyramidal", bond_angle: "107°", polar: true, dipole_note: "Nitrogen's single top lone pair pushes 3 H atoms down into a polar pyramid.", nodes: [{ label: "H", angle_deg: 210, dist: 0.95, type: "atom", charge: "δ+" }, { label: "H", angle_deg: 270, dist: 0.85, type: "atom", charge: "δ+" }, { label: "H", angle_deg: 330, dist: 0.95, type: "atom", charge: "δ+" }, { label: "LP", angle_deg: 90, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      ch4: { id: "ch4", formula: "CH₄", name: "Methane", central: "C", outer: "H", bonding_pairs: 4, lone_pairs: 0, hybridization: "sp³", electron_geometry: "Tetrahedral", molecular_geometry: "Tetrahedral", bond_angle: "109.5°", polar: false, dipole_note: "Perfect 4-corner tetrahedral symmetry cancels all dipoles.", nodes: [{ label: "H", angle_deg: 90, dist: 1.0, type: "atom", charge: "0" }, { label: "H", angle_deg: 210, dist: 0.95, type: "atom", charge: "0" }, { label: "H", angle_deg: 275, dist: 0.85, type: "atom", charge: "0" }, { label: "H", angle_deg: 330, dist: 0.95, type: "atom", charge: "0" }] },
      bf3: { id: "bf3", formula: "BF₃", name: "Boron Trifluoride", central: "B", outer: "F", bonding_pairs: 3, lone_pairs: 0, hybridization: "sp²", electron_geometry: "Trigonal Planar", molecular_geometry: "Trigonal Planar", bond_angle: "120°", polar: false, dipole_note: "Three F atoms pull symmetrically at 120° apart in one plane.", nodes: [{ label: "F", angle_deg: 90, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 210, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 330, dist: 1.0, type: "atom", charge: "δ−" }] },
      so2: { id: "so2", formula: "SO₂", name: "Sulfur Dioxide", central: "S", outer: "O", bonding_pairs: 2, lone_pairs: 1, hybridization: "sp²", electron_geometry: "Trigonal Planar", molecular_geometry: "Bent", bond_angle: "119°", polar: true, dipole_note: "One top lone pair forces the two S=O bonds bent downward.", nodes: [{ label: "O", angle_deg: 215, dist: 1.0, type: "atom", charge: "δ−" }, { label: "O", angle_deg: 325, dist: 1.0, type: "atom", charge: "δ−" }, { label: "LP", angle_deg: 90, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      xef4: { id: "xef4", formula: "XeF₄", name: "Xenon Tetrafluoride", central: "Xe", outer: "F", bonding_pairs: 4, lone_pairs: 2, hybridization: "sp³d²", electron_geometry: "Octahedral", molecular_geometry: "Square Planar", bond_angle: "90°", polar: false, dipole_note: "Axial lone pairs cancel vertically and 4 fluorines cancel across the square.", nodes: [{ label: "F", angle_deg: 45, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 135, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 225, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 315, dist: 1.0, type: "atom", charge: "δ−" }, { label: "LP", angle_deg: 90, dist: 0.72, type: "lone_pair", charge: "δ−" }, { label: "LP", angle_deg: 270, dist: 0.72, type: "lone_pair", charge: "δ−" }] },
      sf6: { id: "sf6", formula: "SF₆", name: "Sulfur Hexafluoride", central: "S", outer: "F", bonding_pairs: 6, lone_pairs: 0, hybridization: "sp³d²", electron_geometry: "Octahedral", molecular_geometry: "Octahedral", bond_angle: "90°", polar: false, dipole_note: "Six octahedral bonds cancel cleanly along every axis.", nodes: [{ label: "F", angle_deg: 90, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 270, dist: 1.0, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 35, dist: 0.92, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 145, dist: 0.92, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 215, dist: 0.92, type: "atom", charge: "δ−" }, { label: "F", angle_deg: 325, dist: 0.92, type: "atom", charge: "δ−" }] },
    };
    return db[moleculeId] || db.h2o;
  },
  simulateGenChemPhase(p: { substance: string; temp_c: number; pressure_atm: number }): GenChemPhaseResult {
    const isCo2 = p.substance === "co2";
    const triple = isCo2 ? { temp_c: -56.6, pressure_atm: 5.11 } : { temp_c: 0.01, pressure_atm: 0.006 };
    const crit = isCo2 ? { temp_c: 31.1, pressure_atm: 72.8 } : { temp_c: 374.0, pressure_atm: 217.7 };
    let phase = "Liquid";
    if (p.temp_c >= crit.temp_c && p.pressure_atm >= crit.pressure_atm) phase = "Supercritical Fluid";
    else if (p.pressure_atm < triple.pressure_atm) phase = p.temp_c < triple.temp_c ? "Solid" : "Gas (Vapor)";
    else if (p.temp_c < triple.temp_c) phase = "Solid";
    else phase = p.temp_c > (isCo2 ? 10 : 100) && p.pressure_atm < 20 ? "Gas (Vapor)" : "Liquid";
    const temp_k = Number((p.temp_c + 273.15).toFixed(2));
    return { substance: p.substance, temp_c: p.temp_c, temp_k, pressure_atm: p.pressure_atm, phase, triple_point: triple, critical_point: crit, ideal_molar_volume_l: Number(((0.08206 * temp_k) / Math.max(0.01, p.pressure_atm)).toFixed(2)), takeaway: `At ${p.temp_c}°C (${temp_k} K) & ${p.pressure_atm} atm, ${isCo2 ? "CO₂" : "Water"} sits in ${phase}.` };
  },
  };
}
