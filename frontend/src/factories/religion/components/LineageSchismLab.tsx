import { useEffect, useMemo, useRef, useState } from "react";
import { GitBranch, History, MessageSquareQuote, Sparkles } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { getCanvasPointerPos, prepareHiDpiCanvas } from "../../../core/canvasUtils";
import type { ReligionLineageResult } from "../../../core/types";

const TRUNKS = ["all", "Abrahamic", "Dharmic", "East Asian", "Synthesis & Secular"] as const;
const CANVAS_W = 820;
const CANVAS_H = 350;

export function LineageSchismLab({
  initialEraYear = 2026,
  initialTrunk = "all",
  onAskTutor,
}: {
  initialEraYear?: number;
  initialTrunk?: string;
  onAskTutor?: (topic: string, prompt: string) => void;
}) {
  const [eraYear, setEraYear] = useState(initialEraYear);
  const [focusTrunk, setFocusTrunk] = useState(initialTrunk);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("lds-restoration");
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [data, setData] = useState<ReligionLineageResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitTargetsRef = useRef<{ id: string; x: number; y: number }[]>([]);

  useEffect(() => {
    setEraYear(initialEraYear);
  }, [initialEraYear]);

  useEffect(() => {
    setFocusTrunk(initialTrunk);
  }, [initialTrunk]);

  useEffect(() => {
    let cancelled = false;
    cogworksApi
      .analyzeReligionLineage({
        era_year: eraYear,
        focus_trunk: focusTrunk,
        selected_event_id: selectedEventId,
      })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [eraYear, focusTrunk, selectedEventId]);

  const yearLabel = useMemo(
    () => (eraYear < 0 ? `${Math.abs(eraYear)} BCE` : `${eraYear} CE`),
    [eraYear]
  );

  const selectedNode = useMemo(() => {
    if (!data?.visible_nodes.length) return null;
    return (
      data.visible_nodes.find((n) => n.id === selectedNodeId) ||
      data.visible_nodes[data.visible_nodes.length - 1]
    );
  }, [data, selectedNodeId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const W = CANVAS_W;
    const H = CANVAS_H;
    const ctx = prepareHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, W, H);

    const minY = -2300;
    const maxY = 2080;
    const xOf = (yr: number) => 46 + ((yr - minY) / (maxY - minY)) * (W - 96);
    const yOf = (yp: number) => 22 + (yp / 100) * (H - 54);

    // Era grid lines
    const ticks = [-2000, -1000, -500, 1, 600, 1500, 2000];
    ctx.font = "10px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    for (const t of ticks) {
      const x = xOf(t);
      ctx.strokeStyle = "rgba(148,163,184,0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x, H - 22);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.fillText(t < 0 ? `${Math.abs(t)} BCE` : `${t} CE`, x, H - 7);
    }

    // Current scrubber horizon
    const curX = xOf(data.era_year);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(curX, 12);
    ctx.lineTo(curX, H - 22);
    ctx.stroke();
    ctx.setLineDash([]);

    const nodeById = new Map(data.visible_nodes.map((n) => [n.id, n]));

    // Parent lineage edges
    for (const edge of data.edges) {
      const src = nodeById.get(edge.from);
      const dst = nodeById.get(edge.to);
      if (!src || !dst) continue;
      const x1 = xOf(src.year);
      const y1 = yOf(src.y);
      const x2 = xOf(dst.year);
      const y2 = yOf(dst.y);
      const mx = (x1 + x2) / 2;
      ctx.strokeStyle = edge.accent;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Cross-pollination / syncretism dashed bridges
    for (const syn of data.syncretism_edges || []) {
      const src = nodeById.get(syn.from);
      const dst = nodeById.get(syn.to);
      if (!src || !dst) continue;
      const x1 = xOf(src.year);
      const y1 = yOf(src.y);
      const x2 = xOf(dst.year);
      const y2 = yOf(dst.y);
      ctx.save();
      ctx.strokeStyle = syn.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2 + 24, (y1 + y2) / 2, x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    const targets: { id: string; x: number; y: number }[] = [];
    for (const n of data.visible_nodes) {
      const x = xOf(n.year);
      const y = yOf(n.y);
      targets.push({ id: n.id, x, y });
      const isSelected = selectedNode?.id === n.id;
      const isHovered = hoveredNodeId === n.id;

      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected ? "#fbbf24" : "#e2e8f0";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#0b1120";
      ctx.strokeStyle = n.accent;
      ctx.lineWidth = isSelected ? 2.8 : 2.2;
      ctx.beginPath();
      ctx.arc(x, y, isSelected ? 6.5 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.accent;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    hitTargetsRef.current = targets;

    // Collision-free staggered label placement across all 20 nodes
    ctx.font = "600 9.5px Inter, system-ui, sans-serif";
    const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const overlaps = (b: { x1: number; y1: number; x2: number; y2: number }) =>
      placedBoxes.some((p) => !(b.x2 < p.x1 || b.x1 > p.x2 || b.y2 < p.y1 || b.y1 > p.y2));

    const sorted = [...data.visible_nodes].sort((a, b) => a.year - b.year || a.y - b.y);
    sorted.forEach((n) => {
      const x = xOf(n.year);
      const y = yOf(n.y);
      const isSelected = selectedNode?.id === n.id;
      const shortLbl = n.label.split("(")[0].trim();
      const tw = ctx.measureText(shortLbl).width;

      const preferLeft = x > W - 210 || n.id === "axial-china" || n.id === "sramana-buddhism" || n.id === "confucian-ruism";
      const xCandidates = preferLeft
        ? [Math.max(8, x - tw - 10), Math.min(W - tw - 10, x + 9)]
        : [Math.min(W - tw - 10, x + 9), Math.max(8, x - tw - 10)];
      const yOffsets = [-10, 12, -22, 23, -34, 34];

      let bestLx = xCandidates[0];
      let bestLy = Math.max(12, Math.min(H - 26, y - 10));
      let found = false;
      for (const lxTry of xCandidates) {
        if (found) break;
        for (const dy of yOffsets) {
          const lyTry = Math.max(12, Math.min(H - 26, y + dy));
          const box = { x1: lxTry - 4, y1: lyTry - 10, x2: lxTry + tw + 4, y2: lyTry + 3.5 };
          if (!overlaps(box)) {
            bestLx = lxTry;
            bestLy = lyTry;
            placedBoxes.push(box);
            found = true;
            break;
          }
        }
      }
      if (!found) {
        placedBoxes.push({ x1: bestLx - 4, y1: bestLy - 10, x2: bestLx + tw + 4, y2: bestLy + 3.5 });
      }

      ctx.fillStyle = isSelected ? "rgba(251, 191, 36, 0.24)" : "rgba(7, 11, 20, 0.90)";
      ctx.fillRect(bestLx - 3, bestLy - 9, tw + 6, 12.5);
      ctx.textAlign = "left";
      ctx.fillStyle = isSelected ? "#fde68a" : "#f1f5f9";
      ctx.fillText(shortLbl, bestLx, bestLy);
    });
  }, [data, selectedNode, hoveredNodeId]);

  const findNearestNode = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const pos = getCanvasPointerPos(canvas, clientX, clientY, CANVAS_W, CANVAS_H);
    let bestId: string | null = null;
    let bestDist = 20;
    for (const t of hitTargetsRef.current) {
      const d = Math.hypot(t.x - pos.x, t.y - pos.y);
      if (d < bestDist) {
        bestDist = d;
        bestId = t.id;
      }
    }
    return bestId;
  };

  return (
    <div className="space-y-4" data-religion-lineage-lab="true">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <GitBranch className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
            Trunk Filter
          </span>
          {TRUNKS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFocusTrunk(t)}
              className={`rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                focusTrunk === t
                  ? "border-amber-400/70 bg-amber-500/20 text-amber-100"
                  : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
              }`}
            >
              {t === "all" ? "All Traditions" : t}
            </button>
          ))}
        </div>

        <div className="flex min-w-[260px] flex-1 items-center gap-3 sm:max-w-sm">
          <History className="h-4 w-4 shrink-0 text-amber-300" />
          <input
            type="range"
            min={-2200}
            max={2026}
            step={25}
            value={eraYear}
            onChange={(e) => setEraYear(Number(e.target.value))}
            aria-label="Timeline Era Year"
            className="w-full accent-amber-400"
          />
          <span className="w-20 shrink-0 rounded-lg border border-amber-500/40 bg-slate-950 px-2 py-1 text-center font-mono text-xs font-bold text-amber-200">
            {yearLabel}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#070b14] p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
          <span>Click any tradition node on the timeline to inspect its mechanism &amp; ask the Tutor.</span>
          <span className="text-cyan-300">Dashed curves = historical cross-pollination / syncretism</span>
        </div>
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => setHoveredNodeId(findNearestNode(e.clientX, e.clientY))}
          onMouseLeave={() => setHoveredNodeId(null)}
          onClick={(e) => {
            const hit = findNearestNode(e.clientX, e.clientY);
            if (hit) setSelectedNodeId(hit);
          }}
          className={`cw-touch-canvas mx-auto block h-auto w-full max-w-[960px] rounded-xl ${
            hoveredNodeId ? "cursor-pointer" : "cursor-default"
          }`}
          style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
        />
      </div>

      {selectedNode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/30 bg-slate-900/85 p-4 text-xs" data-selected-lineage-node={selectedNode.id}>
          <div className="space-y-1 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span className="font-bold text-white text-sm">{selectedNode.label}</span>
              <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-mono text-amber-200">
                {selectedNode.year < 0 ? `${Math.abs(selectedNode.year)} BCE` : `${selectedNode.year} CE`} · {selectedNode.trunk}
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">{selectedNode.summary}</p>
          </div>
          {onAskTutor && (
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  selectedNode.label,
                  `Explain the origin, institutional design, and philosophical significance of "${selectedNode.label}" (${selectedNode.year < 0 ? `${Math.abs(selectedNode.year)} BCE` : `${selectedNode.year} CE`}): ${selectedNode.summary}`
                )
              }
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <MessageSquareQuote className="h-3.5 w-3.5" />
              <span>Ask Tutor About This Branch</span>
            </button>
          )}
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pivots &amp; Schisms up to {yearLabel} ({data.events.length})
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {data.events.map((ev) => {
                const selected = data.active_event?.id === ev.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEventId(ev.id)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                      selected
                        ? "border-amber-400/70 bg-amber-500/15 text-white"
                        : "border-slate-800 bg-slate-950/75 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-amber-200">
                        {ev.year < 0 ? `${Math.abs(ev.year)} BCE` : `${ev.year} CE`} · {ev.trunk}
                      </span>
                    </div>
                    <div className="mt-0.5 font-semibold text-white">{ev.title}</div>
                  </button>
                );
              })}
              {data.events.length === 0 && (
                <div className="text-xs text-slate-500">Scrub timeline forward to reveal branching pivots.</div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-7 space-y-3">
            {data.active_event ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-200">
                    Driver: {data.active_event.driver}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {data.active_branch_count} visible branches
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{data.active_event.title}</h3>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs leading-relaxed text-slate-200">
                  <span className="font-bold text-sky-300">Institutional Mechanism: </span>
                  {data.active_event.mechanism}
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-100">
                  <span className="font-bold text-emerald-300">Branching Outcome: </span>
                  {data.active_event.branch_outcome}
                </div>
              </>
            ) : (
              <div className="text-xs text-slate-400">Select an era pivot to inspect its structural driver.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
