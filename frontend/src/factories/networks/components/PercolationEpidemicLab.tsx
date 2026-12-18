import { useEffect, useMemo, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { NetworksCurriculum, NetworksPercolationResult } from "../../../core/types";
import { runSitePercolation } from "../networksMath";

export function PercolationEpidemicLab({
  presets,
  initialPreset,
}: {
  presets: NetworksCurriculum["percolation_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "critical_threshold");
  const [mode, setMode] = useState<"percolation" | "epidemic">(matched?.mode || "percolation");
  const [pOpen, setPOpen] = useState(matched?.p_open ?? 0.59);
  const [vacMode, setVacMode] = useState<"none" | "random" | "hub_targeted">(matched?.vaccination_mode || "none");
  const [vacPct, setVacPct] = useState(matched?.vac_pct ?? 20);
  const [backendEval, setBackendEval] = useState<NetworksPercolationResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setPOpen(p.p_open);
    setVacMode(p.vaccination_mode);
    setVacPct(p.vac_pct);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setMode(p.mode);
    setPOpen(p.p_open);
    setVacMode(p.vaccination_mode);
    setVacPct(p.vac_pct);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateNetworksPercolation({
        mode,
        p_open: pOpen,
        grid_size: 18,
        vaccination_mode: vacMode,
        vac_pct: vacPct,
        seed: 11,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, pOpen, vacMode, vacPct]);

  const localPerc = useMemo(() => runSitePercolation(pOpen, 18, 11), [pOpen]);
  const grid = backendEval?.mode === "percolation" && backendEval.grid.length ? backendEval.grid : localPerc.grid;
  const spanning = backendEval?.mode === "percolation" ? backendEval.spanning_cluster : localPerc.spanningCluster;
  const giantFrac = backendEval?.mode === "percolation" ? backendEval.giant_fraction : localPerc.giantFraction;
  const currentPreset = presets.find((p) => p.id === presetId);
  const sz = 18;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            Play Lab 2 · 2D Site Percolation &amp; Hub Vaccination Cascades
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Push lattice density across critical p_c ≈ 0.593 to trigger a spanning highway, or shield hubs against scale-free epidemics.
          </p>
        </div>
        <div
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
            mode === "percolation"
              ? spanning
                ? "border-purple-400/50 bg-purple-500/20 text-purple-200"
                : "border-slate-700 bg-slate-800/80 text-slate-300"
              : backendEval?.herd_blocked
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-rose-400/50 bg-rose-500/20 text-rose-200"
          }`}
        >
          {mode === "percolation"
            ? spanning
              ? "SPANNING CLUSTER ACTIVE"
              : "Isolated Subcritical Islands"
            : `Attack Rate: ${(backendEval?.final_attack_pct ?? 42).toFixed(1)}%`}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p.id)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              presetId === p.id
                ? "border-purple-400/60 bg-purple-500/20 text-purple-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          {mode === "percolation" ? (
            <div
              className="mx-auto grid gap-0.5 rounded-xl bg-slate-900 p-2"
              style={{ gridTemplateColumns: `repeat(${sz}, minmax(0, 1fr))`, maxWidth: "330px" }}
            >
              {grid.map((cell, idx) => (
                <div
                  key={idx}
                  className={`aspect-square rounded-[2px] ${
                    cell === 2
                      ? spanning
                        ? "bg-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.5)]"
                        : "bg-fuchsia-500/80"
                      : cell === 1
                        ? "bg-sky-500/45"
                        : "bg-slate-950"
                  }`}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-[#070b13] p-5 space-y-4">
              <div className="text-xs font-semibold text-orange-300 uppercase">
                Scale-Free Contact Network SIR Outcome ({vacPct}% Coverage)
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-1">
                    <span>Total Population Infected (Attack %)</span>
                    <span className="font-mono text-rose-300">{(backendEval?.final_attack_pct ?? 0).toFixed(1)}%</span>
                  </div>
                  <div className="h-4 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-rose-500 transition-all"
                      style={{ width: `${Math.min(100, backendEval?.final_attack_pct ?? 0)}%` }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                    <div className="text-[11px] text-slate-400">Moment-Adjusted R_eff</div>
                    <div className="text-lg font-bold text-amber-300">{(backendEval?.r_eff ?? 1.0).toFixed(2)}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                    <div className="text-[11px] text-slate-400">Peak Simultaneous Wave</div>
                    <div className="text-lg font-bold text-pink-300">{(backendEval?.infected_peak_pct ?? 0).toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-2">
            {(["percolation", "epidemic"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                  mode === m ? "border-purple-400/50 bg-purple-500/20 text-purple-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {m === "percolation" ? "2D Percolation" : "SIR Hub Immunization"}
              </button>
            ))}
          </div>

          {mode === "percolation" ? (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Open Site Occupancy (p) · Threshold p_c = 0.593</span>
                <span className="font-mono text-purple-300">{pOpen.toFixed(2)}</span>
              </div>
              <input type="range" min={0.1} max={0.9} step={0.02} value={pOpen} onChange={(e) => setPOpen(Number(e.target.value))} className="w-full accent-purple-400" />
            </label>
          ) : (
            <>
              <div className="flex gap-1.5">
                {(["none", "random", "hub_targeted"] as const).map((vm) => (
                  <button
                    key={vm}
                    type="button"
                    onClick={() => setVacMode(vm)}
                    className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold ${
                      vacMode === vm ? "border-orange-400/50 bg-orange-500/20 text-orange-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                    }`}
                  >
                    {vm === "none" ? "No Vaccine" : vm === "random" ? "Random Doses" : "Hub-Targeted"}
                  </button>
                ))}
              </div>
              <label className="block space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Vaccinated Share (%)</span>
                  <span className="font-mono text-orange-300">{vacPct}%</span>
                </div>
                <input type="range" min={5} max={50} step={5} value={vacPct} onChange={(e) => setVacPct(Number(e.target.value))} className="w-full accent-orange-400" />
              </label>
            </>
          )}

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          {mode === "percolation" && (
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
                <div className="text-[10px] text-slate-400">Giant Share</div>
                <div className="text-sm font-bold text-purple-300">{(giantFrac * 100).toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
                <div className="text-[10px] text-slate-400">Clusters</div>
                <div className="text-sm font-bold text-sky-300">{backendEval?.cluster_count ?? localPerc.clusterCount}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
                <div className="text-[10px] text-slate-400">2D Critical p_c</div>
                <div className="text-sm font-bold text-amber-300">0.593</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
