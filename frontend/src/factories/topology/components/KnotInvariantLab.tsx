import { useEffect, useMemo, useState } from "react";
import { Infinity as InfinityIcon } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import type { TopologyCurriculum, TopologyKnotResult } from "../../../core/types";
import { evaluateKnotInvariants, type TopologyKnotKind } from "../topologyMath";

export function KnotInvariantLab({
  presets,
  initialPreset,
}: {
  presets: TopologyCurriculum["knot_presets"];
  initialPreset?: string;
}) {
  const matched = presets.find((p) => p.id === initialPreset) || presets[0];
  const [presetId, setPresetId] = useState(matched?.id || "trefoil_chiral");
  const [knotId, setKnotId] = useState<TopologyKnotKind>(matched?.knot_id || "trefoil_right");
  const [r1Twists, setR1Twists] = useState(matched?.r1_twists ?? 0);
  const [mirrored, setMirrored] = useState(matched?.mirrored ?? false);
  const [showColoring, setShowColoring] = useState(true);
  const [backendEval, setBackendEval] = useState<TopologyKnotResult | null>(null);

  useEffect(() => {
    const p = presets.find((x) => x.id === initialPreset);
    if (!p) return;
    setPresetId(p.id);
    setKnotId(p.knot_id);
    setR1Twists(p.r1_twists);
    setMirrored(p.mirrored);
  }, [initialPreset, presets]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .evaluateTopologyKnots({ knot_id: knotId, r1_twists: r1Twists, mirrored })
      .then((res) => {
        if (!cancelled) setBackendEval(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [knotId, r1Twists, mirrored]);

  const localRes = useMemo(
    () => evaluateKnotInvariants({ knotId, r1Twists, mirrored }),
    [knotId, r1Twists, mirrored]
  );

  const name = backendEval?.name ?? localRes.name;
  const minCrossings = backendEval?.minimal_crossings ?? localRes.minimalCrossings;
  const diagCrossings = backendEval?.diagram_crossings ?? localRes.diagramCrossings;
  const diagWrithe = backendEval?.diagram_writhe ?? localRes.diagramWrithe;
  const jones = backendEval?.jones_polynomial ?? localRes.jonesPolynomial;
  const jonesMirror = backendEval?.jones_mirror_reference ?? localRes.jonesMirrorReference;
  const isChiral = backendEval?.is_chiral ?? localRes.isChiral;
  const isTricolorable = backendEval?.is_tricolorable ?? localRes.isTricolorable;
  const activePreset = presets.find((p) => p.id === presetId);

  const applyPreset = (id: string) => {
    const p = presets.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setKnotId(p.knot_id);
    setR1Twists(p.r1_twists);
    setMirrored(p.mirrored);
  };

  const c1 = showColoring && isTricolorable ? "#38bdf8" : "#f472b6";
  const c2 = showColoring && isTricolorable ? "#f43f5e" : "#f472b6";
  const c3 = showColoring && isTricolorable ? "#10b981" : "#f472b6";

  const extraLoopCount = Math.min(4, Math.abs(r1Twists));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-pink-400">
            Play Lab 3 · Knot Equivalence, Reidemeister Moves &amp; Jones Polynomial V_K(t)
          </div>
          <p className="text-xs text-slate-300 mt-0.5">
            Inject fake R1 curl twists or flip Mirror Reflection — true topological invariants reject spurious crossings.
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
                  ? "border-pink-400 bg-pink-500/20 text-pink-100"
                  : "border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500"
              }`}
            >
              {p.label.split(" (")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <InfinityIcon className="h-4 w-4 text-pink-400" />
              {name}
            </span>
            {mirrored && (
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10.5px] font-bold text-amber-200">
                Mirrored
              </span>
            )}
          </div>

          <svg viewBox="0 0 300 220" className="w-full rounded-xl border border-slate-800 bg-[#050811]">
            <g transform={mirrored ? "translate(300,0) scale(-1,1)" : undefined} fill="none" strokeWidth={5} strokeLinecap="round">
              {knotId === "unknot" && (
                <ellipse cx={150} cy={110} rx={68} ry={58} stroke="#94a3b8" />
              )}
              {(knotId === "trefoil_right" || knotId === "trefoil_left") && (
                <>
                  <path d="M 150 42 C 215 42, 220 120, 165 135" stroke={c1} />
                  <path d="M 165 135 C 125 148, 88 95, 118 60" stroke={c2} />
                  <path d="M 118 60 C 138 38, 178 158, 112 168" stroke={c3} />
                  <path d="M 112 168 C 72 170, 82 108, 150 42" stroke={c1} />
                </>
              )}
              {knotId === "figure_eight" && (
                <>
                  <path d="M 150 42 C 205 42, 198 110, 150 112 C 102 114, 95 178, 150 178 C 205 178, 198 114, 150 112 C 102 110, 95 42, 150 42" stroke="#38bdf8" />
                  <circle cx={150} cy={112} r={8} fill="#050811" stroke="none" />
                  <path d="M 124 94 L 176 130" stroke="#38bdf8" />
                </>
              )}
              {knotId === "cinquefoil" && (
                <path
                  d="M 150 38 C 225 48, 225 162, 150 178 C 75 162, 75 48, 150 38 M 95 85 C 150 58, 205 135, 150 175 C 95 135, 150 58, 205 85"
                  stroke="#c084fc"
                />
              )}
              {knotId === "hopf_link" && (
                <>
                  <circle cx={124} cy={110} r={48} stroke="#38bdf8" />
                  <circle cx={176} cy={110} r={48} stroke="#f472b6" />
                </>
              )}
              {/* Visual Reidemeister-I curls appended to perimeter */}
              {Array.from({ length: extraLoopCount }).map((_, idx) => (
                <circle
                  key={idx}
                  cx={46 + idx * 24}
                  cy={186}
                  r={10}
                  stroke={r1Twists >= 0 ? "#fbbf24" : "#34d399"}
                  strokeWidth={3}
                />
              ))}
            </g>
          </svg>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-slate-300">Knot / Link Specimen</span>
              <select
                value={knotId}
                onChange={(e) => setKnotId(e.target.value as TopologyKnotKind)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
              >
                <option value="unknot">Unknot (0₁)</option>
                <option value="trefoil_right">Right-Handed Trefoil (3₁)</option>
                <option value="trefoil_left">Left-Handed Trefoil (3₁*)</option>
                <option value="figure_eight">Figure-Eight Knot (4₁)</option>
                <option value="cinquefoil">Cinquefoil Torus Knot (5₁)</option>
                <option value="hopf_link">Hopf Link (2 Components)</option>
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-300">Reidemeister I Twists</span>
                <span className="text-amber-300 font-mono">{r1Twists >= 0 ? `+${r1Twists}` : r1Twists}</span>
              </div>
              <input
                type="range"
                min={-2}
                max={4}
                step={1}
                value={r1Twists}
                onChange={(e) => setR1Twists(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMirrored((m) => !m)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                mirrored
                  ? "border-amber-400 bg-amber-500/20 text-amber-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
              }`}
            >
              {mirrored ? "Mirror Reflection: ON (t ↔ t⁻¹)" : "Apply Mirror Reflection"}
            </button>
            <button
              type="button"
              onClick={() => setShowColoring((c) => !c)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                showColoring
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
              }`}
            >
              {showColoring ? "Fox 3-Coloring View: ON" : "Fox 3-Coloring View: OFF"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Jones V_K(t)</div>
              <div className="text-sm font-bold text-pink-300 font-mono break-all">{jones}</div>
              <div className="text-[10.5px] text-slate-400">Mirror: {jonesMirror}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Diagram Crossings</div>
              <div className="text-lg font-bold text-white font-mono">{diagCrossings}</div>
              <div className="text-[10.5px] text-slate-400">Min crossing number = {minCrossings}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Diagram Writhe</div>
              <div className="text-lg font-bold text-amber-300 font-mono">
                {diagWrithe >= 0 ? `+${diagWrithe}` : diagWrithe}
              </div>
              <div className="text-[10.5px] text-slate-400">Changes on R1 curl</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10.5px] uppercase text-slate-400">Chirality &amp; Color</div>
              <div className={`text-sm font-bold ${isChiral ? "text-pink-300" : "text-emerald-300"}`}>
                {isChiral ? "Chiral (L ≠ R)" : "Amphichiral (L ≅ R)"}
              </div>
              <div className="text-[10.5px] text-slate-400">
                Fox 3-Color: {isTricolorable ? "Valid ✓" : "Collapses ✗"}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-pink-500/25 bg-pink-500/10 p-3 text-xs text-pink-100">
            {backendEval?.summary ||
              `${name}: V(t) = ${jones} invariant across R1 twists (${r1Twists >= 0 ? `+${r1Twists}` : r1Twists}).`}
            {activePreset ? <div className="mt-1 text-[11px] text-slate-300">{activePreset.note}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
