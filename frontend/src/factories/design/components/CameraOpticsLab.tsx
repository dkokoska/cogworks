import { useEffect, useMemo, useState } from "react";
import { Aperture } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DesignCurriculum, DesignOpticsResult } from "../../../core/types";
import { evaluateCameraOptics } from "../designMath";

export function CameraOpticsLab({
  presets,
  initialPreset,
}: {
  presets: DesignCurriculum["optics_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "portrait_85mm_bokeh");
  const [focalLength, setFocalLength] = useState(matched?.focal_length_mm ?? 85);
  const [apertureF, setApertureF] = useState(matched?.aperture_f ?? 1.4);
  const [subjectDist, setSubjectDist] = useState(matched?.subject_dist_m ?? 2.0);
  const [sensorCrop, setSensorCrop] = useState(matched?.sensor_crop ?? 1.0);
  const [backendEval, setBackendEval] = useState<DesignOpticsResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setFocalLength(p.focal_length_mm);
    setApertureF(p.aperture_f);
    setSubjectDist(p.subject_dist_m);
    setSensorCrop(p.sensor_crop);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateDesignOptics({
        focal_length_mm: focalLength,
        aperture_f: apertureF,
        subject_dist_m: subjectDist,
        sensor_crop: sensorCrop,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [focalLength, apertureF, subjectDist, sensorCrop]);

  const localRes = useMemo(
    () =>
      evaluateCameraOptics({
        focalLengthMm: focalLength,
        apertureF,
        subjectDistM: subjectDist,
        sensorCrop,
      }),
    [focalLength, apertureF, subjectDist, sensorCrop]
  );

  const profile = backendEval?.blur_profile ?? localRes.blur_profile;
  const cocMm = backendEval?.coc_mm ?? localRes.coc_mm;
  const nearM = backendEval?.near_m ?? localRes.near_m;
  const farM = backendEval?.far_m ?? localRes.far_m;
  const dofM = backendEval?.dof_m ?? localRes.dof_m;
  const hyperfocalM = backendEval?.hyperfocal_m ?? localRes.hyperfocal_m;
  const infiniteDof = backendEval?.infinite_dof ?? localRes.infinite_dof;
  const eqFocal = backendEval?.eq_focal_mm ?? localRes.eq_focal_mm;
  const fovDeg = backendEval?.fov_deg ?? localRes.fov_deg;
  const pupilMm = backendEval?.pupil_mm ?? localRes.pupil_mm;
  const bokehRatio = backendEval?.bg_bokeh_ratio ?? localRes.bg_bokeh_ratio;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setFocalLength(p.focal_length_mm);
    setApertureF(p.aperture_f);
    setSubjectDist(p.subject_dist_m);
    setSensorCrop(p.sensor_crop);
  };

  const maxD = profile[profile.length - 1]?.dist_m || 12;
  const maxBlur = Math.max(cocMm * 4, Math.max(...profile.map((pt) => pt.blur_mm)));
  const toX = (d: number) => 28 + (d / maxD) * 268;
  const toY = (b: number) => 176 - (Math.min(maxBlur, b) / maxBlur) * 146;
  const poly = profile.map((pt) => `${toX(pt.dist_m).toFixed(1)},${toY(pt.blur_mm).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
            Play Lab 4 · Thin-Lens Camera Optics, Depth of Field &amp; Hyperfocal Physics
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare 85mm f/1.4 razor portrait separation against 24mm f/11 infinite hyperfocal focus &amp; sensor crop scaling!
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
                  ? "border-orange-400 bg-orange-500/20 text-orange-100"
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
              <Aperture className="h-4 w-4 text-orange-400" />
              Blur Circle Diameter vs. Scene Distance (m)
            </span>
            <span className="text-[11px] text-slate-400">CoC Sharp Limit = {cocMm} mm</span>
          </div>

          <svg viewBox="0 0 315 200" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            <rect x={28} y={toY(cocMm)} width={268} height={Math.max(2, 176 - toY(cocMm))} fill="#10b981" fillOpacity={0.14} />
            <line x1={28} y1={toY(cocMm)} x2={296} y2={toY(cocMm)} stroke="#10b981" strokeDasharray="3 3" strokeWidth={1} />
            <line x1={toX(subjectDist)} y1={28} x2={toX(subjectDist)} y2={176} stroke="#fb923c" strokeDasharray="2 2" strokeWidth={1.2} />
            <line x1={28} y1={28} x2={28} y2={176} stroke="#334155" strokeWidth={1} />
            <line x1={28} y1={176} x2={296} y2={176} stroke="#334155" strokeWidth={1} />
            <polyline fill="none" stroke="#f97316" strokeWidth={2.4} points={poly} />
            <circle cx={toX(subjectDist)} cy={176} r={4} fill="#fb923c" />
            <text x={32} y={toY(cocMm) - 3} fill="#6ee7b7" fontSize={8}>Acceptably Sharp Zone (&lt;= CoC)</text>
            <text x={256} y={190} fill="#94a3b8" fontSize={8.5}>{maxD}m</text>
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-emerald-500/40" /> Crisp Focus Floor (&lt;= {cocMm} mm)</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-orange-400" /> Focus Subject @ {subjectDist.toFixed(1)} m</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Depth of Field Band</div>
              <div className={`mt-1 text-base font-bold ${infiniteDof ? "text-emerald-300" : "text-orange-200"}`}>
                {infiniteDof ? "∞ Infinite DoF!" : `${dofM?.toFixed(3)} m`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Sharp {nearM.toFixed(2)}m → {farM !== null ? `${farM.toFixed(2)}m` : "∞"} (H={hyperfocalM}m)
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Entrance Pupil &amp; Bokeh</div>
              <div className="mt-1 text-base font-bold text-pink-200">
                {pupilMm.toFixed(1)} mm · {bokehRatio.toFixed(1)}x CoC
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Eq: {eqFocal}mm · FOV {fovDeg}°
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Focal Length (mm)</span>
                  <span className="font-mono text-orange-300">{focalLength} mm</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={200}
                  step={1}
                  value={focalLength}
                  onChange={(e) => {
                    setPresetId("custom");
                    setFocalLength(Number(e.target.value));
                  }}
                  className="w-full accent-orange-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Aperture f-Stop (N)</span>
                  <span className="font-mono text-pink-300">f/{apertureF.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={1.4}
                  max={22}
                  step={0.2}
                  value={apertureF}
                  onChange={(e) => {
                    setPresetId("custom");
                    setApertureF(Number(e.target.value));
                  }}
                  className="w-full accent-pink-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Subject Distance (m)</span>
                  <span className="font-mono text-emerald-300">{subjectDist.toFixed(1)} m</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={30}
                  step={0.5}
                  value={subjectDist}
                  onChange={(e) => {
                    setPresetId("custom");
                    setSubjectDist(Number(e.target.value));
                  }}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Sensor Crop Factor</span>
                  <span className="font-mono text-sky-300">{sensorCrop.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={2.0}
                  step={0.1}
                  value={sensorCrop}
                  onChange={(e) => {
                    setPresetId("custom");
                    setSensorCrop(Number(e.target.value));
                  }}
                  className="w-full accent-sky-400"
                />
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-orange-500/25 bg-orange-500/5 p-3 text-xs text-orange-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
