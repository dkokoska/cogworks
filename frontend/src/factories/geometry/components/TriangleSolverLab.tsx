import { useEffect, useMemo, useState } from "react";
import { Triangle } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GeometryCurriculum, GeometryTriangleResult } from "../../../core/types";
import { evaluateTriangle } from "../geometryMath";

export function TriangleSolverLab({
  presets,
  initialPreset,
}: {
  presets: GeometryCurriculum["triangle_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "pythagorean_345");
  const [sideA, setSideA] = useState(matched?.side_a ?? 3.0);
  const [sideB, setSideB] = useState(matched?.side_b ?? 4.0);
  const [angleCDeg, setAngleCDeg] = useState(matched?.angle_c_deg ?? 90.0);
  const [backendEval, setBackendEval] = useState<GeometryTriangleResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setSideA(p.side_a);
    setSideB(p.side_b);
    setAngleCDeg(p.angle_c_deg);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateGeometryTriangle({ side_a: sideA, side_b: sideB, angle_c_deg: angleCDeg })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sideA, sideB, angleCDeg]);

  const localRes = useMemo(
    () => evaluateTriangle({ sideA, sideB, angleCDeg }),
    [sideA, sideB, angleCDeg]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setSideA(p.side_a);
    setSideB(p.side_b);
    setAngleCDeg(p.angle_c_deg);
  };

  // Auto-fit triangle vertices cleanly into 420x200 SVG
  const xs = res.vertices.map((v) => v.x);
  const ys = res.vertices.map((v) => v.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1e-3, maxX - minX);
  const spanY = Math.max(1e-3, maxY - minY);
  const scale = Math.min(320 / spanX, 130 / spanY);
  const offsetX = 210 - ((minX + maxX) / 2) * scale;
  const offsetY = 105 + ((minY + maxY) / 2) * scale;
  const pts = res.vertices.map((v) => ({
    sx: offsetX + v.x * scale,
    sy: offsetY - v.y * scale,
  }));

  const classColor =
    res.classification === "right"
      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
      : res.classification === "obtuse"
      ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
      : "border-sky-500/40 bg-sky-500/15 text-sky-300";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Play Lab 2 · Euclidean Triangles, Pythagoras &amp; Law of Cosines
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Vary hinge angle ∠C around 90° and watch c² = a² + b² − 2ab cos(C) morph seamlessly between acute, right &amp; obtuse triangles!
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
                  ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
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
            <Triangle className="h-4 w-4 text-emerald-400" />
            Two Sides &amp; Included Hinge Angle (SAS)
          </div>

          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Side a (base)</span>
                <span className="font-mono text-emerald-300">{res.side_a.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={0.5}
                value={sideA}
                onChange={(e) => setSideA(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Side b</span>
                <span className="font-mono text-sky-300">{res.side_b.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={0.5}
                value={sideB}
                onChange={(e) => setSideB(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Included Hinge Angle ∠C</span>
                <span className="font-mono text-amber-300">{res.angle_c_deg.toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={10}
                max={165}
                step={1}
                value={angleCDeg}
                onChange={(e) => setAngleCDeg(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="text-[10.5px] font-bold uppercase text-slate-400">Opposite Side c</div>
              <div className="font-mono text-lg font-bold text-white">{res.side_c.toFixed(3)}</div>
              <div className="text-[11px] text-slate-400">
                Area: {res.area.toFixed(2)} · Perim: {res.perimeter.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase text-slate-400">Δ Pythag (c²−a²−b²)</span>
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${classColor}`}>
                  {res.classification}
                </span>
              </div>
              <div className="font-mono text-lg font-bold text-amber-300">
                {res.pythag_delta > 0 ? `+${res.pythag_delta.toFixed(2)}` : res.pythag_delta.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-400">
                ∠A={res.angle_a_deg}° · ∠B={res.angle_b_deg}°
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Live Scaled Triangle &amp; Vertex Angles</div>
            <div className="text-[11px] font-mono text-slate-400">
              ∠A + ∠B + ∠C = {(res.angle_a_deg + res.angle_b_deg + res.angle_c_deg).toFixed(1)}°
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <svg viewBox="0 0 420 200" className="w-full h-56">
              {pts.length === 3 && (
                <>
                  <polygon
                    points={`${pts[0].sx},${pts[0].sy} ${pts[1].sx},${pts[1].sy} ${pts[2].sx},${pts[2].sy}`}
                    fill="#10b981"
                    fillOpacity={0.14}
                    stroke="#38bdf8"
                    strokeWidth={2}
                  />
                  {/* Highlight hinge C at pts[0] */}
                  <line x1={pts[0].sx} y1={pts[0].sy} x2={pts[1].sx} y2={pts[1].sy} stroke="#10b981" strokeWidth={2.5} />
                  <line x1={pts[0].sx} y1={pts[0].sy} x2={pts[2].sx} y2={pts[2].sy} stroke="#38bdf8" strokeWidth={2.5} />
                  <line x1={pts[1].sx} y1={pts[1].sy} x2={pts[2].sx} y2={pts[2].sy} stroke="#f59e0b" strokeWidth={2.5} />

                  <circle cx={pts[0].sx} cy={pts[0].sy} r={4} fill="#f59e0b" />
                  <circle cx={pts[1].sx} cy={pts[1].sy} r={3.5} fill="#10b981" />
                  <circle cx={pts[2].sx} cy={pts[2].sy} r={3.5} fill="#38bdf8" />

                  <text x={(pts[0].sx + pts[1].sx) / 2} y={pts[0].sy + 14} textAnchor="middle" fontSize="10" fill="#34d399">
                    a = {res.side_a}
                  </text>
                  <text x={(pts[0].sx + pts[2].sx) / 2 - 14} y={(pts[0].sy + pts[2].sy) / 2} fontSize="10" fill="#7dd3fc">
                    b = {res.side_b}
                  </text>
                  <text x={(pts[1].sx + pts[2].sx) / 2 + 10} y={(pts[1].sy + pts[2].sy) / 2 - 4} fontSize="10" fill="#fbbf24">
                    c = {res.side_c.toFixed(2)}
                  </text>
                  <text x={pts[0].sx + 8} y={pts[0].sy - 6} fontSize="9.5" fill="#fde68a">
                    ∠C={res.angle_c_deg}°
                  </text>
                </>
              )}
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
