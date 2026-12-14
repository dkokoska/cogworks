import { useEffect, useState } from "react";
import { GitBranch } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LingartSyntaxResult } from "../../../core/types";

const SENTENCES = [
  { id: "telescope", label: "Astronomer + Telescope" },
  { id: "old_men_women", label: "Old Men & Women Scope" },
  { id: "colorless_green", label: "Colorless Green Ideas" },
];

export function SyntaxTreeLab({
  initialSentenceId = "telescope",
  initialInterpretation = "A",
}: {
  initialSentenceId?: string;
  initialInterpretation?: "A" | "B";
}) {
  const [sentenceId, setSentenceId] = useState(initialSentenceId);
  const [interpretation, setInterpretation] = useState<"A" | "B">(initialInterpretation);
  const [res, setRes] = useState<LingartSyntaxResult | null>(null);

  useEffect(() => {
    setSentenceId(initialSentenceId);
  }, [initialSentenceId]);
  useEffect(() => {
    setInterpretation(initialInterpretation);
  }, [initialInterpretation]);

  useEffect(() => {
    let alive = true;
    cogworksApi
      .runLingartSyntaxLab({ sentence_id: sentenceId, interpretation })
      .then((d) => {
        if (alive) setRes(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sentenceId, interpretation]);

  const nodeMap = new Map((res?.nodes || []).map((n) => [n.id, n]));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <GitBranch className="h-4 w-4" />
              <span>Play Lab 2 · Constituency Syntax Parse Trees &amp; Structural Ambiguity</span>
            </div>
            <h2 className="text-lg font-bold text-white">Rewire Hierarchical Phrase Trees Without Changing a Single Word</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SENTENCES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSentenceId(s.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  sentenceId === s.id ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3 mb-3 text-xs">
          <div className="font-mono text-base font-bold text-white">"{res?.sentence || ""}"</div>
          <div className="flex gap-2">
            {(["A", "B"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setInterpretation(opt)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  interpretation === opt ? "bg-teal-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                Tree Structure {opt}
              </button>
            ))}
          </div>
        </div>

        {res && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="text-xs font-semibold text-teal-300 mb-2">{res.label}</div>
              <svg viewBox="0 0 530 230" className="w-full rounded-lg bg-[#080d17]">
                {res.edges.map((e, i) => {
                  const p = nodeMap.get(e.from);
                  const c = nodeMap.get(e.to);
                  if (!p || !c) return null;
                  return <line key={i} x1={p.x} y1={p.y + 12} x2={c.x} y2={c.y - 12} stroke="#475569" strokeWidth="1.8" />;
                })}
                {res.nodes.map((n) => (
                  <g key={n.id}>
                    <rect
                      x={n.x - Math.max(24, n.label.length * 3.6 + 8)}
                      y={n.y - 12}
                      width={Math.max(48, n.label.length * 7.2 + 16)}
                      height={24}
                      rx={6}
                      fill={n.highlight ? "#0f766e" : n.is_leaf ? "#1e293b" : "#0f172a"}
                      stroke={n.highlight ? "#2dd4bf" : "#334155"}
                      strokeWidth="1.5"
                    />
                    <text x={n.x} y={n.y + 4} textAnchor="middle" fill={n.highlight ? "#ccfbf1" : "#e2e8f0"} fontSize="11" fontWeight="600">
                      {n.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="lg:col-span-5 space-y-3 text-xs">
              <div className="rounded-xl border border-teal-500/30 bg-teal-950/20 p-3.5 space-y-1">
                <div className="text-[11px] uppercase font-semibold text-teal-300">Active Reading</div>
                <div className="text-sm font-semibold text-white">{res.meaning}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-1">
                <div className="text-[11px] uppercase font-semibold text-slate-400">Contrastive Tree Reading</div>
                <div className="text-slate-300">{res.contrast_meaning}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-amber-300 break-words">
                {res.brackets}
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-slate-300">{res.insight}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
