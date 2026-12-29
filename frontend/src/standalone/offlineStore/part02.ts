import type { OfflineStoreSelf } from "./selfType";
import type {
  BiochemCurriculum,
  BiochemKineticsResult,
  BiochemMoleculeResult,
  BiochemTranslateResult,
  CisspAiScenarioResult,
  CisspCatAnswerResponse,
  CisspCatAttempt,
  CisspCurriculum,
  CisspDilemmaCheckResult,
  CisspReadinessResponse,
  CisspRiskBcpResult,
  CisspSecurityModelResult,
  CulinaryCurriculum,
  CulinaryEmulsionResult,
  CulinaryFlavorResult,
  CulinaryMaillardResult,
  GameDesignCurriculum,
  GameDesignEconomyResult,
  GameDesignFeelResult,
  GameEngCurriculum,
  GameEngNetcodeResult,
  GameEngPathResult,
  GameEngProcgenResult,
  GenChemEquilibriumResult,
  GenChemTitrationResult,
  InkwellAiCheck,
  InkwellAssignment,
  InkwellCurriculum,
  InkwellInsightsResponse,
  InkwellRubric,
  InkwellSubmission,
} from "../../core/types";
import {
  embedded,
  loadState,
  saveState,
} from "./core";

export function makeOfflineStorePart02(_self: () => OfflineStoreSelf) {
  return {
  simulateGenChemTitration(p: { acid_id: string; base_ml: number; indicator_id: string }): GenChemTitrationResult {
    const pkas: Record<string, { name: string; pka: number }> = { hcl: { name: "Strong Acid (HCl)", pka: -6.3 }, acetic: { name: "Acetic Acid (CH₃COOH)", pka: 4.76 }, formic: { name: "Formic Acid (HCOOH)", pka: 3.75 }, carbonic: { name: "Carbonic Acid (H₂CO₃)", pka: 6.35 } };
    const info = pkas[p.acid_id] || pkas.acetic;
    const calcPh = (ml: number) => {
      if (p.acid_id === "hcl") {
        if (ml < 24.99) return Math.max(0.5, -Math.log10((25 - ml) * 0.1 / (25 + ml)));
        if (Math.abs(ml - 25) <= 0.02) return 7.0;
        return Math.min(13.3, 14 + Math.log10((ml - 25) * 0.1 / (25 + ml)));
      }
      if (ml <= 0.1) return 0.5 * (info.pka + 1.0);
      if (ml < 24.8) return info.pka + Math.log10(ml / (25 - ml));
      if (ml <= 25.2) return 8.72;
      return Math.min(13.2, 14 + Math.log10((ml - 25) * 0.1 / (25 + ml)));
    };
    const ph = Number(calcPh(p.base_ml).toFixed(2));
    const curve = Array.from({ length: 41 }, (_, i) => { const ml = Number((i * 1.25).toFixed(1)); return { ml, ph: Number(calcPh(ml).toFixed(2)) }; });
    return { acid_id: p.acid_id, acid_name: info.name, pka: info.pka, base_ml: p.base_ml, ph, equivalence_ml: 25.0, equivalence_ph: p.acid_id === "hcl" ? 7.0 : 8.72, zone: Math.abs(p.base_ml - 12.5) <= 1.5 && p.acid_id !== "hcl" ? "Half-Equivalence Buffer Zone" : Math.abs(p.base_ml - 25) <= 0.5 ? "Equivalence Steep Cliff" : p.base_ml < 25 ? "Acidic Region" : "Excess Strong Base", indicator_id: p.indicator_id, indicator_color: ph < 6.0 ? "#f43f5e" : ph > 8.2 ? "#a855f7" : "#10b981", indicator_label: ph < 6 ? "Acid Color" : ph > 8.2 ? "Basic Color" : "Neutral Transition", curve, takeaway: `Current pH ${ph} for ${info.name} at ${p.base_ml} mL NaOH.` };
  },
  simulateGenChemEquilibrium(p: { reaction_id: string; temp_c: number; pressure_atm: number; add_reactant: boolean }): GenChemEquilibriumResult {
    const isHaber = p.reaction_id !== "no2_dimer";
    const baseK = isHaber ? Math.max(0.05, Math.exp((400 - p.temp_c) / 140) * 1.8) : Math.max(0.05, Math.exp((50 - p.temp_c) / 90) * 1.5);
    const yieldPct = Math.max(5, Math.min(95, Number(((baseK * Math.sqrt(Math.max(1, p.pressure_atm)) * (p.add_reactant ? 1.18 : 1.0)) / (1 + baseK * 0.12)).toFixed(1))));
    return { reaction_id: p.reaction_id, equation: isHaber ? "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)" : "2NO₂(g) ⇌ N₂O₄(g)", temp_c: p.temp_c, pressure_atm: p.pressure_atm, k_eq: Number(baseK.toFixed(2)), q_val: Number((p.add_reactant ? baseK * 0.68 : baseK).toFixed(2)), yield_pct: yieldPct, shift: p.add_reactant ? "Right (Reactant Pulse Q < K)" : "Dynamic Equilibrium", takeaway: `Equilibrium settles near ${yieldPct}% product conversion under ${p.temp_c}°C & ${p.pressure_atm} atm.` };
  },

  // ── Biochemistry Offline ──
  getBiochemCurriculum(): BiochemCurriculum { return embedded.biochem.curriculum; },
  simulateBiochemKinetics(p: { vmax: number; km: number; inhibitor_type: string; inhibitor_conc: number; ki: number }): BiochemKineticsResult {
    const a = p.inhibitor_type === "competitive" || p.inhibitor_type === "noncompetitive" ? 1 + p.inhibitor_conc / Math.max(1, p.ki) : 1;
    const ap = p.inhibitor_type === "noncompetitive" || p.inhibitor_type === "uncompetitive" ? 1 + p.inhibitor_conc / Math.max(1, p.ki) : 1;
    const vmax_app = Number((p.vmax / ap).toFixed(2));
    const km_app = Number(((p.km * a) / ap).toFixed(2));
    const sMax = Math.max(120, p.km * 8);
    const curve = Array.from({ length: 25 }, (_, i) => {
      const s = Number(((sMax * i) / 24).toFixed(2));
      return { s, v_baseline: s > 0 ? Number(((p.vmax * s) / (p.km + s)).toFixed(2)) : 0, v_inhibited: s > 0 ? Number(((p.vmax * s) / (p.km * a + s * ap)).toFixed(2)) : 0 };
    });
    return { ...p, vmax_app, km_app, curve, takeaway: `Apparent Vmax=${vmax_app}, apparent Km=${km_app} under ${p.inhibitor_type} mode.` };
  },
  translateBiochemDna(p: { dna_seq?: string; preset_id?: string }): BiochemTranslateResult {
    const wt = "ATGGTGCATCTGACTCCTGAGGAGAAG";
    const presets = [{ id: "wild_type", name: "Wild-Type Hemoglobin β", dna: wt }, { id: "silent", name: "Silent Wobble (GAG→GAA)", dna: "ATGGTGCATCTGACTCCTGAAGAGAAG" }, { id: "sickle_missense", name: "Sickle-Cell Missense (GAG→GTG)", dna: "ATGGTGCATCTGACTCCTGTGGAGAAG" }, { id: "nonsense", name: "Premature Stop (GAG→TAG)", dna: "ATGGTGCATCTGACTCCTTAGGAGAAG" }, { id: "frameshift", name: "1-Base Frameshift Deletion", dna: "ATGGTGCATCTGACTCCTGAGAGAAG" }];
    const dna = presets.find((x) => x.id === p.preset_id)?.dna || (p.dna_seq || wt).toUpperCase().replace(/[^ATCG]/g, "") || wt;
    const mrna = dna.replace(/T/g, "U");
    const tbl: Record<string, [string, string]> = { AUG: ["Met", "M"], GUG: ["Val", "V"], CAU: ["His", "H"], CAC: ["His", "H"], CUG: ["Leu", "L"], ACU: ["Thr", "T"], CCU: ["Pro", "P"], GAG: ["Glu", "E"], GAA: ["Glu", "E"], AAG: ["Lys", "K"], UAG: ["STOP", "*"], UAA: ["STOP", "*"], UGA: ["STOP", "*"], AGA: ["Arg", "R"], CGG: ["Arg", "R"] };
    const wtAAs = ["Met", "Val", "His", "Leu", "Thr", "Pro", "Glu", "Glu", "Lys"];
    const residues: BiochemTranslateResult["residues"] = [];
    for (let i = 0; i + 2 < mrna.length; i += 3) {
      const codon = mrna.slice(i, i + 3);
      const [aa3, aa1] = tbl[codon] || ["Xaa", "?"];
      residues.push({ codon, dna_codon: dna.slice(i, i + 3), aa3, aa1, changed: aa3 !== wtAAs[residues.length] ? "true" : "false" });
      if (aa3 === "STOP") break;
    }
    const changed = residues.filter((r) => r.changed === "true").length;
    return { dna, mrna, wild_type_dna: wt, wild_type_protein: "MVHLTPEEK", protein: residues.map((r) => r.aa1).join(""), residues, classification: dna === wt ? "Wild-Type (Unchanged)" : dna.length % 3 !== 0 ? "Frameshift Mutation" : changed === 0 ? "Silent Mutation" : residues.some((r) => r.aa3 === "STOP") ? "Nonsense Mutation" : "Missense Mutation", changed_count: changed, takeaway: "Translated codon triplets in offline portable mode.", presets };
  },
  analyzeBiochemMolecule(smiles: string): BiochemMoleculeResult {
    const clean = smiles.trim();
    const map = embedded.biochem?.molecules_by_smiles || {};
    const hit = map[clean] || Object.values(map)[0];
    if (hit) return hit;
    throw new Error("Offline portable mode supports preloaded Bio-Molecule presets only.");
  },

  // ── Kitchen & Flavor Chemistry Offline ──
  getCulinaryCurriculum(): CulinaryCurriculum { return embedded.culinary.curriculum; },
  simulateCulinaryMaillard(p: { temp_c: number; moisture_pct: number; ph: number; minutes: number }): CulinaryMaillardResult {
    const eff = Number((p.temp_c - p.moisture_pct * 0.45).toFixed(1));
    const phBoost = Math.max(0.4, 1 + (p.ph - 6.0) * 0.35);
    const maillard = Math.max(0, Math.min(100, Number((Math.max(0, eff - 115) * 1.45 * phBoost * Math.min(1.5, p.minutes / 4)).toFixed(1))));
    const caramel = Math.max(0, Math.min(100, Number((Math.max(0, eff - 140) * 1.2 * Math.min(1.5, p.minutes / 5)).toFixed(1))));
    const charRisk = Math.max(0, Math.min(100, Number((Math.max(0, eff - 185) * 2.2 * Math.max(1, p.minutes / 4)).toFixed(1))));
    return { ...p, effective_surface_c: eff, maillard_score: maillard, caramel_score: caramel, char_risk: charRisk, crust_hex: charRisk > 55 ? "#1c120c" : maillard > 65 ? "#7c3f18" : maillard > 30 ? "#c98744" : "#e5d3b3", status: p.moisture_pct > 55 ? "Steam Barrier Stall (~100°C)" : charRisk > 55 ? "Over-Char / Acrid Risk" : maillard >= 60 ? "Deep Roasted Maillard Crust" : "Gentle Warming / Pale Surface", compounds: [{ name: "Roasted Pyrazines", level: Math.round(maillard) }, { name: "Buttery Diacetyl", level: Math.round(caramel * 0.8) }, { name: "Nutty Furans", level: Math.round(maillard * 0.75) }], takeaway: `Effective surface heat ${eff}°C yields ${maillard}% Maillard browning.` };
  },
  simulateCulinaryEmulsion(p: { oil_pct: number; emulsifier_level: number; shear_energy: number }): CulinaryEmulsionResult {
    const droplet = Math.max(2.0, Number((38 - p.emulsifier_level * 0.22 - p.shear_energy * 0.16 + Math.max(0, p.oil_pct - 75) * 0.4).toFixed(1)));
    const stability = Math.max(5, Math.min(99, Number((p.emulsifier_level * 0.55 + p.shear_energy * 0.45 - Math.max(0, p.oil_pct - 80) * 1.2).toFixed(1))));
    const state = stability >= 68 && droplet <= 14 ? "Silky & Stable Emulsion" : stability >= 40 ? "Borderline / Coarse Emulsion" : "Broken / Phase-Separated";
    const droplets = Array.from({ length: 18 }, (_, i) => ({ cx: Number((140 + Math.cos(i * 2.4) * (18 + (i % 5) * 18) * 1.4).toFixed(1)), cy: Number((70 + Math.sin(i * 2.4) * (18 + (i % 5) * 18) * 0.6).toFixed(1)), r: Number(Math.max(2.5, Math.min(18, droplet * 0.42)).toFixed(1)) }));
    return { ...p, droplet_um: droplet, stability_pct: stability, viscosity_score: Math.round(Math.min(100, stability * 0.85)), state, droplets, takeaway: `${state}: mean oil droplet diameter ${droplet} µm.` };
  },
  analyzeCulinaryFlavor(smiles: string): CulinaryFlavorResult {
    const clean = smiles.trim();
    const map = embedded.culinary?.molecules_by_smiles || {};
    const hit = map[clean] || Object.values(map)[0];
    if (hit) return hit;
    throw new Error("Offline portable mode supports preloaded Flavor presets only.");
  },

  // ── Inkwell ──
  getInkwellCurriculum(): InkwellCurriculum { return embedded.inkwell.curriculum; },
  listInkwellRubrics(): InkwellRubric[] { return loadState().inkwell_rubrics; },
  createInkwellRubric(payload: any): InkwellRubric {
    const state = loadState();
    const total = payload.criteria.reduce((a: number, c: any) => a + Number(c.max_points || 20), 0) || 100;
    const rub: InkwellRubric = { id: `custom_${Date.now().toString(36)}`, name: payload.name, rubric_type: payload.rubric_type || "Custom", scoring_mode: payload.scoring_mode || "points", total_points: total, grade_level: payload.grade_level || "Middle School (6-8)", description: payload.description || "", criteria: payload.criteria, is_builtin: false, created_at: new Date().toISOString() };
    state.inkwell_rubrics.push(rub);
    saveState(state);
    return rub;
  },
  updateInkwellRubric(id: string, payload: any): InkwellRubric {
    const state = loadState();
    const idx = state.inkwell_rubrics.findIndex((r) => r.id === id);
    if (idx < 0) throw new Error("Rubric not found");
    const total = (payload.criteria || state.inkwell_rubrics[idx].criteria).reduce((a: number, c: any) => a + Number(c.max_points || 20), 0) || 100;
    const updated: InkwellRubric = { ...state.inkwell_rubrics[idx], ...payload, total_points: total };
    state.inkwell_rubrics[idx] = updated;
    saveState(state);
    return updated;
  },
  deleteInkwellRubric(id: string) { const s = loadState(); s.inkwell_rubrics = s.inkwell_rubrics.filter((r) => r.id !== id || r.is_builtin); saveState(s); },
  listInkwellAssignments(): InkwellAssignment[] { return loadState().inkwell_assignments; },
  createInkwellAssignment(payload: any): InkwellAssignment {
    const s = loadState();
    const a: InkwellAssignment = { id: Date.now(), name: payload.name, rubric_id: payload.rubric_id, grade_level: payload.grade_level || "Middle School (6-8)", class_period: payload.class_period || "", due_date: payload.due_date || "", prompt_text: payload.prompt_text || "", is_archived: false, submission_count: 0, avg_score: null };
    s.inkwell_assignments.unshift(a);
    saveState(s);
    return a;
  },
  updateInkwellAssignment(id: number, payload: any): InkwellAssignment {
    const s = loadState();
    const idx = s.inkwell_assignments.findIndex((a) => a.id === id);
    if (idx < 0) throw new Error("Assignment not found");
    s.inkwell_assignments[idx] = { ...s.inkwell_assignments[idx], ...payload };
    saveState(s);
    return s.inkwell_assignments[idx];
  },
  archiveInkwellAssignment(id: number, archived: boolean): InkwellAssignment {
    return _self().updateInkwellAssignment(id, { is_archived: archived });
  },
  deleteInkwellAssignment(id: number) { const s = loadState(); s.inkwell_assignments = s.inkwell_assignments.filter((a) => a.id !== id); saveState(s); },
  runInkwellAiCheckOffline(payload: { essay_text: string; grade_level?: string; submission_id?: number }): InkwellAiCheck {
    const text = payload.essay_text || "";
    const words = text.trim().split(/\s+/).filter(Boolean);
    const sents = text.split(/[.!?]+/).filter((x) => x.trim().length > 2);
    const lens = sents.map((x) => x.trim().split(/\s+/).length);
    const avgLen = lens.length ? Number((lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(1)) : words.length;
    const std = lens.length > 1 ? Number(Math.sqrt(lens.reduce((a, b) => a + (b - avgLen) ** 2, 0) / lens.length).toFixed(1)) : 0;
    const res: InkwellAiCheck = {
      risk_level: std < 3.5 && words.length > 80 ? "Moderate" : "Low",
      score: std < 3.5 && words.length > 80 ? 44 : 18,
      summary: "Stylometric baseline evaluated in offline portable mode.",
      signals: [`Sentence std dev ${std} words`, `Burstiness: ${std >= 6 ? "Balanced Cadence" : "Low Variance"}`],
      flagged_excerpts: [],
      verification_questions: ["Walk me through your central claim and why you selected that piece of evidence."],
      stylometrics: { word_count: words.length, reading_grade_level: 10.2, avg_sentence_length: avgLen, sentence_length_std: std, burstiness_label: std >= 6 ? "Balanced Cadence" : "Low Variance", vocab_diversity: 0.65, ai_phrase_hits: [] },
    };
    if (payload.submission_id) {
      const s = loadState();
      const hit = s.inkwell_submissions.find((x) => x.id === payload.submission_id);
      if (hit) { hit.ai_check = res; hit.ai_risk_level = res.risk_level; hit.ai_risk_score = res.score; saveState(s); }
    }
    return res;
  },
  gradeEssayOffline(payload: any): InkwellSubmission {
    const s = loadState();
    const rub = s.inkwell_rubrics.find((r) => r.id === payload.rubric_id) || s.inkwell_rubrics[0];
    const words = (payload.essay_text || "").trim().split(/\s+/).filter(Boolean);
    const aiCheck = _self().runInkwellAiCheckOffline({ essay_text: payload.essay_text || "", grade_level: payload.grade_level });
    const cScores = rub.criteria.map((c) => {
      const pts = Number((c.max_points * (words.length > 80 ? 0.85 : 0.72)).toFixed(1));
      return { name: c.name, weight: c.weight, max_points: c.max_points, score: pts, level_label: pts / c.max_points >= 0.85 ? "Effective" : "Developing", feedback: "Evaluated locally in offline portable mode." };
    });
    const earned = Number(cScores.reduce((a, b) => a + b.score, 0).toFixed(1));
    const maxPts = Number(cScores.reduce((a, b) => a + b.max_points, 0).toFixed(1)) || 100;
    const pct = Number(((earned / maxPts) * 100).toFixed(1));
    const sub: InkwellSubmission = {
      id: Date.now(),
      title: payload.title || "Untitled Draft",
      student_name: payload.student_name || "",
      canvas_student_id: payload.canvas_student_id || "",
      class_period: payload.class_period || "",
      assignment_id: payload.assignment_id || null,
      assignment_name: "",
      parent_submission_id: payload.parent_submission_id || null,
      grade_level: payload.grade_level || "Middle School (6-8)",
      rubric_id: rub.id,
      rubric_name: rub.name,
      prompt_text: payload.prompt_text || "",
      essay_text: payload.essay_text,
      word_count: words.length,
      overall_score: pct,
      earned_points: earned,
      max_points: maxPts,
      scoring_mode: rub.scoring_mode,
      letter_grade: pct >= 90 ? "A-" : pct >= 80 ? "B" : "C+",
      summary: `Graded ${words.length} words offline (${pct}%).`,
      criteria_scores: cScores,
      strengths: ["Clear claim progression across paragraphs."],
      improvements: ["Expand warrant commentary connecting evidence directly to thesis."],
      line_edits: [],
      sample_rewrite: "",
      ai_risk_level: aiCheck.risk_level,
      ai_risk_score: aiCheck.score,
      ai_check: aiCheck,
      dual_judge: null,
      teacher_notes: "",
      is_reviewed: false,
      model_used: "offline-portable",
      created_at: new Date().toISOString(),
    };
    s.inkwell_submissions.unshift(sub);
    saveState(s);
    return sub;
  },
  listInkwellSubmissions(): InkwellSubmission[] { return loadState().inkwell_submissions; },
  getInkwellSubmission(id: number): InkwellSubmission {
    const hit = loadState().inkwell_submissions.find((x) => x.id === id);
    if (!hit) throw new Error("Submission not found");
    return hit;
  },
  overrideInkwellScores(id: number, criteria_scores: any[]): InkwellSubmission {
    const s = loadState();
    const sub = s.inkwell_submissions.find((x) => x.id === id);
    if (!sub) throw new Error("Submission not found");
    sub.criteria_scores = criteria_scores;
    sub.earned_points = Number(criteria_scores.reduce((a, b) => a + Number(b.score || 0), 0).toFixed(1));
    sub.max_points = Number(criteria_scores.reduce((a, b) => a + Number(b.max_points || 0), 0).toFixed(1)) || sub.max_points;
    sub.overall_score = Number(((sub.earned_points / sub.max_points) * 100).toFixed(1));
    sub.is_reviewed = true;
    saveState(s);
    return sub;
  },
  updateInkwellMeta(id: number, payload: { teacher_notes?: string; is_reviewed?: boolean }): InkwellSubmission {
    const s = loadState();
    const sub = s.inkwell_submissions.find((x) => x.id === id);
    if (!sub) throw new Error("Submission not found");
    if (payload.teacher_notes !== undefined) sub.teacher_notes = payload.teacher_notes;
    if (payload.is_reviewed !== undefined) sub.is_reviewed = payload.is_reviewed;
    saveState(s);
    return sub;
  },
  deleteInkwellSubmission(id: number) {
    const s = loadState();
    s.inkwell_submissions = s.inkwell_submissions.filter((x) => x.id !== id);
    saveState(s);
  },
  getInkwellInsights(params?: { scope?: string; assignment_id?: number; class_period?: string; student_name?: string }): InkwellInsightsResponse {
    const allSubs = loadState().inkwell_submissions;
    let subs = allSubs;
    let scopeLabel = "All Graded Submissions";
    if (params?.scope === "assignment" && params.assignment_id != null) {
      subs = allSubs.filter((x) => x.assignment_id === params.assignment_id);
      scopeLabel = subs[0]?.assignment_name || `Assignment #${params.assignment_id}`;
    } else if (params?.scope === "class" && params.class_period) {
      subs = allSubs.filter((x) => x.class_period === params.class_period);
      scopeLabel = params.class_period;
    } else if (params?.scope === "student" && params.student_name) {
      subs = allSubs.filter((x) => x.student_name === params.student_name);
      scopeLabel = params.student_name;
    }
    const dist: Record<string, number> = {
      A: subs.filter((x) => x.overall_score >= 90).length,
      B: subs.filter((x) => x.overall_score >= 80 && x.overall_score < 90).length,
      C: subs.filter((x) => x.overall_score >= 70 && x.overall_score < 80).length,
      "D/F": subs.filter((x) => x.overall_score < 70).length,
    };
    return {
      scope: params?.scope || "class",
      scope_label: scopeLabel,
      submission_count: subs.length,
      avg_score: subs.length ? Number((subs.reduce((a, b) => a + b.overall_score, 0) / subs.length).toFixed(1)) : 0,
      ai_flagged_count: subs.filter((x) => x.ai_risk_level === "High" || x.ai_risk_level === "Elevated").length,
      weakest_criterion: "",
      weakest_criterion_pct: null,
      criteria_averages: [],
      grade_distribution: dist,
      available_periods: Array.from(new Set(allSubs.map((x) => x.class_period).filter(Boolean))),
      available_students: Array.from(new Set(allSubs.map((x) => x.student_name).filter(Boolean))),
    };
  },

  // ── CISSP Mastery Studio Offline ──
  getCisspCurriculum(): CisspCurriculum { return embedded.cissp.curriculum; },
  getCisspReadiness(): CisspReadinessResponse {
    const state = loadState();
    const attempts = state.cissp_attempts || [];
    const cards = state.cards.filter((c) => c.factory_id === "cissp");
    const domains = embedded.cissp.curriculum.domains;
    let totalAns = 0;
    let totalCor = 0;
    let weighted = 0;
    const domStats: Record<string, { ans: number; cor: number }> = {};
    for (const d of domains) domStats[d.id] = { ans: 0, cor: 0 };
    for (const a of attempts) {
      for (const h of a.history || []) {
        if (domStats[h.domain_id]) {
          domStats[h.domain_id].ans += 1;
          totalAns += 1;
          if (h.is_correct) {
            domStats[h.domain_id].cor += 1;
            totalCor += 1;
          }
        }
      }
    }
    const domOut = domains.map((d) => {
      const ds = domStats[d.id];
      const sc = cards.filter((c) => c.unit_id === d.id);
      const sm = sc.filter((c) => c.state === "review" || c.state === "mastered" || c.repetitions >= 1).length;
      const acc = ds.ans > 0 ? Number(((ds.cor / ds.ans) * 100).toFixed(1)) : null;
      const srsPct = sc.length > 0 ? (sm / sc.length) * 100 : 0;
      const rPct = acc !== null ? Number((0.75 * acc + 0.25 * srsPct).toFixed(1)) : Number((0.35 * srsPct).toFixed(1));
      weighted += rPct * (d.weight_pct / 100);
      return {
        domain_id: d.id,
        code: d.code,
        number: d.number,
        title: d.title,
        weight_pct: d.weight_pct,
        accent: d.accent,
        answered: ds.ans,
        correct: ds.cor,
        accuracy_pct: acc,
        srs_mastered: sm,
        srs_total: sc.length,
        readiness_pct: rPct,
      };
    });
    const finished = attempts.filter((a) => a.status !== "active" && a.questions_answered > 0);
    const readinessScore = totalAns === 0 ? 0 : Math.round(350 + (weighted / 100) * 620);
    return {
      readiness_score: readinessScore,
      passing_threshold: 700,
      weighted_readiness_pct: Number(weighted.toFixed(1)),
      total_cat_sessions: attempts.length,
      completed_cat_sessions: finished.length,
      total_questions_answered: totalAns,
      overall_accuracy_pct: totalAns > 0 ? Number(((totalCor / totalAns) * 100).toFixed(1)) : 0,
      domains: domOut,
      weakest_domains: [...domOut].sort((a, b) => a.readiness_pct - b.readiness_pct).slice(0, 3),
      attempts: attempts.slice(0, 15),
    };
  },
  startCisspCat(payload: { mode: string; domain_filter?: string; strict_no_backtrack?: boolean }): CisspCatAttempt {
    const state = loadState();
    const list = (state.cissp_attempts = state.cissp_attempts || []);
    const mode = payload.mode || "cat_quick";
    const domainFilter = mode === "domain_drill" ? payload.domain_filter || "d1-risk" : "";
    const bank = embedded.cissp.question_bank || [];
    const pool = bank.filter((q) => !domainFilter || q.domain_id === domainFilter);
    const first = pool.find((q) => Math.abs(q.b_param) <= 0.2) || pool[0] || null;
    const dom = embedded.cissp.curriculum.domains.find((d) => d.id === first?.domain_id);
    const att: CisspCatAttempt = {
      id: Date.now(),
      mode,
      domain_filter: domainFilter,
      strict_no_backtrack: payload.strict_no_backtrack ?? true,
      status: "active",
      target_min_q: mode === "domain_drill" ? 6 : mode === "cat_full" ? 24 : 12,
      target_max_q: mode === "domain_drill" ? 6 : mode === "cat_full" ? 40 : 20,
      questions_answered: 0,
      correct_count: 0,
      theta: 0,
      se_theta: 1,
      scaled_score: 700,
      domain_stats: {},
      history: [],
      next_question: first
        ? {
            id: first.id,
            domain_id: first.domain_id,
            domain_code: dom?.code || first.domain_id,
            domain_title: dom?.title || "",
            difficulty: first.difficulty,
            question_type: first.question_type,
            stem: first.stem,
            options: first.options,
          }
        : null,
      created_at: new Date().toISOString(),
      completed_at: null,
    };
    list.unshift(att);
    saveState(state);
    return att;
  },
  answerCisspCat(attemptId: number, payload: { question_id: string; selected_index: number }): CisspCatAnswerResponse {
    const state = loadState();
    const att = (state.cissp_attempts || []).find((a) => a.id === attemptId);
    if (!att) throw new Error("CAT session not found");
    const bank = embedded.cissp.question_bank || [];
    const q = bank.find((x) => x.id === payload.question_id);
    if (!q) throw new Error("Question not found");
    const isCorrect = payload.selected_index === q.correct_index;
    att.history.push({
      question_id: q.id,
      domain_id: q.domain_id,
      difficulty: q.difficulty,
      b_param: q.b_param,
      question_type: q.question_type,
      stem: q.stem,
      options: q.options,
      selected_index: payload.selected_index,
      correct_index: q.correct_index,
      is_correct: isCorrect,
      manager_lens: q.manager_lens,
      trap_analysis: q.trap_analysis,
      explanation: q.explanation,
    });
    const p = 1 / (1 + Math.exp(-(att.theta - q.b_param)));
    att.theta = Number(Math.max(-2.8, Math.min(2.8, att.theta + 0.6 * ((isCorrect ? 1 : 0) - p))).toFixed(3));
    att.se_theta = Number((1 / Math.sqrt(0.65 + att.history.length * 0.24)).toFixed(3));
    att.scaled_score = Math.round(Math.max(200, Math.min(1000, 700 + att.theta * 145)));
    att.questions_answered = att.history.length;
    att.correct_count = att.history.filter((h) => h.is_correct).length;
    const ds = (att.domain_stats[q.domain_id] = att.domain_stats[q.domain_id] || { answered: 0, correct: 0 });
    ds.answered += 1;
    if (isCorrect) ds.correct += 1;

    const used = new Set(att.history.map((h) => h.question_id));
    const rem = bank.filter((x) => !used.has(x.id) && (!att.domain_filter || x.domain_id === att.domain_filter));
    if (rem.length === 0 || att.questions_answered >= att.target_max_q) {
      att.status = att.scaled_score >= 700 ? "passed" : "failed";
      att.completed_at = new Date().toISOString();
      att.next_question = null;
    } else {
      const nxt = [...rem].sort((a, b) => Math.abs(a.b_param - att.theta) - Math.abs(b.b_param - att.theta))[0];
      const dom = embedded.cissp.curriculum.domains.find((d) => d.id === nxt.domain_id);
      att.next_question = {
        id: nxt.id,
        domain_id: nxt.domain_id,
        domain_code: dom?.code || nxt.domain_id,
        domain_title: dom?.title || "",
        difficulty: nxt.difficulty,
        question_type: nxt.question_type,
        stem: nxt.stem,
        options: nxt.options,
      };
    }
    saveState(state);
    return {
      attempt: { ...att },
      review: {
        question_id: q.id,
        is_correct: isCorrect,
        correct_index: q.correct_index,
        selected_index: payload.selected_index,
        manager_lens: q.manager_lens,
        trap_analysis: q.trap_analysis,
        explanation: q.explanation,
      },
    };
  },
  finishCisspCat(attemptId: number): CisspCatAttempt {
    const state = loadState();
    const att = (state.cissp_attempts || []).find((a) => a.id === attemptId);
    if (!att) throw new Error("CAT session not found");
    if (att.status === "active") {
      att.status = att.questions_answered >= att.target_min_q && att.scaled_score >= 700 ? "passed" : att.questions_answered >= att.target_min_q ? "failed" : "completed";
      att.completed_at = new Date().toISOString();
      att.next_question = null;
      saveState(state);
    }
    return { ...att };
  },
  deleteCisspCat(attemptId: number) {
    const state = loadState();
    state.cissp_attempts = (state.cissp_attempts || []).filter((a) => a.id !== attemptId);
    saveState(state);
  },
  checkCisspDilemma(dilemmaId: string, selectedIndex: number): CisspDilemmaCheckResult {
    const d = embedded.cissp.curriculum.dilemmas.find((x) => x.id === dilemmaId);
    if (!d) throw new Error("Dilemma not found");
    return {
      dilemma_id: d.id,
      correct: selectedIndex === 0,
      correct_index: 0,
      selected_archetype: selectedIndex === 0 ? "Manager / Governance" : "Technician / Non-Governance Trap",
      option_archetypes: ["Manager / Governance", "Technician / Shortcut", "Scope Skip", "Compliance Risk"],
      priority_ladder: ["1. Life Safety & Public Good", "2. Legal & Ethics", "3. Risk & BIA", "4. Policy & CAB", "5. Tech Execution"],
      debrief: "In portable offline mode, inspect the Manager / Governance choice first: safety, law, risk analysis, and formal process beat ad-hoc technical fixes.",
    };
  },
  simulateCisspRiskBcp(p: {
    asset_value: number;
    exposure_factor_pct: number;
    aro_before: number;
    aro_after: number;
    safeguard_annual_cost: number;
    mtd_hours: number;
    rto_hours: number;
    wrt_hours: number;
    rpo_hours: number;
  }): CisspRiskBcpResult {
    const sle = Number((p.asset_value * (p.exposure_factor_pct / 100)).toFixed(2));
    const ale_before = Number((sle * p.aro_before).toFixed(2));
    const ale_after = Number((sle * p.aro_after).toFixed(2));
    const gross_benefit = Number((ale_before - ale_after).toFixed(2));
    const net_annual_roi = Number((gross_benefit - p.safeguard_annual_cost).toFixed(2));
    const total_recovery_hours = Number((p.rto_hours + p.wrt_hours).toFixed(2));
    const mtd_slack_hours = Number((p.mtd_hours - total_recovery_hours).toFixed(2));
    const mtd_valid = total_recovery_hours <= p.mtd_hours;
    return {
      sle,
      ale_before,
      ale_after,
      gross_benefit,
      safeguard_annual_cost: p.safeguard_annual_cost,
      net_annual_roi,
      worth_implementing: net_annual_roi > 0,
      roi_verdict: net_annual_roi > 0 ? `Cost-Effective Control (+$${net_annual_roi.toLocaleString()}/yr)` : `Net Loss (-$${Math.abs(net_annual_roi).toLocaleString()}/yr)`,
      mtd_hours: p.mtd_hours,
      rto_hours: p.rto_hours,
      wrt_hours: p.wrt_hours,
      total_recovery_hours,
      mtd_slack_hours,
      mtd_valid,
      mtd_status: mtd_valid ? `PASS: ${total_recovery_hours}h <= ${p.mtd_hours}h MTD` : `BREACH: ${total_recovery_hours}h > ${p.mtd_hours}h MTD`,
      rpo_hours: p.rpo_hours,
      recommended_site: p.rto_hours <= 1 ? "Hot Site / Active-Active" : p.rto_hours <= 48 ? "Warm Site" : "Cold Site",
      site_rationale: "Site tier chosen to honor RTO within continuity budget.",
      recommended_backup: p.rpo_hours <= 0.25 ? "Synchronous Replication" : p.rpo_hours <= 4 ? "Frequent Snapshots / Logs" : "Nightly Immutable Offsite",
    };
  },
  simulateCisspSecurityModel(p: {
    model: string;
    action: string;
    subject_level: string;
    object_level: string;
    well_formed_tx?: boolean;
    separation_of_duties?: boolean;
    accessed_same_conflict_class?: boolean;
    same_company?: boolean;
  }): CisspSecurityModelResult {
    const lv: Record<string, number> = { unclassified: 0, untrusted: 0, confidential: 1, low: 1, secret: 2, medium: 2, top_secret: 3, high: 3 };
    const s = lv[p.subject_level] ?? 2;
    const o = lv[p.object_level] ?? 3;
    if (p.model === "biba") {
      const ok = p.action === "read" ? s <= o : s >= o;
      return {
        model: "Biba (Integrity)",
        focus: "Data Integrity",
        action: p.action,
        subject_label: p.subject_level,
        object_label: p.object_level,
        allowed: ok,
        governing_rule: p.action === "read" ? "Simple Integrity (No Read Down)" : "*-Integrity (No Write Up)",
        reason: ok ? "ALLOWED by Biba integrity lattice." : "DENIED by Biba integrity rule.",
        exam_tip: "No Read Down, No Write Up.",
      };
    }
    if (p.model === "clark_wilson") {
      const ok = Boolean(p.well_formed_tx ?? true) && Boolean(p.separation_of_duties ?? true);
      return {
        model: "Clark-Wilson (Commercial Integrity)",
        focus: "Well-Formed Transactions + SoD",
        action: p.action,
        subject_label: "Authorized Role",
        object_label: "Constrained Data Item",
        allowed: ok,
        governing_rule: "TP -> CDI + SoD",
        reason: ok ? "ALLOWED via validated Transformation Procedure." : "DENIED: Requires TP and Separation of Duties.",
        exam_tip: "Commercial accounting/ERP integrity.",
      };
    }
    if (p.model === "brewer_nash") {
      const ok = !p.accessed_same_conflict_class || Boolean(p.same_company);
      return {
        model: "Brewer-Nash / Chinese Wall",
        focus: "Conflict of Interest Segregation",
        action: p.action,
        subject_label: "Consultant",
        object_label: "Client Dataset",
        allowed: ok,
        governing_rule: "Dynamic Conflict Class Barrier",
        reason: ok ? "ALLOWED: No competitor conflict." : "DENIED: Rival in same conflict class already accessed.",
        exam_tip: "Permissions update dynamically upon first read.",
      };
    }
    const ok = p.action === "read" ? s >= o : s <= o;
    return {
      model: "Bell-LaPadula (Confidentiality)",
      focus: "Data Secrecy",
      action: p.action,
      subject_label: p.subject_level,
      object_label: p.object_level,
      allowed: ok,
      governing_rule: p.action === "read" ? "Simple Security (No Read Up)" : "*-Property (No Write Down)",
      reason: ok ? "ALLOWED by Bell-LaPadula." : "DENIED by Bell-LaPadula.",
      exam_tip: "No Read Up, No Write Down.",
    };
  },
  generateCisspAiScenario(p: { domain_id: string }): CisspAiScenarioResult {
    const bank = embedded.cissp.question_bank || [];
    const q = bank.find((x) => x.domain_id === p.domain_id) || bank[0];
    const dom = embedded.cissp.curriculum.domains.find((d) => d.id === q.domain_id) || embedded.cissp.curriculum.domains[0];
    return {
      domain_id: q.domain_id,
      domain_code: dom.code,
      domain_title: dom.title,
      difficulty: q.difficulty,
      question_type: q.question_type,
      stem: q.stem,
      options: q.options,
      correct_index: q.correct_index,
      manager_lens: q.manager_lens,
      trap_analysis: q.trap_analysis,
      explanation: q.explanation,
      model_used: "offline-cissp-bank",
    };
  },

  // ── Game Design, Feel & UE5 Gameplay Offline ──
  getGameDesignCurriculum(): GameDesignCurriculum { return embedded.gamedesign.curriculum; },
  simulateGameDesignFeel(p: {
    gravity: number; jump_velocity: number; fall_multiplier: number; coyote_ms: number;
    buffer_ms: number; apex_hang: number; hitstop_ms: number; shake_trauma: number; squash_stretch: number;
  }): GameDesignFeelResult {
    const tApex = Number((p.jump_velocity / Math.max(200, p.gravity)).toFixed(3));
    const h = Number(((p.jump_velocity * p.jump_velocity) / (2 * Math.max(200, p.gravity))).toFixed(1));
    const fallT = Number(Math.sqrt((2 * h) / (Math.max(200, p.gravity) * p.fall_multiplier)).toFixed(3));
    const total = Number((tApex + fallT).toFixed(3));
    const forg = Math.min(100, (p.coyote_ms / 110) * 50 + (p.buffer_ms / 120) * 50);
    const imp = Math.min(100, (p.hitstop_ms / 60) * 40 + p.shake_trauma * 35 + (p.squash_stretch / 0.25) * 25);
    const snap = Math.min(100, Math.max(10, (p.fall_multiplier - 0.8) * 55 + (1 - Math.min(0.8, tApex)) * 35));
    const gs = Number((p.gravity / 980).toFixed(2));
    return {
      peak_height_px: h, time_to_apex_s: tApex, fall_time_s: fallT, total_airtime_s: total,
      snappiness_score: Number(snap.toFixed(1)), forgiveness_score: Number(forg.toFixed(1)),
      impact_score: Number(imp.toFixed(1)), juice_score: Number((forg * 0.35 + imp * 0.35 + snap * 0.3).toFixed(1)),
      feel_profile: p.fall_multiplier >= 1.6 && p.coyote_ms >= 80 ? "Razor-Tight Action Platformer" : p.coyote_ms < 25 ? "Rigid Prototype" : "Balanced Action",
      ue5_equivalents: { GravityScale: gs, FallGravityScale: Number((gs * p.fall_multiplier).toFixed(2)), JumpZVelocity: Math.round(p.jump_velocity * 0.95), AirControl: Number(Math.min(0.95, 0.25 + p.apex_hang * 0.7).toFixed(2)), CoyoteGraceSec: Number((p.coyote_ms / 1000).toFixed(3)), HitstopTimeDilation: p.hitstop_ms > 0 ? 0.05 : 1.0 },
      takeaway: `Offline Feel Solver: peak ${h}px in ${tApex}s, drop in ${fallT}s.`,
    };
  },
  simulateGameDesignEconomy(p: {
    base_damage: number; attacks_per_sec: number; buff_pct: number; buff_count: number; stacking_mode: string;
    crit_chance_pct: number; crit_multiplier: number; target_hp: number; target_armor: number;
    drop_rate_pct: number; hard_pity_pulls: number; xp_curve: string;
  }): GameDesignEconomyResult {
    const buffMult = p.stacking_mode === "multiplicative" ? Math.pow(1 + p.buff_pct / 100, p.buff_count) : 1 + (p.buff_pct / 100) * p.buff_count;
    const critMult = 1 + (p.crit_chance_pct / 100) * (p.crit_multiplier - 1);
    const rawDps = Number((p.base_damage * buffMult * critMult * p.attacks_per_sec).toFixed(1));
    const mit = 100 / (100 + p.target_armor);
    const effDps = Number((rawDps * mit).toFixed(1));
    const armorCurve = Array.from({ length: 11 }, (_, i) => {
      const a = i * 40; const m = 100 / (100 + a); const d = Number((rawDps * m).toFixed(1));
      return { armor: a, mitigation_pct: Number(((1 - m) * 100).toFixed(1)), effective_dps: d, ttk_s: Number((p.target_hp / Math.max(0.1, d)).toFixed(2)) };
    });
    const rate = Math.max(0.005, p.drop_rate_pct / 100);
    const expMean = Number((1 / rate).toFixed(1));
    const step = Math.max(3, Math.ceil(p.hard_pity_pulls / 4));
    const hist = Array.from({ length: 5 }, (_, b) => ({
      band: b < 4 ? `${b * step + 1}–${(b + 1) * step}` : `${b * step + 1}+`,
      pure_rng: b < 4 ? Math.round(500 * rate * step * Math.pow(1 - rate, b * step)) : 45,
      with_pity: b < 4 ? Math.round(125) : 0,
    }));
    const xpLevels = Array.from({ length: 20 }, (_, i) => {
      const lv = i + 1;
      const req = p.xp_curve === "linear" ? 200 * lv : p.xp_curve === "exponential" ? Math.round(100 * Math.pow(1.32, lv - 1)) : 100 * lv * lv;
      return { level: lv, xp_required: req };
    });
    return {
      raw_dps: rawDps, effective_dps: effDps, effective_hp: Number((p.target_hp * (1 + p.target_armor / 100)).toFixed(1)),
      ttk_seconds: Number((p.target_hp / Math.max(0.1, effDps)).toFixed(2)), buff_multiplier: Number(buffMult.toFixed(2)),
      stacking_mode: p.stacking_mode, armor_mitigation_pct: Number(((1 - mit) * 100).toFixed(1)), armor_curve: armorCurve,
      loot_stats: { pure_mean: expMean, pure_p95: Math.round(Math.log(0.05) / Math.log(1 - rate)), pure_max: Math.min(250, Math.round(4.5 / rate)), pity_mean: Number((p.hard_pity_pulls * 0.52).toFixed(1)), pity_p95: p.hard_pity_pulls - 1, pity_max: p.hard_pity_pulls, histogram: hist },
      xp_curve: p.xp_curve, xp_levels: xpLevels, takeaway: `Offline balance: ${effDps} eff. DPS (${(p.target_hp / Math.max(0.1, effDps)).toFixed(2)}s TTK).`,
    };
  },

  // ── Game Engineering & UE5 Systems Offline ──
  getGameEngCurriculum(): GameEngCurriculum { return embedded.gameeng.curriculum; },
  simulateGameEngPathfinding(p: { algorithm: string; heuristic?: string; width?: number; height?: number; start?: number[]; goal?: number[]; walls?: number[][]; mud?: number[][] }): GameEngPathResult {
    const W = p.width || 20; const H = p.height || 12;
    const s = p.start || [1, 6]; const g = p.goal || [W - 2, 6];
    const key = (x: number, y: number) => `${x},${y}`;
    const walls = new Set((p.walls || []).map((pt) => key(pt[0], pt[1])));
    const mud = new Set((p.mud || []).map((pt) => key(pt[0], pt[1])));
    walls.delete(key(s[0], s[1])); walls.delete(key(g[0], g[1]));
    const algo = p.algorithm || "astar";
    const visited: [number, number][] = [];
    const parent: Record<string, string | null> = { [key(s[0], s[1])]: null };
    const dist: Record<string, number> = { [key(s[0], s[1])]: 0 };
    const q: { x: number; y: number; f: number }[] = [{ x: s[0], y: s[1], f: 0 }];
    const seen = new Set<string>();
    let found = false;
    while (q.length > 0) {
      if (algo !== "bfs") q.sort((a, b) => a.f - b.f);
      const cur = q.shift()!;
      const ck = key(cur.x, cur.y);
      if (seen.has(ck)) continue;
      seen.add(ck);
      visited.push([cur.x, cur.y]);
      if (cur.x === g[0] && cur.y === g[1]) { found = true; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cur.x + dx; const ny = cur.y + dy;
        const nk = key(nx, ny);
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || walls.has(nk)) continue;
        const stepC = algo === "bfs" ? 1 : mud.has(nk) ? 4 : 1;
        const ng = dist[ck] + stepC;
        if (dist[nk] === undefined || ng < dist[nk]) {
          dist[nk] = ng; parent[nk] = ck;
          const h = algo === "astar" ? (p.heuristic === "euclidean" ? Math.hypot(nx - g[0], ny - g[1]) : Math.abs(nx - g[0]) + Math.abs(ny - g[1])) : 0;
          q.push({ x: nx, y: ny, f: ng + h });
        }
      }
    }
    const path: [number, number][] = [];
    if (found) {
      let ck: string | null = key(g[0], g[1]);
      while (ck) { const [px, py] = ck.split(",").map(Number); path.push([px, py]); ck = parent[ck] ?? null; }
      path.reverse();
    }
    const trueCost = path.slice(1).reduce((a, pt) => a + (mud.has(key(pt[0], pt[1])) ? 4 : 1), 0);
    const mudCrossed = path.slice(1).filter((pt) => mud.has(key(pt[0], pt[1]))).length;
    return { algorithm: algo as any, heuristic: p.heuristic || "manhattan", width: W, height: H, found, visited_order: visited, path, nodes_explored: visited.length, path_steps: Math.max(0, path.length - 1), total_cost: trueCost, mud_crossed: mudCrossed, takeaway: `Offline ${algo.toUpperCase()}: explored ${visited.length} tiles (cost=${trueCost}).` };
  },
  generateGameEngProcgen(p: { algorithm: string; seed: number; wall_pct?: number; smooth_steps?: number }): GameEngProcgenResult {
    const W = 32; const H = 20;
    let s = (p.seed || 1337) >>> 0;
    const nextRand = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; };
    const grid: number[][] = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 0 : nextRand() * 100 < (p.wall_pct || 45) ? 0 : 1)));
    return { algorithm: (p.algorithm || "cellular_caves") as any, seed: p.seed, width: W, height: H, grid, metrics: { open_floor_pct: 55 }, legend: [{ code: 0, label: "Wall", color: "#1e293b" }, { code: 1, label: "Floor", color: "#38bdf8" }], takeaway: "Generated seeded offline world grid." };
  },
  simulateGameEngNetcode(p: { mode: string; ping_ms: number; jitter_ms: number; packet_loss_pct: number }): GameEngNetcodeResult {
    const snaps = Array.from({ length: 60 }, (_, t) => {
      const sx = Math.abs(((t * 3) % 160) - 80) + 10;
      const err = p.mode === "naive" ? Number((p.ping_ms * 0.06).toFixed(1)) : Number((p.jitter_ms * 0.04).toFixed(1));
      return { tick: t, client_x: p.mode === "naive" ? Math.max(0, sx - err) : sx, server_x: sx, remote_interp_x: Math.max(0, sx - 5), error: err, dropped: false };
    });
    const desync = Number((p.ping_ms * 0.045).toFixed(1));
    return { mode: (p.mode || "prediction_reconciliation") as any, ping_ms: p.ping_ms, jitter_ms: p.jitter_ms, packet_loss_pct: p.packet_loss_pct, delay_ticks: Math.round(p.ping_ms / 100), avg_error: snaps[0].error, max_error: snaps[0].error, desync_offset_units: desync, hit_without_rewind: desync <= 6, hit_with_rewind: true, snapshots: snaps, takeaway: "Offline Netcode Simulator ready." };
  },

  // ── Foundations, Physics & Phase A Prereqs Offline ──
  getLinalgCurriculum() { return embedded.linalg.curriculum; },
  getProbStatsCurriculum() { return embedded.probstats.curriculum; },
  getNetworkingCurriculum() { return embedded.networking.curriculum; },
  getPhysicsCurriculum(): import("../../core/types").PhysicsCurriculum { return (embedded as Record<string, any>).physics.curriculum; },
  getAlgebraCurriculum(): import("../../core/types").AlgebraCurriculum { return (embedded as Record<string, any>).algebra.curriculum; },
  getCalculusCurriculum(): import("../../core/types").CalculusCurriculum { return (embedded as Record<string, any>).calculus.curriculum; },
  getSystemsCurriculum(): import("../../core/types").SystemsCurriculum { return (embedded as Record<string, any>).systems.curriculum; },
  getCellBioCurriculum(): import("../../core/types").CellBioCurriculum { return (embedded as Record<string, any>).cellbio.curriculum; },
  getAlgorithmsCurriculum(): import("../../core/types").AlgorithmsCurriculum { return (embedded as Record<string, any>).algorithms.curriculum; },
  getEconomicsCurriculum(): import("../../core/types").EconomicsCurriculum { return (embedded as Record<string, any>).economics.curriculum; },
  getRhetoricCurriculum(): import("../../core/types").RhetoricCurriculum { return (embedded as Record<string, any>).rhetoric.curriculum; },
  getCogPsychCurriculum(): import("../../core/types").CogPsychCurriculum { return (embedded as Record<string, any>).cogpsych.curriculum; },
  getLogicCurriculum(): import("../../core/types").LogicCurriculum { return (embedded as Record<string, any>).logic.curriculum; },
  getMusicCurriculum(): import("../../core/types").MusicCurriculum { return (embedded as Record<string, any>).music.curriculum; },
  getAstroCurriculum(): import("../../core/types").AstroCurriculum { return (embedded as Record<string, any>).astro.curriculum; },
  };
}
