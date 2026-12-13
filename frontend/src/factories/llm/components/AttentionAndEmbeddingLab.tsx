import { useEffect, useState } from "react";
import { Compass, Grid3X3 } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LlmAttentionResult, LlmEmbeddingResult } from "../../../core/types";

const TOKEN_PRESETS = [
  "The cat sat because it was tired",
  "Local Gemma cached keys cleanly",
  "The agent called SQL after reading schema",
];

const CONCEPTS = [
  "king",
  "queen",
  "monarch",
  "prince",
  "man",
  "woman",
  "transformer",
  "attention",
  "tokenizer",
  "kv_cache",
  "espresso",
  "croissant",
];

export function AttentionAndEmbeddingLab({
  headModePreset,
  causalMaskPreset,
  queryWordPreset,
}: {
  headModePreset?: string;
  causalMaskPreset?: boolean;
  queryWordPreset?: string;
}) {
  const [tokenText, setTokenText] = useState(TOKEN_PRESETS[0]);
  const [headMode, setHeadMode] = useState(headModePreset || "semantic");
  const [causalMask, setCausalMask] = useState(causalMaskPreset ?? true);
  const [temp, setTemp] = useState(1.0);
  const [attnRes, setAttnRes] = useState<LlmAttentionResult | null>(null);

  const [queryWord, setQueryWord] = useState(queryWordPreset || "king");
  const [analogyA, setAnalogyA] = useState("king");
  const [analogyB, setAnalogyB] = useState("man");
  const [analogyC, setAnalogyC] = useState("woman");
  const [embRes, setEmbRes] = useState<LlmEmbeddingResult | null>(null);

  useEffect(() => {
    if (headModePreset) setHeadMode(headModePreset);
    if (causalMaskPreset !== undefined) setCausalMask(causalMaskPreset);
  }, [headModePreset, causalMaskPreset]);

  useEffect(() => {
    if (queryWordPreset) setQueryWord(queryWordPreset);
  }, [queryWordPreset]);

  useEffect(() => {
    const tokens = tokenText.trim().split(/\s+/).filter(Boolean).slice(0, 10);
    cogworksApi
      .simulateLlmAttention({ tokens, head_mode: headMode, causal_mask: causalMask, temperature: temp })
      .then(setAttnRes)
      .catch(() => {});
  }, [tokenText, headMode, causalMask, temp]);

  useEffect(() => {
    cogworksApi
      .computeLlmEmbeddings({ query_word: queryWord, analogy_a: analogyA, analogy_b: analogyB, analogy_c: analogyC })
      .then(setEmbRes)
      .catch(() => {});
  }, [queryWord, analogyA, analogyB, analogyC]);

  const mapX = (x: number) => 160 + x * 135;
  const mapY = (y: number) => 115 - y * 92;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Self-Attention Heatmap */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Grid3X3 className="h-4 w-4" />
            <span>Scaled Dot-Product Self-Attention (QKᵀ / √dₖ)</span>
          </div>
          <div className="flex gap-1.5">
            {TOKEN_PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setTokenText(p)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-300 hover:border-indigo-500/50"
              >
                Preset {idx + 1}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={tokenText}
          onChange={(e) => setTokenText(e.target.value)}
          placeholder="Space-separated tokens (up to 10)..."
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
        />

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
          <select value={headMode} onChange={(e) => setHeadMode(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
            <option value="semantic">Head: Semantic Binding</option>
            <option value="syntax_anchor">Head: Syntax / Pronoun Anchor</option>
            <option value="recency">Head: Local Recency</option>
            <option value="uniform_sink">Head: BOS Attention Sink</option>
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 cursor-pointer">
            <input type="checkbox" checked={causalMask} onChange={(e) => setCausalMask(e.target.checked)} className="accent-indigo-500" />
            <span>Causal Mask (-∞ future)</span>
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-300">
            <span>T={temp.toFixed(1)}</span>
            <input type="range" min="0.3" max="2.5" step="0.1" value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-full accent-indigo-500" />
          </label>
        </div>

        {attnRes && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr>
                  <th className="p-1.5 text-left text-slate-500">Q \ K</th>
                  {attnRes.tokens.map((tok, j) => (
                    <th key={j} className="p-1.5 text-center font-mono text-cyan-300">
                      {tok}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {attnRes.tokens.map((qTok, i) => (
                  <tr key={i}>
                    <td className="p-1.5 font-mono font-semibold text-indigo-200 whitespace-nowrap">{qTok}</td>
                    {attnRes.matrix[i]?.map((w, j) => {
                      const masked = causalMask && j > i;
                      const alpha = Math.min(0.92, Math.max(0.06, w * 1.15));
                      return (
                        <td
                          key={j}
                          className="p-1.5 text-center font-mono border border-slate-900 rounded"
                          style={{
                            backgroundColor: masked ? "rgba(15,23,42,0.4)" : `rgba(99, 102, 241, ${alpha})`,
                            color: masked ? "#475569" : w > 0.35 ? "#ffffff" : "#cbd5e1",
                          }}
                          title={`${qTok} -> ${attnRes.tokens[j]}: ${(w * 100).toFixed(1)}%`}
                        >
                          {masked ? "×" : w.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {attnRes && (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
            <span className="font-semibold text-indigo-300">Attention Routing: </span>
            {attnRes.takeaway}
          </div>
        )}
      </div>

      {/* Right: 2D Embedding Geometry & Analogies */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
            <Compass className="h-4 w-4" />
            <span>Embedding Cosine Geometry</span>
          </div>
          <select value={queryWord} onChange={(e) => setQueryWord(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white">
            {CONCEPTS.map((c) => (
              <option key={c} value={c}>Query: {c}</option>
            ))}
          </select>
        </div>

        <svg viewBox="0 0 320 230" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
          <line x1={160} y1={10} x2={160} y2={220} stroke="#1e293b" />
          <line x1={10} y1={115} x2={310} y2={115} stroke="#1e293b" />
          {(embRes?.points || []).map((pt) => {
            const cx = mapX(pt.x);
            const cy = mapY(pt.y);
            const col = pt.is_query ? "#f472b6" : pt.group === "Royalty" ? "#a855f7" : pt.group === "AI Systems" ? "#22d3ee" : pt.group === "Identity" ? "#f59e0b" : "#10b981";
            return (
              <g key={pt.word}>
                <circle cx={cx} cy={cy} r={pt.is_query ? 6 : 4} fill={col} />
                <text x={cx + 6} y={cy + 3} fill={pt.is_query ? "#fbcfe8" : "#cbd5e1"} fontSize={9.5}>
                  {pt.word}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Vector Analogy Calculator */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2 text-xs">
          <div className="font-semibold text-purple-300">Linear Vector Analogy (A - B + C)</div>
          <div className="grid grid-cols-3 gap-1.5">
            <select value={analogyA} onChange={(e) => setAnalogyA(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white">
              {CONCEPTS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={analogyB} onChange={(e) => setAnalogyB(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white">
              {CONCEPTS.map((c) => <option key={c} value={c}>- {c}</option>)}
            </select>
            <select value={analogyC} onChange={(e) => setAnalogyC(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white">
              {CONCEPTS.map((c) => <option key={c} value={c}>+ {c}</option>)}
            </select>
          </div>
          {embRes && (
            <div className="text-slate-300 pt-1">
              Closest hit: <strong className="text-emerald-300">{embRes.analogy.result_word}</strong>{" "}
              <span className="font-mono text-cyan-300">(cos {embRes.analogy.result_similarity})</span>
            </div>
          )}
        </div>

        {embRes && (
          <div className="space-y-1 text-xs">
            <div className="text-[11px] text-slate-400">Nearest neighbors to "{embRes.query_word}":</div>
            <div className="flex flex-wrap gap-1.5">
              {embRes.points.slice(1, 5).map((p) => (
                <span key={p.word} className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1 font-mono text-[11px] text-slate-200">
                  {p.word}: {p.cosine_sim}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
