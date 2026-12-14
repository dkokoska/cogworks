import { useMemo, useState } from "react";

export function AbiogenesisEigenLab() {
  const [errorRatePct, setErrorRatePct] = useState(2.5);
  const [sigmaAdvantage, setSigmaAdvantage] = useState(6.0);
  const [genomeLen, setGenomeLen] = useState(65);
  const [deltaPh, setDeltaPh] = useState(4.0);

  const calc = useMemo(() => {
    const mu = Math.max(0.002, errorRatePct / 100.0);
    const lMax = Math.round(Math.log(Math.max(1.2, sigmaAdvantage)) / mu);
    const exactCopyProb = Math.pow(1 - mu, genomeLen) * 100.0;
    const survived = genomeLen <= lMax;
    const ventKjMol = Number((5.7 * deltaPh).toFixed(1));
    const curve = Array.from({ length: 18 }, (_, i) => {
      const m = 0.005 + i * 0.005;
      return { muPct: m * 100, lMax: Math.min(400, Math.log(sigmaAdvantage) / m) };
    });
    return { lMax, exactCopyProb, survived, ventKjMol, curve };
  }, [errorRatePct, sigmaAdvantage, genomeLen]);

  const toX = (m: number) => 52 + (m / 9) * 535;
  const toY = (l: number) => 172 - (Math.min(350, l) / 350) * 142;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
      <div>
        <h3 className="text-base font-bold text-white">Eigen Replication Error Threshold &amp; Hydrothermal ΔpH Lab</h3>
        <p className="text-xs text-slate-400">
          Keep prebiotic RNA sequence length below Eigen&apos;s catastrophe cliff L_max = ln(σ)/μ while harnessing vent proton gradients.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Base Error Rate μ</span><strong className="text-lime-300">{errorRatePct.toFixed(1)}%</strong></span>
          <input type="range" min={0.5} max={8.5} step={0.5} value={errorRatePct} onChange={(e) => setErrorRatePct(Number(e.target.value))} className="w-full accent-lime-400" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Fitness Edge σ</span><strong className="text-emerald-300">{sigmaAdvantage.toFixed(1)}×</strong></span>
          <input type="range" min={1.5} max={15} step={0.5} value={sigmaAdvantage} onChange={(e) => setSigmaAdvantage(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Ribozyme Length L</span><strong className="text-sky-300">{genomeLen} nt</strong></span>
          <input type="range" min={15} max={250} step={5} value={genomeLen} onChange={(e) => setGenomeLen(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <span className="flex justify-between text-slate-300"><span>Vent ΔpH Gradient</span><strong className="text-amber-300">{deltaPh.toFixed(1)}</strong></span>
          <input type="range" min={0.5} max={5.5} step={0.5} value={deltaPh} onChange={(e) => setDeltaPh(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-xl border border-lime-500/30 bg-lime-500/10 p-3">
          <div className="text-slate-400">Max Stable Length L_max</div>
          <div className="text-lg font-bold text-lime-300">{calc.lMax} bases</div>
        </div>
        <div className={`rounded-xl border p-3 ${calc.survived ? "border-emerald-500/40 bg-emerald-500/10" : "border-rose-500/50 bg-rose-500/15"}`}>
          <div className="text-slate-400">Quasispecies State</div>
          <div className="text-lg font-bold text-white">{calc.survived ? "REPLICATES" : "MELTDOWN"}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Exact Template Copy %</div>
          <div className="text-lg font-bold text-sky-300">{calc.exactCopyProb.toFixed(1)}%</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Vent Proton Energy</div>
          <div className="text-lg font-bold text-amber-300">{calc.ventKjMol} kJ/mol</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <svg viewBox="0 0 620 200" className="w-full">
          <line x1={52} y1={172} x2={590} y2={172} stroke="#334155" />
          <line x1={52} y1={22} x2={52} y2={172} stroke="#334155" />
          <polyline
            fill="none"
            stroke="#84cc16"
            strokeWidth={3}
            points={calc.curve.map((pt) => `${toX(pt.muPct)},${toY(pt.lMax)}`).join(" ")}
          />
          <circle cx={toX(errorRatePct)} cy={toY(genomeLen)} r={6.5} fill={calc.survived ? "#10b981" : "#f43f5e"} stroke="#fff" strokeWidth={1.5} />
          <text x={320} y={193} textAnchor="middle" fill="#94a3b8" fontSize="11">Error Rate μ (%) vs. Eigen Stability Boundary L_max (Green Curve = Ceiling)</text>
        </svg>
      </div>
    </div>
  );
}
