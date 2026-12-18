import { useEffect, useMemo, useState } from "react";
import { Orbit } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeometryConicResult, GeometryCurriculum } from "../../../core/types";
import { evaluateConic } from "../geometryMath";

export function ConicSectionsLab({
  presets,
  initialPreset,
}: {
  presets: GeometryCurriculum["conics_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "kepler_ellipse");
  const [eccentricity, setEccentricity] = useState(matched?.eccentricity ?? 0.65);
  const [semiLatus, setSemiLatus] = useState(matched?.semi_latus ?? 3.0);
  const [backendEval, setBackendEval] = useState<GeometryConicResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setEccentricity(p.eccentricity);
    setSemiLatus(p.semi_latus);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeometryConics({ eccentricity, semi_latus: semiLatus })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [eccentricity, semiLatus]);

  const localRes = useMemo(
    () => evaluateConic({ eccentricity, semiLatus }),
    [eccentricity, semiLatus]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setEccentricity(p.eccentricity);
    setSemiLatus(p.semi_latus);
  };

  // Polar plot center at (240, 100), pixel scale 13px per unit (-12..12)
  const fx = 240;
  const fy = 100;
  const scale = 12;
  const poly = res.points.map((pt) => `${(fx + pt.x * scale).toFixed(1)},${(fy - pt.y * scale).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
            Play Lab 3 · Conic Sections, Polar Focus &amp; Eccentricity Thresholds
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Sweep eccentricity e across r = p / (1 + e cos θ) to transition seamlessly across Circle (e=0), Ellipse (e&lt;1), Parabola (e=1) &amp; Hyperbola (e&gt;1)!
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
                  ? "border-rose-500/60 bg-rose-500/15 text-rose-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <Orbit className="h-4 w-4 text-rose-400" />
            Polar Conic Controls
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Eccentricity e (0 Circle → 1 Escape → 2 Hyperbola)</span>
                <span className="font-mono text-rose-300">{res.eccentricity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={2.2}
                step={0.05}
                value={eccentricity}
                onChange={(e) => setEccentricity(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Semi-Latus Rectum p (focus scale)</span>
                <span className="font-mono text-sky-300">{res.semi_latus.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={0.25}
                value={semiLatus}
                onChange={(e) => setSemiLatus(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Conic Family</div>
              <div className="font-mono text-base font-bold uppercase text-white">{res.conic_type}</div>
              <div className={`text-[11px] ${res.bound_orbit ? "text-emerald-300" : "text-amber-300"}`}>
                {res.bound_orbit ? "Closed Bound Orbit (e < 1)" : "Open Escape Trajectory (e >= 1)"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Periapsis / Apoapsis</div>
              <div className="font-mono text-sm font-bold text-rose-300">
                r_min = {res.periapsis} · r_max = {res.apoapsis !== null ? res.apoapsis : "∞"}
              </div>
              <div className="text-[11px] text-slate-400">
                a = {res.semi_major_a !== null ? res.semi_major_a : "∞"} · b = {res.semi_minor_b !== null ? res.semi_minor_b : "∞"}
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Focus-Centered Conic Locus</div>
            <div className="text-[11px] font-mono text-slate-400">r(θ) = p / (1 + e cos θ)</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 420 200" className="w-full h-56">
              <line x1={20} y1={fy} x2={400} y2={fy} stroke="#1e293b" strokeWidth={1} />
              <line x1={fx} y1={14} x2={fx} y2={186} stroke="#1e293b" strokeWidth={1} />

              {res.bound_orbit ? (
                <polygon points={poly} fill="#f43f5e" fillOpacity={0.12} stroke="#fb7185" strokeWidth={2.2} />
              ) : (
                <polyline points={poly} fill="none" stroke="#f59e0b" strokeWidth={2.2} />
              )}

              {/* Focal Point */}
              <circle cx={fx} cy={fy} r={5} fill="#fbbf24" stroke="#0f172a" strokeWidth={1.5} />
              <text x={fx + 8} y={fy - 6} fontSize="9.5" fill="#fde68a">
                Focus F1
              </text>
              <line x1={fx} y1={fy} x2={fx + res.periapsis * scale} y2={fy} stroke="#38bdf8" strokeDasharray="3 2" strokeWidth={1.5} />
              <circle cx={fx + res.periapsis * scale} cy={fy} r={3.5} fill="#38bdf8" />
            </svg>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-slate-300">
            {res.summary}
          </div>
        </div>
      </div>
    </div>
  );
}
