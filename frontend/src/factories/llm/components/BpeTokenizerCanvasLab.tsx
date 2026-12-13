import { useEffect, useMemo, useRef, useState } from "react";
import { Binary, Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 360;

const PRESET_TEXTS = [
  { id: "strawberry", label: "strawberry", text: "How many r's in strawberry?" },
  { id: "space", label: "Trailing Space", text: "The apple " },
  { id: "python", label: "Python Code", text: "def score(x): return x * 2" },
  { id: "math", label: "Arithmetic", text: "98421 + 317 = 98738" },
] as const;

const PILL_COLORS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];

function computeBpeHistory(raw: string, maxPasses = 8): { tokens: string[]; mergedPair: string | null }[] {
  const initial = Array.from(raw || " ");
  const history: { tokens: string[]; mergedPair: string | null }[] = [
    { tokens: initial, mergedPair: null },
  ];

  let cur = initial;
  for (let pass = 0; pass < maxPasses; pass++) {
    if (cur.length < 2) {
      history.push({ tokens: [...cur], mergedPair: null });
      continue;
    }
    const counts = new Map<string, number>();
    let bestKey = "";
    let bestCount = 0;

    // Seed common English/code bigrams gently so realistic merges like 'st', 'er', 'rr', 're', 'in' win cleanly
    for (let i = 0; i < cur.length - 1; i++) {
      const a = cur[i];
      const b = cur[i + 1];
      if (b === " " && a !== " ") continue; // BPE prefers leading space on next word, e.g. ' apple'
      const key = `${a}\u0000${b}`;
      const bonus = a === " " || ["st", "er", "be", "rr", "ry", "in", "th", "he", "re", "ap", "pl", "le", "de", "ef"].includes(a + b) ? 0.5 : 0;
      const nextScore = (counts.get(key) || 0) + 1 + bonus;
      counts.set(key, nextScore);
      if (nextScore > bestCount) {
        bestCount = nextScore;
        bestKey = key;
      }
    }

    if (!bestKey || bestCount < 1) {
      history.push({ tokens: [...cur], mergedPair: null });
      continue;
    }

    const [left, right] = bestKey.split("\u0000");
    const nextTokens: string[] = [];
    for (let i = 0; i < cur.length; i++) {
      if (i < cur.length - 1 && cur[i] === left && cur[i + 1] === right) {
        nextTokens.push(left + right);
        i += 1;
      } else {
        nextTokens.push(cur[i]);
      }
    }
    cur = nextTokens;
    history.push({ tokens: cur, mergedPair: `${left.replace(/ /g, "␠")} + ${right.replace(/ /g, "␠")}` });
  }

  return history;
}

function fakeTokenId(tok: string): number {
  let h = 2166136261;
  for (let i = 0; i < tok.length; i++) {
    h ^= tok.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 99991;
}

export function BpeTokenizerCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [inputText, setInputText] = useState("How many r's in strawberry?");
  const [mergePass, setMergePass] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [seenSpace, setSeenSpace] = useState(false);
  const [usedCustom, setUsedCustom] = useState(false);

  const history = useMemo(() => computeBpeHistory(inputText, 8), [inputText]);
  const current = history[Math.min(mergePass, history.length - 1)] || history[0];

  useEffect(() => {
    if (inputText.endsWith(" ")) setSeenSpace(true);
  }, [inputText]);

  useEffect(() => {
    if (!autoPlay) return;
    const ms = Math.round(950 / simSpeed);
    const id = window.setInterval(() => {
      setMergePass((p) => (p >= 8 ? 8 : p + 1));
    }, ms);
    return () => window.clearInterval(id);
  }, [autoPlay, simSpeed]);

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Header inside canvas
    ctx.fillStyle = "#a5b4fc";
    ctx.font = "bold 11px ui-sans-serif, system-ui";
    ctx.fillText(
      `PASS ${mergePass} / 8 · ${current.mergedPair ? `MERGED: "${current.mergedPair}"` : "RAW BYTE / CHARACTER TOKENS"}`,
      18,
      24
    );

    // Render color-coded token pills wrapping cleanly
    let x = 18;
    let y = 44;
    const pillH = 42;
    const gap = 8;

    ctx.font = "bold 13px ui-monospace, monospace";
    for (let idx = 0; idx < current.tokens.length; idx++) {
      const tok = current.tokens[idx];
      const display = tok.replace(/ /g, "␠");
      const idStr = `#${fakeTokenId(tok)}`;
      const textW = Math.max(ctx.measureText(display).width, 32);
      const pillW = Math.max(48, textW + 18);
      if (x + pillW > CANVAS_W - 18) {
        x = 18;
        y += pillH + 10;
        if (y > 240) break;
      }

      const color = PILL_COLORS[idx % PILL_COLORS.length];
      ctx.fillStyle = `${color}26`;
      ctx.strokeStyle = `${color}aa`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, pillW, pillH, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 13px ui-monospace, monospace";
      ctx.fillText(display, x + 9, y + 19);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px ui-monospace, monospace";
      ctx.fillText(idStr, x + 9, y + 34);

      x += pillW + gap;
    }

    // Bottom KV-cache / Token compression meter
    const barY = 294;
    const barW = CANVAS_W - 36;
    const rawLen = Math.max(1, Array.from(inputText || " ").length);
    const ratio = Math.min(1, current.tokens.length / rawLen);

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(18, barY, barW, 44, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6366f1";
    ctx.beginPath();
    ctx.roundRect(24, barY + 20, Math.max(16, (barW - 12) * ratio), 14, 6);
    ctx.fill();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 10px ui-sans-serif, system-ui";
    ctx.fillText(
      `CONTEXT & KV-CACHE PRESSURE: ${current.tokens.length} TOKENS (${Math.round(ratio * 100)}% OF ${rawLen} CHARS)`,
      26,
      barY + 14
    );
  }, [current, inputText, mergePass]);

  const rawChars = Math.max(1, Array.from(inputText).length);
  const charsPerTok = (rawChars / Math.max(1, current.tokens.length)).toFixed(2);

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "llm-bpe-strawberry",
        title: "See Subword Blindness",
        hint: "Run the 'strawberry' preset past Merge Pass 4 to see characters fuse into whole IDs.",
        achieved: inputText.toLowerCase().includes("strawberry") && mergePass >= 4,
      },
      {
        id: "llm-bpe-space",
        title: "Catch the Trailing-Space Trap",
        hint: "Inspect the Trailing Space preset ('The apple ') to see why ending spaces break prefix tokens.",
        achieved: seenSpace,
      },
      {
        id: "llm-bpe-custom",
        title: "Tokenize Your Own Text",
        hint: "Type any custom phrase (≥ 10 characters) and step BPE merges.",
        achieved: usedCustom && rawChars >= 10 && mergePass >= 2,
      },
    ],
    [inputText, mergePass, rawChars, seenSpace, usedCustom]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300">
              <Binary className="h-4 w-4" />
              Interactive BPE Tokenizer &amp; KV-Cache Visualizer
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Type anything and step Byte-Pair Encoding from raw bytes into fused integer token IDs—instantly explaining letter-counting &amp; trailing-space quirks.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
          <div className="space-y-3 xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060b16]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
                className="block h-auto w-full"
              />
            </div>

            <input
              type="text"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                setUsedCustom(true);
                setMergePass(0);
              }}
              placeholder="Type any sentence, code, or numbers..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs font-mono text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Token Count</div>
                <div className="text-lg font-bold text-indigo-300">{current.tokens.length}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Raw Characters</div>
                <div className="text-lg font-bold text-white">{rawChars}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Chars / Token</div>
                <div className="text-lg font-bold text-emerald-300">{charsPerTok}×</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Merge Pass</div>
                <div className="text-lg font-bold text-cyan-300">{mergePass} / 8</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Classic Prompt Traps</div>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESET_TEXTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setInputText(p.text);
                      setMergePass(0);
                      setAutoPlay(true);
                    }}
                    className={`min-h-[34px] rounded-xl border px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                      inputText === p.text
                        ? "border-indigo-500/60 bg-indigo-500/20 text-indigo-200"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setAutoPlay((a) => !a)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-indigo-500 px-2.5 py-2 text-xs font-bold text-white hover:bg-indigo-400"
              >
                {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {autoPlay ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setMergePass((p) => Math.min(8, p + 1));
                }}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step +1
              </button>
              <button
                type="button"
                onClick={() => setMergePass(0)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Merge Step</span>
                <span className="font-bold text-indigo-300">{mergePass}</span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                value={mergePass}
                onChange={(e) => {
                  setAutoPlay(false);
                  setMergePass(Number(e.target.value));
                }}
                className="mt-1.5 w-full accent-indigo-400"
              />
            </label>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="llm"
        factoryName="Transformers & LLMs"
        accentColor="#6366f1"
        tabId="bpe-lab"
        challenges={challenges}
      />
    </div>
  );
}
