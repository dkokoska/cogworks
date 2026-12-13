import { useEffect, useState } from "react";
import { Beaker, Scale } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { GenChemEquilibriumResult, GenChemLabAction, GenChemTitrationResult } from "../../../core/types";

export function TitrationEquilibLab({
  titrationPreset,
  equilibPreset,
}: {
  titrationPreset?: GenChemLabAction["titrationPreset"];
  equilibPreset?: GenChemLabAction["equilibPreset"];
}) {
  const [acidId, setAcidId] = useState(titrationPreset?.acid_id || "acetic");
  const [baseMl, setBaseMl] = useState(titrationPreset?.base_ml ?? 12.5);
  const [indicatorId, setIndicatorId] = useState(titrationPreset?.indicator_id || "universal");
  const [titr, setTitr] = useState<GenChemTitrationResult | null>(null);

  const [reactionId, setReactionId] = useState(equilibPreset?.reaction_id || "haber");
  const [eqTempC, setEqTempC] = useState(equilibPreset?.temp_c ?? 350);
  const [eqPressureAtm, setEqPressureAtm] = useState(equilibPreset?.pressure_atm ?? 200);
  const [addReactant, setAddReactant] = useState(equilibPreset?.add_reactant ?? false);
  const [eqRes, setEqRes] = useState<GenChemEquilibriumResult | null>(null);

  useEffect(() => {
    if (titrationPreset) {
      setAcidId(titrationPreset.acid_id);
      setBaseMl(titrationPreset.base_ml);
      setIndicatorId(titrationPreset.indicator_id);
    }
  }, [titrationPreset]);

  useEffect(() => {
    if (equilibPreset) {
      setReactionId(equilibPreset.reaction_id);
      setEqTempC(equilibPreset.temp_c);
      setEqPressureAtm(equilibPreset.pressure_atm);
      setAddReactant(equilibPreset.add_reactant);
    }
  }, [equilibPreset]);

  useEffect(() => {
    cogworksApi.simulateGenChemTitration({ acid_id: acidId, base_ml: baseMl, indicator_id: indicatorId }).then(setTitr).catch(() => {});
  }, [acidId, baseMl, indicatorId]);

  useEffect(() => {
    cogworksApi.simulateGenChemEquilibrium({ reaction_id: reactionId, temp_c: eqTempC, pressure_atm: eqPressureAtm, add_reactant: addReactant }).then(setEqRes).catch(() => {});
  }, [reactionId, eqTempC, eqPressureAtm, addReactant]);

  const toX = (ml: number) => 34 + (Math.min(50, Math.max(0, ml)) / 50) * 266;
  const toY = (ph: number) => 170 - (Math.min(14, Math.max(0, ph)) / 14) * 150;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Acid-Base Titration Lab */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-300">
              <Beaker className="h-4 w-4" />
              Acid–Base Titration &amp; Buffers
            </div>
            <h3 className="text-base font-bold text-white">Half-Equivalence Plateaus &amp; Indicators</h3>
          </div>
          {titr && (
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs font-bold text-white">
              <span className="h-3 w-3 rounded-full border border-white/40" style={{ backgroundColor: titr.indicator_color }} />
              pH {titr.ph}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <select
            value={acidId}
            onChange={(e) => setAcidId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="acetic">Acetic Acid (Weak, pKa 4.76)</option>
            <option value="formic">Formic Acid (Weak, pKa 3.75)</option>
            <option value="carbonic">Carbonic Acid (Weak, pKa 6.35)</option>
            <option value="hcl">HCl (Strong Acid)</option>
          </select>
          <select
            value={indicatorId}
            onChange={(e) => setIndicatorId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="universal">Universal Indicator</option>
            <option value="phenolphthalein">Phenolphthalein (8.2+)</option>
            <option value="bromothymol">Bromothymol Blue (6.0–7.6)</option>
          </select>
        </div>

        <label className="block space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>0.10 M NaOH Titrant Added (25 mL Endpoint)</span>
            <strong className="text-pink-300">{baseMl.toFixed(1)} mL</strong>
          </div>
          <input
            type="range"
            min={0}
            max={48}
            step={0.5}
            value={baseMl}
            onChange={(e) => setBaseMl(Number(e.target.value))}
            className="w-full accent-pink-400"
          />
          <div className="flex gap-2 pt-1">
            <button onClick={() => setBaseMl(12.5)} className="rounded border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[11px] text-sky-200">12.5 mL (Buffer)</button>
            <button onClick={() => setBaseMl(25.0)} className="rounded border border-pink-500/40 bg-pink-500/10 px-2 py-0.5 text-[11px] text-pink-200">25.0 mL (Equivalence)</button>
          </div>
        </label>

        {titr && (
          <>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <svg viewBox="0 0 315 190" className="h-44 w-full">
                <line x1={34} y1={18} x2={34} y2={170} stroke="#475569" strokeWidth="1.5" />
                <line x1={34} y1={170} x2={302} y2={170} stroke="#475569" strokeWidth="1.5" />
                {/* pH 7 dashed guide */}
                <line x1={34} y1={toY(7)} x2={300} y2={toY(7)} stroke="#334155" strokeDasharray="3 3" />
                <text x={28} y={toY(7) + 3} textAnchor="end" fill="#64748b" fontSize="8">7</text>
                <text x={28} y={24} textAnchor="end" fill="#64748b" fontSize="8">14</text>
                <text x={170} y={185} textAnchor="middle" fill="#94a3b8" fontSize="9">NaOH Added (mL)</text>

                {/* Half-equivalence line */}
                <line x1={toX(12.5)} y1={18} x2={toX(12.5)} y2={170} stroke="#0ea5e955" strokeDasharray="3 3" />
                <line x1={toX(titr.equivalence_ml)} y1={18} x2={toX(titr.equivalence_ml)} y2={170} stroke="#f43f5e55" strokeDasharray="3 3" />

                {/* Titration polyline */}
                <polyline
                  fill="none"
                  stroke="#ec4899"
                  strokeWidth="2.5"
                  points={titr.curve.map((pt) => `${toX(pt.ml).toFixed(1)},${toY(pt.ph).toFixed(1)}`).join(" ")}
                />

                {/* Current marker */}
                <circle cx={toX(titr.base_ml)} cy={toY(titr.ph)} r="5.5" fill={titr.indicator_color} stroke="#ffffff" strokeWidth="2" />
              </svg>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white">{titr.zone}</span>
                <span className="text-slate-300">Indicator: <strong style={{ color: titr.indicator_color }}>{titr.indicator_label}</strong></span>
              </div>
            </div>

            <div className="rounded-xl border border-pink-500/25 bg-pink-950/20 px-3.5 py-2.5 text-xs text-slate-200">
              {titr.takeaway}
            </div>
          </>
        )}
      </div>

      {/* Le Chatelier Equilibrium Lab */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <Scale className="h-4 w-4" />
              Le Chatelier Equilibrium Shifts
            </div>
            <h3 className="text-base font-bold text-white">Heat, Pressure &amp; Q vs. K Perturbations</h3>
          </div>
          {eqRes && (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
              Yield: {eqRes.yield_pct}%
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setReactionId("haber"); setEqTempC(350); setEqPressureAtm(200); }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${reactionId === "haber" ? "border-amber-400 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-400"}`}
          >
            Haber: N₂ + 3H₂ ⇌ 2NH₃
          </button>
          <button
            onClick={() => { setReactionId("no2_dimer"); setEqTempC(25); setEqPressureAtm(10); }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${reactionId === "no2_dimer" ? "border-amber-400 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-400"}`}
          >
            NO₂ Smog: 2NO₂ ⇌ N₂O₄
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300">
              <span>Temperature</span>
              <strong className="text-amber-300">{eqTempC}°C</strong>
            </div>
            <input
              type="range"
              min={reactionId === "haber" ? 200 : -20}
              max={reactionId === "haber" ? 700 : 150}
              step={10}
              value={eqTempC}
              onChange={(e) => setEqTempC(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="space-y-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <div className="flex justify-between text-slate-300">
              <span>Reactor Pressure</span>
              <strong className="text-sky-300">{eqPressureAtm} atm</strong>
            </div>
            <input
              type="range"
              min={1}
              max={250}
              step={5}
              value={eqPressureAtm}
              onChange={(e) => setEqPressureAtm(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>
        </div>

        <button
          onClick={() => setAddReactant((prev) => !prev)}
          className={`w-full rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            addReactant
              ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
              : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600"
          }`}
        >
          {addReactant ? "✓ Reactant Pulse ON (+N₂ / +NO₂ injected → Q < K)" : "Pulse Extra Reactant (+Reactant Stress Test)"}
        </button>

        {eqRes && (
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs">
            <div className="font-mono text-sm font-bold text-white">{eqRes.equation}</div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                <div className="text-[10px] text-slate-400">Equilibrium K</div>
                <div className="font-bold text-amber-300">{eqRes.k_eq}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                <div className="text-[10px] text-slate-400">Quotient Q</div>
                <div className="font-bold text-sky-300">{eqRes.q_val}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900 p-2">
                <div className="text-[10px] text-slate-400">Direction</div>
                <div className="font-bold text-emerald-300">{eqRes.shift}</div>
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                <span>Equilibrium Product Yield</span>
                <span className="font-bold text-white">{eqRes.yield_pct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all" style={{ width: `${eqRes.yield_pct}%` }} />
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/25 bg-amber-950/20 px-3 py-2 text-slate-200">
              {eqRes.takeaway}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
