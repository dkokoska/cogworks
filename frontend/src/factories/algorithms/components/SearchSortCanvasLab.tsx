import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

export function SearchSortCanvasLab() {
  const [size, setSize] = useState(32);
  const [targetIdx, setTargetIdx] = useState(23);
  const [seen, setSeen] = useState({ binaryFast: false, scaleUp: false, edgeHit: false });

  const probes = useMemo(() => {
    let lo = 0;
    let hi = size - 1;
    const steps: number[] = [];
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      steps.push(mid);
      if (mid === targetIdx) break;
      if (mid < targetIdx) lo = mid + 1;
      else hi = mid - 1;
    }
    return {
      linearSteps: targetIdx + 1,
      binarySteps: steps,
      hashSteps: 1,
    };
  }, [size, targetIdx]);

  useEffect(() => {
    if (targetIdx < size && probes.binarySteps.length <= 5 && probes.linearSteps >= 12) {
      setSeen((s) => (s.binaryFast ? s : { ...s, binaryFast: true }));
    }
    if (size >= 64) setSeen((s) => (s.scaleUp ? s : { ...s, scaleUp: true }));
    if (targetIdx === 0 || targetIdx === size - 1) setSeen((s) => (s.edgeHit ? s : { ...s, edgeHit: true }));
  }, [size, targetIdx, probes]);

  const clampedTarget = Math.min(targetIdx, size - 1);
  const probeSet = new Set(probes.binarySteps);

  const challenges: PlayChallengeItem[] = [
    { id: "fast", title: "Beat Linear Scan by > 3× via Binary Search", hint: "Pick a target index past 12 on Size >= 32.", achieved: seen.binaryFast },
    { id: "scale", title: "Scale Array to 64 Slots & Count Probes", hint: "Raise Array Size to 64—Binary Search adds only 1 extra probe!", achieved: seen.scaleUp },
    { id: "edge", title: "Probe Index 0 or Tail Edge Case", hint: "Click Target 0 or Last Index to inspect `[lo, hi]` squeeze bounds.", achieved: seen.edgeHit },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Search className="h-4 w-4 text-emerald-400" />
              Linear Scan vs. Binary Halving vs. Hash O(1) Lookup
            </div>
            <p className="text-xs text-slate-400">
              Click any cell in the sorted array to inspect exact Binary Search midpoint probes against full Linear scanning and direct Hash indexing.
            </p>
          </div>
          <button
            onClick={() => { setSize(32); setTargetIdx(23); }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8 space-y-3">
            <div className="rounded-2xl border border-slate-800 bg-[#060b16] p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span>Sorted Slots (`0 .. {size - 1}`) — Cyan: Midpoint Probes · Emerald: Target</span>
                <span className="font-mono text-cyan-300">Probes: [{probes.binarySteps.join(" -> ")}]</span>
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {Array.from({ length: size }, (_, i) => {
                  const isTarget = i === clampedTarget;
                  const isProbe = probeSet.has(i);
                  return (
                    <button
                      key={i}
                      onClick={() => setTargetIdx(i)}
                      className={`rounded-lg border py-2 font-mono text-xs font-bold transition ${
                        isTarget
                          ? "border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400"
                          : isProbe
                            ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-200"
                            : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600"
                      }`}
                    >
                      {i}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Linear O(N)</div>
                <div className="text-base font-bold text-amber-300">{clampedTarget + 1}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Binary log₂N</div>
                <div className="text-base font-bold text-cyan-300">{probes.binarySteps.length}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Hash O(1)</div>
                <div className="text-base font-bold text-emerald-300">1</div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-sky-300">
                  <span>Sorted Array Size</span>
                  <span className="font-mono">{size} items</span>
                </div>
                <div className="mt-1.5 flex gap-1.5">
                  {[16, 32, 64].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => { setSize(sz); setTargetIdx((cur) => Math.min(cur, sz - 1)); }}
                      className={`flex-1 rounded-lg border py-1.5 font-mono font-bold ${
                        size === sz ? "border-sky-400 bg-sky-500/20 text-white" : "border-slate-800 bg-slate-900 text-slate-400"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-emerald-300">
                  <span>Target Index</span>
                  <span className="font-mono">{clampedTarget}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={size - 1}
                  value={clampedTarget}
                  onChange={(e) => setTargetIdx(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div className="flex gap-1.5">
                <button onClick={() => setTargetIdx(0)} className="flex-1 rounded-lg border border-slate-700 bg-slate-900 py-1 text-[11px] font-semibold text-slate-200">
                  Index 0
                </button>
                <button onClick={() => setTargetIdx(size - 1)} className="flex-1 rounded-lg border border-slate-700 bg-slate-900 py-1 text-[11px] font-semibold text-slate-200">
                  Last ({size - 1})
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="algorithms"
        factoryName="Algorithms & Data Structures"
        accentColor="#06b6d4"
        tabId="search-sort-lab"
        challenges={challenges}
        bridges={[
          { label: "Systems & C++: Contiguous Arrays vs Heap Linked Lists", factoryId: "systems", tab: "memory-lab", note: "Binary Search requires O(1) random-access contiguous arrays rather than pointer-chasing lists!" },
        ]}
      />
    </div>
  );
}
