import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Scissors } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

export function ClarityCutLab() {
  const [cutOpeners, setCutOpeners] = useState(false);
  const [reviveVerbs, setReviveVerbs] = useState(false);
  const [cutModifiers, setCutModifiers] = useState(false);
  const [seen, setSeen] = useState({ onePass: false, allTrimmed: false, compareRaw: false });

  const revised = useMemo(() => {
    const startWords = 46;
    let draft = "";
    if (!cutOpeners && !reviveVerbs && !cutModifiers) {
      draft =
        "It is important to note that in order to achieve an improvement in overall clarity, bureaucratic zombie nouns must actually be carefully removed by writers. Due to the fact that verbose phrasing creates very real confusion, editing is genuinely paramount.";
    } else if (cutOpeners && !reviveVerbs && !cutModifiers) {
      draft =
        "To achieve an improvement in overall clarity, bureaucratic zombie nouns must actually be carefully removed by writers. Because verbose phrasing creates very real confusion, editing is genuinely paramount.";
    } else if (cutOpeners && reviveVerbs && !cutModifiers) {
      draft =
        "To clarify prose, writers must actually remove zombie nouns. Because verbose phrasing creates very real confusion, ruthless editing is genuinely paramount.";
    } else if (cutOpeners && reviveVerbs && cutModifiers) {
      draft =
        "To clarify prose, cut zombie nouns. Verbose phrasing confuses readers; crisp verbs persuade.";
    } else {
      const parts: string[] = [];
      if (!cutOpeners) parts.push("It is important to note that in order to");
      parts.push(reviveVerbs ? "writers must remove zombie nouns." : "the removal of zombie nouns must be conducted by writers.");
      if (!cutModifiers) parts.push("Verbose phrasing creates very real confusion and is genuinely paramount to avoid.");
      else parts.push("Verbose phrasing confuses readers.");
      draft = parts.join(" ");
    }
    const words = draft.trim().split(/\s+/).filter(Boolean).length;
    const pctSaved = Math.max(0, Math.round(((startWords - words) / startWords) * 100));
    return { draft, words, startWords, pctSaved };
  }, [cutOpeners, reviveVerbs, cutModifiers]);

  useEffect(() => {
    if (!cutOpeners && !reviveVerbs && !cutModifiers) setSeen((s) => (s.compareRaw ? s : { ...s, compareRaw: true }));
    if (cutOpeners || reviveVerbs || cutModifiers) setSeen((s) => (s.onePass ? s : { ...s, onePass: true }));
    if (cutOpeners && reviveVerbs && cutModifiers) setSeen((s) => (s.allTrimmed ? s : { ...s, allTrimmed: true }));
  }, [cutOpeners, reviveVerbs, cutModifiers]);

  const challenges: PlayChallengeItem[] = [
    { id: "raw", title: "Inspect Bloated 46-Word Institutional Draft", hint: "Start with all passes OFF to feel the sluggish weight.", achieved: seen.compareRaw },
    { id: "pass1", title: "Apply at Least One Revision Cut Pass", hint: "Toggle any pass to watch bloat drop immediately.", achieved: seen.onePass },
    { id: "full", title: "Stack All 3 Zinsser Cuts (> 65% Word Trim!)", hint: "Enable Openers + Active Verbs + Filler Modifiers together cleanly.", achieved: seen.allTrimmed },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Scissors className="h-4 w-4 text-emerald-400" />
              Zinsser Clarity Cut &amp; De-Nominalization Workbench
            </div>
            <p className="text-xs text-slate-400">
              Toggle three surgical revision passes and watch 46 bloated bureaucratic words sharpen into crisp active prose cleanly.
            </p>
          </div>
          <button
            onClick={() => { setCutOpeners(false); setReviveVerbs(false); setCutModifiers(false); }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restore Original Bloat
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8 space-y-3">
            <div className="rounded-2xl border border-slate-800 bg-[#060b16] p-5">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span>Live Revised Output</span>
                <span className="font-mono font-bold text-emerald-300">
                  {revised.words} words ({revised.pctSaved}% cut!)
                </span>
              </div>
              <p className="text-base leading-relaxed text-slate-100">{revised.draft}</p>
            </div>
          </div>

          <div className="space-y-2.5 xl:col-span-4 text-xs">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-slate-200">
              <div>
                <div className="font-bold text-sky-300">Pass 1: Cut Hollow Openers</div>
                <div className="text-[11px] text-slate-400">Strip &quot;It is important to note...&quot;, &quot;due to the fact that&quot;</div>
              </div>
              <input type="checkbox" checked={cutOpeners} onChange={(e) => setCutOpeners(e.target.checked)} className="h-4 w-4 accent-sky-400" />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-slate-200">
              <div>
                <div className="font-bold text-emerald-300">Pass 2: Revive Verbs &amp; Active Subject</div>
                <div className="text-[11px] text-slate-400">Turn &quot;achieve an improvement&quot; -&gt; active action</div>
              </div>
              <input type="checkbox" checked={reviveVerbs} onChange={(e) => setReviveVerbs(e.target.checked)} className="h-4 w-4 accent-emerald-400" />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-slate-200">
              <div>
                <div className="font-bold text-amber-300">Pass 3: Purge Hedges &amp; Cliché Stacks</div>
                <div className="text-[11px] text-slate-400">Delete &quot;actually&quot;, &quot;very real&quot;, &quot;genuinely paramount&quot;</div>
              </div>
              <input type="checkbox" checked={cutModifiers} onChange={(e) => setCutModifiers(e.target.checked)} className="h-4 w-4 accent-amber-400" />
            </label>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="rhetoric"
        factoryName="Writing, Rhetoric & Argument Lab"
        accentColor="#ec4899"
        tabId="clarity-lab"
        challenges={challenges}
        bridges={[
          { label: "Inkwell Writing Studio: Grade Real Essays Against Rubrics", factoryId: "inkwell", tab: "grader", note: "Put active clarity directly into your own essays and test scores in Inkwell Studio!" },
        ]}
      />
    </div>
  );
}
