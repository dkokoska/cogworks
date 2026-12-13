import { useEffect, useMemo, useState } from "react";
import { Feather, RotateCcw } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

export function ArgumentBlueprintLab() {
  const [hasClaim, setHasClaim] = useState(true);
  const [evidenceCount, setEvidenceCount] = useState(1);
  const [hasWarrant, setHasWarrant] = useState(false);
  const [hasSteelman, setHasSteelman] = useState(false);
  const [seen, setSeen] = useState({ warrantAdded: false, steelmanAdded: false, fullResilient: false });

  const evalData = useMemo(() => {
    const score = (hasClaim ? 25 : 0) + Math.min(30, evidenceCount * 15) + (hasWarrant ? 25 : 0) + (hasSteelman ? 20 : 0);
    const verdict = score >= 90 ? "Steelman-Resilient Case" : score >= 60 ? "Developable Draft (Needs Bridges)" : "Unsupported Assertion";
    return { score, verdict };
  }, [hasClaim, evidenceCount, hasWarrant, hasSteelman]);

  useEffect(() => {
    if (hasWarrant) setSeen((s) => (s.warrantAdded ? s : { ...s, warrantAdded: true }));
    if (hasSteelman) setSeen((s) => (s.steelmanAdded ? s : { ...s, steelmanAdded: true }));
    if (evalData.score === 100) setSeen((s) => (s.fullResilient ? s : { ...s, fullResilient: true }));
  }, [hasWarrant, hasSteelman, evalData.score]);

  const challenges: PlayChallengeItem[] = [
    { id: "warrant", title: "Connect Evidence With an Explicit Warrant Bridge", hint: "Enable Logical Warrant to explain WHY your evidence supports the thesis.", achieved: seen.warrantAdded },
    { id: "steel", title: "Reinforce Paragraph Architecture With a Steelman Rebuttal", hint: "Address the strongest opposing worry honestly instead of mocking a weak strawman.", achieved: seen.steelmanAdded },
    { id: "full", title: "Reach 100/100 Steelman-Resilient Toulmin Architecture", hint: "Activate Contestable Claim + 2 Concrete Proofs + Warrant + Steelman.", achieved: seen.fullResilient },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Feather className="h-4 w-4 text-pink-400" />
              Toulmin Argument Skeleton &amp; Steelman Assembler
            </div>
            <p className="text-xs text-slate-400">
              Assemble an airtight persuasive paragraph block by block—seeing directly why raw data fails without a logical Warrant and Steelman check.
            </p>
          </div>
          <button onClick={() => { setHasClaim(true); setEvidenceCount(1); setHasWarrant(false); setHasSteelman(false); }} className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" /> Reset Draft
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7 space-y-2.5">
            <div className={`rounded-xl border p-3 ${hasClaim ? "border-pink-500/40 bg-pink-500/10" : "border-slate-800 bg-slate-950/60 opacity-45"}`}>
              <div className="text-[10px] font-bold uppercase text-pink-300">1. Contestable Claim (Thesis)</div>
              <p className="mt-1 text-xs text-slate-100">
                &quot;Shifting high school start bells to 8:30 AM lifts daily attendance by aligning class hours cleanly with adolescent circadian cycles.&quot;
              </p>
            </div>
            <div className={`rounded-xl border p-3 ${evidenceCount > 0 ? "border-sky-500/40 bg-sky-500/10" : "border-slate-800 bg-slate-950/60 opacity-45"}`}>
              <div className="text-[10px] font-bold uppercase text-sky-300">2. Concrete Primary Evidence ({evidenceCount}/2 Proofs)</div>
              <p className="mt-1 text-xs text-slate-100">
                {evidenceCount === 0 && "No evidence attached yet (assertion only)."}
                {evidenceCount >= 1 && "Proof 1: Minneapolis & Seattle district trials recorded +34 nightly sleep minutes and fewer morning absences."}
                {evidenceCount === 2 && " Proof 2: Afternoon traffic safety logs recorded an 18% drop in teen commuter collisions."}
              </p>
            </div>
            <div className={`rounded-xl border p-3 ${hasWarrant ? "border-emerald-500/40 bg-emerald-500/10" : "border-dashed border-rose-500/40 bg-rose-950/15"}`}>
              <div className="text-[10px] font-bold uppercase text-emerald-300">3. Logical Warrant Bridge</div>
              <p className="mt-1 text-xs text-slate-100">
                {hasWarrant
                  ? "\"Because melatonin onset delays biologically by ~2 hours in teens, later bells match alertness peaks rather than merely losing evening wakefulness.\""
                  : "MISSING WARRANT: Reader sees raw numbers but isn't guided why circadian mechanics prevent staying up later."}
              </p>
            </div>
            <div className={`rounded-xl border p-3 ${hasSteelman ? "border-purple-500/40 bg-purple-500/10" : "border-dashed border-slate-700 bg-slate-950/60"}`}>
              <div className="text-[10px] font-bold uppercase text-purple-300">4. Steelman Counterargument &amp; Pivot</div>
              <p className="mt-1 text-xs text-slate-100">
                {hasSteelman
                  ? "\"Bus coordinators rightly flag elementary pickup schedules and after-school jobs; flipping elementary/high-school tiers avoids buying extra buses.\""
                  : "Optional until added—skeptical readers still wonder who pays for buses."}
              </p>
            </div>
          </div>

          <div className="space-y-3 xl:col-span-5 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
              <div className="text-[10px] uppercase text-slate-400">Argument Strength</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-white">{evalData.score}/100</span>
                <span className={`font-semibold ${evalData.score >= 90 ? "text-emerald-300" : "text-amber-300"}`}>{evalData.verdict}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-pink-500 transition-all" style={{ width: `${evalData.score}%` }} />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                <span>Contestable Claim (+25)</span>
                <input type="checkbox" checked={hasClaim} onChange={(e) => setHasClaim(e.target.checked)} className="h-4 w-4 accent-pink-500" />
              </label>
              <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                <div className="mb-1 flex justify-between">
                  <span>Concrete Proofs (+15 each)</span>
                  <span className="font-mono text-sky-300">{evidenceCount}/2</span>
                </div>
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((c) => (
                    <button key={c} onClick={() => setEvidenceCount(c)} className={`flex-1 rounded border py-1 font-mono font-bold ${evidenceCount === c ? "border-sky-400 bg-sky-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-400"}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                <span>Logical Warrant Bridge (+25)</span>
                <input type="checkbox" checked={hasWarrant} onChange={(e) => setHasWarrant(e.target.checked)} className="h-4 w-4 accent-emerald-400" />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2">
                <span>Steelman Counter &amp; Pivot (+20)</span>
                <input type="checkbox" checked={hasSteelman} onChange={(e) => setHasSteelman(e.target.checked)} className="h-4 w-4 accent-purple-400" />
              </label>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="rhetoric"
        factoryName="Writing, Rhetoric & Argument Lab"
        accentColor="#ec4899"
        tabId="argument-lab"
        challenges={challenges}
        bridges={[
          { label: "Inkwell Writing Studio: Apply Rubric Coaching to Live Essays", factoryId: "inkwell", tab: "grader", note: "Turn these structural Toulmin blocks straight into multi-page essay drafts inside Inkwell!" },
          { label: "Formal Logic: Necessary vs Sufficient Argument Validity", factoryId: "logic", tab: "truth-lab", note: "Verify whether your Warrant links Claim and Evidence deductively cleanly!" },
        ]}
      />
    </div>
  );
}
