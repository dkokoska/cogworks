import { useEffect, useState } from "react";
import { Cpu, Sliders } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { LlmSamplingResult, LlmVramResult } from "../../../core/types";

export function SamplingAndVramLab({
  samplingPreset,
  vramPreset,
}: {
  samplingPreset?: { preset: string; temperature: number; top_k: number; top_p: number; repeat_penalty?: number };
  vramPreset?: { params_b: number; context_len: number; weight_quant: string; kv_quant: string; lora_rank?: number };
}) {
  const [preset, setPreset] = useState(samplingPreset?.preset || "code_completion");
  const [temperature, setTemperature] = useState(samplingPreset?.temperature ?? 0.8);
  const [topK, setTopK] = useState(samplingPreset?.top_k ?? 5);
  const [topP, setTopP] = useState(samplingPreset?.top_p ?? 0.95);
  const [repeatPenalty, setRepeatPenalty] = useState(samplingPreset?.repeat_penalty ?? 1.1);
  const [sampRes, setSampRes] = useState<LlmSamplingResult | null>(null);

  const [paramsB, setParamsB] = useState(vramPreset?.params_b ?? 8);
  const [contextLen, setContextLen] = useState(vramPreset?.context_len ?? 8192);
  const [weightQuant, setWeightQuant] = useState(vramPreset?.weight_quant || "q4_k_m");
  const [kvQuant, setKvQuant] = useState(vramPreset?.kv_quant || "q8_0");
  const [loraRank, setLoraRank] = useState(vramPreset?.lora_rank ?? 0);
  const [vramRes, setVramRes] = useState<LlmVramResult | null>(null);

  useEffect(() => {
    if (samplingPreset) {
      setPreset(samplingPreset.preset);
      setTemperature(samplingPreset.temperature);
      setTopK(samplingPreset.top_k);
      setTopP(samplingPreset.top_p);
      if (samplingPreset.repeat_penalty !== undefined) setRepeatPenalty(samplingPreset.repeat_penalty);
    }
  }, [samplingPreset]);

  useEffect(() => {
    if (vramPreset) {
      setParamsB(vramPreset.params_b);
      setContextLen(vramPreset.context_len);
      setWeightQuant(vramPreset.weight_quant);
      setKvQuant(vramPreset.kv_quant);
      if (vramPreset.lora_rank !== undefined) setLoraRank(vramPreset.lora_rank);
    }
  }, [vramPreset]);

  useEffect(() => {
    cogworksApi
      .simulateLlmSampling({ preset, temperature, top_k: topK, top_p: topP, repeat_penalty: repeatPenalty })
      .then(setSampRes)
      .catch(() => {});
  }, [preset, temperature, topK, topP, repeatPenalty]);

  useEffect(() => {
    cogworksApi
      .estimateLlmVram({ params_b: paramsB, context_len: contextLen, weight_quant: weightQuant, kv_quant: kvQuant, lora_rank: loraRank })
      .then(setVramRes)
      .catch(() => {});
  }, [paramsB, contextLen, weightQuant, kvQuant, loraRank]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Left: Decoding & Sampling Studio */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <Sliders className="h-4 w-4" />
            <span>Logits &amp; Token Sampling Reshaper</span>
          </div>
          {sampRes && (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
              Active: {sampRes.active_count} · Entropy: {sampRes.entropy_bits} bits
            </span>
          )}
        </div>

        <select value={preset} onChange={(e) => setPreset(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white">
          <option value="code_completion">Code Completion (Peak Logits)</option>
          <option value="creative_story">Creative Prose (Flat Logits)</option>
          <option value="factual_qa">Factual Capital Q&amp;A</option>
        </select>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Temperature</span><span className="font-mono text-amber-300">{temperature.toFixed(2)}</span></div>
            <input type="range" min="0.1" max="2.0" step="0.05" value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Top-K Cap</span><span className="font-mono text-white">{topK}</span></div>
            <input type="range" min="1" max="8" step="1" value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="w-full accent-indigo-500" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Nucleus Top-P</span><span className="font-mono text-cyan-300">{topP.toFixed(2)}</span></div>
            <input type="range" min="0.2" max="1.0" step="0.05" value={topP} onChange={(e) => setTopP(Number(e.target.value))} className="w-full accent-cyan-500" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-slate-400"><span>Repeat Penalty</span><span className="font-mono text-rose-300">{repeatPenalty.toFixed(2)}</span></div>
            <input type="range" min="1.0" max="1.8" step="0.05" value={repeatPenalty} onChange={(e) => setRepeatPenalty(Number(e.target.value))} className="w-full accent-rose-500" />
          </label>
        </div>

        <div className="space-y-2 text-xs">
          {(sampRes?.candidates || []).map((c) => (
            <div key={c.token} className={`rounded-xl border p-2.5 ${c.kept ? "border-slate-800 bg-slate-950" : "border-slate-800/40 bg-slate-950/40 opacity-50"}`}>
              <div className="flex justify-between font-mono text-[11px] mb-1">
                <span className="text-white font-semibold">
                  "{c.token}" {c.is_repeat && <span className="text-rose-400">(repeat)</span>} {!c.kept && <span className="text-slate-500">[filtered]</span>}
                </span>
                <span className="text-cyan-300">
                  logit {c.raw_logit} → {(c.final_prob * 100).toFixed(1)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: `${Math.max(2, c.final_prob * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>

        {sampRes && (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">{sampRes.takeaway}</div>
        )}
      </div>

      {/* Right: VRAM, KV-Cache & LoRA Estimator */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
            <Cpu className="h-4 w-4" />
            <span>VRAM, GQA KV-Cache &amp; QLoRA Estimator</span>
          </div>
          {vramRes && (
            <span className="rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3 py-0.5 font-mono text-xs font-bold text-indigo-200">
              Total: {vramRes.total_gb} GB
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <label className="space-y-1">
            <span className="text-slate-400">Model Params</span>
            <select value={paramsB} onChange={(e) => setParamsB(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
              <option value={4}>4B Dense (Gemma E4B)</option>
              <option value={8}>8B Dense (Llama 3)</option>
              <option value={14}>14B Dense</option>
              <option value={32}>32B Dense</option>
              <option value={70}>70B Dense</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Context Window (-c)</span>
            <select value={contextLen} onChange={(e) => setContextLen(Number(e.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
              <option value={4096}>4,096 tokens</option>
              <option value={8192}>8,192 tokens</option>
              <option value={16384}>16,384 tokens</option>
              <option value={32768}>32,768 tokens</option>
              <option value={65536}>65,536 tokens</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Weight Quantization</span>
            <select value={weightQuant} onChange={(e) => setWeightQuant(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
              <option value="q4_k_m">Q4_K_M (~4.6 bit)</option>
              <option value="q6_k">Q6_K (~6.5 bit)</option>
              <option value="q8_0">Q8_0 (8 bit)</option>
              <option value="fp16">FP16 / BF16 (16 bit)</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">KV-Cache Quant (-ctk/-ctv)</span>
            <select value={kvQuant} onChange={(e) => setKvQuant(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white">
              <option value="q4_0">Q4_0 (Ultra Compact)</option>
              <option value="q8_0">Q8_0 (Sweet Spot)</option>
              <option value="fp16">FP16 (Uncompressed)</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between text-slate-400"><span>QLoRA Adapter Rank (0 = inference only)</span><span className="font-mono text-purple-300">r = {loraRank}</span></div>
          <input type="range" min="0" max="64" step="16" value={loraRank} onChange={(e) => setLoraRank(Number(e.target.value))} className="w-full accent-purple-500" />
        </label>

        {vramRes && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-center font-mono">
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5"><div className="text-[10px] text-slate-500">WEIGHTS</div><div className="text-sm font-bold text-indigo-300">{vramRes.weights_gb} GB</div></div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5"><div className="text-[10px] text-slate-500">KV CACHE</div><div className="text-sm font-bold text-cyan-300">{vramRes.kv_cache_gb} GB</div></div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5"><div className="text-[10px] text-slate-500">ACTIVATION</div><div className="text-sm font-bold text-slate-200">{vramRes.activations_gb} GB</div></div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5"><div className="text-[10px] text-slate-500">LORA / 1K KV</div><div className="text-sm font-bold text-purple-300">{loraRank > 0 ? `${vramRes.lora_gb} GB` : `${vramRes.kv_per_1k_gb} GB/1k`}</div></div>
            </div>

            <div className="flex flex-wrap gap-2">
              {([
                ["8GB GPU", vramRes.fits_tiers["8gb_gpu"]],
                ["16GB GPU", vramRes.fits_tiers["16gb_gpu"]],
                ["24GB GPU", vramRes.fits_tiers["24gb_gpu"]],
                ["48GB GPU", vramRes.fits_tiers["48gb_gpu"]],
              ] as [string, boolean][]).map(([label, fits]) => (
                <span key={label} className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${fits ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300" : "border-slate-800 bg-slate-950 text-slate-500 line-through"}`}>
                  {label}
                </span>
              ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-300">{vramRes.takeaway}</div>
          </div>
        )}
      </div>
    </div>
  );
}
