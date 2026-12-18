import { useEffect, useMemo, useState } from "react";
import { Compass } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { TopologyCurriculum, TopologyHolonomyResult } from "../../../core/types";
import { evaluateHolonomyTransport, type TopologyGeometryKind } from "../topologyMath";

export function HolonomyGeodesicLab({
  presets,
  initialPreset,
}: {
  presets: TopologyCurriculum["holonomy_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "sphere_octant_90");
  const [geometry, setGeometry] = useState<TopologyGeometryKind>(matched?.geometry || "spherical");
  const [loopScale, setLoopScale] = useState(matched?.loop_scale ?? 0.5);
  const [phasePct, setPhasePct] = useState(100);
  const [backendEval, setBackendEval] = useState<TopologyHolonomyResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setGeometry(p.geometry);
    setLoopScale(p.loop_scale);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateTopologyHolonomy({ geometry, loop_scale: loopScale })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [geometry, loopScale]);

  const localRes = useMemo(
    () => evaluateHolonomyTransport({ geometry, loopScale }),
    [geometry, loopScale]
  );

  const angleSum = backendEval?.angle_sum_deg ?? localRes.angleSumDeg;
  const holonomy = backendEval?.holonomy_deg ?? localRes.holonomyDeg;
  const curvK = backendEval?.curvature_k ?? localRes.curvatureK;
  const area = backendEval?.enclosed_area ?? localRes.enclosedArea;
  const rotatedNow = (holonomy * phasePct) / 100;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setGeometry(p.geometry);
    setLoopScale(p.loop_scale);
    setPhasePct(100);
  };

  // Visual geodesic triangle coordinates
  const radScale = 0.45 + 0.55 * loopScale;
  const cx = 155;
  const cy = 122;
  const pTop = { x: cx, y: cy - 82 * radScale };
  const pLeft = { x: cx - 76 * radScale, y: cy + 56 * radScale };
  const pRight = { x: cx + 76 * radScale, y: cy + 56 * radScale };

  const pathD =
    geometry === "spherical"
      ? `M ${pTop.x} ${pTop.y} Q ${pLeft.x - 24 * radScale} ${cy} ${pLeft.x} ${pLeft.y} Q ${cx} ${pRight.y + 24 * radScale} ${pRight.x} ${pRight.y} Q ${pRight.x + 24 * radScale} ${cy} ${pTop.x} ${pTop.y} Z`
      : geometry === "hyperbolic"
        ? `M ${pTop.x} ${pTop.y} Q ${cx - 18 * radScale} ${cy + 8} ${pLeft.x} ${pLeft.y} Q ${cx} ${pRight.y - 24 * radScale} ${pRight.x} ${pRight.y} Q ${cx + 18 * radScale} ${cy + 8} ${pTop.x} ${pTop.y} Z`
        : `M ${pTop.x} ${pTop.y} L ${pLeft.x} ${pLeft.y} L ${pRight.x} ${pRight.y} Z`;

  const arrowAng = (-Math.PI / 2) + (rotatedNow * Math.PI) / 180;
  const ax = pTop.x + 26 * Math.cos(arrowAng);
  const ay = pTop.y + 26 * Math.sin(arrowAng);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 2 · Geodesic Triangle Excess &amp; Parallel-Transport Holonomy
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Walk straight geodesic triangles in Spherical (K=+1), Flat (K=0), or Poincaré Hyperbolic (K=−1) curvature.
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
                  ? "border-sky-400 bg-sky-500/20 text-sky-100"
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
              <Compass className="h-4 w-4 text-sky-400" />
              Geodesic Loop &amp; Vector Rotation
            </span>
            <span className="font-mono text-sky-300">K = {curvK > 0 ? "+1" : curvK < 0 ? "−1" : "0"}</span>
          </div>

          <svg viewBox="0 0 310 240" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            <circle
              cx={cx}
              cy={cy}
              r={102}
              fill={geometry === "hyperbolic" ? "rgba(16,185,129,0.04)" : geometry === "spherical" ? "rgba(56,189,248,0.05)" : "transparent"}
              stroke={geometry === "euclidean" ? "#1e293b" : "#334155"}
              strokeDasharray={geometry === "euclidean" ? "4 4" : undefined}
            />
            <path
              d={pathD}
              fill={curvK > 0 ? "rgba(56,189,248,0.14)" : curvK < 0 ? "rgba(244,63,94,0.14)" : "rgba(148,163,184,0.12)"}
              stroke={curvK > 0 ? "#38bdf8" : curvK < 0 ? "#f43f5e" : "#94a3b8"}
              strokeWidth={2}
            />
            {/* Start reference vector (dashed gold) */}
            <line x1={pTop.x} y1={pTop.y} x2={pTop.x} y2={pTop.y - 26} stroke="#fbbf24" strokeDasharray="3 2" strokeWidth={1.6} />
            {/* Transported final vector (bright emerald) */}
            <line x1={pTop.x} y1={pTop.y} x2={ax} y2={ay} stroke="#10b981" strokeWidth={2.8} strokeLinecap="round" />
            <circle cx={ax} cy={ay} r={3.5} fill="#10b981" />
            <circle cx={pTop.x} cy={pTop.y} r={4} fill="#ffffff" />
            <text x={14} y={224} fill="#94a3b8" fontSize="10">
              Dashed Gold = Start Arrow · Green = After Loop Transport
            </text>
          </svg>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">Manifold Geometry</span>
              <select
                value={geometry}
                onChange={(e) => setGeometry(e.target.value as TopologyGeometryKind)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="spherical">Sphere (K = +1)</option>
                <option value="euclidean">Euclidean Plane (K = 0)</option>
                <option value="hyperbolic">Poincaré Disk (K = −1)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Loop Scale</span>
                <span className="text-sky-300 font-mono">{loopScale.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.15}
                max={1.0}
                step={0.05}
                value={loopScale}
                onChange={(e) => setLoopScale(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Transport Progress</span>
                <span className="text-emerald-300 font-mono">{phasePct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={phasePct}
                onChange={(e) => setPhasePct(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Triangle Angle Sum</div>
              <div className="text-lg font-bold text-white font-mono">{angleSum.toFixed(1)}°</div>
              <div className="text-[10.5px] text-slate-400">vs 180° flat baseline</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Holonomy Twist</div>
              <div
                className={`text-lg font-bold font-mono ${
                  holonomy > 1 ? "text-sky-300" : holonomy < -1 ? "text-rose-300" : "text-slate-300"
                }`}
              >
                {holonomy >= 0 ? `+${holonomy.toFixed(1)}°` : `${holonomy.toFixed(1)}°`}
              </div>
              <div className="text-[10.5px] text-slate-400">Excess / Defect</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Vector Now</div>
              <div className="text-lg font-bold text-emerald-300 font-mono">
                {rotatedNow >= 0 ? `+${rotatedNow.toFixed(1)}°` : `${rotatedNow.toFixed(1)}°`}
              </div>
              <div className="text-[10.5px] text-slate-400">From initial heading</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Enclosed Area</div>
              <div className="text-lg font-bold text-purple-300 font-mono">{area.toFixed(3)}</div>
              <div className="text-[10.5px] text-slate-400">|θ| = |∬ K dA|</div>
            </div>
          </div>

          <div className="rounded-xl border border-sky-500/25 bg-sky-500/10 p-3 text-xs text-sky-100">
            {backendEval?.summary ||
              `${geometry} triangle sum = ${angleSum.toFixed(1)}°, net parallel-transport rotation = ${holonomy.toFixed(1)}°.`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
