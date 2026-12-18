import { useEffect, useMemo, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { ControlCurriculum, ControlLocusResult } from "../../../core/types";
import { computeRootLocusCurve, getPlantClosedLoopCoeffs, solvePolynomialRoots } from "../controlMath";

export function RootLocusStabilityLab({
  presets,
  initialPreset,
}: {
  presets: ControlCurriculum["locus_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "three_pole_breakaway");
  const [plantId, setPlantId] = useState(matched?.plant_id || "three_pole_breakaway");
  const [gainK, setGainK] = useState(matched?.gain_k ?? 10.0);
  const [delayS, setDelayS] = useState(matched?.delay_s ?? 0.0);
  const [backendEval, setBackendEval] = useState<ControlLocusResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setPlantId(p.plant_id);
    setGainK(p.gain_k);
    setDelayS(p.delay_s);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setPlantId(p.plant_id);
    setGainK(p.gain_k);
    setDelayS(p.delay_s);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateControlLocus({ plant_id: plantId, gain_k: gainK, delay_s: delayS })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [plantId, gainK, delayS]);

  const localPoles = useMemo(
    () => solvePolynomialRoots(getPlantClosedLoopCoeffs(plantId, gainK, delayS)),
    [plantId, gainK, delayS]
  );

  const locusPoints = useMemo(() => computeRootLocusCurve(plantId, delayS), [plantId, delayS]);

  const W = 380;
  const H = 290;
  const toX = (re: number) => Math.max(12, Math.min(W - 12, 230 + re * 22));
  const toY = (im: number) => Math.max(12, Math.min(H - 12, H / 2 - im * 22));
  const polesToDraw = backendEval?.poles ?? localPoles;
  const isStable = backendEval ? backendEval.bibo_stable : localPoles.every((p) => p.re < -1e-4);
  const currentPreset = presets.find((p) => p.id === presetId);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 2 · Complex s-Plane Root Locus &amp; Transport Delay
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Track closed-loop poles migrating across the imaginary axis as gain K climbs or transport lag τ erodes Phase Margin.
          </p>
        </div>
        <div
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
            isStable
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/15 text-rose-200"
          }`}
        >
          {isStable ? "BIBO Stable (All Poles LHP)" : "UNSTABLE (RHP Crossed!)"}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-xl bg-[#070b13]">
            {/* Unstable Right-Half Plane shading */}
            <rect x={toX(0)} y={0} width={W - toX(0)} height={H} fill="#ef4444" fillOpacity={0.1} />
            <line x1={0} y1={toY(0)} x2={W} y2={toY(0)} stroke="#1e293b" strokeWidth={1} />
            <line x1={toX(0)} y1={0} x2={toX(0)} y2={H} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.65} />

            {/* Root-locus sweep trail */}
            {locusPoints.flatMap((grp, gi) =>
              grp.map((pt, pi) => (
                <circle
                  key={`tr-${gi}-${pi}`}
                  cx={toX(pt.re)}
                  cy={toY(pt.im)}
                  r={1.7}
                  fill="#38bdf8"
                  fillOpacity={0.38}
                />
              ))
            )}

            {/* Open-loop zeros */}
            {(backendEval?.open_zeros ?? []).map((z, idx) => (
              <circle key={`oz-${idx}`} cx={toX(z)} cy={toY(0)} r={5} fill="none" stroke="#22d3ee" strokeWidth={2} />
            ))}

            {/* Current closed-loop poles */}
            {polesToDraw.map((p, idx) => {
              const cx = toX(p.re);
              const cy = toY(p.im);
              const bad = p.re >= 0;
              return (
                <g key={`cp-${idx}`}>
                  <line x1={cx - 5} y1={cy - 5} x2={cx + 5} y2={cy + 5} stroke={bad ? "#fb7185" : "#fbbf24"} strokeWidth={2.5} />
                  <line x1={cx - 5} y1={cy + 5} x2={cx + 5} y2={cy - 5} stroke={bad ? "#fb7185" : "#fbbf24"} strokeWidth={2.5} />
                </g>
              );
            })}

            <text x={toX(0) + 6} y={18} fill="#fda4af" fontSize={10}>RHP Unstable Re(s) &gt; 0</text>
            <text x={14} y={18} fill="#94a3b8" fontSize={10}>LHP Stable Decay (s = σ + jω)</text>
          </svg>
          <div className="mt-2 text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Feedback Loop Gain (K)</span>
              <span className="font-mono text-amber-300">{gainK.toFixed(1)}</span>
            </div>
            <input type="range" min={0.5} max={75} step={0.5} value={gainK} onChange={(e) => setGainK(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Transport / Network Delay (τ)</span>
              <span className="font-mono text-cyan-300">{delayS.toFixed(2)}s</span>
            </div>
            <input type="range" min={0} max={1.0} step={0.02} value={delayS} onChange={(e) => setDelayS(Number(e.target.value))} className="w-full accent-cyan-400" />
          </label>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Gain Margin</div>
              <div className="text-sm font-bold text-amber-300">{backendEval ? `${backendEval.gain_margin_db.toFixed(1)} dB` : "—"}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Phase Margin</div>
              <div className={`text-sm font-bold ${(backendEval?.phase_margin_deg ?? 90) > 25 ? "text-emerald-300" : "text-rose-400"}`}>
                {backendEval ? `${backendEval.phase_margin_deg.toFixed(1)}°` : "—"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Delay Margin</div>
              <div className="text-sm font-bold text-cyan-300">{backendEval ? `${backendEval.delay_margin_s.toFixed(2)}s` : "—"}</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1 text-[11px] font-mono text-slate-300">
            <div className="text-[10px] font-sans font-semibold text-slate-400 uppercase">Closed-Loop Poles</div>
            {polesToDraw.map((p, i) => (
              <div key={i} className={p.re >= 0 ? "text-rose-400" : "text-emerald-300"}>
                s{i + 1} = {p.re >= 0 ? "+" : ""}{p.re.toFixed(3)} {p.im >= 0 ? "+" : "−"} j{Math.abs(p.im).toFixed(3)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
