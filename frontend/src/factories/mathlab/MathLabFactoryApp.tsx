import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookmarkPlus,
  BookOpen,
  Calculator,
  ChevronDown,
  FolderOpen,
  Hand,
  Loader2,
  MessageSquare,
  MousePointer,
  Play,
  Plus,
  RotateCcw,
  Sigma,
  SlidersHorizontal,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { useFactoryTab } from "../../core/navigation";
import type {
  FactoryInfo,
  MathLabPlotResult,
  MathLabPreset,
  MathLabWorksheet,
  MathNarrateResponse,
} from "../../core/types";
import { FormulaGraphCanvas } from "./components/FormulaGraphCanvas";
import { MathText } from "./components/MathFormatPreview";
import { MathKeypadBar } from "./components/MathKeypadBar";
import { SolverResultsPanel } from "./components/SolverResultsPanel";

type MathLabTab = "workbench" | "saved" | "coach";
type InputTarget = "primary" | number;

const VALID_TABS: MathLabTab[] = ["workbench", "saved", "coach"];
const TAB_LABELS: Record<MathLabTab, string> = {
  workbench: "Graph & Symbolic Solver",
  saved: "Saved Worksheets",
  coach: "Math Coach",
};

const DEFAULT_FORMULA = "f(x) = x^3 - 3x";
const DEFAULT_BOUNDS = { xMin: -3.5, xMax: 3.5, yMin: -6, yMax: 6 };
const CURVE_DOT_COLORS = ["#a78bfa", "#34d399", "#fb7185", "#fbbf24"];
const CURVE_NAMES = ["g(x)", "h(x)", "p(x)", "q(x)"];

export function MathLabFactoryApp({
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
  const [activeTab, setActiveTab] = useFactoryTab<MathLabTab>({
    factoryId: "mathlab",
    validTabs: VALID_TABS,
    defaultTab: "workbench",
    initialTab,
    tabLabels: TAB_LABELS,
    onGoHome,
  });

  const [presets, setPresets] = useState<MathLabPreset[]>([]);
  const [worksheets, setWorksheets] = useState<MathLabWorksheet[]>([]);

  const [formula, setFormula] = useState(DEFAULT_FORMULA);
  const [extraFormulas, setExtraFormulas] = useState<string[]>([]);
  const [paramValues, setParamValues] = useState<Record<string, number>>({});

  const [xMin, setXMin] = useState(DEFAULT_BOUNDS.xMin);
  const [xMax, setXMax] = useState(DEFAULT_BOUNDS.xMax);
  const [yMin, setYMin] = useState(DEFAULT_BOUNDS.yMin);
  const [yMax, setYMax] = useState(DEFAULT_BOUNDS.yMax);
  const [autoY, setAutoY] = useState(true);

  const [showDerivative, setShowDerivative] = useState(false);
  const [showGradientVectors, setShowGradientVectors] = useState(true);
  const [interactionMode, setInteractionMode] = useState<"inspect" | "pan">("inspect");

  const [keypadExpanded, setKeypadExpanded] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [boundsOpen, setBoundsOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);

  const [result, setResult] = useState<MathLabPlotResult | null>(null);
  const [busy, setBusy] = useState(false);

  // Plug-in variable evaluator
  const [varInputs, setVarInputs] = useState<Record<string, string>>({ x: "2" });
  const [evalOutput, setEvalOutput] = useState<string | null>(null);

  // Local Step Tutor narration
  const [narration, setNarration] = useState<MathNarrateResponse | null>(null);
  const [narrating, setNarrating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Save worksheet controls
  const [wsTitle, setWsTitle] = useState("");
  const [saveMsg, setSaveMsg] = useState("");

  // Focus & async race refs
  const primaryInputRef = useRef<HTMLInputElement | null>(null);
  const extraInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const activeTargetRef = useRef<InputTarget>("primary");
  const examplesRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef(0);
  const hydratedRef = useRef(false);

  // Close Examples drawer on outside click or Escape
  useEffect(() => {
    if (!examplesOpen) return;
    const onDown = (e: MouseEvent) => {
      if (examplesRef.current && !examplesRef.current.contains(e.target as Node)) {
        setExamplesOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExamplesOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [examplesOpen]);

  const runPlot = useCallback(
    async (
      targetFormula: string,
      bounds: { xMin: number; xMax: number; yMin: number; yMax: number },
      targetParams: Record<string, number>,
      targetExtras: string[]
    ) => {
      const cleaned = targetFormula.trim();
      if (!cleaned) return;
      const seq = ++requestSeqRef.current;
      setBusy(true);
      setEvalOutput(null);
      try {
        const res = await cogworksApi.plotMathLabFormula({
          formula: cleaned,
          x_min: bounds.xMin,
          x_max: bounds.xMax,
          y_min: bounds.yMin,
          y_max: bounds.yMax,
          params: targetParams,
          extra_formulas: targetExtras.map((s) => s.trim()).filter(Boolean),
        });
        if (seq !== requestSeqRef.current) return;
        setResult(res);

        // Seed any new slider parameters without overwriting existing ones
        const detectedParams = res.plot.parameters || [];
        if (detectedParams.length > 0) {
          setParamValues((prev) => {
            const next = { ...prev };
            let changed = false;
            for (const p of detectedParams) {
              if (next[p.name] === undefined) {
                next[p.name] = p.value;
                changed = true;
              }
            }
            return changed ? next : prev;
          });
        }

        if (res.analysis.variables.length) {
          const init: Record<string, string> = {};
          res.analysis.variables.slice(0, 4).forEach((v, idx) => {
            init[v] = idx === 0 ? "2" : "1";
          });
          setVarInputs(init);
        }
      } finally {
        if (seq === requestSeqRef.current) setBusy(false);
      }
    },
    []
  );

  // Initial load + deep links from Codex FormulaPopover
  useEffect(() => {
    cogworksApi.getMathLabPresets().then(setPresets);
    cogworksApi.listMathLabWorksheets().then(setWorksheets);

    let initialFormula = DEFAULT_FORMULA;
    let initBounds = { ...DEFAULT_BOUNDS };
    try {
      const pending = window.sessionStorage.getItem("cogworks_pending_mathlab_formula_v1");
      if (pending && pending.trim()) {
        window.sessionStorage.removeItem("cogworks_pending_mathlab_formula_v1");
        initialFormula = pending.trim();
        initBounds = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
        setFormula(initialFormula);
        setXMin(initBounds.xMin);
        setXMax(initBounds.xMax);
        setYMin(initBounds.yMin);
        setYMax(initBounds.yMax);
      }
    } catch {
      // ignore storage errors
    }
    hydratedRef.current = true;
    runPlot(initialFormula, initBounds, {}, []);

    const onMathLoad = (ev: Event) => {
      const f = (ev as CustomEvent<{ formula?: string }>).detail?.formula?.trim();
      if (f) {
        try {
          window.sessionStorage.removeItem("cogworks_pending_mathlab_formula_v1");
        } catch {
          // ignore storage errors
        }
        setFormula(f);
        setExtraFormulas([]);
        setParamValues({});
        setNarration(null);
        setCopied(false);
        const nextBounds = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
        setXMin(nextBounds.xMin);
        setXMax(nextBounds.xMax);
        setYMin(nextBounds.yMin);
        setYMax(nextBounds.yMax);
        setAutoY(true);
        setActiveTab("workbench");
        runPlot(f, nextBounds, {}, []);
      }
    };
    window.addEventListener("cogworks:mathlab-load", onMathLoad);
    return () => window.removeEventListener("cogworks:mathlab-load", onMathLoad);
  }, [runPlot, setActiveTab]);

  // Debounced auto-plot when formula text, extra curves, or bounds change
  const extraKey = extraFormulas.join("\u0001");
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (!formula.trim()) return;
    setCopied(false);
    const timer = window.setTimeout(() => {
      setNarration(null);
      runPlot(formula, { xMin, xMax, yMin, yMax }, paramValues, extraFormulas);
    }, 340);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formula, extraKey, xMin, xMax, yMin, yMax]);

  // Faster throttled re-plot when dragging parameter sliders
  const paramKey = JSON.stringify(paramValues);
  useEffect(() => {
    if (!hydratedRef.current) return;
    if (!formula.trim() || Object.keys(paramValues).length === 0) return;
    const timer = window.setTimeout(() => {
      runPlot(formula, { xMin, xMax, yMin, yMax }, paramValues, extraFormulas);
    }, 90);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramKey]);

  const handleApplyPreset = (p: MathLabPreset) => {
    const nextParams = p.params ? { ...p.params } : {};
    const nextExtras = p.extra_formulas ? [...p.extra_formulas] : [];
    setFormula(p.formula);
    setExtraFormulas(nextExtras);
    setParamValues(nextParams);
    setXMin(p.x_min);
    setXMax(p.x_max);
    setYMin(p.y_min);
    setYMax(p.y_max);
    setAutoY(true);
    setWsTitle(p.title);
    setNarration(null);
    setCopied(false);
    setExamplesOpen(false);
    runPlot(p.formula, { xMin: p.x_min, xMax: p.x_max, yMin: p.y_min, yMax: p.y_max }, nextParams, nextExtras);
  };

  // Keypad insertion into active input while keeping cursor intact
  const getActiveInputMeta = (): {
    el: HTMLInputElement | null;
    value: string;
    apply: (next: string) => void;
  } => {
    const target = activeTargetRef.current;
    if (typeof target === "number" && target >= 0 && target < extraFormulas.length) {
      return {
        el: extraInputRefs.current[target] ?? null,
        value: extraFormulas[target] ?? "",
        apply: (next) =>
          setExtraFormulas((prev) => prev.map((item, idx) => (idx === target ? next : item))),
      };
    }
    return {
      el: primaryInputRef.current,
      value: formula,
      apply: (next) => setFormula(next),
    };
  };

  const handleKeypadInsert = (token: string, cursorBackOffset = 0) => {
    const { el, value, apply } = getActiveInputMeta();
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + token + value.slice(end);
    apply(next);
    const caret = start + token.length - cursorBackOffset;
    window.requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(caret, caret);
      }
    });
  };

  const handleKeypadBackspace = () => {
    const { el, value, apply } = getActiveInputMeta();
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    if (start === 0 && end === 0) return;
    const next = start !== end ? value.slice(0, start) + value.slice(end) : value.slice(0, start - 1) + value.slice(end);
    const caret = start !== end ? start : Math.max(0, start - 1);
    apply(next);
    window.requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(caret, caret);
      }
    });
  };

  const handleKeypadClear = () => {
    const { el, apply } = getActiveInputMeta();
    apply("");
    window.requestAnimationFrame(() => el?.focus());
  };

  const handleZoom = (factor: number) => {
    const cx = (xMin + xMax) / 2;
    const halfX = Math.max(0.5, ((xMax - xMin) / 2) * factor);
    const cy = (yMin + yMax) / 2;
    const halfY = Math.max(0.5, ((yMax - yMin) / 2) * factor);
    setXMin(Number((cx - halfX).toFixed(2)));
    setXMax(Number((cx + halfX).toFixed(2)));
    setYMin(Number((cy - halfY).toFixed(2)));
    setYMax(Number((cy + halfY).toFixed(2)));
  };

  const handleResetView = () => {
    if (result?.plot.mode === "2d") {
      setXMin(-6);
      setXMax(6);
      setYMin(-6);
      setYMax(6);
    } else {
      setXMin(DEFAULT_BOUNDS.xMin);
      setXMax(DEFAULT_BOUNDS.xMax);
      setYMin(DEFAULT_BOUNDS.yMin);
      setYMax(DEFAULT_BOUNDS.yMax);
      setAutoY(true);
    }
  };

  const handlePanBounds = (dxWorld: number, dyWorld: number) => {
    setXMin((v) => Number((v + dxWorld).toFixed(2)));
    setXMax((v) => Number((v + dxWorld).toFixed(2)));
    if (result?.plot.mode === "2d" || !autoY) {
      setYMin((v) => Number((v + dyWorld).toFixed(2)));
      setYMax((v) => Number((v + dyWorld).toFixed(2)));
    }
  };

  const handleAddExtraCurve = () => {
    if (extraFormulas.length >= 3) return;
    const nextIdx = extraFormulas.length;
    const name = CURVE_NAMES[nextIdx] || `g${nextIdx + 1}(x)`;
    const starter = `${name} = `;
    setExtraFormulas((prev) => [...prev, starter]);
    activeTargetRef.current = nextIdx;
    window.requestAnimationFrame(() => {
      const el = extraInputRefs.current[nextIdx];
      if (el) {
        el.focus();
        el.setSelectionRange(starter.length, starter.length);
      }
    });
  };

  const handleEvaluate = async () => {
    if (!result?.analysis.variables.length) return;
    const values: Record<string, number> = {};
    for (const v of result.analysis.variables.slice(0, 4)) {
      const num = Number(varInputs[v]);
      if (Number.isNaN(num) || !Number.isFinite(num)) return;
      values[v] = num;
    }
    const evaluated = await cogworksApi.analyzeFormula({ formula, values });
    setEvalOutput(evaluated.evaluated?.numeric ?? null);
  };

  const handleExplainLocally = async () => {
    setNarrating(true);
    try {
      const nar = await cogworksApi.narrateFormula({ formula, factory_id: "mathlab", prefer_local: true });
      setNarration(nar);
    } finally {
      setNarrating(false);
    }
  };

  const handleSaveWorksheet = async () => {
    const saved = await cogworksApi.saveMathLabWorksheet({
      title: wsTitle.trim() || formula.slice(0, 60),
      formula,
      x_min: xMin,
      x_max: xMax,
      y_min: yMin,
      y_max: yMax,
    });
    setWorksheets((prev) => [saved, ...prev]);
    setSaveOpen(false);
    setSaveMsg(`Saved "${saved.title}"`);
    window.setTimeout(() => setSaveMsg(""), 2400);
  };

  const handleDeleteWorksheet = async (id: number) => {
    await cogworksApi.deleteMathLabWorksheet(id);
    setWorksheets((prev) => prev.filter((w) => w.id !== id));
  };

  const handleCopyLatex = async () => {
    const tex = result?.analysis.normalized_latex || formula;
    await navigator.clipboard.writeText(tex);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const sliderParams = result?.plot.parameters || [];
  const modePill =
    result?.analysis.kind === "calculus_diff"
      ? "Derivative"
      : result?.analysis.kind === "calculus_integral"
      ? "Integral"
      : result?.plot.mode === "2d"
      ? "2D Surface"
      : result?.analysis.kind === "equation"
      ? "Equation"
      : "1D Curve";

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <FactorySwitcher
        factory={factory}
        showHomeButton={showHomeButton}
        onGoHome={onGoHome}
        onStartTour={() => {}}
        onOpenAiSettings={onOpenAiSettings}
      />

      <div className="mx-auto max-w-[1680px] px-3 py-4 sm:px-6 sm:py-5">
        <nav className="mb-4 flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
          {(
            [
              ["workbench", "Graph & Symbolic Solver", <Sigma className="h-4 w-4" />],
              ["saved", `Saved Worksheets (${worksheets.length})`, <FolderOpen className="h-4 w-4" />],
              ["coach", "Math Coach", <MessageSquare className="h-4 w-4" />],
            ] as [MathLabTab, string, React.ReactNode][]
          ).map(([id, lbl, icon]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`touch-manipulation inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition ${
                activeTab === id
                  ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              {icon}
              <span>{lbl}</span>
            </button>
          ))}
        </nav>

        {activeTab === "workbench" && (
          <div className="space-y-4">
            {/* Calm, Tablet-First Formula Card */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 sm:p-4 space-y-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runPlot(formula, { xMin, xMax, yMin, yMax }, paramValues, extraFormulas);
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <div className="relative min-w-[260px] flex-1">
                  <input
                    ref={primaryInputRef}
                    type="text"
                    value={formula}
                    onFocus={() => {
                      activeTargetRef.current = "primary";
                    }}
                    onChange={(e) => setFormula(e.target.value)}
                    data-mathlab-input="true"
                    placeholder="Type f(x) = x^3 - 3x, 2x + 5 = 17, d/dx(sin(x)), or integrate(x^2, x)"
                    className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 pl-3.5 pr-11 font-mono text-base text-white focus:border-cyan-400 focus:outline-none"
                  />
                  {formula && (
                    <button
                      type="button"
                      aria-label="Clear formula"
                      data-mathlab-clear="true"
                      onClick={() => {
                        setFormula("");
                        activeTargetRef.current = "primary";
                        primaryInputRef.current?.focus();
                      }}
                      className="touch-manipulation absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    data-mathlab-run="true"
                    className="touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-500 px-4 text-xs font-bold text-white hover:bg-indigo-400 disabled:opacity-60"
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Solve &amp; Plot
                  </button>

                  {result?.plot.mode !== "2d" && extraFormulas.length < 3 && (
                    <button
                      type="button"
                      onClick={handleAddExtraCurve}
                      data-mathlab-add-curve="true"
                      className="touch-manipulation inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-violet-500/40 bg-violet-500/10 px-3 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
                    >
                      <Plus className="h-4 w-4" />
                      Curve
                    </button>
                  )}

                  {/* Tucked Examples Popover */}
                  <div className="relative" ref={examplesRef}>
                    <button
                      type="button"
                      onClick={() => setExamplesOpen((v) => !v)}
                      data-mathlab-examples-toggle="true"
                      className={`touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                        examplesOpen
                          ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-100"
                          : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500"
                      }`}
                    >
                      <BookOpen className="h-4 w-4 text-cyan-300" />
                      Examples
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>

                    {examplesOpen && (
                      <div
                        className="absolute right-0 top-[calc(100%+8px)] z-40 w-[330px] sm:w-[390px] rounded-2xl border border-slate-700 bg-[#0b1120] p-2.5 shadow-2xl space-y-1.5"
                        data-mathlab-examples-menu="true"
                      >
                        <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Starter Formulas (1D, Sliders, Intersections &amp; 2D)
                        </div>
                        {presets.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleApplyPreset(p)}
                            data-mathlab-preset={p.id}
                            className={`w-full rounded-xl border p-2.5 text-left transition ${
                              formula.trim() === p.formula.trim()
                                ? "border-indigo-500/60 bg-indigo-500/15"
                                : "border-slate-800 bg-slate-950/80 hover:border-slate-600"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white">{p.title}</span>
                              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                                {p.tag}
                              </span>
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-cyan-200">{p.formula}</div>
                            <div className="mt-0.5 text-[11px] text-slate-400">{p.note}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (saveOpen) handleSaveWorksheet();
                      else setSaveOpen(true);
                    }}
                    className="touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-200 hover:border-indigo-400"
                  >
                    <BookmarkPlus className="h-4 w-4 text-indigo-300" />
                    {saveMsg || "Save"}
                  </button>
                </div>
              </form>

              {/* Inline Save title row when clicked */}
              {saveOpen && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-500/35 bg-indigo-950/20 p-2.5">
                  <input
                    type="text"
                    value={wsTitle}
                    onChange={(e) => setWsTitle(e.target.value)}
                    placeholder="Optional worksheet title..."
                    className="min-h-[40px] flex-1 min-w-[180px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white focus:border-indigo-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveWorksheet}
                    className="touch-manipulation min-h-[40px] rounded-lg bg-indigo-500 px-3 text-xs font-bold text-white hover:bg-indigo-400"
                  >
                    Save to Worksheets
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaveOpen(false)}
                    className="touch-manipulation min-h-[40px] rounded-lg border border-slate-700 px-2.5 text-xs text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Live Formatted Preview + Detected Mode */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-300" data-mathlab-preview="true">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Preview:</span>
                  {formula.trim() ? (
                    <MathText expr={formula} className="text-sm text-cyan-200" />
                  ) : (
                    <span className="text-slate-500 italic">Waiting for expression...</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    {modePill}
                  </span>
                  {sliderParams.length > 0 && (
                    <span className="rounded-md border border-violet-500/40 bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                      {sliderParams.length} Slider{sliderParams.length > 1 ? "s" : ""} Active
                    </span>
                  )}
                  {(result?.plot.intersections || []).length > 0 && (
                    <span className="rounded-md border border-yellow-400/40 bg-yellow-500/10 px-2 py-0.5 text-[10px] font-bold text-yellow-200">
                      {(result?.plot.intersections || []).length} Intersection
                      {(result?.plot.intersections || []).length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>

              {/* Extra Comparison Curves */}
              {extraFormulas.length > 0 && (
                <div className="space-y-2 pt-1" data-mathlab-extra-curves="true">
                  {extraFormulas.map((ef, idx) => {
                    const seriesErr = result?.plot.extra_series?.[idx]?.error;
                    return (
                      <div key={idx} className="flex flex-wrap items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: CURVE_DOT_COLORS[idx % CURVE_DOT_COLORS.length] }}
                        />
                        <input
                          ref={(el) => {
                            extraInputRefs.current[idx] = el;
                          }}
                          type="text"
                          value={ef}
                          onFocus={() => {
                            activeTargetRef.current = idx;
                          }}
                          onChange={(e) => {
                            const val = e.target.value;
                            setExtraFormulas((prev) => prev.map((item, i) => (i === idx ? val : item)));
                          }}
                          data-mathlab-extra-input={idx}
                          placeholder={`Comparison curve ${CURVE_NAMES[idx] || "g(x)"} = x + 1`}
                          className="min-h-[44px] flex-1 min-w-[220px] rounded-xl border border-slate-700 bg-slate-950 px-3 font-mono text-sm text-white focus:border-violet-400 focus:outline-none"
                        />
                        {seriesErr && <span className="text-[11px] text-amber-300">{seriesErr}</span>}
                        <button
                          type="button"
                          aria-label="Remove comparison curve"
                          onClick={() => {
                            setExtraFormulas((prev) => prev.filter((_, i) => i !== idx));
                            activeTargetRef.current = "primary";
                          }}
                          className="touch-manipulation inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:border-rose-500/50 hover:text-rose-200"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Compact Always-Available Quick Math Keypad */}
              <MathKeypadBar
                expanded={keypadExpanded}
                onToggleExpand={() => setKeypadExpanded((v) => !v)}
                onInsert={handleKeypadInsert}
                onBackspace={handleKeypadBackspace}
                onClear={handleKeypadClear}
              />

              {/* Live Parameter Sliders (auto-detected from symbolic parameters like a, b, k, m) */}
              {sliderParams.length > 0 && (
                <div
                  className="rounded-xl border border-violet-500/30 bg-violet-950/15 p-3 space-y-2.5"
                  data-mathlab-sliders="true"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Live Parameters
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {sliderParams.map((spMeta) => {
                      const val = paramValues[spMeta.name] ?? spMeta.value;
                      return (
                        <div
                          key={spMeta.name}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/85 px-3 py-2"
                        >
                          <span className="font-mono text-sm font-bold text-violet-200 w-6">{spMeta.name}</span>
                          <button
                            type="button"
                            aria-label={`Decrease ${spMeta.name}`}
                            onClick={() =>
                              setParamValues((prev) => ({
                                ...prev,
                                [spMeta.name]: Number((val - 0.5).toFixed(2)),
                              }))
                            }
                            className="touch-manipulation min-h-[40px] min-w-[40px] rounded-lg border border-slate-700 bg-slate-900 font-mono text-sm font-bold text-slate-200 hover:border-violet-400"
                          >
                            −
                          </button>
                          <input
                            type="range"
                            min={spMeta.min}
                            max={spMeta.max}
                            step={spMeta.step}
                            value={val}
                            onChange={(e) =>
                              setParamValues((prev) => ({
                                ...prev,
                                [spMeta.name]: Number(e.target.value),
                              }))
                            }
                            data-mathlab-slider={spMeta.name}
                            className="h-8 flex-1 accent-violet-400 cursor-pointer"
                          />
                          <button
                            type="button"
                            aria-label={`Increase ${spMeta.name}`}
                            onClick={() =>
                              setParamValues((prev) => ({
                                ...prev,
                                [spMeta.name]: Number((val + 0.5).toFixed(2)),
                              }))
                            }
                            className="touch-manipulation min-h-[40px] min-w-[40px] rounded-lg border border-slate-700 bg-slate-900 font-mono text-sm font-bold text-slate-200 hover:border-violet-400"
                          >
                            +
                          </button>
                          <span className="min-w-[44px] text-right font-mono text-xs font-bold text-white">
                            {val.toFixed(1)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Split Graph + Tabbed Symbolic Results */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              {/* Left Plot Column */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 sm:p-4 space-y-3 xl:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    <Calculator className="h-4 w-4" />
                    {result?.plot.mode === "2d" ? "2D Contour & Gradient" : "Interactive Graph"}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {/* Inspect vs Pan toggle */}
                    <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5">
                      <button
                        type="button"
                        onClick={() => setInteractionMode("inspect")}
                        className={`touch-manipulation inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                          interactionMode === "inspect" ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400"
                        }`}
                      >
                        <MousePointer className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                      <button
                        type="button"
                        onClick={() => setInteractionMode("pan")}
                        className={`touch-manipulation inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                          interactionMode === "pan" ? "bg-indigo-500/25 text-indigo-100" : "text-slate-400"
                        }`}
                      >
                        <Hand className="h-3.5 w-3.5" />
                        Pan
                      </button>
                    </div>

                    <button
                      type="button"
                      aria-label="Zoom out"
                      onClick={() => handleZoom(1.4)}
                      className="touch-manipulation inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-400"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Zoom in"
                      onClick={() => handleZoom(0.7)}
                      className="touch-manipulation inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-400"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Reset view"
                      onClick={handleResetView}
                      className="touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>

                    {result?.plot.mode === "1d" && (
                      <button
                        type="button"
                        onClick={() => setShowDerivative((v) => !v)}
                        className={`touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
                          showDerivative
                            ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                            : "border-slate-700 bg-slate-950 text-slate-300"
                        }`}
                      >
                        f&apos;(x)
                      </button>
                    )}

                    {result?.plot.mode === "2d" && (
                      <button
                        type="button"
                        onClick={() => setShowGradientVectors((v) => !v)}
                        className={`touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
                          showGradientVectors
                            ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
                            : "border-slate-700 bg-slate-950 text-slate-300"
                        }`}
                      >
                        −∇f Vectors
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setBoundsOpen((v) => !v)}
                      data-mathlab-bounds-toggle="true"
                      className={`touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
                        boundsOpen
                          ? "border-indigo-400/50 bg-indigo-500/15 text-indigo-100"
                          : "border-slate-700 bg-slate-950 text-slate-300"
                      }`}
                    >
                      Bounds
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <FormulaGraphCanvas
                  plot={result?.plot ?? null}
                  showDerivative={showDerivative}
                  showGradientVectors={showGradientVectors}
                  autoY={autoY}
                  interactionMode={interactionMode}
                  onPanBounds={handlePanBounds}
                />

                {/* Collapsible Touch-Friendly Window Bounds */}
                {boundsOpen && (
                  <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/75 p-3" data-mathlab-bounds="true">
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono text-xs">
                      {[
                        ["x min", xMin, setXMin, false],
                        ["x max", xMax, setXMax, false],
                        ["y min", yMin, setYMin, result?.plot.mode !== "2d" && autoY],
                        ["y max", yMax, setYMax, result?.plot.mode !== "2d" && autoY],
                      ].map(([lbl, val, setter, disabled]) => (
                        <label
                          key={String(lbl)}
                          className={`flex min-h-[44px] items-center justify-between rounded-xl border px-3 ${
                            disabled ? "border-slate-800/60 bg-slate-900/40 opacity-55" : "border-slate-700 bg-slate-950"
                          }`}
                        >
                          <span className="text-slate-400">{String(lbl)}</span>
                          <input
                            type="number"
                            step="0.5"
                            disabled={Boolean(disabled)}
                            value={Number(val)}
                            onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                            className="w-16 bg-transparent text-right text-sm text-white focus:outline-none"
                          />
                        </label>
                      ))}
                    </div>
                    {result?.plot.mode !== "2d" && (
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Auto-fit vertical y range around plotted curves</span>
                        <button
                          type="button"
                          onClick={() => setAutoY((v) => !v)}
                          className={`touch-manipulation min-h-[36px] rounded-lg border px-3 font-semibold ${
                            autoY
                              ? "border-cyan-500/45 bg-cyan-500/15 text-cyan-200"
                              : "border-slate-700 bg-slate-900 text-slate-300"
                          }`}
                        >
                          Auto Y: {autoY ? "On" : "Off"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Tabbed Symbolic Results Column */}
              <div className="xl:col-span-5">
                <SolverResultsPanel
                  result={result}
                  varInputs={varInputs}
                  onChangeVarInput={(v, val) => setVarInputs((prev) => ({ ...prev, [v]: val }))}
                  onEvaluate={handleEvaluate}
                  evalOutput={evalOutput}
                  narration={narration}
                  narrating={narrating}
                  onExplainLocally={handleExplainLocally}
                  copied={copied}
                  onCopyLatex={handleCopyLatex}
                  onApplyExampleFormula={(ex) => {
                    setFormula(ex);
                    setExtraFormulas([]);
                    setParamValues({});
                    setNarration(null);
                  }}
                  onOpenCoach={() => setActiveTab("coach")}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "saved" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {worksheets.map((ws) => (
              <div key={ws.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm text-white">{ws.title}</div>
                  <button
                    type="button"
                    aria-label="Delete worksheet"
                    onClick={() => handleDeleteWorksheet(ws.id)}
                    className="touch-manipulation inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="rounded-xl bg-slate-950 px-3 py-2 text-xs text-cyan-200">
                  <MathText expr={ws.formula} />
                </div>
                <div className="flex justify-between items-center pt-1 text-xs">
                  <span className="text-slate-400 font-mono">
                    x ∈ [{ws.x_min}, {ws.x_max}]
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFormula(ws.formula);
                      setExtraFormulas([]);
                      setParamValues({});
                      setXMin(ws.x_min);
                      setXMax(ws.x_max);
                      setYMin(ws.y_min);
                      setYMax(ws.y_max);
                      runPlot(ws.formula, { xMin: ws.x_min, xMax: ws.x_max, yMin: ws.y_min, yMax: ws.y_max }, {}, []);
                      setActiveTab("workbench");
                    }}
                    className="touch-manipulation min-h-[38px] rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-3 font-semibold text-indigo-200 hover:bg-indigo-500/25"
                  >
                    Open &amp; Plot →
                  </button>
                </div>
              </div>
            ))}
            {worksheets.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-800 p-10 text-center text-xs text-slate-400">
                No saved worksheets yet. Click <strong>Save</strong> on any formula in the Workbench!
              </div>
            )}
          </div>
        )}

        {activeTab === "coach" && (
          <div className="max-w-4xl">
            <SocraticTutorPanel
              factoryId="mathlab"
              contextKey="mathlab-general"
              topic={`Formula Lab: ${formula}`}
              contextText={`Working interactively with formula ${formula} over x in [${xMin}, ${xMax}], y in [${yMin}, ${yMax}].`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
