import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { DistsysQueueResult } from "../../../core/types";

export function QueueBackpressureLab({
  initialArrival = 80,
  initialFanout = 5,
  initialBackpressure = false,
}: {
  initialArrival?: number;
  initialFanout?: number;
  initialBackpressure?: boolean;
}) {
  const [arrivalRps, setArrivalRps] = useState(initialArrival);
  const [serviceRps, setServiceRps] = useState(100);
  const [fanoutK, setFanoutK] = useState(initialFanout);
  const [backpressure, setBackpressure] = useState(initialBackpressure);
  const [res, setRes] = useState<DistsysQueueResult | null>(null);

  useEffect(() => {
    setArrivalRps(initialArrival);
    setFanoutK(initialFanout);
    setBackpressure(initialBackpressure);
  }, [initialArrival, initialFanout, initialBackpressure]);

  useEffect(() => {
    cogworksApi
      .runDistsysQueue({
        arrival_rps: arrivalRps,
        service_rps: serviceRps,
        fanout_k: fanoutK,
        p99_single_ms: 40,
        backpressure_shed: backpressure,
      })
      .then(setRes);
  }, [arrivalRps, serviceRps, fanoutK, backpressure]);

  const toX = (u: number) => 52 + (u / 100) * 535;
  const maxLat = res ? Math.max(120, ...res.curve.map((p) => p.latency_ms), res.mean_response_ms) : 250;
  const toY = (l: number) => 172 - (Math.min(maxLat, l) / maxLat) * 142;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Little&apos;s Law Queueing &amp; Tail-Latency Backpressure Bench</h3>
            <p className="text-xs text-slate-400">
              Drive ρ = λ/μ past 90% to watch M/M/1 latency explode, then toggle Load Shedding ON to rescue goodput.
            </p>
          </div>
          <button
            onClick={() => setBackpressure((v) => !v)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              backpressure
                ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
            }`}
          >
            Backpressure Shedding: {backpressure ? "ON (Cap 85%)" : "OFF (Infinite Queue)"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Arrival λ (req/s)</span><strong className="text-purple-300">{arrivalRps}/s</strong></span>
            <input type="range" min={10} max={110} step={2} value={arrivalRps} onChange={(e) => setArrivalRps(Number(e.target.value))} className="w-full accent-purple-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>Capacity μ (req/s)</span><strong className="text-emerald-300">{serviceRps}/s</strong></span>
            <input type="range" min={60} max={160} step={5} value={serviceRps} onChange={(e) => setServiceRps(Number(e.target.value))} className="w-full accent-emerald-500" />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="flex justify-between text-slate-300"><span>RPC Fan-Out (k shards)</span><strong className="text-amber-300">k = {fanoutK}</strong></span>
            <input type="range" min={1} max={60} step={1} value={fanoutK} onChange={(e) => setFanoutK(Number(e.target.value))} className="w-full accent-amber-400" />
          </label>
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
              <div className={`rounded-xl border p-2.5 ${res.utilization_pct > 90 ? "border-rose-500/50 bg-rose-500/15" : "border-purple-500/30 bg-purple-500/10"}`}>
                <div className="text-slate-400">Utilization ρ</div>
                <div className="text-lg font-bold text-white">{res.utilization_pct.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Mean Response W</div>
                <div className="text-lg font-bold text-sky-300">{res.mean_response_ms.toFixed(1)} ms</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Little&apos;s Depth L</div>
                <div className="text-lg font-bold text-emerald-300">{res.queue_depth_l.toFixed(1)} reqs</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Slow Tail Odds (k={res.fanout_k})</div>
                <div className="text-lg font-bold text-amber-300">{res.tail_slow_odds_pct.toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-slate-400">Effective p99 (Fanout)</div>
                <div className="text-lg font-bold text-rose-300">{res.effective_p99_ms.toFixed(1)} ms</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <svg viewBox="0 0 620 200" className="w-full">
                <line x1={52} y1={172} x2={590} y2={172} stroke="#334155" />
                <line x1={toX(85)} y1={22} x2={toX(85)} y2={172} stroke="#f59e0b" strokeDasharray="4 4" />
                <text x={toX(85)} y={16} textAnchor="middle" fill="#fbbf24" fontSize="10">Knee Ceiling (85%)</text>
                {res.curve.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth={3}
                    points={res.curve.map((p) => `${toX(p.util_pct)},${toY(p.latency_ms)}`).join(" ")}
                  />
                )}
                <circle cx={toX(Math.min(98, res.utilization_pct))} cy={toY(res.mean_response_ms)} r={6} fill={res.saturated ? "#f43f5e" : "#10b981"} stroke="#fff" strokeWidth={1.5} />
                <text x={320} y={193} textAnchor="middle" fill="#94a3b8" fontSize="11">Cluster Utilization ρ (%) vs. M/M/1 Latency Hockey-Stick</text>
              </svg>
              <p className="mt-2 text-xs text-slate-300">{res.insight}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
