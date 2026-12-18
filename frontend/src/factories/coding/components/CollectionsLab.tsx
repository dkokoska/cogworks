import { useEffect, useMemo, useState } from "react";
import { Database } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { CodingCollectionResult, CodingCurriculum } from "../../../core/types";
import { evaluateCollectionOps } from "../codingMath";

export function CollectionsLab({
  presets,
  initialPreset,
}: {
  presets: CodingCurriculum["collections_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "hash_o1_key");
  const [structure, setStructure] = useState<CodingCollectionResult["structure"]>(
    matched?.structure ?? "hashmap"
  );
  const [sizeN, setSizeN] = useState(matched?.size_n ?? 32);
  const [lookupMode, setLookupMode] = useState<CodingCollectionResult["lookup_mode"]>(
    matched?.lookup_mode ?? "key_lookup"
  );
  const [backendEval, setBackendEval] = useState<CodingCollectionResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setStructure(p.structure);
    setSizeN(p.size_n);
    setLookupMode(p.lookup_mode);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateCodingCollections({ structure, size_n: sizeN, lookup_mode: lookupMode })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [structure, sizeN, lookupMode]);

  const localRes = useMemo(
    () => evaluateCollectionOps({ structure, sizeN, lookupMode }),
    [structure, sizeN, lookupMode]
  );

  const res = backendEval ?? localRes;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setStructure(p.structure);
    setSizeN(p.size_n);
    setLookupMode(p.lookup_mode);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
            Play Lab 4 · Arrays vs. Linked Lists vs. Hash Maps Under the Hood
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Inspect contiguous stride indexing vs O(n) slot shifting vs O(1) hash bucket direct access across growing data sizes!
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                presetId === p.id
                  ? "border-pink-500/60 bg-pink-500/15 text-pink-200"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <Database className="h-4 w-4 text-pink-400" />
            Container Structure, Operation &amp; Size
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex gap-1.5 flex-wrap">
              {(["array", "linked_list", "hashmap"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStructure(st)}
                  className={`rounded-lg border px-2.5 py-1 font-semibold capitalize ${
                    structure === st
                      ? "border-pink-500/60 bg-pink-500/15 text-pink-200"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 flex-wrap">
              {(["by_index", "key_lookup", "insert_front", "by_value_search"] as const).map((lm) => (
                <button
                  key={lm}
                  type="button"
                  onClick={() => setLookupMode(lm)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                    lookupMode === lm
                      ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  {lm}
                </button>
              ))}
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Collection Size N</span>
                <span className="font-mono text-pink-300">{res.size_n} items</span>
              </div>
              <input
                type="range"
                min={4}
                max={64}
                step={4}
                value={sizeN}
                onChange={(e) => setSizeN(Number(e.target.value))}
                className="w-full accent-pink-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Ops Cost</div>
              <div className="font-mono text-base font-bold text-white">{res.ops_count}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Big-O</div>
              <div className="font-mono text-xs font-bold text-pink-300">{res.big_o_label}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">vs Scan</div>
              <div className="font-mono text-base font-bold text-emerald-300">{res.speedup_vs_scan}x</div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-pink-500/20 bg-pink-500/5 p-3 text-xs text-slate-300">
              {activePreset.note}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="font-bold text-white">Memory Slot Access Pattern (First {res.slots.length} Slots)</div>
            <div className="text-[11px] font-mono text-slate-400">
              {res.memory_contiguous ? "Contiguous RAM Stride" : "Buckets / Linked Pointers"}
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3">
            {res.slots.map((s) => (
              <div
                key={s.idx}
                className={`rounded-lg border p-2 text-center font-mono text-xs transition ${
                  s.hit
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-200 font-bold"
                    : s.touched
                    ? "border-amber-500/50 bg-amber-500/10 text-amber-200"
                    : "border-slate-800 bg-slate-900 text-slate-500"
                }`}
              >
                <div>{s.label}</div>
                <div className="text-[9.5px] mt-0.5">{s.hit ? "HIT" : s.touched ? "SCAN" : "idle"}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/90 px-3 py-2 text-xs text-slate-300">
            {res.summary}
          </div>
        </div>
      </div>
    </div>
  );
}
