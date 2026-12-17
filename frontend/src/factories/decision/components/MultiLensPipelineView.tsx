import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clipboard,
  FileText,
  Layers,
  Loader2,
  Newspaper,
  Plus,
  Save,
  Share2,
  Sparkles,
  Trash2,
  Workflow,
} from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../../../core/api";
import { ConceptText } from "../../../core/components/ConceptPopover";
import {
  handoffToFeynman,
  handoffToSysthinkRipples,
  type LaunchFactoryFn,
} from "../../../core/thinkingHandoffs";
import type { ThinkingPipelineDossier } from "../../../core/types";

const STEP_META = [
  { step: 1, key: "lens1", title: "1 · Systems & Ripples", subtitle: "Stocks, delays, archetypes & cascades" },
  { step: 2, key: "lens2", title: "2 · Bias & Logic Audit", subtitle: "Fallacies, causal checks & falsifier" },
  { step: 3, key: "lens3", title: "3 · Steelman & Pre-Mortem", subtitle: "Both sides, crux, failure mode & verdict" },
  { step: 4, key: "lens4", title: "4 · Feynman Brief", subtitle: "Plain-English 1-pager, analogy & checklist" },
] as const;

export function MultiLensPipelineView({
  launchFactory,
  onJumpEvLab,
  pendingPipelineId,
  onConsumedPendingPipeline,
}: {
  launchFactory: LaunchFactoryFn;
  onJumpEvLab: () => void;
  pendingPipelineId?: number | null;
  onConsumedPendingPipeline?: () => void;
}) {
  const [pipelines, setPipelines] = useState<ThinkingPipelineDossier[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<number>(1);
  const [draft, setDraft] = useState<ThinkingPipelineDossier | null>(null);

  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDomain, setNewDomain] = useState("systems");
  const [newAction, setNewAction] = useState("");
  const [newProblem, setNewProblem] = useState("");

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; jumpTo?: string; tab?: string } | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const publishRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!publishOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (publishRef.current && !publishRef.current.contains(e.target as Node)) {
        setPublishOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPublishOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onEsc);
    };
  }, [publishOpen]);

  const loadPipelines = useCallback(async (selectId?: number) => {
    setLoading(true);
    try {
      const list = await cogworksApi.listThinkingPipelines();
      setPipelines(list);
      const picked =
        (selectId ? list.find((p) => p.id === selectId) : undefined) ||
        list.find((p) => p.id === activeId) ||
        list[0] ||
        null;
      if (picked) {
        setActiveId(picked.id);
        setDraft(picked);
        setStep(picked.current_step || 1);
      } else {
        setDraft(null);
      }
    } finally {
      setLoading(false);
    }
  }, [activeId]);

  useEffect(() => {
    loadPipelines(pendingPipelineId ?? undefined).then(() => {
      if (pendingPipelineId) onConsumedPendingPipeline?.();
    });
  }, [pendingPipelineId]);

  const selectDossier = (p: ThinkingPipelineDossier) => {
    setActiveId(p.id);
    setDraft(p);
    setStep(p.current_step || 1);
    setToast(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newProblem.trim()) return;
    setBusyAction("create");
    try {
      const created = await cogworksApi.createThinkingPipeline({
        title: newTitle.trim(),
        problem_statement: newProblem.trim(),
        proposed_action: newAction.trim(),
        domain: newDomain,
      });
      setNewOpen(false);
      setNewTitle("");
      setNewAction("");
      setNewProblem("");
      setPipelines((prev) => [created, ...prev]);
      selectDossier(created);
      setStep(1);
    } finally {
      setBusyAction(null);
    }
  };

  const handleSave = async (nextStep?: number, nextStatus?: string) => {
    if (!draft) return;
    setBusyAction("save");
    try {
      const updated = await cogworksApi.updateThinkingPipeline(draft.id, {
        current_step: nextStep ?? step,
        status: nextStatus ?? draft.status,
        lens1_systems: draft.lens1_systems,
        lens2_biases: draft.lens2_biases,
        lens3_steelman: draft.lens3_steelman,
        lens4_feynman: draft.lens4_feynman,
      });
      setPipelines((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setDraft(updated);
      setToast({ msg: "Pipeline lenses saved to SQLite." });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRefine = async (lensKey: string) => {
    if (!draft) return;
    setBusyAction("refine");
    try {
      const updated = await cogworksApi.synthesizeThinkingPipeline(draft.id, lensKey);
      setPipelines((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setDraft(updated);
      setToast({ msg: `Refined via ${updated.model_used}.` });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSendScoop = async () => {
    if (!draft) return;
    setBusyAction("scoop");
    try {
      const res = await cogworksApi.sendPipelineToScoop(draft.id);
      setToast({
        msg: `Published '${res.headline}' into ${res.masthead}.`,
        jumpTo: "scoop",
        tab: "newsroom",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSendInkwell = async () => {
    if (!draft) return;
    setBusyAction("inkwell");
    try {
      const res = await cogworksApi.sendPipelineToInkwell(draft.id);
      setToast({
        msg: `Sent '${res.title}' to Inkwell (${res.rubric_name}).`,
        jumpTo: "inkwell",
        tab: "history",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopyBrief = async () => {
    if (!draft) return;
    const text = [
      `# ${draft.title}`,
      draft.problem_statement,
      `## 1. Systems Loops\n- Stocks: ${draft.lens1_systems.stocks || ""}\n- Leverage: ${draft.lens1_systems.leverage_point || ""}`,
      `## 2. Bias & Causal Audit\n- Causal check: ${draft.lens2_biases.causal_check || ""}\n- Falsifier: ${draft.lens2_biases.falsifier || ""}`,
      `## 3. Steelman & Pre-Mortem\n- For: ${draft.lens3_steelman.for_case || ""}\n- Against: ${draft.lens3_steelman.against_case || ""}\n- Verdict: ${draft.lens3_steelman.verdict || ""}`,
      `## 4. Feynman 1-Page Brief\n${draft.lens4_feynman.plain_summary || ""}`,
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setToast({ msg: "Copied 4-lens executive brief to clipboard." });
    } catch {
      setToast({ msg: "Clipboard copy unavailable in this pane." });
    }
  };

  const handleDelete = async (id: number) => {
    await cogworksApi.deleteThinkingPipeline(id);
    const remaining = pipelines.filter((p) => p.id !== id);
    setPipelines(remaining);
    if (remaining[0]) {
      selectDossier(remaining[0]);
    } else {
      setDraft(null);
      setActiveId(null);
    }
  };

  if (IS_STANDALONE) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-8 text-center text-sm text-slate-300">
        Multi-Lens Thinking Pipelines persist to the local CogWorks SQLite server — open the local FastAPI studio to create and publish case studies.
      </div>
    );
  }

  return (
    <div data-thinking-pipeline-view="true" className="space-y-4">
      {/* Compact Tablet/Mobile Case Bar (eliminates duplicate hero on < lg) */}
      <div className="lg:hidden flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5">
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-300">
          <Layers className="h-4 w-4" />
          <span>Pipeline</span>
        </span>
        <select
          aria-label="Select Multi-Lens Case"
          value={draft?.id || ""}
          onChange={(e) => {
            const hit = pipelines.find((p) => p.id === Number(e.target.value));
            if (hit) selectDossier(hit);
          }}
          className="min-h-[38px] min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white"
        >
          {pipelines.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({p.status === "completed" ? "Complete" : `Step ${p.current_step}/4`})
            </option>
          ))}
        </select>
        {draft && !draft.is_builtin && (
          <button
            type="button"
            onClick={() => handleDelete(draft.id)}
            title="Delete pipeline"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          data-pipeline-new-mobile="true"
          onClick={() => setNewOpen((v) => !v)}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New</span>
        </button>
      </div>

      {newOpen && (
        <form onSubmit={handleCreate} className="rounded-2xl border border-rose-500/40 bg-slate-900/95 p-4 space-y-2.5 text-xs">
          <div className="font-bold text-white">New 4-Lens Thinking Case Study</div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            <input
              type="text"
              required
              data-pipeline-title-input="true"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Case Study Title"
              className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            />
            <select
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-200"
            >
              <option value="systems">Systems &amp; Architecture</option>
              <option value="strategy">Strategy &amp; Product</option>
              <option value="policy">Policy &amp; Institutions</option>
              <option value="career">Personal &amp; Career</option>
              <option value="general">General Analysis</option>
            </select>
            <input
              type="text"
              value={newAction}
              onChange={(e) => setNewAction(e.target.value)}
              placeholder="Proposed action or working thesis (optional)"
              className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            />
          </div>
          <textarea
            rows={3}
            required
            data-pipeline-problem-input="true"
            value={newProblem}
            onChange={(e) => setNewProblem(e.target.value)}
            placeholder="Describe the core tension, constraints, and stakes..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNewOpen(false)}
              className="min-h-[38px] rounded-xl border border-slate-700 px-3.5 py-1.5 text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyAction === "create"}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-rose-500 px-4 py-1.5 font-bold text-white hover:bg-rose-400"
            >
              {busyAction === "create" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Start Pipeline</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Desktop Left Rail: Saved Pipelines */}
        <aside className="hidden lg:block space-y-3 lg:col-span-4 xl:col-span-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                <Layers className="h-4 w-4" />
                <span>Multi-Lens Cases ({pipelines.length})</span>
              </div>
              <button
                type="button"
                data-pipeline-new-btn="true"
                onClick={() => setNewOpen((v) => !v)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New</span>
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Carry one real dilemma cleanly through Systems, Logic/Bias, Steelman, and Feynman — then publish to Scoop or Inkwell.
            </p>
          </div>

          <div className="space-y-2">
            {loading && pipelines.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
                Loading saved pipelines...
              </div>
            ) : (
              pipelines.map((p) => {
                const selected = draft?.id === p.id;
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border p-3.5 transition ${
                      selected
                        ? "border-rose-500/60 bg-slate-900 shadow-md"
                        : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => selectDossier(p)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                          <span className="text-rose-300">{p.domain}</span>
                          <span className="text-slate-600">·</span>
                          <span className={p.status === "completed" ? "text-emerald-300" : "text-amber-300"}>
                            {p.status === "completed" ? "Complete" : `Step ${p.current_step}/4`}
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-bold text-white">{p.title}</div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">{p.problem_statement}</p>
                      </button>
                      {!p.is_builtin && (
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          title="Delete pipeline"
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

      {/* Right Workspace: 4-Lens Interactive Pipeline */}
      <div className="space-y-4 lg:col-span-8 xl:col-span-9">
        {!draft ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center text-sm text-slate-400">
            Create a Multi-Lens Case Study to trace it across all 4 CogWorks thinking tools.
          </div>
        ) : (
          <>
            {/* Header & Publish Bridges */}
            <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/20 p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-[240px] flex-1 max-w-3xl space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                    <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-rose-200">
                      {draft.domain} · {draft.model_used}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleSave(step, draft.status === "completed" ? "in_progress" : "completed")
                      }
                      className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 py-0.5 ${
                        draft.status === "completed"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                          : "border-amber-500/40 bg-amber-500/15 text-amber-200"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>{draft.status === "completed" ? "Completed" : "In Progress"}</span>
                    </button>
                  </div>
                  <h2 className="text-xl font-bold text-white">{draft.title}</h2>
                  <p className="text-xs leading-relaxed text-slate-300">
                    <ConceptText text={draft.problem_statement} factoryId="systhink" />
                  </p>
                </div>

                <div ref={publishRef} className="relative shrink-0">
                  <button
                    type="button"
                    data-pipeline-publish-menu="true"
                    disabled={busyAction !== null}
                    onClick={() => setPublishOpen((v) => !v)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      publishOpen
                        ? "border-rose-400 bg-rose-500/25 text-white"
                        : "border-rose-500/45 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25"
                    } disabled:opacity-50`}
                  >
                    <Share2 className="h-3.5 w-3.5 text-rose-300" />
                    <span>Publish</span>
                    <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                  </button>

                  {publishOpen && (
                    <div className="absolute left-0 sm:left-auto sm:right-0 z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700 bg-[#0c1220] p-1.5 text-xs shadow-2xl space-y-1">
                      <button
                        type="button"
                        data-pipeline-send-scoop="true"
                        disabled={busyAction !== null}
                        onClick={() => {
                          setPublishOpen(false);
                          void handleSendScoop();
                        }}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-semibold text-rose-200 hover:bg-slate-800 disabled:opacity-50"
                      >
                        {busyAction === "scoop" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Newspaper className="h-3.5 w-3.5 text-rose-400" />
                        )}
                        <span>Send Brief to Scoop</span>
                      </button>
                      <button
                        type="button"
                        data-pipeline-send-inkwell="true"
                        disabled={busyAction !== null}
                        onClick={() => {
                          setPublishOpen(false);
                          void handleSendInkwell();
                        }}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-semibold text-purple-200 hover:bg-slate-800 disabled:opacity-50"
                      >
                        {busyAction === "inkwell" ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <FileText className="h-3.5 w-3.5 text-purple-400" />
                        )}
                        <span>Send Draft to Inkwell</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPublishOpen(false);
                          void handleCopyBrief();
                        }}
                        className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        <Clipboard className="h-3.5 w-3.5 text-sky-400" />
                        <span>Copy Markdown Brief</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {toast && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                  <span className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" />
                    {toast.msg}
                  </span>
                  {toast.jumpTo && (
                    <button
                      type="button"
                      onClick={() => launchFactory(toast.jumpTo!, false, toast.tab)}
                      className="inline-flex items-center gap-1 font-bold text-white underline hover:text-emerald-100"
                    >
                      <span>Open {toast.jumpTo === "scoop" ? "Scoop" : "Inkwell"}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 4-Step Pipeline Stepper */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {STEP_META.map((s) => {
                const active = step === s.step;
                return (
                  <button
                    key={s.step}
                    type="button"
                    data-pipeline-step={s.step}
                    onClick={() => setStep(s.step)}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-rose-400/70 bg-rose-500/15 shadow-sm"
                        : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                    }`}
                  >
                    <div className={`text-xs font-bold ${active ? "text-white" : "text-slate-200"}`}>{s.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{s.subtitle}</div>
                  </button>
                );
              })}
            </div>

            {/* Step 1: Systems Loops & Ripples */}
            {step === 1 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Lens 1 · Systems Loops, Leverage &amp; Ripples</h3>
                    <p className="text-[11px] text-slate-400">Trace delayed feedback, structural traps, and 1st/2nd/3rd-order cascades.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handoffToSysthinkRipples(
                          { action: draft.proposed_action || draft.title, domain: draft.domain, source_label: draft.title },
                          launchFactory
                        )
                      }
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-teal-500/45 bg-teal-500/15 px-3 py-1.5 font-semibold text-teal-200 hover:bg-teal-500/25"
                    >
                      <Workflow className="h-3.5 w-3.5" />
                      <span>Open in Systems Thinking</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleRefine("lens1_systems")}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-indigo-500/45 bg-indigo-500/15 px-3 py-1.5 font-semibold text-indigo-200 hover:bg-indigo-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Refine Lens</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">Key Stocks (Fast &amp; Slow)</span>
                    <textarea
                      rows={2}
                      value={draft.lens1_systems.stocks || ""}
                      onChange={(e) => setDraft({ ...draft, lens1_systems: { ...draft.lens1_systems, stocks: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">Information &amp; Material Delays</span>
                    <textarea
                      rows={2}
                      value={draft.lens1_systems.delays || ""}
                      onChange={(e) => setDraft({ ...draft, lens1_systems: { ...draft.lens1_systems, delays: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">System Archetype Trap</span>
                    <input
                      type="text"
                      value={draft.lens1_systems.archetype || ""}
                      onChange={(e) => setDraft({ ...draft, lens1_systems: { ...draft.lens1_systems, archetype: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">Highest Leverage Intervention</span>
                    <input
                      type="text"
                      value={draft.lens1_systems.leverage_point || ""}
                      onChange={(e) => setDraft({ ...draft, lens1_systems: { ...draft.lens1_systems, leverage_point: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <label className="space-y-1">
                    <span className="font-semibold text-teal-300">1st-Order Effect</span>
                    <textarea
                      rows={2}
                      value={draft.lens1_systems.ripples_1st || ""}
                      onChange={(e) => setDraft({ ...draft, lens1_systems: { ...draft.lens1_systems, ripples_1st: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-amber-300">2nd-Order Ripple</span>
                    <textarea
                      rows={2}
                      value={draft.lens1_systems.ripples_2nd || ""}
                      onChange={(e) => setDraft({ ...draft, lens1_systems: { ...draft.lens1_systems, ripples_2nd: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-rose-300">3rd-Order Equilibrium</span>
                    <textarea
                      rows={2}
                      value={draft.lens1_systems.ripples_3rd || ""}
                      onChange={(e) => setDraft({ ...draft, lens1_systems: { ...draft.lens1_systems, ripples_3rd: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSave(1)}
                    disabled={busyAction !== null}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Lens</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(2);
                      handleSave(2);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2 font-bold text-slate-950 hover:bg-teal-400"
                  >
                    <span>Save &amp; Next: Bias Audit</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Bias & Logic Audit */}
            {step === 2 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Lens 2 · Cognitive Bias &amp; Causal Logic Audit</h3>
                    <p className="text-[11px] text-slate-400">Surface blind spots, hidden confounders, and a concrete falsification test.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => launchFactory("logic", false, "dag-lab")}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <span>Open Causal DAG Lab</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleRefine("lens2_biases")}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-indigo-500/45 bg-indigo-500/15 px-3 py-1.5 font-semibold text-indigo-200 hover:bg-indigo-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Refine Lens</span>
                    </button>
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-slate-300">Biases &amp; Blind Spots (one per line)</span>
                  <textarea
                    rows={3}
                    value={(draft.lens2_biases.biases || []).join("\n")}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        lens2_biases: {
                          ...draft.lens2_biases,
                          biases: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                        },
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">Causal Confounder Check</span>
                    <textarea
                      rows={2}
                      value={draft.lens2_biases.causal_check || ""}
                      onChange={(e) => setDraft({ ...draft, lens2_biases: { ...draft.lens2_biases, causal_check: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-emerald-300">Disconfirming Test / Falsifier</span>
                    <textarea
                      rows={2}
                      value={draft.lens2_biases.falsifier || ""}
                      onChange={(e) => setDraft({ ...draft, lens2_biases: { ...draft.lens2_biases, falsifier: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSave(2)}
                    disabled={busyAction !== null}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Lens</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(3);
                      handleSave(3);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    <span>Save &amp; Next: Steelman &amp; Pre-Mortem</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Steelman & Pre-Mortem */}
            {step === 3 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Lens 3 · Steelman, The Crux &amp; Pre-Mortem</h3>
                    <p className="text-[11px] text-slate-400">Steelman both sides, pinpoint the decisive crux, and stress-test failure modes.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onJumpEvLab}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-1.5 font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      <span>Open EV &amp; Base-Rate Lab</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleRefine("lens3_steelman")}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-indigo-500/45 bg-indigo-500/15 px-3 py-1.5 font-semibold text-indigo-200 hover:bg-indigo-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Refine Lens</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <label className="space-y-1">
                    <span className="font-semibold text-emerald-300">Steelman · Best Case For</span>
                    <textarea
                      rows={3}
                      value={draft.lens3_steelman.for_case || ""}
                      onChange={(e) => setDraft({ ...draft, lens3_steelman: { ...draft.lens3_steelman, for_case: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-rose-300">Steelman · Best Case Against</span>
                    <textarea
                      rows={3}
                      value={draft.lens3_steelman.against_case || ""}
                      onChange={(e) => setDraft({ ...draft, lens3_steelman: { ...draft.lens3_steelman, against_case: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-amber-300">The Decisive Crux</span>
                    <textarea
                      rows={2}
                      value={draft.lens3_steelman.crux || ""}
                      onChange={(e) => setDraft({ ...draft, lens3_steelman: { ...draft.lens3_steelman, crux: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">Pre-Mortem Primary Failure Mode</span>
                    <textarea
                      rows={2}
                      value={draft.lens3_steelman.premortem || ""}
                      onChange={(e) => setDraft({ ...draft, lens3_steelman: { ...draft.lens3_steelman, premortem: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-white">Synthesized Verdict</span>
                  <input
                    type="text"
                    value={draft.lens3_steelman.verdict || ""}
                    onChange={(e) => setDraft({ ...draft, lens3_steelman: { ...draft.lens3_steelman, verdict: e.target.value } })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSave(3)}
                    disabled={busyAction !== null}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Lens</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(4);
                      handleSave(4);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <span>Save &amp; Next: Feynman 1-Pager</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Feynman 1-Page Executive Brief */}
            {step === 4 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">Lens 4 · Feynman 1-Page Brief &amp; Action Checklist</h3>
                    <p className="text-[11px] text-slate-400">Strip all jargon into an airtight executive brief ready for Scoop or Inkwell.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handoffToFeynman(draft.title, "decision", launchFactory)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <span>Practice in Feynman Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleRefine("lens4_feynman")}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-indigo-500/45 bg-indigo-500/15 px-3 py-1.5 font-semibold text-indigo-200 hover:bg-indigo-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Refine Lens</span>
                    </button>
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-slate-300">Plain-English Explanation</span>
                  <textarea
                    rows={3}
                    value={draft.lens4_feynman.plain_summary || ""}
                    onChange={(e) => setDraft({ ...draft, lens4_feynman: { ...draft.lens4_feynman, plain_summary: e.target.value } })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">Concrete Analogy</span>
                    <textarea
                      rows={2}
                      value={draft.lens4_feynman.analogy || ""}
                      onChange={(e) => setDraft({ ...draft, lens4_feynman: { ...draft.lens4_feynman, analogy: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-300">Jargon Stripped / Clarified</span>
                    <textarea
                      rows={2}
                      value={draft.lens4_feynman.jargon_stripped || ""}
                      onChange={(e) => setDraft({ ...draft, lens4_feynman: { ...draft.lens4_feynman, jargon_stripped: e.target.value } })}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-slate-300">Action Checklist (one step per line)</span>
                  <textarea
                    rows={3}
                    value={(draft.lens4_feynman.action_checklist || []).join("\n")}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        lens4_feynman: {
                          ...draft.lens4_feynman,
                          action_checklist: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                        },
                      })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSave(4, "completed")}
                    disabled={busyAction !== null}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Save &amp; Mark Complete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPublishOpen(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 font-semibold text-slate-200 hover:border-rose-400/50"
                  >
                    <Share2 className="h-3.5 w-3.5 text-rose-300" />
                    <span>Ready to Publish ↑</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      </div>
    </div>
  );
}
