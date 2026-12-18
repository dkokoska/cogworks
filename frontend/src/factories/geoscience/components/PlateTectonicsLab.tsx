import { useEffect, useMemo, useState } from "react";
import { Mountain } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeoscienceCurriculum, GeosciencePlateResult } from "../../../core/types";
import { evaluatePlateTectonics } from "../geoscienceMath";

export function PlateTectonicsLab({
  presets,
  initialPreset,
}: {
  presets: GeoscienceCurriculum["plate_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "mariana_subduction");
  const [boundaryType, setBoundaryType] = useState<GeosciencePlateResult["boundary_type"]>(
    matched?.boundary_type ?? "convergent_subduction"
  );
  const [speedCmYr, setSpeedCmYr] = useState(matched?.speed_cm_yr ?? 7.5);
  const [ageMyr, setAgeMyr] = useState(matched?.age_myr ?? 20.0);
  const [backendEval, setBackendEval] = useState<GeosciencePlateResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setBoundaryType(p.boundary_type);
    setSpeedCmYr(p.speed_cm_yr);
    setAgeMyr(p.age_myr);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeosciencePlates({ boundary_type: boundaryType, speed_cm_yr: speedCmYr, age_myr: ageMyr })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [boundaryType, speedCmYr, ageMyr]);

  const localRes = useMemo(
    () => evaluatePlateTectonics({ boundaryType, speedCmYr, ageMyr }),
    [boundaryType, speedCmYr, ageMyr]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setBoundaryType(p.boundary_type);
    setSpeedCmYr(p.speed_cm_yr);
    setAgeMyr(p.age_myr);
  };

  const toX = (x: number) => 210 + x * 28;
  const toY = (y: number) => 112 - y * 13;
  const leftPath = res.crust_profile.map((pt) => `${toX(pt.x).toFixed(1)},${toY(pt.y_left).toFixed(1)}`).join(" ");
  const rightPath = res.crust_profile.map((pt) => `${toX(pt.x).toFixed(1)},${toY(pt.y_right).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
            Play Lab 1 · Lithospheric Plate Boundaries, Relief &amp; Deep Time Displacement
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare dense oceanic subduction slabs, towering continental collisions, seafloor spreading ridges &amp; sideways transform faults!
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
                  ? "border-orange-500/60 bg-orange-500/15 text-orange-200"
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
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <Mountain className="h-4 w-4 text-orange-400" />
              Boundary Type, Rate &amp; Time
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {(
              [
                ["convergent_subduction", "Subduction"],
                ["convergent_collision", "Collision"],
                ["divergent_ridge", "Divergent Ridge"],
                ["transform_fault", "Transform"],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setBoundaryType(val)}
                className={`rounded-lg border px-2 py-1.5 font-semibold ${
                  boundaryType === val
                    ? "border-orange-500/60 bg-orange-500/15 text-orange-200"
                    : "border-slate-800 bg-slate-950 text-slate-400"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Relative Plate Speed</span>
                <span className="font-mono text-orange-300">{res.speed_cm_yr.toFixed(1)} cm/yr</span>
              </div>
              <input
                type="range"
                min={1}
                max={15}
                step={0.5}
                value={speedCmYr}
                onChange={(e) => setSpeedCmYr(Number(e.target.value))}
                className="w-full accent-orange-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Geological Time Span</span>
                <span className="font-mono text-sky-300">{res.age_myr.toFixed(0)} Myr</span>
              </div>
              <input
                type="range"
                min={1}
                max={80}
                step={1}
                value={ageMyr}
                onChange={(e) => setAgeMyr(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Travel</div>
              <div className="font-mono text-sm font-bold text-white">{res.displacement_km} km</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Relief</div>
              <div className={`font-mono text-sm font-bold ${res.trench_or_peak_km < 0 ? "text-sky-300" : "text-amber-300"}`}>
                {res.trench_or_peak_km >= 0 ? `+${res.trench_or_peak_km}` : res.trench_or_peak_km} km
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Max Quake</div>
              <div className="font-mono text-sm font-bold text-rose-300">{res.quake_depth_km} km</div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Crust Cross-Section Profile</div>
            <div className="text-[11px] font-mono text-orange-300">Volcanism: {res.volcanism_level}</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 420 200" className="w-full h-56">
              <line x1={20} y1={112} x2={400} y2={112} stroke="#1e293b" strokeDasharray="3 3" />
              <line x1={210} y1={18} x2={210} y2={186} stroke="#334155" strokeWidth={1} />
              <polyline fill="none" stroke="#38bdf8" strokeWidth={2.5} points={leftPath} />
              <polyline fill="none" stroke="#f97316" strokeWidth={2.5} points={rightPath} />
              <text x={32} y={28} fontSize="9.5" fill="#38bdf8">Left Plate</text>
              <text x={330} y={28} fontSize="9.5" fill="#f97316">Right Plate</text>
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
