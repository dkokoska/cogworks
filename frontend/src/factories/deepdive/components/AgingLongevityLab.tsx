import { useMemo, useState } from "react";

export function AgingLongevityLab() {
  const [senolytics, setSenolytics] = useState(false);
  const [rapamycin, setRapamycin] = useState(false);
  const [reprogramming, setReprogramming] = useState(false);

  const sim = useMemo(() => {
    // Baseline human Gompertz: alpha ~ ln(2)/8.2 ≈ 0.0845 / yr, h0 ~ 0.000045 at t=0 (age 20+)
    const alphaMult = (senolytics ? 0.94 : 1.0) * (rapamycin ? 0.91 : 1.0) * (reprogramming ? 0.82 : 1.0);
    const h0Mult = senolytics ? 0.88 : 1.0;
    const alphaBase = 0.0845;
    const h0Base = 0.000045;

    const curve: { age: number; baseSurv: number; intSurv: number }[] = [];
    let leBase = 20;
    let leInt = 20;
    let halfAge = 82;

    for (let age = 20; age <= 120; age += 5) {
      const t = age - 20;
      const bS = Math.exp(-(h0Base / alphaBase) * (Math.exp(alphaBase * t) - 1));
      const aInt = alphaBase * alphaMult;
      const hInt = h0Base * h0Mult;
      const iS = Math.exp(-(hInt / aInt) * (Math.exp(aInt * t) - 1));
      if (age > 20) {
        leBase += bS * 5;
        leInt += iS * 5;
      }
      if (iS >= 0.5) halfAge = age;
      curve.push({ age, baseSurv: Math.round(bS * 1000) / 10, intSurv: Math.round(iS * 1000) / 10 });
    }
    const mrdtYrs = Number((Math.log(2) / (alphaBase * alphaMult)).toFixed(1));
    return { curve, leBase: Math.round(leBase), leInt: Math.round(leInt), mrdtYrs, halfAge };
  }, [senolytics, rapamycin, reprogramming]);

  const toX = (age: number) => 52 + ((age - 20) / 100) * 535;
  const toY = (pct: number) => 172 - (pct / 100) * 142;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">Gompertz Mortality Curve &amp; Longevity Interventions</h3>
          <p className="text-xs text-slate-400">
            Toggle Hallmarks-of-Aging interventions to measure shifts in Mortality Rate Doubling Time (MRDT) and survival past age 100.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button type="button" onClick={() => setSenolytics((v) => !v)} className={`rounded-lg px-3 py-1.5 font-semibold ${senolytics ? "border border-teal-400/50 bg-teal-500/20 text-teal-200" : "border border-slate-800 bg-slate-950 text-slate-400"}`}>
            {senolytics ? "✓ " : ""}Senolytic SASP Clear
          </button>
          <button type="button" onClick={() => setRapamycin((v) => !v)} className={`rounded-lg px-3 py-1.5 font-semibold ${rapamycin ? "border border-emerald-400/50 bg-emerald-500/20 text-emerald-200" : "border border-slate-800 bg-slate-950 text-slate-400"}`}>
            {rapamycin ? "✓ " : ""}Rapamycin (mTOR/AMPK)
          </button>
          <button type="button" onClick={() => setReprogramming((v) => !v)} className={`rounded-lg px-3 py-1.5 font-semibold ${reprogramming ? "border border-purple-400/50 bg-purple-500/20 text-purple-200" : "border border-slate-800 bg-slate-950 text-slate-400"}`}>
            {reprogramming ? "✓ " : ""}Partial OSK Epigenetic Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Baseline Mean Lifespan</div>
          <div className="text-lg font-bold text-slate-200">{sim.leBase} yrs</div>
        </div>
        <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-3">
          <div className="text-slate-400">Modeled Expectancy</div>
          <div className="text-lg font-bold text-teal-300">{sim.leInt} yrs (+{sim.leInt - sim.leBase}y)</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Mortality Doubling MRDT</div>
          <div className="text-lg font-bold text-emerald-300">{sim.mrdtYrs} yrs</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
          <div className="text-slate-400">Age at 50% Survival</div>
          <div className="text-lg font-bold text-amber-300">{sim.halfAge} yrs</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <svg viewBox="0 0 620 200" className="w-full">
          <line x1={52} y1={172} x2={590} y2={172} stroke="#334155" />
          <line x1={52} y1={22} x2={52} y2={172} stroke="#334155" />
          <polyline fill="none" stroke="#64748b" strokeWidth={2} strokeDasharray="5 4" points={sim.curve.map((c) => `${toX(c.age)},${toY(c.baseSurv)}`).join(" ")} />
          <polyline fill="none" stroke="#14b8a6" strokeWidth={3} points={sim.curve.map((c) => `${toX(c.age)},${toY(c.intSurv)}`).join(" ")} />
          <text x={320} y={193} textAnchor="middle" fill="#94a3b8" fontSize="11">Age (20 → 120 yrs) | Dashed Gray: Baseline Gompertz | Solid Teal: Intervention Survival S(t)</text>
        </svg>
      </div>
    </div>
  );
}
