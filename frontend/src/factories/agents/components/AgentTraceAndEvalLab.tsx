import { useEffect, useState } from "react";
import { AlertTriangle, BarChart3, Bug, CheckCircle2, XCircle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { AgentTraceScenario, AgentsEvalResult } from "../../../core/types";

export function AgentTraceAndEvalLab({
  traceScenarios,
  traceIdPreset,
  evalPreset,
}: {
  traceScenarios: AgentTraceScenario[];
  traceIdPreset?: string;
  evalPreset?: { variant_id: string; judge_bias_mode: string };
}) {
  const [selectedId, setSelectedId] = useState(traceIdPreset || traceScenarios[0]?.id || "");
  const [tracePick, setTracePick] = useState<number | null>(null);
  const [traceRes, setTraceRes] = useState<{
    correct: boolean;
    correct_index: number;
    failure_mode: string;
    debrief: string;
    defense_pattern: string;
  } | null>(null);

  const [variantId, setVariantId] = useState(evalPreset?.variant_id || "structured_rubric_v2");
  const [judgeMode, setJudgeMode] = useState(evalPreset?.judge_bias_mode || "calibrated");
  const [evalRes, setEvalRes] = useState<AgentsEvalResult | null>(null);

  useEffect(() => {
    if (traceIdPreset) {
      setSelectedId(traceIdPreset);
      setTracePick(null);
      setTraceRes(null);
    }
  }, [traceIdPreset]);

  useEffect(() => {
    if (evalPreset) {
      setVariantId(evalPreset.variant_id);
      setJudgeMode(evalPreset.judge_bias_mode);
    }
  }, [evalPreset]);

  useEffect(() => {
    cogworksApi
      .runAgentsEvalHarness({ variant_id: variantId, judge_bias_mode: judgeMode })
      .then(setEvalRes)
      .catch(() => {});
  }, [variantId, judgeMode]);

  const activeTrace = traceScenarios.find((s) => s.id === selectedId) || traceScenarios[0];

  const handleCheckTrace = async (idx: number) => {
    if (!activeTrace) return;
    setTracePick(idx);
    const out = await cogworksApi.checkAgentTrace(activeTrace.id, idx);
    setTraceRes(out);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Broken Agent Trace Debugger */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <Bug className="h-4 w-4" />
            <span>Broken Agent Trace Debugger</span>
          </div>
          <select
            value={activeTrace?.id || ""}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setTracePick(null);
              setTraceRes(null);
            }}
            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white max-w-[230px]"
          >
            {traceScenarios.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>

        {activeTrace && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
              <div className="font-bold text-rose-300">{activeTrace.failure_mode}</div>
              <div className="mt-0.5 text-slate-200">{activeTrace.symptom}</div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] space-y-1 text-slate-300">
              {activeTrace.trace_steps.map((st, i) => (
                <div key={i}>{st}</div>
              ))}
            </div>

            <div className="font-semibold text-white">{activeTrace.question}</div>

            <div className="space-y-1.5">
              {activeTrace.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleCheckTrace(idx)}
                  className={`block w-full rounded-xl border px-3 py-2 text-left transition ${
                    tracePick === idx
                      ? traceRes?.correct
                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
                        : "border-rose-500 bg-rose-500/15 text-rose-200"
                      : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {traceRes && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  {traceRes.correct ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <XCircle className="h-4 w-4 text-rose-400" />}
                  <span>{traceRes.correct ? "Architectural Fix Verified" : "Re-check Trace Root Cause"}</span>
                </div>
                <p className="text-slate-300">{traceRes.debrief}</p>
                <div className="text-teal-300 font-semibold">Defense Pattern: {traceRes.defense_pattern}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Golden Eval Suite & Verbosity Bias Lab */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-300">
            <BarChart3 className="h-4 w-4" />
            <span>Golden Eval Harness &amp; Judge Bias Lab</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <select value={variantId} onChange={(e) => setVariantId(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="structured_rubric_v2">Prompt v2: Structured + Abstain</option>
            <option value="baseline_v1">Prompt v1: Baseline Simple</option>
            <option value="verbose_fluff_v3">Prompt v3: Verbose Fluff</option>
          </select>
          <select value={judgeMode} onChange={(e) => setJudgeMode(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="calibrated">Judge: Calibrated Checklist</option>
            <option value="verbosity_biased">Judge: Holistic 1-10 (Verbosity Bias)</option>
          </select>
        </div>

        {evalRes && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] text-slate-500">TRUE PASS RATE</div>
                <div className="text-lg font-bold text-emerald-300">{evalRes.true_pass_rate}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] text-slate-500">JUDGE SCORE</div>
                <div className="text-lg font-bold text-cyan-300">{evalRes.judge_score}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] text-slate-500">BIAS GAP / LATENCY</div>
                <div className={`text-sm font-bold mt-1 ${Math.abs(evalRes.bias_gap) >= 15 ? "text-rose-400" : "text-slate-300"}`}>
                  {evalRes.bias_gap > 0 ? `+${evalRes.bias_gap}` : evalRes.bias_gap}% · {evalRes.avg_latency_ms}ms
                </div>
              </div>
            </div>

            {Math.abs(evalRes.bias_gap) >= 15 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{evalRes.takeaway}</span>
              </div>
            )}

            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
              {evalRes.cases.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                    c.discrepancy ? "border-amber-500/40 bg-amber-950/20" : "border-slate-800 bg-slate-950"
                  }`}
                >
                  <span className="text-slate-200 truncate">{c.id}: {c.task}</span>
                  <div className="flex items-center gap-2 font-mono text-[11px] shrink-0">
                    <span className={c.true_pass ? "text-emerald-300" : "text-rose-400"}>
                      Gold:{c.true_pass ? "PASS" : "FAIL"}
                    </span>
                    <span className={c.judge_pass ? "text-cyan-300" : "text-rose-400"}>
                      Judge:{c.judge_pass ? "PASS" : "FAIL"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {Math.abs(evalRes.bias_gap) < 15 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-300">{evalRes.takeaway}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
