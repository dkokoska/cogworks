import type { OfflineStoreSelf } from "./selfType";
import type {
  CodexNoteItem,
  DecisionCase,
  DecisionEvResult,
  DeepDiveDossier,
  DistillerBrief,
  FeynmanConceptPrompt,
  FeynmanPersona,
  FeynmanSession,
  InkwellSubmission,
  MathLabPlotResult,
  MathLabPreset,
  MathLabWorksheet,
} from "../../core/types";
import {
  callGeminiBrowser,
  embedded,
  getByokGeminiKey,
  loadState,
  parseCodexDeepDiveJson,
  saveState,
} from "./core";

export function makeOfflineStorePart04(_self: () => OfflineStoreSelf) {
  return {
  sendDistillerToDeepDiveOffline(
    briefId: number,
    dossierId?: number,
    dossierSlug?: string,
    createNew?: boolean,
    newTopic?: string
  ): { dossier_id: number; dossier_slug: string; dossier_title: string; created_new: boolean; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const bodyText = `${brief.summary}\n\n${brief.claims.map((c) => `- ${c}`).join("\n")}`;
    let targetDossier: DeepDiveDossier;
    let createdNew = false;
    if (createNew) {
      targetDossier = _self().generateDeepDiveDossierOffline(newTopic || brief.title, brief.source_label, bodyText);
      createdNew = true;
    } else {
      const list = _self().listDeepDiveDossiersOffline();
      const found =
        (dossierId ? list.find((d) => d.id === dossierId) : undefined) ||
        (dossierSlug ? list.find((d) => d.slug === dossierSlug) : undefined) ||
        list[0];
      targetDossier = found || _self().generateDeepDiveDossierOffline(brief.title, brief.source_label, bodyText);
    }
    const updatedDossier = _self().distillIntoDeepDiveOffline(
      targetDossier.id,
      bodyText,
      brief.source_label,
      `Distiller Drop: ${brief.title}`
    );
    brief.sent_to_deepdive_slug = updatedDossier.slug;
    const nextState = loadState();
    nextState.distiller_briefs = briefs;
    saveState(nextState);
    return {
      dossier_id: updatedDossier.id,
      dossier_slug: updatedDossier.slug,
      dossier_title: updatedDossier.title,
      created_new: createdNew,
      brief,
    };
  },
  sendDistillerToDecisionOffline(briefId: number): { case_id: number; case_slug: string; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const brief = briefs.find((b) => b.id === briefId);
    if (!brief) throw new Error("Brief not found");
    const created = _self().forgeDecisionCaseOffline({
      title: `Audit: ${brief.title}`,
      case_type: "article",
      context_text: `${brief.summary}\n\n${brief.claims.map((c) => `- ${c}`).join("\n")}`,
      proposed_action: brief.claims[0] || brief.title,
    });
    return { case_id: created.id, case_slug: created.slug, brief };
  },
  sendDistillerToScoopOffline(
    briefId: number,
    issueId?: number
  ): { issue_id: number; issue_masthead: string; story_id: number; headline: string; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const issues = _self().listScoopIssuesOffline().issues;
    const target = (issueId ? issues.find((i) => i.id === issueId) : undefined) || issues[0];
    if (!target) throw new Error("Target Scoop issue not found");
    const body = [brief.summary, brief.claims.map((c) => `- ${c}`).join("\n")].filter(Boolean).join("\n\n");
    const updatedIssue = _self().createScoopStoryOffline(target.id, {
      slot: "feature",
      kicker: "RESEARCH BRIEF",
      headline: brief.title,
      subhead: brief.summary.slice(0, 200),
      byline: `Source Distiller · ${brief.source_label || "Notes"}`,
      pull_quote: brief.claims[0] || brief.summary.slice(0, 140),
      body,
    });
    const lastStory = updatedIssue.stories[updatedIssue.stories.length - 1];
    brief.sent_to_scoop_issue_id = updatedIssue.id;
    const nextState = loadState();
    nextState.distiller_briefs = briefs;
    saveState(nextState);
    return {
      issue_id: updatedIssue.id,
      issue_masthead: updatedIssue.masthead,
      story_id: lastStory?.id || Date.now(),
      headline: brief.title,
      brief,
    };
  },
  listDecisionCasesOffline(): DecisionCase[] {
    const state = loadState();
    const existing = state.decision_cases || [];
    const starter = embedded.decision?.starter_case;
    if (existing.length === 0 && starter) {
      const built: DecisionCase = { id: 1, ...starter };
      state.decision_cases = [built];
      saveState(state);
      return [built];
    }
    return existing;
  },
  forgeDecisionCaseOffline(payload: { title: string; case_type?: string; context_text: string; proposed_action?: string }): DecisionCase {
    const cases = _self().listDecisionCasesOffline();
    const state = loadState();
    const created: DecisionCase = {
      id: Date.now(),
      slug: `${payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
      title: payload.title.trim(),
      case_type: payload.case_type || "decision",
      context_text: payload.context_text.trim(),
      proposed_action: payload.proposed_action || "",
      is_builtin: false,
      steelman: {
        for_case: `Strongest case for '${payload.proposed_action || payload.title}': unlocks upside and directly addresses stated goal.`,
        against_case: `Strongest case against: switching costs, optimism bias, or hidden execution drag.`,
        crux: "Test the highest-leverage unknown with a cheap reversible experiment first.",
      },
      biases: [
        { name: "Base-Rate Neglect Check", severity: "medium", evidence: "Compare inside-view story against external outcome base rates.", lore_factory_id: "probstats", lore_tab: "bayes-lab", lore_title: "Bayesian Base Rates" },
      ],
      premortem: [
        { failure_mode: "Over-optimistic timeline", probability_pct: 30, impact: "Medium", mitigation: "Add an explicit 2-week checkpoint." },
      ],
      base_rate: { reference_class: "Comparable family/technical decisions", prior_pct: 55, evidence_lr: 1.4, notes: "Connect live CogWorks server for AI-synthesized critiques." },
      verdict: "Run a reversible probe before locking in full commitment.",
      confidence_pct: 64,
      decision_status: "open",
      journal: {},
      ev_model: {},
      model_used: "offline-forge",
    };
    state.decision_cases = [created, ...cases];
    saveState(state);
    return created;
  },
  updateDecisionCaseOffline(caseId: number, payload: Partial<DecisionCase>): DecisionCase {
    const cases = _self().listDecisionCasesOffline();
    const state = loadState();
    const idx = cases.findIndex((c) => c.id === caseId);
    if (idx < 0) throw new Error("Decision case not found");
    const updated: DecisionCase = {
      ...cases[idx],
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.proposed_action !== undefined ? { proposed_action: payload.proposed_action } : {}),
      ...(payload.verdict !== undefined ? { verdict: payload.verdict } : {}),
      ...(payload.confidence_pct !== undefined ? { confidence_pct: payload.confidence_pct } : {}),
      ...(payload.steelman !== undefined ? { steelman: payload.steelman } : {}),
      ...(payload.decision_status !== undefined ? { decision_status: payload.decision_status } : {}),
      ...(payload.journal !== undefined ? { journal: { ...(cases[idx].journal || {}), ...payload.journal } } : {}),
      ...(payload.ev_model !== undefined ? { ev_model: payload.ev_model } : {}),
      updated_at: new Date().toISOString(),
    };
    cases[idx] = updated;
    state.decision_cases = cases;
    saveState(state);
    return updated;
  },
  sendDecisionCaseToScoopOffline(
    caseId: number,
    issueId?: number
  ): { ok: boolean; issue_id: number; story_id: number; headline: string; masthead: string } {
    const cases = _self().listDecisionCasesOffline();
    const target = cases.find((c) => c.id === caseId);
    if (!target) throw new Error("Decision case not found");
    const issues = _self().listScoopIssuesOffline().issues;
    const iss = (issueId ? issues.find((i) => i.id === issueId) : undefined) || issues[0];
    if (!iss) throw new Error("No Scoop issue available");
    const body = `${target.context_text}\n\n**Verdict:** ${target.verdict}\n\n**Crux:** ${target.steelman?.crux || ""}`;
    const updated = _self().createScoopStoryOffline(iss.id, {
      slot: "feature",
      kicker: "DECISION MEMO",
      headline: target.title,
      subhead: target.verdict,
      byline: "Decision & Argument Forge",
      pull_quote: target.steelman?.crux || target.verdict,
      body,
    });
    const last = updated.stories[updated.stories.length - 1];
    return {
      ok: true,
      issue_id: updated.id,
      story_id: last?.id || Date.now(),
      headline: target.title,
      masthead: updated.masthead,
    };
  },
  deleteDecisionCaseOffline(caseId: number): void {
    const state = loadState();
    state.decision_cases = (state.decision_cases || []).filter((c) => c.id !== caseId || c.is_builtin);
    saveState(state);
  },
  analyzeDecisionEvOffline(payload: { prior_pct?: number; evidence_lr?: number; scenarios?: { label: string; prob: number; payoff: number }[]; regret_weight?: number; reversible?: boolean }): DecisionEvResult {
    const prior = Math.max(0.01, Math.min(0.99, (payload.prior_pct ?? 55) / 100));
    const lr = Math.max(0.1, Math.min(10, payload.evidence_lr ?? 1.6));
    const priorOdds = prior / (1 - prior);
    const postOdds = priorOdds * lr;
    const postPct = Number(((postOdds / (1 + postOdds)) * 100).toFixed(2));
    const scens = payload.scenarios?.length ? payload.scenarios : [
      { label: "Upside", prob: 35, payoff: 80 },
      { label: "Base", prob: 45, payoff: 30 },
      { label: "Downside", prob: 20, payoff: -45 },
    ];
    const totalW = scens.reduce((acc, s) => acc + Math.max(0, s.prob), 0) || scens.length;
    let ev = 0;
    let downside = 0;
    let upside = 0;
    const norm = scens.map((s) => {
      const p = Math.max(0, s.prob) / totalW;
      const c = p * s.payoff;
      ev += c;
      if (s.payoff < 0) downside += Math.abs(c);
      else upside += c;
      return { label: s.label, prob_pct: Number((p * 100).toFixed(1)), payoff: s.payoff, contribution: Number(c.toFixed(2)) };
    });
    const rev = payload.reversible ?? true;
    const regretAdj = ev - downside * (payload.regret_weight ?? 0.35) * (rev ? 1 : 1.5);
    return {
      prior_pct: Number((prior * 100).toFixed(1)),
      evidence_lr: lr,
      prior_odds: Number(priorOdds.toFixed(3)),
      posterior_odds: Number(postOdds.toFixed(3)),
      posterior_pct: postPct,
      reversible: rev,
      door_type: rev ? "Two-Way Door (Reversible)" : "One-Way Door (High-Stakes)",
      expected_value: Number(ev.toFixed(2)),
      upside_contribution: Number(upside.toFixed(2)),
      downside_exposure: Number(downside.toFixed(2)),
      regret_adjusted_utility: Number(regretAdj.toFixed(2)),
      stance: postPct >= 65 && regretAdj > 5 ? "Strong Go — Positive EV & Bayesian Support" : regretAdj >= 0 ? "Conditional Go — Run Low-Cost Test" : "Pause / Redesign — Downside Exceeds Upside",
      scenarios: norm,
    };
  },
  getMathLabPresetsOffline(): MathLabPreset[] {
    return embedded.mathlab?.presets || [];
  },
  plotMathLabOffline(payload: { formula: string }): MathLabPlotResult {
    const fLow = payload.formula.toLowerCase();
    if (fLow.includes("y") && embedded.mathlab?.default_2d_plot) return embedded.mathlab.default_2d_plot;
    if (embedded.mathlab?.default_1d_plot) return embedded.mathlab.default_1d_plot;
    return {
      analysis: _self().analyzeFormulaOffline(payload.formula),
      plot: { mode: "none", var_x: null, var_y: null, x_min: -6, x_max: 6, y_min: -6, y_max: 6, points: [], roots: [], extrema: [], grid_size: 0, z_grid: [], z_min: 0, z_max: 0, vectors: [] },
    };
  },
  listMathLabWorksheetsOffline(): MathLabWorksheet[] {
    return loadState().mathlab_worksheets || [];
  },
  saveMathLabWorksheetOffline(payload: {
    title?: string;
    formula: string;
    notes?: string;
    x_min?: number;
    x_max?: number;
    y_min?: number;
    y_max?: number;
    extra_formulas?: string[];
    params?: Record<string, number>;
  }): MathLabWorksheet {
    const state = loadState();
    const row: MathLabWorksheet = {
      id: Date.now(),
      title: payload.title?.trim() || payload.formula.slice(0, 60),
      formula: payload.formula,
      extra_formulas: payload.extra_formulas || [],
      params: payload.params || {},
      notes: payload.notes || "",
      x_min: payload.x_min ?? -6,
      x_max: payload.x_max ?? 6,
      y_min: payload.y_min ?? -6,
      y_max: payload.y_max ?? 6,
      created_at: new Date().toISOString(),
    };
    state.mathlab_worksheets = [row, ...(state.mathlab_worksheets || [])];
    saveState(state);
    return row;
  },
  updateMathLabWorksheetOffline(
    worksheetId: number,
    payload: { title?: string; notes?: string }
  ): MathLabWorksheet {
    const state = loadState();
    const list = state.mathlab_worksheets || [];
    const idx = list.findIndex((w) => w.id === worksheetId);
    if (idx < 0) throw new Error(`Worksheet #${worksheetId} not found`);
    const updated: MathLabWorksheet = {
      ...list[idx],
      title: payload.title !== undefined && payload.title.trim() ? payload.title.trim() : list[idx].title,
      notes: payload.notes !== undefined ? payload.notes.trim() : list[idx].notes,
    };
    list[idx] = updated;
    state.mathlab_worksheets = list;
    saveState(state);
    return updated;
  },
  deleteMathLabWorksheetOffline(worksheetId: number): void {
    const state = loadState();
    state.mathlab_worksheets = (state.mathlab_worksheets || []).filter((w) => w.id !== worksheetId);
    saveState(state);
  },
  sendMathLabToCodexOffline(payload: {
    formula: string;
    factory_id?: string;
    chapter_id?: string;
    title?: string;
    notes?: string;
    extra_formulas?: string[];
    params?: Record<string, number>;
  }): { ok: boolean; codex_note_id: number; factory_id: string; chapter_id: string } {
    const state = loadState();
    const targetFid = (payload.factory_id || "calculus").trim().toLowerCase();
    const rawChapter = (payload.chapter_id || "").trim();
    const chapterId = !rawChapter || rawChapter === "ch-0" ? `${targetFid}-ch-0` : rawChapter;
    const noteId = Date.now();
    const lines = [`**Formula:** \`${payload.formula}\``];
    if (payload.extra_formulas?.length) {
      lines.push(`- **Comparison Curves:** ${payload.extra_formulas.join(", ")}`);
    }
    if (payload.notes?.trim()) {
      lines.push("", payload.notes.trim());
    }
    const note: CodexNoteItem = {
      id: noteId,
      factory_id: targetFid,
      chapter_id: chapterId,
      source_type: "manual",
      lens: "formula",
      heading: `Formula Note: ${(payload.title || payload.formula).slice(0, 140)}`,
      body: lines.join("\n"),
      callout_kind: "rule",
      callout_title: "From Formula Graph Workbench",
      callout_body: payload.formula.slice(0, 300),
      model_used: "offline-mathlab",
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...(state.codex_notes || []), note];
    saveState(state);
    return { ok: true, codex_note_id: noteId, factory_id: targetFid, chapter_id: chapterId };
  },
  mintMathLabSrsOffline(payload: {
    formula: string;
    factory_id?: string;
    title?: string;
  }): { ok: boolean; minted_ids: string[]; minted_now: number; factory_id: string } {
    const state = loadState();
    const targetFid = (payload.factory_id || "calculus").trim().toLowerCase();
    const cid = `mathlab-${Date.now()}`;
    state.cards.unshift({
      id: cid,
      factory_id: targetFid,
      unit_id: `${targetFid}-mathlab`,
      topic: (payload.title || payload.formula).slice(0, 150),
      difficulty: "core",
      card_type: "mathlab",
      front: `Analyze the key shape, slope, and roots of: ${payload.formula}`,
      back: payload.formula,
      hint: "Evaluate intercepts, critical points, and asymptotic behavior.",
      formula_or_smiles: payload.formula.slice(0, 250),
      ease_factor: 2.5,
      interval_days: 0,
      repetitions: 0,
      lapses: 0,
      state: "new",
      due_at: new Date().toISOString(),
      last_reviewed_at: null,
      is_due: true,
      next_intervals: { 1: "<1m", 2: "1d", 3: "1d", 4: "4d" },
    });
    saveState(state);
    return { ok: true, minted_ids: [cid], minted_now: 1, factory_id: targetFid };
  },
  getFeynmanMetaOffline(): { personas: FeynmanPersona[]; concept_prompts: FeynmanConceptPrompt[] } {
    return {
      personas: embedded.feynman?.personas || [],
      concept_prompts: embedded.feynman?.concept_prompts || [],
    };
  },
  listFeynmanSessionsOffline(): FeynmanSession[] {
    const state = loadState();
    const existing = state.feynman_sessions || [];
    const starter = embedded.feynman?.starter_session;
    if (existing.length === 0 && starter) {
      const built: FeynmanSession = { ...starter, id: 1, history: starter.history || [] };
      state.feynman_sessions = [built];
      saveState(state);
      return [built];
    }
    return existing;
  },
  auditFeynmanTeachbackOffline(payload: {
    concept_title: string;
    explanation: string;
    audience_persona?: string;
    source_factory_id?: string;
    session_id?: number | null;
  }): FeynmanSession {
    const sessions = _self().listFeynmanSessionsOffline();
    const state = loadState();
    const words = payload.explanation.trim().split(/\s+/).filter(Boolean);
    const hwTriggers = ["basically", "obviously", "simply", "just works", "somehow", "magic", "etc", "sort of", "kind of"];
    const low = payload.explanation.toLowerCase();
    const foundHw = hwTriggers
      .filter((w) => low.includes(w))
      .slice(0, 3)
      .map((w) => ({
        phrase: w,
        issue: `'${w}' compresses a mechanism step instead of spelling it out.`,
        probe: "Walk through what actually happens right there in slow motion.",
      }));
    const fid = payload.source_factory_id || "ml";
    const auditObj = {
      clarity_summary: `Portable audit: ${words.length} words explained (${foundHw.length} hand-waving flag(s) spotted).`,
      what_landed: ["Clear opening framing of the core idea in plain language."],
      hand_waving: foundHw.length ? foundHw : [{ phrase: payload.explanation.slice(0, 60), issue: "Test one edge case where your rule breaks.", probe: "What happens at the extreme limit?" }],
      hidden_assumptions: ["Check whether your explanation holds when scale changes by 10x."],
      follow_up_questions: ["Which concrete analogy makes the middle step obvious without buzzwords?", "When does this mechanism stop working?"],
      lore_jumps: [{ factory_id: fid, tab: "codex", title: `CogWorks Lore (${fid})`, reason: "Inspect interactive sandbox & intuition chapter" }],
      next_challenge: "Tighten one hand-waved phrase and run Pass #2.",
    };
    const existingIdx = payload.session_id ? sessions.findIndex((s) => s.id === payload.session_id && !s.is_builtin) : -1;
    if (existingIdx >= 0) {
      const prev = sessions[existingIdx];
      const nextRev = prev.revision_count + 1;
      const updated: FeynmanSession = {
        ...prev,
        concept_title: payload.concept_title,
        audience_persona: payload.audience_persona || prev.audience_persona,
        source_factory_id: fid,
        user_explanation: payload.explanation,
        revision_count: nextRev,
        audit: auditObj,
        history: [{ revision: nextRev, persona: payload.audience_persona || prev.audience_persona, explanation: payload.explanation, clarity_summary: auditObj.clarity_summary, hand_waving_count: auditObj.hand_waving.length, created_at: new Date().toISOString() }, ...(prev.history || [])],
        model_used: "offline-feynman",
        updated_at: new Date().toISOString(),
      };
      sessions[existingIdx] = updated;
      state.feynman_sessions = sessions;
      saveState(state);
      return updated;
    }
    const created: FeynmanSession = {
      id: Date.now(),
      slug: `${payload.concept_title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
      concept_title: payload.concept_title,
      source_factory_id: fid,
      audience_persona: payload.audience_persona || "curious_kid",
      user_explanation: payload.explanation,
      revision_count: 1,
      audit: auditObj,
      history: [{ revision: 1, persona: payload.audience_persona || "curious_kid", explanation: payload.explanation, clarity_summary: auditObj.clarity_summary, hand_waving_count: auditObj.hand_waving.length, created_at: new Date().toISOString() }],
      model_used: "offline-feynman",
      is_builtin: false,
      created_at: new Date().toISOString(),
    };
    state.feynman_sessions = [...sessions, created];
    saveState(state);
    return created;
  },
  deleteFeynmanSessionOffline(sessionId: number): void {
    const state = loadState();
    state.feynman_sessions = (state.feynman_sessions || []).filter((s) => s.id !== sessionId || s.is_builtin);
    saveState(state);
  },
  mintFeynmanSrsOffline(
    sessionId: number,
    payload: { factory_id?: string } = {}
  ): { ok: boolean; minted_ids: string[]; minted_now: number; factory_id: string; session: FeynmanSession } {
    const sessions = _self().listFeynmanSessionsOffline();
    const state = loadState();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) throw new Error(`Feynman session #${sessionId} not found`);
    const sess = sessions[idx];
    const targetFid = (payload.factory_id || sess.source_factory_id || "ml").trim().toLowerCase();
    const probes = (sess.audit?.follow_up_questions || []).slice(0, 1);
    const cardSpecs = [
      {
        front: `Explain in plain words (no jargon): ${sess.concept_title}`,
        back: sess.user_explanation.slice(0, 900),
        hint: sess.audit?.clarity_summary || "Anchor in an everyday mental picture.",
      },
      {
        front: probes[0] || `When does this intuition for '${sess.concept_title}' break down?`,
        back: sess.audit?.clarity_summary || sess.user_explanation.slice(0, 700),
        hint: `Feynman Teach-Back (${sess.concept_title})`,
      },
    ];
    const minted_ids: string[] = [];
    cardSpecs.forEach((spec, cIdx) => {
      const cid = `feynman-${sess.id}-${cIdx}-${Date.now()}`;
      minted_ids.push(cid);
      state.cards.unshift({
        id: cid,
        factory_id: targetFid,
        unit_id: `${targetFid}-feynman`,
        topic: sess.concept_title.slice(0, 150),
        difficulty: "core",
        card_type: "feynman",
        front: spec.front,
        back: spec.back,
        hint: spec.hint,
        formula_or_smiles: "",
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
        state: "new",
        due_at: new Date().toISOString(),
        last_reviewed_at: null,
        is_due: true,
        next_intervals: { 1: "<1m", 2: "1d", 3: "1d", 4: "4d" },
      });
    });
    const updated: FeynmanSession = {
      ...sess,
      minted_srs_count: (sess.minted_srs_count || 0) + minted_ids.length,
      updated_at: new Date().toISOString(),
    };
    sessions[idx] = updated;
    state.feynman_sessions = sessions;
    saveState(state);
    return { ok: true, minted_ids, minted_now: minted_ids.length, factory_id: targetFid, session: updated };
  },
  sendFeynmanToCodexOffline(
    sessionId: number,
    payload: { factory_id?: string; chapter_id?: string } = {}
  ): { ok: boolean; codex_note_id: number; factory_id: string; chapter_id: string; session: FeynmanSession } {
    const sessions = _self().listFeynmanSessionsOffline();
    const state = loadState();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) throw new Error(`Feynman session #${sessionId} not found`);
    const sess = sessions[idx];
    const targetFid = (payload.factory_id || sess.source_factory_id || "ml").trim().toLowerCase();
    const rawChapter = (payload.chapter_id || "").trim();
    const chapterId = !rawChapter || rawChapter === "ch-0" ? `${targetFid}-ch-0` : rawChapter;
    const noteId = Date.now();
    const note: CodexNoteItem = {
      id: noteId,
      factory_id: targetFid,
      chapter_id: chapterId,
      source_type: "manual",
      lens: "feynman",
      heading: `Feynman Teach-Back: ${sess.concept_title}`.slice(0, 190),
      body: sess.user_explanation,
      callout_kind: "intuition",
      callout_title: "Plain-Language Anchor",
      callout_body: (sess.audit?.clarity_summary || sess.user_explanation).slice(0, 400),
      model_used: sess.model_used || "offline-feynman",
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...(state.codex_notes || []), note];
    const updated: FeynmanSession = {
      ...sess,
      sent_to_codex_chapter: chapterId,
      updated_at: new Date().toISOString(),
    };
    sessions[idx] = updated;
    state.feynman_sessions = sessions;
    saveState(state);
    return { ok: true, codex_note_id: noteId, factory_id: targetFid, chapter_id: chapterId, session: updated };
  },
  sendFeynmanToInkwellOffline(sessionId: number): {
    ok: boolean;
    submission_id: number;
    title: string;
    rubric_name: string;
    session: FeynmanSession;
  } {
    const sessions = _self().listFeynmanSessionsOffline();
    const state = loadState();
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx < 0) throw new Error(`Feynman session #${sessionId} not found`);
    const sess = sessions[idx];
    const subId = Date.now();
    const words = sess.user_explanation.trim().split(/\s+/).filter(Boolean).length;
    const rubric = state.inkwell_rubrics.find((r) => r.id.includes("expository")) || state.inkwell_rubrics[0];
    const sub: InkwellSubmission = {
      id: subId,
      title: sess.concept_title,
      student_name: "Feynman Teach-Back Studio",
      class_period: "",
      assignment_id: null,
      assignment_name: "Plain-Language Explainer Draft",
      grade_level: rubric?.grade_level || "College / University",
      rubric_id: rubric?.id || "expository",
      rubric_name: rubric?.name || "Expository Clarity Rubric",
      prompt_text: `Explain '${sess.concept_title}' clearly in plain language.`,
      essay_text: `# ${sess.concept_title}\n\n${sess.user_explanation}`,
      word_count: words,
      overall_score: 0,
      earned_points: 0,
      max_points: 100,
      scoring_mode: "points",
      letter_grade: "Draft",
      summary: sess.audit?.clarity_summary || "",
      criteria_scores: [],
      strengths: sess.audit?.what_landed || [],
      improvements: sess.audit?.hidden_assumptions || [],
      line_edits: [],
      sample_rewrite: "",
      ai_risk_level: "Low",
      ai_risk_score: 0,
      ai_check: undefined,
      dual_judge: undefined,
      teacher_notes: "",
      is_reviewed: false,
      model_used: sess.model_used || "offline-feynman",
      created_at: new Date().toISOString(),
    };
    state.inkwell_submissions = [sub, ...(state.inkwell_submissions || [])];
    const updated: FeynmanSession = {
      ...sess,
      sent_to_inkwell_id: subId,
      updated_at: new Date().toISOString(),
    };
    sessions[idx] = updated;
    state.feynman_sessions = sessions;
    saveState(state);
    return {
      ok: true,
      submission_id: subId,
      title: sub.title,
      rubric_name: sub.rubric_name,
      session: updated,
    };
  },
  listCodexNotesOffline(factoryId: string, chapterId: string): CodexNoteItem[] {
    const notes = loadState().codex_notes || [];
    return notes.filter((n) => n.factory_id === factoryId && n.chapter_id === chapterId);
  },
  addCodexNoteOffline(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    source_type: "deep_dive" | "material" | "manual";
    lens?: string;
    chapter_context?: string;
    custom_prompt?: string;
    custom_heading?: string;
    source_text?: string;
  }): CodexNoteItem {
    const state = loadState();
    const notes = state.codex_notes || [];
    const lens = payload.lens || "worked_example";
    const heading =
      payload.custom_heading?.trim() ||
      (payload.source_type === "manual"
        ? `Personal Notes: ${payload.chapter_title}`
        : payload.source_type === "material"
        ? `Distilled Material: ${payload.chapter_title}`
        : `Deep Dive (${lens.replace(/_/g, " ")}): ${payload.chapter_title}`);
    const body =
      payload.source_type === "deep_dive"
        ? `**${lens.replace(/_/g, " ")} Focus:** ${payload.custom_prompt || payload.chapter_context || payload.chapter_title}\n\nConnect this concept directly with the live interactive sandbox in this studio.`
        : (payload.source_text || "").trim();
    const note: CodexNoteItem = {
      id: Date.now(),
      factory_id: payload.factory_id,
      chapter_id: payload.chapter_id,
      source_type: payload.source_type,
      lens,
      heading,
      body,
      callout_kind: payload.source_type === "manual" ? "" : "rule",
      callout_title: payload.source_type === "manual" ? "" : "Portable Note",
      callout_body: payload.source_type === "manual" ? "" : "Saved locally in this browser.",
      model_used: payload.source_type === "manual" ? "user-notes" : "offline-portable",
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...notes, note];
    saveState(state);
    return note;
  },
  async generateCodexDeepDiveLiveOrOffline(payload: {
    factory_id: string;
    chapter_id: string;
    chapter_title: string;
    chapter_context: string;
    lens: string;
    custom_prompt?: string;
  }): Promise<CodexNoteItem> {
    const apiKey = getByokGeminiKey();
    if (!apiKey) {
      throw new Error("Add a free Gemini API key in AI Settings (this browser only) — or self-host with Ollama — to generate AI deep dives.");
    }
    const state = loadState();
    const model = state.ai_settings.gemini_model || "gemini-4-hydrogen";
    const lensLabel = (payload.lens || "worked_example").replace(/_/g, " ");
    const raw = await callGeminiBrowser({
      apiKey,
      model,
      responseMimeType: "application/json",
      systemInstruction:
        'You write crisp, intuitive university-level textbook expansion sections for CogWorks. Return JSON: {"heading":"...","body":"Markdown prose with clear steps","callout_kind":"rule","callout_title":"...","callout_body":"..."}.',
      parts: [
        {
          text: `Studio: ${payload.factory_id}\nUnit: ${payload.chapter_title}\nLens: ${lensLabel}\nCustom focus: ${payload.custom_prompt || "Make the core intuition vivid and concrete"}\nUnit context:\n${(payload.chapter_context || "").slice(0, 3500)}`,
        },
      ],
    });
    const parsed = parseCodexDeepDiveJson(raw, `${payload.chapter_title} — ${lensLabel}`);
    const note: CodexNoteItem = {
      id: Date.now(),
      factory_id: payload.factory_id,
      chapter_id: payload.chapter_id,
      source_type: "deep_dive",
      lens: payload.lens || "worked_example",
      heading: parsed.heading,
      body: parsed.body,
      callout_kind: parsed.callout_kind,
      callout_title: parsed.callout_title,
      callout_body: parsed.callout_body,
      model_used: `byok:${model}`,
      created_at: new Date().toISOString(),
    };
    state.codex_notes = [...(state.codex_notes || []), note];
    saveState(state);
    return note;
  },
  };
}
