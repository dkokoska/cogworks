import { useEffect, useMemo, useState } from "react";
import { Network } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { TopologyCurriculum, TopologyTdaResult } from "../../../core/types";
import { evaluatePersistentHomology, type TopologyDatasetKind } from "../topologyMath";

export function PersistentHomologyLab({
  presets,
  initialPreset,
}: {
  presets: TopologyCurriculum["tda_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "noisy_ring_h1");
  const [dataset, setDataset] = useState<TopologyDatasetKind>(matched?.dataset || "noisy_circle");
  const [epsilon, setEpsilon] = useState(matched?.epsilon ?? 0.65);
  const [noise, setNoise] = useState(matched?.noise ?? 0.08);
  const [backendEval, setBackendEval] = useState<TopologyTdaResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setDataset(p.dataset);
    setEpsilon(p.epsilon);
    setNoise(p.noise);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateTopologyTda({ dataset, epsilon, noise, seed: 19 })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [dataset, epsilon, noise]);

  const localRes = useMemo(
    () => evaluatePersistentHomology({ dataset, epsilon, noise, seed: 19 }),
    [dataset, epsilon, noise]
  );

  const pts = backendEval?.points ?? localRes.points;
  const edges = backendEval?.edges ?? localRes.edges;
  const triangles = backendEval?.triangles ?? localRes.triangles;
  const beta0 = backendEval?.beta0 ?? localRes.beta0;
  const beta1 = backendEval?.beta1 ?? localRes.beta1;
  const h0Bars = backendEval?.h0_bars ?? localRes.h0Bars;
  const h1Bars = backendEval?.h1_bars ?? localRes.h1Bars;
  const maxPers = backendEval?.max_h1_persistence ?? localRes.maxH1Persistence;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setDataset(p.dataset);
    setEpsilon(p.epsilon);
    setNoise(p.noise);
  };

  const toSvg = (pt: { x: number; y: number }) => ({
    sx: 135 + pt.x * 68,
    sy: 112 - pt.y * 68,
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 4 · Vietoris–Rips Simplicial Filtration &amp; Persistent Homology Barcodes
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Grow ε-balls across noisy point clouds — compute GF(2) Betti numbers β₀ (islands) &amp; β₁ (unfilled loops).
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
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Network className="h-4 w-4 text-emerald-400" />
              Vietoris–Rips Simplicial Complex (ε = {epsilon.toFixed(2)})
            </span>
            <span className="font-mono text-emerald-300">
              β₀={beta0} · β₁={beta1}
            </span>
          </div>

          <svg viewBox="0 0 270 224" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            {/* ε/2 disks */}
            {pts.map((pt, i) => {
              const p = toSvg(pt);
              return (
                <circle
                  key={`b-${i}`}
                  cx={p.sx}
                  cy={p.sy}
                  r={(epsilon * 68) / 2}
                  fill="rgba(16,185,129,0.06)"
                  stroke="rgba(16,185,129,0.16)"
                  strokeWidth={0.7}
                />
              );
            })}
            {/* 2-simplices */}
            {triangles.map(([a, b, c], i) => {
              if (!pts[a] || !pts[b] || !pts[c]) return null;
              const pa = toSvg(pts[a]);
              const pb = toSvg(pts[b]);
              const pc = toSvg(pts[c]);
              return (
                <polygon
                  key={`t-${i}`}
                  points={`${pa.sx},${pa.sy} ${pb.sx},${pb.sy} ${pc.sx},${pc.sy}`}
                  fill="rgba(56,189,248,0.18)"
                />
              );
            })}
            {/* 1-simplices */}
            {edges.map(([u, v], i) => {
              if (!pts[u] || !pts[v]) return null;
              const pu = toSvg(pts[u]);
              const pv = toSvg(pts[v]);
              return (
                <line
                  key={`e-${i}`}
                  x1={pu.sx}
                  y1={pu.sy}
                  x2={pv.sx}
                  y2={pv.sy}
                  stroke="#38bdf8"
                  strokeOpacity={0.75}
                  strokeWidth={1.15}
                />
              );
            })}
            {/* 0-simplices */}
            {pts.map((pt, i) => {
              const p = toSvg(pt);
              return <circle key={`p-${i}`} cx={p.sx} cy={p.sy} r={3.2} fill="#10b981" stroke="#050811" strokeWidth={1} />;
            })}
          </svg>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">Point Cloud Shape</span>
              <select
                value={dataset}
                onChange={(e) => setDataset(e.target.value as TopologyDatasetKind)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="noisy_circle">Noisy Circle (S¹)</option>
                <option value="figure_eight_loops">Figure-Eight Loops (S¹ ∨ S¹)</option>
                <option value="two_clusters">Two Solid Clusters</option>
                <option value="concentric_rings">Concentric Dual Rings</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Filtration Radius ε</span>
                <span className="text-emerald-300 font-mono">{epsilon.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.12}
                max={2.1}
                step={0.04}
                value={epsilon}
                onChange={(e) => setEpsilon(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Sample Noise</span>
                <span className="text-amber-300 font-mono">{noise.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={0.32}
                step={0.02}
                value={noise}
                onChange={(e) => setNoise(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Betti β₀ (Islands)</div>
              <div className="text-lg font-bold text-sky-300 font-mono">{beta0}</div>
              <div className="text-[10.5px] text-slate-400">Connected comps</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Betti β₁ (Loops)</div>
              <div className="text-lg font-bold text-emerald-300 font-mono">{beta1}</div>
              <div className="text-[10.5px] text-slate-400">Over GF(2) ∂₂ rank</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Edges / Tris</div>
              <div className="text-lg font-bold text-white font-mono">
                {edges.length} / {triangles.length}
              </div>
              <div className="text-[10.5px] text-slate-400">Simplices ≤ ε</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Longest H₁ Bar</div>
              <div className="text-lg font-bold text-purple-300 font-mono">{maxPers.toFixed(2)}</div>
              <div className="text-[10.5px] text-slate-400">Death − Birth span</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
            <div className="flex justify-between text-[11px] font-semibold text-slate-300">
              <span>Persistence Barcode (Blue = H₀ Components · Green = H₁ Loops)</span>
              <span className="font-mono text-amber-300">Cursor ε = {epsilon.toFixed(2)}</span>
            </div>
            <svg viewBox="0 0 360 96" className="w-full">
              {h0Bars.slice(0, 4).map((b, i) => (
                <line
                  key={`h0-${i}`}
                  x1={(b.birth / 2.2) * 350 + 5}
                  y1={10 + i * 9}
                  x2={(b.death / 2.2) * 350 + 5}
                  y2={10 + i * 9}
                  stroke="#38bdf8"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              ))}
              {h1Bars.slice(0, 4).map((b, i) => (
                <line
                  key={`h1-${i}`}
                  x1={(b.birth / 2.2) * 350 + 5}
                  y1={52 + i * 10}
                  x2={(b.death / 2.2) * 350 + 5}
                  y2={52 + i * 10}
                  stroke="#10b981"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              ))}
              <line
                x1={(Math.min(2.16, epsilon) / 2.2) * 350 + 5}
                y1={0}
                x2={(Math.min(2.16, epsilon) / 2.2) * 350 + 5}
                y2={94}
                stroke="#fbbf24"
                strokeDasharray="3 2"
                strokeWidth={1.5}
              />
            </svg>
          </div>

          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-100">
            {backendEval?.summary ||
              `${dataset} at ε=${epsilon.toFixed(2)}: β₀=${beta0} components, β₁=${beta1} unfilled cycles.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
