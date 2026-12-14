import { useEffect, useState } from "react";
import { ArrowUpRight, Layers, ShieldAlert } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SysthinkLeverageResult } from "../../../core/types";

const SCENARIOS = [
  { id: "product_team", label: "Software Velocity & Burnout" },
  { id: "hospital_er", label: "Hospital ER Wait Times" },
  { id: "urban_traffic", label: "Urban Traffic & Transit" },
  { id: "personal_focus", label: "Deep Work & Attention" },
] as const;

export function LeveragePointsLab({
  initialScenario = "product_team",
  initialLevel = 12,
}: {
  initialScenario?: string;
  initialLevel?: number;
}) {
  const [scenario, setScenario] = useState(initialScenario);
  const [level, setLevel] = useState(initialLevel);
  const [effort, setEffort] = useState(55);
  const [result, setResult] = useState<SysthinkLeverageResult | null>(null);

  useEffect(() => {
    setScenario(initialScenario);
  }, [initialScenario]);

  useEffect(() => {
    setLevel(initialLevel);
  }, [initialLevel]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .runSysthinkLeverage({
        scenario,
        intervention_level: level,
        effort_budget: effort,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [scenario, level, effort]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-300 mr-1">
            Domain Scenario:
          </span>
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setScenario(sc.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                scenario === sc.id
                  ? "border-purple-400/60 bg-purple-500/20 text-purple-100"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <span>Execution Effort:</span>
          <input type="range" min={15} max={100} value={effort} onChange={(e) => setEffort(Number(e.target.value))} className="accent-purple-400" />
          <span className="font-mono font-bold text-purple-300">{effort}%</span>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 12-Level Ladder */}
        <div className="space-y-1.5 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 lg:col-span-5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            <span>Meadows&apos; 12 Leverage Ladder</span>
            <span className="text-purple-300">#1 Highest → #12 Lowest</span>
          </div>
          {(result?.all_levels || [])
            .slice()
            .sort((a, b) => a.level - b.level)
            .map((item) => (
              <button
                key={item.level}
                type="button"
                onClick={() => setLevel(item.level)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                  level === item.level
                    ? "border-purple-400/70 bg-purple-500/20 text-white"
                    : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold text-purple-300 mr-1.5">#{item.level}</span>
                  <span className="font-semibold">{item.name}</span>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-teal-300">{item.impact}</span>
              </button>
            ))}
        </div>

        {/* Selected Intervention Readout */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs lg:col-span-7">
          {result && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                    {result.scenario_title} · Level #{result.intervention_level} ({result.tier})
                  </div>
                  <h3 className="mt-1 text-lg font-bold text-white">{result.level_name}</h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 font-mono text-xs font-bold text-purple-200">
                  <ArrowUpRight className="h-3.5 w-3.5" /> Impact {result.impact_score}/100
                </span>
              </div>

              <div className="rounded-xl border border-teal-500/35 bg-teal-500/10 p-3.5 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                  Concrete Systemic Intervention at #{result.intervention_level}
                </div>
                <div className="text-sm font-semibold text-white">{result.concrete_move}</div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Long-Run Impact", val: result.impact_score, bar: "bg-teal-400" },
                  { label: "Structural Durability", val: result.durability_score, bar: "bg-purple-400" },
                  { label: "Pushback Resistance", val: result.resistance_risk, bar: "bg-amber-400" },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                    <div className="flex justify-between text-[11px] text-slate-300">
                      <span>{m.label}</span>
                      <span className="font-mono font-bold text-white">{m.val}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className={`h-full ${m.bar}`} style={{ width: `${m.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-400" /> Baseline State
                  </div>
                  {Object.entries(result.before_metrics).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-[11px]">
                      <span className="text-slate-400">{k}</span>
                      <span className="font-mono text-rose-300">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-400">
                    <Layers className="h-3.5 w-3.5 text-emerald-400" /> Post-Intervention Shift
                  </div>
                  {Object.entries(result.after_metrics).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-[11px]">
                      <span className="text-slate-400">{k}</span>
                      <span className="font-mono text-emerald-300">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-200">
                <strong className="text-purple-300">Systems Rationale:</strong> {result.why_it_works}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
