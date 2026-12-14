import { useEffect, useState } from "react";
import { Gavel } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LawhistChecksResult } from "../../../core/types";

const SYSTEMS: { id: "presidential" | "parliamentary" | "autocracy"; label: string }[] = [
  { id: "presidential", label: "Presidential Separation" },
  { id: "parliamentary", label: "Parliamentary Fusion" },
  { id: "autocracy", label: "Unchecked Autocracy" },
];

const BILLS: { id: "ordinary_budget" | "rights_curtailment" | "court_packing" | "emergency_tax"; label: string }[] = [
  { id: "rights_curtailment", label: "Rights Curtailment Bill" },
  { id: "court_packing", label: "Partisan Court-Packing" },
  { id: "ordinary_budget", label: "Ordinary Infrastructure Budget" },
  { id: "emergency_tax", label: "Executive Tax Decree" },
];

export function ConstitutionalChecksLab({
  initialSystem = "presidential",
  initialBill = "rights_curtailment",
  initialBicameral = true,
  initialJudiciary = true,
}: {
  initialSystem?: "presidential" | "parliamentary" | "autocracy";
  initialBill?: "ordinary_budget" | "rights_curtailment" | "court_packing" | "emergency_tax";
  initialBicameral?: boolean;
  initialJudiciary?: boolean;
}) {
  const [systemType, setSystemType] = useState(initialSystem);
  const [billType, setBillType] = useState(initialBill);
  const [bicameral, setBicameral] = useState(initialBicameral);
  const [judiciary, setJudiciary] = useState(initialJudiciary);
  const [supermajority, setSupermajority] = useState(true);
  const [emergencyDecree, setEmergencyDecree] = useState(false);
  const [res, setRes] = useState<LawhistChecksResult | null>(null);

  useEffect(() => {
    setSystemType(initialSystem);
  }, [initialSystem]);
  useEffect(() => {
    setBillType(initialBill);
  }, [initialBill]);
  useEffect(() => {
    setBicameral(initialBicameral);
  }, [initialBicameral]);
  useEffect(() => {
    setJudiciary(initialJudiciary);
  }, [initialJudiciary]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runLawhistChecksLab({
        system_type: systemType,
        bill_type: billType,
        bicameral,
        independent_judiciary: judiciary,
        supermajority_override: supermajority,
        emergency_decree: emergencyDecree,
      })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [systemType, billType, bicameral, judiciary, supermajority, emergencyDecree]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Gavel className="h-4 w-4" />
              <span>Play Lab 2 · Constitutional Veto Gates &amp; Judicial Review</span>
            </div>
            <h2 className="text-lg font-bold text-white">Balance Minority Rights Safeguards Against Legislative Gridlock</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SYSTEMS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSystemType(s.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  systemType === s.id ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
            <div className="font-semibold text-slate-300">Select Stress Bill Entering System</div>
            <div className="grid grid-cols-2 gap-1.5">
              {BILLS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBillType(b.id)}
                  className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-semibold ${
                    billType === b.id ? "border-rose-400 bg-rose-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={() => setBicameral((p) => !p)} className={`rounded-lg border p-2 font-semibold ${bicameral ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                Bicameral Senate: {bicameral ? "ON" : "OFF"}
              </button>
              <button type="button" onClick={() => setJudiciary((p) => !p)} className={`rounded-lg border p-2 font-semibold ${judiciary ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                Independent Courts: {judiciary ? "ON" : "OFF"}
              </button>
              <button type="button" onClick={() => setSupermajority((p) => !p)} className={`rounded-lg border p-2 font-semibold ${supermajority ? "border-cyan-500/50 bg-cyan-950/30 text-cyan-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                2/3 Override Rule: {supermajority ? "ON" : "OFF"}
              </button>
              <button type="button" onClick={() => setEmergencyDecree((p) => !p)} className={`rounded-lg border p-2 font-semibold ${emergencyDecree ? "border-rose-500/60 bg-rose-950/30 text-rose-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                Emergency Decree: {emergencyDecree ? "YES" : "NO"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {res && (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Final Outcome</div>
                    <div className="text-xs font-bold text-white mt-1">{res.bill_outcome}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Rights Safeguard</div>
                    <div className={`font-mono text-xl font-bold ${res.rights_safeguard_score >= 70 ? "text-emerald-300" : "text-rose-300"}`}>{res.rights_safeguard_score}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Gridlock Risk</div>
                    <div className="font-mono text-xl font-bold text-amber-300">{res.gridlock_risk_score}</div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-center">
                    <div className="text-[10px] uppercase text-slate-400">Rule of Law Index</div>
                    <div className="font-mono text-xl font-bold text-cyan-300">{res.rule_of_law_index}</div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2 text-xs">
                  {res.stages.map((st) => (
                    <div key={st.stage} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                      <div>
                        <span className="font-bold text-white">{st.stage}</span> <span className="text-slate-400">({st.actor})</span>
                        <div className="text-[11px] text-slate-400">{st.note}</div>
                      </div>
                      <span className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                        st.decision.includes("STRUCK") || st.decision === "BLOCK" ? "bg-emerald-500/20 text-emerald-300" : st.decision.includes("DECREED") || st.decision === "NO REVIEW" ? "bg-rose-500/25 text-rose-300" : "bg-slate-800 text-amber-200"
                      }`}>
                        {st.decision}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
