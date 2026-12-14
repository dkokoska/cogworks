import { useEffect, useState } from "react";
import { Palette } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LingartVisualResult } from "../../../core/types";

const STRUCTURES: { id: "lintel" | "semicircular_arch" | "pointed_gothic" | "catenary_dome"; label: string }[] = [
  { id: "lintel", label: "Flat Stone Lintel" },
  { id: "semicircular_arch", label: "Roman Semicircular" },
  { id: "pointed_gothic", label: "Pointed Gothic" },
  { id: "catenary_dome", label: "Inverted Catenary" },
];

export function VisualArchLab({
  initialMode = "arch",
  initialStructure = "pointed_gothic",
  initialSpan = 16,
  initialRise = 8,
  initialHarmony = "complementary",
}: {
  initialMode?: "arch" | "perspective";
  initialStructure?: "lintel" | "semicircular_arch" | "pointed_gothic" | "catenary_dome";
  initialSpan?: number;
  initialRise?: number;
  initialHarmony?: string;
}) {
  const [mode, setMode] = useState<"arch" | "perspective">(initialMode);
  const [structureType, setStructureType] = useState(initialStructure);
  const [spanM, setSpanM] = useState(initialSpan);
  const [riseM, setRiseM] = useState(initialRise);
  const [horizonY, setHorizonY] = useState(0.45);
  const [vanishingX, setVanishingX] = useState(0.5);
  const [baseHue, setBaseHue] = useState(195);
  const [harmony, setHarmony] = useState(initialHarmony);
  const [res, setRes] = useState<LingartVisualResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  useEffect(() => {
    setStructureType(initialStructure);
  }, [initialStructure]);
  useEffect(() => {
    setSpanM(initialSpan);
  }, [initialSpan]);
  useEffect(() => {
    setRiseM(initialRise);
  }, [initialRise]);
  useEffect(() => {
    setHarmony(initialHarmony);
  }, [initialHarmony]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runLingartVisualLab({
        mode,
        structure_type: structureType,
        span_m: spanM,
        rise_m: riseM,
        load_kn_m: 40,
        horizon_y: horizonY,
        vanishing_x: vanishingX,
        base_hue_deg: baseHue,
        harmony,
      })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [mode, structureType, spanM, riseM, horizonY, vanishingX, baseHue, harmony]);

  const W = 520;
  const H = 220;

  const archPath = res?.curve_pts
    .map((pt, idx) => {
      const x = 60 + pt.x_norm * 400;
      const y = 185 - Math.min(150, pt.y_norm * 200);
      return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-purple-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
              <Palette className="h-4 w-4" />
              <span>Play Lab 3 · Structural Arch Statics vs Linear Perspective &amp; Color</span>
            </div>
            <h2 className="text-lg font-bold text-white">Balance Masonry Compression Thrust &amp; Vanishing Geometry</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("arch")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "arch" ? "bg-purple-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Arch &amp; Lintel Statics
            </button>
            <button
              type="button"
              onClick={() => setMode("perspective")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "perspective" ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Perspective &amp; Color
            </button>
          </div>
        </div>

        {mode === "arch" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
              <div className="grid grid-cols-2 gap-1.5">
                {STRUCTURES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStructureType(s.id)}
                    className={`rounded-lg border px-2.5 py-2 font-semibold ${
                      structureType === s.id ? "border-purple-400 bg-purple-500/25 text-white" : "border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Clear Hall Span L</span><span className="font-mono text-purple-300">{spanM} m</span></div>
                <input type="range" min={4} max={32} step={1} value={spanM} onChange={(e) => setSpanM(Number(e.target.value))} className="w-full accent-purple-400" />
              </div>
              {structureType === "pointed_gothic" && (
                <div>
                  <div className="flex justify-between text-slate-300 mb-1"><span>Gothic Crown Rise h (Cuts Thrust H!)</span><span className="font-mono text-cyan-300">{riseM} m</span></div>
                  <input type="range" min={4} max={20} step={1} value={riseM} onChange={(e) => setRiseM(Number(e.target.value))} className="w-full accent-cyan-400" />
                </div>
              )}
              {res && (
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] uppercase text-slate-400">Lateral Thrust H</div>
                    <div className="font-mono text-base font-bold text-amber-300">{res.horizontal_thrust_kn} kN</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] uppercase text-slate-400">Tensile Stress</div>
                    <div className={`font-mono text-base font-bold ${res.tensile_stress_index > 45 ? "text-rose-300" : "text-emerald-300"}`}>{res.tensile_stress_index}%</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] uppercase text-slate-400">Compression</div>
                    <div className="font-mono text-base font-bold text-cyan-300">{res.compression_efficiency}%</div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {res && (
                <>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                      <rect x="44" y="185" width="24" height="28" fill="#334155" />
                      <rect x="452" y="185" width="24" height="28" fill="#334155" />
                      {res.buttress_needed && (
                        <>
                          <line x1="56" y1="130" x2="18" y2="210" stroke="#f59e0b" strokeWidth="3" strokeDasharray="4 3" />
                          <line x1="464" y1="130" x2="502" y2="210" stroke="#f59e0b" strokeWidth="3" strokeDasharray="4 3" />
                        </>
                      )}
                      {archPath && <path d={archPath} fill="none" stroke={res.tensile_stress_index > 45 ? "#f43f5e" : "#a855f7"} strokeWidth="7" strokeLinecap="round" />}
                    </svg>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Vanishing X Position</span><span className="font-mono text-sky-300">{(vanishingX * 100).toFixed(0)}%</span></div>
                <input type="range" min={0.2} max={0.8} step={0.05} value={vanishingX} onChange={(e) => setVanishingX(Number(e.target.value))} className="w-full accent-sky-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Horizon Eye Level Y</span><span className="font-mono text-cyan-300">{(horizonY * 100).toFixed(0)}%</span></div>
                <input type="range" min={0.2} max={0.8} step={0.05} value={horizonY} onChange={(e) => setHorizonY(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Base Color Hue</span><span className="font-mono text-amber-300">{baseHue}°</span></div>
                <input type="range" min={0} max={345} step={15} value={baseHue} onChange={(e) => setBaseHue(Number(e.target.value))} className="w-full accent-amber-400" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["complementary", "triadic", "analogous", "split_comp"] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHarmony(h)}
                    className={`rounded-lg px-2.5 py-1.5 font-semibold ${harmony === h ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}
                  >
                    {h}
                  </button>
                ))}
              </div>
              {res && (
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {res.palette.map((sw) => (
                    <div key={sw.role} className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-center">
                      <div className="h-6 w-full rounded" style={{ backgroundColor: sw.hex }} />
                      <div className="font-mono text-[10px] text-slate-300 mt-1">{sw.hex}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {res && (
                <>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                      {(() => {
                        const vxPx = vanishingX * W;
                        const hyPx = horizonY * H;
                        return (
                          <>
                            <line x1={0} y1={hyPx} x2={W} y2={hyPx} stroke="#38bdf866" strokeDasharray="4 4" />
                            <line x1={0} y1={0} x2={vxPx} y2={hyPx} stroke={res.palette[0]?.hex || "#38bdf8"} strokeWidth="1.8" />
                            <line x1={W} y1={0} x2={vxPx} y2={hyPx} stroke={res.palette[0]?.hex || "#38bdf8"} strokeWidth="1.8" />
                            <line x1={0} y1={H} x2={vxPx} y2={hyPx} stroke={res.palette[1]?.hex || "#f59e0b"} strokeWidth="1.8" />
                            <line x1={W} y1={H} x2={vxPx} y2={hyPx} stroke={res.palette[1]?.hex || "#f59e0b"} strokeWidth="1.8" />
                            <line x1={0.382 * W} y1={0} x2={0.382 * W} y2={H} stroke="#ffffff22" />
                            <line x1={0.618 * W} y1={0} x2={0.618 * W} y2={H} stroke="#ffffff22" />
                            <circle cx={vxPx} cy={hyPx} r="5.5" fill="#f59e0b" />
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
