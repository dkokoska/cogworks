import { useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LawhistInstitutionsResult } from "../../../core/types";

export function InstitutionsCoaseLab({
  initialMode = "coase",
  initialTxCost = 0,
  initialEntitlement = "polluter_right",
  initialPropSec = 0.85,
  initialBroadAcc = 0.85,
  initialEliteExt = 0.15,
}: {
  initialMode?: "coase" | "institutions";
  initialTxCost?: number;
  initialEntitlement?: "polluter_right" | "victim_right";
  initialPropSec?: number;
  initialBroadAcc?: number;
  initialEliteExt?: number;
}) {
  const [mode, setMode] = useState<"coase" | "institutions">(initialMode);
  const [txCost, setTxCost] = useState(initialTxCost);
  const [entitlement, setEntitlement] = useState<"polluter_right" | "victim_right">(initialEntitlement);
  const [filterCost, setFilterCost] = useState(40);
  const [propSec, setPropSec] = useState(initialPropSec);
  const [broadAcc, setBroadAcc] = useState(initialBroadAcc);
  const [eliteExt, setEliteExt] = useState(initialEliteExt);
  const [res, setRes] = useState<LawhistInstitutionsResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  useEffect(() => {
    setTxCost(initialTxCost);
  }, [initialTxCost]);
  useEffect(() => {
    setEntitlement(initialEntitlement);
  }, [initialEntitlement]);
  useEffect(() => {
    setPropSec(initialPropSec);
  }, [initialPropSec]);
  useEffect(() => {
    setBroadAcc(initialBroadAcc);
  }, [initialBroadAcc]);
  useEffect(() => {
    setEliteExt(initialEliteExt);
  }, [initialEliteExt]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runLawhistInstitutionsLab({
        mode,
        factory_profit: 120,
        farm_damage: 90,
        filter_cost: filterCost,
        tx_cost: txCost,
        entitlement,
        property_security: propSec,
        broad_access: broadAcc,
        elite_extraction: eliteExt,
      })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [mode, filterCost, txCost, entitlement, propSec, broadAcc, eliteExt]);

  const W = 540;
  const H = 220;
  const padL = 46;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxGdp = res?.series.length ? Math.max(450, ...res.series.map((p) => p.gdp_index)) : 450;

  const gdpPath = res?.series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${(padL + (pt.year / 100) * plotW).toFixed(1)},${(padT + (1 - pt.gdp_index / maxGdp) * plotH).toFixed(1)}`)
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Landmark className="h-4 w-4" />
              <span>Play Lab 3 · Coase Liability Bargaining &amp; 100-Yr Institutions</span>
            </div>
            <h2 className="text-lg font-bold text-white">Test Zero-Friction Coase Invariance &amp; Extractive Stagnation</h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("coase")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "coase" ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Coase Theorem ($ Tx)
            </button>
            <button
              type="button"
              onClick={() => setMode("institutions")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                mode === "institutions" ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              100-Yr Institutions
            </button>
          </div>
        </div>

        {mode === "coase" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
              <div className="text-slate-300">Factory profit = $120 | Smoke farm harm = $90</div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Abatement Filter Cost</span><span className="font-mono text-emerald-300">${filterCost}</span></div>
                <input type="range" min={15} max={130} step={5} value={filterCost} onChange={(e) => setFilterCost(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Bargaining Transaction Cost</span><span className="font-mono text-rose-300">${txCost}</span></div>
                <input type="range" min={0} max={100} step={5} value={txCost} onChange={(e) => setTxCost(Number(e.target.value))} className="w-full accent-rose-400" />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEntitlement("polluter_right")} className={`flex-1 rounded-lg border py-2 font-semibold ${entitlement === "polluter_right" ? "border-amber-400 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-300"}`}>
                  Right to Pollute
                </button>
                <button type="button" onClick={() => setEntitlement("victim_right")} className={`flex-1 rounded-lg border py-2 font-semibold ${entitlement === "victim_right" ? "border-emerald-400 bg-emerald-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-300"}`}>
                  Right to Clean Air
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {res && (
                <>
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                      <div className="text-[10px] uppercase text-slate-400">Socially Optimal</div>
                      <div className="text-sm font-bold text-emerald-300 mt-1">{res.socially_optimal}</div>
                      <div className="font-mono text-xs text-slate-400">Surplus: ${res.optimal_surplus}</div>
                    </div>
                    <div className={`rounded-xl border p-3 ${res.coase_efficiency_achieved ? "border-emerald-500/50 bg-emerald-950/25" : "border-rose-500/50 bg-rose-950/25"}`}>
                      <div className="text-[10px] uppercase text-slate-300">Actual Outcome</div>
                      <div className="text-sm font-bold text-white mt-1">{res.actual_outcome}</div>
                      <div className="font-mono text-xs text-amber-300">Net: ${res.realized_surplus}</div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                      <div className="text-[10px] uppercase text-slate-400">Coase Verdict</div>
                      <div className={`text-sm font-bold mt-1 ${res.coase_efficiency_achieved ? "text-cyan-300" : "text-rose-300"}`}>
                        {res.coase_efficiency_achieved ? "EFFICIENT" : "FRICTION TRAP"}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3 text-xs text-indigo-200">{res.transfer_note}</div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
              <div className="flex gap-2">
                <button type="button" onClick={() => { setPropSec(0.9); setBroadAcc(0.9); setEliteExt(0.1); }} className="flex-1 rounded-lg bg-slate-800 py-1.5 text-emerald-300 hover:bg-slate-700">Inclusive Republic</button>
                <button type="button" onClick={() => { setPropSec(0.2); setBroadAcc(0.2); setEliteExt(0.8); }} className="flex-1 rounded-lg bg-slate-800 py-1.5 text-rose-300 hover:bg-slate-700">Extractive Monopoly</button>
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Property Security &amp; Courts</span><span className="font-mono text-emerald-300">{(propSec * 100).toFixed(0)}%</span></div>
                <input type="range" min={0.1} max={1.0} step={0.05} value={propSec} onChange={(e) => setPropSec(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Pluralistic Patent / Market Access</span><span className="font-mono text-cyan-300">{(broadAcc * 100).toFixed(0)}%</span></div>
                <input type="range" min={0.1} max={1.0} step={0.05} value={broadAcc} onChange={(e) => setBroadAcc(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="flex justify-between text-slate-300 mb-1"><span>Elite Rent Extraction</span><span className="font-mono text-rose-300">{(eliteExt * 100).toFixed(0)}%</span></div>
                <input type="range" min={0.0} max={0.9} step={0.05} value={eliteExt} onChange={(e) => setEliteExt(Number(e.target.value))} className="w-full accent-rose-400" />
              </div>
              {res && (
                <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] uppercase text-slate-400">Year-100 GDP Index</div>
                    <div className="font-mono text-lg font-bold text-emerald-300">{res.final_gdp_index.toFixed(1)}</div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                    <div className="text-[10px] uppercase text-slate-400">Gini Inequality</div>
                    <div className="font-mono text-lg font-bold text-amber-300">{res.final_gini.toFixed(2)}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {res && (
                <>
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-semibold text-emerald-300">{res.regime}</span>
                      <span className="font-mono text-cyan-300">Inclusiveness = {res.inclusiveness_index.toFixed(2)}</span>
                    </div>
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-[#080d17]">
                      {gdpPath && <path d={gdpPath} fill="none" stroke="#10b981" strokeWidth="2.5" />}
                      <text x={padL + plotW / 2} y={H - 6} textAnchor="middle" fill="#64748b" fontSize="10">Century Horizon (Year 0 → Year 100)</text>
                    </svg>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">{res.insight}</div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
