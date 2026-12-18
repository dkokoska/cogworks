import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { BookOpen, ExternalLink, LineChart, Play, Sparkles, X } from "lucide-react";
import { getFactoryWing } from "../factoryTaxonomy";
import { useGlassSurface } from "../glassSurface";
import { selectPendingCodexChapter, useNavigation } from "../navigation";
import {
  buildShowMeContext,
  canGraphCardFormula,
  matchBestToyDemo,
  shouldShowCodexLink,
  type ProvingShowMeItem,
} from "../provingShowMe";
import { getCardFormulaLabel } from "../srsHelpers";
import { dispatchAskCoach } from "./ConceptPopover";
import { GlassOpacityControl } from "./GlassOpacityControl";
import { SocraticTutorPanel } from "./SocraticTutorPanel";

/**
 * Interactive Show Me walkthrough modal anchored to a revealed Proving Grounds answer.
 * Combines contextual Play Lab / Graph Workbench / Codex links with an inline Socratic Coach dialog.
 */
export function ProvingShowMeModal({
  item,
  onClose,
}: {
  item: ProvingShowMeItem | null;
  onClose: () => void;
}) {
  const { launchFactory } = useNavigation();
  const glass = useGlassSurface();

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [item, onClose]);

  const showMeCtx = useMemo(() => (item ? buildShowMeContext(item) : null), [item]);
  const matchedDemo = useMemo(() => (item ? matchBestToyDemo(item) : null), [item]);
  const canGraph = useMemo(
    () => (item ? canGraphCardFormula(item.factoryId, item.formulaOrSmiles) : false),
    [item]
  );
  const canOpenCodex = useMemo(
    () => (item ? shouldShowCodexLink(item.factoryId, item.unitId) : false),
    [item]
  );
  const isLoreWing = item ? getFactoryWing(item.factoryId) === "lore" : false;

  if (!item || !showMeCtx || typeof document === "undefined") {
    return null;
  }

  const formulaText = item.formulaOrSmiles?.trim() || "";
  const formulaLabel = formulaText ? getCardFormulaLabel(item.factoryId, formulaText) : "";

  const handleOpenDemo = () => {
    if (!matchedDemo) return;
    onClose();
    launchFactory(item.factoryId, false, matchedDemo.tab, matchedDemo.id);
  };

  const handleOpenGraph = () => {
    if (!formulaText) return;
    try {
      window.sessionStorage.setItem("cogworks_pending_mathlab_formula_v1", formulaText);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("cogworks:mathlab-load", { detail: { formula: formulaText } }));
    onClose();
    launchFactory("mathlab", false, "workbench");
  };

  const handleOpenCodex = () => {
    if (!item.unitId) return;
    selectPendingCodexChapter(item.factoryId, item.unitId);
    onClose();
    launchFactory(item.factoryId, false, "codex");
  };

  const handleOpenFullCoach = () => {
    onClose();
    dispatchAskCoach(item.factoryId, showMeCtx.topic, showMeCtx.defaultPrompt, launchFactory);
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5 transition-colors ${
        glass.isFrosted ? "bg-slate-950/35 backdrop-blur-[2px]" : "bg-slate-950/80 backdrop-blur-sm"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Show Me: ${showMeCtx.topic}`}
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        className="cw-glass-surface flex max-h-[88vh] w-[94vw] max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 transition-[background-color,backdrop-filter] duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/80 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
              <Sparkles className="h-3 w-3" />
              Show Me
            </span>
            <h2 className="truncate text-sm font-semibold text-white">{showMeCtx.topic}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="cyan"
              ariaLabel="Show Me background opacity"
            />
            <button
              type="button"
              onClick={onClose}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              aria-label="Close Show Me dialog"
            >
              <span className="text-[10px] text-slate-400">Esc</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Compact answer snapshot + quick links + embedded Socratic Coach */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          {/* Answer Snapshot */}
          <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs space-y-1.5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Question · </span>
              <span className="font-medium text-slate-100">{item.question}</span>
            </div>
            <div className="border-t border-slate-800/80 pt-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Answer · </span>
              <span className="text-emerald-50">{item.answer}</span>
            </div>
            {formulaText && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                  {formulaLabel}:
                </span>
                <code className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-cyan-200">
                  {formulaText}
                </code>
              </div>
            )}
          </div>

          {/* Contextual Quick Links */}
          {(matchedDemo || canGraph || canOpenCodex || isLoreWing) && (
            <div className="shrink-0 rounded-xl border border-slate-800/90 bg-slate-900/60 px-3 py-2.5">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                See It Live &amp; Jump Links
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {matchedDemo && (
                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Watch Live Demo: {matchedDemo.title}
                  </button>
                )}
                {canGraph && (
                  <button
                    type="button"
                    onClick={handleOpenGraph}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                  >
                    <LineChart className="h-3.5 w-3.5" />
                    Open in Graph Workbench
                  </button>
                )}
                {canOpenCodex && (
                  <button
                    type="button"
                    onClick={handleOpenCodex}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/22"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Read Unit in Codex
                  </button>
                )}
                {isLoreWing && (
                  <button
                    type="button"
                    onClick={handleOpenFullCoach}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Atlas &amp; Athena
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Embedded Socratic Coach */}
          <div className="min-h-[340px] flex-1">
            <SocraticTutorPanel
              factoryId={item.factoryId}
              contextKey={showMeCtx.contextKey}
              topic={showMeCtx.topic}
              contextText={showMeCtx.contextText}
              pendingPrompt={showMeCtx.defaultPrompt}
              customChips={showMeCtx.chips}
              customEmptyText="Click any prompt above or press Ask Athena for a visual, step-by-step walkthrough—your place in Proving Grounds stays saved."
              customPlaceholder="Ask Athena a follow-up (e.g., 'draw it with numbers' or 'why does Δx -> 0 work?')..."
              defaultRevealAnswer
              compact
              headerTitle="Athena · Visual Walkthrough"
            />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
