import { useEffect, useState } from "react";
import { Activity, Clock, Gauge, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { SysthinkStocksResult } from "../../../core/types";

const PRESETS = [
  { id: "supply_bullwhip", label: "Retail Bullwhip", inflow: 12, outflow: 10, delay: 4, gain: 0.45 },
  { id: "tech_debt", label: "Tech Debt Backlog", inflow: 11, outflow: 10, delay: 5, gain: 0.4 },
  { id: "sleep_burnout", label: "Sleep & Recovery", inflow: 10, outflow: 10, delay: 3, gain: 0.5 },
  { id: "fishery_commons", label: "Coastal Fishery", inflow: 12, outflow: 11, delay: 4, gain: 0.42 },
] as const;

export function StocksFlowsLab({
  initialPreset = "supply_bullwhip",
}: {
  initialPreset?: "supply_bullwhip" | "tech_debt" | "sleep_burnout" | "fishery_commons";
}) {
  const [preset, setPreset] = useState(initialPreset);
  const [inflow, setInflow] = useState(12);
  const [outflow, setOutflow] = useState(10);
  const [delaySteps, setDelaySteps] = useState(4);
  const [gain, setGain] = useState(0.45);
  const [shockStep, setShockStep] = useState(8);
  const [result, setResult] = useState<SysthinkStocksResult | null>(null);

  useEffect(() => {
    const match = PRESETS.find((p) => p.id === initialPreset);
    if (match) {
      setPreset(match.id);
      setInflow(match.inflow);
      setOutflow(match.outflow);
      setDelaySteps(match.delay);
      setGain(match.gain);
    }
  }, [initialPreset]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .runSysthinkStocks({
        preset,
        inflow_rate: inflow,
        outflow_rate: outflow,
        delay_steps: delaySteps,
        feedback_gain: gain,
        shock_step: shockStep,
        steps: 36,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [preset, inflow, outflow, delaySteps, gain, shockStep]);

  const pts = result?.points || [];
  const w = 640;
  const h = 220;
  const pad = 28;
  const maxY = Math.max(150, result?.peak_stock ? result.peak_stock * 1.1 : 150);

  const toPolyline = (getter: (p: (typeof pts)[number]) => number) =>
    pts
      .map((p, idx) => {
        const x = pad + (idx / Math.max(1, pts.length - 1)) * (w - pad * 2);
        const y = h - pad - (Math.min(maxY, Math.max(0, getter(p))) / maxY) * (h - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const targetY = result
    ? h - pad - (Math.min(maxY, result.target_stock) / maxY) * (h - pad * 2)
    : h / 2;
  const shockX = pts.length > 1 ? pad + (shockStep / Math.max(1, pts.length - 1)) * (w - pad * 2) : pad;

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-300 mr-1">
            System Scenarios:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPreset(p.id);
                setInflow(p.inflow);
                setOutflow(p.outflow);
                setDelaySteps(p.delay);
                setGain(p.gain);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                preset === p.id
                  ? "border-teal-400/60 bg-teal-500/20 text-teal-100"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setDelaySteps(0);
              setGain(0.35);
            }}
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
          >
            Preset: Instant Info (0 Lag)
          </button>
          <button
            type="button"
            onClick={() => {
              setDelaySteps(6);
              setGain(0.7);
            }}
            className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
          >
            Preset: High Bullwhip Lag
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs lg:col-span-4">
          <div className="font-bold uppercase tracking-wider text-slate-300">
            Feedback &amp; Delay Controls
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-300">Information Delay (steps)</span>
              <span className="font-mono font-bold text-amber-300">{delaySteps} steps</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={1}
              value={delaySteps}
              onChange={(e) => setDelaySteps(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-300">Controller Reaction Gain</span>
              <span className="font-mono font-bold text-teal-300">{gain.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={1.1}
              step={0.05}
              value={gain}
              onChange={(e) => setGain(Number(e.target.value))}
              className="w-full accent-teal-400"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-300">Baseline Inflow Rate</span>
              <span className="font-mono font-bold text-cyan-300">{inflow}/step</span>
            </div>
            <input
              type="range"
              min={4}
              max={24}
              step={1}
              value={inflow}
              onChange={(e) => setInflow(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-300">Baseline Outflow Drain</span>
              <span className="font-mono font-bold text-rose-300">{outflow}/step</span>
            </div>
            <input
              type="range"
              min={4}
              max={24}
              step={1}
              value={outflow}
              onChange={(e) => setOutflow(Number(e.target.value))}
              className="w-full accent-rose-400"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-300">Demand Shock Timing</span>
              <span className="font-mono font-bold text-slate-200">t = {shockStep}</span>
            </div>
            <input
              type="range"
              min={4}
              max={20}
              step={1}
              value={shockStep}
              onChange={(e) => setShockStep(Number(e.target.value))}
              className="w-full accent-slate-400"
            />
          </label>
        </div>

        {/* SVG Chart & Verdict */}
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white">{result?.title || "Loading simulation..."}</div>
              <div className="text-[11px] text-slate-400">
                Shock at t={shockStep}: {result?.shock_label}
              </div>
            </div>
            {result && (
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  result.overshoot_pct >= 25
                    ? "border-rose-500/45 bg-rose-500/15 text-rose-200"
                    : result.overshoot_pct >= 8
                    ? "border-amber-500/45 bg-amber-500/15 text-amber-200"
                    : "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
                }`}
              >
                {result.stability_verdict}
              </span>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-2">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56">
              <line x1={pad} y1={targetY} x2={w - pad} y2={targetY} stroke="#475569" strokeDasharray="4 4" strokeWidth={1} />
              <line x1={shockX} y1={pad} x2={shockX} y2={h - pad} stroke="#f43f5e" strokeDasharray="3 3" strokeWidth={1} />
              {pts.length > 1 && (
                <>
                  <polyline fill="none" stroke="#f59e0b" strokeWidth={1.75} strokeDasharray="5 3" points={toPolyline((p) => p.perceived_stock)} />
                  <polyline fill="none" stroke="#14b8a6" strokeWidth={2.75} points={toPolyline((p) => p.stock)} />
                </>
              )}
              <text x={pad + 4} y={targetY - 5} fill="#94a3b8" fontSize="10">Target Equilibrium ({result?.target_stock ?? 100})</text>
              <text x={shockX + 4} y={pad + 10} fill="#fda4af" fontSize="10">Shock t={shockStep}</text>
            </svg>
            <div className="flex flex-wrap gap-4 px-2 pb-1 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-4 rounded bg-teal-400" /> Actual Stock ({result?.unit_label})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-4 rounded border border-dashed border-amber-400" /> Perceived Stock (Delayed by {delaySteps} steps)
              </span>
            </div>
          </div>

          {result && (
            <>
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Gauge className="h-3 w-3 text-teal-400" /> Peak / Min Stock
                  </div>
                  <div className="mt-1 font-mono font-bold text-white">
                    {result.peak_stock} / {result.min_stock}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Activity className="h-3 w-3 text-amber-400" /> Overshoot vs Target
                  </div>
                  <div className="mt-1 font-mono font-bold text-amber-200">+{result.overshoot_pct}%</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Clock className="h-3 w-3 text-cyan-400" /> Oscillation Index
                  </div>
                  <div className="mt-1 font-mono font-bold text-cyan-200">{result.oscillation_index}</div>
                </div>
              </div>

              <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3 text-xs space-y-1">
                <div className="font-semibold text-teal-100">{result.diagnosis}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-teal-300">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>{result.key_takeaway}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
