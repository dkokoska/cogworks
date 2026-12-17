import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  MessageSquare,
  X,
} from "lucide-react";
import { cogworksApi } from "../../api";
import {
  findFirstIncompleteStepIndex,
  findLabForContext,
  getLabStepActionMeta,
} from "../../labGuideHelpers";
import { IntuitionCallout } from "../../LearningModeContext";
import { recordDiscovery } from "../../loreCuriosity";
import {
  notifyLabProgressUpdated,
  selectPendingCodexChapter,
  selectPracticeUnit,
  useNavigation,
} from "../../navigation";
import { splitInlineCode } from "../../srsHelpers";
import { ConceptText, dispatchAskCoach } from "../ConceptPopover";
import type { LoreGuidedLab } from "./LoreGuidedLabsTab";

function FormattedStepText({ text, factoryId }: { text: string; factoryId: string }) {
  const segments = splitInlineCode(text);
  if (segments.length === 0) return null;
  return (
    <>
      {segments.map((seg, i) =>
        seg.type === "code" ? (
          <code
            key={i}
            className="mx-0.5 rounded bg-slate-800/90 px-1 py-0.5 font-mono text-[0.92em] text-cyan-200"
          >
            {seg.value}
          </code>
        ) : (
          <ConceptText key={i} text={seg.value} factoryId={factoryId} />
        )
      )}
    </>
  );
}

export function LabGuideBubble({
  factoryId,
  accentColor,
  tabs,
  activeTab,
  onSelectTab,
}: {
  factoryId: string;
  accentColor: string;
  tabs: { id: string; label: string }[];
  activeTab: string;
  onSelectTab: (tab: string) => void;
}) {
  const { factories, launchFactory } = useNavigation();
  const [open, setOpen] = useState(false);
  const [labs, setLabs] = useState<LoreGuidedLab<Record<string, any>>[]>([]);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  const [activeLabId, setActiveLabId] = useState("");
  const [hasExplicitLabSelection, setHasExplicitLabSelection] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setOpen(false);
    setHasExplicitLabSelection(false);
    setLoading(true);
    Promise.all([
      cogworksApi.getFactoryLabs(factoryId),
      cogworksApi.getLabProgress(factoryId),
    ])
      .then(([loadedLabs, labRes]) => {
        if (cancelled) return;
        setLabs(loadedLabs);
        setCompletedSteps(labRes.completed_steps || {});
        setActiveLabId(findLabForContext(loadedLabs, { activeTab }));
      })
      .catch(() => {
        if (cancelled) return;
        setLabs([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [factoryId]);

  useEffect(() => {
    const onOpenGuide = (ev: Event) => {
      const detail = (ev as CustomEvent<{ factoryId?: string; labId?: string }>).detail;
      if (!detail || detail.factoryId !== factoryId) return;
      setOpen(true);
      if (detail.labId) {
        setHasExplicitLabSelection(true);
      }
      setActiveLabId((prev) =>
        findLabForContext(labs, { labId: detail.labId, activeTab }) || prev
      );
    };

    const onProgressUpdated = (ev: Event) => {
      const detail = (
        ev as CustomEvent<{ factoryId?: string; completedSteps?: Record<string, boolean> }>
      ).detail;
      if (detail?.factoryId === factoryId && detail.completedSteps) {
        setCompletedSteps(detail.completedSteps);
      }
    };

    window.addEventListener("cogworks:open-lab-guide", onOpenGuide);
    window.addEventListener("cogworks:lab-progress-updated", onProgressUpdated);
    return () => {
      window.removeEventListener("cogworks:open-lab-guide", onOpenGuide);
      window.removeEventListener("cogworks:lab-progress-updated", onProgressUpdated);
    };
  }, [factoryId, labs, activeTab]);

  if (loading || labs.length === 0 || typeof document === "undefined") {
    return null;
  }

  const factoryName = factories.find((f) => f.id === factoryId)?.name || factoryId;
  const activeLabIdx = Math.max(
    0,
    labs.findIndex((l) => l.id === activeLabId)
  );
  const activeLab = labs[activeLabIdx] || labs[0];

  const totalSteps = labs.reduce((acc, l) => acc + l.steps.length, 0);
  const totalDone = labs.reduce(
    (acc, l) => acc + l.steps.filter((s) => Boolean(completedSteps[s.id])).length,
    0
  );

  const activeDone = activeLab.steps.filter((s) => Boolean(completedSteps[s.id])).length;
  const activePct =
    activeLab.steps.length > 0 ? Math.round((activeDone / activeLab.steps.length) * 100) : 0;
  const focusStepIdx = findFirstIncompleteStepIndex(activeLab.steps, completedSteps);

  const handleToggleTrigger = () => {
    if (open) {
      setOpen(false);
      return;
    }
    if (!hasExplicitLabSelection) {
      const contextual = findLabForContext(labs, { activeTab });
      if (contextual) setActiveLabId(contextual);
    }
    setOpen(true);
  };

  const handleStepNavigate = (action: Record<string, any> | undefined) => {
    if (!action?.tab) return;
    if (action.tab === "codex") {
      selectPendingCodexChapter(factoryId, action.codexUnitId || activeLab.unit_id);
      onSelectTab("codex");
      return;
    }
    if (action.tab === "drills") {
      if (action.unitId) {
        selectPracticeUnit(factoryId, action.unitId);
      }
      onSelectTab("drills");
      return;
    }
    onSelectTab(action.tab);
  };

  const handleOpenCodexForLab = () => {
    selectPendingCodexChapter(factoryId, activeLab.unit_id);
    onSelectTab("codex");
  };

  const panel = open ? (
    <div
      data-lab-guide-panel="true"
      className="fixed top-28 right-5 z-40 flex max-h-[calc(100vh-8.5rem)] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-[#0b1222]/98 shadow-2xl backdrop-blur-md"
    >
      {/* Header */}
      <div className="shrink-0 space-y-2.5 border-b border-slate-800/80 bg-slate-900/60 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
            <span
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: accentColor }}
            >
              Lab Guide
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
              {totalDone}/{totalSteps} explored
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Minimize Lab Guide"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <select
          value={activeLab.id}
          aria-label="Select guided lab"
          onChange={(e) => {
            setHasExplicitLabSelection(true);
            setActiveLabId(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none"
        >
          {labs.map((lab) => {
            const done = lab.steps.filter((s) => completedSteps[s.id]).length;
            return (
              <option key={lab.id} value={lab.id}>
                {lab.title} ({done}/{lab.steps.length})
              </option>
            );
          })}
        </select>

        <p className="text-[11px] leading-snug text-slate-300">{activeLab.goal}</p>

        <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${activePct}%`, backgroundColor: accentColor }}
          />
        </div>
      </div>

      {/* Scrollable steps */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {activeLab.steps.map((step, i) => {
          const done = Boolean(completedSteps[step.id]);
          const isFocus = !done && i === focusStepIdx;
          const actionMeta = getLabStepActionMeta(step.action, tabs);
          const isHere =
            Boolean(actionMeta.tabId) &&
            actionMeta.tabId === activeTab &&
            actionMeta.tabId !== "codex" &&
            actionMeta.tabId !== "drills";

          return (
            <div
              key={step.id}
              className={`rounded-xl border p-3 transition ${
                done
                  ? "border-emerald-500/35 bg-emerald-950/15"
                  : isFocus
                  ? "bg-slate-900/95 shadow-sm"
                  : "border-slate-800 bg-slate-900/70"
              }`}
              style={
                isFocus
                  ? {
                      borderColor: `${accentColor}66`,
                    }
                  : undefined
              }
            >
              <button
                type="button"
                onClick={async () => {
                  const nextCompleted = !done;
                  const res = await cogworksApi.toggleLabProgress({
                    factory_id: factoryId,
                    lab_id: activeLab.id,
                    step_id: step.id,
                    completed: nextCompleted,
                  });
                  setCompletedSteps(res.completed_steps);
                  notifyLabProgressUpdated(factoryId, res.completed_steps);
                  if (nextCompleted) {
                    recordDiscovery({
                      id: `${factoryId}-lab-${step.id}`,
                      factoryId,
                      factoryName,
                      title: step.title,
                      detail: `Guided Lab: ${activeLab.title}`,
                      accent: accentColor,
                      tab: "labs",
                    });
                  }
                }}
                className="flex w-full items-start gap-2.5 text-left"
              >
                {done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: isFocus ? accentColor : "#64748b" }}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    <span>Step {i + 1}</span>
                    {isFocus && (
                      <span
                        className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                        style={{
                          backgroundColor: `${accentColor}22`,
                          color: accentColor,
                        }}
                      >
                        Up Next
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-white">{step.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 select-text">
                    <FormattedStepText text={step.instruction} factoryId={factoryId} />
                  </p>
                </div>
              </button>

              <div className="mt-2.5 pl-6 space-y-2">
                {step.intuition && (
                  <IntuitionCallout>
                    <FormattedStepText text={step.intuition} factoryId={factoryId} />
                  </IntuitionCallout>
                )}

                {step.takeaway && (
                  <div className="text-[11px] leading-snug text-slate-300">
                    <strong className="text-slate-100">Takeaway:</strong> {step.takeaway}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {step.action?.tab &&
                    (isHere ? (
                      <span className="inline-flex items-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                        You&apos;re here
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStepNavigate(step.action)}
                        style={{ backgroundColor: accentColor }}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:brightness-110"
                      >
                        <span>{actionMeta.label}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    ))}

                  <button
                    type="button"
                    onClick={() => {
                      const prompt = `I'm working on Guided Lab "${activeLab.title}" — Step: "${step.title}" (${step.instruction}). I'm stuck—walk me through the key intuition without giving away everything at once.`;
                      dispatchAskCoach(factoryId, step.title, prompt, launchFactory);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-indigo-500/50 hover:text-white"
                  >
                    <MessageSquare className="h-3 w-3 text-indigo-300" />
                    <span>Stuck? Ask Athena</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-800/80 bg-slate-900/60 px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={labs.length < 2}
            onClick={() => {
              const prevIdx = (activeLabIdx - 1 + labs.length) % labs.length;
              setHasExplicitLabSelection(true);
              setActiveLabId(labs[prevIdx].id);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-300 hover:text-white disabled:opacity-40"
          >
            <ChevronLeft className="h-3 w-3" />
            Prev Lab
          </button>
          <button
            type="button"
            disabled={labs.length < 2}
            onClick={() => {
              const nextIdx = (activeLabIdx + 1) % labs.length;
              setHasExplicitLabSelection(true);
              setActiveLabId(labs[nextIdx].id);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-300 hover:text-white disabled:opacity-40"
          >
            Next Lab
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleOpenCodexForLab}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-slate-500 hover:text-white"
        >
          <BookOpen className="h-3 w-3" style={{ color: accentColor }} />
          <span>Read Codex</span>
        </button>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={handleToggleTrigger}
        data-lab-guide-trigger="true"
        aria-expanded={open}
        title={open ? "Minimize Lab Guide" : "Open step-by-step Lab Guide companion"}
        style={
          open
            ? {
                borderColor: `${accentColor}88`,
                backgroundColor: `${accentColor}22`,
                color: "#ffffff",
              }
            : undefined
        }
        className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition ${
          open
            ? "shadow-sm"
            : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
        }`}
      >
        <Compass className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} />
        <span>Lab Guide</span>
        <span className="rounded-full bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
          {totalDone}/{totalSteps}
        </span>
      </button>

      {panel && createPortal(panel, document.body)}
    </>
  );
}
