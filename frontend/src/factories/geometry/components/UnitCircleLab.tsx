import { useEffect, useMemo, useState } from "react";
import { Compass } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeometryCurriculum, GeometryUnitCircleResult } from "../../../core/types";
import { evaluateUnitCircle } from "../geometryMath";

export function UnitCircleLab({
  presets,
  initialPreset,
}: {
  presets: GeometryCurriculum["unit_circle_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "special_30_deg");
  const [angleDeg, setAngleDeg] = useState(matched?.angle_deg ?? 30);
  const [radius, setRadius] = useState(matched?.radius ?? 1.0);
  const [freq, setFreq] = useState(matched?.freq ?? 1.0);
  const [backendEval, setBackendEval] = useState<GeometryUnitCircleResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setAngleDeg(p.angle_deg);
    setRadius(p.radius);
    setFreq(p.freq);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeometryUnitCircle({ angle_deg: angleDeg, radius, freq })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [angleDeg, radius, freq]);

  const localRes = useMemo(
    () => evaluateUnitCircle({ angleDeg, radius, freq }),
    [angleDeg, radius, freq]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setAngleDeg(p.angle_deg);
    setRadius(p.radius);
    setFreq(p.freq);
  };

  // Paired SVG coordinates: circle center at (92, 95), scale max r=3 -> 64px; unit circle r=1 -> 21.3px (let's normalize visual r to 54*(radius/3)+14 for crisp visibility or fixed pixel scale r*20)
  const cx = 92;
  const cy = 95;
  const pxScale = 22;
  const circleR = res.radius * pxScale;
  const px = cx + res.x * pxScale;
  const py = cy - res.y * pxScale;

  // Wave plot area x: 205..455 (0..360 deg), y: center 95, +/-66px for max radius 3.0
  const waveToX = (deg: number) => 205 + (deg / 360) * 250;
  const waveToY = (val: number) => 95 - val * pxScale;
  const sinPath = res.wave.map((pt) => `${waveToX(pt.deg).toFixed(1)},${waveToY(pt.sin_val).toFixed(1)}`).join(" ");
  const cosPath = res.wave.map((pt) => `${waveToX(pt.deg).toFixed(1)},${waveToY(pt.cos_val).toFixed(1)}`).join(" ");
  const curPhaseSinY = waveToY(res.radius * Math.sin((res.freq * res.angle_deg * Math.PI) / 180));
  const curWaveX = waveToX(res.angle_deg);

  const astc = [
    { q: "Q1", tag: "All (+,+)", x: 138, y: 26 },
    { q: "Q2", tag: "Sin (−,+)", x: 22, y: 26 },
    { q: "Q3", tag: "Tan (−,−)", x: 22, y: 174 },
    { q: "Q4", tag: "Cos (+,−)", x: 138, y: 174 },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 1 · Unit Circle Coordinates, Radians &amp; Unrolled Sinusoids
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Spin angle θ around all 4 ASTC quadrants, test tan(90°) blow-up, and unroll rotation straight into amplitude- &amp; frequency-modulated waves!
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
                  ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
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
            <Compass className="h-4 w-4 text-sky-400" />
            Rotation &amp; Wave Parameters
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Angle θ (Degrees / Radians)</span>
                <span className="font-mono text-sky-300">
                  {res.angle_deg.toFixed(1)}° ({res.radians.toFixed(3)} rad)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Circle Radius / Wave Amplitude r</span>
                <span className="font-mono text-emerald-300">{res.radius.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Angular Frequency ω</span>
                <span className="font-mono text-purple-300">{res.freq.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.25}
                value={freq}
                onChange={(e) => setFreq(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">cos θ &amp; sin θ</div>
              <div className="font-mono text-sm font-bold text-white">
                ({res.cos_val.toFixed(3)}, {res.sin_val.toFixed(3)})
              </div>
              <div className="text-[11px] text-sky-300">Quadrant: {res.quadrant}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">tan θ &amp; Arc Length</div>
              <div className={`font-mono text-sm font-bold ${res.tan_val === null ? "text-rose-400" : "text-amber-300"}`}>
                {res.tan_val === null ? "∞ (x = 0)" : res.tan_val.toFixed(3)}
              </div>
              <div className="text-[11px] text-slate-300">
                s = rθ = {res.arc_length.toFixed(3)} · c²+s²={res.pythagorean_check.toFixed(3)}
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-bold text-white">Paired Unit Circle &amp; Unrolled 0°–360° Wave</div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-sky-300">— r sin(ωθ)</span>
              <span className="text-purple-300">-- r cos(ωθ)</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 475 190" className="w-full h-56">
              {/* Unit Circle Axes */}
              <line x1={18} y1={cy} x2={166} y2={cy} stroke="#334155" strokeWidth={1} />
              <line x1={cx} y1={20} x2={cx} y2={170} stroke="#334155" strokeWidth={1} />
              <circle cx={cx} cy={cy} r={22} fill="none" stroke="#1e293b" strokeDasharray="3 3" />
              <circle cx={cx} cy={cy} r={circleR} fill="none" stroke="#38bdf8" strokeOpacity={0.55} strokeWidth={1.6} />

              {astc.map((item) => (
                <text
                  key={item.q}
                  x={item.x}
                  y={item.y}
                  fontSize="8.5"
                  fill={res.quadrant === item.q ? "#38bdf8" : "#64748b"}
                  fontWeight={res.quadrant === item.q ? "bold" : "normal"}
                >
                  {item.q} {item.tag}
                </text>
              ))}

              {/* Right Triangle legs inside circle */}
              <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#a855f7" strokeWidth={2} />
              <line x1={px} y1={cy} x2={px} y2={py} stroke="#10b981" strokeWidth={2} />
              <line x1={cx} y1={cy} x2={px} y2={py} stroke="#f8fafc" strokeWidth={1.8} />
              <circle cx={px} cy={py} r={4.5} fill="#38bdf8" stroke="#0f172a" strokeWidth={1.5} />

              {/* Divider */}
              <line x1={185} y1={14} x2={185} y2={176} stroke="#1e293b" strokeWidth={1.2} />

              {/* Wave Axes */}
              <line x1={205} y1={95} x2={455} y2={95} stroke="#334155" strokeWidth={1} />
              <line x1={205} y1={20} x2={205} y2={170} stroke="#334155" strokeWidth={1} />
              {[0, 90, 180, 270, 360].map((d) => (
                <text key={d} x={waveToX(d)} y={182} textAnchor="middle" fontSize="8.5" fill="#64748b">
                  {d}°
                </text>
              ))}

              <polyline fill="none" stroke="#a855f7" strokeWidth={1.5} strokeDasharray="4 3" points={cosPath} />
              <polyline fill="none" stroke="#38bdf8" strokeWidth={2.2} points={sinPath} />

              {/* Sync guide & dot */}
              {res.freq === 1 && (
                <line x1={px} y1={py} x2={curWaveX} y2={curPhaseSinY} stroke="#10b981" strokeOpacity={0.45} strokeDasharray="3 3" />
              )}
              <line x1={curWaveX} y1={22} x2={curWaveX} y2={168} stroke="#475569" strokeDasharray="2 2" />
              <circle cx={curWaveX} cy={curPhaseSinY} r={4.5} fill="#38bdf8" stroke="#0f172a" strokeWidth={1.5} />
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
