import { useEffect, useMemo, useState } from "react";
import { Box } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeometryCurriculum, GeometrySpatialResult } from "../../../core/types";
import { evaluateSpatial3D } from "../geometryMath";

export function Spatial3DLab({
  presets,
  initialPreset,
}: {
  presets: GeometryCurriculum["spatial_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "double_cube_8x_volume");
  const [shape, setShape] = useState<GeometrySpatialResult["shape"]>(matched?.shape ?? "cube");
  const [scaleK, setScaleK] = useState(matched?.scale_k ?? 2.0);
  const [yawDeg, setYawDeg] = useState(matched?.yaw_deg ?? 35.0);
  const [pitchDeg, setPitchDeg] = useState(matched?.pitch_deg ?? 22.0);
  const [backendEval, setBackendEval] = useState<GeometrySpatialResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setShape(p.shape);
    setScaleK(p.scale_k);
    setYawDeg(p.yaw_deg);
    setPitchDeg(p.pitch_deg);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeometrySpatial({ shape, scale_k: scaleK, yaw_deg: yawDeg, pitch_deg: pitchDeg })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [shape, scaleK, yawDeg, pitchDeg]);

  const localRes = useMemo(
    () => evaluateSpatial3D({ shape, scaleK, yawDeg, pitchDeg }),
    [shape, scaleK, yawDeg, pitchDeg]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setShape(p.shape);
    setScaleK(p.scale_k);
    setYawDeg(p.yaw_deg);
    setPitchDeg(p.pitch_deg);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
            Play Lab 4 · Galileo Square–Cube Law (k² vs k³) &amp; 3D Rotation Wireframes
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Watch surface area grow quadratically (k²) while volume explodes cubically (k³) and rotate 3D solids live onto 2D screens!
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
                  ? "border-pink-500/60 bg-pink-500/15 text-pink-200"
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
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <Box className="h-4 w-4 text-pink-400" />
              Solid Shape, Scale k &amp; Euler View
            </div>
            <div className="flex gap-1">
              {(["cube", "sphere", "cone", "pyramid"] as const).map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setShape(sh)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold capitalize ${
                    shape === sh
                      ? "border-pink-500/50 bg-pink-500/15 text-pink-200"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {sh}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Linear Scale Factor k</span>
                <span className="font-mono text-pink-300">{res.scale_k.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.0}
                step={0.1}
                value={scaleK}
                onChange={(e) => setScaleK(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Camera Yaw θ</span>
                <span className="font-mono text-sky-300">{res.yaw_deg.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={2}
                value={yawDeg}
                onChange={(e) => setYawDeg(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Camera Pitch φ</span>
                <span className="font-mono text-emerald-300">{res.pitch_deg.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min={-80}
                max={80}
                step={2}
                value={pitchDeg}
                onChange={(e) => setPitchDeg(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Area (k²)</div>
              <div className="font-mono text-sm font-bold text-sky-300">{res.surface_area}</div>
              <div className="text-[10.5px] text-slate-400">{res.area_multiplier}x</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Volume (k³)</div>
              <div className="font-mono text-sm font-bold text-pink-300">{res.volume}</div>
              <div className="text-[10.5px] text-slate-400">{res.volume_multiplier}x</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">SA / Vol</div>
              <div className="font-mono text-sm font-bold text-amber-300">{res.sa_to_vol_ratio}</div>
              <div className="text-[10.5px] text-slate-400">∝ 1/k cooling</div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-pink-500/20 bg-pink-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Live Orthographic 3D Rotation Wireframe</div>
            <div className="text-[11px] font-mono text-slate-400">
              Area {res.area_multiplier}x vs Vol {res.volume_multiplier}x
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 310 196" className="w-full h-56">
              {res.projected_edges.map((edge, idx) => (
                <line
                  key={idx}
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke="#ec4899"
                  strokeOpacity={0.85}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              ))}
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
