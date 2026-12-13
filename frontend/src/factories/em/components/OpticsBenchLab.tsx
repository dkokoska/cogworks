import { useCallback, useEffect, useState } from "react";
import { Eye, Layers, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { EmOpticsResult } from "../../../core/types";

export function OpticsBenchLab({ initialMode }: { initialMode?: "snell" | "lens" | "thin_film" }) {
  const { learningMode } = useLearningMode();
  const [mode, setMode] = useState<"snell" | "lens" | "thin_film">(initialMode || "snell");

  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1.0);
  const [incDeg, setIncDeg] = useState(35);

  const [focalCm, setFocalCm] = useState(15);
  const [objCm, setObjCm] = useState(25);

  const [filmNm, setFilmNm] = useState(100);
  const [filmN, setFilmN] = useState(1.38);

  const [result, setResult] = useState<EmOpticsResult | null>(null);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  const runSim = useCallback(async () => {
    const res = await cogworksApi.analyzeEmOptics({
      mode,
      n1,
      n2,
      incident_deg: incDeg,
      focal_length_cm: focalCm,
      object_dist_cm: objCm,
      film_thickness_nm: filmNm,
      film_n: filmN,
    });
    setResult(res);
  }, [mode, n1, n2, incDeg, focalCm, objCm, filmNm, filmN]);

  useEffect(() => {
    runSim();
  }, [runSim]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-pink-300">Play Lab 3 · Ray &amp; Wave Optics</div>
            <h2 className="mt-0.5 text-lg font-bold text-white">Snell Fiber TIR, Converging Lens &amp; Anti-Reflective Thin Film</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["snell", "Snell & Fiber TIR", <Sparkles key="s" className="h-3.5 w-3.5" />],
                ["lens", "Thin Lens Rays", <Eye key="l" className="h-3.5 w-3.5" />],
                ["thin_film", "Thin-Film Coating", <Layers key="t" className="h-3.5 w-3.5" />],
              ] as const
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  mode === id ? "border-pink-400/60 bg-pink-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>
        {learningMode && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-100">
            {mode === "snell"
              ? "In Glass (n1 = 1.50) -> Air (n2 = 1.00), push Incident Angle past 41.8° to trigger lossless Total Internal Reflection inside fiber cables!"
              : mode === "lens"
              ? "Move the object closer inside focal length f to flip instantly from a real inverted camera image into an upright magnifying glass."
              : "Set quarter-wave thickness around λ / (4 × 1.38) ≈ 100 nm so front and back reflections cancel green glare."}
          </div>
        )}
      </div>

      {mode === "snell" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Incident Medium Index n₁", n1, setN1, 1.0, 2.4, 0.05],
              ["Exit Medium Index n₂", n2, setN2, 1.0, 2.4, 0.05],
              ["Incident Angle θ₁ (°)", incDeg, setIncDeg, 2, 85, 1],
            ].map(([label, val, setter, min, max, step]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-pink-300">{val as number}</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-pink-400"
                />
              </div>
            ))}
            {result?.mode === "snell" && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-2">
                <div className="flex justify-between"><span className="text-slate-400">Refracted θ₂:</span><strong className="text-white">{result.total_internal_reflection ? "TIR Trapped (100% Reflect)" : `${result.refracted_deg}°`}</strong></div>
                {result.critical_deg && <div className="flex justify-between"><span className="text-slate-400">Critical Angle θ_c:</span><strong className="text-amber-300">{result.critical_deg}°</strong></div>}
                <p className="border-t border-slate-800 pt-2 text-slate-300">{result.intuition}</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            {result?.mode === "snell" && (
              <svg viewBox="0 0 600 280" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
                <rect x={0} y={140} width={600} height={140} fill="#0f172a" opacity={0.7} />
                <line x1={0} y1={140} x2={600} y2={140} stroke="#38bdf8" strokeWidth={2} />
                <line x1={300} y1={15} x2={300} y2={265} stroke="#334155" strokeDasharray="4 4" />
                {(() => {
                  const r1 = (incDeg * Math.PI) / 180;
                  const ix = 300 - Math.sin(r1) * 120;
                  const iy = 140 - Math.cos(r1) * 120;
                  const r2 = ((result.refracted_deg || 0) * Math.PI) / 180;
                  const rx = result.total_internal_reflection ? 300 + Math.sin(r1) * 120 : 300 + Math.sin(r2) * 120;
                  const ry = result.total_internal_reflection ? 140 - Math.cos(r1) * 120 : 140 + Math.cos(r2) * 120;
                  return (
                    <>
                      <line x1={ix} y1={iy} x2={300} y2={140} stroke="#f472b6" strokeWidth={3} />
                      <line x1={300} y1={140} x2={rx} y2={ry} stroke={result.total_internal_reflection ? "#fbbf24" : "#34d399"} strokeWidth={3} />
                    </>
                  );
                })()}
                <text x={20} y={30} fill="#cbd5e1" fontSize={11}>Medium 1 (n₁={n1})</text>
                <text x={20} y={265} fill="#cbd5e1" fontSize={11}>Medium 2 (n₂={n2})</text>
              </svg>
            )}
          </div>
        </div>
      )}

      {mode === "lens" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Focal Length f (cm)", focalCm, setFocalCm, 5, 35, 1],
              ["Object Distance d_o (cm)", objCm, setObjCm, 5, 65, 1],
            ].map(([label, val, setter, min, max, step]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-pink-300">{val as number} cm</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-pink-400"
                />
              </div>
            ))}
            {result?.mode === "lens" && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-2">
                <div className="font-bold text-white">{result.verdict}</div>
                <p className="text-slate-300">{result.intuition}</p>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            <div className="text-xs text-slate-300">
              {result?.mode === "lens" && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="text-slate-400">Image Distance d_i</div><strong className="text-white">{result.image_dist_cm} cm</strong></div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="text-slate-400">Magnification m</div><strong className="text-pink-300">{result.magnification}×</strong></div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="text-slate-400">Image Type</div><strong className={result.is_real ? "text-emerald-300" : "text-amber-300"}>{result.is_real ? "Real · Inverted" : "Virtual · Upright"}</strong></div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === "thin_film" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-4">
            {[
              ["Film Thickness d (nm)", filmNm, setFilmNm, 50, 450, 5],
              ["Film Refractive Index n", filmN, setFilmN, 1.2, 2.1, 0.02],
            ].map(([label, val, setter, min, max, step]) => (
              <div key={label as string} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-200">{label as string}</span>
                  <span className="font-mono text-pink-300">{val as number}</span>
                </div>
                <input
                  type="range"
                  min={min as number}
                  max={max as number}
                  step={step as number}
                  value={val as number}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full accent-pink-400"
                />
              </div>
            ))}
            {result?.mode === "thin_film" && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-1.5">
                <div className="flex justify-between"><span className="text-slate-400">Optimal Quarter-Wave:</span><strong className="text-emerald-300">{result.optimal_quarter_wave_nm} nm</strong></div>
                <p className="text-slate-300">{result.intuition}</p>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-8">
            <div className="space-y-2">
              {result?.mode === "thin_film" && result.spectrum?.map((b) => (
                <div key={b.band} className="space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-slate-200">{b.band}</span><span className="font-mono text-pink-300">{b.reflectance_pct}% Reflected</span></div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-pink-400 transition-all" style={{ width: `${b.reflectance_pct}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
