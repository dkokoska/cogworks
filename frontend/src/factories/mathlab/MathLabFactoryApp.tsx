import { useCallback, useEffect, useState } from "react";
import {
  BookmarkPlus,
  Calculator,
  Check,
  Copy,
  Cpu,
  FolderOpen,
  Loader2,
  MessageSquare,
  Play,
  ShieldCheck,
  Sigma,
  Trash2,
} from "lucide-react";
import { cogworksApi } from "../../core/api";
import { FactorySwitcher } from "../../core/components/FactorySwitcher";
import { RichTutorText } from "../../core/components/RichTutorText";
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

type MathLabTab = "workbench" | "saved" | "coach";
const VALID_TABS: MathLabTab[] = ["workbench", "saved", "coach"];
const TAB_LABELS: Record<MathLabTab, string> = {
  workbench: "Graph & Symbolic Solver",
  saved: "Saved Worksheets",
  coach: "Math Coach",
};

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

  const [formula, setFormula] = useState("L(x, y) = 0.05 x^2 + 5 y^2");
  const [xMin, setXMin] = useState(-8);
  const [xMax, setXMax] = useState(8);
  const [yMin, setYMin] = useState(-3);
  const [yMax, setYMax] = useState(3);
  const [showDerivative, setShowDerivative] = useState(true);
  const [showGradientVectors, setShowGradientVectors] = useState(true);

  const [result, setResult] = useState<MathLabPlotResult | null>(null);
  const [busy, setBusy] = useState(false);

  // Plug in variable evaluator
  const [varInputs, setVarInputs] = useState<Record<string, string>>({ x: "2", y: "1" });
  const [evalOutput, setEvalOutput] = useState<string | null>(null);

  // Local Step Tutor narration
  const [narration, setNarration] = useState<MathNarrateResponse | null>(null);
  const [narrating, setNarrating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Save worksheet controls
  const [wsTitle, setWsTitle] = useState("");
  const [saveMsg, setSaveMsg] = useState("");

  const runPlot = useCallback(async (targetFormula: string, bounds: { xMin: number; xMax: number; yMin: number; yMax: number }) => {
    setBusy(true);
    setEvalOutput(null);
    setNarration(null);
    try {
      const res = await cogworksApi.plotMathLabFormula({
        formula: targetFormula,
        x_min: bounds.xMin,
        x_max: bounds.xMax,
        y_min: bounds.yMin,
        y_max: bounds.yMax,
      });
      setResult(res);
      if (res.analysis.variables.length) {
        const init: Record<string, string> = {};
        res.analysis.variables.slice(0, 4).forEach((v, idx) => {
          init[v] = idx === 0 ? "2" : "1";
        });
        setVarInputs(init);
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    cogworksApi.getMathLabPresets().then(setPresets);
    cogworksApi.listMathLabWorksheets().then(setWorksheets);

    let initialFormula = "L(x, y) = 0.05 x^2 + 5 y^2";
    let initBounds = { xMin: -8, xMax: 8, yMin: -3, yMax: 3 };
    try {
      const pending = window.sessionStorage.getItem("cogworks_pending_mathlab_formula_v1");
      if (pending && pending.trim()) {
        window.sessionStorage.removeItem("cogworks_pending_mathlab_formula_v1");
        initialFormula = pending.trim();
        initBounds = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
        setFormula(initialFormula);
        setXMin(-6);
        setXMax(6);
        setYMin(-6);
        setYMax(6);
      }
    } catch {
      // ignore storage errors
    }
    runPlot(initialFormula, initBounds);

    const onMathLoad = (ev: Event) => {
      const f = (ev as CustomEvent<{ formula?: string }>).detail?.formula?.trim();
      if (f) {
        try {
          window.sessionStorage.removeItem("cogworks_pending_mathlab_formula_v1");
        } catch {
          // ignore storage errors
        }
        setFormula(f);
        setXMin(-6);
        setXMax(6);
        setYMin(-6);
        setYMax(6);
        setActiveTab("workbench");
        runPlot(f, { xMin: -6, xMax: 6, yMin: -6, yMax: 6 });
      }
    };
    window.addEventListener("cogworks:mathlab-load", onMathLoad);
    return () => window.removeEventListener("cogworks:mathlab-load", onMathLoad);
  }, [runPlot, setActiveTab]);

  const handleApplyPreset = (p: MathLabPreset) => {
    setFormula(p.formula);
    setXMin(p.x_min);
    setXMax(p.x_max);
    setYMin(p.y_min);
    setYMax(p.y_max);
    setWsTitle(p.title);
    runPlot(p.formula, { xMin: p.x_min, xMax: p.x_max, yMin: p.y_min, yMax: p.y_max });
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
    setSaveMsg(`Saved "${saved.title}"`);
    window.setTimeout(() => setSaveMsg(""), 2200);
  };

  const handleDeleteWorksheet = async (id: number) => {
    await cogworksApi.deleteMathLabWorksheet(id);
    setWorksheets((prev) => prev.filter((w) => w.id !== id));
  };

  const handleCopyLatex = async () => {
    const tex = result?.analysis.normalized_latex || formula;
    await navigator.clipboard.writeText(tex);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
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
        <nav className="mb-5 flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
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
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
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
          <div className="space-y-5">
            {/* Formula Input + Presets */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runPlot(formula, { xMin, xMax, yMin, yMax });
                }}
                className="flex flex-wrap items-center gap-2.5"
              >
                <input
                  type="text"
                  value={formula}
                  onChange={(e) => setFormula(e.target.value)}
                  data-mathlab-input="true"
                  placeholder="Enter equation or function, e.g. L(x, y) = 0.05 x^2 + 5 y^2 or f(x) = x^3 - 3x"
                  className="min-w-[280px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy}
                  data-mathlab-run="true"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-400 disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                  Solve &amp; Plot
                </button>
                <button
                  type="button"
                  onClick={handleSaveWorksheet}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-indigo-400"
                >
                  <BookmarkPlus className="h-4 w-4 text-indigo-300" />
                  {saveMsg || "Save Worksheet"}
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">Presets:</span>
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    data-mathlab-preset={p.id}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                      formula.trim() === p.formula.trim()
                        ? "border-indigo-500/60 bg-indigo-500/20 text-indigo-200"
                        : "border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              {/* Left Plot Column */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 xl:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    <Calculator className="h-4 w-4" />
                    Interactive {result?.plot.mode === "2d" ? "2D Contour & Gradient" : "1D Curve"} Canvas
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    {result?.plot.mode === "1d" && (
                      <label className="inline-flex items-center gap-1.5 cursor-pointer text-amber-200">
                        <input
                          type="checkbox"
                          checked={showDerivative}
                          onChange={(e) => setShowDerivative(e.target.checked)}
                          className="accent-amber-400"
                        />
                        Show f'(x) Derivative
                      </label>
                    )}
                    {result?.plot.mode === "2d" && (
                      <label className="inline-flex items-center gap-1.5 cursor-pointer text-cyan-200">
                        <input
                          type="checkbox"
                          checked={showGradientVectors}
                          onChange={(e) => setShowGradientVectors(e.target.checked)}
                          className="accent-cyan-400"
                        />
                        Show Steepest Descent −∇f Vectors
                      </label>
                    )}
                  </div>
                </div>

                <FormulaGraphCanvas
                  plot={result?.plot ?? null}
                  showDerivative={showDerivative}
                  showGradientVectors={showGradientVectors}
                />

                {/* Domain Bounds */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono text-xs pt-1">
                  {[
                    ["x min", xMin, setXMin],
                    ["x max", xMax, setXMax],
                    ["y min", yMin, setYMin],
                    ["y max", yMax, setYMax],
                  ].map(([lbl, val, setter]) => (
                    <label key={String(lbl)} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5">
                      <span className="text-slate-400">{String(lbl)}</span>
                      <input
                        type="number"
                        step="0.5"
                        value={Number(val)}
                        onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                        className="w-16 bg-transparent text-right text-white focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Right Symbolic & Local Tutor Column */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 xl:col-span-5">
                {result && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        SymPy · {result.analysis.kind}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={narrating}
                          onClick={handleExplainLocally}
                          data-mathlab-explain-local="true"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                        >
                          {narrating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Cpu className="h-3.5 w-3.5" />}
                          Explain Locally
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyLatex}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                        >
                          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                          {copied ? "Copied" : "LaTeX"}
                        </button>
                      </div>
                    </div>

                    {result.analysis.derivatives.length > 0 && (
                      <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 space-y-1 font-mono text-xs">
                        <div className="text-[10px] font-sans font-bold uppercase text-amber-300">Derivatives</div>
                        {result.analysis.derivatives.map((d) => (
                          <div key={d.label} className="flex justify-between">
                            <span className="text-slate-400">{d.label}</span>
                            <span className="text-amber-200">{d.expr}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {result.analysis.solutions.length > 0 && (
                      <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 font-mono text-xs">
                        <div className="mb-1 text-[10px] font-sans font-bold uppercase text-sky-300">Solutions &amp; Critical Points</div>
                        <div className="text-sky-100">{result.analysis.solutions.join(" · ")}</div>
                      </div>
                    )}

                    {result.analysis.rule_steps.length > 0 && (
                      <div className="max-h-[250px] overflow-y-auto space-y-1.5 pr-1">
                        {result.analysis.rule_steps.map((rs, idx) => (
                          <div key={idx} className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-xs">
                            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold text-indigo-200">
                              {idx + 1}. {rs.rule}
                            </span>
                            <div className="mt-1 text-[11px] text-slate-300">{rs.detail}</div>
                            <div className="mt-0.5 font-mono text-[11px] text-cyan-200">{rs.expression}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {result.analysis.variables.length > 0 && result.analysis.variables.length <= 4 && (
                      <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-2.5 flex flex-wrap items-end gap-2 text-xs">
                        {result.analysis.variables.slice(0, 4).map((v) => (
                          <label key={v} className="flex flex-col gap-0.5">
                            <span className="font-mono text-[10px] text-indigo-200">{v}</span>
                            <input
                              type="number"
                              step="any"
                              value={varInputs[v] ?? ""}
                              onChange={(e) => setVarInputs((prev) => ({ ...prev, [v]: e.target.value }))}
                              className="w-16 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 font-mono text-xs text-white"
                            />
                          </label>
                        ))}
                        <button
                          type="button"
                          onClick={handleEvaluate}
                          className="rounded-lg border border-indigo-400/50 bg-indigo-500/20 px-2.5 py-1 font-semibold text-indigo-100 hover:bg-indigo-500/35"
                        >
                          Evaluate
                        </button>
                        {evalOutput !== null && (
                          <span className="ml-auto font-mono text-sm font-bold text-emerald-300">= {evalOutput}</span>
                        )}
                      </div>
                    )}

                    {narration && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs space-y-1.5" data-mathlab-narration="true">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-300">Local Step Tutor</span>
                          <div className="flex items-center gap-1">
                            {narration.verified_by_sympy && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] text-emerald-300">
                                <ShieldCheck className="h-2.5 w-2.5" />
                                SymPy Verified
                              </span>
                            )}
                            <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[9px] text-slate-200">
                              {narration.model_used}
                            </span>
                          </div>
                        </div>
                        <div className="max-h-[220px] overflow-y-auto text-[11.5px] leading-relaxed">
                          <RichTutorText content={narration.narration} disableFormulaPopovers />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "saved" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {worksheets.map((ws) => (
              <div key={ws.id} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm text-white">{ws.title}</div>
                  <button type="button" onClick={() => handleDeleteWorksheet(ws.id)} className="text-slate-500 hover:text-rose-300">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="rounded bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-cyan-200">{ws.formula}</div>
                <div className="flex justify-between items-center pt-1 text-xs">
                  <span className="text-slate-400 font-mono">
                    x ∈ [{ws.x_min}, {ws.x_max}]
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setFormula(ws.formula);
                      setXMin(ws.x_min);
                      setXMax(ws.x_max);
                      setYMin(ws.y_min);
                      setYMax(ws.y_max);
                      runPlot(ws.formula, { xMin: ws.x_min, xMax: ws.x_max, yMin: ws.y_min, yMax: ws.y_max });
                      setActiveTab("workbench");
                    }}
                    className="font-semibold text-indigo-300 hover:text-indigo-200"
                  >
                    Open &amp; Plot →
                  </button>
                </div>
              </div>
            ))}
            {worksheets.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-800 p-10 text-center text-xs text-slate-400">
                No saved worksheets yet. Click <strong>Save Worksheet</strong> on any formula in the Workbench!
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
