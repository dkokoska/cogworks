import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookCheck,
  Check,
  ClipboardCopy,
  Compass,
  Edit3,
  Layers,
  Loader2,
  MessageSquare,
  MessageSquareQuote,
  Newspaper,
  Plus,
  Printer,
  Save,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Workflow,
  X,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { ConceptText } from "../../core/components/ConceptPopover";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { DECISION_TOUR_STEPS, GuidedTour } from "../../core/components/GuidedTour";
import { RichTutorText } from "../../core/components/RichTutorText";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { folderTabClass, subTabClass } from "../../core/components/StudioTabs";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import { consumePendingDecisionDraft, handoffToFeynman, handoffToSysthinkRipples } from "../../core/thinkingHandoffs";
import type { DecisionCase, DecisionEvModel, FactoryInfo, ScoopIssue } from "../../core/types";
import { DecisionEvMatrixLab } from "./components/DecisionEvMatrixLab";
import { MultiLensPipelineView } from "./components/MultiLensPipelineView";
import {
  buildDecisionMemoMarkdown,
  buildPrintableDecisionMemoHtml,
  DECISION_TEMPLATES,
  filterDecisionCases,
} from "./helpers";

type DecisionTab = "forge" | "pipeline" | "ev-lab" | "coach";
const VALID_TABS: DecisionTab[] = ["forge", "pipeline", "ev-lab", "coach"];
const TAB_LABELS: Record<DecisionTab, string> = {
  forge: "Steelman & Bias Forge",
  pipeline: "Multi-Lens Pipeline",
  "ev-lab": "EV & Base-Rate Lab",
  coach: "Athena · Decision",
};

const STATUS_BADGE: Record<string, string> = {
  open: "border-slate-700 bg-slate-800/80 text-slate-200",
  decided: "border-cyan-500/40 bg-cyan-500/15 text-cyan-200",
  reviewed: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
};

export function DecisionFactoryApp({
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
  const { launchFactory } = useNavigation();
  const [activeTab, setActiveTab] = useFactoryTab<DecisionTab>({
    factoryId: "decision",
    validTabs: VALID_TABS,
    defaultTab: "forge",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });

  const [cases, setCases] = useState<DecisionCase[]>([]);
  const [scoopIssues, setScoopIssues] = useState<ScoopIssue[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter & Tour
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [tourStep, setTourStep] = useState<number | null>(initialTour ? 0 : null);

  // Creation state
  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [caseType, setCaseType] = useState("decision");
  const [proposed, setProposed] = useState("");
  const [contextText, setContextText] = useState("");
  const [forging, setForging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Inline Edit & Decision Journal state
  const [editingCase, setEditingCase] = useState(false);
  const [editVerdict, setEditVerdict] = useState("");
  const [editConf, setEditConf] = useState(65);
  const [editFor, setEditFor] = useState("");
  const [editAgainst, setEditAgainst] = useState("");
  const [editCrux, setEditCrux] = useState("");

  const [jStatus, setJStatus] = useState("open");
  const [jChosen, setJChosen] = useState("");
  const [jTrigger, setJTrigger] = useState("");
  const [jDate, setJDate] = useState("");
  const [jOutcome, setJOutcome] = useState("");

  // Bridges & Feedback
  const [busyAction, setBusyAction] = useState("");
  const [bannerMsg, setBannerMsg] = useState("");
  const [copiedMd, setCopiedMd] = useState(false);
  const [pendingPipelineId, setPendingPipelineId] = useState<number | null>(null);
  const [scoopTarget, setScoopTarget] = useState<{ issueId: number; storyId: number; masthead: string } | null>(null);

  const loadCases = useCallback(
    async (selectId?: number) => {
      setLoading(true);
      try {
        const list = await cogworksApi.listDecisionCases();
        setCases(list);
        let pendingSlug: string | null = null;
        try {
          pendingSlug = window.sessionStorage.getItem("cogworks_pending_decision_slug_v1");
          if (pendingSlug) window.sessionStorage.removeItem("cogworks_pending_decision_slug_v1");
        } catch {
          // ignore storage errors
        }
        const slugHit = pendingSlug ? list.find((c) => c.slug === pendingSlug) : undefined;
        if (slugHit) {
          setActiveId(slugHit.id);
        } else if (selectId && list.some((c) => c.id === selectId)) {
          setActiveId(selectId);
        } else if (list.length > 0 && !list.some((c) => c.id === activeId)) {
          setActiveId(list[0].id);
        }
      } finally {
        setLoading(false);
      }
    },
    [activeId]
  );

  useEffect(() => {
    const pendingDraft = consumePendingDecisionDraft();
    if (pendingDraft) {
      setNewOpen(true);
      setTitle(pendingDraft.title);
      if (pendingDraft.case_type) setCaseType(pendingDraft.case_type);
      setProposed(pendingDraft.proposed_action);
      setContextText(pendingDraft.context_text);
      setActiveTab("forge");
    }
    loadCases();
    cogworksApi
      .listScoopIssues(true)
      .then((res) => setScoopIssues(res.issues || []))
      .catch(() => {});
  }, []);

  const filteredCases = useMemo(
    () => filterDecisionCases(cases, { query: searchQuery, status: statusFilter }),
    [cases, searchQuery, statusFilter]
  );

  const activeCase =
    filteredCases.find((c) => c.id === activeId) ||
    filteredCases[0] ||
    cases.find((c) => c.id === activeId) ||
    cases[0] ||
    null;

  // Sync edit/journal drafts when switching active case
  useEffect(() => {
    if (!activeCase) return;
    setEditingCase(false);
    setEditVerdict(activeCase.verdict || "");
    setEditConf(activeCase.confidence_pct || 65);
    setEditFor(activeCase.steelman?.for_case || "");
    setEditAgainst(activeCase.steelman?.against_case || "");
    setEditCrux(activeCase.steelman?.crux || "");

    const j = activeCase.journal || {};
    setJStatus(activeCase.decision_status || "open");
    setJChosen(j.chosen_action || "");
    setJTrigger(j.reversal_trigger || "");
    setJDate(j.review_date || "");
    setJOutcome(j.outcome_notes || "");
    setScoopTarget(null);
  }, [activeCase?.id]);

  const contextWords = useMemo(
    () => (contextText.trim() ? contextText.trim().split(/\s+/).length : 0),
    [contextText]
  );

  const processUpload = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    setBannerMsg("");
    try {
      const res = await cogworksApi.extractDecisionFiles(files);
      setContextText((prev) => (prev ? `${prev}\n\n${res.text}` : res.text));
      if (!title && res.detected_title) setTitle(res.detected_title);
      if (files[0]?.name.toLowerCase().endsWith(".pdf") || files[0]?.name.toLowerCase().endsWith(".docx")) {
        setCaseType("article");
      }
      setBannerMsg(`Extracted ${res.word_count} words from ${res.filename}.`);
    } catch (err) {
      setBannerMsg((err as Error).message || "File extraction failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleForge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !contextText.trim()) return;
    setForging(true);
    setBannerMsg("");
    try {
      const created = await cogworksApi.forgeDecisionCase({
        title: title.trim(),
        case_type: caseType,
        proposed_action: proposed.trim(),
        context_text: contextText.trim(),
      });
      setNewOpen(false);
      setTitle("");
      setProposed("");
      setContextText("");
      await loadCases(created.id);
      setStatusFilter("all");
      setActiveTab("forge");
      setBannerMsg(`Forged "${created.title}" cleanly.`);
    } finally {
      setForging(false);
    }
  };

  const handleDelete = async (c: DecisionCase) => {
    if (c.is_builtin) return;
    await cogworksApi.deleteDecisionCase(c.id);
    await loadCases();
  };

  const handleSaveCaseEdits = async () => {
    if (!activeCase) return;
    setBusyAction("edit");
    try {
      const updated = await cogworksApi.updateDecisionCase(activeCase.id, {
        verdict: editVerdict,
        confidence_pct: editConf,
        steelman: { for_case: editFor, against_case: editAgainst, crux: editCrux },
      });
      setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setEditingCase(false);
      setBannerMsg("Saved updated verdict & steelman analysis.");
    } finally {
      setBusyAction("");
    }
  };

  const handleSaveJournal = async () => {
    if (!activeCase) return;
    setBusyAction("journal");
    try {
      const updated = await cogworksApi.updateDecisionCase(activeCase.id, {
        decision_status: jStatus,
        journal: {
          chosen_action: jChosen,
          reversal_trigger: jTrigger,
          review_date: jDate,
          outcome_notes: jOutcome,
        },
      });
      setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setBannerMsg("Saved Decision Journal & calibration check-in.");
    } finally {
      setBusyAction("");
    }
  };

  const handleSaveEvModel = async (evModel: DecisionEvModel) => {
    if (!activeCase) return;
    const updated = await cogworksApi.updateDecisionCase(activeCase.id, { ev_model: evModel });
    setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setBannerMsg("Saved tuned Bayesian EV parameters directly onto this case.");
  };

  const handlePromotePipeline = async () => {
    if (!activeCase) return;
    setBusyAction("pipeline");
    try {
      const created = await cogworksApi.promoteDecisionCaseToPipeline(activeCase.id);
      setPendingPipelineId(created.id);
      setActiveTab("pipeline");
      setBannerMsg(`Promoted "${activeCase.title}" into 4-Lens Thinking Pipeline.`);
    } finally {
      setBusyAction("");
    }
  };

  const handleSendScoop = async () => {
    if (!activeCase) return;
    setBusyAction("scoop");
    try {
      const res = await cogworksApi.sendDecisionCaseToScoop(activeCase.id, scoopIssues[0]?.id);
      setScoopTarget({ issueId: res.issue_id, storyId: res.story_id, masthead: res.masthead });
      setBannerMsg(`Drafted Decision Memo in Scoop ("${res.masthead}").`);
    } finally {
      setBusyAction("");
    }
  };

  const handleCopyMarkdown = async () => {
    if (!activeCase) return;
    const md = buildDecisionMemoMarkdown(activeCase);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedMd(true);
      setBannerMsg("Copied Markdown Decision Memo to clipboard.");
      setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      setBannerMsg("Clipboard blocked — use Print Memo instead.");
    }
  };

  const handlePrintMemo = () => {
    if (!activeCase) return;
    const html = buildPrintableDecisionMemoHtml(activeCase);
    const popup = window.open("", "_blank");
    if (!popup) {
      setBannerMsg("Pop-up blocked — allow pop-ups to open Printable Decision Memo.");
      return;
    }
    popup.opener = null;
    popup.document.open();
    popup.document.write(html);
    popup.document.close();
    popup.focus();
    setTimeout(() => {
      try {
        popup.print();
      } catch {
        // ignore manual print cancel
      }
    }, 250);
  };

  const handleTourSelect = (idx: number) => {
    setTourStep(idx);
    const step = DECISION_TOUR_STEPS[idx];
    if (step?.action?.tab) {
      setNewOpen(false);
      setActiveTab(step.action.tab);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => handleTourSelect(0)}
        onOpenAiSettings={onOpenAiSettings}
      />

      <div className="mx-auto max-w-[1680px] px-4 py-5 sm:px-6">
        {/* Navigation Tabs */}
        <nav className="mb-4 flex flex-wrap items-end gap-1 border-b border-slate-800/90">
          {(
            [
              ["forge", "Steelman & Bias Forge", <ShieldCheck className="h-4 w-4" />],
              ["pipeline", "Multi-Lens Pipeline", <Layers className="h-4 w-4" />],
              ["ev-lab", "EV & Base-Rate Lab", <Scale className="h-4 w-4" />],
              ["coach", "Athena · Decision", <MessageSquare className="h-4 w-4" />],
            ] as [DecisionTab, string, React.ReactNode][]
          ).map(([id, lbl, icon]) => (
            <button
              key={id}
              onClick={() => {
                setNewOpen(false);
                setActiveTab(id);
              }}
              className={folderTabClass(activeTab === id, "rose")}
            >
              {icon}
              <span>{lbl}</span>
            </button>
          ))}
        </nav>

        {tourStep !== null && (
          <GuidedTour
            stepIndex={tourStep}
            steps={DECISION_TOUR_STEPS}
            onSelectStep={handleTourSelect}
            onClose={() => setTourStep(null)}
          />
        )}

        {bannerMsg && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-950/20 px-3.5 py-2 text-xs text-rose-100">
            <span>{bannerMsg}</span>
            <button type="button" onClick={() => setBannerMsg("")} className="text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Focused Creation View vs Case Workspace (for non-pipeline tabs) */}
        {activeTab !== "pipeline" && newOpen ? (
          <form
            onSubmit={handleForge}
            className="mx-auto my-4 max-w-4xl rounded-2xl border border-rose-500/40 bg-slate-900/90 p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Forge New Case</span>
                </div>
                <h2 className="mt-1 text-base font-bold text-white">Drop a Decision, Debate, or Article to Stress-Test</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Synthesizes Steelman For/Against/Crux, Cognitive Bias Radar, Pre-Mortem Matrix &amp; Base Rates
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:text-white"
              >
                <span>Browse Existing Cases ({cases.length})</span>
              </button>
            </div>

            {/* Starter Templates */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">Starter Templates:</span>
              {DECISION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setTitle(tpl.title);
                    setCaseType(tpl.case_type);
                    setProposed(tpl.proposed_action);
                    setContextText(tpl.context_text);
                  }}
                  className="min-h-[30px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:border-rose-400/50 hover:bg-rose-500/10"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>

            {/* File Upload Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                void processUpload(Array.from(e.dataTransfer.files || []));
              }}
              onClick={() => fileRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileRef.current?.click();
                }
              }}
              className={`cursor-pointer rounded-xl border border-dashed px-3.5 py-2.5 text-center transition ${
                dragOver
                  ? "border-rose-400 bg-rose-500/10 text-rose-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-rose-500/50"
              }`}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,.docx,.pdf"
                onChange={(e) => {
                  if (e.target.files?.length) void processUpload(Array.from(e.target.files));
                }}
                className="hidden"
              />
              <div className="flex items-center justify-center gap-2 text-xs font-semibold">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin text-rose-300" /> : <Upload className="h-4 w-4 text-rose-300" />}
                <span>{uploading ? "Extracting document..." : "Optional: drop .pdf, .docx, .md, or .txt to audit — or click to browse"}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Decision or Argument Title"
                className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none"
              />
              <select
                value={caseType}
                onChange={(e) => setCaseType(e.target.value)}
                className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
              >
                <option value="decision">Life / Family / Engineering Decision</option>
                <option value="argument">Debate / Policy Argument</option>
                <option value="article">Article / Claim Audit</option>
              </select>
              <input
                type="text"
                value={proposed}
                onChange={(e) => setProposed(e.target.value)}
                placeholder="Proposed action or core thesis (optional)"
                className="min-h-[38px] rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <textarea
                rows={6}
                required
                value={contextText}
                onChange={(e) => setContextText(e.target.value)}
                placeholder="Describe the constraints, stakes, arguments, or pasted excerpt..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white leading-relaxed focus:border-rose-400 focus:outline-none"
              />
              <div className="text-[11px] text-slate-400">{contextWords} words</div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="min-h-[38px] rounded-xl border border-slate-700 px-3.5 py-1.5 text-xs text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={forging}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-400 disabled:opacity-60"
              >
                {forging && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Stress-Test Case
              </button>
            </div>
          </form>
        ) : (
          <>
            {activeTab !== "pipeline" && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-800/90 bg-slate-900/70 px-3.5 py-2.5">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-300">
                    <Scale className="h-4 w-4" />
                    <span>Case</span>
                  </span>
                  <select
                    aria-label="Select Decision Case"
                    value={activeCase?.id || ""}
                    onChange={(e) => setActiveId(Number(e.target.value))}
                    className="min-h-[38px] min-w-[220px] flex-1 max-w-md rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white focus:border-rose-400 focus:outline-none"
                  >
                    {filteredCases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} · {(c.decision_status || "open").toUpperCase()} ({c.case_type})
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/70 p-0.5">
                    {(["all", "open", "decided", "reviewed"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={subTabClass(statusFilter === st, "rose")}
                      >
                        {st === "all" ? `All (${cases.length})` : st.charAt(0).toUpperCase() + st.slice(1)}
                      </button>
                    ))}
                  </div>

                  <div className="relative hidden md:block w-48">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter cases..."
                      className="min-h-[34px] w-full rounded-xl border border-slate-700 bg-slate-950 pl-8 pr-2.5 py-1 text-xs text-white placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
                    />
                  </div>

                  {activeCase && !activeCase.is_builtin && (
                    <button
                      type="button"
                      onClick={() => handleDelete(activeCase)}
                      title="Delete custom case"
                      aria-label="Delete custom case"
                      className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setNewOpen(true)}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Forge New</span>
                </button>
              </div>
            )}

            {activeTab === "pipeline" ? (
              <MultiLensPipelineView
                launchFactory={launchFactory}
                onJumpEvLab={() => setActiveTab("ev-lab")}
                pendingPipelineId={pendingPipelineId}
                onConsumedPendingPipeline={() => setPendingPipelineId(null)}
              />
            ) : loading || !activeCase ? (
              <div className="py-20 text-center text-sm text-slate-400">Loading Decision &amp; Argument Forge...</div>
            ) : (
              <>
                {activeTab === "forge" && (
                  <div className="space-y-5">
                    {/* Summary, Verdict & Cross-Studio Export Bar */}
                    <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-slate-900 via-slate-900/90 to-rose-950/20 p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-rose-200">
                              {activeCase.case_type} · {activeCase.model_used}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                STATUS_BADGE[activeCase.decision_status || "open"] || STATUS_BADGE.open
                              }`}
                            >
                              {activeCase.decision_status || "open"}
                            </span>
                            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                              Confidence: {activeCase.confidence_pct}%
                            </span>
                          </div>
                          <h2 className="mt-2 text-xl font-bold text-white">{activeCase.title}</h2>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                            <ConceptText text={activeCase.context_text} factoryId="systhink" />
                          </p>
                        </div>

                        {/* Right Action Toolbar */}
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingCase((v) => !v)}
                            data-decision-edit-btn="true"
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-rose-400/50 hover:text-white"
                          >
                            <Edit3 className="h-3.5 w-3.5 text-rose-300" />
                            <span>{editingCase ? "Close Editor" : "Edit Case"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleCopyMarkdown}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
                          >
                            {copiedMd ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <ClipboardCopy className="h-3.5 w-3.5 text-cyan-300" />}
                            <span>{copiedMd ? "Copied MD" : "Copy Memo"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handlePrintMemo}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
                          >
                            <Printer className="h-3.5 w-3.5 text-cyan-300" />
                            <span>Print</span>
                          </button>

                          <button
                            type="button"
                            disabled={Boolean(busyAction)}
                            onClick={handlePromotePipeline}
                            data-decision-promote-pipeline="true"
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-indigo-500/45 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-60"
                          >
                            {busyAction === "pipeline" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
                            <span>Promote to 4-Lens Pipeline</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handoffToFeynman(activeCase.title, "logic", launchFactory)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                          >
                            <MessageSquareQuote className="h-3.5 w-3.5" />
                            <span>Teach Crux in Feynman</span>
                          </button>

                          <button
                            type="button"
                            disabled={Boolean(busyAction)}
                            onClick={handleSendScoop}
                            data-decision-send-scoop="true"
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-60"
                          >
                            {busyAction === "scoop" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Newspaper className="h-3.5 w-3.5" />}
                            <span>Draft in Scoop</span>
                          </button>

                          {scoopTarget && (
                            <button
                              type="button"
                              onClick={() => {
                                try {
                                  window.sessionStorage.setItem(
                                    "cogworks_scoop_focus",
                                    JSON.stringify({ issueId: scoopTarget.issueId, storyId: scoopTarget.storyId })
                                  );
                                } catch {
                                  // ignore storage error
                                }
                                launchFactory("scoop", false, "newsroom");
                              }}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-amber-500/35 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:text-white"
                            >
                              <span>Open Scoop</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            data-decision-map-ripples="true"
                            onClick={() =>
                              handoffToSysthinkRipples(
                                {
                                  action: activeCase.proposed_action || activeCase.title,
                                  domain: activeCase.case_type || "general",
                                  source_label: activeCase.title,
                                },
                                launchFactory
                              )
                            }
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-teal-500/45 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
                          >
                            <Workflow className="h-3.5 w-3.5" />
                            <span>Map Ripples</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {editingCase ? (
                        <div className="rounded-xl border border-rose-500/35 bg-slate-950/90 p-4 space-y-3 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-rose-200">Inline Verdict &amp; Steelman Editor</span>
                            <label className="flex items-center gap-2 text-slate-300">
                              <span>Confidence %:</span>
                              <input
                                type="number"
                                min={1}
                                max={99}
                                value={editConf}
                                onChange={(e) => setEditConf(Number(e.target.value))}
                                className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-white"
                              />
                            </label>
                          </div>
                          <div>
                            <div className="mb-1 text-[11px] font-semibold text-emerald-300">Synthesized Verdict</div>
                            <textarea
                              rows={2}
                              value={editVerdict}
                              onChange={(e) => setEditVerdict(e.target.value)}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-white"
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                            <div>
                              <div className="mb-1 text-[11px] font-semibold text-emerald-300">Steelman · Best Case For</div>
                              <textarea
                                rows={3}
                                value={editFor}
                                onChange={(e) => setEditFor(e.target.value)}
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-white"
                              />
                            </div>
                            <div>
                              <div className="mb-1 text-[11px] font-semibold text-rose-300">Steelman · Best Case Against</div>
                              <textarea
                                rows={3}
                                value={editAgainst}
                                onChange={(e) => setEditAgainst(e.target.value)}
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-white"
                              />
                            </div>
                            <div>
                              <div className="mb-1 text-[11px] font-semibold text-amber-300">The Decisive Crux</div>
                              <textarea
                                rows={3}
                                value={editCrux}
                                onChange={(e) => setEditCrux(e.target.value)}
                                className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-white"
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCase(false)}
                              className="min-h-[34px] rounded-lg border border-slate-700 px-3 text-slate-300"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(busyAction)}
                              onClick={handleSaveCaseEdits}
                              data-decision-save-edits="true"
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-60"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Save Case Changes</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        activeCase.verdict && (
                          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-2.5 text-xs text-emerald-100">
                            <strong className="text-emerald-300">Synthesized Verdict:</strong>{" "}
                            <ConceptText text={activeCase.verdict} factoryId="systhink" />
                          </div>
                        )
                      )}
                    </div>

                    {/* Steelman For / Against / Crux */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/75 p-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">Steelman · Best Case For</div>
                        <div className="mt-2 text-xs leading-relaxed text-slate-200">
                          <RichTutorText content={activeCase.steelman?.for_case || ""} conceptFactoryId="rhetoric" />
                        </div>
                      </div>
                      <div className="rounded-2xl border border-rose-500/30 bg-slate-900/75 p-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-rose-300">Steelman · Best Case Against</div>
                        <div className="mt-2 text-xs leading-relaxed text-slate-200">
                          <RichTutorText content={activeCase.steelman?.against_case || ""} conceptFactoryId="rhetoric" />
                        </div>
                      </div>
                      <div className="rounded-2xl border border-amber-500/35 bg-slate-900/75 p-4">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                          <Sparkles className="h-3.5 w-3.5" />
                          The Decisive Crux
                        </div>
                        <div className="mt-2 text-xs leading-relaxed text-amber-100">
                          <RichTutorText content={activeCase.steelman?.crux || ""} conceptFactoryId="logic" />
                        </div>
                      </div>
                    </div>

                    {/* Decision Journal & Outcome Calibration */}
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                          <BookCheck className="h-4 w-4" />
                          <span>Decision Journal &amp; Outcome Calibration</span>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(busyAction)}
                          onClick={handleSaveJournal}
                          data-decision-save-journal="true"
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-60"
                        >
                          {busyAction === "journal" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                          <span>Save Journal</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-4 text-xs">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-400">Status</span>
                          <select
                            value={jStatus}
                            onChange={(e) => setJStatus(e.target.value)}
                            className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
                          >
                            <option value="open">Open · Evaluating</option>
                            <option value="decided">Decided · Active Choice</option>
                            <option value="reviewed">Reviewed · Outcome Logged</option>
                          </select>
                        </label>
                        <label className="block space-y-1 md:col-span-2">
                          <span className="text-[11px] font-semibold text-slate-400">What I Actually Chose</span>
                          <input
                            type="text"
                            value={jChosen}
                            onChange={(e) => setJChosen(e.target.value)}
                            placeholder="Record the final decision and date..."
                            className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-400">Check-In Date</span>
                          <input
                            type="date"
                            value={jDate}
                            onChange={(e) => setJDate(e.target.value)}
                            className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-400">Pre-Committed Reversal / Stop Trigger</span>
                          <input
                            type="text"
                            value={jTrigger}
                            onChange={(e) => setJTrigger(e.target.value)}
                            placeholder="What measurable signal would make you reverse course?"
                            className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[11px] font-semibold text-slate-400">Outcome Retrospective (Brier / Calibration Note)</span>
                          <input
                            type="text"
                            value={jOutcome}
                            onChange={(e) => setJOutcome(e.target.value)}
                            placeholder="Later: what actually happened vs. what we expected?"
                            className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Bias Radar & Pre-Mortem Matrix */}
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 xl:col-span-6 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                          <Compass className="h-4 w-4" />
                          Cognitive Bias &amp; Fallacy Radar ({activeCase.biases.length})
                        </div>
                        <div className="space-y-2.5">
                          {activeCase.biases.map((b) => (
                            <div key={b.name} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white">{b.name}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    b.severity === "high"
                                      ? "bg-rose-500/20 text-rose-300"
                                      : b.severity === "medium"
                                      ? "bg-amber-500/20 text-amber-300"
                                      : "bg-slate-800 text-slate-300"
                                  }`}
                                >
                                  {b.severity}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                                <ConceptText text={b.evidence} factoryId={b.lore_factory_id || "cogpsych"} />
                              </p>
                              {b.lore_factory_id && (
                                <button
                                  type="button"
                                  onClick={() => launchFactory(b.lore_factory_id, false, b.lore_tab)}
                                  className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:border-indigo-400/60 hover:bg-indigo-500/20"
                                >
                                  Inspect in {b.lore_title || b.lore_factory_id}
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 xl:col-span-6 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                          <AlertTriangle className="h-4 w-4" />
                          Pre-Mortem Failure Matrix
                        </div>
                        <div className="space-y-2.5">
                          {activeCase.premortem.map((p) => (
                            <div key={p.failure_mode} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-white">
                                  <ConceptText text={p.failure_mode} factoryId="systhink" />
                                </span>
                                <span className="shrink-0 font-mono text-[11px] text-amber-300">
                                  {p.probability_pct}% · {p.impact}
                                </span>
                              </div>
                              <div className="mt-1 text-xs leading-relaxed text-slate-300">
                                <strong className="text-emerald-300">Mitigation:</strong>{" "}
                                <ConceptText text={p.mitigation} factoryId="systhink" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "ev-lab" && (
                  <DecisionEvMatrixLab
                    initialPrior={activeCase.base_rate?.prior_pct ?? 58}
                    initialLr={activeCase.base_rate?.evidence_lr ?? 1.75}
                    activeCase={activeCase}
                    onSaveEvModel={handleSaveEvModel}
                  />
                )}

                {activeTab === "coach" && (
                  <div className="max-w-4xl">
                    <SocraticTutorPanel
                      factoryId="decision"
                      contextKey={`decision-${activeCase.slug}`}
                      topic={activeCase.title}
                      contextText={`${activeCase.context_text}\nCrux: ${activeCase.steelman?.crux || ""}`}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
