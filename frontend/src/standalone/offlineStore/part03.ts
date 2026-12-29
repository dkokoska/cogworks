import type { OfflineStoreSelf } from "./selfType";
import type {
  CustomDrillQuestion,
  DeepDiveDossier,
  DistillerBrief,
  MathAnalyzeResponse,
  MathNarrateResponse,
  PhilosophyCurriculum,
  ReligionCurriculum,
  ReligionFrameworkResult,
  ReligionLineageResult,
  ReligionMindTechResult,
  RiemannPrimeResponse,
  RiemannZetaResponse,
  RubricGradeResult,
  SavedTutorDiscussion,
  SrsCard,
  SrsSummary,
  TutorChatMessage,
} from "../../core/types";
import {
  computeElapsedDaysClient,
  computeFsrsNextClient,
  computeNextIntervalsClient,
  computeSummary,
  embedded,
  getEffectiveSrsSettings,
  loadState,
  normalizeFormulaToLatex,
  saveState,
} from "./core";

export function makeOfflineStorePart03(_self: () => OfflineStoreSelf) {
  return {
  getGeopoliticsCurriculum(): import("../../core/types").GeopoliticsCurriculum { return (embedded as Record<string, any>).geopolitics.curriculum; },
  getReligionCurriculum(): ReligionCurriculum { return (embedded as Record<string, any>).religion.curriculum; },

  analyzeReligionLineageOffline(payload: { era_year?: number; focus_trunk?: string; selected_event_id?: string }): ReligionLineageResult {
    const eraYear = Math.max(-2200, Math.min(2026, payload.era_year ?? 1750));
    const trunk = payload.focus_trunk || "all";
    const nodes = [
      { id: "ancient-near-east", label: "Ancient Near East", year: -2200, trunk: "Abrahamic", parent: null, y: 14, accent: "#94a3b8", summary: "Early covenant motifs & temple cities." },
      { id: "zoroastrian-roots", label: "Zoroastrianism", year: -1000, trunk: "Abrahamic", parent: "ancient-near-east", y: 6, accent: "#f59e0b", summary: "Asha vs Druj cosmic dualism." },
      { id: "israelite-judaism", label: "Second Temple Judaism", year: -1200, trunk: "Abrahamic", parent: "ancient-near-east", y: 18, accent: "#38bdf8", summary: "Portable Torah canon." },
      { id: "rabbinic-judaism", label: "Rabbinic Talmud", year: 200, trunk: "Abrahamic", parent: "israelite-judaism", y: 10, accent: "#38bdf8", summary: "Distributed debate network." },
      { id: "early-christianity", label: "Early Christianity & Nicaea", year: 30, trunk: "Abrahamic", parent: "israelite-judaism", y: 24, accent: "#818cf8", summary: "Universal creedal communion." },
      { id: "reformation-split", label: "1517 Reformation", year: 1517, trunk: "Abrahamic", parent: "early-christianity", y: 20, accent: "#818cf8", summary: "Print-accelerated denominations." },
      { id: "lds-restoration", label: "Latter-day Saints (Joseph Smith 1830)", year: 1830, trunk: "Abrahamic", parent: "reformation-split", y: 29, accent: "#60a5fa", summary: "Open prophetic canon & Zion lay solidarity." },
      { id: "islam-emergence", label: "Islam (Sunni/Shia/Sufi)", year: 610, trunk: "Abrahamic", parent: "israelite-judaism", y: 36, accent: "#10b981", summary: "Recited canon & Isnad provenance." },
      { id: "indus-vedic", label: "Vedic Oral Checksums", year: -1500, trunk: "Dharmic", parent: null, y: 49, accent: "#f97316", summary: "11 recitation permutations." },
      { id: "upanishadic-hinduism", label: "Advaita & Bhakti", year: -700, trunk: "Dharmic", parent: "indus-vedic", y: 44, accent: "#f97316", summary: "Brahman/Atman synthesis." },
      { id: "sramana-jainism", label: "Jainism (Mahāvīra & Anekāntavāda)", year: -550, trunk: "Dharmic", parent: "indus-vedic", y: 54, accent: "#fb7185", summary: "Zero Creator; bio-centric Ahimsā & sevenfold logic." },
      { id: "sramana-buddhism", label: "Buddhism (Theravada/Mahayana)", year: -500, trunk: "Dharmic", parent: "indus-vedic", y: 62, accent: "#fbbf24", summary: "Anatta & emptiness dialectics." },
      { id: "sikhism-synthesis", label: "Sikhism (1499)", year: 1499, trunk: "Synthesis & Secular", parent: "upanishadic-hinduism", y: 41, accent: "#a855f7", summary: "Adi Granth Eternal Guru." },
      { id: "confucian-ruism", label: "Confucianism", year: -500, trunk: "East Asian", parent: null, y: 67, accent: "#ec4899", summary: "Civic Li & Ren tuning." },
      { id: "daoism-path", label: "Daoism", year: -400, trunk: "East Asian", parent: null, y: 75, accent: "#14b8a6", summary: "Wu Wei spontaneity." },
      { id: "shinto-kami", label: "Shinto (Kami Ecology)", year: -300, trunk: "East Asian", parent: null, y: 82, accent: "#f472b6", summary: "Immanent Kami nature veneration." },
      { id: "stoicism-stoa", label: "Classical Stoicism", year: -300, trunk: "Synthesis & Secular", parent: null, y: 89, accent: "#06b6d4", summary: "Prohairesis & virtue." },
      { id: "humanism-enlightenment", label: "Secular Humanism", year: 1750, trunk: "Synthesis & Secular", parent: "stoicism-stoa", y: 93, accent: "#38bdf8", summary: "Empirical human dignity." },
      { id: "effective-altruism-node", label: "Effective Altruism", year: 2009, trunk: "Synthesis & Secular", parent: "humanism-enlightenment", y: 97, accent: "#22d3ee", summary: "10% pledge & global triage." },
    ].filter((n) => n.year <= eraYear && (trunk === "all" || n.trunk === trunk));
    const vis = new Set(nodes.map((n) => n.id));
    const edges = nodes.filter((n) => n.parent && vis.has(n.parent)).map((n) => ({ from: n.parent!, to: n.id, trunk: n.trunk, accent: n.accent }));
    const syncretism_edges = [
      { from: "zoroastrian-roots", to: "israelite-judaism", label: "Persian dualism", accent: "#f59e0b" },
      { from: "sramana-buddhism", to: "daoism-path", label: "Chan / Zen", accent: "#14b8a6" },
      { from: "islam-emergence", to: "sikhism-synthesis", label: "Sufi-Bhakti bridge", accent: "#a855f7" },
      { from: "sramana-buddhism", to: "shinto-kami", label: "Shinbutsu-shūgō", accent: "#f472b6" },
    ].filter((e) => vis.has(e.from) && vis.has(e.to));
    const ev = { id: "axial-pivot", year: -500, title: "Axial Age Pivot (~500 BCE)", trunk: "Global Convergence", driver: "Urbanization & Literacy", mechanism: "Turns ritual bargains into portable interior ethics.", branch_outcome: "Parallel traditions converge independently." };
    return { era_year: eraYear, focus_trunk: trunk, visible_nodes: nodes, edges, syncretism_edges, events: eraYear >= -500 ? [ev] : [], active_event: eraYear >= -500 ? ev : null, active_branch_count: nodes.length };
  },

  analyzeReligionFrameworkOffline(payload: { tradition_ids: string[]; dilemma_id?: string }): ReligionFrameworkResult {
    const curr = _self().getReligionCurriculum();
    const interactiveList = curr.atlas.traditions;
    const aliases: Record<string, string> = { stoic_secular: "stoicism", mormonism: "latter_day_saints", lds: "latter_day_saints" };
    const picked = (payload.tradition_ids?.length ? payload.tradition_ids : ["judaism", "buddhism", "effective_altruism"])
      .map((x) => aliases[x] || x)
      .filter((x, i, a) => a.indexOf(x) === i)
      .slice(0, 4);
    const axesMap: Record<string, { time_linearity: number; canon_centralization: number; transcendence: number; orthopraxy_weight: number; signaling_cost: number; communal_focus: number }> = {
      judaism: { time_linearity: 88, canon_centralization: 84, transcendence: 92, orthopraxy_weight: 94, signaling_cost: 88, communal_focus: 90 },
      christianity: { time_linearity: 96, canon_centralization: 82, transcendence: 85, orthopraxy_weight: 54, signaling_cost: 62, communal_focus: 80 },
      islam: { time_linearity: 94, canon_centralization: 96, transcendence: 98, orthopraxy_weight: 92, signaling_cost: 85, communal_focus: 92 },
      latter_day_saints: { time_linearity: 95, canon_centralization: 96, transcendence: 68, orthopraxy_weight: 91, signaling_cost: 93, communal_focus: 96 },
      hinduism: { time_linearity: 14, canon_centralization: 36, transcendence: 55, orthopraxy_weight: 78, signaling_cost: 68, communal_focus: 64 },
      buddhism: { time_linearity: 26, canon_centralization: 48, transcendence: 38, orthopraxy_weight: 82, signaling_cost: 74, communal_focus: 68 },
      daoism: { time_linearity: 18, canon_centralization: 22, transcendence: 28, orthopraxy_weight: 58, signaling_cost: 34, communal_focus: 35 },
      confucianism: { time_linearity: 52, canon_centralization: 76, transcendence: 24, orthopraxy_weight: 95, signaling_cost: 78, communal_focus: 96 },
      sikhism: { time_linearity: 68, canon_centralization: 94, transcendence: 76, orthopraxy_weight: 86, signaling_cost: 92, communal_focus: 94 },
      stoicism: { time_linearity: 45, canon_centralization: 28, transcendence: 34, orthopraxy_weight: 84, signaling_cost: 42, communal_focus: 68 },
      humanism: { time_linearity: 82, canon_centralization: 14, transcendence: 6, orthopraxy_weight: 52, signaling_cost: 20, communal_focus: 72 },
      effective_altruism: { time_linearity: 96, canon_centralization: 32, transcendence: 5, orthopraxy_weight: 88, signaling_cost: 76, communal_focus: 84 },
      zoroastrianism: { time_linearity: 94, canon_centralization: 72, transcendence: 88, orthopraxy_weight: 82, signaling_cost: 76, communal_focus: 80 },
      jainism: { time_linearity: 12, canon_centralization: 64, transcendence: 18, orthopraxy_weight: 98, signaling_cost: 98, communal_focus: 74 },
      shinto: { time_linearity: 28, canon_centralization: 18, transcendence: 22, orthopraxy_weight: 84, signaling_cost: 44, communal_focus: 82 },
      indigenous_animism: { time_linearity: 16, canon_centralization: 15, transcendence: 20, orthopraxy_weight: 90, signaling_cost: 70, communal_focus: 95 },
    };
    const colors: Record<string, string> = { judaism: "#38bdf8", christianity: "#818cf8", islam: "#10b981", latter_day_saints: "#60a5fa", hinduism: "#f97316", buddhism: "#fbbf24", daoism: "#14b8a6", confucianism: "#ec4899", sikhism: "#a855f7", stoicism: "#06b6d4", humanism: "#38bdf8", effective_altruism: "#22d3ee", zoroastrianism: "#f59e0b", jainism: "#fb7185", shinto: "#f472b6", indigenous_animism: "#34d399" };
    return {
      dilemma: {
        id: payload.dilemma_id || "first_cause",
        title: "First Cause vs. Dependent Loops",
        question: "Must causal reality rest on an Uncaused Ground—or operate via mutual dependence?",
        thinker_a: "Thomas Aquinas (Pure Act)",
        thesis_a: "Hierarchical contingent links need an Uncaused Sustainer right now.",
        thinker_b: "Nāgārjuna (Madhyamaka)",
        thesis_b: "Independent self-essence (svabhāva) prevents causality; emptiness connects everything.",
        synthesis_tension: "Necessary asymmetric anchor vs. symmetric interdependent web.",
      },
      axes_meta: [
        { key: "time_linearity", label: "Linear Time", low_label: "0 = Cyclic", high_label: "100 = Directional", description: "Cycles vs directional history" },
        { key: "canon_centralization", label: "Canon Centrality", low_label: "0 = Open", high_label: "100 = Fixed", description: "Formal canon centralization" },
        { key: "transcendence", label: "Transcendence", low_label: "0 = Immanent", high_label: "100 = Creator", description: "Immanent vs Creator beyond nature" },
        { key: "orthopraxy_weight", label: "Orthopraxy Weight", low_label: "0 = Creed", high_label: "100 = Practice", description: "Embodied rules vs abstract creed" },
        { key: "signaling_cost", label: "Signaling Cost", low_label: "0 = Low Barrier", high_label: "100 = CREDs", description: "Costly free-rider screening" },
        { key: "communal_focus", label: "Communal Bond", low_label: "0 = Solitary", high_label: "100 = Mutual-Aid", description: "Dense mutual-aid bond" },
      ],
      compared: picked.map((tid) => {
        const meta = interactiveList.find((x) => x.id === tid) || interactiveList[0];
        return {
          id: tid,
          name: meta.name,
          family: meta.family,
          accent: colors[tid] || "#fbbf24",
          axes: axesMap[tid] || axesMap.buddhism,
          branches: meta.branches.split(",").map((s) => s.trim()),
          core_text: meta.core_text,
          primary_goal: meta.goal,
          core_axiom: meta.axiom,
          dilemma_axiom: meta.goal,
          dilemma_reasoning: meta.axiom,
          dilemma_verdict: meta.goal,
        };
      }),
      all_traditions: interactiveList.map((x) => ({ id: x.id, name: x.name, family: x.family, accent: colors[x.id] || "#fbbf24" })),
      all_dilemmas: [{ id: "first_cause", title: "First Cause vs Dependent Loops" }, { id: "truth_vs_life", title: "Truth vs Life Override" }],
    };
  },

  analyzeReligionMindTechOffline(payload: { mode?: string; coupling_k?: number; breath_bpm?: number; ritual_cost?: number; free_rider_temptation?: number; attention_anchor?: number; practice_preset?: string }): ReligionMindTechResult {
    const k = payload.coupling_k ?? 1.6;
    const bpm = payload.breath_bpm ?? 6.0;
    const cost = payload.ritual_cost ?? 55;
    const tempt = payload.free_rider_temptation ?? 45;
    const anchor = payload.attention_anchor ?? 72;
    const r = Math.min(0.98, Math.max(0.12, 1 / (1 + Math.exp(-(k - 1.1) * 2.2))));
    const stab = Math.max(8, Math.min(98, 52 + 0.65 * (cost + r * 22 - 0.85 * tempt)));
    const vagal = Math.max(15, Math.min(97, 96 * Math.exp(-0.5 * Math.pow((bpm - 6) / 3.4, 2))));
    const dmn = Math.max(10, Math.min(94, (0.55 * anchor + 0.3 * vagal) * 0.85));
    return {
      mode: payload.mode || "synchrony",
      final_synchrony_r: Number(r.toFixed(3)),
      r_trajectory: Array.from({ length: 16 }, (_, i) => Number((0.18 + (r - 0.18) * (i / 15)).toFixed(3))),
      agent_phases: Array.from({ length: 24 }, (_, i) => Number((((1 - r) * i * 0.4) % (2 * Math.PI)).toFixed(3))),
      cooperation_stability: Number(stab.toFixed(1)),
      cooperation_regime: stab >= 68 ? "High-Trust Cooperative Equilibrium" : stab >= 42 ? "Mixed Equilibrium" : "Free-Rider Collapse",
      vagal_coherence: Number(vagal.toFixed(1)),
      breath_hz: Number((bpm / 60).toFixed(3)),
      dmn_suppression: Number(dmn.toFixed(1)),
      cognitive_clarity: Number(Math.min(99, 0.5 * dmn + 0.35 * vagal + 14).toFixed(1)),
      preset_info: { name: payload.practice_preset || "Śamatha", tradition: "Comparative Mind-Tech", mechanism: "Reduces predictive DMN chatter via attentional anchoring.", dmn_gain: 1.1, clarity_bonus: 14 },
      insight: `Synchrony R=${r.toFixed(2)}, cooperation=${stab.toFixed(1)}%, vagal=${vagal.toFixed(1)}%.`,
    };
  },

  // ── Shared Quiz, SRS, Labs, Tutor, Rubric ──
  submitQuiz(questionId: string, selectedIndex: number, factoryId = "orgo") {
    const pool =
      factoryId === "quantum"
        ? embedded.quantum.curriculum.quiz_questions
        : factoryId === "cyber"
        ? embedded.cyber.curriculum.quiz_questions
        : factoryId === "ml"
        ? embedded.ml.curriculum.quiz_questions
        : factoryId === "llm"
        ? embedded.llm.curriculum.quiz_questions
        : factoryId === "agents"
        ? embedded.agents.curriculum.quiz_questions
        : factoryId === "genchem"
        ? embedded.genchem.curriculum.quiz_questions
        : factoryId === "biochem"
        ? embedded.biochem.curriculum.quiz_questions
        : factoryId === "culinary"
        ? embedded.culinary.curriculum.quiz_questions
        : factoryId === "gamedesign"
        ? embedded.gamedesign.curriculum.quiz_questions
        : factoryId === "gameeng"
        ? embedded.gameeng.curriculum.quiz_questions
        : factoryId === "linalg"
        ? embedded.linalg.curriculum.quiz_questions
        : factoryId === "probstats"
        ? embedded.probstats.curriculum.quiz_questions
        : factoryId === "networking"
        ? embedded.networking.curriculum.quiz_questions
        : factoryId === "physics"
        ? ((embedded as Record<string, any>).physics.curriculum as import("../../core/types").PhysicsCurriculum).quiz_questions
        : factoryId === "algebra"
        ? ((embedded as Record<string, any>).algebra.curriculum as import("../../core/types").AlgebraCurriculum).quiz_questions
        : factoryId === "calculus"
        ? ((embedded as Record<string, any>).calculus.curriculum as import("../../core/types").CalculusCurriculum).quiz_questions
        : factoryId === "systems"
        ? ((embedded as Record<string, any>).systems.curriculum as import("../../core/types").SystemsCurriculum).quiz_questions
        : factoryId === "cellbio"
        ? ((embedded as Record<string, any>).cellbio.curriculum as import("../../core/types").CellBioCurriculum).quiz_questions
        : factoryId === "algorithms"
        ? ((embedded as Record<string, any>).algorithms.curriculum as import("../../core/types").AlgorithmsCurriculum).quiz_questions
        : factoryId === "economics"
        ? ((embedded as Record<string, any>).economics.curriculum as import("../../core/types").EconomicsCurriculum).quiz_questions
        : factoryId === "rhetoric"
        ? ((embedded as Record<string, any>).rhetoric.curriculum as import("../../core/types").RhetoricCurriculum).quiz_questions
        : factoryId === "cogpsych"
        ? ((embedded as Record<string, any>).cogpsych.curriculum as import("../../core/types").CogPsychCurriculum).quiz_questions
        : factoryId === "logic"
        ? ((embedded as Record<string, any>).logic.curriculum as import("../../core/types").LogicCurriculum).quiz_questions
        : factoryId === "music"
        ? ((embedded as Record<string, any>).music.curriculum as import("../../core/types").MusicCurriculum).quiz_questions
        : factoryId === "astro"
        ? ((embedded as Record<string, any>).astro.curriculum as import("../../core/types").AstroCurriculum).quiz_questions
        : factoryId === "geopolitics"
        ? ((embedded as Record<string, any>).geopolitics.curriculum as import("../../core/types").GeopoliticsCurriculum).quiz_questions
        : factoryId === "religion"
        ? ((embedded as Record<string, any>).religion.curriculum as ReligionCurriculum).quiz_questions
        : factoryId === "philosophy"
        ? (((embedded as Record<string, any>).philosophy?.curriculum as PhilosophyCurriculum | undefined)?.quiz_questions || [])
        : embedded.orgo.curriculum.quiz_questions;
    const q = pool.find((x) => x.id === questionId);
    if (!q) throw new Error("Question not found");
    const correct = q.correct_index === selectedIndex;
    const state = loadState();
    state.drills.unshift({ id: Date.now(), factory_id: factoryId, drill_type: "quiz", topic: q.unit_id, prompt: q.question, user_answer: q.options[selectedIndex], score: correct ? 100 : 0, created_at: new Date().toISOString() });
    saveState(state);
    return { correct, correct_index: q.correct_index, explanation: q.explanation };
  },
  listSrsCards(factoryId = "orgo", unitId?: string, dueOnly = false, factoryIds?: string[]): { cards: SrsCard[]; summary: SrsSummary } {
    const state = loadState();
    const settings = getEffectiveSrsSettings(state);
    const nowMs = Date.now();
    const allowSet = factoryIds && factoryIds.length > 0 ? new Set(factoryIds) : null;
    let cards = state.cards
      .filter((c) => (allowSet ? allowSet.has(c.factory_id) : !factoryId || c.factory_id === factoryId))
      .map((c) => ({ ...c, is_due: !c.due_at || new Date(c.due_at).getTime() <= nowMs, next_intervals: computeNextIntervalsClient(c, settings) }));
    if (unitId) cards = cards.filter((c) => c.unit_id === unitId);
    if (dueOnly) cards = cards.filter((c) => c.is_due);
    return { cards, summary: computeSummary(state, allowSet ? undefined : factoryId) };
  },
  reviewSrsCard(cardId: string, rating: 1 | 2 | 3 | 4): { card: SrsCard; summary: SrsSummary } {
    const state = loadState();
    const settings = getEffectiveSrsSettings(state);
    const idx = state.cards.findIndex((c) => c.id === cardId);
    if (idx < 0) throw new Error("Card not found");
    const c = { ...state.cards[idx] };
    const now = new Date();
    const nowMs = now.getTime();
    if (settings.scheduler === "fsrs") {
      const step = computeFsrsNextClient({
        stability: c.fsrs_stability,
        difficulty: c.fsrs_difficulty,
        elapsed_days: computeElapsedDaysClient(c.last_reviewed_at, nowMs),
        repetitions: c.repetitions,
        lapses: c.lapses,
        rating,
        desired_retention: settings.desired_retention,
        nowMs,
      });
      c.fsrs_stability = step.fsrs_stability;
      c.fsrs_difficulty = step.fsrs_difficulty;
      c.ease_factor = step.ease_factor;
      c.interval_days = step.interval_days;
      c.repetitions = step.repetitions;
      c.lapses = step.lapses;
      c.state = step.state;
      c.due_at = step.due_at;
    } else if (rating === 1) {
      c.repetitions = 0; c.interval_days = 0; c.ease_factor = Math.max(1.3, Number((c.ease_factor - 0.2).toFixed(2))); c.lapses += 1; c.state = "learning"; c.due_at = new Date(nowMs + 600000).toISOString();
    } else {
      const days = rating === 2 ? (c.repetitions === 0 ? 1 : c.repetitions === 1 ? 3 : Math.round(c.interval_days * 1.2)) : rating === 3 ? (c.repetitions === 0 ? 1 : c.repetitions === 1 ? 6 : Math.round(c.interval_days * c.ease_factor)) : (c.repetitions === 0 ? 4 : c.repetitions === 1 ? 10 : Math.round(c.interval_days * c.ease_factor * 1.3));
      c.repetitions += 1; c.interval_days = Math.max(1, days);
      c.state = c.interval_days >= 14 ? "mastered" : "review";
      c.due_at = new Date(nowMs + c.interval_days * 86400000).toISOString();
    }
    c.last_reviewed_at = now.toISOString(); c.is_due = false; c.next_intervals = computeNextIntervalsClient(c, settings);
    state.cards[idx] = c; state.streak_dates.push(now.toISOString().slice(0, 10)); saveState(state);
    return { card: c, summary: computeSummary(state, c.factory_id) };
  },
  createSrsCard(payload: any): SrsCard {
    const state = loadState();
    const card: SrsCard = { ...payload, id: `${payload.factory_id}-custom-${Date.now().toString(36)}`, difficulty: "core", card_type: "custom", ease_factor: 2.5, interval_days: 0, repetitions: 0, lapses: 0, state: "new", is_due: true, due_at: new Date().toISOString(), last_reviewed_at: null, next_intervals: { "1": "10m", "2": "1d", "3": "1d", "4": "4d" } };
    state.cards.unshift(card); saveState(state); return card;
  },
  getFactoryLabs(factoryId: string): any[] {
    return (embedded as any)[factoryId]?.curriculum?.labs || [];
  },
  getLabProgress(): Record<string, boolean> { return loadState().lab_steps; },
  toggleLabProgress(stepId: string, completed: boolean): Record<string, boolean> {
    const state = loadState(); state.lab_steps[stepId] = completed; saveState(state); return { ...state.lab_steps };
  },
  gradeRubricOffline(rubricCriteria: string[], modelAnswer: string, userAnswer: string): RubricGradeResult {
    const lower = userAnswer.toLowerCase();
    const criteriaScores = rubricCriteria.map((criterion) => ({ criterion, met: (criterion.toLowerCase().match(/[a-z0-9]{4,}/g) || []).some((w) => lower.includes(w)) }));
    const score = userAnswer.trim().length < 8 ? 10 : Math.min(100, Math.round((criteriaScores.filter((c) => c.met).length / Math.max(1, rubricCriteria.length)) * 100));
    return { score, verdict: score >= 80 ? "Strong Mastery" : score >= 50 ? "Developing" : "Needs Deeper Mechanism", criteria_scores: criteriaScores, strengths: criteriaScores.filter((c) => c.met).map((c) => c.criterion), gaps: criteriaScores.filter((c) => !c.met).map((c) => c.criterion), next_step: "Compare against the reference answer.", model_answer: modelAnswer, model_used: "offline-rubric" };
  },
  getTutorReplyOffline(contextKey: string, topic: string, contextText: string, message: string, revealAnswer: boolean) {
    const state = loadState();
    const list = (state.tutor_history[contextKey] = state.tutor_history[contextKey] || []);
    const reply = revealAnswer ? `**Offline Principle (${topic})**\n\n${contextText}` : `**Socratic Hint (${topic} — Portable Mode)**\n\nCue: ${contextText}\n\nWhat physical or logical invariant determines the next step?`;
    list.push({ role: "user", content: message }); list.push({ role: "assistant", content: reply, model_used: "offline-portable" });
    saveState(state); return { reply, model_used: "offline-portable" };
  },
  getTutorHistory(contextKey: string): TutorChatMessage[] { return loadState().tutor_history[contextKey] || []; },
  clearTutorHistory(contextKey: string) { const s = loadState(); delete s.tutor_history[contextKey]; saveState(s); },
  listSavedTutorDiscussionsOffline(factoryId?: string, q?: string): SavedTutorDiscussion[] {
    let list = [...(loadState().saved_tutor_discussions || [])];
    if (factoryId) list = list.filter((d) => d.factory_id === factoryId);
    if (q && q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(needle) ||
          d.topic.toLowerCase().includes(needle) ||
          d.summary_preview.toLowerCase().includes(needle) ||
          d.messages.some((m) => m.content.toLowerCase().includes(needle))
      );
    }
    return list.sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || "") || b.id - a.id);
  },
  saveTutorDiscussionOffline(payload: {
    factory_id: string;
    context_key: string;
    title?: string;
    topic?: string;
    messages?: TutorChatMessage[];
    discussion_id?: number | null;
  }): SavedTutorDiscussion {
    const state = loadState();
    const list = state.saved_tutor_discussions || [];
    const msgs = (payload.messages && payload.messages.length ? payload.messages : state.tutor_history[payload.context_key] || []).filter(
      (m) => (m.role === "user" || m.role === "assistant") && m.content.trim()
    );
    if (msgs.length === 0) throw new Error("No tutor messages to save yet.");
    const fMeta = embedded.factories.find((f) => f.id === payload.factory_id);
    const factoryName = fMeta?.name || payload.factory_id;
    const topicClean = (payload.topic || "").trim() || factoryName;
    const firstUser = msgs.find((m) => m.role === "user")?.content || "";
    const firstLine = firstUser.replace(/\s+/g, " ").trim();
    const titleClean =
      (payload.title || "").trim().slice(0, 200) ||
      (firstLine ? (firstLine.length > 72 ? `${firstLine.slice(0, 69)}...` : firstLine) : topicClean || `${factoryName} Discussion`);
    const previewRaw = (msgs.find((m) => m.role === "assistant")?.content || msgs[0].content).replace(/\s+/g, " ").trim();
    const summaryPreview = previewRaw.length > 220 ? `${previewRaw.slice(0, 217)}...` : previewRaw;
    const nowIso = new Date().toISOString();
    if (payload.discussion_id != null) {
      const idx = list.findIndex((d) => d.id === payload.discussion_id);
      if (idx < 0) throw new Error("Saved discussion not found.");
      const updated: SavedTutorDiscussion = {
        ...list[idx],
        title: titleClean,
        topic: topicClean,
        summary_preview: summaryPreview,
        message_count: msgs.length,
        messages: msgs.map((m) => ({ ...m })),
        updated_at: nowIso,
      };
      list[idx] = updated;
      state.saved_tutor_discussions = list;
      saveState(state);
      return updated;
    }
    const created: SavedTutorDiscussion = {
      id: Date.now(),
      factory_id: payload.factory_id,
      factory_name: factoryName,
      context_key: payload.context_key,
      title: titleClean,
      topic: topicClean,
      summary_preview: summaryPreview,
      message_count: msgs.length,
      messages: msgs.map((m) => ({ ...m })),
      created_at: nowIso,
      updated_at: nowIso,
    };
    state.saved_tutor_discussions = [created, ...list];
    saveState(state);
    return created;
  },
  renameSavedTutorDiscussionOffline(discussionId: number, title: string): SavedTutorDiscussion {
    const state = loadState();
    const list = state.saved_tutor_discussions || [];
    const idx = list.findIndex((d) => d.id === discussionId);
    if (idx < 0) throw new Error("Saved discussion not found.");
    const clean = title.trim().slice(0, 200);
    if (!clean) throw new Error("Discussion title cannot be empty.");
    list[idx] = { ...list[idx], title: clean, updated_at: new Date().toISOString() };
    state.saved_tutor_discussions = list;
    saveState(state);
    return list[idx];
  },
  restoreSavedTutorDiscussionOffline(
    discussionId: number,
    _factoryId?: string,
    contextKey?: string
  ): { status: string; discussion: SavedTutorDiscussion; messages: TutorChatMessage[] } {
    const state = loadState();
    const item = (state.saved_tutor_discussions || []).find((d) => d.id === discussionId);
    if (!item) throw new Error("Saved discussion not found.");
    const targetKey = contextKey || item.context_key;
    const restored = item.messages.map((m) => ({ ...m }));
    state.tutor_history[targetKey] = restored;
    saveState(state);
    return { status: "restored", discussion: item, messages: restored };
  },
  deleteSavedTutorDiscussionOffline(discussionId: number): void {
    const state = loadState();
    state.saved_tutor_discussions = (state.saved_tutor_discussions || []).filter((d) => d.id !== discussionId);
    saveState(state);
  },
  generateDrillOffline(unitTitle: string, topic: string): CustomDrillQuestion {
    return { unit_title: unitTitle, topic, question: `[${topic}] Core conceptual check in ${unitTitle}: what invariant controls stability/outcome here?`, options: ["Fundamental boundary/invariant match", "Arbitrary external constant", "Unrelated naming label", "Reverse polarity swap"], correct_index: 0, explanation: "Always trace the governing physical/logical boundary condition first.", hint: "Check first principles.", model_used: "offline-portable" };
  },
  explainConceptOffline(factoryId: string, term: string, contextText?: string): { term: string; explanation: string; model_used: string } {
    const q = term.trim().toLowerCase();
    const fObj = (embedded as Record<string, any>)[factoryId];
    const glossary: any[] = fObj?.curriculum?.glossary || fObj?.curriculum?.atlas?.glossary || [];
    const hit = glossary.find((g) => String(g.term || "").toLowerCase().includes(q));
    if (hit) {
      return { term, explanation: String(hit.intuition || hit.definition || ""), model_used: "offline-glossary" };
    }
    const cardHit = loadState().cards.find((c) => c.factory_id === factoryId && (`${c.topic} ${c.front}`.toLowerCase().includes(q)));
    if (cardHit) {
      return { term, explanation: cardHit.back, model_used: "offline-srs" };
    }
    return {
      term,
      explanation: `'${term}' appears in this section (${(contextText || factoryId).slice(0, 120)}). Open the Atlas Glossary or live server AI Coach for deeper examples.`,
      model_used: "offline-portable",
    };
  },
  analyzeFormulaOffline(formula: string): MathAnalyzeResponse {
    const trimmed = formula.trim();
    const normalized_latex = normalizeFormulaToLatex(trimmed);
    return {
      raw: trimmed,
      normalized_latex,
      parsed: false,
      kind: "symbolic_only",
      lhs: null,
      variables: [],
      simplified: null,
      expanded: null,
      factored: null,
      derivatives: [],
      integral: null,
      solutions: [],
      steps: [],
      rule_steps: [],
      evaluated: null,
      error: "Offline portable mode: click Ask Athena or connect to the local CogWorks server for SymPy rule steps + local Ollama tutoring.",
      engine: "offline-fallback",
    };
  },
  narrateFormulaOffline(formula: string): MathNarrateResponse {
    return {
      formula: formula.trim(),
      narration: `Offline portable mode: open the CogWorks server with local Ollama or click Ask Athena to walk through \`${formula.trim()}\` interactively.`,
      model_used: "offline-fallback",
      used_local: true,
      verified_by_sympy: false,
    };
  },
  listDeepDiveDossiersOffline(): DeepDiveDossier[] {
    const state = loadState();
    const existing = state.deepdive_dossiers || [];
    const builtins = embedded.deepdive?.builtin_dossiers?.length
      ? embedded.deepdive.builtin_dossiers
      : embedded.deepdive?.riemann_dossier
      ? [embedded.deepdive.riemann_dossier]
      : [];
    if (builtins.length > 0) {
      const existingSlugs = new Set(existing.map((d) => d.slug));
      const missing = builtins
        .filter((b: any) => !existingSlugs.has(b.slug))
        .map((b: any, i: number) => ({ id: i + 1, ...b, notes: [] }));
      if (missing.length > 0) {
        const merged = [...existing, ...missing];
        state.deepdive_dossiers = merged;
        saveState(state);
        return merged;
      }
    }
    return existing;
  },
  generateDeepDiveDossierOffline(topic: string, focus?: string, sourceText?: string): DeepDiveDossier {
    const dossiers = _self().listDeepDiveDossiersOffline();
    const state = loadState();
    const clean = topic.trim() || "Target Topic";
    const dossier: DeepDiveDossier = {
      id: Date.now(),
      slug: `${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
      title: clean,
      subtitle: `Offline Deep Dive · ${focus || "Intuition to Frontier"}`,
      tagline: `Portable exploration of ${clean}. Connect to live CogWorks server for full AI synthesis.`,
      accent_color: "#38bdf8",
      is_builtin: false,
      has_riemann_lab: clean.toLowerCase().includes("riemann"),
      why_now: [{ title: "Core Motivation", badge: "Portable", detail: focus || sourceText?.slice(0, 240) || `Why ${clean} matters.` }],
      depth_ladder: {
        intuition: { heading: `Tier 1 · Intuition — ${clean}`, summary: "Core mental model", body: sourceText?.slice(0, 400) || `Explore the big-picture intuition behind **${clean}**.` },
        college: { heading: "Tier 2 · College Math & Structure", summary: "Formal mechanisms", body: "Connect derivatives, distributions, or scaling invariants here." },
        frontier: { heading: "Tier 3 · Research Frontier", summary: "Open questions", body: `Current open questions surrounding **${clean}**.` },
      },
      key_formulas: [],
      lore_links: [{ factory_id: "calculus", tab: "codex", title: "Visual Calculus", reason: "Foundational analysis" }],
      milestones: [{ year: "Today", title: "Target Created", detail: focus || clean }],
      notes: [],
    };
    state.deepdive_dossiers = [...dossiers, dossier];
    saveState(state);
    return dossier;
  },
  distillIntoDeepDiveOffline(dossierId: number, sourceText: string, sourceLabel?: string, customHeading?: string): DeepDiveDossier {
    const dossiers = _self().listDeepDiveDossiersOffline();
    const state = loadState();
    const idx = dossiers.findIndex((d) => d.id === dossierId);
    if (idx < 0) throw new Error("Dossier not found");
    const note = {
      id: `${Date.now()}`,
      heading: customHeading?.trim() || `Distilled Note: ${dossiers[idx].title}`,
      source_label: sourceLabel || "Portable Drop",
      body: sourceText.trim().slice(0, 1200),
      takeaway: sourceText.trim().slice(0, 180),
      model_used: "offline-portable",
      created_at: new Date().toISOString(),
    };
    dossiers[idx] = { ...dossiers[idx], notes: [note, ...(dossiers[idx].notes || [])] };
    state.deepdive_dossiers = dossiers;
    saveState(state);
    return dossiers[idx];
  },
  deleteDeepDiveNoteOffline(dossierId: number, noteId: string): DeepDiveDossier {
    const dossiers = _self().listDeepDiveDossiersOffline();
    const state = loadState();
    const idx = dossiers.findIndex((d) => d.id === dossierId);
    if (idx < 0) throw new Error("Dossier not found");
    dossiers[idx] = { ...dossiers[idx], notes: (dossiers[idx].notes || []).filter((n) => n.id !== noteId) };
    state.deepdive_dossiers = dossiers;
    saveState(state);
    return dossiers[idx];
  },
  deleteDeepDiveDossierOffline(dossierId: number): void {
    const dossiers = _self().listDeepDiveDossiersOffline();
    const state = loadState();
    state.deepdive_dossiers = dossiers.filter((d) => d.id !== dossierId || d.is_builtin);
    saveState(state);
  },
  refreshDeepDiveLoreLinksOffline(dossierId: number): DeepDiveDossier {
    const dossiers = _self().listDeepDiveDossiersOffline();
    const hit = dossiers.find((d) => d.id === dossierId);
    if (!hit) throw new Error("Dossier not found");
    return hit;
  },
  addDeepDiveFormulaOffline(dossierId: number, payload: { label: string; latex: string; note?: string }): DeepDiveDossier {
    const dossiers = _self().listDeepDiveDossiersOffline();
    const state = loadState();
    const idx = dossiers.findIndex((d) => d.id === dossierId);
    if (idx < 0) throw new Error("Dossier not found");
    const nextFormulas = [
      ...(dossiers[idx].key_formulas || []),
      {
        label: payload.label.trim(),
        latex: payload.latex.trim(),
        note: (payload.note || "").trim() || "Added to custom dossier.",
      },
    ];
    dossiers[idx] = { ...dossiers[idx], key_formulas: nextFormulas };
    state.deepdive_dossiers = dossiers;
    saveState(state);
    return dossiers[idx];
  },
  mintDeepDiveSrsOffline(
    dossierId: number,
    payload: { factory_id?: string } = {}
  ): { ok: boolean; minted_ids: string[]; minted_now: number; factory_id: string; dossier_title: string } {
    const dossiers = _self().listDeepDiveDossiersOffline();
    const state = loadState();
    const d = dossiers.find((x) => x.id === dossierId);
    if (!d) throw new Error(`Dossier #${dossierId} not found`);
    const targetFid = (payload.factory_id || d.lore_links?.[0]?.factory_id || "ml").trim().toLowerCase();
    const specs = [
      {
        front: `Explain the core intuition behind ${d.title} (without relying on jargon)`,
        back: `${d.depth_ladder?.intuition?.heading || ""}: ${d.depth_ladder?.intuition?.summary || d.subtitle}`.trim().slice(0, 850),
        hint: d.subtitle || d.title,
        formula: "",
      },
      {
        front: d.key_formulas?.[0]?.label
          ? `What does '${d.key_formulas[0].label}' capture in ${d.title}?`
          : `What is the open research frontier bottleneck in ${d.title}?`,
        back: d.key_formulas?.[0]?.note || d.depth_ladder?.frontier?.summary || d.tagline || d.subtitle,
        hint: `Deep Dive: ${d.title}`,
        formula: d.key_formulas?.[0]?.latex || "",
      },
    ];
    const minted_ids: string[] = [];
    specs.forEach((sp, i) => {
      const cid = `deepdive-${d.id}-${i}-${Date.now()}`;
      minted_ids.push(cid);
      state.cards.unshift({
        id: cid,
        factory_id: targetFid,
        unit_id: `${targetFid}-deepdive`,
        topic: d.title.slice(0, 150),
        difficulty: "core",
        card_type: "deepdive",
        front: sp.front,
        back: sp.back,
        hint: sp.hint,
        formula_or_smiles: sp.formula,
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
    saveState(state);
    return { ok: true, minted_ids, minted_now: minted_ids.length, factory_id: targetFid, dossier_title: d.title };
  },
  analyzeRiemannZetaOffline(sigma = 0.5): RiemannZetaResponse {
    const base = embedded.deepdive?.default_zeta;
    if (base && Math.abs(sigma - 0.5) < 0.02) return base;
    const pts = (base?.points || []).map((p) => {
      const lift = Math.abs(sigma - 0.5) * 1.4;
      const mag = Number((p.mag + lift).toFixed(4));
      return { ...p, mag };
    });
    return { t_min: 0, t_max: 50, sigma, on_critical_line: Math.abs(sigma - 0.5) < 0.015, zeros_in_window: base?.zeros_in_window || [], zero_count: base?.zero_count || 0, min_magnitude: Math.min(...pts.map((p) => p.mag), 0.1), min_magnitude_t: 14.13, first_zero_magnitude: Math.abs(sigma - 0.5) * 1.4, points: pts };
  },
  analyzeRiemannPrimesOffline(xMax = 100, numZeros = 10): RiemannPrimeResponse {
    const base = embedded.deepdive?.default_primes;
    if (base) return { ...base, x_max: xMax, num_zeros: numZeros, series: base.series.filter((p) => p.x <= xMax) };
    return { x_max: xMax, num_zeros: numZeros, prime_count: 25, primes: [], max_li_error: 5, max_wave_error: 1.5, rh_bound_at_max: 46, series: [] };
  },
  listDistillerBriefsOffline(): DistillerBrief[] {
    return loadState().distiller_briefs || [];
  },
  distillSourceOffline(payload: {
    title?: string;
    source_text: string;
    target_factory_id?: string;
    source_label?: string;
    source_type?: string;
    lens?: string;
  }): DistillerBrief {
    const state = loadState();
    const txt = payload.source_text.trim();
    const sentences = txt.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 10);
    const brief: DistillerBrief = {
      id: Date.now(),
      title: payload.title?.trim() || sentences[0]?.slice(0, 60) || "Distilled Brief",
      source_type: payload.source_type || "text",
      source_label: payload.source_label || "Portable Paste",
      target_factory_id: payload.target_factory_id || "ml",
      lens: payload.lens || "study_guide",
      source_excerpt: txt.slice(0, 400),
      summary: sentences.slice(0, 2).join(" ") || txt.slice(0, 260),
      claims: sentences.slice(0, 4),
      formulas: [],
      glossary: [],
      questions: ["What boundary condition controls the core mechanism here?"],
      flashcards: sentences.slice(0, 3).map((cl, i) => ({
        topic: payload.title?.trim() || "Distilled Concept",
        front: `Key takeaway #${i + 1} from ${payload.title?.trim() || "source"}?`,
        back: cl,
        hint: "Recall main cause-effect.",
        formula_or_smiles: "",
        minted: false,
      })),
      minted_count: 0,
      sent_to_codex: false,
      sent_to_codex_chapter: "",
      sent_to_deepdive_slug: "",
      sent_to_scoop_issue_id: 0,
      model_used: "offline-portable",
      created_at: new Date().toISOString(),
    };
    state.distiller_briefs = [brief, ...(state.distiller_briefs || [])];
    saveState(state);
    return brief;
  },
  updateDistillerBriefOffline(
    briefId: number,
    payload: Partial<Pick<DistillerBrief, "title" | "target_factory_id" | "summary" | "claims" | "flashcards">>
  ): DistillerBrief {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const idx = briefs.findIndex((b) => b.id === briefId);
    if (idx < 0) throw new Error("Brief not found");
    briefs[idx] = {
      ...briefs[idx],
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.target_factory_id !== undefined ? { target_factory_id: payload.target_factory_id } : {}),
      ...(payload.summary !== undefined ? { summary: payload.summary } : {}),
      ...(payload.claims !== undefined ? { claims: payload.claims } : {}),
      ...(payload.flashcards !== undefined ? { flashcards: payload.flashcards } : {}),
    };
    state.distiller_briefs = briefs;
    saveState(state);
    return briefs[idx];
  },
  deleteDistillerBriefOffline(briefId: number): void {
    const state = loadState();
    state.distiller_briefs = (state.distiller_briefs || []).filter((b) => b.id !== briefId);
    saveState(state);
  },
  mintDistillerSrsOffline(briefId: number, factoryId?: string, cardIndices?: number[]): { minted_ids: string[]; minted_now: number; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const targetFid = factoryId || brief.target_factory_id || "ml";
    const sel = new Set(cardIndices && cardIndices.length ? cardIndices : brief.flashcards.map((_, i) => i));
    const minted_ids: string[] = [];
    brief.flashcards.forEach((fc, idx) => {
      if (!sel.has(idx) || fc.minted) return;
      const cid = `distill-${brief.id}-${idx}-${Date.now()}`;
      minted_ids.push(cid);
      fc.minted = true;
      fc.minted_factory_id = targetFid;
      state.cards.unshift({
        id: cid,
        factory_id: targetFid,
        unit_id: `${targetFid}-distilled`,
        topic: fc.topic,
        difficulty: "core",
        card_type: "distilled",
        front: fc.front,
        back: fc.back,
        hint: fc.hint,
        formula_or_smiles: fc.formula_or_smiles,
        ease_factor: 2.5,
        interval_days: 0,
        repetitions: 0,
        lapses: 0,
        state: "new",
        is_due: true,
        due_at: new Date().toISOString(),
        last_reviewed_at: null,
        next_intervals: { "1": "10m", "2": "1d", "3": "1d", "4": "4d" },
      });
    });
    brief.minted_count += minted_ids.length;
    state.distiller_briefs = briefs;
    saveState(state);
    return { minted_ids, minted_now: minted_ids.length, brief };
  },
  sendDistillerToCodexOffline(briefId: number, factoryId?: string, chapterId?: string): { codex_note_id: number; factory_id: string; chapter_id: string; brief: DistillerBrief } {
    const state = loadState();
    const briefs = state.distiller_briefs || [];
    const bIdx = briefs.findIndex((b) => b.id === briefId);
    if (bIdx < 0) throw new Error("Brief not found");
    const brief = briefs[bIdx];
    const targetFid = factoryId || brief.target_factory_id || "ml";
    const resolvedChapter = !chapterId || chapterId === "ch-0" ? `${targetFid}-ch-0` : chapterId;
    const note = _self().addCodexNoteOffline({ factory_id: targetFid, chapter_id: resolvedChapter, chapter_title: brief.title, source_type: "material", custom_heading: `Distilled: ${brief.title}`, source_text: `${brief.summary}\n\n${brief.claims.map((c) => `- ${c}`).join("\n")}` });
    brief.sent_to_codex = true;
    brief.sent_to_codex_chapter = resolvedChapter;
    const nextState = loadState();
    nextState.distiller_briefs = briefs;
    saveState(nextState);
    return { codex_note_id: note.id, factory_id: targetFid, chapter_id: resolvedChapter, brief };
  },
  };
}
