import { useEffect, useMemo, useRef, useState } from "react";
import { GitBranch, History } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import type { ReligionLineageResult } from "../../../core/types";

const TRUNKS = ["all", "Abrahamic", "Dharmic", "East Asian", "Synthesis & Secular"] as const;

export function LineageSchismLab({
  initialEraYear = 1750,
  initialTrunk = "all",
}: {
  initialEraYear?: number;
  initialTrunk?: string;
}) {
  const [eraYear, setEraYear] = useState(initialEraYear);
  const [focusTrunk, setFocusTrunk] = useState(initialTrunk);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [data, setData] = useState<ReligionLineageResult | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const W = 740;
    const H = 310;
    const ctx = prepareHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, W, H);

    const minY = -2300;
    const maxY = 2050;
    const xOf = (yr: number) => 46 + ((yr - minY) / (maxY - minY)) * (W - 92);
    const yOf = (yp: number) => 28 + (yp / 100) * (H - 58);

    // Era grid lines
    const ticks = [-2000, -1000, -500, 1, 600, 1500, 2000];
    ctx.font = "10px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    for (const t of ticks) {
      const x = xOf(t);
      ctx.strokeStyle = "rgba(148,163,184,0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 16);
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
    ctx.moveTo(curX, 14);
    ctx.lineTo(curX, H - 22);
    ctx.stroke();
    ctx.setLineDash([]);

    const nodeById = new Map(data.visible_nodes.map((n) => [n.id, n]));

    // Edges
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
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Draw all nodes on top of edges
    for (const n of data.visible_nodes) {
      const x = xOf(n.year);
      const y = yOf(n.y);
      ctx.fillStyle = "#0b1120";
      ctx.strokeStyle = n.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.accent;
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw staggered pill labels cleanly above/below dots so adjacent labels never collide
    ctx.font = "600 9.5px Inter, system-ui, sans-serif";
    const sorted = [...data.visible_nodes].sort((a, b) => a.year - b.year);
    sorted.forEach((n, idx) => {
      const x = xOf(n.year);
      const y = yOf(n.y);
      const shortLbl = n.label.split("(")[0].trim();
      const tw = ctx.measureText(shortLbl).width;
      const rightEdgeBias = x > W - 190;
      const lx = rightEdgeBias ? x - tw - 10 : Math.min(W - tw - 12, x + 9);
      const lyOffset = idx % 2 === 0 ? -11 : 13;
      const ly = Math.max(12, Math.min(H - 28, y + lyOffset));

      ctx.fillStyle = "rgba(7, 11, 20, 0.88)";
      ctx.fillRect(lx - 3, ly - 9, tw + 6, 12.5);
      ctx.textAlign = "left";
      ctx.fillStyle = "#f1f5f9";
      ctx.fillText(shortLbl, lx, ly);
    });
  }, [data]);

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

      <div className="rounded-2xl border border-slate-800 bg-[#070b14] p-3">
        <canvas
          ref={canvasRef}
          className="cw-touch-canvas mx-auto block h-auto w-full max-w-[920px] rounded-xl"
          style={{ aspectRatio: "740 / 310" }}
        />
      </div>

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
