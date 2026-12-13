import { useEffect, useState } from "react";
import { Activity, Waves } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { QuantumTunnelResult, QuantumWaveResult } from "../../../core/types";

export function WavefunctionPlot({
  initialWavePreset,
  initialTunnelPreset,
}: {
  initialWavePreset?: { n: number; width_nm: number; mix_n2: number; phase_rad: number };
  initialTunnelPreset?: { energy_ev: number; barrier_ev: number; width_nm: number };
}) {
  const [n, setN] = useState(initialWavePreset?.n ?? 1);
  const [widthNm, setWidthNm] = useState(initialWavePreset?.width_nm ?? 1.0);
  const [mixN2, setMixN2] = useState(initialWavePreset?.mix_n2 ?? 0);
  const [phaseRad, setPhaseRad] = useState(initialWavePreset?.phase_rad ?? 0);
  const [waveData, setWaveData] = useState<QuantumWaveResult | null>(null);

  const [energyEv, setEnergyEv] = useState(initialTunnelPreset?.energy_ev ?? 2.0);
  const [barrierEv, setBarrierEv] = useState(initialTunnelPreset?.barrier_ev ?? 4.0);
  const [barrierWidth, setBarrierWidth] = useState(initialTunnelPreset?.width_nm ?? 0.3);
  const [tunnelData, setTunnelData] = useState<QuantumTunnelResult | null>(null);

  useEffect(() => {
    if (initialWavePreset) {
      setN(initialWavePreset.n);
      setWidthNm(initialWavePreset.width_nm);
      setMixN2(initialWavePreset.mix_n2);
      setPhaseRad(initialWavePreset.phase_rad);
    }
  }, [initialWavePreset]);

  useEffect(() => {
    if (initialTunnelPreset) {
      setEnergyEv(initialTunnelPreset.energy_ev);
      setBarrierEv(initialTunnelPreset.barrier_ev);
      setBarrierWidth(initialTunnelPreset.width_nm);
    }
  }, [initialTunnelPreset]);

  useEffect(() => {
    cogworksApi
      .solveWavefunction({ n, width_nm: widthNm, mix_n2: mixN2 > 0 ? mixN2 : null, phase_rad: phaseRad })
      .then(setWaveData)
      .catch(() => {});
  }, [n, widthNm, mixN2, phaseRad]);

  useEffect(() => {
    cogworksApi
      .solveTunneling({ energy_ev: energyEv, barrier_ev: barrierEv, width_nm: barrierWidth })
      .then(setTunnelData)
      .catch(() => {});
  }, [energyEv, barrierEv, barrierWidth]);

  // SVG Wavefunction coordinates
  const W = 540;
  const H = 210;
  const padX = 36;
  const maxAmp = waveData ? Math.max(1.5, ...waveData.points.map((p) => Math.max(Math.abs(p.psi_real), p.prob))) : 2.0;
  const midY = H / 2 + 8;

  const psiPath = waveData
    ? waveData.points
        .map((pt, idx) => {
          const x = padX + (pt.x / waveData.width_nm) * (W - padX * 2);
          const y = midY - (pt.psi_real / maxAmp) * 72;
          return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ")
    : "";

  const probPath = waveData
    ? waveData.points
        .map((pt, idx) => {
          const x = padX + (pt.x / waveData.width_nm) * (W - padX * 2);
          const y = midY - (pt.prob / maxAmp) * 72;
          return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ")
    : "";

  // Tunneling SVG
  const tW = 540;
  const tH = 190;
  const tEnv = tunnelData?.envelope || [];
  const tMinX = tEnv[0]?.x ?? -0.7;
  const tMaxX = tEnv[tEnv.length - 1]?.x ?? 1.0;
  const tx = (x: number) => 28 + ((x - tMinX) / Math.max(0.1, tMaxX - tMinX)) * (tW - 56);
  const tunnelPath = tEnv
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${tx(pt.x).toFixed(1)},${(tH / 2 - pt.psi * 54).toFixed(1)}`)
    .join(" ");

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* 1D Infinite Square Well Solver */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Waves className="h-4 w-4" />
              <span>1D Schrödinger Square Well</span>
            </div>
            <h3 className="text-lg font-bold text-white">Standing Waves &amp; Superposition</h3>
          </div>
          {waveData && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-3 py-1.5 text-right text-xs">
              <div className="text-[10px] text-slate-400">E(n={waveData.n})</div>
              <div className="font-mono font-bold text-cyan-200">{waveData.energy_ev} eV</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-slate-400">State n = {n}</label>
            <input type="range" min={1} max={6} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-cyan-400" />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Width L = {widthNm.toFixed(2)} nm</label>
            <input type="range" min={0.5} max={2.5} step={0.1} value={widthNm} onChange={(e) => setWidthNm(Number(e.target.value))} className="w-full accent-cyan-400" />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Mix State n₂ = {mixN2 || "Off"}</label>
            <select value={mixN2} onChange={(e) => setMixN2(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-white">
              <option value={0}>Pure Eigenstate</option>
              {[1, 2, 3, 4].filter((k) => k !== n).map((k) => (
                <option key={k} value={k}>Mix n={k}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Phase φ = {(phaseRad / Math.PI).toFixed(2)}π</label>
            <input type="range" min={0} max={6.28} step={0.314} value={phaseRad} onChange={(e) => setPhaseRad(Number(e.target.value))} disabled={mixN2 === 0} className="w-full accent-emerald-400 disabled:opacity-40" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
            <rect x={padX} y={18} width={W - padX * 2} height={H - 36} fill="none" stroke="#334155" strokeWidth="1.5" />
            <line x1={padX} y1={midY} x2={W - padX} y2={midY} stroke="#1e293b" strokeDasharray="3 3" />
            {psiPath && <path d={psiPath} fill="none" stroke="#38bdf8" strokeWidth="2.4" />}
            {probPath && <path d={probPath} fill="none" stroke="#10b981" strokeWidth="2.4" strokeDasharray="5 3" />}
            <text x={padX + 6} y={32} fill="#38bdf8" fontSize="10.5" fontWeight="600">― Re ψ(x)</text>
            <text x={padX + 76} y={32} fill="#10b981" fontSize="10.5" fontWeight="600">- - |ψ(x)|² Density</text>
          </svg>
        </div>

        {waveData && (
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className="rounded-lg bg-slate-950 p-2"><div className="text-[10px] text-slate-500">Interior Nodes</div><div className="font-mono font-bold text-white">{waveData.nodes ?? "Superpos."}</div></div>
            <div className="rounded-lg bg-slate-950 p-2"><div className="text-[10px] text-slate-500">⟨x⟩ Mean</div><div className="font-mono font-bold text-emerald-300">{waveData.mean_x_nm} nm</div></div>
            <div className="rounded-lg bg-slate-950 p-2"><div className="text-[10px] text-slate-500">Δx Spread</div><div className="font-mono font-bold text-cyan-300">{waveData.delta_x_nm} nm</div></div>
            <div className="rounded-lg bg-slate-950 p-2"><div className="text-[10px] text-slate-500">∫|ψ|²dx</div><div className="font-mono font-bold text-indigo-300">{waveData.integral_check}</div></div>
          </div>
        )}

        <IntuitionCallout>
          Notice how mixing pure states (e.g. n=1 + n=2) makes <strong>⟨x⟩ shift away from L/2</strong> and sweeping phase φ moves probability density left and right inside the well!
        </IntuitionCallout>
      </div>

      {/* Quantum Barrier Tunneling Simulator */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Activity className="h-4 w-4" />
              <span>Rectangular Barrier Tunneling</span>
            </div>
            <h3 className="text-lg font-bold text-white">Transmission T vs Evanescent Decay</h3>
          </div>
          {tunnelData && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3 py-1.5 text-right text-xs">
              <div className="text-[10px] text-slate-400">Transmission T</div>
              <div className="font-mono font-bold text-emerald-300">{tunnelData.transmission_pct}%</div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-slate-400">Particle E = {energyEv.toFixed(1)} eV</label>
            <input type="range" min={0.4} max={8.0} step={0.2} value={energyEv} onChange={(e) => setEnergyEv(Number(e.target.value))} className="w-full accent-indigo-400" />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Barrier V₀ = {barrierEv.toFixed(1)} eV</label>
            <input type="range" min={1.0} max={9.0} step={0.2} value={barrierEv} onChange={(e) => setBarrierEv(Number(e.target.value))} className="w-full accent-rose-400" />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Width L = {barrierWidth.toFixed(2)} nm</label>
            <input type="range" min={0.1} max={1.0} step={0.05} value={barrierWidth} onChange={(e) => setBarrierWidth(Number(e.target.value))} className="w-full accent-amber-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
          <svg viewBox={`0 0 ${tW} ${tH}`} className="w-full">
            <rect x={tx(0)} y={24} width={Math.max(4, tx(barrierWidth) - tx(0))} height={tH - 48} fill="#f43f5e" opacity="0.18" stroke="#f43f5e" strokeDasharray="3 2" />
            <line x1={20} y1={tH / 2} x2={tW - 20} y2={tH / 2} stroke="#334155" strokeDasharray="3 3" />
            {tunnelPath && <path d={tunnelPath} fill="none" stroke="#a5b4fc" strokeWidth="2.3" />}
            <text x={tx(0) + 4} y={36} fill="#fda4af" fontSize="10" fontWeight="600">Barrier V₀</text>
          </svg>
        </div>

        {tunnelData && (
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Regime: <strong className="text-white">{tunnelData.regime.replace(/_/g, " ")}</strong></span>
              <span className="font-mono text-cyan-300">κ = {tunnelData.kappa_nm_inv} nm⁻¹</span>
            </div>
            <div>
              <div className="mb-1 flex justify-between">
                <span>Transmitted ({tunnelData.transmission_pct}%)</span>
                <span>Reflected ({tunnelData.reflection_pct}%)</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-800">
                <div className="bg-emerald-500 transition-all" style={{ width: `${tunnelData.transmission_pct}%` }} />
                <div className="bg-rose-500 transition-all" style={{ width: `${tunnelData.reflection_pct}%` }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
