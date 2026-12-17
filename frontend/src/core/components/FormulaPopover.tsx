import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Calculator, Check, ChevronDown, ChevronUp, Copy, Cpu, LineChart, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
import { cogworksApi } from "../api";
import { normalizeFormulaToLatex, stripMathDelimiters } from "../formulaUtils";
import { useNavigation } from "../navigation";
import type { MathAnalyzeResponse, MathNarrateResponse } from "../types";
import { dispatchAskCoach } from "./ConceptPopover";
import { RichTutorText } from "./RichTutorText";

const formulaCache = new Map<string, MathAnalyzeResponse>();
const narrationCache = new Map<string, MathNarrateResponse>();

function clampFormulaPopoverPos(
  rect: DOMRect,
  width = 430,
  desiredHeight = 440
): { top: number; left: number; maxHeight: number } {
  const pad = 12;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const effectiveWidth = Math.min(width, Math.max(260, vw - pad * 2));
  let left = rect.left + rect.width / 2 - effectiveWidth / 2;
  left = Math.max(pad, Math.min(vw - effectiveWidth - pad, left));

  const maxViewportH = Math.max(220, Math.min(vh - pad * 2, 860));
  const effHeight = Math.min(Math.max(180, desiredHeight), maxViewportH);
  const fitsBelow = rect.bottom + 8 + effHeight <= vh - pad;
  const fitsAbove = rect.top - 8 - effHeight >= pad;
  const spaceBelow = vh - rect.bottom;
  const spaceAbove = rect.top;

  let top: number;
  if (fitsBelow) {
    top = rect.bottom + 8;
  } else if (fitsAbove) {
    top = rect.top - effHeight - 8;
  } else {
    top = spaceBelow >= spaceAbove ? Math.max(pad, vh - effHeight - pad) : pad;
  }
  top = Math.round(Math.max(pad, Math.min(vh - effHeight - pad, top)));
  const maxHeight = Math.round(Math.max(220, Math.min(maxViewportH, vh - top - pad)));
  return { top, left: Math.round(left), maxHeight };
}

export function FormulaSpan({
  raw,
  display,
  variant = "latex",
  factoryId,
  onAskCoach,
}: {
  raw: string;
  display: ReactNode;
  variant?: "latex" | "code" | "block" | "rule";
  factoryId?: string;
  onAskCoach?: (topic: string, prompt: string) => void;
}) {
  const { activeFactoryId, launchFactory, openAthena } = useNavigation();
  const cleanRaw = useMemo(() => stripMathDelimiters(raw), [raw]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [narrating, setNarrating] = useState(false);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [analysis, setAnalysis] = useState<MathAnalyzeResponse | null>(() => formulaCache.get(cleanRaw) ?? null);
  const [narration, setNarration] = useState<MathNarrateResponse | null>(() => narrationCache.get(cleanRaw) ?? null);
  const [varInputs, setVarInputs] = useState<Record<string, string>>({});
  const [evalError, setEvalError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; maxHeight: number }>({
    top: 64,
    left: 64,
    maxHeight: 560,
  });
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  const fallbackLatex = useMemo(() => normalizeFormulaToLatex(cleanRaw), [cleanRaw]);
  const targetFid = factoryId || activeFactoryId || "ml";

  const reposition = useCallback(() => {
    if (!triggerRef.current) return;
    const card = cardRef.current;
    const body = bodyRef.current;
    const measuredWidth = card ? card.offsetWidth : 430;
    const overflowDelta = body ? Math.max(0, body.scrollHeight - body.clientHeight) : 0;
    const desiredHeight = card ? card.offsetHeight + overflowDelta : 440;
    const next = clampFormulaPopoverPos(triggerRef.current.getBoundingClientRect(), measuredWidth, desiredHeight);
    setPos((prev) =>
      prev.top === next.top && prev.left === next.left && prev.maxHeight === next.maxHeight ? prev : next
    );
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    reposition();
    const rafId = window.requestAnimationFrame(reposition);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, loading, analysis, showAllSteps, narration, narrating, evalError, reposition]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || cardRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && cardRef.current?.contains(e.target)) return;
      reposition();
    };
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            reposition();
          })
        : null;
    if (ro && cardRef.current) ro.observe(cardRef.current);
    if (ro && bodyRef.current) ro.observe(bodyRef.current);

    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", onScroll, true);
      ro?.disconnect();
    };
  }, [open, reposition]);

  const openAndAnalyze = async (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (open) {
      setOpen(false);
      return;
    }
    if (triggerRef.current) {
      setPos(clampFormulaPopoverPos(triggerRef.current.getBoundingClientRect()));
    }
    setOpen(true);
    setEvalError(null);

    const cached = formulaCache.get(cleanRaw);
    if (cached) {
      setAnalysis(cached);
      if (cached.variables?.length) {
        const initVals: Record<string, string> = {};
        cached.variables.slice(0, 4).forEach((v, idx) => {
          initVals[v] = idx === 0 ? "2" : "1";
        });
        setVarInputs((prev) => (Object.keys(prev).length ? prev : initVals));
      }
      return;
    }

    setLoading(true);
    try {
      const res = await cogworksApi.analyzeFormula({ formula: cleanRaw });
      formulaCache.set(cleanRaw, res);
      setAnalysis(res);
      if (res.variables?.length) {
        const initVals: Record<string, string> = {};
        res.variables.slice(0, 4).forEach((v, idx) => {
          initVals[v] = idx === 0 ? "2" : "1";
        });
        setVarInputs((prev) => (Object.keys(prev).length ? prev : initVals));
      }
    } catch {
      setAnalysis({
        raw: cleanRaw,
        normalized_latex: fallbackLatex,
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
        error: "Symbolic service unavailable right now; try Explain Locally or Ask Athena below.",
        engine: "fallback",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    if (!analysis?.variables?.length) return;
    const numericMap: Record<string, number> = {};
    for (const v of analysis.variables.slice(0, 4)) {
      const rawVal = (varInputs[v] ?? "").trim();
      const parsed = Number(rawVal);
      if (!rawVal || Number.isNaN(parsed) || !Number.isFinite(parsed)) {
        setEvalError(`Enter a valid number for ${v}`);
        return;
      }
      numericMap[v] = parsed;
    }
    setEvalError(null);
    setEvaluating(true);
    try {
      const res = await cogworksApi.analyzeFormula({ formula: cleanRaw, values: numericMap });
      setAnalysis(res);
    } catch (err) {
      setEvalError((err as Error).message || "Evaluation failed");
    } finally {
      setEvaluating(false);
    }
  };

  const handleExplainLocally = async () => {
    const cachedNar = narrationCache.get(cleanRaw);
    if (cachedNar) {
      setNarration(cachedNar);
      return;
    }
    setNarrating(true);
    try {
      const res = await cogworksApi.narrateFormula({
        formula: cleanRaw,
        factory_id: targetFid,
        prefer_local: true,
      });
      narrationCache.set(cleanRaw, res);
      setNarration(res);
    } catch (err) {
      setNarration({
        formula: cleanRaw,
        narration: (err as Error).message || "Could not reach local step tutor.",
        model_used: "error",
        used_local: true,
        verified_by_sympy: false,
      });
    } finally {
      setNarrating(false);
    }
  };

  const handleCopyLatex = async () => {
    const tex = analysis?.normalized_latex || fallbackLatex;
    try {
      await navigator.clipboard.writeText(tex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const triggerClass =
    variant === "block"
      ? `block w-full cursor-pointer transition-colors ${
          open ? "ring-1 ring-indigo-400/70 bg-indigo-500/15" : "hover:bg-indigo-500/10"
        }`
      : variant === "code"
      ? `inline-block rounded border px-1.5 py-0.5 font-mono text-[11.5px] cursor-pointer transition-colors underline decoration-dotted underline-offset-4 ${
          open
            ? "border-indigo-400 bg-indigo-500/25 text-white decoration-indigo-300"
            : "border-slate-700/90 bg-slate-900 text-cyan-200 decoration-cyan-400/60 hover:border-indigo-400/70 hover:bg-indigo-500/15"
        }`
      : variant === "rule"
      ? `inline-block rounded-lg border px-2 py-1 font-mono text-[11px] cursor-pointer transition-colors underline decoration-dotted underline-offset-4 ${
          open
            ? "border-indigo-400 bg-indigo-500/25 text-white"
            : "border-indigo-500/35 bg-indigo-500/10 text-indigo-200 hover:border-indigo-400/70 hover:bg-indigo-500/20"
        }`
      : `inline-block rounded px-1 py-0.5 font-mono text-[12px] cursor-pointer transition-colors underline decoration-dotted underline-offset-4 ${
          open
            ? "bg-indigo-500/30 text-white decoration-indigo-300"
            : "bg-indigo-500/12 text-indigo-200 decoration-indigo-400/60 hover:bg-indigo-500/25 hover:text-white"
        }`;

  const ruleSteps = analysis?.rule_steps ?? [];
  const visibleRuleSteps = showAllSteps ? ruleSteps : ruleSteps.slice(0, 5);

  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        data-formula-trigger={cleanRaw}
        title="Click for local SymPy rule-by-rule steps, local model narration, and evaluation"
        onClick={openAndAnalyze}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openAndAnalyze(e);
          }
        }}
        className={triggerClass}
      >
        {display}
      </span>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={cardRef}
            data-formula-popover="true"
            style={{ position: "fixed", top: `${pos.top}px`, left: `${pos.left}px`, maxHeight: `${pos.maxHeight}px`, zIndex: 80 }}
            className="w-[430px] max-w-[94vw] flex flex-col overflow-hidden rounded-2xl border border-indigo-500/45 bg-[#0b1222]/98 p-3.5 shadow-2xl backdrop-blur-md text-left"
          >
            <div className="mb-2 flex shrink-0 items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                    <Calculator className="h-3 w-3" />
                    Formula Lab
                  </span>
                  {analysis?.parsed && (
                    <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                      SymPy · Local
                    </span>
                  )}
                  {analysis && !analysis.parsed && (
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-slate-300">
                      {analysis.engine === "offline-fallback" ? "Portable Mode" : "Symbolic"}
                    </span>
                  )}
                </div>
                <div className="mt-1 rounded-lg border border-slate-800 bg-slate-950/85 px-2.5 py-1.5 font-mono text-xs text-indigo-100 break-words">
                  {display}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close formula workbench"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div ref={bodyRef} data-formula-popover-body="true" className="min-h-0 flex-1 overflow-y-auto pr-1">
              {loading ? (
              <div className="flex items-center gap-2 py-4 text-xs text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                <span>Analyzing structure with SymPy...</span>
              </div>
            ) : analysis?.parsed ? (
              <div className="space-y-2.5 text-xs">
                {(analysis.simplified || analysis.expanded || analysis.factored) && (
                  <div className="space-y-1">
                    {analysis.simplified && (
                      <div className="flex items-baseline justify-between gap-2 rounded-lg bg-slate-900/75 px-2 py-1">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400">Simplified</span>
                        <span className="font-mono text-[11px] text-cyan-200">{analysis.simplified}</span>
                      </div>
                    )}
                    {analysis.expanded && (
                      <div className="flex items-baseline justify-between gap-2 rounded-lg bg-slate-900/75 px-2 py-1">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400">Expanded</span>
                        <span className="font-mono text-[11px] text-slate-200">{analysis.expanded}</span>
                      </div>
                    )}
                    {analysis.factored && (
                      <div className="flex items-baseline justify-between gap-2 rounded-lg bg-slate-900/75 px-2 py-1">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400">Factored</span>
                        <span className="font-mono text-[11px] text-slate-200">{analysis.factored}</span>
                      </div>
                    )}
                  </div>
                )}

                {analysis.derivatives.length > 0 && (
                  <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-2">
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                      Derivatives
                    </div>
                    <div className="space-y-1 font-mono text-[11px]">
                      {analysis.derivatives.map((d) => (
                        <div key={d.label} className="flex items-center justify-between gap-2 text-slate-200">
                          <span className="text-slate-400">{d.label}</span>
                          <span className="text-amber-200">{d.expr}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analysis.integral && (
                  <div className="flex items-baseline justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-2 py-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-300">Integral</span>
                    <span className="font-mono text-[11px] text-emerald-200">{analysis.integral}</span>
                  </div>
                )}

                {analysis.solutions.length > 0 && (
                  <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-2">
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                      Solutions &amp; Critical Points
                    </div>
                    <div className="space-y-1 font-mono text-[11px] text-sky-100">
                      {analysis.solutions.map((sol) => (
                        <div key={sol}>{sol}</div>
                      ))}
                    </div>
                  </div>
                )}

                {ruleSteps.length > 0 ? (
                  <div className="rounded-xl border border-indigo-500/25 bg-slate-900/65 p-2" data-formula-rule-steps="true">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                        Rule-by-Rule Solution Steps
                      </span>
                      <span className="text-[10px] text-slate-400">{ruleSteps.length} steps</span>
                    </div>
                    <div className="space-y-1.5">
                      {visibleRuleSteps.map((rs, idx) => (
                        <div key={`${rs.rule}-${idx}`} className="rounded-lg border border-slate-800/90 bg-slate-950/75 px-2 py-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded bg-indigo-500/20 border border-indigo-500/35 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                              {idx + 1}. {rs.rule}
                            </span>
                          </div>
                          <div className="mt-1 text-[11px] leading-snug text-slate-300">{rs.detail}</div>
                          <div className="mt-1 font-mono text-[11px] text-cyan-200 break-words">{rs.expression}</div>
                        </div>
                      ))}
                    </div>
                    {ruleSteps.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setShowAllSteps((prev) => !prev)}
                        className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-300 hover:text-indigo-200"
                      >
                        {showAllSteps ? (
                          <>
                            <ChevronUp className="h-3 w-3" />
                            <span>Show fewer steps</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3" />
                            <span>Show all {ruleSteps.length} steps</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ) : (
                  analysis.steps.length > 0 && (
                    <div className="rounded-xl border border-slate-800/75 bg-slate-900/50 p-2">
                      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Step-by-Step
                      </div>
                      <ol className="list-decimal list-inside space-y-1 text-[11px] leading-snug text-slate-300">
                        {analysis.steps.map((st, idx) => (
                          <li key={idx}>{st}</li>
                        ))}
                      </ol>
                    </div>
                  )
                )}

                {analysis.variables.length > 0 && analysis.variables.length <= 4 && (
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/25 p-2.5">
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                      Plug in Values
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                      {analysis.variables.slice(0, 4).map((v) => (
                        <label key={v} className="flex flex-col gap-0.5 text-[10px] text-slate-300">
                          <span className="font-mono text-indigo-200">{v}</span>
                          <input
                            type="number"
                            step="any"
                            value={varInputs[v] ?? ""}
                            onChange={(ev) => setVarInputs((prev) => ({ ...prev, [v]: ev.target.value }))}
                            data-formula-var={v}
                            className="w-16 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 font-mono text-xs text-white focus:border-indigo-400 focus:outline-none"
                          />
                        </label>
                      ))}
                      <button
                        type="button"
                        disabled={evaluating}
                        onClick={handleEvaluate}
                        className="ml-auto inline-flex items-center gap-1 rounded-lg border border-indigo-400/50 bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-60"
                      >
                        {evaluating && <Loader2 className="h-3 w-3 animate-spin" />}
                        <span>Evaluate</span>
                      </button>
                    </div>
                    {evalError && <div className="mt-1.5 text-[11px] text-amber-300">{evalError}</div>}
                    {analysis.evaluated && !evalError && (
                      <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-950/80 px-2 py-1 font-mono text-xs">
                        <span className="text-slate-400">Result</span>
                        <span className="font-bold text-emerald-300" data-formula-eval-result="true">
                          {analysis.evaluated.numeric}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5 text-xs leading-relaxed text-slate-300">
                {analysis?.error || "Conceptual notation — click Explain Locally or Ask Athena for a guided intuition walkthrough."}
              </div>
            )}

            {(narrating || narration) && (
              <div
                className="mt-2.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-xs"
                data-formula-narration="true"
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    <Cpu className="h-3 w-3" />
                    Local Step Tutor
                  </span>
                  {narration && (
                    <div className="flex items-center gap-1">
                      {narration.verified_by_sympy && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          SymPy Verified
                        </span>
                      )}
                      <span
                        className="rounded bg-slate-900 border border-slate-700 px-1.5 py-0.5 font-mono text-[9px] text-slate-200"
                        data-formula-narration-model="true"
                      >
                        {narration.model_used}
                      </span>
                    </div>
                  )}
                </div>
                {narrating ? (
                  <div className="flex items-center gap-2 py-2 text-[11px] text-slate-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" />
                    <span>Narrating verified steps locally...</span>
                  </div>
                ) : (
                  <div className="text-[11.5px] leading-relaxed text-slate-200">
                    <RichTutorText content={narration?.narration ?? ""} disableFormulaPopovers />
                  </div>
                )}
              </div>
            )}
            </div>

            <div className="mt-3 flex shrink-0 flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-2.5">
              <button
                type="button"
                disabled={narrating}
                onClick={handleExplainLocally}
                data-formula-explain-local="true"
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-60"
              >
                {narrating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Cpu className="h-3 w-3" />}
                <span>Explain Locally</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  const prompt = `Walk me through this formula step by step with intuition and what each variable represents: ${cleanRaw}`;
                  if (onAskCoach) {
                    onAskCoach(cleanRaw, prompt);
                    return;
                  }
                  openAthena({
                    factoryId: targetFid,
                    topic: cleanRaw,
                    prompt,
                    contextText: `Formula: ${cleanRaw}${
                      analysis?.simplified ? `\nSimplified: ${analysis.simplified}` : ""
                    }`,
                    revealAnswer: true,
                  });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <Sparkles className="h-3 w-3" />
                <span>Ask Athena</span>
              </button>

              {activeFactoryId !== "mathlab" && (
                <button
                  type="button"
                  data-formula-open-mathlab="true"
                  onClick={() => {
                    try {
                      window.sessionStorage.setItem("cogworks_pending_mathlab_formula_v1", cleanRaw);
                    } catch {
                      // ignore storage errors
                    }
                    window.dispatchEvent(new CustomEvent("cogworks:mathlab-load", { detail: { formula: cleanRaw } }));
                    setOpen(false);
                    launchFactory("mathlab", false, "workbench");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
                >
                  <LineChart className="h-3 w-3" />
                  <span>Graph</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyLatex}
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 hover:border-slate-600 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy LaTeX</span>
                  </>
                )}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
