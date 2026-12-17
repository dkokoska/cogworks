import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, BookOpen, Loader2, Sparkles, X } from "lucide-react";
import { cogworksApi } from "../api";
import { type ConceptEntry, lookupConcept, segmentTextWithConcepts } from "../conceptGlossary";
import { isLikelyMathFormula } from "../formulaUtils";
import { useLearningMode } from "../LearningModeContext";
import { useNavigation } from "../navigation";
import { FormulaSpan } from "./FormulaPopover";

const PENDING_COACH_KEY = "cogworks_pending_coach_prompt_v1";

export function dispatchAskCoach(
  factoryId: string,
  topic: string,
  prompt: string,
  launchFactory: (fid: string, tour?: boolean, tab?: string) => void,
  onAskCoach?: (topic: string, prompt: string) => void
) {
  if (onAskCoach) {
    onAskCoach(topic, prompt);
    return;
  }
  try {
    window.sessionStorage.setItem(PENDING_COACH_KEY, JSON.stringify({ factoryId, prompt }));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent("cogworks:ask-coach", { detail: { factoryId, prompt } }));
  launchFactory(factoryId, false, "atlas");
}

function clampPopoverPosition(rect: DOMRect, width = 340, estHeight = 195): { top: number; left: number; below: boolean } {
  const pad = 12;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.max(pad, Math.min(vw - width - pad, left));

  const placeBelow = rect.top < estHeight + 24 && vh - rect.bottom > rect.top;
  const top = placeBelow
    ? Math.min(vh - estHeight - pad, rect.bottom + 8)
    : Math.max(pad, rect.top - estHeight - 8);
  return { top, left, below: placeBelow };
}

function ConceptCardContent({
  title,
  category,
  explanation,
  rule,
  factoryId,
  sourceFactoryName,
  onExploreStudio,
  modelUsed,
  loading,
  onAskCoach,
  onAskFormulaCoach,
  onClose,
}: {
  title: string;
  category: string;
  explanation: string;
  rule?: string;
  factoryId?: string;
  sourceFactoryName?: string;
  onExploreStudio?: () => void;
  modelUsed?: string;
  loading?: boolean;
  onAskCoach: () => void;
  onAskFormulaCoach?: (topic: string, prompt: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="w-[340px] max-w-[92vw] rounded-2xl border border-sky-500/40 bg-[#0b1222]/98 p-3.5 shadow-2xl backdrop-blur-md text-left">
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              <BookOpen className="h-3 w-3" />
              {category}
            </span>
            {modelUsed && (
              <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-200">
                {modelUsed}
              </span>
            )}
          </div>
          <div className="text-sm font-bold text-white leading-snug mt-0.5">{title}</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close concept hint"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-3 text-xs text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
          <span>Explaining in plain English...</span>
        </div>
      ) : (
        <p className="text-xs leading-relaxed text-slate-200">{explanation}</p>
      )}

      {rule && !loading && (
        <div className="mt-2">
          {isLikelyMathFormula(rule, "rule") ? (
            <FormulaSpan
              raw={rule}
              display={rule}
              variant="rule"
              factoryId={factoryId}
              onAskCoach={onAskFormulaCoach}
            />
          ) : (
            <div className="inline-block rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-2 py-1 font-mono text-[11px] text-indigo-200">
              {rule}
            </div>
          )}
        </div>
      )}

      {!loading && (
        <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          {onExploreStudio && sourceFactoryName ? (
            <button
              type="button"
              onClick={onExploreStudio}
              data-concept-explore-studio="true"
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-teal-500/40 bg-teal-500/15 px-2.5 py-1 text-[11px] font-semibold text-teal-200 hover:bg-teal-500/25"
            >
              <span>Explore in {sourceFactoryName}</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onAskCoach}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25"
          >
            <Sparkles className="h-3 w-3" />
            <span>Ask Athena for an analogy</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

function ConceptTermSpan({
  displayText,
  entry,
  factoryId,
  onAskCoach,
}: {
  displayText: string;
  entry: ConceptEntry;
  factoryId?: string;
  onAskCoach?: (topic: string, prompt: string) => void;
}) {
  const { activeFactoryId, factories, launchFactory, openAthena } = useNavigation();
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  const updatePos = () => {
    if (!spanRef.current) return;
    const next = clampPopoverPosition(spanRef.current.getBoundingClientRect());
    setPos({ top: next.top, left: next.left });
  };

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (spanRef.current?.contains(t) || cardRef.current?.contains(t)) return;
      if (t.closest?.("[data-formula-popover='true']")) return;
      setPinned(false);
      setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const targetFid = factoryId || activeFactoryId || entry.factoryId || "orgo";
  const currentFid = activeFactoryId || factoryId;
  const sourceStudio =
    entry.factoryId && entry.factoryId !== currentFid
      ? factories.find((f) => f.id === entry.factoryId)
      : undefined;

  return (
    <>
      <span
        ref={spanRef}
        role="button"
        tabIndex={0}
        data-concept-term={entry.term}
        onMouseEnter={() => {
          clearTimers();
          if (open) return;
          openTimerRef.current = window.setTimeout(() => {
            updatePos();
            setOpen(true);
          }, 200);
        }}
        onMouseLeave={() => {
          clearTimers();
          if (pinned) return;
          closeTimerRef.current = window.setTimeout(() => {
            setOpen(false);
          }, 180);
        }}
        onClick={(e) => {
          e.stopPropagation();
          clearTimers();
          updatePos();
          setPinned((prev) => {
            const next = open && prev ? false : true;
            setOpen(next);
            return next;
          });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            clearTimers();
            updatePos();
            setPinned(true);
            setOpen(true);
          }
        }}
        className={`rounded-sm px-0.5 border-b border-dotted transition-colors cursor-help ${
          open
            ? "border-sky-300 bg-sky-500/20 text-white"
            : "border-sky-400/75 text-sky-100 hover:bg-sky-500/15 hover:border-sky-300"
        }`}
      >
        {displayText}
      </span>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={cardRef}
            style={{ position: "fixed", top: `${pos.top}px`, left: `${pos.left}px`, zIndex: 70 }}
            onMouseEnter={clearTimers}
            onMouseLeave={() => {
              if (pinned) return;
              closeTimerRef.current = window.setTimeout(() => setOpen(false), 180);
            }}
          >
            <ConceptCardContent
              title={entry.term}
              category={entry.category}
              explanation={entry.explanation}
              rule={entry.rule}
              factoryId={targetFid}
              sourceFactoryName={sourceStudio?.name}
              onExploreStudio={
                sourceStudio
                  ? () => {
                      setPinned(false);
                      setOpen(false);
                      launchFactory(sourceStudio.id, false, entry.tab);
                    }
                  : undefined
              }
              onAskFormulaCoach={onAskCoach}
              onClose={() => {
                setPinned(false);
                setOpen(false);
              }}
              onAskCoach={() => {
                setPinned(false);
                setOpen(false);
                if (onAskCoach) {
                  onAskCoach(
                    entry.term,
                    `Explain "${entry.term}" simply with a concrete everyday analogy and how it shows up in practice.`
                  );
                  return;
                }
                openAthena({
                  factoryId: targetFid,
                  topic: entry.term,
                  prompt: `Explain "${entry.term}" simply with a concrete everyday analogy and how it shows up in practice.`,
                  contextText: `Concept: ${entry.term}\nSummary: ${entry.explanation}${
                    entry.rule ? `\nKey rule: ${entry.rule}` : ""
                  }`,
                  revealAnswer: true,
                });
              }}
            />
          </div>,
          document.body
        )}
    </>
  );
}

export function ConceptText({
  text,
  factoryId,
  seenIds,
  onAskCoach,
}: {
  text: string;
  factoryId?: string;
  seenIds?: Set<string>;
  onAskCoach?: (topic: string, prompt: string) => void;
}) {
  const { conceptHints } = useLearningMode();
  const { activeFactoryId } = useNavigation();
  const effectiveFid = factoryId || activeFactoryId || undefined;

  const segments = useMemo(() => {
    if (!conceptHints || !text) return null;
    const localSeen = seenIds || new Set<string>();
    return segmentTextWithConcepts(text, effectiveFid, localSeen);
  }, [conceptHints, text, effectiveFid, seenIds]);

  if (!segments) return <>{text}</>;

  return (
    <>
      {segments.map((seg, idx) =>
        seg.type === "concept" && seg.entry ? (
          <ConceptTermSpan
            key={`${idx}-${seg.entry.id}`}
            displayText={seg.text}
            entry={seg.entry}
            factoryId={effectiveFid}
            onAskCoach={onAskCoach}
          />
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}

export function SelectionExplainLayer() {
  const { conceptHints } = useLearningMode();
  const { activeFactoryId, factories, launchFactory, openAthena } = useNavigation();
  const [selectionState, setSelectionState] = useState<{
    text: string;
    contextText: string;
    rect: DOMRect;
    openPopover: boolean;
    loading: boolean;
    explanation: string;
    category: string;
    rule?: string;
    modelUsed?: string;
    sourceFactoryId?: string;
    sourceTab?: string;
  } | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!conceptHints || !activeFactoryId) {
      setSelectionState(null);
      return;
    }

    const onMouseUp = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (layerRef.current?.contains(target)) return;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName)) return;
      const region = target.closest("[data-concept-region]");
      if (!region) {
        setSelectionState(null);
        return;
      }

      const sel = window.getSelection();
      const raw = sel ? sel.toString().trim() : "";
      if (!raw || raw.length < 2 || raw.length > 64 || raw.split(/\s+/).length > 6) {
        if (!target.closest("[data-concept-term]")) setSelectionState(null);
        return;
      }

      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;

      const blockText = (target.closest("p, li, div, section")?.textContent || "").trim().slice(0, 420);
      setSelectionState({
        text: raw,
        contextText: blockText,
        rect,
        openPopover: false,
        loading: false,
        explanation: "",
        category: "Explain Selection",
      });
    };

    const onMouseDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (layerRef.current?.contains(t)) return;
      if (t.closest?.("[data-formula-popover='true']")) return;
      setSelectionState(null);
    };

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectionState(null);
    };

    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onEsc);
    };
  }, [conceptHints, activeFactoryId]);

  if (!selectionState || !activeFactoryId || typeof document === "undefined") return null;

  const handleExplainClick = async () => {
    const localHit = lookupConcept(selectionState.text, activeFactoryId);
    if (localHit) {
      setSelectionState((prev) =>
        prev
          ? {
              ...prev,
              openPopover: true,
              loading: false,
              category: localHit.category,
              explanation: localHit.explanation,
              rule: localHit.rule,
              modelUsed: "curated-glossary",
              sourceFactoryId: localHit.factoryId,
              sourceTab: localHit.tab,
            }
          : null
      );
      return;
    }

    setSelectionState((prev) => (prev ? { ...prev, openPopover: true, loading: true } : null));
    try {
      const res = await cogworksApi.explainConcept({
        factory_id: activeFactoryId,
        term: selectionState.text,
        context_text: selectionState.contextText,
      });
      setSelectionState((prev) =>
        prev
          ? {
              ...prev,
              openPopover: true,
              loading: false,
              category: "Athena Quick Explain",
              explanation: res.explanation,
              modelUsed: res.model_used,
            }
          : null
      );
    } catch (err) {
      setSelectionState((prev) =>
        prev
          ? {
              ...prev,
              openPopover: true,
              loading: false,
              category: "Explain Error",
              explanation: (err as Error).message,
            }
          : null
      );
    }
  };

  if (!selectionState.openPopover) {
    const top = Math.max(10, selectionState.rect.top - 36);
    const left = Math.max(10, Math.min(window.innerWidth - 190, selectionState.rect.left));
    return createPortal(
      <div
        ref={layerRef}
        style={{ position: "fixed", top: `${top}px`, left: `${left}px`, zIndex: 75 }}
      >
        <button
          type="button"
          onClick={handleExplainClick}
          className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/60 bg-[#0b1222]/95 px-3 py-1 text-xs font-semibold text-sky-100 shadow-xl hover:bg-sky-500/25"
        >
          <Sparkles className="h-3 w-3 text-sky-300" />
          <span>Ask Athena: "{selectionState.text.slice(0, 20)}{selectionState.text.length > 20 ? "…" : ""}"</span>
        </button>
      </div>,
      document.body
    );
  }

  const pos = clampPopoverPosition(selectionState.rect);
  const selSourceStudio =
    selectionState.sourceFactoryId && selectionState.sourceFactoryId !== activeFactoryId
      ? factories.find((f) => f.id === selectionState.sourceFactoryId)
      : undefined;
  return createPortal(
    <div
      ref={layerRef}
      style={{ position: "fixed", top: `${pos.top}px`, left: `${pos.left}px`, zIndex: 75 }}
    >
      <ConceptCardContent
        title={selectionState.text}
        category={selectionState.category}
        explanation={selectionState.explanation}
        rule={selectionState.rule}
        factoryId={activeFactoryId}
        sourceFactoryName={selSourceStudio?.name}
        onExploreStudio={
          selSourceStudio
            ? () => {
                const targetTab = selectionState.sourceTab;
                setSelectionState(null);
                launchFactory(selSourceStudio.id, false, targetTab);
              }
            : undefined
        }
        modelUsed={selectionState.modelUsed}
        loading={selectionState.loading}
        onClose={() => setSelectionState(null)}
        onAskCoach={() => {
          const term = selectionState.text;
          const ctx = selectionState.contextText;
          setSelectionState(null);
          openAthena({
            factoryId: activeFactoryId,
            topic: term,
            prompt: `Explain "${term}" simply with an everyday analogy and how it fits into what I'm studying.`,
            contextText: ctx ? `Highlighted excerpt: "${term}"\nSurrounding context: ${ctx}` : undefined,
            revealAnswer: true,
          });
        }}
      />
    </div>,
    document.body
  );
}
