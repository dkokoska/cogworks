import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  History,
  Lightbulb,
  Loader2,
  MessageSquare,
  MessageSquareQuote,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { ConceptText } from "../../core/components/ConceptPopover";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import type {
  FactoryInfo,
  FeynmanConceptPrompt,
  FeynmanPersona,
  FeynmanSession,
} from "../../core/types";

type FeynmanTab = "teach" | "log" | "coach";
const VALID_TABS: FeynmanTab[] = ["teach", "log", "coach"];
const TAB_LABELS: Record<FeynmanTab, string> = {
  teach: "Teach-Back Stage",
  log: "Clarity Log",
  coach: "Sparring Coach",
};

const PENDING_FEYNMAN_KEY = "cogworks_pending_feynman_topic_v1";

export function FeynmanFactoryApp({
  factory,
  showHomeButton,
  initialTab,
  onGoHome,
  onOpenAiSettings,
}: {
  factory: FactoryInfo;
  showHomeButton: boolean;
  initialTour?: boolean;
  initialTab?: string;
  initialDemo?: string;
  onGoHome: () => void;
  onOpenAiSettings: () => void;
}) {
  const { factories, launchFactory } = useNavigation();
  const [activeTab, setActiveTab] = useFactoryTab<FeynmanTab>({
    factoryId: "feynman",
    validTabs: VALID_TABS,
    defaultTab: "teach",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });

  const [personas, setPersonas] = useState<FeynmanPersona[]>([]);
  const [prompts, setPrompts] = useState<FeynmanConceptPrompt[]>([]);
  const [sessions, setSessions] = useState<FeynmanSession[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeSession, setActiveSession] = useState<FeynmanSession | null>(null);
  const [conceptTitle, setConceptTitle] = useState("");
  const [sourceFactoryId, setSourceFactoryId] = useState("ml");
  const [audiencePersona, setAudiencePersona] = useState("curious_kid");
  const [explanation, setExplanation] = useState("");
  const [auditing, setAuditing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Sparring Coach state
  const [coachTopic, setCoachTopic] = useState("Feynman Plain-Language Teaching");
  const [coachPrompt, setCoachPrompt] = useState("");

  const loreFactories = factories.filter((f) => (f.wing || "lore") === "lore");

  const consumePendingTopic = useCallback(() => {
    try {
      const raw = window.sessionStorage.getItem(PENDING_FEYNMAN_KEY);
      if (!raw) return false;
      window.sessionStorage.removeItem(PENDING_FEYNMAN_KEY);
      const parsed = JSON.parse(raw) as { concept_title?: string; source_factory_id?: string };
      if (parsed?.concept_title) {
        setActiveSession(null);
        setConceptTitle(parsed.concept_title);
        if (parsed.source_factory_id) setSourceFactoryId(parsed.source_factory_id);
        setExplanation("");
        setErrorMsg("");
        setCoachTopic(parsed.concept_title);
        return true;
      }
    } catch {
      // ignore storage errors
    }
    return false;
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([cogworksApi.getFeynmanMeta(), cogworksApi.listFeynmanSessions()])
      .then(([meta, sessList]) => {
        if (!alive) return;
        setPersonas(meta.personas || []);
        setPrompts(meta.concept_prompts || []);
        setSessions(sessList);
        const loadedPending = consumePendingTopic();
        if (!loadedPending && sessList.length > 0) {
          const starter = sessList[0];
          setActiveSession(starter);
          setConceptTitle(starter.concept_title);
          setSourceFactoryId(starter.source_factory_id || "ml");
          setAudiencePersona(starter.audience_persona || "curious_kid");
          setExplanation(starter.user_explanation || "");
          setCoachTopic(starter.concept_title);
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    const onLoadEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ concept_title?: string; source_factory_id?: string }>).detail;
      if (detail?.concept_title) {
        try {
          window.sessionStorage.removeItem(PENDING_FEYNMAN_KEY);
        } catch {
          // ignore
        }
        setActiveSession(null);
        setConceptTitle(detail.concept_title);
        if (detail.source_factory_id) setSourceFactoryId(detail.source_factory_id);
        setExplanation("");
        setErrorMsg("");
        setCoachTopic(detail.concept_title);
        setActiveTab("teach");
      }
    };
    window.addEventListener("cogworks:feynman-load", onLoadEvent);
    return () => {
      alive = false;
      window.removeEventListener("cogworks:feynman-load", onLoadEvent);
    };
  }, [consumePendingTopic, setActiveTab]);

  const handleSurpriseConcept = () => {
    if (!prompts.length) return;
    const pool = prompts.filter((p) => p.concept_title !== conceptTitle);
    const pick = (pool.length ? pool : prompts)[Math.floor(Math.random() * (pool.length ? pool.length : prompts.length))];
    setActiveSession(null);
    setConceptTitle(pick.concept_title);
    setSourceFactoryId(pick.factory_id);
    setExplanation("");
    setErrorMsg("");
    setCoachTopic(pick.concept_title);
  };

  const handleStartFresh = () => {
    setActiveSession(null);
    setConceptTitle("");
    setExplanation("");
    setErrorMsg("");
  };

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conceptTitle.trim() || explanation.trim().length < 12) {
      setErrorMsg("Enter a concept title and at least a couple sentences in your own words.");
      return;
    }
    setAuditing(true);
    setErrorMsg("");
    try {
      const res = await cogworksApi.auditFeynmanTeachback({
        concept_title: conceptTitle.trim(),
        explanation: explanation.trim(),
        audience_persona: audiencePersona,
        source_factory_id: sourceFactoryId,
        session_id: activeSession && !activeSession.is_builtin ? activeSession.id : null,
      });
      setActiveSession(res);
      setCoachTopic(res.concept_title);
      setSessions((prev) => {
        const filtered = prev.filter((s) => s.id !== res.id);
        const builtins = filtered.filter((s) => s.is_builtin);
        const customs = filtered.filter((s) => !s.is_builtin);
        return [...builtins, res, ...customs];
      });
    } catch (err) {
      setErrorMsg((err as Error).message || "Could not audit explanation right now.");
    } finally {
      setAuditing(false);
    }
  };

  const handleLoadSession = (s: FeynmanSession) => {
    setActiveSession(s);
    setConceptTitle(s.concept_title);
    setSourceFactoryId(s.source_factory_id || "ml");
    setAudiencePersona(s.audience_persona || "curious_kid");
    setExplanation(s.user_explanation || "");
    setCoachTopic(s.concept_title);
    setErrorMsg("");
    setActiveTab("teach");
  };

  const handleDeleteSession = async (s: FeynmanSession) => {
    if (s.is_builtin) return;
    await cogworksApi.deleteFeynmanSession(s.id);
    const next = sessions.filter((x) => x.id !== s.id);
    setSessions(next);
    if (activeSession?.id === s.id) {
      setActiveSession(next[0] || null);
    }
  };

  const handleAppendProbeToDraft = (q: string) => {
    const cleanQ = q.trim();
    setExplanation((prev) => {
      const base = prev.trimEnd();
      if (!base) return `Addressing question ("${cleanQ}"):\n`;
      if (base.includes(cleanQ)) return prev;
      return `${base}\n\n[Clarifying "${cleanQ}"]: `;
    });
  };

  const wordCount = explanation.trim() ? explanation.trim().split(/\s+/).length : 0;
  const activePersonaObj = personas.find((p) => p.id === audiencePersona) || personas[0];
  const audit = activeSession?.audit;
  const conceptFid = activeSession?.source_factory_id || "systhink";

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {}}
        onOpenAiSettings={onOpenAiSettings}
      />

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        {/* Hero Banner */}
        <div className="mb-5 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-slate-900/95 via-slate-900/85 to-emerald-950/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <MessageSquareQuote className="h-3 w-3" />
                Zero Grades · Pure Clarity &amp; Curiosity
              </div>
              <h2 className="mt-2 text-2xl font-bold text-white">Feynman Teach-Back Studio</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                The fastest way to discover what you truly understand vs. what you only memorized: explain an idea in plain words,
                catch hand-waving or hidden assumptions, refine your explanation, and jump straight back into CogWorks Lore.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSurpriseConcept}
                data-feynman-surprise-btn="true"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Surprise Concept
              </button>
              <button
                type="button"
                onClick={handleStartFresh}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Blank Teach-Back
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mb-5 flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
          {[
            { id: "teach" as const, label: "Teach-Back Stage", icon: <MessageSquareQuote className="h-4 w-4" /> },
            { id: "log" as const, label: `Clarity Log (${sessions.length})`, icon: <History className="h-4 w-4" /> },
            { id: "coach" as const, label: "Sparring Coach", icon: <MessageSquare className="h-4 w-4" /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              data-feynman-tab={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Feynman Teach-Back Studio...</div>
        ) : (
          <>
            {activeTab === "teach" && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column: Composer & Audience */}
                <form onSubmit={handleAuditSubmit} className="space-y-4 lg:col-span-5">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                        <BookOpen className="h-3.5 w-3.5" />
                        1 · What Concept Are You Teaching?
                      </span>
                      {activeSession && !activeSession.is_builtin && (
                        <span
                          data-feynman-pass-badge="true"
                          className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200"
                        >
                          Pass #{activeSession.revision_count} → Next Pass #{activeSession.revision_count + 1}
                        </span>
                      )}
                      {activeSession?.is_builtin && (
                        <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                          Example Session
                        </span>
                      )}
                    </div>

                    <input
                      type="text"
                      value={conceptTitle}
                      onChange={(e) => setConceptTitle(e.target.value)}
                      data-feynman-concept-input="true"
                      placeholder="e.g., Why Quantum Tunneling Passes Solid Barriers"
                      required
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-white focus:border-emerald-400 focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="text-[11px] font-semibold text-slate-400">Related Lore Subject:</label>
                      <select
                        value={sourceFactoryId}
                        onChange={(e) => setSourceFactoryId(e.target.value)}
                        className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-400 focus:outline-none"
                      >
                        {loreFactories.map((lf) => (
                          <option key={lf.id} value={lf.id}>
                            {lf.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Curated Prompt Chips */}
                    {prompts.length > 0 && (
                      <div className="pt-1">
                        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Quick Lore Prompts:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {prompts.slice(0, 6).map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setActiveSession(null);
                                setConceptTitle(p.concept_title);
                                setSourceFactoryId(p.factory_id);
                                setExplanation("");
                                setCoachTopic(p.concept_title);
                              }}
                              title={p.nudge}
                              className={`rounded-lg border px-2 py-1 text-[11px] transition ${
                                conceptTitle === p.concept_title
                                  ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-100"
                                  : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-600"
                              }`}
                            >
                              {p.concept_title.length > 42 ? `${p.concept_title.slice(0, 40)}...` : p.concept_title}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Persona Selector */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                      <Users className="h-3.5 w-3.5" />
                      2 · Choose Your Audience Persona
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {personas.map((p) => {
                        const selected = audiencePersona === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            data-feynman-persona={p.id}
                            onClick={() => setAudiencePersona(p.id)}
                            className={`rounded-xl border p-2.5 text-left transition ${
                              selected
                                ? "border-emerald-400/70 bg-emerald-500/15 text-white"
                                : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center gap-2 text-xs font-bold">
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.accent }} />
                              <span>{p.label}</span>
                            </div>
                            <div className="mt-1 text-[11px] leading-snug text-slate-400">{p.tagline}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Explanation Draft */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                        3 · Explain It in Plain Words
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{wordCount} words</span>
                    </div>
                    <textarea
                      rows={8}
                      value={explanation}
                      onChange={(e) => setExplanation(e.target.value)}
                      data-feynman-explanation="true"
                      placeholder={`Imagine sitting across from a ${activePersonaObj?.label || "Curious 12-Year-Old"} with a blank napkin. Avoid hiding behind jargon like 'basically' or 'simply'...`}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs leading-relaxed text-white focus:border-emerald-400 focus:outline-none"
                    />
                    {errorMsg && <div className="text-xs text-rose-300">{errorMsg}</div>}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        No scores, no grades—just where your explanation clicked or hand-waved.
                      </span>
                      <button
                        type="submit"
                        disabled={auditing}
                        data-feynman-audit-btn="true"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
                      >
                        {auditing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                        {activeSession && !activeSession.is_builtin ? "Run Next Clarity Pass" : "Audit My Explanation"}
                      </button>
                    </div>
                  </div>
                </form>

                {/* Right Column: Zero-Grade Audit Feedback */}
                <div className="space-y-4 lg:col-span-7" data-feynman-feedback="true">
                  {!audit ? (
                    <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-2">
                      <MessageSquareQuote className="mx-auto h-8 w-8 text-emerald-400/70" />
                      <div className="text-sm font-bold text-white">Ready When You Are</div>
                      <p className="mx-auto max-w-md text-xs text-slate-400">
                        Pick a concept, explain it in plain words on the left, and click <strong>Audit My Explanation</strong> to spot hand-waving, unstated assumptions, and tailored Lore follow-ups.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Reflection Banner */}
                      <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/90 p-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-emerald-400" />
                            <span className="text-sm font-bold text-white">{activeSession?.concept_title}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                              Pass #{activeSession?.revision_count}
                            </span>
                            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                              {activeSession?.model_used}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-200">
                          <ConceptText text={audit.clarity_summary} factoryId={conceptFid} />
                        </p>
                        {audit.next_challenge && (
                          <div className="flex items-start gap-2 rounded-xl border border-indigo-500/30 bg-indigo-950/25 px-3 py-2 text-xs text-indigo-200">
                            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-300" />
                            <span>
                              <strong>Next Pass Nudge:</strong>{" "}
                              <ConceptText text={audit.next_challenge} factoryId={conceptFid} />
                            </span>
                          </div>
                        )}
                      </div>

                      {/* What Landed Clearly */}
                      <div className="rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          What Landed Clearly ({audit.what_landed.length})
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-200">
                          {audit.what_landed.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2 rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2">
                              <span className="mt-0.5 font-mono text-[11px] font-bold text-emerald-400">✓</span>
                              <span>
                                <ConceptText text={item} factoryId={conceptFid} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Hand-Waving & Jargon Spotted */}
                      <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4 space-y-2.5" data-feynman-handwaving="true">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                          <AlertTriangle className="h-4 w-4" />
                          Hand-Waving &amp; Jargon Spotted ({audit.hand_waving.length})
                        </div>
                        {audit.hand_waving.length === 0 ? (
                          <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3 text-xs text-emerald-200">
                            Clean pass! No obvious vague filler words or ungrounded buzzwords tripped this listener.
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {audit.hand_waving.map((hw, idx) => (
                              <div key={idx} className="rounded-xl border border-amber-500/25 bg-slate-950/80 p-3 space-y-1">
                                <div className="font-mono text-xs font-semibold text-amber-200">
                                  &ldquo;{hw.phrase}&rdquo;
                                </div>
                                <div className="text-xs text-slate-300">
                                  <ConceptText text={hw.issue} factoryId={conceptFid} />
                                </div>
                                <div className="text-[11px] italic text-cyan-200">
                                  Listener probe: <ConceptText text={hw.probe} factoryId={conceptFid} />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Hidden Assumptions + Follow-up Questions */}
                      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                        <div className="rounded-2xl border border-violet-500/30 bg-slate-900/80 p-4 space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-violet-300">
                            Hidden Assumptions to Test
                          </div>
                          <ul className="space-y-2 text-xs text-slate-300">
                            {audit.hidden_assumptions.map((ha, idx) => (
                              <li key={idx} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 leading-snug">
                                <ConceptText text={ha} factoryId={conceptFid} />
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                              <HelpCircle className="h-3.5 w-3.5" />
                              Follow-Up Questions
                            </span>
                            <span className="text-[10px] text-slate-400">Click to answer in Pass #{(activeSession?.revision_count || 1) + 1}</span>
                          </div>
                          <div className="space-y-2">
                            {audit.follow_up_questions.map((q, idx) => (
                              <button
                                key={idx}
                                type="button"
                                data-feynman-probe-btn={idx}
                                onClick={() => handleAppendProbeToDraft(q)}
                                className="block w-full rounded-xl border border-slate-800 bg-slate-950/80 p-2.5 text-left text-xs leading-snug text-cyan-100 transition hover:border-cyan-400/60 hover:bg-cyan-500/10"
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* 1-Click Lore Jumps */}
                      {audit.lore_jumps.length > 0 && (
                        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                              <Compass className="h-3.5 w-3.5" />
                              Jump Straight Into CogWorks Lore to Sharpen Your Intuition
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setCoachTopic(activeSession?.concept_title || conceptTitle);
                                setCoachPrompt(
                                  `Help me refine my Feynman explanation of "${activeSession?.concept_title || conceptTitle}". Ask me one crisp question about the hardest gap first.`
                                );
                                setActiveTab("coach");
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Spar in Coach
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                            {audit.lore_jumps.map((j) => (
                              <button
                                key={`${j.factory_id}-${j.tab}`}
                                type="button"
                                onClick={() => launchFactory(j.factory_id, false, j.tab)}
                                className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-left transition hover:border-emerald-400/50 hover:bg-slate-900"
                              >
                                <div className="flex items-center justify-between gap-1 text-xs font-bold text-emerald-200">
                                  <span>{j.title}</span>
                                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                                </div>
                                <div className="mt-1 text-[11px] text-slate-400">{j.reason}</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTab === "log" && (
              <div className="space-y-3" data-feynman-log="true">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex flex-wrap items-start justify-between gap-4"
                  >
                    <div className="min-w-[260px] flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">{s.concept_title}</span>
                        <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                          {s.revision_count} {s.revision_count === 1 ? "Pass" : "Passes"}
                        </span>
                        <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-300">
                          {personas.find((p) => p.id === s.audience_persona)?.label || s.audience_persona}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{s.audit?.clarity_summary}</p>
                      <p className="text-[11px] italic text-slate-400 line-clamp-2">&ldquo;{s.user_explanation}&rdquo;</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadSession(s)}
                        className="rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                      >
                        Load &amp; Refine
                      </button>
                      {!s.is_builtin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(s)}
                          data-feynman-delete={s.id}
                          title="Delete saved session"
                          className="rounded-xl border border-slate-700 bg-slate-950 p-1.5 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "coach" && (
              <div className="max-w-4xl">
                <SocraticTutorPanel
                  factoryId="feynman"
                  contextKey={`feynman-${activeSession?.slug || "freeform"}`}
                  topic={coachTopic}
                  contextText={
                    explanation
                      ? `Concept: ${conceptTitle}. Draft explanation: ${explanation.slice(0, 600)}`
                      : `Teaching concept clearly without jargon: ${conceptTitle}`
                  }
                  pendingPrompt={coachPrompt}
                  onConsumedPrompt={() => setCoachPrompt("")}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
