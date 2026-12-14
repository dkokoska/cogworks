import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { DistsysShardingResult } from "../../../core/types";

export function ConsistentHashLab({
  initialServers = 4,
  initialVnodes = 16,
}: {
  initialServers?: number;
  initialVnodes?: number;
}) {
  const [numServers, setNumServers] = useState(initialServers);
  const [vnodes, setVnodes] = useState(initialVnodes);
  const [numKeys, setNumKeys] = useState(800);
  const [res, setRes] = useState<DistsysShardingResult | null>(null);

  useEffect(() => {
    setNumServers(initialServers);
    setVnodes(initialVnodes);
  }, [initialServers, initialVnodes]);

  useEffect(() => {
    cogworksApi.runDistsysSharding({ num_servers: numServers, vnodes_per_server: vnodes, num_keys: numKeys }).then(setRes);
  }, [numServers, vnodes, numKeys]);

  const maxLoad = res ? Math.max(50, ...res.load_dist.map((d) => Math.max(d.ring_keys, d.naive_keys))) : 250;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div>
          <h3 className="text-base font-bold text-white">Consistent Hashing Ring &amp; Virtual Node Rebalancing</h3>
          <p className="text-xs text-slate-400">
            Scale cluster {numServers} → {numServers + 1} nodes: compare catastrophic Modulo (`hash % N`) cache churn vs Ring + Virtual Nodes.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Cluster Size N → N+1</span><strong className="text-purple-300">{numServers} → {numServers + 1}</strong></span>
            <input type="range" min={2} max={10} step={1} value={numServers} onChange={(e) => setNumServers(Number(e.target.value))} className="w-full accent-purple-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Virtual Nodes / Shard</span><strong className="text-emerald-300">{vnodes} vnodes</strong></span>
            <input type="range" min={1} max={64} step={1} value={vnodes} onChange={(e) => setVnodes(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Total Keys Simulated</span><strong className="text-sky-300">{numKeys} keys</strong></span>
            <input type="range" min={200} max={2000} step={100} value={numKeys} onChange={(e) => setNumKeys(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3">
                <div className="text-slate-400">Naive Modulo Churn</div>
                <div className="text-xl font-bold text-rose-300">{res.naive_moved_pct.toFixed(1)}% moved</div>
              </div>
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
                <div className="text-slate-400">Consistent Ring Churn</div>
                <div className="text-xl font-bold text-emerald-300">{res.ring_moved_pct.toFixed(1)}% moved</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">Theoretical Ideal 1/(N+1)</div>
                <div className="text-xl font-bold text-white">{res.ideal_moved_pct.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-3">
                <div className="text-slate-400">Ring Skew (CV%)</div>
                <div className="text-xl font-bold text-purple-300">{res.ring_cv_pct.toFixed(1)}%</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="mb-2 text-xs text-slate-400">Key Distribution Across All {numServers + 1} Shards (Ring Balance)</div>
              <svg viewBox="0 0 620 175" className="w-full">
                {res.load_dist.map((d, i) => {
                  const colW = Math.min(48, 520 / Math.max(1, res.load_dist.length));
                  const stepX = 540 / Math.max(1, res.load_dist.length);
                  const x = 45 + i * stepX;
                  const h = (d.ring_keys / maxLoad) * 118;
                  return (
                    <g key={d.server}>
                      <rect x={x} y={142 - h} width={colW} height={h} rx={4} fill="#a855f7" fillOpacity={0.75} />
                      <text x={x + colW / 2} y={136 - h} textAnchor="middle" fill="#e9d5ff" fontSize="10">{d.ring_keys}</text>
                      <text x={x + colW / 2} y={160} textAnchor="middle" fill="#94a3b8" fontSize="10">{d.server}</text>
                    </g>
                  );
                })}
              </svg>
              <p className="mt-2 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
