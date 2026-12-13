import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Search } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { AgentsRagResult } from "../../../core/types";

const QUERY_PRESETS = [
  "ERR_4092_KV_SYNC rollback",
  "how does speculative decoding avoid drift",
  "how to defeat indirect email injection",
  "why calibrated binary checklist beats holistic eval bias",
];

export function RagSandboxLab({
  ragPreset,
}: {
  ragPreset?: { query: string; mode: string; chunk_size: number; top_k: number };
}) {
  const [query, setQuery] = useState(ragPreset?.query || QUERY_PRESETS[0]);
  const [mode, setMode] = useState(ragPreset?.mode || "hybrid_rrf");
  const [chunkSize, setChunkSize] = useState(ragPreset?.chunk_size ?? 220);
  const [topK, setTopK] = useState(ragPreset?.top_k ?? 3);
  const [res, setRes] = useState<AgentsRagResult | null>(null);

  useEffect(() => {
    if (ragPreset) {
      setQuery(ragPreset.query);
      setMode(ragPreset.mode);
      setChunkSize(ragPreset.chunk_size);
      setTopK(ragPreset.top_k);
    }
  }, [ragPreset]);

  useEffect(() => {
    cogworksApi
      .simulateAgentsRag({ query, chunk_size: chunkSize, overlap: 40, mode, top_k: topK })
      .then(setRes)
      .catch(() => {});
  }, [query, mode, chunkSize, topK]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
          <Search className="h-4 w-4" />
          <span>Chunking &amp; Hybrid RRF Retrieval Sandbox</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUERY_PRESETS.map((qp, i) => (
            <button
              key={i}
              onClick={() => setQuery(qp)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 hover:border-teal-500/50"
            >
              Query {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 text-xs">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search query..."
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white lg:col-span-5"
        />
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white lg:col-span-3"
        >
          <option value="hybrid_rrf">Hybrid (BM25 + Dense RRF)</option>
          <option value="bm25">BM25 Lexical Only</option>
          <option value="dense">Dense Semantic Only</option>
        </select>
        <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 lg:col-span-2">
          <span className="text-slate-400 whitespace-nowrap">Chunk {chunkSize}</span>
          <input type="range" min="90" max="340" step="20" value={chunkSize} onChange={(e) => setChunkSize(Number(e.target.value))} className="w-full accent-teal-500" />
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 lg:col-span-2">
          <span className="text-slate-400 whitespace-nowrap">Top-K: {topK}</span>
          <input type="range" min="1" max="7" step="1" value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="w-full accent-cyan-500" />
        </label>
      </div>

      {res && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
              <div className="text-[10px] uppercase text-slate-500">Recall@{res.top_k}</div>
              <div className={`text-xl font-bold font-mono ${res.recall_at_k > 0 ? "text-emerald-300" : "text-rose-400"}`}>
                {(res.recall_at_k * 100).toFixed(0)}%
              </div>
            </div>
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
              <div className="text-[10px] uppercase text-slate-500">MRR Score</div>
              <div className="text-xl font-bold font-mono text-cyan-300">{res.mrr}</div>
            </div>
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
              <div className="text-[10px] uppercase text-slate-500">Hits / Relevant Pool</div>
              <div className="text-xl font-bold font-mono text-white">
                {res.hits_in_k} / {res.relevant_total}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
              <div className="text-[10px] uppercase text-slate-500">Corpus Chunks</div>
              <div className="text-xl font-bold font-mono text-purple-300">{res.total_chunks}</div>
            </div>
          </div>

          {res.lost_in_middle_warning && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>Lost-in-the-Middle risk: gold evidence slipped past Rank #1 while padding {res.top_k} chunks.</span>
            </div>
          )}

          <div className="space-y-2.5">
            {res.results.map((r) => (
              <div
                key={r.chunk_id}
                className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                  r.relevant ? "border-emerald-500/40 bg-emerald-950/15" : "border-slate-800 bg-slate-950"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono font-bold text-white">#{r.rank}</span>
                    <span className="font-bold text-white">{r.doc_title}</span>
                    <span className="text-[11px] font-mono text-slate-500">{r.chunk_id}</span>
                    {r.relevant && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />Gold Evidence
                      </span>
                    )}
                  </div>
                  <div className="flex gap-3 font-mono text-[11px]">
                    <span className="text-teal-300">BM25: {r.bm25_score}</span>
                    <span className="text-cyan-300">Dense: {r.dense_score}</span>
                    <span className="text-purple-300">RRF: {r.rrf_score}</span>
                  </div>
                </div>
                <p className="text-slate-300 leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
            <span className="font-semibold text-teal-300">Retrieval Verdict: </span>
            {res.takeaway}
          </div>
        </>
      )}
    </div>
  );
}
