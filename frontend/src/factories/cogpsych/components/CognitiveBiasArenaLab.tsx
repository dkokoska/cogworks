import { useEffect, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

export function CognitiveBiasArenaLab() {
  const [anchorHigh, setAnchorHigh] = useState(true);
  const [lossFramed, setLossFramed] = useState(false);
  const [availabilityVivid, setAvailabilityVivid] = useState(true);
  const [seen, setSeen] = useState({ flippedAnchor: false, flippedLoss: false, debiased: false });

  useEffect(() => {
    if (!anchorHigh) setSeen((s) => (s.flippedAnchor ? s : { ...s, flippedAnchor: true }));
    if (lossFramed) setSeen((s) => (s.flippedLoss ? s : { ...s, flippedLoss: true }));
    if (!anchorHigh && !lossFramed && !availabilityVivid) setSeen((s) => (s.debiased ? s : { ...s, debiased: true }));
  }, [anchorHigh, lossFramed, availabilityVivid]);

  const predictedBid = anchorHigh ? "$185" : "$95";
  const riskStance = lossFramed ? "Risk-Seeking (~70% Gamble to Dodge Sure Loss)" : "Risk-Averse (~75% Lock Safe Gain)";

  const challenges: PlayChallengeItem[] = [
    { id: "anchor", title: "Compare High ($300) vs Low ($50) Price Anchoring Pull", hint: "Flip the opening anchor and see estimated fair bids drop dramatically.", achieved: seen.flippedAnchor },
    { id: "loss", title: "Flip Positive Gain Frame Into Painful Loss Frame", hint: "Switch on Loss Framing to trigger Prospect Theory's ~2x asymmetry.", achieved: seen.flippedLoss },
    { id: "debias", title: "Activate Objective Low-Noise Debiased Mode", hint: "Turn off high anchor, loss distortion, and dramatic media bias together.", achieved: seen.debiased },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Sparkles className="h-4 w-4 text-orange-400" />
              Prospect Theory, Anchoring &amp; Framing Lab
            </div>
            <p className="text-xs text-slate-400">
              See identical mathematical outcomes flip human risk appetite and valuation cleanly under psychological framing!
            </p>
          </div>
          <button onClick={() => { setAnchorHigh(true); setLossFramed(false); setAvailabilityVivid(true); }} className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" /> Reset Biases
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7 space-y-3">
            <div className="rounded-xl border border-slate-800 bg-[#060b16] p-4 space-y-2">
              <div className="text-[10px] font-bold uppercase text-amber-300">1. Anchoring Pull (Same Jacket Worth $120)</div>
              <p className="text-xs text-slate-300">
                {anchorHigh ? "Tag reads '$300 MSRP -> Sale!' — System 1 pulls estimated fair value UP:" : "Comparable thrift tag reads '$50 Baseline' — System 1 pulls bid DOWN:"}
              </p>
              <div className="font-mono text-2xl font-bold text-white">{predictedBid} avg willing bid</div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#060b16] p-4 space-y-2">
              <div className="text-[10px] font-bold uppercase text-purple-300">2. Prospect Theory Risk Flip (Identical 600-Patient Math)</div>
              <p className="text-xs text-slate-300">
                {lossFramed
                  ? "Frame: 'Choice A guarantees 400 die. Choice B has 1/3 chance nobody dies, 2/3 chance 600 die.'"
                  : "Frame: 'Choice A guarantees 200 saved cleanly. Choice B has 1/3 chance all 600 saved, 2/3 chance 0 saved.'"}
              </p>
              <div className={`text-sm font-bold ${lossFramed ? "text-rose-400" : "text-emerald-300"}`}>{riskStance}</div>
            </div>
          </div>

          <div className="space-y-2.5 xl:col-span-5 text-xs">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-slate-200">
              <span>High $300 Anchor Shown First</span>
              <input type="checkbox" checked={anchorHigh} onChange={(e) => setAnchorHigh(e.target.checked)} className="h-4 w-4 accent-amber-400" />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-slate-200">
              <span>Loss-Framed Phrasing (2× Pain)</span>
              <input type="checkbox" checked={lossFramed} onChange={(e) => setLossFramed(e.target.checked)} className="h-4 w-4 accent-rose-500" />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-slate-200">
              <span>Dramatic Availability Anecdote Active</span>
              <input type="checkbox" checked={availabilityVivid} onChange={(e) => setAvailabilityVivid(e.target.checked)} className="h-4 w-4 accent-purple-400" />
            </label>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-slate-300">
              <strong>Availability Verdict:</strong>{" "}
              {availabilityVivid ? "Vivid headlines exaggerate rare dramatic risks cleanly above baseline odds." : "Base-rate statistics anchor calm calibration."}
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="cogpsych"
        factoryName="Cognitive Psych, Memory & Decision Science"
        accentColor="#8b5cf6"
        tabId="bias-lab"
        challenges={challenges}
        bridges={[
          { label: "Economics & Game Theory: Rational Incentives vs Framing", factoryId: "economics", tab: "gametheory-lab", note: "Real players rarely act like pure dollar calculators—loss aversion bends strategic choices cleanly!" },
          { label: "Probability & Stats: Beat Availability Bias With Bayes Grid", factoryId: "probstats", tab: "bayes-lab", note: "1,000-dot base-rate arrays defeat vivid anecdotal illusions immediately!" },
        ]}
      />
    </div>
  );
}
