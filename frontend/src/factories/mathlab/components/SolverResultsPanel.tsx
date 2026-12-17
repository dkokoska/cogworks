import { useMemo, useState } from "react";
import { AlertCircle, Check, Copy, Cpu, Loader2, MessageSquare, ShieldCheck } from "lucide-react";
import { RichTutorText } from "../../../core/components/RichTutorText";
import type { MathLabPlotResult, MathNarrateResponse } from "../../../core/types";
import { MathText } from "./MathFormatPreview";

type ResultSubTab = "summary" | "steps" | "table";

export function SolverResultsPanel({
  result,
  varInputs,
  onChangeVarInput,
  onEvaluate,
  evalOutput,
  narration,
  narrating,
  onExplainLocally,
  copied,
  onCopyLatex,
  onApplyExampleFormula,
  onOpenCoach,
}: {
  result: MathLabPlotResult | null;
  varInputs: Record<string, string>;
  onChangeVarInput: (varName: string, val: string) => void;
  onEvaluate: () => void;
  evalOutput: string | null;
  narration: MathNarrateResponse | null;
  narrating: boolean;
  onExplainLocally: () => void;
  copied: boolean;
  onCopyLatex: () => void;
  onApplyExampleFormula: (formula: string) => void;
  onOpenCoach: () => void;
}) {
  const [subTab, setSubTab] = useState<ResultSubTab>("summary");

  const tableRows = useMemo(() => {
    const plot = result?.plot;
    if (!plot || plot.mode !== "1d" || plot.points.length === 0) return [];
    const targetCount = 9;
    const step = Math.max(1, Math.floor((plot.points.length - 1) / (targetCount - 1)));
    const indices: number[] = [];
    for (let i = 0; i < plot.points.length; i += step) {
      indices.push(i);
    }
    if (indices[indices.length - 1] !== plot.points.length - 1) {
      indices.push(plot.points.length - 1);
    }
    return indices.slice(0, 10).map((idx) => ({
      point: plot.points[idx],
      extras: (plot.extra_series || []).map((s) => ({
        label: s.label,
        y: s.points[idx]?.y ?? null,
      })),
    }));
  }, [result]);

  if (!result) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 text-xs text-slate-400">
        Enter a formula on the left to inspect its symbolic forms, derivatives, integral, and roots.
      </div>
    );
  }

  const { analysis, plot } = result;
  const kindBadge =
    analysis.kind === "calculus_diff"
      ? "Derivative"
      : analysis.kind === "calculus_integral"
      ? "Integral"
      : analysis.kind === "function_def"
      ? "Function"
      : analysis.kind === "equation"
      ? "Equation"
      : analysis.kind === "expression"
      ? "Expression"
      : "Syntax Notice";

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3.5" data-mathlab-results="true">
      {/* Header status + Explain / LaTeX */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
            analysis.parsed
              ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
              : "border-amber-500/40 bg-amber-500/15 text-amber-200"
          }`}
        >
          SymPy · {kindBadge}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={narrating}
            onClick={onExplainLocally}
            data-mathlab-explain-local="true"
            className="touch-manipulation inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-60"
          >
            {narrating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Cpu className="h-3.5 w-3.5" />}
            Explain Locally
          </button>
          <button
            type="button"
            onClick={onCopyLatex}
            className="touch-manipulation inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-medium text-slate-200 hover:border-slate-500"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "LaTeX"}
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1" role="tablist">
        {(
          [
            ["summary", "Answer"],
            ["steps", `Steps (${analysis.rule_steps.length})`],
            ["table", "Evaluate & Table"],
          ] as [ResultSubTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            onClick={() => setSubTab(id)}
            data-mathlab-result-tab={id}
            className={`touch-manipulation min-h-[40px] rounded-lg px-2 text-xs font-semibold transition ${
              subTab === id
                ? "bg-indigo-500/20 text-indigo-100 border border-indigo-400/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Inline friendly syntax helper when parsing fails or hints exist */}
      {(!analysis.parsed || analysis.error) && (
        <div
          className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-3 text-xs space-y-2"
          data-mathlab-error="true"
        >
          <div className="flex items-start gap-2 text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold">Need a nudge on format?</div>
              <p className="text-amber-100/90 leading-relaxed">
                {analysis.error || "Try writing a curve like f(x) = x^3 - 3x, an equation like 2x + 5 = 17, or calculus like d/dx(sin(x)*x^2) or integrate(x^2, x)."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {["f(x) = x^3 - 3x", "d/dx(sin(x)*x^2)", "integrate(x^2, x)", "x^2 - 5x + 6 = 0"].map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => onApplyExampleFormula(ex)}
                className="touch-manipulation min-h-[36px] rounded-lg border border-amber-400/35 bg-slate-950/80 px-2.5 font-mono text-[11px] text-amber-100 hover:border-amber-300"
              >
                {ex}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenCoach}
              className="touch-manipulation inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-2.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
            >
              <MessageSquare className="h-3 w-3" />
              Ask Math Coach
            </button>
          </div>
        </div>
      )}

      {subTab === "summary" && (
        <div className="space-y-2.5">
          {analysis.simplified && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                {analysis.kind === "equation" ? "Zero Form / Reduced" : "Result & Alternate Forms"}
              </div>
              <div className="text-sm font-semibold text-white">
                <MathText expr={analysis.simplified} />
              </div>
              {(analysis.factored || analysis.expanded) && (
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  {analysis.factored && (
                    <span className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-200">
                      <span className="text-slate-400 mr-1.5">Factored:</span>
                      <MathText expr={analysis.factored} />
                    </span>
                  )}
                  {analysis.expanded && (
                    <span className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-200">
                      <span className="text-slate-400 mr-1.5">Expanded:</span>
                      <MathText expr={analysis.expanded} />
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {analysis.derivatives.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1.5 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Derivatives</div>
              {analysis.derivatives.map((d) => (
                <div key={d.label} className="flex items-center justify-between gap-2">
                  <span className="font-mono text-slate-400">{d.label}</span>
                  <MathText expr={d.expr} className="text-amber-200 text-sm" />
                </div>
              ))}
            </div>
          )}

          {analysis.integral && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Indefinite Integral</div>
              <div className="text-sm text-violet-100">
                <MathText expr={analysis.integral} />
              </div>
            </div>
          )}

          {(analysis.solutions.length > 0 || (plot.intersections || []).length > 0) && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-2 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                Solutions, Critical Points &amp; Intersections
              </div>
              {analysis.solutions.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {analysis.solutions.map((sol) => (
                    <span
                      key={sol}
                      className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-sky-100"
                    >
                      <MathText expr={sol} />
                    </span>
                  ))}
                </div>
              )}
              {(plot.intersections || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(plot.intersections || []).map((ix, i) => (
                    <span
                      key={`${ix.x}-${i}`}
                      className="rounded-lg border border-yellow-400/40 bg-yellow-500/10 px-2.5 py-1 font-mono text-yellow-200"
                    >
                      ● {ix.label}: ({ix.x}, {ix.y})
                    </span>
                  ))}
                </div>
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
              <div className="max-h-[260px] overflow-y-auto text-[12px] leading-relaxed">
                <RichTutorText content={narration.narration} disableFormulaPopovers />
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === "steps" && (
        <div className="space-y-2">
          {analysis.rule_steps.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
              No symbolic rule breakdown available for this input yet. Try Explain Locally or Math Coach for intuition.
            </div>
          ) : (
            analysis.rule_steps.map((rs, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs space-y-1">
                <span className="inline-block rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
                  {idx + 1}. {rs.rule}
                </span>
                <div className="text-slate-300 leading-relaxed">{rs.detail}</div>
                <div className="pt-0.5 text-sm text-cyan-200">
                  <MathText expr={rs.expression} />
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === "table" && (
        <div className="space-y-3">
          {analysis.variables.length > 0 && analysis.variables.length <= 4 && (
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3 flex flex-wrap items-end gap-2.5 text-xs">
              {analysis.variables.slice(0, 4).map((v) => (
                <label key={v} className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] font-bold text-indigo-200">{v}</span>
                  <input
                    type="number"
                    step="any"
                    value={varInputs[v] ?? ""}
                    onChange={(e) => onChangeVarInput(v, e.target.value)}
                    className="min-h-[44px] w-20 rounded-xl border border-slate-700 bg-slate-950 px-2.5 font-mono text-sm text-white focus:border-indigo-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </label>
              ))}
              <button
                type="button"
                onClick={onEvaluate}
                className="touch-manipulation min-h-[44px] rounded-xl border border-indigo-400/50 bg-indigo-500/25 px-4 font-bold text-indigo-100 hover:bg-indigo-500/40"
              >
                Evaluate
              </button>
              {evalOutput !== null && (
                <div className="ml-auto rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 font-mono text-sm font-bold text-emerald-300">
                  = {evalOutput}
                </div>
              )}
            </div>
          )}

          {tableRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/75">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-slate-800 text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="px-3 py-2">{plot.var_x || "x"}</th>
                    <th className="px-3 py-2 text-cyan-300">f({plot.var_x || "x"})</th>
                    <th className="px-3 py-2 text-amber-300">f&apos;({plot.var_x || "x"})</th>
                    {(plot.extra_series || []).map((s) => (
                      <th key={s.id} className="px-3 py-2 text-violet-300">
                        {s.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {tableRows.map(({ point, extras }) => (
                    <tr key={point.x} className="hover:bg-slate-900/60">
                      <td className="px-3 py-2 text-slate-300">{point.x.toFixed(2)}</td>
                      <td className="px-3 py-2 text-cyan-100">{point.y !== null ? point.y.toFixed(3) : "—"}</td>
                      <td className="px-3 py-2 text-amber-100">{point.dy !== null ? point.dy.toFixed(3) : "—"}</td>
                      {extras.map((ex, i) => (
                        <td key={i} className="px-3 py-2 text-violet-200">
                          {ex.y !== null ? ex.y.toFixed(3) : "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
