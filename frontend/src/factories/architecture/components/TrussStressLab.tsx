import { useEffect, useMemo, useState } from "react";
import { Compass } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ArchitectureCurriculum, ArchitectureTrussResult } from "../../../core/types";
import { evaluateWarrenTruss } from "../architectureMath";

export function TrussStressLab({
  presets,
  initialPreset,
}: {
  presets: ArchitectureCurriculum["truss_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "balanced_warren_center");
  const [loadKn, setLoadKn] = useState(matched?.load_kn ?? 120);
  const [trussHeightM, setTrussHeightM] = useState(matched?.truss_height_m ?? 3.5);
  const [loadPos, setLoadPos] = useState<"left" | "center" | "right">(matched?.load_pos ?? "center");
  const [capacityKn, setCapacityKn] = useState(matched?.capacity_kn ?? 160);
  const [backendEval, setBackendEval] = useState<ArchitectureTrussResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setLoadKn(p.load_kn);
    setTrussHeightM(p.truss_height_m);
    setLoadPos(p.load_pos);
    setCapacityKn(p.capacity_kn);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateArchitectureTruss({
        load_kn: loadKn,
        truss_height_m: trussHeightM,
        load_pos: loadPos,
        capacity_kn: capacityKn,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [loadKn, trussHeightM, loadPos, capacityKn]);

  const localRes = useMemo(
    () => evaluateWarrenTruss({ loadKn, trussHeightM, loadPos, capacityKn }),
    [loadKn, trussHeightM, loadPos, capacityKn]
  );

  const nodes = backendEval?.nodes ?? localRes.nodes;
  const members = backendEval?.members ?? localRes.members;
  const rLeft = backendEval?.reaction_left_kn ?? localRes.reactionLeftKn;
  const rRight = backendEval?.reaction_right_kn ?? localRes.reactionRightKn;
  const maxAbs = backendEval?.max_abs_force_kn ?? localRes.maxAbsForceKn;
  const fos = backendEval?.factor_of_safety ?? localRes.factorOfSafety;
  const overloadedCount = backendEval?.overloaded_count ?? localRes.overloadedCount;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setLoadKn(p.load_kn);
    setTrussHeightM(p.truss_height_m);
    setLoadPos(p.load_pos);
    setCapacityKn(p.capacity_kn);
  };

  const sx = (x: number) => 24 + (x / 12.0) * 272;
  const sy = (y: number) => 176 - (y / 6.0) * 124;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Play Lab 1 · 2D Warren Truss Statics Solver (Method of Joints)
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Blue = Tension (+), Rose = Compression (−). Shrink span height H to watch axial stress spike past member failure capacity!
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
                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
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
              <Compass className="h-4 w-4 text-amber-400" />
              12 m Span · 11 Steel Struts (R_A={rLeft} kN, R_B={rRight} kN)
            </span>
            <span className="text-[11px] text-slate-400">Depth H = {trussHeightM.toFixed(1)} m</span>
          </div>

          <svg viewBox="0 0 320 210" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {members.map((m) => {
              const nu = nodes[m.u];
              const nv = nodes[m.v];
              if (!nu || !nv) return null;
              const stroke = m.overloaded
                ? "#ef4444"
                : m.state === "tension"
                  ? "#38bdf8"
                  : m.state === "compression"
                    ? "#f472b6"
                    : "#475569";
              const width = Math.max(2, Math.min(7, 2 + (Math.abs(m.force_kn) / capacityKn) * 4.5));
              const mx = (sx(nu.x) + sx(nv.x)) * 0.5;
              const my = (sy(nu.y) + sy(nv.y)) * 0.5;
              return (
                <g key={m.id}>
                  <line
                    x1={sx(nu.x)}
                    y1={sy(nu.y)}
                    x2={sx(nv.x)}
                    y2={sy(nv.y)}
                    stroke={stroke}
                    strokeWidth={width}
                    strokeDasharray={m.state === "zero" ? "3 3" : undefined}
                    strokeLinecap="round"
                  />
                  <text x={mx} y={my - 4} textAnchor="middle" fill="#cbd5e1" fontSize={7.5} fontWeight="bold">
                    {m.force_kn > 0 ? `+${m.force_kn}` : `${m.force_kn}`}
                  </text>
                </g>
              );
            })}

            {nodes.map((nd) => (
              <g key={nd.id}>
                <circle cx={sx(nd.x)} cy={sy(nd.y)} r={4.5} fill="#fbbf24" stroke="#090d16" strokeWidth={1.2} />
                {nd.load_kn > 0 && (
                  <g>
                    <line x1={sx(nd.x)} y1={sy(nd.y) + 6} x2={sx(nd.x)} y2={sy(nd.y) + 25} stroke="#f59e0b" strokeWidth={2.2} />
                    <text x={sx(nd.x)} y={sy(nd.y) + 34} textAnchor="middle" fill="#fbbf24" fontSize={8.5} fontWeight="bold">
                      ↓{nd.load_kn} kN
                    </text>
                  </g>
                )}
              </g>
            ))}

            {/* Pin & roller supports */}
            <polygon points={`${sx(0)},${sy(0) + 4} ${sx(0) - 7},${sy(0) + 16} ${sx(0) + 7},${sy(0) + 16}`} fill="#64748b" />
            <circle cx={sx(12)} cy={sy(0) + 10} r={5.5} fill="#64748b" />
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-sky-400" /> Tension (+)</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-pink-400" /> Compression (−)</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-red-500" /> Overloaded (&gt;Cap)</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-4 rounded bg-slate-600" /> Zero-Force</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Peak Member Force</div>
              <div className={`mt-1 text-base font-bold ${overloadedCount > 0 ? "text-rose-300" : "text-emerald-300"}`}>
                {maxAbs} kN / {capacityKn} kN
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {overloadedCount > 0 ? `${overloadedCount} member(s) OVERLOADED!` : "All 11 members intact"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Factor of Safety (FoS)</div>
              <div className={`mt-1 text-base font-bold ${fos < 1.0 ? "text-rose-300" : fos < 1.5 ? "text-amber-300" : "text-emerald-300"}`}>
                {fos.toFixed(2)}x
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Capacity / max |F|</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">Traffic Load Position</span>
              <div className="flex gap-1.5">
                {(["left", "center", "right"] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setLoadPos(pos)}
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold capitalize ${
                      loadPos === pos ? "border-amber-400 bg-amber-500/20 text-amber-100" : "border-slate-700 text-slate-300"
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Total Traffic Load P</span>
                <span className="font-mono text-amber-300">{loadKn} kN</span>
              </div>
              <input type="range" min={20} max={240} step={10} value={loadKn} onChange={(e) => setLoadKn(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Truss Structural Depth H</span>
                <span className="font-mono text-sky-300">{trussHeightM.toFixed(1)} m</span>
              </div>
              <input type="range" min={1.5} max={6.0} step={0.1} value={trussHeightM} onChange={(e) => setTrussHeightM(Number(e.target.value))} className="w-full accent-sky-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Member Yield Capacity</span>
                <span className="font-mono text-emerald-300">{capacityKn} kN</span>
              </div>
              <input type="range" min={60} max={260} step={10} value={capacityKn} onChange={(e) => setCapacityKn(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>
          </div>

          {activePreset && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
