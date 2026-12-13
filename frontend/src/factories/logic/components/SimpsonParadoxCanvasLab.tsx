import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Split } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

export function SimpsonParadoxCanvasLab() {
  const [mildShareA, setMildShareA] = useState(85);
  const [mildShareB, setMildShareB] = useState(20);
  const [seen, setSeen] = useState({ paradoxActive: false, balancedMix: false, subgroupInspect: false });

  const stats = useMemo(() => {
    // Clinic B beats Clinic A in BOTH Mild (96% vs 92%) AND Severe (60% vs 50%)!
    const aMildN = mildShareA;
    const aSevN = 100 - mildShareA;
    const bMildN = mildShareB;
    const bSevN = 100 - mildShareB;

    const aRec = aMildN * 0.92 + aSevN * 0.5;
    const bRec = bMildN * 0.96 + bSevN * 0.6;
    const inverted = aRec > bRec;
    return { aMildN, aSevN, bMildN, bSevN, aRec, bRec, inverted };
  }, [mildShareA, mildShareB]);

  useEffect(() => {
    if (stats.inverted) setSeen((s) => (s.paradoxActive ? s : { ...s, paradoxActive: true }));
    if (Math.abs(mildShareA - mildShareB) <= 5) setSeen((s) => (s.balancedMix ? s : { ...s, balancedMix: true }));
    if (mildShareA !== 85 || mildShareB !== 20) setSeen((s) => (s.subgroupInspect ? s : { ...s, subgroupInspect: true }));
  }, [mildShareA, mildShareB, stats]);

  const challenges: PlayChallengeItem[] = [
    { id: "paradox", title: "Trigger Simpson's Inversion (B Wins Subgroups, Loses Pooled)", hint: "Give Clinic A mostly Mild patients (>= 75%) and B mostly Severe (Mild <= 30%).", achieved: seen.paradoxActive },
    { id: "balanced", title: "Balance Severity Mix (|A - B| <= 5%) to Reveal True Winner", hint: "Match Mild % across both hospitals—watch Pooled average jump cleanly back to Clinic B!", achieved: seen.balancedMix },
    { id: "inspect", title: "Probe Case-Weight Leverage Across Severity Tiers", hint: "Adjust either slider to inspect how weighted averages tilt.", achieved: seen.subgroupInspect },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Split className="h-4 w-4 text-amber-400" />
              Simpson&apos;s Paradox Interactive Subgroup Explorer
            </div>
            <p className="text-xs text-slate-400">
              Clinic B beats Clinic A in BOTH Mild (`96% &gt; 92%`) and Severe (`60% &gt; 50%`) patients—yet unequal case-severity mix flips the pooled scoreboard!
            </p>
          </div>
          <button onClick={() => { setMildShareA(85); setMildShareB(20); }} className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" /> Restore Paradox
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7 space-y-3">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-[#060b16] p-3">
                <div className="text-[10px] font-bold uppercase text-sky-300">Mild Cases (Easy)</div>
                <div className="mt-1 flex justify-between font-mono">
                  <span>Clinic A: 92%</span>
                  <span className="font-bold text-emerald-300">Clinic B: 96% (Wins!)</span>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#060b16] p-3">
                <div className="text-[10px] font-bold uppercase text-orange-300">Severe Traumas (Hard)</div>
                <div className="mt-1 flex justify-between font-mono">
                  <span>Clinic A: 50%</span>
                  <span className="font-bold text-emerald-300">Clinic B: 60% (Wins!)</span>
                </div>
              </div>
            </div>

            <div className={`rounded-2xl border p-4 ${stats.inverted ? "border-rose-500/40 bg-rose-950/20" : "border-emerald-500/40 bg-emerald-950/15"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase text-slate-300">Naive Pooled Scoreboard (100 Patients Each)</span>
                <span className={`font-bold ${stats.inverted ? "text-rose-300" : "text-emerald-300"}`}>
                  {stats.inverted ? "SIMPSON PARADOX ACTIVE!" : "Consistent Ranking"}
                </span>
              </div>
              <div className="mt-3 space-y-2.5 font-mono text-xs">
                <div>
                  <div className="flex justify-between"><span>Clinic A Total Survival ({stats.aMildN} Mild / {stats.aSevN} Severe)</span><span className="font-bold text-sky-300">{stats.aRec.toFixed(1)}%</span></div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-sky-500 transition-all" style={{ width: `${stats.aRec}%` }} /></div>
                </div>
                <div>
                  <div className="flex justify-between"><span>Clinic B Total Survival ({stats.bMildN} Mild / {stats.bSevN} Severe)</span><span className="font-bold text-emerald-300">{stats.bRec.toFixed(1)}%</span></div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-800"><div className="h-full bg-emerald-500 transition-all" style={{ width: `${stats.bRec}%` }} /></div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 xl:col-span-5 text-xs">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div>
                <div className="flex justify-between font-semibold text-sky-300">
                  <span>Clinic A % Mild Cases</span>
                  <span className="font-mono">{mildShareA}% Mild</span>
                </div>
                <input type="range" min={10} max={90} step={5} value={mildShareA} onChange={(e) => setMildShareA(Number(e.target.value))} className="w-full accent-sky-400" />
              </div>
              <div>
                <div className="flex justify-between font-semibold text-emerald-300">
                  <span>Clinic B % Mild Cases</span>
                  <span className="font-mono">{mildShareB}% Mild</span>
                </div>
                <input type="range" min={10} max={90} step={5} value={mildShareB} onChange={(e) => setMildShareB(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
              <button onClick={() => { setMildShareA(50); setMildShareB(50); }} className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 font-semibold text-emerald-300">
                Equalize Severity Mix (50% / 50%)
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="logic"
        factoryName="Formal Logic, Causal Reasoning & Critical Thinking"
        accentColor="#10b981"
        tabId="simpson-lab"
        challenges={challenges}
        bridges={[
          { label: "Probability & Stats: Base Rates & Stratified Probabilities", factoryId: "probstats", tab: "bayes-lab", note: "Both Bayes Grids and Simpson disaggregation expose hidden base-rate mix distortions!" },
          { label: "Machine Learning: Stratified Evaluation & Fairness Metrics", factoryId: "ml", tab: "gen-lab", note: "Evaluating ML classifiers purely on pooled totals masks failure on underrepresented subgroups!" },
        ]}
      />
    </div>
  );
}
