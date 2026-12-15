import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Layers,
  Loader2,
  MessageSquare,
  Plus,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  Workflow,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { ConceptText } from "../../core/components/ConceptPopover";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { RichTutorText } from "../../core/components/RichTutorText";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import { consumePendingDecisionDraft, handoffToSysthinkRipples } from "../../core/thinkingHandoffs";
import type { DecisionCase, FactoryInfo } from "../../core/types";
import { DecisionEvMatrixLab } from "./components/DecisionEvMatrixLab";
import { MultiLensPipelineView } from "./components/MultiLensPipelineView";

type DecisionTab = "forge" | "pipeline" | "ev-lab" | "coach";
const VALID_TABS: DecisionTab[] = ["forge", "pipeline", "ev-lab", "coach"];
const TAB_LABELS: Record<DecisionTab, string> = {
  forge: "Steelman & Bias Forge",
  pipeline: "Multi-Lens Pipeline",
  "ev-lab": "EV & Base-Rate Lab",
  coach: "Decision Coach",
};

export function DecisionFactoryApp({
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
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [newOpen, setNewOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [caseType, setCaseType] = useState("decision");
  const [proposed, setProposed] = useState("");
  const [contextText, setContextText] = useState("");
  const [forging, setForging] = useState(false);

  const loadCases = useCallback(async (selectId?: number) => {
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
  }, [activeId]);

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
  }, []);

  const activeCase = cases.find((c) => c.id === activeId) || cases[0] || null;

  const handleForge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !contextText.trim()) return;
    setForging(true);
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
      setActiveTab("forge");
    } finally {
      setForging(false);
    }
  };

  const handleDelete = async (c: DecisionCase) => {
    if (c.is_builtin) return;
    await cogworksApi.deleteDecisionCase(c.id);
    await loadCases();
  };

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
        {/* Case selector + Forge New (hidden on Multi-Lens Pipeline tab) */}
        {activeTab !== "pipeline" && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-800/90 bg-slate-900/70 px-3.5 py-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-300">
                  <Scale className="h-4 w-4" />
                  <span>Case</span>
                </span>
                <select
                  aria-label="Select Decision Case"
                  value={activeCase?.id || ""}
                  onChange={(e) => setActiveId(Number(e.target.value))}
                  className="min-h-[38px] min-w-0 flex-1 max-w-xl rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white focus:border-rose-400 focus:outline-none"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.case_type})
                    </option>
                  ))}
                </select>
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
                onClick={() => setNewOpen((v) => !v)}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Forge New</span>
                <span className="hidden sm:inline">Decision / Argument</span>
              </button>
            </div>

        {newOpen && (
          <form onSubmit={handleForge} className="mb-5 rounded-2xl border border-rose-500/35 bg-slate-900/90 p-4 space-y-3">
            <div className="text-sm font-bold text-white">Drop a Decision, Claim, or Article to Stress-Test</div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Decision or Argument Title"
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none"
              />
              <select
                value={caseType}
                onChange={(e) => setCaseType(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200"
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
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-rose-400 focus:outline-none"
              />
            </div>
            <textarea
              rows={4}
              required
              value={contextText}
              onChange={(e) => setContextText(e.target.value)}
              placeholder="Describe the constraints, stakes, arguments, or pasted excerpt..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:border-rose-400 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNewOpen(false)} className="min-h-[38px] rounded-xl border border-slate-700 px-3.5 py-1.5 text-xs text-slate-300">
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
        )}
          </>
        )}

        {/* Navigation Tabs */}
        <nav className="mb-5 flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
          {(
            [
              ["forge", "Steelman & Bias Forge", <ShieldCheck className="h-4 w-4" />],
              ["pipeline", "Multi-Lens Pipeline", <Layers className="h-4 w-4" />],
              ["ev-lab", "EV & Base-Rate Lab", <Scale className="h-4 w-4" />],
              ["coach", "Decision Coach", <MessageSquare className="h-4 w-4" />],
            ] as [DecisionTab, string, React.ReactNode][]
          ).map(([id, lbl, icon]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? "border-rose-500/50 bg-rose-500/15 text-rose-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              {icon}
              <span>{lbl}</span>
            </button>
          ))}
        </nav>

        {loading || !activeCase ? (
          <div className="py-20 text-center text-sm text-slate-400">Loading Decision &amp; Argument Forge...</div>
        ) : (
          <>
            {activeTab === "forge" && (
              <div className="space-y-5">
                {/* Summary & Verdict */}
                <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-slate-900 via-slate-900/90 to-rose-950/20 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="max-w-3xl">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-rose-200">
                          {activeCase.case_type} · {activeCase.model_used}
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
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-teal-500/45 bg-teal-500/15 px-3.5 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-500/25 shrink-0"
                    >
                      <Workflow className="h-3.5 w-3.5" />
                      <span>Map 2nd/3rd-Order Ripples</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {activeCase.verdict && (
                    <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-2.5 text-xs text-emerald-100">
                      <strong className="text-emerald-300">Synthesized Verdict:</strong>{" "}
                      <ConceptText text={activeCase.verdict} factoryId="systhink" />
                    </div>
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

            {activeTab === "pipeline" && (
              <MultiLensPipelineView
                launchFactory={launchFactory}
                onJumpEvLab={() => setActiveTab("ev-lab")}
              />
            )}

            {activeTab === "ev-lab" && (
              <DecisionEvMatrixLab
                initialPrior={activeCase.base_rate?.prior_pct ?? 58}
                initialLr={activeCase.base_rate?.evidence_lr ?? 1.75}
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
      </div>
    </div>
  );
}
