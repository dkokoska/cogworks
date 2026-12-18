import { useEffect, useMemo, useState } from "react";
import { RotateCw, Shapes } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { TopologyCurriculum, TopologyEulerResult } from "../../../core/types";
import { evaluateEulerSurface, projectSurfaceMesh, type TopologySurfaceKind } from "../topologyMath";

export function EulerGaussBonnetLab({
  presets,
  initialPreset,
}: {
  presets: TopologyCurriculum["euler_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "sphere_dented");
  const [surface, setSurface] = useState<TopologySurfaceKind>(matched?.surface || "sphere");
  const [subdivisions, setSubdivisions] = useState(matched?.subdivisions ?? 2);
  const [bumpAmp, setBumpAmp] = useState(matched?.bump_amp ?? 0.72);
  const [yawDeg, setYawDeg] = useState(28);
  const [pitchDeg, setPitchDeg] = useState(24);
  const [autoSpin, setAutoSpin] = useState(false);
  const [backendEval, setBackendEval] = useState<TopologyEulerResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setSurface(p.surface);
    setSubdivisions(p.subdivisions);
    setBumpAmp(p.bump_amp);
  }, [initialPreset, presets]);

  useEffect(() => {
    if (!autoSpin) return;
    const id = window.setInterval(() => {
      setYawDeg((y) => (y + 3) % 360);
    }, 55);
    return () => window.clearInterval(id);
  }, [autoSpin]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateTopologyEuler({ surface, subdivisions, bump_amp: bumpAmp })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [surface, subdivisions, bumpAmp]);

  const localRes = useMemo(
    () => evaluateEulerSurface({ surface, subdivisions, bumpAmp }),
    [surface, subdivisions, bumpAmp]
  );
  const mesh = useMemo(
    () => projectSurfaceMesh(surface, subdivisions, bumpAmp, yawDeg, pitchDeg),
    [surface, subdivisions, bumpAmp, yawDeg, pitchDeg]
  );

  const vCount = backendEval?.vertices ?? localRes.vertices;
  const eCount = backendEval?.edges ?? localRes.edges;
  const fCount = backendEval?.faces ?? localRes.faces;
  const chi = backendEval?.euler_chi ?? localRes.eulerChi;
  const gbInt = backendEval?.gauss_bonnet_integral ?? localRes.gaussBonnetIntegral;
  const kMax = backendEval?.k_max ?? localRes.kMax;
  const kMin = backendEval?.k_min ?? localRes.kMin;
  const orientable = backendEval?.orientable ?? localRes.orientable;
  const boundary = backendEval?.boundary_components ?? localRes.boundaryComponents;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setSurface(p.surface);
    setSubdivisions(p.subdivisions);
    setBumpAmp(p.bump_amp);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            Play Lab 1 · Euler Characteristic χ &amp; Gauss–Bonnet Curvature Conservation
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Refine triangle density or dent surfaces into saddles — V − E + F = 2 − 2g and ∬ K dA = 2πχ refuse to budge.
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
                  ? "border-purple-400 bg-purple-500/20 text-purple-100"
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
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5">
              <Shapes className="h-4 w-4 text-purple-400" />
              3D Projected Manifold Wireframe
            </span>
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                autoSpin
                  ? "border-purple-400/60 bg-purple-500/15 text-purple-200"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
              }`}
            >
              <RotateCw className={`h-3 w-3 ${autoSpin ? "animate-spin" : ""}`} />
              {autoSpin ? "Spinning" : "Auto-Rotate"}
            </button>
          </div>

          <svg viewBox="0 0 320 240" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            {mesh.segments.map((seg, i) => {
              const stroke = seg.k > 0.15 ? "#c084fc" : seg.k < -0.15 ? "#f43f5e" : "#38bdf8";
              return (
                <line
                  key={i}
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke={stroke}
                  strokeOpacity={0.62}
                  strokeWidth={1.1}
                />
              );
            })}
          </svg>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Purple = Positive Dome (K &gt; 0)</span>
            <span>Rose = Saddle Pocket (K &lt; 0)</span>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">Surface Manifold</span>
              <select
                value={surface}
                onChange={(e) => setSurface(e.target.value as TopologySurfaceKind)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="sphere">Sphere (g = 0)</option>
                <option value="torus">Torus (g = 1)</option>
                <option value="double_torus">Double Torus (g = 2)</option>
                <option value="mobius_strip">Möbius Strip (Non-Orientable)</option>
                <option value="klein_bottle">Klein Bottle (Non-Orientable)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Subdivision Density</span>
                <span className="text-purple-300 font-mono">{subdivisions}×</span>
              </div>
              <input
                type="range"
                min={1}
                max={4}
                step={1}
                value={subdivisions}
                onChange={(e) => setSubdivisions(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Bump Dent Amplitude</span>
                <span className="text-rose-300 font-mono">{bumpAmp.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={bumpAmp}
                onChange={(e) => setBumpAmp(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="col-span-2 sm:col-span-2 block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Camera Yaw</span>
                <span className="font-mono text-slate-200">{yawDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={yawDeg}
                onChange={(e) => setYawDeg(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>
            <label className="col-span-2 sm:col-span-2 block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Camera Pitch</span>
                <span className="font-mono text-slate-200">{pitchDeg}°</span>
              </div>
              <input
                type="range"
                min={-75}
                max={75}
                value={pitchDeg}
                onChange={(e) => setPitchDeg(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">V − E + F = χ</div>
              <div className="text-lg font-bold text-purple-300 font-mono">
                {chi >= 0 ? `+${chi}` : chi}
              </div>
              <div className="text-[10.5px] text-slate-400 font-mono">
                {vCount} − {eCount} + {fCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">∬ K dA (Total)</div>
              <div className="text-lg font-bold text-cyan-300 font-mono">
                {gbInt.toFixed(3)}
              </div>
              <div className="text-[10.5px] text-slate-400">Exact 2π·({chi})</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Local K Range</div>
              <div className="text-sm font-bold text-rose-300 font-mono">
                [{kMin.toFixed(2)}, +{kMax.toFixed(2)}]
              </div>
              <div className="text-[10.5px] text-slate-400">Swings with dent</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Orientability</div>
              <div className={`text-sm font-bold ${orientable ? "text-emerald-300" : "text-amber-300"}`}>
                {orientable ? "Orientable" : "Non-Orientable"}
              </div>
              <div className="text-[10.5px] text-slate-400">{boundary} boundary loop(s)</div>
            </div>
          </div>

          <div className="rounded-xl border border-purple-500/25 bg-purple-500/10 p-3 text-xs text-purple-100">
            {backendEval?.summary ||
              `${localRes.label}: V−E+F = ${vCount}−${eCount}+${fCount} = ${chi}; ∬K dA = ${gbInt.toFixed(3)} conserved!`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
