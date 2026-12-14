import { useEffect, useState } from "react";
import { Binary } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { InfoEntropyResult } from "../../../core/types";

const PRESETS = [
  { label: "Biased Skew (AAAABBBCCD)", text: "AAAABBBCCD" },
  { label: "Max Entropy Uniform", text: "AAAABBBBCCCCDDDD" },
  { label: "DNA Exon Motif", text: "ATGCGATAGCTAGCTAGCTAAAACCCC" },
  { label: "English Phrase", text: "shannon entropy measures surprise bits" },
  { label: "Ultra-Redundant", text: "AAAAAAAAAAAAAAAAAAABC" },
];

export function ShannonHuffmanLab({ initialText = "AAAABBBCCD" }: { initialText?: string }) {
  const [text, setText] = useState(initialText);
  const [data, setData] = useState<InfoEntropyResult | null>(null);

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  useEffect(() => {
    let alive = true;
    cogworksApi.analyzeInfoEntropy({ text }).then((res) => {
      if (alive) setData(res);
    });
    return () => {
      alive = false;
    };
  }, [text]);

  const cb = data?.codebook || [];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Binary className="h-4 w-4" /> Shannon Entropy H(X) &amp; Optimal Prefix Huffman Tree
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-white">Self-Information −log₂(p) vs Actual Binary Codebook Lengths</h3>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setText(p.text)}
                className={`rounded-lg border px-2.5 py-1.5 font-semibold ${
                  text === p.text ? "border-emerald-400 bg-emerald-500/20 text-white" : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 lg:col-span-5 text-xs">
            <label className="block space-y-1.5">
              <span className="font-bold text-slate-200">Source Symbol Sequence (Edit Live)</span>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type symbols e.g. AAAABBBCCD"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white focus:border-emerald-400 focus:outline-none"
              />
            </label>

            {data && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">Shannon Bound H(X)</div>
                  <div className="font-mono text-lg font-extrabold text-emerald-300">{data.entropy_bits} bits</div>
                  <div className="text-[10px] text-slate-400">Max uniform: {data.max_entropy_bits} bits</div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <div className="text-[10px] uppercase text-slate-400">Huffman Avg Length</div>
                  <div className="font-mono text-lg font-extrabold text-cyan-300">{data.avg_code_len} bits</div>
                  <div className="text-[10px] text-slate-400">Saves {data.compression_saving_pct}% vs {data.fixed_len_bits}b fixed</div>
                </div>
              </div>
            )}

            {data && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 space-y-1.5">
                <div className="font-bold text-emerald-200">Encoded Bitstream Preview ({data.encoded_preview.length} bits)</div>
                <div className="break-all font-mono text-[11px] text-cyan-200">{data.encoded_preview}</div>
                <p className="text-slate-300 pt-1">{data.intuition}</p>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-800 bg-[#070b14] p-4 lg:col-span-7 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">Prefix-Free Huffman Codebook (Zero Prefix Overlap!)</span>
              <span className="text-slate-400">{cb.length} unique symbols · Redundancy {data?.redundancy_pct ?? 0}%</span>
            </div>
            <div className="max-h-[300px] overflow-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Sym</th>
                    <th className="px-3 py-2">Prob p</th>
                    <th className="px-3 py-2">Ideal −log₂p</th>
                    <th className="px-3 py-2">Huffman Codeword</th>
                    <th className="px-3 py-2">Len</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950/70">
                  {cb.slice(0, 14).map((row) => (
                    <tr key={row.symbol}>
                      <td className="px-3 py-1.5 font-mono font-bold text-white">{row.symbol}</td>
                      <td className="px-3 py-1.5 font-mono text-slate-300">{(row.prob * 100).toFixed(1)}%</td>
                      <td className="px-3 py-1.5 font-mono text-amber-300">{row.self_info_bits}b</td>
                      <td className="px-3 py-1.5 font-mono font-bold text-emerald-300">{row.codeword}</td>
                      <td className="px-3 py-1.5 font-mono text-cyan-300">{row.code_len}b</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
