import { useEffect, useMemo, useState } from "react";
import { Shield } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { PharmaCurriculum, PharmaImmunityResult } from "../../../core/types";
import { evaluateAdaptiveImmunity } from "../pharmaMath";

export function AdaptiveImmunityLab({
  presets,
  initialPreset,
}: {
  presets: PharmaCurriculum["immunity_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "primary_naive_infection");
  const [memoryPrimed, setMemoryPrimed] = useState(matched?.memory_primed ?? false);
  const [immuneStrength, setImmuneStrength] = useState(matched?.immune_strength ?? 1.0);
  const [virulenceRate, setVirulenceRate] = useState(matched?.virulence_rate ?? 0.85);
  const [backendEval, setBackendEval] = useState<PharmaImmunityResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMemoryPrimed(p.memory_primed);
    setImmuneStrength(p.immune_strength);
    setVirulenceRate(p.virulence_rate);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluatePharmaImmunity({
        memory_primed: memoryPrimed,
        immune_strength: immuneStrength,
        virulence_rate: virulenceRate,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [memoryPrimed, immuneStrength, virulenceRate]);

  const localRes = useMemo(
    () =>
      evaluateAdaptiveImmunity({
        memoryPrimed,
        immuneStrength,
        virulenceRate,
      }),
    [memoryPrimed, immuneStrength, virulenceRate]
  );

  const series = backendEval?.series ?? localRes.series;
  const peakP = backendEval?.peak_pathogen ?? localRes.peak_pathogen;
  const peakA = backendEval?.peak_antibody ?? localRes.peak_antibody;
  const clearDay = backendEval?.clearance_day ?? localRes.clearance_day;
  const symptomatic = backendEval?.symptomatic ?? localRes.symptomatic;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMemoryPrimed(p.memory_primed);
    setImmuneStrength(p.immune_strength);
    setVirulenceRate(p.virulence_rate);
  };

  const toX = (d: number) => 28 + (d / 24) * 270;
  const toY = (v: number) => 176 - (Math.min(120, Math.max(0, v)) / 120) * 150;
  const polyP = series.map((pt) => `${toX(pt.day).toFixed(1)},${toY(pt.pathogen).toFixed(1)}`).join(" ");
  const polyAb = series.map((pt) => `${toX(pt.day).toFixed(1)},${toY(pt.antibody * 1.5).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 3 · Adaptive Immunity, Clonal Expansion &amp; Vaccine Memory
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Race pathogen doubling against B-cell proliferation over 24 days—switch Vaccine Memory on to crush infection silently!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                presetId === p.id
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-emerald-400" />
              24-Day Pathogen Load vs. IgG Antibody Kinetics
            </span>
            <span className="text-[11px] text-slate-400">Symptom Threshold = 25 units</span>
          </div>

          <svg viewBox="0 0 315 200" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <rect x={28} y={26} width={270} height={Math.max(0, toY(25) - 26)} fill="#f43f5e" fillOpacity={0.11} />
            <line x1={28} y1={toY(25)} x2={298} y2={toY(25)} stroke="#f59e0b" strokeDasharray="3 3" strokeWidth={1} />
            <line x1={28} y1={26} x2={28} y2={176} stroke="#334155" strokeWidth={1} />
            <line x1={28} y1={176} x2={298} y2={176} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#f43f5e" strokeWidth={2.4} points={polyP} />
            <polyline fill="none" stroke="#34d399" strokeWidth={2.1} points={polyAb} />
            <text x={32} y={toY(25) - 3} fill="#fcd34d" fontSize={8}>Fever / Symptom Zone (&gt;=25)</text>
            <text x={265} y={190} fill="#94a3b8" fontSize={8.5}>Day 24</text>
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-rose-500" /> Pathogen Load P(t)</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-emerald-400" /> Antibody Defense A(t)</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Clinical Severity</div>
              <div className={`mt-1 text-base font-bold ${symptomatic ? "text-rose-300" : "text-emerald-300"}`}>
                {symptomatic ? `SYMPTOMATIC (${peakP})` : `ASYMPTOMATIC (${peakP})`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Cleared: {clearDay !== null ? `Day ${clearDay.toFixed(2)}` : "> Day 24"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Peak Antibody Titer</div>
              <div className="mt-1 text-base font-bold text-emerald-200">{peakA.toFixed(1)} U</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Mode: {memoryPrimed ? "Secondary Vaccine Memory (B0=18)" : "Primary Naive (B0=1)"}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Memory Primed (Vaccinated / Prior Exposure)</span>
              <button
                type="button"
                onClick={() => {
                  setPresetId("custom");
                  setMemoryPrimed((v) => !v);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  memoryPrimed
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                {memoryPrimed ? "Memory ON (IgG Shield)" : "Memory OFF (Naive)"}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Immune Clonal Strength</span>
                <span className="font-mono text-emerald-300">{immuneStrength.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.5}
                step={0.05}
                value={immuneStrength}
                onChange={(e) => {
                  setPresetId("custom");
                  setImmuneStrength(Number(e.target.value));
                }}
                className="w-full accent-emerald-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Pathogen Virulence Growth Rate</span>
                <span className="font-mono text-rose-300">{virulenceRate.toFixed(2)} /day</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={1.5}
                step={0.05}
                value={virulenceRate}
                onChange={(e) => {
                  setPresetId("custom");
                  setVirulenceRate(Number(e.target.value));
                }}
                className="w-full accent-rose-400"
              />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 text-xs text-emerald-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
