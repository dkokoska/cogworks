import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Brain, Plus, RefreshCw, Scale, Trash2 } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { useNavigation } from "../../../core/navigation";
import { handoffToDecisionForge, handoffToFeynman } from "../../../core/thinkingHandoffs";
import type { SysthinkArchetypeResult } from "../../../core/types";

const ARCHETYPES = [
  { id: "shifting_burden", label: "Shifting the Burden" },
  { id: "limits_growth", label: "Limits to Growth" },
  { id: "tragedy_commons", label: "Tragedy of the Commons" },
  { id: "cobra_effect", label: "Cobra Effect" },
] as const;

interface CustomNode {
  id: string;
  label: string;
}

interface CustomEdge {
  id: string;
  from: string;
  to: string;
  polarity: "+" | "-";
  delayed: boolean;
}

function detectCustomCycles(nodes: CustomNode[], edges: CustomEdge[]) {
  const nodeLabel = new Map(nodes.map((n) => [n.id, n.label]));
  const adj = new Map<string, CustomEdge[]>();
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    adj.get(e.from)!.push(e);
  }

  const found: { pathLabels: string[]; negCount: number; kind: "R" | "B"; hasDelay: boolean }[] = [];
  const seenSig = new Set<string>();

  const dfs = (start: string, curr: string, visited: string[], usedEdges: CustomEdge[]) => {
    for (const edge of adj.get(curr) || []) {
      if (edge.to === start && usedEdges.length >= 1) {
        const cycleEdges = [...usedEdges, edge];
        const negCount = cycleEdges.filter((x) => x.polarity === "-").length;
        const cycleNodes = [...visited, start];
        const minNode = [...visited].sort()[0];
        const rotIdx = visited.indexOf(minNode);
        const norm = [...visited.slice(rotIdx), ...visited.slice(0, rotIdx)].join("->");
        const sig = `${norm}:${negCount % 2}`;
        if (!seenSig.has(sig)) {
          seenSig.add(sig);
          found.push({
            pathLabels: cycleNodes.map((id) => nodeLabel.get(id) || id),
            negCount,
            kind: negCount % 2 === 0 ? "R" : "B",
            hasDelay: cycleEdges.some((x) => x.delayed),
          });
        }
      } else if (!visited.includes(edge.to) && visited.length < 6) {
        dfs(start, edge.to, [...visited, edge.to], [...usedEdges, edge]);
      }
    }
  };

  for (const n of nodes) {
    dfs(n.id, n.id, [n.id], []);
  }
  return found.slice(0, 6);
}

export function CausalArchetypeLab({
  initialArchetype = "shifting_burden",
  initialMode = "presets",
}: {
  initialArchetype?: "shifting_burden" | "limits_growth" | "tragedy_commons" | "cobra_effect";
  initialMode?: "presets" | "builder";
}) {
  const { launchFactory } = useNavigation();
  const [mode, setMode] = useState<"presets" | "builder">(initialMode);
  const [archetype, setArchetype] = useState(initialArchetype);
  const [shortFix, setShortFix] = useState(0.75);
  const [rootInvest, setRootInvest] = useState(0.25);
  const [extractors, setExtractors] = useState(6);
  const [result, setResult] = useState<SysthinkArchetypeResult | null>(null);

  // Custom loop builder state
  const [customNodes, setCustomNodes] = useState<CustomNode[]>([
    { id: "n1", label: "Work Backlog" },
    { id: "n2", label: "Overtime Hours" },
    { id: "n3", label: "Fatigue & Errors" },
  ]);
  const [customEdges, setCustomEdges] = useState<CustomEdge[]>([
    { id: "e1", from: "n1", to: "n2", polarity: "+", delayed: false },
    { id: "e2", from: "n2", to: "n1", polarity: "-", delayed: false },
    { id: "e3", from: "n2", to: "n3", polarity: "+", delayed: true },
    { id: "e4", from: "n3", to: "n1", polarity: "+", delayed: false },
  ]);
  const [newNodeLabel, setNewNodeLabel] = useState("");
  const [edgeFrom, setEdgeFrom] = useState("n1");
  const [edgeTo, setEdgeTo] = useState("n2");
  const [edgePol, setEdgePol] = useState<"+" | "-">("+");
  const [edgeDelayed, setEdgeDelayed] = useState(false);

  useEffect(() => {
    setArchetype(initialArchetype);
  }, [initialArchetype]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (mode !== "presets") return;
    let cancelled = false;
    cogworksApi
      .runSysthinkArchetypes({
        archetype,
        short_term_fix: shortFix,
        fundamental_invest: rootInvest,
        shared_extractors: extractors,
        carrying_capacity: 100,
        steps: 24,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode, archetype, shortFix, rootInvest, extractors]);

  const detectedCycles = useMemo(() => detectCustomCycles(customNodes, customEdges), [customNodes, customEdges]);

  const positionedCustomNodes = useMemo(() => {
    const cx = 220;
    const cy = 125;
    const r = 82;
    return customNodes.map((n, idx) => {
      const ang = (idx / Math.max(1, customNodes.length)) * Math.PI * 2 - Math.PI / 2;
      return {
        ...n,
        x: Math.round(cx + Math.cos(ang) * r),
        y: Math.round(cy + Math.sin(ang) * r),
      };
    });
  }, [customNodes]);

  const customNodePosMap = useMemo(
    () => new Map(positionedCustomNodes.map((n) => [n.id, n])),
    [positionedCustomNodes]
  );

  const renderSvgDiagram = (
    nodes: { id: string; label: string; x: number; y: number }[],
    edges: { from_id: string; to_id: string; polarity: "+" | "-"; delay?: boolean }[]
  ) => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    return (
      <svg viewBox="0 0 440 250" className="w-full h-56 rounded-xl border border-slate-800 bg-slate-950">
        <defs>
          <marker id="st-arrow-pos" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0,0 L0,6 L7,3 z" fill="#2dd4bf" />
          </marker>
          <marker id="st-arrow-neg" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
            <path d="M0,0 L0,6 L7,3 z" fill="#fb7185" />
          </marker>
        </defs>
        {edges.map((e, idx) => {
          const a = byId.get(e.from_id);
          const b = byId.get(e.to_id);
          if (!a || !b) return null;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const ux = dx / dist;
          const uy = dy / dist;
          const x1 = a.x + ux * 36;
          const y1 = a.y + uy * 20;
          const x2 = b.x - ux * 38;
          const y2 = b.y - uy * 22;
          const mx = (x1 + x2) / 2 - uy * 12;
          const my = (y1 + y2) / 2 + ux * 12;
          const color = e.polarity === "+" ? "#2dd4bf" : "#fb7185";
          return (
            <g key={`${e.from_id}-${e.to_id}-${idx}`}>
              <path
                d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                fill="none"
                stroke={color}
                strokeWidth={1.8}
                markerEnd={e.polarity === "+" ? "url(#st-arrow-pos)" : "url(#st-arrow-neg)"}
              />
              <circle cx={mx} cy={my} r={9} fill="#090d16" stroke={color} strokeWidth={1} />
              <text x={mx} y={my + 3.5} textAnchor="middle" fill={color} fontSize="11" fontWeight="bold">
                {e.polarity}{e.delay ? "∥" : ""}
              </text>
            </g>
          );
        })}
        {nodes.map((n) => (
          <g key={n.id}>
            <rect x={n.x - 54} y={n.y - 17} width={108} height={34} rx={10} fill="#111827" stroke="#334155" strokeWidth={1.2} />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="600">
              {n.label.slice(0, 18)}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5">
        <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("presets")}
            className={`rounded-lg px-3 py-1.5 font-bold transition ${
              mode === "presets" ? "bg-teal-500/25 text-teal-100" : "text-slate-400 hover:text-white"
            }`}
          >
            Canonical Archetypes (4)
          </button>
          <button
            type="button"
            onClick={() => setMode("builder")}
            className={`rounded-lg px-3 py-1.5 font-bold transition ${
              mode === "builder" ? "bg-amber-500/25 text-amber-100" : "text-slate-400 hover:text-white"
            }`}
          >
            Custom Causal Loop Builder
          </button>
        </div>

        {mode === "presets" && (
          <div className="flex flex-wrap gap-1.5">
            {ARCHETYPES.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setArchetype(a.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  archetype === a.id
                    ? "border-amber-400/60 bg-amber-500/20 text-amber-100"
                    : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "presets" && result && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs lg:col-span-4">
            <div className="font-bold text-white text-sm">{result.title}</div>
            <p className="text-slate-400">{result.subtitle}</p>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">
                  {archetype === "cobra_effect" ? "Bounty Intensity" : archetype === "tragedy_commons" ? "Per-Actor Harvest Rate" : "Short-Term Relief / Drive"}
                </span>
                <span className="font-mono font-bold text-amber-300">{Math.round(shortFix * 100)}%</span>
              </div>
              <input type="range" min={0} max={1} step={0.05} value={shortFix} onChange={(e) => setShortFix(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300">
                  {archetype === "limits_growth" ? "Constraint / Capacity Investment" : "Root / Governance Investment"}
                </span>
                <span className="font-mono font-bold text-emerald-300">{Math.round(rootInvest * 100)}%</span>
              </div>
              <input type="range" min={0} max={1} step={0.05} value={rootInvest} onChange={(e) => setRootInvest(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>

            {archetype === "tragedy_commons" && (
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-300">Shared Extractors</span>
                  <span className="font-mono font-bold text-cyan-300">{extractors} actors</span>
                </div>
                <input type="range" min={1} max={14} step={1} value={extractors} onChange={(e) => setExtractors(Number(e.target.value))} className="w-full accent-cyan-400" />
              </label>
            )}

            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="text-[10px] font-bold uppercase text-slate-400">Active Feedback Loops</div>
              {result.loops.map((lp) => (
                <div key={lp.code} className="rounded-lg border border-slate-800 bg-slate-950 p-2">
                  <span className={`font-bold ${lp.kind === "R" ? "text-amber-300" : "text-teal-300"}`}>
                    [{lp.code} · {lp.kind === "R" ? "Reinforcing" : "Balancing"}] {lp.name}:
                  </span>{" "}
                  <span className="text-slate-300">{lp.summary}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  handoffToDecisionForge(
                    {
                      title: `Break ${result.title}`,
                      case_type: "decision",
                      proposed_action: result.escape_lever,
                      context_text: `${result.title}: ${result.diagnosis}\nActive Loops: ${result.loops.map((l) => l.name).join("; ")}`,
                    },
                    launchFactory
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/45 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                <Scale className="h-3.5 w-3.5" />
                <span>Stress-Test in Decision Forge</span>
                <ArrowRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => handoffToFeynman(`${result.title} (${result.loops.map((l) => l.code).join(", ")})`, "systhink", launchFactory)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Brain className="h-3.5 w-3.5" />
                <span>Teach Back in Feynman</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:col-span-8">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-300">Causal Loop Topology &amp; 24-Step Dynamics</span>
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${result.trap_triggered ? "border-rose-500/40 bg-rose-500/15 text-rose-200" : "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"}`}>
                {result.trap_triggered ? "Trap Active" : "Stabilized"}
              </span>
            </div>
            {renderSvgDiagram(result.nodes, result.edges)}

            {result.series.length > 1 && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <svg viewBox="0 0 600 130" className="w-full h-32">
                  {(["primary", "capacity", "side_effect"] as const).map((key) => {
                    const col = key === "primary" ? "#f43f5e" : key === "capacity" ? "#2dd4bf" : "#f59e0b";
                    const maxV = Math.max(105, ...result.series.map((s) => Math.max(s.primary, s.capacity, s.side_effect)));
                    const pts = result.series
                      .map((pt, i) => {
                        const x = 18 + (i / (result.series.length - 1)) * 564;
                        const y = 114 - (pt[key] / maxV) * 96;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(" ");
                    return <polyline key={key} fill="none" stroke={col} strokeWidth={2.2} points={pts} />;
                  })}
                </svg>
                <div className="flex flex-wrap gap-4 text-[11px] text-slate-300 px-1">
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-3 rounded bg-rose-400" /> {result.series_labels.primary}</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-3 rounded bg-teal-400" /> {result.series_labels.capacity}</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-3 rounded bg-amber-400" /> {result.series_labels.side_effect}</span>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-1">
              <div className="font-semibold text-amber-100">{result.diagnosis}</div>
              <div className="text-slate-200"><strong className="text-teal-300">Escape Lever:</strong> {result.escape_lever}</div>
            </div>
          </div>
        </div>
      )}

      {mode === "builder" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs lg:col-span-5">
            <div className="font-bold text-white text-sm">Interactive Custom Causal Loop Builder</div>
            <p className="text-slate-400">Add variables and directional causal links (+ same direction, − opposite direction). Cycles auto-classify as Reinforcing (R) or Balancing (B).</p>

            <div className="flex gap-2">
              <input
                type="text"
                value={newNodeLabel}
                onChange={(e) => setNewNodeLabel(e.target.value)}
                placeholder="New variable (e.g. Customer Trust)"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newNodeLabel.trim() || customNodes.length >= 8) return;
                  const id = `n${Date.now()}`;
                  setCustomNodes((prev) => [...prev, { id, label: newNodeLabel.trim().slice(0, 28) }]);
                  setNewNodeLabel("");
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-teal-400"
              >
                <Plus className="h-3.5 w-3.5" /> Node
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {customNodes.map((n) => (
                <span key={n.id} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200">
                  {n.label}
                  {customNodes.length > 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomNodes((prev) => prev.filter((x) => x.id !== n.id));
                        setCustomEdges((prev) => prev.filter((e) => e.from !== n.id && e.to !== n.id));
                      }}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              <select value={edgeFrom} onChange={(e) => setEdgeFrom(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1.5 text-white">
                {customNodes.map((n) => <option key={n.id} value={n.id}>From: {n.label}</option>)}
              </select>
              <select value={edgeTo} onChange={(e) => setEdgeTo(e.target.value)} className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1.5 text-white">
                {customNodes.map((n) => <option key={n.id} value={n.id}>To: {n.label}</option>)}
              </select>
              <select value={edgePol} onChange={(e) => setEdgePol(e.target.value as "+" | "-")} className="rounded-xl border border-slate-700 bg-slate-950 px-2 py-1.5 text-white">
                <option value="+">+ Same Direction (+)</option>
                <option value="-">− Opposite Direction (−)</option>
              </select>
              <label className="inline-flex items-center gap-2 text-slate-300 px-2">
                <input type="checkbox" checked={edgeDelayed} onChange={(e) => setEdgeDelayed(e.target.checked)} />
                <span>Delay Mark (∥)</span>
              </label>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!edgeFrom || !edgeTo || edgeFrom === edgeTo) return;
                setCustomEdges((prev) => [...prev, { id: `e${Date.now()}`, from: edgeFrom, to: edgeTo, polarity: edgePol, delayed: edgeDelayed }]);
              }}
              className="w-full rounded-xl border border-amber-500/50 bg-amber-500/15 py-1.5 font-bold text-amber-200 hover:bg-amber-500/25"
            >
              Add Causal Link
            </button>

            <div className="space-y-1 max-h-36 overflow-y-auto">
              {customEdges.map((e) => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px]">
                  <span>
                    {customNodePosMap.get(e.from)?.label} →{" "}
                    <strong className={e.polarity === "+" ? "text-teal-300" : "text-rose-300"}>({e.polarity}{e.delayed ? "∥" : ""})</strong>{" "}
                    {customNodePosMap.get(e.to)?.label}
                  </span>
                  <button type="button" onClick={() => setCustomEdges((prev) => prev.filter((x) => x.id !== e.id))} className="text-slate-500 hover:text-rose-400">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-slate-300">Live Custom Loop Graph &amp; Polarity Detector</span>
              <span className="inline-flex items-center gap-1 text-[11px] text-teal-300">
                <RefreshCw className="h-3 w-3" /> {detectedCycles.length} closed cycle{detectedCycles.length === 1 ? "" : "s"}
              </span>
            </div>

            {renderSvgDiagram(
              positionedCustomNodes,
              customEdges.map((e) => ({ from_id: e.from, to_id: e.to, polarity: e.polarity, delay: e.delayed }))
            )}

            <div className="space-y-2">
              {detectedCycles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700 p-3 text-slate-400">
                  Add a closing link back to an earlier variable to detect Reinforcing (R) or Balancing (B) feedback.
                </div>
              ) : (
                detectedCycles.map((c, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                    <span className={`font-bold ${c.kind === "R" ? "text-amber-300" : "text-teal-300"}`}>
                      [{c.kind === "R" ? "Reinforcing R" : "Balancing B"}]
                    </span>{" "}
                    <span className="text-white">{c.pathLabels.join(" → ")}</span>
                    <span className="ml-2 text-slate-400">
                      ({c.negCount} negative link{c.negCount === 1 ? "" : "s"} · {c.hasDelay ? "contains delay ∥" : "no delay"})
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handoffToDecisionForge(
                    {
                      title: `Custom Loop Audit (${customNodes.map((n) => n.label).slice(0, 3).join(", ")})`,
                      case_type: "decision",
                      proposed_action: `Intervene in ${detectedCycles[0]?.kind === "R" ? "Reinforcing" : "Balancing"} cycle`,
                      context_text: `Detected loops: ${detectedCycles.map((c) => `${c.kind}: ${c.pathLabels.join(" -> ")}`).join("; ") || "Linear chain"}`,
                    },
                    launchFactory
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
              >
                <Scale className="h-3.5 w-3.5" />
                <span>Send Loop to Decision Forge</span>
              </button>
              <button
                type="button"
                onClick={() => handoffToFeynman(`Custom Systems Loop: ${customNodes.map((n) => n.label).join(" -> ")}`, "systhink", launchFactory)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Brain className="h-3.5 w-3.5" />
                <span>Explain Loop in Feynman</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
