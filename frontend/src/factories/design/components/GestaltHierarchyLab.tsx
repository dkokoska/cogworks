import { useEffect, useMemo, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { DesignCurriculum, DesignGestaltResult } from "../../../core/types";
import { evaluateGestaltHierarchy } from "../designMath";

export function GestaltHierarchyLab({
  presets,
  initialPreset,
}: {
  presets: DesignCurriculum["gestalt_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "crisp_proximity_clusters");
  const [innerGap, setInnerGap] = useState(matched?.inner_gap_px ?? 10);
  const [outerGap, setOuterGap] = useState(matched?.outer_gap_px ?? 42);
  const [contrast, setContrast] = useState(matched?.color_contrast ?? 0.85);
  const [commonRegion, setCommonRegion] = useState(matched?.common_region ?? true);
  const [accentRatio, setAccentRatio] = useState(matched?.accent_ratio ?? 0.16);
  const [backendEval, setBackendEval] = useState<DesignGestaltResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setInnerGap(p.inner_gap_px);
    setOuterGap(p.outer_gap_px);
    setContrast(p.color_contrast);
    setCommonRegion(p.common_region);
    setAccentRatio(p.accent_ratio);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateDesignGestalt({
        inner_gap_px: innerGap,
        outer_gap_px: outerGap,
        color_contrast: contrast,
        common_region: commonRegion,
        accent_ratio: accentRatio,
      })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [innerGap, outerGap, contrast, commonRegion, accentRatio]);

  const localRes = useMemo(
    () =>
      evaluateGestaltHierarchy({
        innerGapPx: innerGap,
        outerGapPx: outerGap,
        colorContrast: contrast,
        commonRegion,
        accentRatio,
      }),
    [innerGap, outerGap, contrast, commonRegion, accentRatio]
  );

  const tiles = backendEval?.tiles ?? localRes.tiles;
  const proxRatio = backendEval?.proximity_ratio ?? localRes.proximity_ratio;
  const domCue = backendEval?.dominant_cue ?? localRes.dominant_cue;
  const score = backendEval?.hierarchy_score ?? localRes.hierarchy_score;
  const popout = backendEval?.popout_score ?? localRes.popout_score;
  const scanMs = backendEval?.scan_time_ms ?? localRes.scan_time_ms;
  const verdict = backendEval?.verdict ?? localRes.verdict;
  const accentCount = backendEval?.accent_count ?? localRes.accent_count;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setInnerGap(p.inner_gap_px);
    setOuterGap(p.outer_gap_px);
    setContrast(p.color_contrast);
    setCommonRegion(p.common_region);
    setAccentRatio(p.accent_ratio);
  };

  const clusterBounds = [0, 1, 2].map((cid) => {
    const ct = tiles.filter((t) => t.cluster === cid);
    if (ct.length === 0) return null;
    const minX = Math.min(...ct.map((t) => t.x));
    const maxX = Math.max(...ct.map((t) => t.x + 18));
    const minY = Math.min(...ct.map(...[(t: { y: number }) => t.y]));
    const maxY = Math.max(...ct.map((t) => t.y + 18));
    return { cid, minX, width: maxX - minX, minY, height: maxY - minY };
  });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            Play Lab 3 · Gestalt Grouping Laws &amp; Pre-Attentive Visual Hierarchy
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Balance inner vs outer whitespace, Common Region enclosures &amp; sparse focal highlights for sub-250 ms eye scanning!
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
                  ? "border-purple-400 bg-purple-500/20 text-purple-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <LayoutGrid className="h-4 w-4 text-purple-400" />
              Live 12-Tile Gestalt Composition ({domCue.replace(/_/g, " ")})
            </span>
            <span className="text-[11px] text-slate-400">Outer / Inner = {proxRatio}x</span>
          </div>

          <svg viewBox="0 0 380 155" className="w-full rounded-xl border border-slate-800 bg-slate-950">
            {commonRegion &&
              clusterBounds.map(
                (b) =>
                  b && (
                    <rect
                      key={b.cid}
                      x={b.minX - 6}
                      y={b.minY - 6}
                      width={b.width + 12}
                      height={b.height + 12}
                      rx={8}
                      fill="#1e293b"
                      fillOpacity={0.55}
                      stroke="#475569"
                      strokeWidth={1.2}
                    />
                  )
              )}
            {tiles.map((t) => {
              const clusterTint =
                contrast > 0.4 ? ["#38bdf8", "#a855f7", "#34d399"][t.cluster % 3] : "#64748b";
              return (
                <rect
                  key={t.id}
                  x={t.x}
                  y={t.y}
                  width={18}
                  height={18}
                  rx={4}
                  fill={t.is_accent ? "#f472b6" : clusterTint}
                  fillOpacity={t.is_accent ? 0.95 : 0.35 + contrast * 0.45}
                  stroke={t.is_accent ? "#fdf2f8" : clusterTint}
                  strokeWidth={t.is_accent ? 1.5 : 0.9}
                />
              );
            })}
          </svg>

          <div className="flex flex-wrap gap-3 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-pink-400" /> Highlighted Targets ({accentCount}/12)</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-4 rounded border border-slate-500 bg-slate-800" /> Common Region Box</span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Hierarchy &amp; Verdict</div>
              <div
                className={`mt-1 text-base font-bold ${
                  verdict === "crisp_hierarchy" || verdict === "region_anchored"
                    ? "text-emerald-300"
                    : "text-rose-300"
                }`}
              >
                {score.toFixed(1)} / 100 · {verdict.replace(/_/g, " ")}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Pop-out Salience: {popout.toFixed(1)}/100
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
              <div className="text-[11px] uppercase text-slate-400">Est. Visual Scan Latency</div>
              <div className="mt-1 text-base font-bold text-purple-200">{scanMs} ms</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Pre-attentive target: &lt;250 ms
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-200">Common Region Containers</span>
              <button
                type="button"
                onClick={() => {
                  setPresetId("custom");
                  setCommonRegion((v) => !v);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  commonRegion
                    ? "border-purple-400 bg-purple-500/20 text-purple-200"
                    : "border-slate-700 bg-slate-950 text-slate-400"
                }`}
              >
                {commonRegion ? "Region ON" : "Region OFF"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Inner Tile Gap</span>
                  <span className="font-mono text-purple-300">{innerGap} px</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={36}
                  step={2}
                  value={innerGap}
                  onChange={(e) => {
                    setPresetId("custom");
                    setInnerGap(Number(e.target.value));
                  }}
                  className="w-full accent-purple-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Outer Cluster Gap</span>
                  <span className="font-mono text-sky-300">{outerGap} px</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={64}
                  step={2}
                  value={outerGap}
                  onChange={(e) => {
                    setPresetId("custom");
                    setOuterGap(Number(e.target.value));
                  }}
                  className="w-full accent-sky-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Group Color Similarity</span>
                  <span className="font-mono text-emerald-300">{contrast.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={contrast}
                  onChange={(e) => {
                    setPresetId("custom");
                    setContrast(Number(e.target.value));
                  }}
                  className="w-full accent-emerald-400"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-200 mb-1">
                  <span>Accent Share (&lt;20% best)</span>
                  <span className="font-mono text-pink-300">{Math.round(accentRatio * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.85}
                  step={0.02}
                  value={accentRatio}
                  onChange={(e) => {
                    setPresetId("custom");
                    setAccentRatio(Number(e.target.value));
                  }}
                  className="w-full accent-pink-400"
                />
              </div>
            </div>
          </div>

          {activePreset && (
            <div className="rounded-xl border border-purple-500/25 bg-purple-500/5 p-3 text-xs text-purple-100">
              <strong>Takeaway:</strong> {activePreset.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
