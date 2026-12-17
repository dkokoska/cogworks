import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  BookmarkPlus,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Download,
  FolderOpen,
  Hand,
  Layers,
  Loader2,
  MessageSquare,
  MessageSquareQuote,
  MousePointer,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sigma,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { GuidedTour, MATHLAB_TOUR_STEPS } from "../../core/components/GuidedTour";
import { selectPendingCodexChapter } from "../../core/components/LoreCodexTab";
import { SocraticTutorPanel } from "../../core/components/SocraticTutorPanel";
import { folderTabClass } from "../../core/components/StudioTabs";
import { useFactoryTab, useNavigation } from "../../core/navigation";
import { handoffToFeynman } from "../../core/thinkingHandoffs";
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
import {
  buildMathCoachContextText,
  buildMathCoachStarters,
  computeShadedIntegral,
  filterMathLabWorksheets,
  filterPresetsByTag,
  getCodexChaptersForFactory,
  getPresetCategories,
  inferDefaultLoreStudioForFormula,
} from "./helpers";

type MathLabTab = "workbench" | "saved" | "coach";
type InputTarget = "primary" | number;

const VALID_TABS: MathLabTab[] = ["workbench", "saved", "coach"];
const TAB_LABELS: Record<MathLabTab, string> = {
  workbench: "Graph & Symbolic Solver",
  saved: "Saved Worksheets",
  coach: "Athena · Math",
};

const DEFAULT_FORMULA = "f(x) = x^3 - 3x";
const DEFAULT_BOUNDS = { xMin: -3.5, xMax: 3.5, yMin: -6, yMax: 6 };
const CURVE_DOT_COLORS = ["#a78bfa", "#34d399", "#fb7185", "#fbbf24"];
const CURVE_NAMES = ["g(x)", "h(x)", "p(x)", "q(x)"];

interface ActionBanner {
  kind: "success" | "error";
  text: string;
  jumpLabel?: string;
  onJump?: () => void;
}

export function MathLabFactoryApp({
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
  const [animatingParam, setAnimatingParam] = useState<string | null>(null);

  const [xMin, setXMin] = useState(DEFAULT_BOUNDS.xMin);
  const [xMax, setXMax] = useState(DEFAULT_BOUNDS.xMax);
  const [yMin, setYMin] = useState(DEFAULT_BOUNDS.yMin);
  const [yMax, setYMax] = useState(DEFAULT_BOUNDS.yMax);
  const [autoY, setAutoY] = useState(true);

  const [showDerivative, setShowDerivative] = useState(false);
  const [showTangent, setShowTangent] = useState(false);
  const [showIntegral, setShowIntegral] = useState(false);
  const [integralA, setIntegralA] = useState(-1.5);
  const [integralB, setIntegralB] = useState(1.5);
  const [showGradientVectors, setShowGradientVectors] = useState(true);
  const [interactionMode, setInteractionMode] = useState<"inspect" | "pan">("inspect");

  const [keypadExpanded, setKeypadExpanded] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [presetCategory, setPresetCategory] = useState("All");
  const [routeOpen, setRouteOpen] = useState(false);
  const [boundsOpen, setBoundsOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);

  const [result, setResult] = useState<MathLabPlotResult | null>(null);
  const [busy, setBusy] = useState(false);

  // Plug-in variable evaluator
  const [varInputs, setVarInputs] = useState<Record<string, string>>({ x: "2" });
  const [evalOutput, setEvalOutput] = useState<string | null>(null);

  // Local Step Tutor narration & banner
  const [narration, setNarration] = useState<MathNarrateResponse | null>(null);
  const [narrating, setNarrating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [banner, setBanner] = useState<ActionBanner | null>(null);

  // Cross-studio routing state
  const [routeFactoryId, setRouteFactoryId] = useState("calculus");
  const [routeChapterId, setRouteChapterId] = useState("calculus-ch-0");
  const [routeBusy, setRouteBusy] = useState<"none" | "codex" | "srs">("none");

  // Save & Saved Worksheets controls
  const [wsTitle, setWsTitle] = useState("");
  const [wsNotes, setWsNotes] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [wsSearch, setWsSearch] = useState("");
  const [editingWsId, setEditingWsId] = useState<number | null>(null);
  const [editWsTitle, setEditWsTitle] = useState("");
  const [editWsNotes, setEditWsNotes] = useState("");

  // Math Coach & Guided Tour
  const [coachPrompt, setCoachPrompt] = useState("");
  const [tourStep, setTourStep] = useState<number | null>(initialTour ? 0 : null);

  // Focus & async race refs
  const primaryInputRef = useRef<HTMLInputElement | null>(null);
  const extraInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const activeTargetRef = useRef<InputTarget>("primary");
  const examplesRef = useRef<HTMLDivElement | null>(null);
  const routeRef = useRef<HTMLDivElement | null>(null);
  const plotCanvasElRef = useRef<HTMLCanvasElement | null>(null);
  const animDirRef = useRef<number>(1);
  const requestSeqRef = useRef(0);
  const hydratedRef = useRef(false);

  const loreFactories = useMemo(
    () => factories.filter((f) => (f.wing || "lore") === "lore"),
    [factories]
  );

  const presetCategories = useMemo(() => getPresetCategories(presets), [presets]);
  const filteredPresets = useMemo(
    () => filterPresetsByTag(presets, presetCategory),
    [presets, presetCategory]
  );

  const filteredWorksheets = useMemo(
    () => filterMathLabWorksheets(worksheets, wsSearch),
    [worksheets, wsSearch]
  );

  const chapterOptions = useMemo(
    () => getCodexChaptersForFactory(routeFactoryId),
    [routeFactoryId]
  );

  useEffect(() => {
    if (!chapterOptions.some((c) => c.id === routeChapterId)) {
      setRouteChapterId(chapterOptions[0]?.id || `${routeFactoryId || "calculus"}-ch-0`);
    }
  }, [chapterOptions, routeChapterId, routeFactoryId]);

  // Keep integral bounds inside viewport cleanly
  useEffect(() => {
    if (!showIntegral) return;
    setIntegralA((prev) => Math.max(xMin, Math.min(xMax, prev)));
    setIntegralB((prev) => Math.max(xMin, Math.min(xMax, prev)));
  }, [showIntegral, xMin, xMax]);

  const integralSummary = useMemo(() => {
    if (!showIntegral || result?.plot.mode !== "1d") return null;
    return computeShadedIntegral(result.plot.points, integralA, integralB);
  }, [showIntegral, result, integralA, integralB]);

  const coachContextText = useMemo(
    () =>
      buildMathCoachContextText({
        formula,
        extraFormulas,
        paramValues,
        bounds: { xMin, xMax, yMin, yMax },
        result,
        integralSummary,
      }),
    [formula, extraFormulas, paramValues, xMin, xMax, yMin, yMax, result, integralSummary]
  );

  const coachStarters = useMemo(
    () =>
      buildMathCoachStarters({
        formula,
        result,
        integralSummary,
      }),
    [formula, result, integralSummary]
  );

  // Close Examples / Route popovers on outside click or Escape
  useEffect(() => {
    if (!examplesOpen && !routeOpen) return;
    const onDown = (e: MouseEvent) => {
      if (examplesOpen && examplesRef.current && !examplesRef.current.contains(e.target as Node)) {
        setExamplesOpen(false);
      }
      if (routeOpen && routeRef.current && !routeRef.current.contains(e.target as Node)) {
        setRouteOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExamplesOpen(false);
        setRouteOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [examplesOpen, routeOpen]);

  // Animate active parameter slider smoothly with ping-pong bounce
  const sliderParams = result?.plot.parameters || [];
  useEffect(() => {
    if (!animatingParam || activeTab !== "workbench") return;
    const meta = sliderParams.find((p) => p.name === animatingParam);
    if (!meta) {
      setAnimatingParam(null);
      return;
    }
    const step = Math.max(0.05, Number(((meta.max - meta.min) / 40).toFixed(2)));
    const timer = window.setInterval(() => {
      setParamValues((prev) => {
        const cur = prev[meta.name] ?? meta.value;
        let next = Number((cur + animDirRef.current * step).toFixed(2));
        if (next >= meta.max) {
          next = meta.max;
          animDirRef.current = -1;
        } else if (next <= meta.min) {
          next = meta.min;
          animDirRef.current = 1;
        }
        return { ...prev, [meta.name]: next };
      });
    }, 130);
    return () => window.clearInterval(timer);
  }, [animatingParam, activeTab, sliderParams]);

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

        // Preserve user's typed axis variables while syncing active slider parameter values
        if (res.analysis.variables.length) {
          setVarInputs((prev) => {
            const next: Record<string, string> = {};
            res.analysis.variables.slice(0, 4).forEach((v, idx) => {
              if (targetParams[v] !== undefined) {
                next[v] = String(targetParams[v]);
              } else if (prev[v] !== undefined && prev[v] !== "") {
                next[v] = prev[v];
              } else {
                next[v] = idx === 0 ? "2" : "1";
              }
            });
            return next;
          });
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
        setRouteFactoryId(inferDefaultLoreStudioForFormula(initialFormula));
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
        setAnimatingParam(null);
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
        setRouteFactoryId(inferDefaultLoreStudioForFormula(f));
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

  // Faster throttled re-plot when dragging or animating parameter sliders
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

  const handleTourSelect = (idx: number) => {
    setTourStep(idx);
    const step = MATHLAB_TOUR_STEPS[idx];
    if (step?.action?.tab) {
      setActiveTab(step.action.tab);
    }
  };

  const handleApplyPreset = (p: MathLabPreset) => {
    const nextParams = p.params ? { ...p.params } : {};
    const nextExtras = p.extra_formulas ? [...p.extra_formulas] : [];
    setAnimatingParam(null);
    setFormula(p.formula);
    setExtraFormulas(nextExtras);
    setParamValues(nextParams);
    setXMin(p.x_min);
    setXMax(p.x_max);
    setYMin(p.y_min);
    setYMax(p.y_max);
    setAutoY(true);
    setWsTitle(p.title);
    setWsNotes(p.note || "");
    const span = Math.max(0.5, p.x_max - p.x_min);
    setIntegralA(Number((p.x_min + span * 0.25).toFixed(2)));
    setIntegralB(Number((p.x_min + span * 0.75).toFixed(2)));
    setNarration(null);
    setCopied(false);
    setExamplesOpen(false);
    setRouteFactoryId(inferDefaultLoreStudioForFormula(p.formula, p.tag === "2D Surface" ? "2d" : "1d"));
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
    setAnimatingParam(null);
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

  const handleWheelZoomBounds = useCallback(
    (next: { xMin: number; xMax: number; yMin: number; yMax: number }) => {
      setXMin(next.xMin);
      setXMax(next.xMax);
      setYMin(next.yMin);
      setYMax(next.yMax);
      setAutoY(false);
    },
    []
  );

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
      const raw = varInputs[v];
      const num = raw !== undefined && raw !== "" ? Number(raw) : paramValues[v];
      if (num === undefined || Number.isNaN(num) || !Number.isFinite(num)) return;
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
    const cleanExtras = extraFormulas.map((s) => s.trim()).filter(Boolean);
    const saved = await cogworksApi.saveMathLabWorksheet({
      title: wsTitle.trim() || formula.slice(0, 60),
      formula,
      notes: wsNotes.trim(),
      x_min: xMin,
      x_max: xMax,
      y_min: yMin,
      y_max: yMax,
      extra_formulas: cleanExtras,
      params: paramValues,
    });
    setWorksheets((prev) => [saved, ...prev]);
    setSaveOpen(false);
    setSaveMsg(`Saved "${saved.title}"`);
    window.setTimeout(() => setSaveMsg(""), 2400);
  };

  const handleUpdateWorksheet = async (worksheetId: number) => {
    const updated = await cogworksApi.updateMathLabWorksheet(worksheetId, {
      title: editWsTitle,
      notes: editWsNotes,
    });
    setWorksheets((prev) => prev.map((w) => (w.id === worksheetId ? updated : w)));
    setEditingWsId(null);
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

  const handleDownloadPng = () => {
    const canvas = plotCanvasElRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    const slug = formula.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "graph";
    link.href = url;
    link.download = `cogworks-${slug}.png`;
    link.click();
  };

  const handleToggleIntegral = () => {
    if (!showIntegral) {
      const span = Math.max(0.5, xMax - xMin);
      setIntegralA(Number((xMin + span * 0.25).toFixed(2)));
      setIntegralB(Number((xMin + span * 0.75).toFixed(2)));
    }
    setShowIntegral((v) => !v);
  };

  const handleSendToCodex = async () => {
    if (!formula.trim()) return;
    setRouteBusy("codex");
    try {
      const res = await cogworksApi.sendMathLabToCodex({
        formula: formula.trim(),
        factory_id: routeFactoryId,
        chapter_id: routeChapterId,
        title: wsTitle.trim() || formula.trim(),
        notes: wsNotes.trim(),
        extra_formulas: extraFormulas.map((s) => s.trim()).filter(Boolean),
        params: paramValues,
      });
      const chLabel = chapterOptions.find((c) => c.id === res.chapter_id)?.label || res.chapter_id;
      setRouteOpen(false);
      setBanner({
        kind: "success",
        text: `Saved formula note to ${res.factory_id.toUpperCase()} Codex (${chLabel}).`,
        jumpLabel: "Open Codex",
        onJump: () => {
          selectPendingCodexChapter(res.factory_id, res.chapter_id);
          launchFactory(res.factory_id, false, "codex");
        },
      });
    } catch (err) {
      setBanner({
        kind: "error",
        text: (err as Error).message || "Could not save formula to Codex right now.",
      });
    } finally {
      setRouteBusy("none");
    }
  };

  const handleMintSrs = async () => {
    if (!formula.trim()) return;
    setRouteBusy("srs");
    try {
      const res = await cogworksApi.mintMathLabSrs({
        formula: formula.trim(),
        factory_id: routeFactoryId,
        title: wsTitle.trim() || formula.trim(),
      });
      setRouteOpen(false);
      setBanner({
        kind: "success",
        text: `Minted ${res.minted_now} SM-2 flashcards into ${res.factory_id.toUpperCase()} Proving Grounds.`,
        jumpLabel: "Open Proving Grounds",
        onJump: () => launchFactory(res.factory_id, false, "drills"),
      });
    } catch (err) {
      setBanner({
        kind: "error",
        text: (err as Error).message || "Could not mint flashcards right now.",
      });
    } finally {
      setRouteBusy("none");
    }
  };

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
        onStartTour={() => setTourStep(0)}
        onOpenAiSettings={onOpenAiSettings}
      />

      {tourStep !== null && (
        <GuidedTour
          stepIndex={tourStep}
          steps={MATHLAB_TOUR_STEPS}
          onSelectStep={handleTourSelect}
          onClose={() => setTourStep(null)}
        />
      )}

      <div className="mx-auto max-w-[1680px] px-3 py-4 sm:px-6 sm:py-5">
        <nav className="mb-4 flex flex-wrap items-end gap-1 border-b border-slate-800/90">
          {(
            [
              ["workbench", "Graph & Symbolic Solver", <Sigma className="h-4 w-4" />],
              ["saved", `Saved Worksheets (${worksheets.length})`, <FolderOpen className="h-4 w-4" />],
              ["coach", "Athena · Math", <MessageSquare className="h-4 w-4" />],
            ] as [MathLabTab, string, React.ReactNode][]
          ).map(([id, lbl, icon]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`${folderTabClass(activeTab === id, "indigo")} touch-manipulation`}
            >
              {icon}
              <span>{lbl}</span>
            </button>
          ))}
        </nav>

        {banner && (
          <div
            data-mathlab-banner="true"
            className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
              banner.kind === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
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
                aria-label="Dismiss banner"
                onClick={() => setBanner(null)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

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
                        setAnimatingParam(null);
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

                  {/* Categorized 12-Preset Examples Popover */}
                  <div className="relative" ref={examplesRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setRouteOpen(false);
                        setExamplesOpen((v) => !v);
                      }}
                      data-mathlab-examples-toggle="true"
                      className={`touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                        examplesOpen
                          ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-100"
                          : "border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500"
                      }`}
                    >
                      <BookOpen className="h-4 w-4 text-cyan-300" />
                      Examples ({presets.length || 12})
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>

                    {examplesOpen && (
                      <div
                        className="absolute right-0 top-[calc(100%+8px)] z-40 w-[340px] sm:w-[420px] rounded-2xl border border-slate-700 bg-[#0b1120] p-2.5 shadow-2xl space-y-2"
                        data-mathlab-examples-menu="true"
                      >
                        <div className="flex flex-wrap items-center gap-1 px-1">
                          {presetCategories.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setPresetCategory(cat)}
                              className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                                presetCategory === cat
                                  ? "border border-cyan-500/50 bg-cyan-500/20 text-cyan-200"
                                  : "border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                        <div className="max-h-96 overflow-y-auto space-y-1.5 pr-1">
                          {filteredPresets.map((p) => (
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
                      </div>
                    )}
                  </div>

                  {/* Send / Route Cross-Studio Bridges Popover */}
                  <div className="relative" ref={routeRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setExamplesOpen(false);
                        setRouteOpen((v) => !v);
                      }}
                      data-mathlab-route-toggle="true"
                      className={`touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                        routeOpen
                          ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                          : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
                      }`}
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send / Route
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>

                    {routeOpen && (
                      <div
                        data-mathlab-route-menu="true"
                        className="absolute right-0 top-[calc(100%+8px)] z-40 w-[330px] rounded-2xl border border-slate-700 bg-[#0b1120] p-3 shadow-2xl space-y-3"
                      >
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Target Lore Studio
                          </label>
                          <select
                            aria-label="Target Lore Studio"
                            value={routeFactoryId}
                            onChange={(e) => setRouteFactoryId(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-emerald-400 focus:outline-none"
                          >
                            {loreFactories.map((lf) => (
                              <option key={lf.id} value={lf.id}>
                                {lf.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Teach Back in Feynman */}
                        <button
                          type="button"
                          data-mathlab-feynman-btn="true"
                          onClick={() => {
                            setRouteOpen(false);
                            handoffToFeynman(
                              `Explain the intuition behind: ${formula.trim()}`,
                              routeFactoryId,
                              launchFactory
                            );
                          }}
                          className="flex w-full items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-left text-xs font-bold text-emerald-200 hover:bg-emerald-500/20"
                        >
                          <span className="inline-flex items-center gap-2">
                            <MessageSquareQuote className="h-3.5 w-3.5" />
                            Teach Back in Feynman
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                        {/* Save Formula to Lore Codex */}
                        <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                            <BookOpen className="h-3.5 w-3.5 text-cyan-300" />
                            <span>Save Formula to Lore Codex</span>
                          </div>
                          <select
                            aria-label="Target Codex Chapter"
                            value={routeChapterId}
                            onChange={(e) => setRouteChapterId(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200 focus:border-cyan-400 focus:outline-none"
                          >
                            {chapterOptions.map((ch) => (
                              <option key={ch.id} value={ch.id}>
                                {ch.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={routeBusy !== "none"}
                            data-mathlab-codex-btn="true"
                            onClick={handleSendToCodex}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/45 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-60"
                          >
                            {routeBusy === "codex" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookOpen className="h-3.5 w-3.5" />}
                            <span>Append Codex Note</span>
                          </button>
                        </div>

                        {/* Mint SM-2 Flashcards */}
                        <button
                          type="button"
                          disabled={routeBusy !== "none"}
                          data-mathlab-srs-btn="true"
                          onClick={handleMintSrs}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo-500/45 bg-indigo-500/15 px-3 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-60"
                        >
                          {routeBusy === "srs" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
                          <span>Mint SM-2 Flashcards ({routeFactoryId.toUpperCase()})</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (saveOpen) handleSaveWorksheet();
                      else setSaveOpen(true);
                    }}
                    data-mathlab-save-btn="true"
                    className="touch-manipulation inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-slate-200 hover:border-indigo-400"
                  >
                    <BookmarkPlus className="h-4 w-4 text-indigo-300" />
                    {saveMsg || "Save"}
                  </button>
                </div>
              </form>

              {/* Inline Save title & notes row when clicked */}
              {saveOpen && (
                <div className="space-y-2 rounded-xl border border-indigo-500/35 bg-indigo-950/20 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={wsTitle}
                      onChange={(e) => setWsTitle(e.target.value)}
                      placeholder="Worksheet title (optional)..."
                      className="min-h-[40px] flex-1 min-w-[180px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white focus:border-indigo-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveWorksheet}
                      className="touch-manipulation min-h-[40px] rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-3 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
                    >
                      Save Full State
                    </button>
                    <button
                      type="button"
                      onClick={() => setSaveOpen(false)}
                      className="touch-manipulation min-h-[40px] rounded-lg border border-slate-700 px-2.5 text-xs text-slate-300 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                  <input
                    type="text"
                    value={wsNotes}
                    onChange={(e) => setWsNotes(e.target.value)}
                    placeholder="Optional notes or observations (curves & active sliders are saved automatically)..."
                    className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-200 focus:border-indigo-400 focus:outline-none"
                  />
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

              {/* Live Parameter Sliders with Play/Pause Animation */}
              {sliderParams.length > 0 && (
                <div
                  className="rounded-xl border border-violet-500/30 bg-violet-950/15 p-3 space-y-2.5"
                  data-mathlab-sliders="true"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-violet-300">
                    <span className="inline-flex items-center gap-1.5">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Live Parameters
                    </span>
                    <span className="text-[10px] font-normal normal-case text-slate-400">
                      Press Play on any parameter to animate smoothly
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {sliderParams.map((spMeta) => {
                      const val = paramValues[spMeta.name] ?? spMeta.value;
                      const isAnim = animatingParam === spMeta.name;
                      return (
                        <div
                          key={spMeta.name}
                          className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/85 px-2.5 py-2"
                        >
                          <button
                            type="button"
                            aria-label={isAnim ? `Pause ${spMeta.name}` : `Animate ${spMeta.name}`}
                            data-mathlab-animate={spMeta.name}
                            onClick={() => {
                              animDirRef.current = 1;
                              setAnimatingParam(isAnim ? null : spMeta.name);
                            }}
                            className={`touch-manipulation inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border transition ${
                              isAnim
                                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-violet-400"
                            }`}
                          >
                            {isAnim ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          </button>
                          <span className="font-mono text-sm font-bold text-violet-200 w-5 text-center">{spMeta.name}</span>
                          <button
                            type="button"
                            aria-label={`Decrease ${spMeta.name}`}
                            onClick={() =>
                              setParamValues((prev) => ({
                                ...prev,
                                [spMeta.name]: Number((val - 0.5).toFixed(2)),
                              }))
                            }
                            className="touch-manipulation min-h-[38px] min-w-[38px] rounded-lg border border-slate-700 bg-slate-900 font-mono text-sm font-bold text-slate-200 hover:border-violet-400"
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
                            className="touch-manipulation min-h-[38px] min-w-[38px] rounded-lg border border-slate-700 bg-slate-900 font-mono text-sm font-bold text-slate-200 hover:border-violet-400"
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
                      <>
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
                        <button
                          type="button"
                          data-mathlab-tangent-toggle="true"
                          onClick={() => setShowTangent((v) => !v)}
                          className={`touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
                            showTangent
                              ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                              : "border-slate-700 bg-slate-950 text-slate-300"
                          }`}
                        >
                          <TrendingUp className="h-3.5 w-3.5" />
                          Tangent
                        </button>
                        <button
                          type="button"
                          data-mathlab-integral-toggle="true"
                          onClick={handleToggleIntegral}
                          className={`touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
                            showIntegral
                              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                              : "border-slate-700 bg-slate-950 text-slate-300"
                          }`}
                        >
                          <Activity className="h-3.5 w-3.5" />
                          ∫[a,b]
                        </button>
                      </>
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

                    <button
                      type="button"
                      aria-label="Download graph PNG"
                      data-mathlab-export-png="true"
                      onClick={handleDownloadPng}
                      className="touch-manipulation inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PNG
                    </button>
                  </div>
                </div>

                <FormulaGraphCanvas
                  plot={result?.plot ?? null}
                  showDerivative={showDerivative}
                  showGradientVectors={showGradientVectors}
                  showTangent={showTangent}
                  integralRange={showIntegral && result?.plot.mode === "1d" ? { a: integralA, b: integralB } : null}
                  autoY={autoY}
                  interactionMode={interactionMode}
                  onPanBounds={handlePanBounds}
                  onZoomBounds={handleWheelZoomBounds}
                  onCanvasRef={(el) => {
                    plotCanvasElRef.current = el;
                  }}
                />

                {/* Inline Shaded Definite Integral Controls & Live Area */}
                {showIntegral && result?.plot.mode === "1d" && (
                  <div
                    data-mathlab-integral-bar="true"
                    className="rounded-xl border border-emerald-500/35 bg-emerald-950/15 p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold uppercase tracking-wider text-emerald-300">
                        Definite Integral ∫[a, b]
                      </span>
                      {integralSummary && (
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                          <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-200">
                            Net Area: {integralSummary.netArea.toFixed(3)}
                          </span>
                          <span className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-0.5 text-emerald-300">
                            +Above: {integralSummary.positiveArea.toFixed(3)}
                          </span>
                          <span className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-0.5 text-rose-300">
                            −Below: {integralSummary.negativeArea.toFixed(3)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-xs">
                        <span className="font-mono font-bold text-emerald-300">a</span>
                        <input
                          type="range"
                          min={xMin}
                          max={xMax}
                          step={Number(((xMax - xMin) / 100).toFixed(3)) || 0.05}
                          value={integralA}
                          onChange={(e) => setIntegralA(Number(e.target.value))}
                          className="flex-1 accent-emerald-400 cursor-pointer"
                        />
                        <span className="min-w-[46px] text-right font-mono text-white">
                          {integralA.toFixed(2)}
                        </span>
                      </label>
                      <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-xs">
                        <span className="font-mono font-bold text-emerald-300">b</span>
                        <input
                          type="range"
                          min={xMin}
                          max={xMax}
                          step={Number(((xMax - xMin) / 100).toFixed(3)) || 0.05}
                          value={integralB}
                          onChange={(e) => setIntegralB(Number(e.target.value))}
                          className="flex-1 accent-emerald-400 cursor-pointer"
                        />
                        <span className="min-w-[46px] text-right font-mono text-white">
                          {integralB.toFixed(2)}
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Collapsible Spinner-Free Window Bounds */}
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
                            className="w-16 bg-transparent text-right text-sm text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
                    setAnimatingParam(null);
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
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="relative min-w-[220px] flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={wsSearch}
                  onChange={(e) => setWsSearch(e.target.value)}
                  data-mathlab-ws-search="true"
                  placeholder="Search saved worksheets by title, formula, curve, or notes..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>
              <span className="text-xs text-slate-400">
                Showing {filteredWorksheets.length} of {worksheets.length} worksheets (curves, sliders &amp; notes preserved)
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {filteredWorksheets.map((ws) => {
                const isEditing = editingWsId === ws.id;
                const paramEntries = Object.entries(ws.params || {});
                return (
                  <div key={ws.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editWsTitle}
                            onChange={(e) => setEditWsTitle(e.target.value)}
                            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-bold text-white focus:border-indigo-400 focus:outline-none"
                          />
                        ) : (
                          <div className="font-bold text-sm text-white">{ws.title}</div>
                        )}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="Edit worksheet notes"
                            onClick={() => {
                              if (isEditing) {
                                setEditingWsId(null);
                              } else {
                                setEditingWsId(ws.id);
                                setEditWsTitle(ws.title);
                                setEditWsNotes(ws.notes || "");
                              }
                            }}
                            className="touch-manipulation inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-slate-400 hover:text-indigo-300"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete worksheet"
                            onClick={() => handleDeleteWorksheet(ws.id)}
                            className="touch-manipulation inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-slate-500 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-950 px-3 py-2 text-xs text-cyan-200 space-y-1">
                        <MathText expr={ws.formula} />
                        {(ws.extra_formulas || []).map((ef, idx) => (
                          <div key={idx} className="font-mono text-[11px] text-violet-300">
                            + {ef}
                          </div>
                        ))}
                      </div>

                      {paramEntries.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {paramEntries.map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded-md border border-violet-500/35 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-200"
                            >
                              {k} = {v}
                            </span>
                          ))}
                        </div>
                      )}

                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={editWsNotes}
                            onChange={(e) => setEditWsNotes(e.target.value)}
                            placeholder="Add notes..."
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-slate-200 focus:border-indigo-400 focus:outline-none"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingWsId(null)}
                              className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateWorksheet(ws.id)}
                              className="rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200"
                            >
                              Save Notes
                            </button>
                          </div>
                        </div>
                      ) : (
                        ws.notes && (
                          <p className="text-xs leading-relaxed text-slate-300">{ws.notes}</p>
                        )
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-1 text-xs">
                      <span className="text-slate-400 font-mono">
                        x ∈ [{ws.x_min}, {ws.x_max}]
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const nextExtras = [...(ws.extra_formulas || [])];
                          const nextParams = { ...(ws.params || {}) };
                          setAnimatingParam(null);
                          setFormula(ws.formula);
                          setExtraFormulas(nextExtras);
                          setParamValues(nextParams);
                          setXMin(ws.x_min);
                          setXMax(ws.x_max);
                          setYMin(ws.y_min);
                          setYMax(ws.y_max);
                          setWsTitle(ws.title);
                          setWsNotes(ws.notes || "");
                          runPlot(
                            ws.formula,
                            { xMin: ws.x_min, xMax: ws.x_max, yMin: ws.y_min, yMax: ws.y_max },
                            nextParams,
                            nextExtras
                          );
                          setActiveTab("workbench");
                        }}
                        className="touch-manipulation min-h-[38px] rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-3 font-semibold text-indigo-200 hover:bg-indigo-500/25"
                      >
                        Open &amp; Plot →
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredWorksheets.length === 0 && (
                <div className="col-span-full rounded-2xl border border-dashed border-slate-800 p-10 text-center text-xs text-slate-400">
                  {worksheets.length === 0 ? (
                    <>No saved worksheets yet. Click <strong>Save</strong> on any formula in the Workbench!</>
                  ) : (
                    <>No worksheets match "{wsSearch}".</>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "coach" && (
          <div className="max-w-5xl space-y-4">
            {/* Context-Aware Math Coach Control Bar */}
            <div
              data-mathlab-coach-bar="true"
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Active Formula Context
                  </span>
                  <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 font-mono text-[11px] text-cyan-200">
                    {formula}
                  </span>
                  <span className="rounded-full border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    {modePill}
                  </span>
                  {integralSummary && (
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                      ∫ = {integralSummary.netArea.toFixed(3)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("workbench")}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  <Calculator className="h-3 w-3" />
                  <span>Back to Graph</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {coachStarters.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    data-mathlab-coach-chip={chip.id}
                    onClick={() => setCoachPrompt(chip.prompt)}
                    className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/20"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <SocraticTutorPanel
              factoryId="mathlab"
              contextKey={`mathlab-${formula.slice(0, 48)}`}
              topic={`Formula Lab: ${formula}`}
              contextText={coachContextText}
              pendingPrompt={coachPrompt}
              onConsumedPrompt={() => setCoachPrompt("")}
            />
          </div>
        )}
      </div>
    </div>
  );
}
