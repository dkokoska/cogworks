import { useMemo, useState } from "react";

export function FusionLawsonLab() {
  const [tempKev, setTempKev] = useState(18);
  const [bTesla, setBTesla] = useState(11.5);
  const [tauSec, setTauSec] = useState(1.2);
  const [densityE20, setDensityE20] = useState(2.2);

  const calc = useMemo(() => {
    // Triple product in 10^21 keV*s/m^3
    const triple = Number(((densityE20 * 0.1) * tempKev * tauSec).toFixed(2));
    const dtThreshold = 3.0; // ~3e21 keV*s/m^3 around 15-25 keV
    // Reactivity penalty off peak (~18 keV)
    const offPeakFactor = Math.exp(-Math.pow(Math.log(tempKev / 18) / 0.85, 2));
    const effTriple = triple * offPeakFactor;
    const qGain = Number((effTriple / 1.15).toFixed(2));
    const b4Scale = Number(Math.pow(bTesla / 5.3, 4).toFixed(1));
    const ignited = qGain >= 5.0;
    const breakeven = qGain >= 1.0;

    const curve = Array.from({ length: 20 }, (_, i) => {
      const tk = 3 + i * 3;
      const pen = Math.exp(-Math.pow(Math.log(tk / 18) / 0.85, 2));
      const req = Math.min(18, dtThreshold / Math.max(0.18, pen));
      return { tk, req };
    });
    return { triple, qGain, b4Scale, ignited, breakeven, curve };
  }, [tempKev, bTesla, tauSec, densityE20]);

  const toX = (t: number) => 52 + (t / 62) * 535;
  const toY = (req: number) => 172 - (Math.min(18, req) / 18) * 142;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">Lawson Ignition Triple Product &amp; REBCO B⁴ Confinement Lab</h3>
          <p className="text-xs text-slate-400">
            Tune Plasma Temperature (keV), Magnetic Field B (Tesla), Density n &amp; Confinement τ_E to cross Q ≥ 1 breakeven and burning ignition.
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <button type="button" onClick={() => { setTempKev(18); setBTesla(5.3); setTauSec(2.5); setDensityE20(1.0); }} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300">
            ITER-Style (5.3T)
          </button>
          <button type="button" onClick={() => { setTempKev(18); setBTesla(12.2); setTauSec(1.1); setDensityE20(3.1); }} className="rounded-lg border border-orange-500/40 bg-orange-500/15 px-2.5 py-1 font-semibold text-orange-200">
            HTS REBCO (12.2T)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Temp T (1 keV≈11.6M K)</span><strong className="text-orange-300">{tempKev} keV</strong></span>
          <input type="range" min={3} max={55} step={1} value={tempKev} onChange={(e) => setTempKev(Number(e.target.value))} className="w-full accent-orange-500" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Toroidal Field B</span><strong className="text-sky-300">{bTesla.toFixed(1)} T</strong></span>
          <input type="range" min={3} max={15} step={0.5} value={bTesla} onChange={(e) => setBTesla(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Confinement τ_E</span><strong className="text-emerald-300">{tauSec.toFixed(1)} s</strong></span>
          <input type="range" min={0.2} max={4.5} step={0.1} value={tauSec} onChange={(e) => setTauSec(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Density n (10²⁰ m⁻³)</span><strong className="text-amber-300">{densityE20.toFixed(1)}</strong></span>
          <input type="range" min={0.4} max={5.0} step={0.2} value={densityE20} onChange={(e) => setDensityE20(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-3">
          <div className="text-slate-400">Triple Product (×10²¹)</div>
          <div className="text-lg font-bold text-orange-300">{calc.triple} keV·s/m³</div>
        </div>
        <div className={`rounded-xl border p-3 ${calc.ignited ? "border-emerald-500/50 bg-emerald-500/15" : calc.breakeven ? "border-amber-500/40 bg-amber-500/10" : "border-slate-800 bg-slate-950"}`}>
          <div className="text-slate-400">Fusion Gain Factor Q</div>
          <div className="text-lg font-bold text-white">Q = {calc.qGain} ({calc.ignited ? "BURNING" : calc.breakeven ? "Q > 1" : "SUB-BREAK"})</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Power Density (vs 5.3T)</div>
          <div className="text-lg font-bold text-sky-300">{calc.b4Scale}× (∝ B⁴)</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Peak D–T Window</div>
          <div className="text-lg font-bold text-emerald-300">14 – 25 keV</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <svg viewBox="0 0 620 200" className="w-full">
          <line x1={52} y1={172} x2={590} y2={172} stroke="#334155" />
          <line x1={52} y1={22} x2={52} y2={172} stroke="#334155" />
          <polyline fill="none" stroke="#f97316" strokeWidth={3} points={calc.curve.map((c) => `${toX(c.tk)},${toY(c.req)}`).join(" ")} />
          <circle cx={toX(tempKev)} cy={toY(calc.triple)} r={6.5} fill={calc.breakeven ? "#10b981" : "#f43f5e"} stroke="#fff" strokeWidth={1.5} />
          <text x={320} y={193} textAnchor="middle" fill="#94a3b8" fontSize="11">Ion Temp (keV) vs. Lawson Ignition Bucket Curve (Above Curve = Burning D–T)</text>
        </svg>
      </div>
    </div>
  );
}
