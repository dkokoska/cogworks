import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  HelpCircle,
  History,
  Layers,
  Lightbulb,
  Loader2,
  MessageSquare,
  MessageSquareQuote,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { ConceptText } from "../../core/components/ConceptPopover";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { FEYNMAN_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
import { selectPendingCodexChapter } from "../../core/components/LoreCodexTab";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { folderTabClass } from "../../core/components/StudioTabs";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import type {
  FactoryInfo,
  FeynmanConceptPrompt,
  FeynmanPersona,
  FeynmanRevisionEntry,
  FeynmanSession,
} from "../../core/types";
import {
  buildSparringContextText,
  buildSparringStarters,
  filterConceptPrompts,
  filterFeynmanSessions,
  getCodexChaptersForFactory,
  getPassDeltaSummary,
  getPromptDomains,
} from "./helpers";

type FeynmanTab = "teach" | "log" | "coach";
const VALID_TABS: FeynmanTab[] = ["teach", "log", "coach"];
const TAB_LABELS: Record<FeynmanTab, string> = {
  teach: "Teach-Back Stage",
  log: "Clarity Log",
  coach: "Sparring Coach",
};

const PENDING_FEYNMAN_KEY = "cogworks_pending_feynman_topic_v1";

interface ActionBanner {
  kind: "success" | "error";
  text: string;
  jumpLabel?: string;
  onJump?: () => void;
}

export function FeynmanFactoryApp({
  factory,
  showHomeButton,
  initialTour,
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

  const [promptsOpen, setPromptsOpen] = useState(false);
  const [promptDomain, setPromptDomain] = useState("All");

  // Popovers & bridges
  const [openMenu, setOpenMenu] = useState<"none" | "route" | "stress">("none");
  const [codexChapterId, setCodexChapterId] = useState("ml-ch-0");
  const [bridgeBusy, setBridgeBusy] = useState<"none" | "srs" | "codex" | "inkwell">("none");
  const [banner, setBanner] = useState<ActionBanner | null>(null);

  // Clarity Log filters & history drawer
  const [logQuery, setLogQuery] = useState("");
  const [logPersonaFilter, setLogPersonaFilter] = useState("all");
  const [logStatusFilter, setLogStatusFilter] = useState<"all" | "clean" | "needs_tightening">("all");
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<Record<number, boolean>>({});

  // Sparring Coach & Tour
  const [coachTopic, setCoachTopic] = useState("Feynman Plain-Language Teaching");
  const [coachPrompt, setCoachPrompt] = useState("");
  const [tourStep, setTourStep] = useState<number | null>(initialTour ? 0 : null);

  const loreFactories = useMemo(
    () => factories.filter((f) => (f.wing || "lore") === "lore"),
    [factories]
  );

  const promptDomains = useMemo(() => getPromptDomains(prompts), [prompts]);
  const filteredPrompts = useMemo(
    () => filterConceptPrompts(prompts, promptDomain),
    [prompts, promptDomain]
  );

  const chapterOptions = useMemo(
    () => getCodexChaptersForFactory(sourceFactoryId),
    [sourceFactoryId]
  );

  useEffect(() => {
    if (!chapterOptions.some((c) => c.id === codexChapterId)) {
      setCodexChapterId(chapterOptions[0]?.id || `${sourceFactoryId || "ml"}-ch-0`);
    }
  }, [chapterOptions, codexChapterId, sourceFactoryId]);

  const activePersonaObj = useMemo(
    () => personas.find((p) => p.id === audiencePersona) || personas[0],
    [personas, audiencePersona]
  );

  const audit = activeSession?.audit;
  const conceptFid = activeSession?.source_factory_id || sourceFactoryId || "systhink";

  const sparringContextText = useMemo(
    () =>
      buildSparringContextText({
        conceptTitle,
        explanation,
        persona: activePersonaObj,
        audit,
      }),
    [conceptTitle, explanation, activePersonaObj, audit]
  );

  const sparringStarters = useMemo(
    () =>
      buildSparringStarters({
        conceptTitle,
        persona: activePersonaObj,
        audit,
      }),
    [conceptTitle, activePersonaObj, audit]
  );

  const filteredSessions = useMemo(
    () =>
      filterFeynmanSessions(sessions, {
        query: logQuery,
        persona: logPersonaFilter,
        status: logStatusFilter,
      }),
    [sessions, logQuery, logPersonaFilter, logStatusFilter]
  );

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
        setOpenMenu("none");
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

  const upsertSession = (updated: FeynmanSession) => {
    setActiveSession(updated);
    setSessions((prev) => {
      const exists = prev.some((s) => s.id === updated.id);
      if (exists) {
        return prev.map((s) => (s.id === updated.id ? updated : s));
      }
      const builtins = prev.filter((s) => s.is_builtin);
      const customs = prev.filter((s) => !s.is_builtin);
      return [...builtins, updated, ...customs];
    });
  };

  const handleTourSelect = (idx: number) => {
    setTourStep(idx);
    const step = FEYNMAN_TOUR_STEPS[idx];
    if (step?.action?.tab) {
      setActiveTab(step.action.tab);
    }
  };

  const handleSurpriseConcept = () => {
    if (!prompts.length) return;
    const pool = prompts.filter((p) => p.concept_title !== conceptTitle);
    const pick = (pool.length ? pool : prompts)[Math.floor(Math.random() * (pool.length ? pool.length : prompts.length))];
    setActiveSession(null);
    setConceptTitle(pick.concept_title);
    setSourceFactoryId(pick.factory_id);
    setExplanation("");
    setErrorMsg("");
    setBanner(null);
    setOpenMenu("none");
    setCoachTopic(pick.concept_title);
  };

  const handleStartFresh = () => {
    setActiveSession(null);
    setConceptTitle("");
    setExplanation("");
    setErrorMsg("");
    setBanner(null);
    setOpenMenu("none");
  };

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conceptTitle.trim() || explanation.trim().length < 12) {
      setErrorMsg("Enter a concept title and at least a couple sentences in your own words.");
      return;
    }
    setAuditing(true);
    setErrorMsg("");
    setOpenMenu("none");
    try {
      const res = await cogworksApi.auditFeynmanTeachback({
        concept_title: conceptTitle.trim(),
        explanation: explanation.trim(),
        audience_persona: audiencePersona,
        source_factory_id: sourceFactoryId,
        session_id: activeSession && !activeSession.is_builtin ? activeSession.id : null,
      });
      setCoachTopic(res.concept_title);
      upsertSession(res);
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
    setOpenMenu("none");
    setActiveTab("teach");
  };

  const handleRestoreHistoryPass = (s: FeynmanSession, entry: FeynmanRevisionEntry) => {
    setActiveSession(s);
    setConceptTitle(s.concept_title);
    setSourceFactoryId(s.source_factory_id || "ml");
    setAudiencePersona(entry.persona || s.audience_persona || "curious_kid");
    setExplanation(entry.explanation || "");
    setCoachTopic(s.concept_title);
    setErrorMsg("");
    setOpenMenu("none");
    setBanner({
      kind: "success",
      text: `Restored Pass #${entry.revision} draft into the Teach-Back Stage — refine and click Run Next Clarity Pass when ready.`,
    });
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

  const handleStressTestWithPersona = (targetPersona: FeynmanPersona) => {
    const activeConcept = activeSession?.concept_title || conceptTitle || "this concept";
    setAudiencePersona(targetPersona.id);
    setCoachTopic(activeConcept);
    setOpenMenu("none");
    setCoachPrompt(
      `Switch into character as a ${targetPersona.label} (${targetPersona.voice}). Stress-test my current explanation of "${activeConcept}" — hit me with your toughest ${targetPersona.tagline.toLowerCase()} question first, with zero grades.`
    );
    setActiveTab("coach");
  };

  const handleMintSrs = async () => {
    if (!activeSession) return;
    setBridgeBusy("srs");
    try {
      const res = await cogworksApi.mintFeynmanSrs(activeSession.id, {
        factory_id: sourceFactoryId,
      });
      if (res.session) upsertSession(res.session);
      setOpenMenu("none");
      setBanner({
        kind: "success",
        text: `Minted ${res.minted_now} SM-2 flashcards into ${res.factory_id.toUpperCase()} Proving Grounds.`,
        jumpLabel: "Open Proving Grounds",
        onJump: () => launchFactory(res.factory_id, false, "drills"),
      });
    } catch (err) {
      setBanner({
        kind: "error",
        text: (err as Error).message || "Could not mint SM-2 flashcards right now.",
      });
    } finally {
      setBridgeBusy("none");
    }
  };

  const handleSendCodex = async () => {
    if (!activeSession) return;
    setBridgeBusy("codex");
    try {
      const res = await cogworksApi.sendFeynmanToCodex(activeSession.id, {
        factory_id: sourceFactoryId,
        chapter_id: codexChapterId,
      });
      if (res.session) upsertSession(res.session);
      const chapterLabel =
        chapterOptions.find((c) => c.id === res.chapter_id)?.label || res.chapter_id;
      setOpenMenu("none");
      setBanner({
        kind: "success",
        text: `Saved study note to ${res.factory_id.toUpperCase()} Codex (${chapterLabel}).`,
        jumpLabel: "Open Codex",
        onJump: () => {
          selectPendingCodexChapter(res.factory_id, res.chapter_id);
          launchFactory(res.factory_id, false, "codex");
        },
      });
    } catch (err) {
      setBanner({
        kind: "error",
        text: (err as Error).message || "Could not save note to Lore Codex right now.",
      });
    } finally {
      setBridgeBusy("none");
    }
  };

  const handleSendInkwell = async () => {
    if (!activeSession) return;
    setBridgeBusy("inkwell");
    try {
      const res = await cogworksApi.sendFeynmanToInkwell(activeSession.id);
      if (res.session) upsertSession(res.session);
      setOpenMenu("none");
      setBanner({
        kind: "success",
        text: `Graduated "${res.title}" to Inkwell (${res.rubric_name}).`,
        jumpLabel: "Open Inkwell",
        onJump: () => launchFactory("inkwell", false),
      });
    } catch (err) {
      setBanner({
        kind: "error",
        text: (err as Error).message || "Could not send draft to Inkwell right now.",
      });
    } finally {
      setBridgeBusy("none");
    }
  };

  const toggleHistoryDrawer = (sessionId: number) => {
    setExpandedHistoryIds((prev) => ({
      ...prev,
      [sessionId]: !prev[sessionId],
    }));
  };

  const wordCount = explanation.trim() ? explanation.trim().split(/\s+/).length : 0;
  const altPersonas = personas.filter((p) => p.id !== audiencePersona);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => setTourStep(0)}
        onOpenAiSettings={onOpenAiSettings}
      />

      {tourStep !== null && (
        <GuidedTour
          stepIndex={tourStep}
          steps={FEYNMAN_TOUR_STEPS}
          onSelectStep={handleTourSelect}
          onClose={() => setTourStep(null)}
        />
      )}

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        {/* Prominent Folder-Tab Bar + Quick Actions */}
        <nav className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-slate-800/90">
          <div className="flex flex-wrap items-end gap-1">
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
                className={folderTabClass(activeTab === t.id, "emerald")}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2 pb-1.5">
            <button
              type="button"
              onClick={handleSurpriseConcept}
              data-feynman-surprise-btn="true"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Surprise Concept</span>
            </button>
            <button
              type="button"
              onClick={handleStartFresh}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Blank</span>
            </button>
          </div>
        </nav>

        {banner && (
          <div
            data-feynman-banner="true"
            className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
              banner.kind === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.kind === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
              )}
              <span>{banner.text}</span>
            </div>
            <div className="flex items-center gap-2">
              {banner.onJump && banner.jumpLabel && (
                <button
                  type="button"
                  onClick={banner.onJump}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-100 hover:bg-emerald-500/30"
                >
                  <span>{banner.jumpLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label="Dismiss message"
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Feynman Teach-Back Studio...</div>
        ) : (
          <>
            {activeTab === "teach" && (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left Column: Unified Above-the-Fold Composer */}
                <form onSubmit={handleAuditSubmit} className="lg:col-span-5">
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3.5">
                    {/* Concept Title + Pass Badge */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                          <BookOpen className="h-3.5 w-3.5" />
                          Teach-Back Draft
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
                        <select
                          aria-label="Related Lore Subject"
                          value={sourceFactoryId}
                          onChange={(e) => setSourceFactoryId(e.target.value)}
                          className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-400 focus:outline-none"
                        >
                          {loreFactories.map((lf) => (
                            <option key={lf.id} value={lf.id}>
                              Lore: {lf.name}
                            </option>
                          ))}
                        </select>

                        {prompts.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setPromptsOpen((v) => !v)}
                            data-feynman-prompts-btn="true"
                            className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                              promptsOpen
                                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                                : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                            }`}
                          >
                            <span>Prompts ({prompts.length})</span>
                            {promptsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </button>
                        )}
                      </div>

                      {promptsOpen && prompts.length > 0 && (
                        <div
                          data-feynman-prompts-drawer="true"
                          className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-2.5"
                        >
                          <div className="flex flex-wrap items-center gap-1">
                            {promptDomains.map((dom) => (
                              <button
                                key={dom}
                                type="button"
                                onClick={() => setPromptDomain(dom)}
                                className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                                  promptDomain === dom
                                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-500/45"
                                    : "bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200"
                                }`}
                              >
                                {dom}
                              </button>
                            ))}
                          </div>
                          <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
                            {filteredPrompts.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  setActiveSession(null);
                                  setConceptTitle(p.concept_title);
                                  setSourceFactoryId(p.factory_id);
                                  setExplanation("");
                                  setCoachTopic(p.concept_title);
                                  setPromptsOpen(false);
                                }}
                                title={p.nudge}
                                className={`rounded-lg border px-2 py-1 text-left text-[11px] transition ${
                                  conceptTitle === p.concept_title
                                    ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-100"
                                    : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600"
                                }`}
                              >
                                {p.concept_title.length > 44 ? `${p.concept_title.slice(0, 42)}...` : p.concept_title}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Compact Persona Pills */}
                    <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Audience</span>
                        {activePersonaObj && (
                          <span className="truncate text-[11px] text-slate-400">{activePersonaObj.tagline}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {personas.map((p) => {
                          const selected = audiencePersona === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              data-feynman-persona={p.id}
                              onClick={() => setAudiencePersona(p.id)}
                              title={p.tagline}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                                selected
                                  ? "border-emerald-400/70 bg-emerald-500/15 text-white"
                                  : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700"
                              }`}
                            >
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.accent }} />
                              <span>{p.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Plain-Words Draft */}
                    <div className="space-y-2 border-t border-slate-800/80 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                          Explain in Plain Words
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">{wordCount} words</span>
                      </div>
                      <textarea
                        rows={7}
                        value={explanation}
                        onChange={(e) => setExplanation(e.target.value)}
                        data-feynman-explanation="true"
                        placeholder={`Imagine sitting across from a ${activePersonaObj?.label || "Curious 12-Year-Old"} with a blank napkin. Avoid hiding behind jargon like 'basically' or 'simply'...`}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs leading-relaxed text-white focus:border-emerald-400 focus:outline-none"
                      />
                      {errorMsg && <div className="text-xs text-rose-300">{errorMsg}</div>}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">Zero grades — pure clarity &amp; assumption check.</span>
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
                      {/* Reflection Banner + Cross-Studio Bridges & Persona Stress-Test */}
                      <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/90 p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-emerald-400" />
                            <span className="text-sm font-bold text-white">{activeSession?.concept_title}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                              Pass #{activeSession?.revision_count}
                            </span>
                            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                              {activeSession?.model_used}
                            </span>

                            {/* Stress-Test vs Another Persona Popover */}
                            {altPersonas.length > 0 && (
                              <div className="relative">
                                <button
                                  type="button"
                                  data-feynman-stress-toggle="true"
                                  onClick={() => setOpenMenu((m) => (m === "stress" ? "none" : "stress"))}
                                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                                    openMenu === "stress"
                                      ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-100"
                                      : "border-slate-700 bg-slate-950 text-cyan-200 hover:border-cyan-500/50"
                                  }`}
                                >
                                  <RefreshCw className="h-3 w-3" />
                                  <span>Stress-Test</span>
                                  <ChevronDown className="h-3 w-3" />
                                </button>
                                {openMenu === "stress" && (
                                  <div
                                    data-feynman-stress-menu="true"
                                    className="absolute right-0 z-30 mt-1.5 w-64 rounded-2xl border border-slate-700 bg-slate-950 p-2 shadow-2xl space-y-1"
                                  >
                                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                      Challenge in Coach As...
                                    </div>
                                    {altPersonas.map((p) => (
                                      <button
                                        key={p.id}
                                        type="button"
                                        data-feynman-stress-option={p.id}
                                        onClick={() => handleStressTestWithPersona(p)}
                                        className="flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-slate-900"
                                      >
                                        <span
                                          className="mt-1 h-2 w-2 shrink-0 rounded-full"
                                          style={{ backgroundColor: p.accent }}
                                        />
                                        <div className="min-w-0">
                                          <div className="text-xs font-bold text-white">{p.label}</div>
                                          <div className="text-[10px] leading-snug text-slate-400">{p.tagline}</div>
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Send / Route Cross-Studio Bridges Popover */}
                            {activeSession && (
                              <div className="relative">
                                <button
                                  type="button"
                                  data-feynman-route-toggle="true"
                                  onClick={() => setOpenMenu((m) => (m === "route" ? "none" : "route"))}
                                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                                    openMenu === "route"
                                      ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                                      : "border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                                  }`}
                                >
                                  <Send className="h-3 w-3" />
                                  <span>Send / Route</span>
                                  <ChevronDown className="h-3 w-3" />
                                </button>
                                {openMenu === "route" && (
                                  <div
                                    data-feynman-route-menu="true"
                                    className="absolute right-0 z-30 mt-1.5 w-80 rounded-2xl border border-slate-700 bg-slate-950 p-3 shadow-2xl space-y-3"
                                  >
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                      Route Across CogWorks
                                    </div>

                                    {/* 1. Mint SM-2 Flashcards */}
                                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                                          <Layers className="h-3.5 w-3.5 text-cyan-300" />
                                          Mint SM-2 Flashcards
                                        </span>
                                        {(activeSession.minted_srs_count || 0) > 0 && (
                                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                            <Check className="h-2.5 w-2.5" />
                                            {activeSession.minted_srs_count} SM-2
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] text-slate-400">
                                        Turn this explanation &amp; follow-up probes into cards inside {sourceFactoryId.toUpperCase()} Proving Grounds.
                                      </p>
                                      <button
                                        type="button"
                                        disabled={bridgeBusy !== "none"}
                                        data-feynman-mint-srs-btn="true"
                                        onClick={handleMintSrs}
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-60"
                                      >
                                        {bridgeBusy === "srs" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
                                        <span>Mint Cards to {sourceFactoryId.toUpperCase()}</span>
                                      </button>
                                    </div>

                                    {/* 2. Send to Lore Codex */}
                                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                                          <BookOpen className="h-3.5 w-3.5 text-emerald-300" />
                                          Save to Lore Codex
                                        </span>
                                        {activeSession.sent_to_codex_chapter && (
                                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                            <Check className="h-2.5 w-2.5" />
                                            Saved
                                          </span>
                                        )}
                                      </div>
                                      <select
                                        aria-label="Target Codex Chapter"
                                        value={codexChapterId}
                                        onChange={(e) => setCodexChapterId(e.target.value)}
                                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200 focus:border-emerald-400 focus:outline-none"
                                      >
                                        {chapterOptions.map((ch) => (
                                          <option key={ch.id} value={ch.id}>
                                            {ch.label}
                                          </option>
                                        ))}
                                      </select>
                                      <button
                                        type="button"
                                        disabled={bridgeBusy !== "none"}
                                        data-feynman-send-codex-btn="true"
                                        onClick={handleSendCodex}
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-60"
                                      >
                                        {bridgeBusy === "codex" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookOpen className="h-3.5 w-3.5" />}
                                        <span>Append Codex Note</span>
                                      </button>
                                    </div>

                                    {/* 3. Send to Inkwell */}
                                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                                          <FileText className="h-3.5 w-3.5 text-violet-300" />
                                          Graduate to Inkwell
                                        </span>
                                        {(activeSession.sent_to_inkwell_id || 0) > 0 && (
                                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                            <Check className="h-2.5 w-2.5" />
                                            In Inkwell
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] text-slate-400">
                                        Send this explanation + open probes as a fresh Inkwell writing draft.
                                      </p>
                                      <button
                                        type="button"
                                        disabled={bridgeBusy !== "none"}
                                        data-feynman-send-inkwell-btn="true"
                                        onClick={handleSendInkwell}
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-violet-500/45 bg-violet-500/15 px-2.5 py-1.5 text-xs font-bold text-violet-200 hover:bg-violet-500/25 disabled:opacity-60"
                                      >
                                        {bridgeBusy === "inkwell" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                                        <span>Send Draft to Inkwell</span>
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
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
                                  `Stay in character as a ${activePersonaObj?.label || "Curious 12-Year-Old"} and help me refine my explanation of "${activeSession?.concept_title || conceptTitle}". Ask me one crisp question about the hardest gap first.`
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
              <div className="space-y-4" data-feynman-log="true">
                {/* Search & Filter Bar (minimal — no KPI strip) */}
                <div
                  data-feynman-log-filters="true"
                  className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-3"
                >
                  <div className="relative min-w-[220px] flex-1 max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={logQuery}
                      onChange={(e) => setLogQuery(e.target.value)}
                      data-feynman-log-search="true"
                      placeholder="Search concept, explanation, or Lore subject..."
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLogPersonaFilter("all")}
                      className={`rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                        logPersonaFilter === "all"
                          ? "border-emerald-500/55 bg-emerald-500/15 text-emerald-100"
                          : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      All Personas
                    </button>
                    {personas.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setLogPersonaFilter(p.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                          logPersonaFilter === p.id
                            ? "border-emerald-500/55 bg-emerald-500/15 text-white"
                            : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.accent }} />
                        <span>{p.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
                    {[
                      { id: "all" as const, label: "All" },
                      { id: "clean" as const, label: "Clean Pass" },
                      { id: "needs_tightening" as const, label: "Needs Tightening" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        data-feynman-status-filter={st.id}
                        onClick={() => setLogStatusFilter(st.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          logStatusFilter === st.id
                            ? "bg-emerald-500/20 text-emerald-200"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredSessions.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-2.5">
                    <div className="text-sm font-bold text-white">No teach-back sessions match those filters</div>
                    <p className="text-xs text-slate-400">Clear your search or switch persona/clarity filters to see all saved passes.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setLogQuery("");
                        setLogPersonaFilter("all");
                        setLogStatusFilter("all");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredSessions.map((s) => {
                      const delta = getPassDeltaSummary(s);
                      const historyList = [...(s.history || [])].sort((a, b) => b.revision - a.revision);
                      const isExpanded = Boolean(expandedHistoryIds[s.id]);
                      const personaMeta = personas.find((p) => p.id === s.audience_persona);

                      return (
                        <div
                          key={s.id}
                          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-[260px] flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-white">{s.concept_title}</span>
                                <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                                  {delta.passCount} {delta.passCount === 1 ? "Pass" : "Passes"}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-300">
                                  {personaMeta && (
                                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: personaMeta.accent }} />
                                  )}
                                  {personaMeta?.label || s.audience_persona}
                                </span>
                                {s.source_factory_id && (
                                  <span className="rounded-full border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                                    {s.source_factory_id}
                                  </span>
                                )}
                                <span
                                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                    delta.isClean
                                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                                      : delta.improved
                                      ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                                      : "border-amber-500/35 bg-amber-500/10 text-amber-200"
                                  }`}
                                >
                                  {delta.improved && delta.firstFlags !== null
                                    ? `${delta.firstFlags} → ${delta.latestFlags} flags${delta.isClean ? " · Clean" : ""}`
                                    : delta.isClean
                                    ? "Clean · 0 flags"
                                    : `${delta.latestFlags} ${delta.latestFlags === 1 ? "flag" : "flags"}`}
                                </span>
                                {(s.minted_srs_count || 0) > 0 && (
                                  <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                                    SM-2 · {s.minted_srs_count}
                                  </span>
                                )}
                                {s.sent_to_codex_chapter && (
                                  <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                                    Codex
                                  </span>
                                )}
                                {(s.sent_to_inkwell_id || 0) > 0 && (
                                  <span className="rounded-full border border-violet-500/35 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-200">
                                    Inkwell
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-300">{s.audit?.clarity_summary}</p>
                              <p className="text-[11px] italic text-slate-400 line-clamp-2">&ldquo;{s.user_explanation}&rdquo;</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {historyList.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => toggleHistoryDrawer(s.id)}
                                  data-feynman-history-toggle={s.id}
                                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                                    isExpanded
                                      ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                                      : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                                  }`}
                                >
                                  <History className="h-3.5 w-3.5" />
                                  <span>Pass History ({historyList.length})</span>
                                  {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                                </button>
                              )}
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

                          {isExpanded && historyList.length > 0 && (
                            <div
                              data-feynman-history-drawer={s.id}
                              className="space-y-2 border-t border-slate-800/90 pt-3"
                            >
                              {historyList.map((h) => {
                                const hPersona = personas.find((p) => p.id === h.persona);
                                return (
                                  <div
                                    key={`${s.id}-rev-${h.revision}`}
                                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3"
                                  >
                                    <div className="min-w-[240px] flex-1 space-y-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-[11px] font-bold text-cyan-300">
                                          Pass #{h.revision}
                                        </span>
                                        <span className="text-[11px] text-slate-300">
                                          {hPersona?.label || h.persona}
                                        </span>
                                        <span
                                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                            h.hand_waving_count === 0
                                              ? "bg-emerald-500/15 text-emerald-300"
                                              : "bg-amber-500/15 text-amber-200"
                                          }`}
                                        >
                                          {h.hand_waving_count} {h.hand_waving_count === 1 ? "flag" : "flags"}
                                        </span>
                                        {h.created_at && (
                                          <span className="text-[10px] text-slate-500">
                                            {new Date(h.created_at).toLocaleString()}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-xs text-slate-300">{h.clarity_summary}</div>
                                      <div className="text-[11px] italic text-slate-400 line-clamp-2">
                                        &ldquo;{h.explanation}&rdquo;
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      data-feynman-restore-pass={`${s.id}-${h.revision}`}
                                      onClick={() => handleRestoreHistoryPass(s, h)}
                                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/25"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                      <span>Restore into Stage</span>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "coach" && (
              <div className="max-w-5xl space-y-4">
                {/* In-Character Persona Sparring Control Bar */}
                <div
                  data-feynman-sparring-bar="true"
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Active Listener Persona
                      </span>
                      <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] text-slate-200">
                        {conceptTitle || "Freeform Concept"}
                        {activeSession ? ` · Pass #${activeSession.revision_count} · ${audit?.hand_waving.length ?? 0} flags` : ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("teach")}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>Back to Draft</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {personas.map((p) => {
                      const selected = audiencePersona === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          data-feynman-coach-persona={p.id}
                          onClick={() => setAudiencePersona(p.id)}
                          title={p.tagline}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? "border-emerald-400/70 bg-emerald-500/15 text-white"
                              : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-700"
                          }`}
                        >
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.accent }} />
                          <span>{p.label}</span>
                        </button>
                      );
                    })}
                    {activePersonaObj && (
                      <span className="ml-1 text-[11px] text-slate-400">{activePersonaObj.voice}</span>
                    )}
                  </div>

                  {/* 1-Click Gap Starter Chips */}
                  <div className="border-t border-slate-800/80 pt-2.5 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      1-Click Gap Probes ({activePersonaObj?.label || "Persona"})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sparringStarters.map((chip) => {
                        const chipTone =
                          chip.kind === "hand_wave"
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
                            : chip.kind === "assumption"
                            ? "border-violet-500/40 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20"
                            : chip.kind === "followup"
                            ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20"
                            : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20";
                        return (
                          <button
                            key={chip.id}
                            type="button"
                            data-feynman-sparring-chip={chip.id}
                            onClick={() => {
                              setCoachTopic(conceptTitle || "Feynman Plain-Language Teaching");
                              setCoachPrompt(chip.prompt);
                            }}
                            className={`rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${chipTone}`}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <SocraticTutorPanel
                  factoryId="feynman"
                  contextKey={`feynman-${activeSession?.slug || "freeform"}-${audiencePersona}`}
                  topic={coachTopic}
                  contextText={sparringContextText}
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
