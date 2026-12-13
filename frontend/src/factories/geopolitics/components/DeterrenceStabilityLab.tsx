import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

const DETERRENCE_PRESETS = {
  "1914": { label: "1914 July Crisis", growthGap: 78, armsReact: 88, clarity: 25, diplomacy: 18 },
  "1962": { label: "1962 Cuban De-escalation", growthGap: 68, armsReact: 60, clarity: 90, diplomacy: 92 },
  balanced: { label: "Structured Competition", growthGap: 70, armsReact: 45, clarity: 85, diplomacy: 80 },
};

export function DeterrenceStabilityLab({
  initialPreset = "balanced",
}: {
  initialPreset?: "1914" | "1962" | "balanced";
}) {
  const p0 = DETERRENCE_PRESETS[initialPreset];
  const [growthGap, setGrowthGap] = useState(p0.growthGap);
  const [armsReact, setArmsReact] = useState(p0.armsReact);
  const [clarity, setClarity] = useState(p0.clarity);
  const [diplomacy, setDiplomacy] = useState(p0.diplomacy);

  useEffect(() => {
    const p = DETERRENCE_PRESETS[initialPreset];
    setGrowthGap(p.growthGap);
    setArmsReact(p.armsReact);
    setClarity(p.clarity);
    setDiplomacy(p.diplomacy);
  }, [initialPreset]);

  const risk = Math.max(2, Math.min(99, 0.45 * growthGap + 0.45 * armsReact - 0.32 * clarity - 0.3 * diplomacy + 22));
  const regime =
    risk >= 65
      ? "Escalation Spiral (Alliance Chain-Ganging)"
      : risk >= 38
      ? "Fragile Balance (Verification Needed)"
      : "Stable Deterrence (Clear Redlines + Off-Ramps)";

  return (
    <div className="space-y-4" data-geo-deterrence-lab="true">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(DETERRENCE_PRESETS) as (keyof typeof DETERRENCE_PRESETS)[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              const p = DETERRENCE_PRESETS[k];
              setGrowthGap(p.growthGap);
              setArmsReact(p.armsReact);
              setClarity(p.clarity);
              setDiplomacy(p.diplomacy);
            }}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:border-cyan-400"
          >
            {DETERRENCE_PRESETS[k].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-4 lg:col-span-7 space-y-3 text-xs">
          <div className="text-sm font-bold text-white">Security Dilemma &amp; Thucydides Escalation Levers</div>
          <label className="block text-slate-300">
            Power Growth Gap (Rising vs Incumbent): <span className="font-mono font-bold text-amber-300">{growthGap}</span>
            <input type="range" min={10} max={95} value={growthGap} onChange={(e) => setGrowthGap(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
          </label>
          <label className="block text-slate-300">
            Security Dilemma Arms Reactivity: <span className="font-mono font-bold text-rose-300">{armsReact}</span>
            <input type="range" min={10} max={95} value={armsReact} onChange={(e) => setArmsReact(Number(e.target.value))} className="mt-1 w-full accent-rose-400" />
          </label>
          <label className="block text-slate-300">
            Costly Redline Signaling Clarity: <span className="font-mono font-bold text-cyan-300">{clarity}</span>
            <input type="range" min={10} max={95} value={clarity} onChange={(e) => setClarity(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
          </label>
          <label className="block text-slate-300">
            Hotlines &amp; Face-Saving Off-Ramps: <span className="font-mono font-bold text-emerald-300">{diplomacy}</span>
            <input type="range" min={10} max={95} value={diplomacy} onChange={(e) => setDiplomacy(Number(e.target.value))} className="mt-1 w-full accent-emerald-400" />
          </label>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <ShieldCheck className="h-4 w-4" />
              System Stability Readout
            </div>
            <div className="text-3xl font-black font-mono text-white" data-geo-risk="true">
              {risk.toFixed(1)}% Risk
            </div>
            <div className={`text-sm font-bold ${risk >= 65 ? "text-rose-300" : risk >= 38 ? "text-amber-300" : "text-emerald-300"}`}>
              {regime}
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800">
              <div
                className={`h-full transition-all ${risk >= 65 ? "bg-rose-500" : risk >= 38 ? "bg-amber-400" : "bg-emerald-400"}`}
                style={{ width: `${risk}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300 leading-relaxed">
            <strong>Historical Pattern:</strong> Even under a sharp growth transition (Gap ≥ 70), clear public redlines plus private crisis hotlines pull escalation risk far below the 1914 spiral cliff.
          </div>
        </div>
      </div>
    </div>
  );
}
