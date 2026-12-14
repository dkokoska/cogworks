import { useEffect, useState } from "react";
import { Cpu, Zap } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ComporgGateResult } from "../../../core/types";

const GATE_OPTIONS = [
  { id: "NAND", label: "NAND (Universal)" },
  { id: "NOR", label: "NOR (Universal)" },
  { id: "NAND_XOR", label: "4-NAND XOR Mesh" },
  { id: "AND", label: "AND" },
  { id: "OR", label: "OR" },
  { id: "XOR", label: "XOR" },
  { id: "HALF_ADDER", label: "Half-Adder" },
];

export function CmosGatesLab({
  initialGate = "NAND",
  initialA = 1,
  initialB = 1,
  initialVdd = 1.0,
}: {
  initialGate?: string;
  initialA?: number;
  initialB?: number;
  initialVdd?: number;
}) {
  const [gate, setGate] = useState(initialGate);
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const [vdd, setVdd] = useState(initialVdd);
  const [freqGhz, setFreqGhz] = useState(3.0);
  const [alpha, setAlpha] = useState(0.2);
  const [res, setRes] = useState<ComporgGateResult | null>(null);

  useEffect(() => {
    setGate(initialGate);
  }, [initialGate]);
  useEffect(() => {
    setA(initialA);
  }, [initialA]);
  useEffect(() => {
    setB(initialB);
  }, [initialB]);
  useEffect(() => {
    setVdd(initialVdd);
  }, [initialVdd]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runComporgGatesLab({ gate, a, b, vdd_v: vdd, freq_ghz: freqGhz, alpha })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [gate, a, b, vdd, freqGhz, alpha]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Zap className="h-4 w-4" />
              <span>Play Lab 1 · CMOS Transistors, Universal NAND &amp; αCV²f Power</span>
            </div>
            <h2 className="text-lg font-bold text-white">Flip Binary Gate Inputs &amp; Scale CMOS Voltage</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {GATE_OPTIONS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGate(g.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  gate === g.id ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setA((prev) => (prev ? 0 : 1))}
                className={`rounded-xl border p-3 text-left transition ${
                  a ? "border-emerald-500/60 bg-emerald-950/30" : "border-slate-700 bg-slate-900"
                }`}
              >
                <div className="text-[11px] uppercase text-slate-400">Input Switch A</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-mono text-2xl font-bold text-white">{a}</span>
                  <span className={a ? "text-emerald-300 font-semibold" : "text-slate-400"}>{a ? "HIGH (VDD)" : "LOW (GND)"}</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setB((prev) => (prev ? 0 : 1))}
                className={`rounded-xl border p-3 text-left transition ${
                  b ? "border-emerald-500/60 bg-emerald-950/30" : "border-slate-700 bg-slate-900"
                }`}
              >
                <div className="text-[11px] uppercase text-slate-400">Input Switch B</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-mono text-2xl font-bold text-white">{b}</span>
                  <span className={b ? "text-emerald-300 font-semibold" : "text-slate-400"}>{b ? "HIGH (VDD)" : "LOW (GND)"}</span>
                </div>
              </button>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Supply Voltage Vdd (Quadratic V²!)</span>
                <span className="font-mono font-bold text-indigo-300">{vdd.toFixed(2)} V ({res ? `${res.voltage_ratio_vs_1v.toFixed(2)}×` : "1.0×"})</span>
              </div>
              <input type="range" min={0.6} max={2.0} step={0.05} value={vdd} onChange={(e) => setVdd(Number(e.target.value))} className="w-full accent-indigo-400" />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Clock Frequency f</span>
                <span className="font-mono font-bold text-cyan-300">{freqGhz.toFixed(1)} GHz</span>
              </div>
              <input type="range" min={0.5} max={5.5} step={0.1} value={freqGhz} onChange={(e) => setFreqGhz(Number(e.target.value))} className="w-full accent-cyan-400" />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Switching Activity α</span>
                <span className="font-mono font-bold text-amber-300">{(alpha * 100).toFixed(0)}%</span>
              </div>
              <input type="range" min={0.05} max={0.8} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>

            {res && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">Output Y</div>
                  <div className={`font-mono text-xl font-bold ${res.out ? "text-emerald-300" : "text-rose-300"}`}>
                    {res.out}
                    {res.carry !== null && <span className="ml-1 text-xs text-cyan-300">C={res.carry}</span>}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">Dyn Power</div>
                  <div className="font-mono text-base font-bold text-amber-300">{res.power_dyn_uw.toFixed(1)} µW</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] uppercase text-slate-400">FETs / Delay</div>
                  <div className="font-mono text-sm font-bold text-indigo-300">{res.transistor_count} / {res.delay_ps}ps</div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-3">
            {res && (
              <>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-indigo-300 mb-2">
                      <Cpu className="h-3.5 w-3.5" />
                      <span>CMOS Transistor Channels</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mb-2">{res.pull_up_topology} | {res.pull_down_topology}</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {res.transistors.map((t) => (
                        <div
                          key={t.name}
                          className={`rounded-lg border px-2.5 py-1.5 ${
                            t.conducting ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-200" : "border-slate-800 bg-slate-900 text-slate-500"
                          }`}
                        >
                          <div className="flex justify-between font-mono font-bold">
                            <span>{t.name}</span>
                            <span>{t.conducting ? "ON" : "OFF"}</span>
                          </div>
                          <div className="text-[10px]">{t.type} (in={t.gate_in})</div>
                        </div>
                      ))}
                    </div>
                    {res.nand_chain && (
                      <div className="mt-2 rounded-lg border border-indigo-500/30 bg-indigo-950/30 p-2 font-mono text-[11px] text-indigo-200">
                        4-NAND Trace: u1={res.nand_chain.u1} → u2={res.nand_chain.u2}, u3={res.nand_chain.u3} → OUT={res.nand_chain.out}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                    <div className="font-semibold text-cyan-300 mb-2">Complete Truth Table ({res.gate})</div>
                    <table className="w-full text-center font-mono text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-1">A</th>
                          <th className="py-1">B</th>
                          <th className="py-1">OUT</th>
                          {res.carry !== null && <th className="py-1">CARRY</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {res.truth_table.map((row) => (
                          <tr
                            key={`${row.a}-${row.b}`}
                            className={`border-b border-slate-900 ${row.active ? "bg-indigo-500/20 font-bold text-white" : "text-slate-400"}`}
                          >
                            <td className="py-1.5">{row.a}</td>
                            <td className="py-1.5">{row.b}</td>
                            <td className={`py-1.5 ${row.out ? "text-emerald-300" : "text-rose-300"}`}>{row.out}</td>
                            {res.carry !== null && <td className="py-1.5 text-cyan-300">{row.carry}</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs text-slate-200">
                  {res.insight}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
