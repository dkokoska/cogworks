import { useEffect, useState } from "react";
import { Layers } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ComporgPipelineResult } from "../../../core/types";

const PROGRAMS = [
  { id: "raw_alu", label: "RAW ALU→ALU Chain" },
  { id: "load_use", label: "Load-Use Bubble" },
  { id: "branch_hazard", label: "Taken Branch Flush" },
  { id: "independent", label: "Ideal Independent Mix" },
];

const STAGE_STYLE: Record<string, string> = {
  IF: "bg-sky-500/25 border-sky-400/50 text-sky-200",
  ID: "bg-indigo-500/25 border-indigo-400/50 text-indigo-200",
  EX: "bg-emerald-500/25 border-emerald-400/50 text-emerald-200",
  MEM: "bg-purple-500/25 border-purple-400/50 text-purple-200",
  WB: "bg-cyan-500/25 border-cyan-400/50 text-cyan-200",
  STALL: "bg-amber-500/30 border-amber-400/60 text-amber-200 font-bold",
  FLUSH: "bg-rose-500/30 border-rose-400/60 text-rose-200 font-bold",
};

export function RiscPipelineLab({
  initialProgramId = "raw_alu",
  initialForwarding = true,
  initialBranchPredictor = "dynamic",
}: {
  initialProgramId?: string;
  initialForwarding?: boolean;
  initialBranchPredictor?: string;
}) {
  const [programId, setProgramId] = useState(initialProgramId);
  const [forwarding, setForwarding] = useState(initialForwarding);
  const [branchPredictor, setBranchPredictor] = useState(initialBranchPredictor);
  const [res, setRes] = useState<ComporgPipelineResult | null>(null);

  useEffect(() => {
    setProgramId(initialProgramId);
  }, [initialProgramId]);
  useEffect(() => {
    setForwarding(initialForwarding);
  }, [initialForwarding]);
  useEffect(() => {
    setBranchPredictor(initialBranchPredictor);
  }, [initialBranchPredictor]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runComporgPipelineLab({ program_id: programId, forwarding, branch_predictor: branchPredictor })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [programId, forwarding, branchPredictor]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-purple-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
              <Layers className="h-4 w-4" />
              <span>Play Lab 3 · 5-Stage RISC Pipeline (IF → ID → EX → MEM → WB)</span>
            </div>
            <h2 className="text-lg font-bold text-white">Eliminate RAW Stalls With Bypassing &amp; Spot Load-Use Bubbles</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PROGRAMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProgramId(p.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  programId === p.id ? "bg-purple-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
          <button
            type="button"
            onClick={() => setForwarding((p) => !p)}
            className={`rounded-xl border px-3 py-2 font-semibold transition ${
              forwarding ? "border-emerald-500/60 bg-emerald-950/35 text-emerald-200" : "border-amber-500/50 bg-amber-950/25 text-amber-200"
            }`}
          >
            Hardware Bypass Forwarding: {forwarding ? "ON (EX→EX / MEM→EX)" : "OFF (Stall to WB)"}
          </button>

          <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-1.5">
            <span className="text-slate-400">Branch Predictor:</span>
            {(["none", "static_not_taken", "dynamic"] as const).map((bp) => (
              <button
                key={bp}
                type="button"
                onClick={() => setBranchPredictor(bp)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] ${
                  branchPredictor === bp ? "bg-indigo-500 text-white" : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                {bp === "none" ? "None" : bp === "static_not_taken" ? "Static NT" : "Dynamic BTB"}
              </button>
            ))}
          </div>
        </div>

        {res && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">Total Cycles</div>
                <div className="font-mono text-xl font-bold text-white">{res.total_cycles}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">Stall Bubbles</div>
                <div className={`font-mono text-xl font-bold ${res.stalls ? "text-amber-300" : "text-emerald-300"}`}>{res.stalls}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">Flushed Ops</div>
                <div className={`font-mono text-xl font-bold ${res.flushes ? "text-rose-300" : "text-emerald-300"}`}>{res.flushes}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">Effective CPI</div>
                <div className="font-mono text-xl font-bold text-cyan-300">{res.cpi.toFixed(2)}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                <div className="text-[10px] uppercase text-slate-400">Speedup vs Unpiped</div>
                <div className="font-mono text-xl font-bold text-purple-300">{res.speedup.toFixed(2)}×</div>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-1.5 pr-3 text-left">Instruction</th>
                    <th className="py-1.5 pr-3 text-left">Status</th>
                    {res.cycle_headers.map((c) => (
                      <th key={c} className="px-1 py-1.5 text-center font-mono">C{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {res.grid.map((row) => (
                    <tr key={row.id} className="border-b border-slate-900">
                      <td className="py-2 pr-3 font-mono font-semibold text-white whitespace-nowrap">
                        <span className="text-slate-500 mr-1.5">{row.id}</span>
                        {row.asm}
                      </td>
                      <td className="py-2 pr-3 text-[11px] text-slate-400 whitespace-nowrap">{row.status}</td>
                      {row.stages.map((st, idx) => (
                        <td key={`${row.id}-${idx}`} className="p-1 text-center">
                          {st ? (
                            <span className={`inline-block min-w-[46px] rounded border px-1.5 py-0.5 font-mono text-[10px] ${STAGE_STYLE[st] || "bg-slate-800 text-slate-300"}`}>
                              {st}
                            </span>
                          ) : (
                            <span className="text-slate-800">·</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {res.forwarding_paths.length > 0 && (
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3 text-xs space-y-1">
                <div className="font-semibold text-indigo-300">Active Bypass &amp; Control Events</div>
                {res.forwarding_paths.map((fp, idx) => (
                  <div key={idx} className="font-mono text-[11px] text-slate-300">
                    Cycle {fp.cycle}: {fp.from_inst} → {fp.to_inst} · {fp.path}
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">
              {res.insight}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
