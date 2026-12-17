import { useEffect, useRef, useState } from "react";
import type { MathLabPlotPayload } from "../../../core/types";
import { computeTangentLine } from "../helpers";

const PLOT_W = 720;
const PLOT_H = 410;
const PAD_L = 52;
const PAD_R = 20;
const PAD_T = 28;
const PAD_B = 34;
const EXTRA_COLORS = ["#a78bfa", "#34d399", "#fb7185", "#fbbf24"];

function interpolatePointY(points: Array<{ x: number; y: number | null }>, xTarget: number): number | null {
  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (Math.abs(pt.x - xTarget) < 1e-9) return pt.y;
    if (i < points.length - 1) {
      const next = points[i + 1];
      if (pt.x <= xTarget && xTarget <= next.x) {
        if (pt.y === null || next.y === null) return null;
        const dx = next.x - pt.x;
        if (Math.abs(dx) < 1e-12) return pt.y;
        return pt.y + ((xTarget - pt.x) / dx) * (next.y - pt.y);
      }
    }
  }
  return null;
}

function colorRamp(t: number): string {
  // Calm dark scientific ramp: deep midnight -> ocean teal -> emerald -> warm amber -> soft gold
  const clamped = Math.max(0, Math.min(1, t));
  const stops: [number, number, number][] = [
    [11, 18, 36],
    [15, 95, 122],
    [20, 184, 166],
    [245, 158, 11],
    [253, 230, 138],
  ];
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const f = scaled - idx;
  const r = Math.round(stops[idx][0] + (stops[idx + 1][0] - stops[idx][0]) * f);
  const g = Math.round(stops[idx][1] + (stops[idx + 1][1] - stops[idx][1]) * f);
  const b = Math.round(stops[idx][2] + (stops[idx + 1][2] - stops[idx][2]) * f);
  return `rgb(${r},${g},${b})`;
}

interface InspectState {
  cx: number;
  cy: number;
  xf: number;
  yf: number;
  text: string;
}

export function FormulaGraphCanvas({
  plot,
  showDerivative,
  showGradientVectors,
  showTangent = false,
  integralRange = null,
  autoY = true,
  interactionMode = "inspect",
  onPanBounds,
  onZoomBounds,
  onCanvasRef,
}: {
  plot: MathLabPlotPayload | null;
  showDerivative: boolean;
  showGradientVectors: boolean;
  showTangent?: boolean;
  integralRange?: { a: number; b: number } | null;
  autoY?: boolean;
  interactionMode?: "inspect" | "pan";
  onPanBounds?: (dxWorld: number, dyWorld: number) => void;
  onZoomBounds?: (next: { xMin: number; xMax: number; yMin: number; yMax: number }) => void;
  onCanvasRef?: (el: HTMLCanvasElement | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; pointerId: number; lastClientX: number; lastClientY: number }>({
    active: false,
    pointerId: -1,
    lastClientX: 0,
    lastClientY: 0,
  });
  const [inspect, setInspect] = useState<InspectState | null>(null);

  useEffect(() => {
    onCanvasRef?.(canvasRef.current);
    return () => onCanvasRef?.(null);
  }, [onCanvasRef]);

  // Clear stale inspection when formula plot bounds/mode change cleanly
  const wheelStateRef = useRef<{
    plot: MathLabPlotPayload | null;
    autoY: boolean;
    showDerivative: boolean;
    onZoomBounds?: (next: { xMin: number; xMax: number; yMin: number; yMax: number }) => void;
  }>({ plot, autoY, showDerivative, onZoomBounds });
  wheelStateRef.current = { plot, autoY, showDerivative, onZoomBounds };

  // Smooth scroll-wheel zoom anchored at cursor (non-passive so page scroll is prevented)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      const { plot: curPlot, autoY: curAutoY, showDerivative: curShowDeriv, onZoomBounds: zoomCb } =
        wheelStateRef.current;
      if (!curPlot || curPlot.mode === "none" || !zoomCb) return;
      e.preventDefault();

      const rect = canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) * PLOT_W) / Math.max(1, rect.width);
      const cy = ((e.clientY - rect.top) * PLOT_H) / Math.max(1, rect.height);
      const w = PLOT_W - PAD_L - PAD_R;
      const h = PLOT_H - PAD_T - PAD_B;
      const fracX = Math.max(0, Math.min(1, (cx - PAD_L) / w));
      const fracY = Math.max(0, Math.min(1, 1 - (cy - PAD_T) / h));

      const factor = e.deltaY > 0 ? 1.15 : 0.87;
      const curSpanX = Math.max(1e-6, curPlot.x_max - curPlot.x_min);
      const nextSpanX = Math.max(0.4, Math.min(400, curSpanX * factor));
      const focusX = curPlot.x_min + fracX * curSpanX;

      let yLo = curPlot.y_min;
      let yHi = curPlot.y_max;
      if (curPlot.mode === "1d" && curAutoY) {
        const vals: number[] = [];
        for (const pt of curPlot.points) {
          if (pt.y !== null && Number.isFinite(pt.y)) vals.push(pt.y);
          if (curShowDeriv && pt.dy !== null && Number.isFinite(pt.dy)) vals.push(pt.dy);
        }
        for (const s of curPlot.extra_series || []) {
          for (const ep of s.points) {
            if (ep.y !== null && Number.isFinite(ep.y)) vals.push(ep.y);
          }
        }
        yLo = vals.length ? Math.min(...vals) : -5;
        yHi = vals.length ? Math.max(...vals) : 5;
        if (Math.abs(yHi - yLo) < 1e-6) {
          yLo -= 2;
          yHi += 2;
        } else {
          const margin = (yHi - yLo) * 0.14;
          yLo -= margin;
          yHi += margin;
        }
      }
      const curSpanY = Math.max(1e-6, yHi - yLo);
      const nextSpanY = Math.max(0.4, Math.min(400, curSpanY * factor));
      const focusY = yLo + fracY * curSpanY;

      zoomCb({
        xMin: Number((focusX - fracX * nextSpanX).toFixed(2)),
        xMax: Number((focusX + (1 - fracX) * nextSpanX).toFixed(2)),
        yMin: Number((focusY - fracY * nextSpanY).toFixed(2)),
        yMax: Number((focusY + (1 - fracY) * nextSpanY).toFixed(2)),
      });
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    setInspect(null);
  }, [plot?.mode, plot?.x_min, plot?.x_max, plot?.y_min, plot?.y_max]);

  const compute1DYRange = (pl: MathLabPlotPayload): [number, number] => {
    if (!autoY && pl.y_max > pl.y_min + 0.1) {
      return [pl.y_min, pl.y_max];
    }
    const vals: number[] = [];
    for (const p of pl.points) {
      if (p.y !== null && Number.isFinite(p.y)) vals.push(p.y);
      if (showDerivative && p.dy !== null && Number.isFinite(p.dy)) vals.push(p.dy);
    }
    for (const s of pl.extra_series || []) {
      for (const ep of s.points) {
        if (ep.y !== null && Number.isFinite(ep.y)) vals.push(ep.y);
      }
    }
    let yLo = vals.length ? Math.min(...vals) : -5;
    let yHi = vals.length ? Math.max(...vals) : 5;
    if (Math.abs(yHi - yLo) < 1e-6) {
      yLo -= 2;
      yHi += 2;
    } else {
      const margin = (yHi - yLo) * 0.14;
      yLo -= margin;
      yHi += margin;
    }
    return [Math.max(-1e4, yLo), Math.min(1e4, yHi)];
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== PLOT_W * dpr || canvas.height !== PLOT_H * dpr) {
      canvas.width = PLOT_W * dpr;
      canvas.height = PLOT_H * dpr;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, PLOT_W, PLOT_H);

    if (!plot || plot.mode === "none") {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Enter any expression, equation, or calculus operation to graph it live.", PLOT_W / 2, PLOT_H / 2);
      ctx.restore();
      return;
    }

    const padL = 52;
    const padR = 20;
    const padT = 28;
    const padB = 34;
    const w = PLOT_W - padL - padR;
    const h = PLOT_H - padT - padB;

    if (plot.mode === "1d") {
      const [yLo, yHi] = compute1DYRange(plot);
      const xMap = (x: number) => padL + ((x - plot.x_min) / Math.max(1e-6, plot.x_max - plot.x_min)) * w;
      const yMap = (y: number) => padT + h - ((y - yLo) / Math.max(1e-6, yHi - yLo)) * h;

      // Subtle Grid
      ctx.strokeStyle = "rgba(148,163,184,0.11)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const yv = yLo + (i / 4) * (yHi - yLo);
        const py = yMap(yv);
        ctx.beginPath();
        ctx.moveTo(padL, py);
        ctx.lineTo(PLOT_W - padR, py);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.font = "10.5px monospace";
        ctx.textAlign = "right";
        ctx.fillText(Math.abs(yv) >= 100 ? yv.toFixed(0) : yv.toFixed(1), padL - 7, py + 3);
      }
      for (let i = 0; i <= 4; i++) {
        const xv = plot.x_min + (i / 4) * (plot.x_max - plot.x_min);
        const px = xMap(xv);
        ctx.beginPath();
        ctx.moveTo(px, padT);
        ctx.lineTo(px, PLOT_H - padB);
        ctx.stroke();
      }

      // Zero axes
      ctx.strokeStyle = "rgba(148,163,184,0.38)";
      ctx.lineWidth = 1.2;
      if (yLo <= 0 && yHi >= 0) {
        const zy = yMap(0);
        ctx.beginPath();
        ctx.moveTo(padL, zy);
        ctx.lineTo(PLOT_W - padR, zy);
        ctx.stroke();
      }
      if (plot.x_min <= 0 && plot.x_max >= 0) {
        const zx = xMap(0);
        ctx.beginPath();
        ctx.moveTo(zx, padT);
        ctx.lineTo(zx, PLOT_H - padB);
        ctx.stroke();
      }

      // Clip plotted curves strictly inside frame
      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, w, h);
      ctx.clip();

      // Shaded Definite Integral ∫[a, b] overlay
      if (integralRange && plot.points.length >= 2) {
        const aVal = Math.min(integralRange.a, integralRange.b);
        const bVal = Math.max(integralRange.a, integralRange.b);
        const zy = yMap(0);
        if (bVal - aVal > 1e-5) {
          const segPts: Array<{ x: number; y: number | null }> = [
            { x: aVal, y: interpolatePointY(plot.points, aVal) },
            ...plot.points.filter((pt) => pt.x > aVal + 1e-7 && pt.x < bVal - 1e-7),
            { x: bVal, y: interpolatePointY(plot.points, bVal) },
          ];
          for (let i = 0; i < segPts.length - 1; i++) {
            const p1 = segPts[i];
            const p2 = segPts[i + 1];
            if (p1.y === null || p2.y === null) continue;
            if ((p1.y > 0 && p2.y < 0) || (p1.y < 0 && p2.y > 0)) {
              const frac = Math.abs(p1.y) / (Math.abs(p1.y) + Math.abs(p2.y));
              const zx = p1.x + frac * (p2.x - p1.x);
              ctx.fillStyle = p1.y >= 0 ? "rgba(16,185,129,0.24)" : "rgba(244,63,94,0.24)";
              ctx.beginPath();
              ctx.moveTo(xMap(p1.x), zy);
              ctx.lineTo(xMap(p1.x), yMap(p1.y));
              ctx.lineTo(xMap(zx), zy);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = p2.y >= 0 ? "rgba(16,185,129,0.24)" : "rgba(244,63,94,0.24)";
              ctx.beginPath();
              ctx.moveTo(xMap(zx), zy);
              ctx.lineTo(xMap(p2.x), yMap(p2.y));
              ctx.lineTo(xMap(p2.x), zy);
              ctx.closePath();
              ctx.fill();
            } else {
              const avg = (p1.y + p2.y) / 2;
              ctx.fillStyle = avg >= 0 ? "rgba(16,185,129,0.24)" : "rgba(244,63,94,0.24)";
              ctx.beginPath();
              ctx.moveTo(xMap(p1.x), zy);
              ctx.lineTo(xMap(p1.x), yMap(p1.y));
              ctx.lineTo(xMap(p2.x), yMap(p2.y));
              ctx.lineTo(xMap(p2.x), zy);
              ctx.closePath();
              ctx.fill();
            }
          }
        }
        ctx.strokeStyle = "rgba(52,211,153,0.75)";
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 3]);
        for (const boundX of [aVal, bVal]) {
          const bx = xMap(boundX);
          ctx.beginPath();
          ctx.moveTo(bx, padT);
          ctx.lineTo(bx, PLOT_H - padB);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // Derivative curve f'(x)
      if (showDerivative) {
        ctx.strokeStyle = "rgba(245,158,11,0.75)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        let started = false;
        for (const p of plot.points) {
          if (p.dy === null || p.dy < yLo - (yHi - yLo) * 2 || p.dy > yHi + (yHi - yLo) * 2) {
            started = false;
            continue;
          }
          const px = xMap(p.x);
          const py = yMap(p.dy);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Extra comparison series
      (plot.extra_series || []).forEach((series, idx) => {
        if (!series.points.length) return;
        ctx.strokeStyle = EXTRA_COLORS[idx % EXTRA_COLORS.length];
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        let started = false;
        for (const p of series.points) {
          if (p.y === null || p.y < yLo - (yHi - yLo) * 2 || p.y > yHi + (yHi - yLo) * 2) {
            started = false;
            continue;
          }
          const px = xMap(p.x);
          const py = yMap(p.y);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
      });

      // Primary curve f(x)
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      let startedMain = false;
      for (const p of plot.points) {
        if (p.y === null || p.y < yLo - (yHi - yLo) * 2 || p.y > yHi + (yHi - yLo) * 2) {
          startedMain = false;
          continue;
        }
        const px = xMap(p.x);
        const py = yMap(p.y);
        if (!startedMain) {
          ctx.moveTo(px, py);
          startedMain = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      // Roots (emerald)
      for (const r of plot.roots) {
        if (yLo <= 0 && yHi >= 0) {
          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.arc(xMap(r.x), yMap(0), 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Extrema (rose)
      for (const ex of plot.extrema) {
        if (ex.y < yLo || ex.y > yHi) continue;
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(xMap(ex.x), yMap(ex.y), 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Intersections (bright gold diamond rings)
      for (const ix of plot.intersections || []) {
        if (ix.y < yLo || ix.y > yHi) continue;
        const px = xMap(ix.x);
        const py = yMap(ix.y);
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Active inspect scrub crosshair + curve dot
      if (inspect && interactionMode === "inspect" && plot.points.length > 0) {
        const nearest = plot.points.reduce(
          (a, b) => (Math.abs(b.x - inspect.xf) < Math.abs(a.x - inspect.xf) ? b : a),
          plot.points[0]
        );
        const gx = xMap(nearest.x);
        ctx.strokeStyle = "rgba(34,211,238,0.45)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(gx, padT);
        ctx.lineTo(gx, PLOT_H - padB);
        ctx.stroke();
        ctx.setLineDash([]);

        if (nearest.y !== null && nearest.y >= yLo && nearest.y <= yHi) {
          ctx.fillStyle = "#22d3ee";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(gx, yMap(nearest.y), 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Live Tangent Line overlay
      if (showTangent && plot.points.length > 0) {
        const xTarget =
          inspect && interactionMode === "inspect" ? inspect.xf : (plot.x_min + plot.x_max) / 2;
        const tan = computeTangentLine(plot.points, xTarget);
        if (tan) {
          const yAtMin = tan.slope * plot.x_min + tan.intercept;
          const yAtMax = tan.slope * plot.x_max + tan.intercept;
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(xMap(plot.x_min), yMap(yAtMin));
          ctx.lineTo(xMap(plot.x_max), yMap(yAtMax));
          ctx.stroke();
          ctx.setLineDash([]);

          if (tan.y0 >= yLo && tan.y0 <= yHi) {
            ctx.fillStyle = "#fbbf24";
            ctx.strokeStyle = "#090d16";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(xMap(tan.x0), yMap(tan.y0), 5.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      }

      ctx.restore();

      // X ticks + Top legend
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10.5px monospace";
      ctx.textAlign = "center";
      for (let i = 0; i <= 4; i++) {
        const xv = plot.x_min + (i / 4) * (plot.x_max - plot.x_min);
        ctx.fillText(xv.toFixed(1), xMap(xv), PLOT_H - 12);
      }

      let lx = padL + 4;
      ctx.textAlign = "left";
      ctx.font = "bold 11px sans-serif";
      ctx.fillStyle = "#22d3ee";
      const mainLbl = `f(${plot.var_x || "x"})`;
      ctx.fillText(mainLbl, lx, 17);
      lx += mainLbl.length * 7 + 14;

      if (showDerivative) {
        ctx.fillStyle = "#f59e0b";
        const dLbl = `· f'(${plot.var_x || "x"})`;
        ctx.fillText(dLbl, lx, 17);
        lx += dLbl.length * 7 + 12;
      }
      if ((plot.extra_series || []).length > 0) {
        (plot.extra_series || []).slice(0, 2).forEach((s, idx) => {
          ctx.fillStyle = EXTRA_COLORS[idx % EXTRA_COLORS.length];
          const sLbl = `· ${s.label.slice(0, 14)}`;
          ctx.fillText(sLbl, lx, 17);
          lx += sLbl.length * 6.8 + 10;
        });
      }
      if (plot.roots.length > 0 && lx < PLOT_W - 140) {
        ctx.fillStyle = "#10b981";
        ctx.fillText("· ● Roots", lx, 17);
        lx += 64;
      }
      if (plot.extrema.length > 0 && lx < PLOT_W - 100) {
        ctx.fillStyle = "#f43f5e";
        ctx.fillText("· ● Extrema", lx, 17);
        lx += 76;
      }
      if ((plot.intersections || []).length > 0 && lx < PLOT_W - 90) {
        ctx.fillStyle = "#fde047";
        ctx.fillText("· ● Intersect", lx, 17);
      }
    } else if (plot.mode === "2d" && plot.grid_size > 1) {
      const n = plot.grid_size;
      const cellW = w / n;
      const cellH = h / n;
      const span = Math.max(1e-6, plot.z_max - plot.z_min);

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const z = plot.z_grid[r]?.[c];
          if (z === null || z === undefined) continue;
          const linearT = (z - plot.z_min) / span;
          const t = Math.sqrt(Math.max(0, Math.min(1, linearT)));
          ctx.fillStyle = colorRamp(t);
          const px = padL + c * cellW;
          const py = padT + h - (r + 1) * cellH;
          ctx.fillRect(px, py, Math.ceil(cellW + 0.5), Math.ceil(cellH + 0.5));
        }
      }

      if (showGradientVectors) {
        const xMap = (x: number) => padL + ((x - plot.x_min) / Math.max(1e-6, plot.x_max - plot.x_min)) * w;
        const yMap = (y: number) => padT + h - ((y - plot.y_min) / Math.max(1e-6, plot.y_max - plot.y_min)) * h;
        ctx.strokeStyle = "rgba(255,255,255,0.78)";
        ctx.lineWidth = 1.4;
        for (const v of plot.vectors) {
          const mag = Math.hypot(v.gx, v.gy);
          if (mag < 1e-6) continue;
          const ux = -v.gx / mag;
          const uy = v.gy / mag;
          const sx = xMap(v.x);
          const sy = yMap(v.y);
          const len = 14;
          const ex = sx + ux * len;
          const ey = sy + uy * len;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(ex, ey, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (inspect && interactionMode === "inspect") {
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(inspect.cx, padT);
        ctx.lineTo(inspect.cx, PLOT_H - padB);
        ctx.moveTo(padL, inspect.cy);
        ctx.lineTo(PLOT_W - padR, inspect.cy);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "10.5px monospace";
      ctx.textAlign = "center";
      for (let i = 0; i <= 4; i++) {
        const xv = plot.x_min + (i / 4) * (plot.x_max - plot.x_min);
        const px = padL + (i / 4) * w;
        ctx.fillText(xv.toFixed(1), px, PLOT_H - 12);
      }
      ctx.textAlign = "right";
      for (let i = 0; i <= 4; i++) {
        const yv = plot.y_min + (i / 4) * (plot.y_max - plot.y_min);
        const py = padT + h - (i / 4) * h;
        ctx.fillText(yv.toFixed(1), padL - 6, py + 3);
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(
        `2D Contour (${plot.var_x}, ${plot.var_y}) · z ∈ [${plot.z_min.toFixed(2)}, ${plot.z_max.toFixed(2)}]${showGradientVectors ? " · Steepest Descent −∇f" : ""}`,
        padL + 4,
        17
      );
    }

    ctx.restore();
  }, [plot, showDerivative, showGradientVectors, showTangent, integralRange, autoY, inspect, interactionMode]);

  const updateInspectAtClient = (clientX: number, clientY: number) => {
    if (!plot || plot.mode === "none" || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = PLOT_W / Math.max(1, rect.width);
    const scaleY = PLOT_H / Math.max(1, rect.height);
    const cx = (clientX - rect.left) * scaleX;
    const cy = (clientY - rect.top) * scaleY;
    const padL = 52;
    const padR = 20;
    const padT = 28;
    const padB = 34;
    const w = PLOT_W - padL - padR;
    const h = PLOT_H - padT - padB;
    if (cx < padL || cx > PLOT_W - padR || cy < padT || cy > PLOT_H - padB) {
      setInspect(null);
      return;
    }

    const xf = plot.x_min + ((cx - padL) / w) * (plot.x_max - plot.x_min);
    if (plot.mode === "1d" && plot.points.length > 0) {
      let nearestIdx = 0;
      let bestDist = Infinity;
      plot.points.forEach((p, idx) => {
        const d = Math.abs(p.x - xf);
        if (d < bestDist) {
          bestDist = d;
          nearestIdx = idx;
        }
      });
      const nearest = plot.points[nearestIdx];
      const extraReadout = (plot.extra_series || [])
        .map((s) => {
          const ep = s.points[nearestIdx];
          return ep && ep.y !== null ? ` · ${s.label}=${ep.y.toFixed(2)}` : "";
        })
        .join("");
      setInspect({
        cx,
        cy,
        xf: nearest.x,
        yf: nearest.y ?? 0,
        text: `${plot.var_x || "x"} = ${nearest.x.toFixed(2)}  |  f = ${nearest.y !== null ? nearest.y.toFixed(3) : "undef"}${nearest.dy !== null ? `  |  f' = ${nearest.dy.toFixed(3)}` : ""}${extraReadout}`,
      });
    } else if (plot.mode === "2d" && plot.grid_size > 1) {
      const yf = plot.y_max - ((cy - padT) / h) * (plot.y_max - plot.y_min);
      const col = Math.max(0, Math.min(plot.grid_size - 1, Math.round(((cx - padL) / w) * (plot.grid_size - 1))));
      const row = Math.max(0, Math.min(plot.grid_size - 1, Math.round((1 - (cy - padT) / h) * (plot.grid_size - 1))));
      const z = plot.z_grid[row]?.[col];
      setInspect({
        cx,
        cy,
        xf,
        yf,
        text: `(${plot.var_x}=${xf.toFixed(2)}, ${plot.var_y}=${yf.toFixed(2)})  →  z = ${z !== null && z !== undefined ? z.toFixed(3) : "undef"}`,
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!plot || plot.mode === "none" || !canvasRef.current) return;
    canvasRef.current.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
    };
    if (interactionMode === "inspect") {
      updateInspectAtClient(e.clientX, e.clientY);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!plot || plot.mode === "none" || !canvasRef.current) return;
    if (interactionMode === "pan" && dragRef.current.active && dragRef.current.pointerId === e.pointerId) {
      const rect = canvasRef.current.getBoundingClientRect();
      const padL = 52;
      const padR = 20;
      const padT = 28;
      const padB = 34;
      const plotFracW = (PLOT_W - padL - padR) / PLOT_W;
      const plotFracH = (PLOT_H - padT - padB) / PLOT_H;
      const dxPx = e.clientX - dragRef.current.lastClientX;
      const dyPx = e.clientY - dragRef.current.lastClientY;
      dragRef.current.lastClientX = e.clientX;
      dragRef.current.lastClientY = e.clientY;
      const dxWorld = -(dxPx / Math.max(1, rect.width * plotFracW)) * (plot.x_max - plot.x_min);
      const dyWorld = (dyPx / Math.max(1, rect.height * plotFracH)) * (plot.y_max - plot.y_min);
      if (Math.abs(dxWorld) > 1e-4 || Math.abs(dyWorld) > 1e-4) {
        onPanBounds?.(dxWorld, dyWorld);
      }
      return;
    }

    if (interactionMode === "inspect" && (dragRef.current.active || e.pointerType === "mouse")) {
      updateInspectAtClient(e.clientX, e.clientY);
    }
  };

  const endPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
    }
  };

  return (
    <div className="space-y-1.5">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && !dragRef.current.active) setInspect(null);
        }}
        style={{ touchAction: "none" }}
        className={`w-full rounded-xl border border-slate-800 bg-[#060b16] select-none ${
          interactionMode === "pan" ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair"
        }`}
      />
      <div className="min-h-[18px] font-mono text-[11px] text-cyan-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          {inspect?.text ||
            (interactionMode === "pan"
              ? "Drag across the graph to pan · Scroll wheel to zoom."
              : "Tap, drag, or hover to inspect · Scroll wheel to zoom.")}
        </span>
        {showTangent && plot?.mode === "1d" && plot.points.length > 0 && (() => {
          const xTarget = inspect && interactionMode === "inspect" ? inspect.xf : (plot.x_min + plot.x_max) / 2;
          const tan = computeTangentLine(plot.points, xTarget);
          return tan ? (
            <span className="text-amber-300" data-mathlab-tangent-readout="true">
              Tangent @ {tan.x0.toFixed(2)}: {tan.equationText}
            </span>
          ) : null;
        })()}
      </div>
    </div>
  );
}
