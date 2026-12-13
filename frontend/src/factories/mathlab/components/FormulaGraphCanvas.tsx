import { useEffect, useRef, useState } from "react";
import type { MathLabPlotPayload } from "../../../core/types";

const PLOT_W = 680;
const PLOT_H = 380;

function colorRamp(t: number): string {
  // Smooth deep indigo -> cyan -> emerald -> amber -> rose ramp
  const clamped = Math.max(0, Math.min(1, t));
  const stops: [number, number, number][] = [
    [15, 23, 42],
    [14, 116, 144],
    [16, 185, 129],
    [245, 158, 11],
    [244, 63, 94],
  ];
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const f = scaled - idx;
  const r = Math.round(stops[idx][0] + (stops[idx + 1][0] - stops[idx][0]) * f);
  const g = Math.round(stops[idx][1] + (stops[idx + 1][1] - stops[idx][1]) * f);
  const b = Math.round(stops[idx][2] + (stops[idx + 1][2] - stops[idx][2]) * f);
  return `rgb(${r},${g},${b})`;
}

export function FormulaGraphCanvas({
  plot,
  showDerivative,
  showGradientVectors,
}: {
  plot: MathLabPlotPayload | null;
  showDerivative: boolean;
  showGradientVectors: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverText, setHoverText] = useState<string>("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, PLOT_W, PLOT_H);

    if (!plot || plot.mode === "none") {
      ctx.fillStyle = "#64748b";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Enter any 1-variable f(x) or 2-variable f(x, y) formula to plot live.", PLOT_W / 2, PLOT_H / 2);
      return;
    }

    const padL = 50;
    const padR = 20;
    const padT = 24;
    const padB = 36;
    const w = PLOT_W - padL - padR;
    const h = PLOT_H - padT - padB;

    if (plot.mode === "1d") {
      const vals: number[] = [];
      for (const p of plot.points) {
        if (p.y !== null && Number.isFinite(p.y)) vals.push(p.y);
        if (showDerivative && p.dy !== null && Number.isFinite(p.dy)) vals.push(p.dy);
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
      yLo = Math.max(-1e4, yLo);
      yHi = Math.min(1e4, yHi);

      const xMap = (x: number) => padL + ((x - plot.x_min) / Math.max(1e-6, plot.x_max - plot.x_min)) * w;
      const yMap = (y: number) => padT + h - ((y - yLo) / Math.max(1e-6, yHi - yLo)) * h;

      // Grid
      ctx.strokeStyle = "rgba(148,163,184,0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const yv = yLo + (i / 4) * (yHi - yLo);
        const py = yMap(yv);
        ctx.beginPath();
        ctx.moveTo(padL, py);
        ctx.lineTo(PLOT_W - padR, py);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.font = "10px monospace";
        ctx.textAlign = "right";
        ctx.fillText(yv.toFixed(1), padL - 6, py + 3);
      }

      // Zero axes
      ctx.strokeStyle = "rgba(148,163,184,0.4)";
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

      // Derivative curve f'(x)
      if (showDerivative) {
        ctx.strokeStyle = "rgba(245,158,11,0.78)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        let started = false;
        for (const p of plot.points) {
          if (p.dy === null || p.dy < yLo - 50 || p.dy > yHi + 50) {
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

      // Main curve f(x)
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      let startedMain = false;
      for (const p of plot.points) {
        if (p.y === null || p.y < yLo - 50 || p.y > yHi + 50) {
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

      // Roots (emerald) and Extrema (rose)
      for (const r of plot.roots) {
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(xMap(r.x), yMap(0), 5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const ex of plot.extrema) {
        if (ex.y < yLo || ex.y > yHi) continue;
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(xMap(ex.x), yMap(ex.y), 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // X ticks + Legend
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      for (let i = 0; i <= 4; i++) {
        const xv = plot.x_min + (i / 4) * (plot.x_max - plot.x_min);
        ctx.fillText(xv.toFixed(1), xMap(xv), PLOT_H - 12);
      }

      ctx.textAlign = "left";
      ctx.font = "bold 11px sans-serif";
      ctx.fillStyle = "#22d3ee";
      ctx.fillText(`f(${plot.var_x || "x"})`, padL + 4, 15);
      if (showDerivative) {
        ctx.fillStyle = "#f59e0b";
        ctx.fillText(`· f'(${plot.var_x || "x"})`, padL + 52, 15);
      }
      if (plot.roots.length > 0) {
        ctx.fillStyle = "#10b981";
        ctx.fillText("· ● Roots", padL + 112, 15);
      }
      if (plot.extrema.length > 0) {
        ctx.fillStyle = "#f43f5e";
        ctx.fillText("· ● Extrema", padL + 178, 15);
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
          // Square-root contrast boost exposes tight ravines like 0.05 x^2 + 5 y^2 cleanly
          const t = Math.sqrt(Math.max(0, Math.min(1, linearT)));
          ctx.fillStyle = colorRamp(t);
          const px = padL + c * cellW;
          const py = padT + h - (r + 1) * cellH;
          ctx.fillRect(px, py, Math.ceil(cellW + 0.5), Math.ceil(cellH + 0.5));
        }
      }

      // Gradient Vector Field (-∇f descent arrows)
      if (showGradientVectors) {
        const xMap = (x: number) => padL + ((x - plot.x_min) / Math.max(1e-6, plot.x_max - plot.x_min)) * w;
        const yMap = (y: number) => padT + h - ((y - plot.y_min) / Math.max(1e-6, plot.y_max - plot.y_min)) * h;
        ctx.strokeStyle = "rgba(255,255,255,0.75)";
        ctx.lineWidth = 1.4;
        for (const v of plot.vectors) {
          const mag = Math.hypot(v.gx, v.gy);
          if (mag < 1e-6) continue;
          const ux = -v.gx / mag;
          const uy = v.gy / mag; // canvas y inverted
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

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "10px monospace";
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
        `2D Contour Heatmap (${plot.var_x}, ${plot.var_y}) · z ∈ [${plot.z_min.toFixed(2)}, ${plot.z_max.toFixed(2)}]${showGradientVectors ? " · Steepest Descent −∇f" : ""}`,
        padL + 4,
        15
      );
    }
  }, [plot, showDerivative, showGradientVectors]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!plot || plot.mode === "none" || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = PLOT_W / Math.max(1, rect.width);
    const scaleY = PLOT_H / Math.max(1, rect.height);
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;
    const padL = 50;
    const padR = 20;
    const padT = 24;
    const padB = 36;
    const w = PLOT_W - padL - padR;
    const h = PLOT_H - padT - padB;
    if (cx < padL || cx > PLOT_W - padR || cy < padT || cy > PLOT_H - padB) {
      setHoverText("");
      return;
    }
    const xf = plot.x_min + ((cx - padL) / w) * (plot.x_max - plot.x_min);
    if (plot.mode === "1d" && plot.points.length > 0) {
      const nearest = plot.points.reduce((a, b) => (Math.abs(b.x - xf) < Math.abs(a.x - xf) ? b : a), plot.points[0]);
      setHoverText(
        `${plot.var_x || "x"} = ${nearest.x.toFixed(2)}  |  f = ${nearest.y !== null ? nearest.y.toFixed(3) : "undef"}${nearest.dy !== null ? `  |  f' = ${nearest.dy.toFixed(3)}` : ""}`
      );
    } else if (plot.mode === "2d" && plot.grid_size > 1) {
      const yf = plot.y_max - ((cy - padT) / h) * (plot.y_max - plot.y_min);
      const col = Math.max(0, Math.min(plot.grid_size - 1, Math.round(((cx - padL) / w) * (plot.grid_size - 1))));
      const row = Math.max(0, Math.min(plot.grid_size - 1, Math.round((1 - (cy - padT) / h) * (plot.grid_size - 1))));
      const z = plot.z_grid[row]?.[col];
      setHoverText(`(${plot.var_x}=${xf.toFixed(2)}, ${plot.var_y}=${yf.toFixed(2)})  ->  z = ${z !== null && z !== undefined ? z.toFixed(3) : "undef"}`);
    }
  };

  return (
    <div className="space-y-1.5">
      <canvas
        ref={canvasRef}
        width={PLOT_W}
        height={PLOT_H}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverText("")}
        className="w-full rounded-xl border border-slate-800 bg-[#060b16] cursor-crosshair"
      />
      <div className="h-4 font-mono text-[11px] text-cyan-300">{hoverText || "Hover over the graph to inspect coordinates."}</div>
    </div>
  );
}
