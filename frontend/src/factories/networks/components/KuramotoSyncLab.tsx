import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { NetworksCurriculum, NetworksKuramotoResult } from "../../../core/types";
import { simulateKuramotoOrder, stepKuramotoPhases } from "../networksMath";

export function KuramotoSyncLab({
  presets,
  initialPreset,
}: {
  presets: NetworksCurriculum["kuramoto_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "locked_fireflies");
  const [couplingK, setCouplingK] = useState(matched?.coupling_k ?? 3.2);
  const [freqSpread, setFreqSpread] = useState(matched?.freq_spread ?? 0.85);
  const [running, setRunning] = useState(true);
  const [backendEval, setBackendEval] = useState<NetworksKuramotoResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const oscCount = 32;
  const initOsc = (spread: number) => {
    let s = 5;
    const rand = () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return (s + 0.5) / 4294967296;
    };
    const omegas = new Float64Array(oscCount);
    let mean = 0;
    for (let i = 0; i < oscCount; i++) {
      const u1 = Math.max(1e-7, rand());
      omegas[i] = spread * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rand());
      mean += omegas[i];
    }
    mean /= oscCount;
    for (let i = 0; i < oscCount; i++) omegas[i] -= mean;
    const thetas = new Float64Array(oscCount);
    for (let i = 0; i < oscCount; i++) thetas[i] = rand() * Math.PI * 2;
    return { thetas, omegas };
  };

  const simRef = useRef(initOsc(freqSpread));

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setCouplingK(p.coupling_k);
    setFreqSpread(p.freq_spread);
    simRef.current = initOsc(p.freq_spread);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setCouplingK(p.coupling_k);
    setFreqSpread(p.freq_spread);
    simRef.current = initOsc(p.freq_spread);
  };

  useEffect(() => {
    simRef.current = initOsc(freqSpread);
  }, [freqSpread]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateNetworksKuramoto({ coupling_k: couplingK, freq_spread: freqSpread, n_osc: 32, steps: 120, seed: 5 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [couplingK, freqSpread]);

  const localSim = useMemo(
    () => simulateKuramotoOrder(couplingK, freqSpread, 32, 120, 5),
    [couplingK, freqSpread]
  );

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          let r = 0;
          let psi = 0;
          if (running) {
            const stepped = stepKuramotoPhases(simRef.current.thetas, simRef.current.omegas, couplingK, 0.06);
            simRef.current.thetas = stepped.next;
            r = stepped.orderR;
            psi = stepped.meanPsi;
          } else {
            const stepped = stepKuramotoPhases(simRef.current.thetas, simRef.current.omegas, couplingK, 0);
            r = stepped.orderR;
            psi = stepped.meanPsi;
          }

          const W = canvas.width;
          const H = canvas.height;
          ctx.fillStyle = "#080c15";
          ctx.fillRect(0, 0, W, H);

          const cx = W / 2;
          const cy = H / 2;
          const rad = 98;

          ctx.strokeStyle = "#1e293b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();

          // Order parameter centroid arrow
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + r * rad * Math.cos(psi), cy + r * rad * Math.sin(psi));
          ctx.stroke();

          // Firefly dots around ring
          const th = simRef.current.thetas;
          for (let i = 0; i < th.length; i++) {
            const px = cx + rad * Math.cos(th[i]);
            const py = cy + rad * Math.sin(th[i]);
            const flash = Math.cos(th[i] - psi) > 0.7;
            ctx.fillStyle = flash ? "#34d399" : "#f59e0b";
            ctx.beginPath();
            ctx.arc(px, py, flash ? 6 : 4.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = "#94a3b8";
          ctx.font = "12px monospace";
          ctx.fillText(`Live Order r = ${r.toFixed(2)}`, 14, 22);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [running, couplingK]);

  const currentPreset = presets.find((p) => p.id === presetId);
  const kc = backendEval?.critical_kc ?? localSim.criticalKc;
  const finalR = backendEval?.order_r ?? localSim.orderR;
  const synced = backendEval?.is_synced ?? localSim.isSynced;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 3 · Kuramoto Firefly Swarm &amp; Critical Sync
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Pull oscillators past critical coupling Kc = √(8/π)σ_ω to watch emergent phase lock without any leader clock.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? "Pause Swarm" : "Run Swarm"}
          </button>
          <button
            type="button"
            onClick={() => {
              simRef.current = initOsc(freqSpread);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-200 hover:border-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Scramble Phases
          </button>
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
                ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          <canvas ref={canvasRef} width={440} height={260} className="w-full h-auto rounded-xl border border-slate-800/80" />
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Mutual Coupling Strength (K) · Critical Kc ≈ {kc.toFixed(2)}</span>
              <span className="font-mono text-emerald-300">{couplingK.toFixed(2)}</span>
            </div>
            <input type="range" min={0} max={5.5} step={0.1} value={couplingK} onChange={(e) => setCouplingK(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Intrinsic Frequency Spread (σ_ω)</span>
              <span className="font-mono text-amber-300">{freqSpread.toFixed(2)}</span>
            </div>
            <input type="range" min={0.2} max={2.4} step={0.05} value={freqSpread} onChange={(e) => setFreqSpread(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>

          {/* Mini r(t) convergence curve */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2">
            <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1">
              Order Parameter r(t) Evolution · {synced ? "PHASE-LOCKED" : "Incoherent"}
            </div>
            <svg viewBox="0 0 260 66" className="w-full h-auto">
              <path
                d={(backendEval?.r_history ?? localSim.rHistory)
                  .map((pt, i, arr) => `${i === 0 ? "M" : "L"} ${(6 + (i / Math.max(1, arr.length - 1)) * 248).toFixed(1)} ${(60 - pt.r * 52).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                stroke="#34d399"
                strokeWidth={2}
              />
            </svg>
          </div>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Final Order r</div>
              <div className={`text-sm font-bold ${synced ? "text-emerald-300" : "text-amber-300"}`}>{finalR.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Critical Kc</div>
              <div className="text-sm font-bold text-cyan-300">{kc.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Ratio K / Kc</div>
              <div className="text-sm font-bold text-slate-200">{(couplingK / Math.max(0.05, kc)).toFixed(2)}×</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
