import { useEffect, useState } from "react";
import { RadioTower, ShieldCheck } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { InfoChannelResult } from "../../../core/types";

export function ChannelHammingLab({
  initialDataBits = "1011",
  initialFlipPos = 3,
  initialBscP = 0.05,
}: {
  initialDataBits?: string;
  initialFlipPos?: number;
  initialBscP?: number;
}) {
  const [bw, setBw] = useState(20);
  const [snr, setSnr] = useState(15);
  const [bscP, setBscP] = useState(initialBscP);
  const [dataBits, setDataBits] = useState(initialDataBits);
  const [flipPos, setFlipPos] = useState(initialFlipPos);
  const [data, setData] = useState<InfoChannelResult | null>(null);

  useEffect(() => {
    setDataBits(initialDataBits);
    setFlipPos(initialFlipPos);
    setBscP(initialBscP);
  }, [initialDataBits, initialFlipPos, initialBscP]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .analyzeInfoChannel({
        bandwidth_mhz: bw,
        snr_db: snr,
        bsc_flip_p: bscP,
        data_bits: dataBits,
        flip_bit_pos: flipPos,
      })
      .then((res) => {
        if (alive) setData(res);
      });
    return () => {
      alive = false;
    };
  }, [bw, snr, bscP, dataBits, flipPos]);

  const w = 440;
  const h = 185;
  const bx = (p: number) => 40 + (p / 0.5) * (w - 60);
  const by = (c: number) => h - 26 - c * (h - 44);
  const curve = data?.bsc_curve || [];
  const curvePath = curve.length ? curve.map((pt, i) => `${i === 0 ? "M" : "L"} ${bx(pt.p)} ${by(pt.capacity)}`).join(" ") : "";

  const wireNames = ["p1 (chk)", "p2 (chk)", "d1", "p3 (chk)", "d2", "d3", "d4"];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Hamming (7,4) Interactive Bit Flipper */}
        <div className="space-y-4 rounded-2xl border border-sky-500/30 bg-slate-900/90 p-5 lg:col-span-7 text-xs">
          <div>
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-sky-300">
              <ShieldCheck className="h-4 w-4" /> Hamming (7,4) Single-Bit Error Correction
            </div>
            <h3 className="mt-1 text-base font-extrabold text-white">Click Any Transmitted Wire (1–7) to Flip a Bit &amp; Watch Syndrome Repair</h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 font-semibold text-slate-200">
              <span>4-Bit Payload:</span>
              <input
                type="text"
                maxLength={4}
                value={dataBits}
                onChange={(e) => setDataBits(e.target.value.replace(/[^01]/g, ""))}
                className="w-24 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-sm font-bold text-cyan-300 focus:border-sky-400 focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => setFlipPos(0)}
              className={`rounded-lg border px-2.5 py-1.5 font-semibold ${flipPos === 0 ? "border-emerald-400 bg-emerald-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"}`}
            >
              Zero Noise (0 Flips)
            </button>
          </div>

          {data && (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-400">Transmitted 7-Bit Codeword (Click Bit to Corrupt!)</div>
              <div className="grid grid-cols-7 gap-2">
                {data.received_bits.split("").map((bit, idx) => {
                  const pos = idx + 1;
                  const isCorrupted = flipPos === pos;
                  return (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setFlipPos(isCorrupted ? 0 : pos)}
                      className={`rounded-xl border p-2 text-center transition ${
                        isCorrupted
                          ? "border-rose-400 bg-rose-500/25 text-white ring-2 ring-rose-500/40"
                          : pos === 1 || pos === 2 || pos === 4
                          ? "border-amber-500/40 bg-amber-500/10 text-amber-200 hover:border-amber-300"
                          : "border-sky-500/40 bg-sky-500/10 text-sky-100 hover:border-sky-300"
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">#{pos} · {wireNames[idx]}</div>
                      <div className="font-mono text-xl font-black">{bit}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-2">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Syndrome (s3 s2 s1)₂</div>
                  <div className="font-mono text-lg font-extrabold text-amber-300">
                    {data.syndrome_bits} → Pos #{data.syndrome_pos}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
                  <div className="text-[10px] uppercase text-slate-400">Repaired Codeword</div>
                  <div className="font-mono text-lg font-extrabold text-cyan-300">{data.corrected_bits}</div>
                </div>
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/25 p-3">
                  <div className="text-[10px] uppercase text-emerald-300">Recovered 4-Bit Payload</div>
                  <div className="font-mono text-lg font-extrabold text-white">
                    {data.decoded_data} {data.recovery_success ? "✓ Exact Match" : ""}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Shannon-Hartley & BSC Channel Capacity */}
        <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-5 lg:col-span-5 text-xs">
          <div>
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-emerald-300">
              <RadioTower className="h-4 w-4" /> Shannon-Hartley &amp; Binary Symmetric Capacity
            </div>
            <h3 className="mt-1 text-base font-extrabold text-white">C = B log₂(1 + SNR) &amp; C_BSC = 1 − H₂(p)</h3>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Analog Bandwidth B</span><span className="font-mono text-cyan-300">{bw} MHz</span></div>
              <input type="range" min={2} max={100} step={2} value={bw} onChange={(e) => setBw(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>Signal-to-Noise Ratio</span><span className="font-mono text-emerald-300">{snr} dB</span></div>
              <input type="range" min={0} max={35} step={1} value={snr} onChange={(e) => setSnr(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>BSC Bit-Flip Noise p</span><span className="font-mono text-rose-300">{(bscP * 100).toFixed(1)}%</span></div>
              <input type="range" min={0} max={0.5} step={0.025} value={bscP} onChange={(e) => setBscP(Number(e.target.value))} className="w-full accent-rose-400" />
            </label>
          </div>

          {data && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">Shannon-Hartley Max</div>
                  <div className="font-mono text-base font-extrabold text-cyan-300">{data.capacity_mbps} Mbps</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">BSC Bits / Channel Use</div>
                  <div className="font-mono text-base font-extrabold text-emerald-300">{data.bsc_capacity_bits} b/use</div>
                </div>
              </div>
              <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-xl border border-slate-800 bg-[#050811]">
                {curvePath && <path d={curvePath} fill="none" stroke="#10b981" strokeWidth={2.8} />}
                <circle cx={bx(data.bsc_flip_p)} cy={by(data.bsc_capacity_bits)} r={5} fill="#f43f5e" stroke="#fff" strokeWidth={1.3} />
                <text x={w / 2} y={h - 6} textAnchor="middle" fontSize={10} fill="#94a3b8">Flip Noise p (0 → 50%) · Pure Coin Flip = 0 Bits</text>
              </svg>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
