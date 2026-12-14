import { useEffect, useState } from "react";
import { Binary } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { ComporgAluResult } from "../../../core/types";

const OPS = ["ADD", "SUB", "AND", "OR", "XOR", "SHL"];

export function Alu4BitLab({
  initialA = 7,
  initialB = 1,
  initialOp = "ADD",
  initialSigned = true,
}: {
  initialA?: number;
  initialB?: number;
  initialOp?: string;
  initialSigned?: boolean;
}) {
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const [op, setOp] = useState(initialOp);
  const [signedMode, setSignedMode] = useState(initialSigned);
  const [res, setRes] = useState<ComporgAluResult | null>(null);

  useEffect(() => {
    setA(initialA);
  }, [initialA]);
  useEffect(() => {
    setB(initialB);
  }, [initialB]);
  useEffect(() => {
    setOp(initialOp);
  }, [initialOp]);
  useEffect(() => {
    setSignedMode(initialSigned);
  }, [initialSigned]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runComporgAluLab({ a, b, op, signed_mode: signedMode })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [a, b, op, signedMode]);

  const minVal = signedMode ? -8 : 0;
  const maxVal = signedMode ? 7 : 15;

  const flipBit = (val: number, bitIdx: number): number => {
    const u = (val & 0xf) ^ (1 << bitIdx);
    return signedMode ? (u & 8 ? u - 16 : u) : u;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sky-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Binary className="h-4 w-4" />
              <span>Play Lab 2 · 4-Bit Ripple-Carry ALU &amp; Status Flags</span>
            </div>
            <h2 className="text-lg font-bold text-white">Trace Full-Adder Carry Chains &amp; Two's Complement Overflow</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {OPS.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOp(o)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold transition ${
                  op === o ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {o}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSignedMode((p) => !p)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-700"
            >
              {signedMode ? "Signed [−8..+7]" : "Unsigned [0..15]"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Register A</span>
                <span className="font-mono font-bold text-sky-300">{a} ({res?.a_bin ?? "----"})</span>
              </div>
              <input type="range" min={minVal} max={maxVal} step={1} value={Math.max(minVal, Math.min(maxVal, a))} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" />
              <div className="mt-1.5 flex gap-1.5">
                {[3, 2, 1, 0].map((bit) => {
                  const on = ((a & 0xf) >> bit) & 1;
                  return (
                    <button
                      key={`a-${bit}`}
                      type="button"
                      onClick={() => setA(flipBit(a, bit))}
                      className={`flex-1 rounded-md border py-1 font-mono font-bold ${on ? "border-sky-400 bg-sky-500/20 text-sky-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}
                    >
                      b{bit}:{on}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Register B</span>
                <span className="font-mono font-bold text-emerald-300">{b} ({res?.b_bin ?? "----"})</span>
              </div>
              <input type="range" min={minVal} max={maxVal} step={1} value={Math.max(minVal, Math.min(maxVal, b))} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" />
              <div className="mt-1.5 flex gap-1.5">
                {[3, 2, 1, 0].map((bit) => {
                  const on = ((b & 0xf) >> bit) & 1;
                  return (
                    <button
                      key={`b-${bit}`}
                      type="button"
                      onClick={() => setB(flipBit(b, bit))}
                      className={`flex-1 rounded-md border py-1 font-mono font-bold ${on ? "border-emerald-400 bg-emerald-500/20 text-emerald-200" : "border-slate-800 bg-slate-900 text-slate-400"}`}
                    >
                      b{bit}:{on}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <button type="button" onClick={() => { setSignedMode(true); setOp("ADD"); setA(7); setB(1); }} className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-amber-300 hover:bg-slate-700">
                7 + 1 Overflow
              </button>
              <button type="button" onClick={() => { setSignedMode(true); setOp("SUB"); setA(5); setB(5); }} className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-slate-700">
                5 − 5 Zero Flag
              </button>
              <button type="button" onClick={() => { setSignedMode(true); setOp("ADD"); setA(-5); setB(-4); }} className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-slate-700">
                −5 + (−4) Neg Wrap
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {res && (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
                  <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
                    <div className="text-[10px] uppercase text-slate-400">ALU Result ({res.op})</div>
                    <div className="font-mono text-xl font-bold text-white">{res.result_bin}</div>
                    <div className="text-[11px] text-sky-300">Signed: {res.result_signed} · Unsigned: {res.result_unsigned}</div>
                  </div>
                  {(["Z", "N", "C", "V"] as const).map((flag) => {
                    const active = res.flags[flag] === 1;
                    return (
                      <div
                        key={flag}
                        className={`rounded-xl border p-3 text-center ${
                          active ? "border-amber-400/70 bg-amber-950/35 text-amber-200" : "border-slate-800 bg-slate-950 text-slate-500"
                        }`}
                      >
                        <div className="text-[10px] uppercase">Flag {flag}</div>
                        <div className="font-mono text-2xl font-bold">{res.flags[flag]}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                  <div className="font-semibold text-indigo-300 mb-2">4-Stage Bitwise Ripple-Carry Chain (LSB Bit 0 → MSB Bit 3)</div>
                  <div className="grid grid-cols-4 gap-2 text-center font-mono">
                    {[...res.stages].reverse().map((st) => (
                      <div key={st.bit} className="rounded-lg border border-slate-800 bg-slate-900/90 p-2 space-y-1">
                        <div className="text-[10px] text-slate-400">Bit {st.bit} {st.bit === 3 ? "(Sign)" : ""}</div>
                        <div className="text-[11px] text-slate-300">Cin={st.cin}</div>
                        <div className="text-sky-300">A={st.a_bit} B'={st.b_eff_bit}</div>
                        <div className="text-base font-bold text-emerald-300">Sum={st.sum_bit}</div>
                        <div className={`text-[10px] ${st.cout ? "text-amber-300 font-bold" : "text-slate-500"}`}>Cout={st.cout}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`rounded-xl border p-3 text-xs ${res.flags.V ? "border-amber-500/40 bg-amber-950/25 text-amber-200" : "border-slate-800 bg-slate-950/80 text-slate-200"}`}>
                  {res.overflow_explanation}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
