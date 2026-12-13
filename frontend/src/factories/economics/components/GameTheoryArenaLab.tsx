import { useEffect, useMemo, useState } from "react";
import { Handshake, RotateCcw } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

type Strategy = "tit_for_tat" | "always_cooperate" | "always_defect" | "grudger";

const LABELS: Record<Strategy, string> = {
  tit_for_tat: "Tit-for-Tat",
  always_cooperate: "Always Cooperate",
  always_defect: "Always Defect",
  grudger: "Grudger (Unforgiving)",
};

export function GameTheoryArenaLab() {
  const [stratA, setStratA] = useState<Strategy>("tit_for_tat");
  const [stratB, setStratB] = useState<Strategy>("always_defect");
  const [rounds, setRounds] = useState(20);
  const [seen, setSeen] = useState({ oneShot: false, mutualWin: false, naiveExploit: false });

  const sim = useMemo(() => {
    let scoreA = 0;
    let scoreB = 0;
    let lastA: "C" | "D" = "C";
    let lastB: "C" | "D" = "C";
    let gA = false;
    let gB = false;
    const history: { r: number; a: "C" | "D"; b: "C" | "D" }[] = [];

    const pick = (s: Strategy, idx: number, opp: "C" | "D", g: boolean): ["C" | "D", boolean] => {
      if (s === "always_cooperate") return ["C", false];
      if (s === "always_defect") return ["D", true];
      if (s === "grudger") {
        const nextG = g || (idx > 0 && opp === "D");
        return [nextG ? "D" : "C", nextG];
      }
      return [idx === 0 ? "C" : opp, false];
    };

    for (let r = 0; r < rounds; r++) {
      const [ma, nextGA] = pick(stratA, r, lastB, gA);
      const [mb, nextGB] = pick(stratB, r, lastA, gB);
      gA = nextGA;
      gB = nextGB;
      if (ma === "C" && mb === "C") { scoreA += 3; scoreB += 3; }
      else if (ma === "C" && mb === "D") { scoreB += 5; }
      else if (ma === "D" && mb === "C") { scoreA += 5; }
      else { scoreA += 1; scoreB += 1; }
      history.push({ r: r + 1, a: ma, b: mb });
      lastA = ma;
      lastB = mb;
    }
    return { scoreA, scoreB, history };
  }, [stratA, stratB, rounds]);

  useEffect(() => {
    if (rounds === 1) setSeen((s) => (s.oneShot ? s : { ...s, oneShot: true }));
    if (rounds >= 20 && stratA === "tit_for_tat" && stratB === "tit_for_tat") setSeen((s) => (s.mutualWin ? s : { ...s, mutualWin: true }));
    if ((stratA === "always_cooperate" && stratB === "always_defect") || (stratB === "always_cooperate" && stratA === "always_defect")) {
      setSeen((s) => (s.naiveExploit ? s : { ...s, naiveExploit: true }));
    }
  }, [stratA, stratB, rounds]);

  const challenges: PlayChallengeItem[] = [
    { id: "oneShot", title: "Test 1-Round One-Shot Betrayal Incentive", hint: "Set Rounds = 1 cleanly to watch one-shot defection payoff win.", achieved: seen.oneShot },
    { id: "mutual", title: "Unlock 20-Round Mutual Cooperation via Tit-for-Tat", hint: "Run Tit-for-Tat vs Tit-for-Tat across 20 rounds (`60 vs 60`).", achieved: seen.mutualWin },
    { id: "naive", title: "Watch Always Cooperate Get Exploited by Always Defect", hint: "Pair Always Cooperate against Always Defect (`0 vs 100`).", achieved: seen.naiveExploit },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Handshake className="h-4 w-4 text-purple-400" />
              Iterated Prisoner&apos;s Dilemma Tournament
            </div>
            <p className="text-xs text-slate-400">
              Payoffs: Both Cooperate `(3, 3)`, Betrayal `(5, 0)`, Both Defect `(1, 1)`. Watch how repeated rounds change optimal play!
            </p>
          </div>
          <button onClick={() => { setStratA("tit_for_tat"); setStratB("always_defect"); setRounds(20); }} className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-7 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
                <div className="mb-1.5 text-[11px] font-bold uppercase text-sky-300">Player A Strategy</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(LABELS) as Strategy[]).map((k) => (
                    <button key={k} onClick={() => setStratA(k)} className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold ${stratA === k ? "border-sky-400 bg-sky-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                      {LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
                <div className="mb-1.5 text-[11px] font-bold uppercase text-amber-300">Player B Strategy</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(LABELS) as Strategy[]).map((k) => (
                    <button key={k} onClick={() => setStratB(k)} className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold ${stratB === k ? "border-amber-400 bg-amber-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                      {LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#060b16] p-3">
              <div className="mb-2 text-[11px] font-semibold text-slate-400">Round-by-Round Move Tape (C = Cooperate, D = Defect)</div>
              <div className="flex flex-wrap gap-1">
                {sim.history.map((h) => (
                  <div key={h.r} className="rounded border border-slate-800 bg-slate-900/90 px-1.5 py-1 font-mono text-[10px]">
                    <span className={h.a === "C" ? "text-emerald-300" : "text-rose-400"}>{h.a}</span>
                    <span className="text-slate-600">/</span>
                    <span className={h.b === "C" ? "text-emerald-300" : "text-rose-400"}>{h.b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 xl:col-span-5">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
                <div className="text-[10px] uppercase text-sky-400">Player A Score</div>
                <div className="font-mono text-2xl font-bold text-white">{sim.scoreA}</div>
                <div className="text-[11px] text-slate-400">{(sim.scoreA / rounds).toFixed(2)} avg/round</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3">
                <div className="text-[10px] uppercase text-amber-400">Player B Score</div>
                <div className="font-mono text-2xl font-bold text-white">{sim.scoreB}</div>
                <div className="text-[11px] text-slate-400">{(sim.scoreB / rounds).toFixed(2)} avg/round</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs space-y-2">
              <div className="flex justify-between font-semibold text-purple-300">
                <span>Tournament Horizon (Rounds)</span>
                <span className="font-mono">{rounds}</span>
              </div>
              <div className="flex gap-1.5">
                {[1, 5, 20, 40].map((r) => (
                  <button key={r} onClick={() => setRounds(r)} className={`flex-1 rounded-lg border py-1.5 font-mono font-bold ${rounds === r ? "border-purple-400 bg-purple-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-400"}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="economics"
        factoryName="Economics & Game Theory"
        accentColor="#eab308"
        tabId="gametheory-lab"
        challenges={challenges}
        bridges={[
          { label: "Probability & Stats: Repeated Sampling & Law of Large Numbers", factoryId: "probstats", tab: "montecarlo-lab", note: "Iterating uncertain payoffs shifts strategy averages predictably over large round counts!" },
          { label: "Game Design: Auction Economies & Cooperative Balance", factoryId: "gamedesign", tab: "economy-lab", note: "Preventing multiplayer defection exploits depends on designing Tit-for-Tat social payoffs!" },
        ]}
      />
    </div>
  );
}
