import { useEffect, useMemo, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { NetworksCurriculum, NetworksTopologyResult } from "../../../core/types";
import { buildTopologyGraph } from "../networksMath";

export function TopologyForgeLab({
  presets,
  initialPreset,
}: {
  presets: NetworksCurriculum["topology_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "small_world_sweetspot");
  const [model, setModel] = useState<"watts_strogatz" | "barabasi_albert">(matched?.model || "watts_strogatz");
  const [rewireP, setRewireP] = useState(matched?.rewire_p ?? 0.12);
  const [attackMode, setAttackMode] = useState<"none" | "random" | "targeted">(matched?.attack_mode || "none");
  const [removeCount, setRemoveCount] = useState(matched?.remove_count ?? 0);
  const [backendEval, setBackendEval] = useState<NetworksTopologyResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setModel(p.model);
    setRewireP(p.rewire_p);
    setAttackMode(p.attack_mode);
    setRemoveCount(p.remove_count);
  }, [initialPreset, presets]);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setModel(p.model);
    setRewireP(p.rewire_p);
    setAttackMode(p.attack_mode);
    setRemoveCount(p.remove_count);
  };

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateNetworksTopology({
        model,
        n_nodes: 28,
        rewire_p: rewireP,
        attack_mode: attackMode,
        remove_count: removeCount,
        seed: 7,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [model, rewireP, attackMode, removeCount]);

  const localGraph = useMemo(
    () =>
      buildTopologyGraph({
        model,
        nNodes: 28,
        rewireP,
        attackMode,
        removeCount,
        seed: 7,
      }),
    [model, rewireP, attackMode, removeCount]
  );

  const nodes = backendEval?.nodes ?? localGraph.nodes.map((n) => ({
    id: n.id,
    x: n.x,
    y: n.y,
    degree: n.degree,
    removed: n.removed,
    in_giant: n.inGiant,
  }));
  const edges = backendEval?.edges ?? localGraph.edges;
  const hist = backendEval?.degree_hist ?? localGraph.degreeHist;
  const giantPct = backendEval?.giant_component_pct ?? localGraph.giantComponentPct;
  const clust = backendEval?.avg_clustering ?? localGraph.avgClustering;
  const pathLen = backendEval?.avg_path_length ?? localGraph.avgPathLength;

  const W = 340;
  const H = 270;
  const cx = W / 2;
  const cy = H / 2;
  const rad = 105;
  const currentPreset = presets.find((p) => p.id === presetId);
  const maxHist = Math.max(1, ...hist);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
            Play Lab 1 · Small Worlds &amp; Scale-Free Hub Attack Forge
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Compare Watts–Strogatz shortcuts against rich-get-richer Barabási–Albert hubs under random crashes vs targeted attacks.
          </p>
        </div>
        <div
          className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
            giantPct >= 80
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
              : "border-rose-500/40 bg-rose-500/15 text-rose-200"
          }`}
        >
          Giant Component: {giantPct.toFixed(0)}%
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
                ? "border-pink-400/60 bg-pink-500/20 text-pink-200"
                : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-3 space-y-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-xl bg-[#070b13]">
            {edges.map(([u, v], idx) => {
              const nu = nodes[u];
              const nv = nodes[v];
              if (!nu || !nv) return null;
              return (
                <line
                  key={idx}
                  x1={cx + nu.x * rad}
                  y1={cy + nu.y * rad}
                  x2={cx + nv.x * rad}
                  y2={cy + nv.y * rad}
                  stroke={nu.in_giant && nv.in_giant ? "#ec4899" : "#475569"}
                  strokeOpacity={nu.in_giant && nv.in_giant ? 0.55 : 0.25}
                  strokeWidth={1.3}
                />
              );
            })}
            {nodes.map((nd) => {
              const px = cx + nd.x * rad;
              const py = cy + nd.y * rad;
              const r = nd.removed ? 3.5 : Math.min(10, 3.8 + nd.degree * 0.55);
              return (
                <circle
                  key={nd.id}
                  cx={px}
                  cy={py}
                  r={r}
                  fill={nd.removed ? "#1e293b" : nd.in_giant ? (nd.degree >= 6 ? "#f43f5e" : "#ec4899") : "#64748b"}
                  stroke={nd.removed ? "#ef4444" : "#0f172a"}
                  strokeDasharray={nd.removed ? "2 2" : undefined}
                  strokeWidth={1.4}
                />
              );
            })}
          </svg>
          <div className="text-xs text-slate-300">{backendEval?.summary}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex gap-2">
            {(["watts_strogatz", "barabasi_albert"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModel(m)}
                className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                  model === m ? "border-pink-400/50 bg-pink-500/20 text-pink-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {m === "watts_strogatz" ? "Watts–Strogatz" : "Barabási–Albert"}
              </button>
            ))}
          </div>

          {model === "watts_strogatz" && (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Shortcut Rewiring Probability (p)</span>
                <span className="font-mono text-pink-300">{rewireP.toFixed(2)}</span>
              </div>
              <input type="range" min={0} max={1} step={0.02} value={rewireP} onChange={(e) => setRewireP(Number(e.target.value))} className="w-full accent-pink-400" />
            </label>
          )}

          <div className="flex gap-1.5">
            {(["none", "random", "targeted"] as const).map((am) => (
              <button
                key={am}
                type="button"
                onClick={() => {
                  setAttackMode(am);
                  if (am !== "none" && removeCount === 0) setRemoveCount(5);
                }}
                className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold ${
                  attackMode === am ? "border-rose-400/50 bg-rose-500/20 text-rose-200" : "border-slate-800 bg-slate-950/60 text-slate-400"
                }`}
              >
                {am === "none" ? "Intact" : am === "random" ? "Random Fault" : "Targeted Hubs"}
              </button>
            ))}
          </div>

          {attackMode !== "none" && (
            <label className="block space-y-1 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Nodes Removed</span>
                <span className="font-mono text-rose-300">{removeCount}</span>
              </div>
              <input type="range" min={0} max={10} step={1} value={removeCount} onChange={(e) => setRemoveCount(Number(e.target.value))} className="w-full accent-rose-400" />
            </label>
          )}

          {/* Degree histogram */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
            <div className="text-[10px] font-semibold uppercase text-slate-400 mb-1.5">Degree Histogram (k = 0..10+)</div>
            <div className="flex items-end gap-1 h-14">
              {hist.map((cnt, k) => (
                <div key={k} className="flex-1 flex flex-col items-center gap-0.5">
                  <div
                    className="w-full rounded-t bg-pink-500/75"
                    style={{ height: `${Math.max(2, (cnt / maxHist) * 44)}px` }}
                  />
                  <span className="text-[9px] text-slate-500">{k === 10 ? "10+" : k}</span>
                </div>
              ))}
            </div>
          </div>

          {currentPreset && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
              {currentPreset.note}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Clustering C</div>
              <div className="text-sm font-bold text-pink-300">{clust.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Avg Path L</div>
              <div className="text-sm font-bold text-cyan-300">{pathLen.toFixed(2)}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2 text-center">
              <div className="text-[10px] text-slate-400">Max Degree</div>
              <div className="text-sm font-bold text-rose-300">{backendEval?.max_degree ?? localGraph.maxDegree}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
