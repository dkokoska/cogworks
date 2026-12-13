import { useEffect, useMemo, useState } from "react";
import { Layers, RotateCcw } from "lucide-react";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";

const DIGITS = ["1", "7", "7", "6", "1", "4", "9", "2", "1", "9", "6", "9"];
const CHUNKS = ["1776 (Independence)", "1492 (Voyage)", "1969 (Apollo 11)"];

export function WorkingMemoryChunkLab() {
  const [chunked, setChunked] = useState(false);
  const [switches, setSwitches] = useState(0);
  const [seen, setSeen] = useState({ rawOverload: false, chunkedEasy: false, switchTax: false });

  const stats = useMemo(() => {
    const slotsNeeded = chunked ? 3 : 12;
    const cap = Math.max(1.5, 4.0 - switches * 0.6);
    const recallPct = Math.min(100, Math.round((cap / slotsNeeded) * 100));
    return { slotsNeeded, cap, overloaded: slotsNeeded > cap, recallPct };
  }, [chunked, switches]);

  useEffect(() => {
    if (!chunked && stats.overloaded) setSeen((s) => (s.rawOverload ? s : { ...s, rawOverload: true }));
    if (chunked && switches === 0 && !stats.overloaded) setSeen((s) => (s.chunkedEasy ? s : { ...s, chunkedEasy: true }));
    if (switches >= 2) setSeen((s) => (s.switchTax ? s : { ...s, switchTax: true }));
  }, [chunked, switches, stats]);

  const challenges: PlayChallengeItem[] = [
    { id: "raw", title: "Overflow Cowan's ~4-Slot Limit With 12 Unchunked Digits", hint: "Keep Semantic Chunking OFF to watch 12 separate items flood 4 slots.", achieved: seen.rawOverload },
    { id: "chunk", title: "Compress 12 Digits Into 3 Schema Chunks (100% Recall)", hint: "Enable Semantic Chunking ON with 0 distractions.", achieved: seen.chunkedEasy },
    { id: "switch", title: "Inject Attention Residue (>= 2 Context Switches)", hint: "Slide Task Switches up and watch effective capacity collapse.", achieved: seen.switchTax },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Layers className="h-4 w-4 text-purple-400" />
              Working Memory 4-Slot Buffer &amp; Chunking Simulator
            </div>
            <p className="text-xs text-slate-400">
              See how familiar patterns compress 12 raw digits (`177614921969`) inside ~4 Working Memory slots—and how notifications steal slots!
            </p>
          </div>
          <button onClick={() => { setChunked(false); setSwitches(0); }} className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <div className="rounded-2xl border border-slate-800 bg-[#060b16] p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Active Mental Load (`{stats.slotsNeeded}` chunks needed vs `{stats.cap.toFixed(1)}` clear capacity)</span>
                <span className={`font-bold ${stats.overloaded ? "text-rose-400" : "text-emerald-300"}`}>
                  {stats.overloaded ? "SLOT OVERFLOW" : "FITS CLEANLY IN RAM"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(chunked ? CHUNKS : DIGITS).map((item, idx) => {
                  const fits = idx + 1 <= Math.floor(stats.cap);
                  return (
                    <div
                      key={`${item}-${idx}`}
                      className={`rounded-xl border px-3.5 py-2.5 font-mono text-sm font-bold ${
                        fits
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                          : "border-rose-500/40 bg-rose-500/15 text-rose-200 opacity-75"
                      }`}
                    >
                      {item}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4 text-xs">
            <div className="grid grid-cols-2 gap-2 font-mono">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Estimated Recall</div>
                <div className={`text-base font-bold ${stats.recallPct >= 95 ? "text-emerald-300" : "text-amber-300"}`}>{stats.recallPct}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] font-sans uppercase text-slate-400">Clear Slots</div>
                <div className="text-base font-bold text-purple-300">{stats.cap.toFixed(1)}</div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200">
                <span>Semantic Schema Chunking</span>
                <input type="checkbox" checked={chunked} onChange={(e) => setChunked(e.target.checked)} className="h-4 w-4 accent-purple-500" />
              </label>

              <div>
                <div className="flex justify-between font-semibold text-rose-300">
                  <span>Chat / Tab Switches (Residue)</span>
                  <span className="font-mono">{switches}</span>
                </div>
                <input type="range" min={0} max={4} step={1} value={switches} onChange={(e) => setSwitches(Number(e.target.value))} className="w-full accent-rose-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="cogpsych"
        factoryName="Cognitive Psych, Memory & Decision Science"
        accentColor="#8b5cf6"
        tabId="chunking-lab"
        challenges={challenges}
        bridges={[
          { label: "Systems & C++: 64-Byte CPU Cache Packing (SoA)", factoryId: "systems", tab: "cache-lab", note: "Both CPU L1 caches and Human Working Memory thrive when contiguous meaning packs cleanly together!" },
        ]}
      />
    </div>
  );
}
