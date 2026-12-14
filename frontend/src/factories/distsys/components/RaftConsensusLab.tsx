import { useEffect, useState } from "react";
import { cogworksApi } from "../../../core/api";
import type { DistsysRaftResult } from "../../../core/types";

const SCENARIOS = [
  { id: "healthy", label: "Healthy (5/5)" },
  { id: "leader_crash", label: "Leader Crash (4/5)" },
  { id: "split_3_2", label: "Partition 3–2 Split" },
  { id: "split_2_2_1", label: "2–2–1 Quorum Loss" },
] as const;

export function RaftConsensusLab({
  initialScenario = "healthy",
  initialCapMode = "cp",
}: {
  initialScenario?: "healthy" | "leader_crash" | "split_3_2" | "split_2_2_1";
  initialCapMode?: "cp" | "ap";
}) {
  const [scenario, setScenario] = useState<"healthy" | "leader_crash" | "split_3_2" | "split_2_2_1">(initialScenario);
  const [capMode, setCapMode] = useState<"cp" | "ap">(initialCapMode);
  const [res, setRes] = useState<DistsysRaftResult | null>(null);

  useEffect(() => {
    setScenario(initialScenario);
    setCapMode(initialCapMode);
  }, [initialScenario, initialCapMode]);

  useEffect(() => {
    cogworksApi.runDistsysRaft({ scenario, cap_mode: capMode }).then(setRes);
  }, [scenario, capMode]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">5-Node Raft Consensus &amp; CAP Partition Lab</h3>
            <p className="text-xs text-slate-400">
              Trigger network splits &amp; leader crashes to inspect majority quorum safety (⌊5/2⌋ + 1 = 3) across CP vs AP modes.
            </p>
          </div>
          <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
            {(["cp", "ap"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setCapMode(m)}
                className={`rounded-lg px-3 py-1 font-semibold uppercase ${
                  capMode === m
                    ? "border border-purple-400/50 bg-purple-500/20 text-purple-200"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {m === "cp" ? "CP (Strict Safety)" : "AP (Always Writable)"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              onClick={() => setScenario(sc.id)}
              className={`rounded-lg px-3 py-1.5 font-semibold ${
                scenario === sc.id
                  ? "border border-purple-400/60 bg-purple-500/25 text-white"
                  : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>

        {res && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-3">
                <div className="text-slate-400">Raft Term / Quorum</div>
                <div className="text-lg font-bold text-white">Term {res.term} · {res.quorum_size}/5</div>
              </div>
              <div className={`rounded-xl border p-3 ${res.majority_can_commit ? "border-emerald-500/40 bg-emerald-500/10" : "border-amber-500/40 bg-amber-500/10"}`}>
                <div className="text-slate-400">Cluster Writes</div>
                <div className="text-lg font-bold text-white">{res.majority_can_commit ? "ACTIVE" : "HALTED (Safe)"}</div>
              </div>
              <div className={`rounded-xl border p-3 ${res.split_brain_risk ? "border-rose-500/50 bg-rose-500/15" : "border-emerald-500/30 bg-emerald-500/10"}`}>
                <div className="text-slate-400">Split-Brain Divergence</div>
                <div className={`text-lg font-bold ${res.split_brain_risk ? "text-rose-300" : "text-emerald-300"}`}>
                  {res.split_brain_risk ? "RISK DETECTED" : "ZERO (Protected)"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-slate-400">CAP Policy</div>
                <div className="text-lg font-bold text-purple-300">{res.cap_mode}</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
              {res.nodes.map((node) => (
                <div
                  key={node.id}
                  className={`rounded-xl border p-3 text-xs ${
                    node.can_commit
                      ? node.role === "LEADER"
                        ? "border-purple-400/60 bg-purple-500/20"
                        : "border-emerald-500/40 bg-emerald-500/10"
                      : "border-rose-500/40 bg-rose-500/10 opacity-85"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-white">
                    <span>{node.id}</span>
                    <span className="rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-mono text-purple-200">{node.role}</span>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-300">{node.partition}</div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">Log Idx: #{node.log_idx}</div>
                  <div className={`mt-1.5 text-[11px] font-semibold ${node.can_commit ? "text-emerald-300" : "text-rose-300"}`}>
                    {node.can_commit ? "Commits Allowed" : "Writes Blocked"}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-1">
              <div className="font-semibold text-purple-200">{res.cap_verdict}</div>
              <div className="text-slate-400">{res.insight}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
