import { useEffect, useMemo, useState } from "react";
import { GitFork } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ArchitectureBraessResult, ArchitectureCurriculum } from "../../../core/types";
import { evaluateBraessTraffic } from "../architectureMath";

export function BraessTrafficLab({
  presets,
  initialPreset,
}: {
  presets: ArchitectureCurriculum["braess_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "braess_shortcut_paradox");
  const [shortcutOpen, setShortcutOpen] = useState(matched?.shortcut_open ?? true);
  const [shortcutDelay, setShortcutDelay] = useState(matched?.shortcut_delay ?? 0.0);
  const [demandScale, setDemandScale] = useState(matched?.demand_scale ?? 1.0);
  const [backendEval, setBackendEval] = useState<ArchitectureBraessResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setShortcutOpen(p.shortcut_open);
    setShortcutDelay(p.shortcut_delay);
    setDemandScale(p.demand_scale);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateArchitectureBraess({
        shortcut_open: shortcutOpen,
        shortcut_delay: shortcutDelay,
        demand_scale: demandScale,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [shortcutOpen, shortcutDelay, demandScale]);

  const localRes = useMemo(
    () => evaluateBraessTraffic({ shortcutOpen, shortcutDelay, demandScale }),
    [shortcutOpen, shortcutDelay, demandScale]
  );

  const closedMin = backendEval?.closed_commute_min ?? localRes.closedCommuteMin;
  const eqMin = backendEval?.eq_commute_min ?? localRes.eqCommuteMin;
  const deltaMin = backendEval?.delta_min ?? localRes.deltaMin;
  const paradoxActive = backendEval?.paradox_active ?? localRes.paradoxActive;
  const poa = backendEval?.price_of_anarchy ?? localRes.priceOfAnarchy;
  const zShare = backendEval?.shortcut_share ?? localRes.shortcutShare;
  const flows = backendEval?.edge_flows ?? localRes.edgeFlows;
  const tollCurve = backendEval?.toll_curve ?? localRes.tollCurve;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setShortcutOpen(p.shortcut_open);
    setShortcutDelay(p.shortcut_delay);
    setDemandScale(p.demand_scale);
  };

  const tollPoly = tollCurve
    .map((pt) => {
      const x = 28 + (pt.toll_min / 34) * 260;
      const y = 94 - ((pt.commute_min - 35) / 80) * 76;
      return `${x.toFixed(1)},${Math.max(10, Math.min(94, y)).toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Play Lab 2 · Braess&apos;s Paradox Urban Traffic Diamond &amp; Pigouvian Tolling
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Top S→A (45x) &amp; Bottom B→E (45x) scale with traffic density; A→E &amp; S→B take constant 45 min. Close or toll A→B!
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
                  ? "border-sky-400 bg-sky-500/20 text-sky-100"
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
              <GitFork className="h-4 w-4 text-sky-400" />
              Wardrop Equilibrium Diamond ({(zShare * 100).toFixed(0)}% Using A→B Bridge)
            </span>
            <span className="text-[11px] text-slate-400">Baseline Closed = {closedMin} min</span>
          </div>

          <svg viewBox="0 0 320 190" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {/* Edges: S(40,95), A(160,35), B(160,155), E(280,95) */}
            <line x1={40} y1={95} x2={160} y2={35} stroke={flows.s_a > 0.7 ? "#f43f5e" : "#38bdf8"} strokeWidth={2 + flows.s_a * 6} />
            <line x1={160} y1={35} x2={280} y2={95} stroke="#64748b" strokeWidth={2 + flows.a_e * 5} />
            <line x1={40} y1={95} x2={160} y2={155} stroke="#64748b" strokeWidth={2 + flows.s_b * 5} />
            <line x1={160} y1={155} x2={280} y2={95} stroke={flows.b_e > 0.7 ? "#f43f5e" : "#38bdf8"} strokeWidth={2 + flows.b_e * 6} />
            <line
              x1={160}
              y1={35}
              x2={160}
              y2={155}
              stroke={shortcutOpen ? "#fbbf24" : "#334155"}
              strokeDasharray={shortcutOpen ? undefined : "4 4"}
              strokeWidth={shortcutOpen ? 2 + flows.a_b * 6 : 2}
            />

            {[
              { lbl: "S", x: 40, y: 95, c: "#10b981" },
              { lbl: "A", x: 160, y: 35, c: "#38bdf8" },
              { lbl: "B", x: 160, y: 155, c: "#38bdf8" },
              { lbl: "E", x: 280, y: 95, c: "#f43f5e" },
            ].map((n) => (
              <g key={n.lbl}>
                <circle cx={n.x} cy={n.y} r={14} fill="#0f172a" stroke={n.c} strokeWidth={2.2} />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#f8fafc" fontSize={11} fontWeight="bold">
                  {n.lbl}
                </text>
              </g>
            ))}

            <text x={82} y={53} fill="#f8fafc" fontSize={8.5}>{(flows.s_a * 100).toFixed(0)}%</text>
            <text x={228} y={53} fill="#94a3b8" fontSize={8.5}>{(flows.a_e * 100).toFixed(0)}%</text>
            <text x={82} y={142} fill="#94a3b8" fontSize={8.5}>{(flows.s_b * 100).toFixed(0)}%</text>
            <text x={228} y={142} fill="#f8fafc" fontSize={8.5}>{(flows.b_e * 100).toFixed(0)}%</text>
            <text x={170} y={98} fill="#fbbf24" fontSize={8.5} fontWeight="bold">
              {shortcutOpen ? `${(flows.a_b * 100).toFixed(0)}% (toll ${shortcutDelay}m)` : "CLOSED"}
            </text>
          </svg>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
            <div className="text-[11px] font-semibold text-slate-300 mb-1">
              Equilibrium Commute vs Pigouvian Shortcut Toll (Demand = {demandScale.toFixed(2)}x)
            </div>
            <svg viewBox="0 0 308 106" className="w-full">
              <line x1={28} y1={10} x2={28} y2={94} stroke="#334155" strokeWidth={1} />
              <line x1={28} y1={94} x2={288} y2={94} stroke="#334155" strokeWidth={1} />
              <polyline fill="none" stroke="#38bdf8" strokeWidth={2} points={tollPoly} />
              {shortcutOpen && (
                <circle
                  cx={28 + (shortcutDelay / 34) * 260}
                  cy={Math.max(10, Math.min(94, 94 - ((eqMin - 35) / 80) * 76))}
                  r={4.2}
                  fill={paradoxActive ? "#f43f5e" : "#10b981"}
                  stroke="#fff"
                />
              )}
              <text x={32} y={16} fill="#94a3b8" fontSize={8.5}>Min</text>
              <text x={238} y={103} fill="#94a3b8" fontSize={8.5}>Toll 34m</text>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">User Equilibrium Commute</div>
              <div className={`mt-1 text-base font-bold ${paradoxActive ? "text-rose-300" : deltaMin < 0 ? "text-sky-300" : "text-emerald-300"}`}>
                {eqMin.toFixed(1)} min ({deltaMin >= 0 ? `+${deltaMin.toFixed(1)}` : deltaMin.toFixed(1)} m)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {paradoxActive ? "BRAESS PARADOX ACTIVE!" : deltaMin < -0.1 ? "Genuine Shortcut Win" : "Social Optimum Restored"}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Price of Anarchy</div>
              <div className="mt-1 text-base font-bold text-amber-300">{poa.toFixed(3)}x</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Selfish / Social Optimum</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">Express Shortcut Link (A → B)</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShortcutOpen(true)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    shortcutOpen ? "border-amber-400 bg-amber-500/20 text-amber-100" : "border-slate-700 text-slate-300"
                  }`}
                >
                  Open Bridge
                </button>
                <button
                  type="button"
                  onClick={() => setShortcutOpen(false)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    !shortcutOpen ? "border-emerald-400 bg-emerald-500/20 text-emerald-100" : "border-slate-700 text-slate-300"
                  }`}
                >
                  Closed / Pedestrian
                </button>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Pigouvian Shortcut Toll / Delay</span>
                <span className="font-mono text-sky-300">{shortcutDelay.toFixed(0)} min</span>
              </div>
              <input type="range" min={0} max={35} step={1} value={shortcutDelay} onChange={(e) => setShortcutDelay(Number(e.target.value))} className="w-full accent-sky-400" />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Urban Traffic Demand Scale</span>
                <span className="font-mono text-amber-300">{demandScale.toFixed(2)}x</span>
              </div>
              <input type="range" min={0.5} max={1.5} step={0.05} value={demandScale} onChange={(e) => setDemandScale(Number(e.target.value))} className="w-full accent-amber-400" />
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
