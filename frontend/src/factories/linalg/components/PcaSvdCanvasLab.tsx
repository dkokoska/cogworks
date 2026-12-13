import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 380;

interface Pt {
  x: number;
  y: number;
}

const PRESET_CLOUDS: Record<string, { label: string; pts: Pt[] }> = {
  diagonal: {
    label: "Correlated Trend",
    pts: [
      { x: -160, y: -115 }, { x: -125, y: -95 }, { x: -110, y: -70 }, { x: -75, y: -55 },
      { x: -45, y: -25 }, { x: -20, y: -22 }, { x: 15, y: 12 }, { x: 40, y: 20 },
      { x: 75, y: 58 }, { x: 105, y: 74 }, { x: 138, y: 102 }, { x: 170, y: 118 },
    ],
  },
  circular: {
    label: "Uncorrelated Circle",
    pts: [
      { x: -110, y: 0 }, { x: 110, y: 0 }, { x: 0, y: -105 }, { x: 0, y: 105 },
      { x: -80, y: -75 }, { x: 80, y: -75 }, { x: -80, y: 75 }, { x: 80, y: 75 },
      { x: -35, y: 25 }, { x: 35, y: -25 }, { x: 25, y: 40 }, { x: -25, y: -40 },
    ],
  },
  clusters: {
    label: "Two Diagonal Clusters",
    pts: [
      { x: -130, y: 80 }, { x: -105, y: 95 }, { x: -95, y: 60 }, { x: -145, y: 55 }, { x: -110, y: 70 },
      { x: 120, y: -70 }, { x: 105, y: -90 }, { x: 135, y: -50 }, { x: 90, y: -65 }, { x: 145, y: -85 },
    ],
  },
};

export function PcaSvdCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [points, setPoints] = useState<Pt[]>(PRESET_CLOUDS.diagonal.pts);
  const [presetKey, setPresetKey] = useState("diagonal");
  const [showRank1, setShowRank1] = useState(true);
  const [seen, setSeen] = useState({ highPc1: false, balanced: false, painted: false });

  const pca = useMemo(() => {
    const n = Math.max(1, points.length);
    const mx = points.reduce((s, p) => s + p.x, 0) / n;
    const my = points.reduce((s, p) => s + p.y, 0) / n;
    let cxx = 0;
    let cyy = 0;
    let cxy = 0;
    for (const p of points) {
      const dx = p.x - mx;
      const dy = p.y - my;
      cxx += dx * dx;
      cyy += dy * dy;
      cxy += dx * dy;
    }
    cxx /= n;
    cyy /= n;
    cxy /= n;

    const trace = cxx + cyy;
    const det = cxx * cyy - cxy * cxy;
    const disc = Math.max(0, trace * trace - 4 * det);
    const l1 = Math.max(1e-4, (trace + Math.sqrt(disc)) / 2);
    const l2 = Math.max(1e-4, (trace - Math.sqrt(disc)) / 2);

    let vx = Math.abs(cxy) > 1e-4 ? l1 - cyy : cxx >= cyy ? 1 : 0;
    let vy = Math.abs(cxy) > 1e-4 ? cxy : cxx >= cyy ? 0 : 1;
    const len = Math.hypot(vx, vy) || 1;
    vx /= len;
    vy /= len;

    const totalVar = l1 + l2 || 1;
    const pc1Pct = (l1 / totalVar) * 100;
    const s1 = Math.sqrt(l1 * n);
    const s2 = Math.sqrt(l2 * n);
    return { mx, my, vx, vy, ux: -vy, uy: vx, pc1Pct, s1, s2 };
  }, [points]);

  useEffect(() => {
    setSeen((prev) => ({
      ...prev,
      highPc1: prev.highPc1 || pca.pc1Pct >= 88,
      balanced: prev.balanced || pca.pc1Pct <= 60,
    }));
  }, [pca.pc1Pct]);

  const handleCanvasClick = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * CANVAS_W - CANVAS_W / 2;
    const sy = -(((e.clientY - rect.top) / rect.height) * CANVAS_H - CANVAS_H / 2);
    setPresetKey("custom");
    setSeen((prev) => ({ ...prev, painted: true }));
    setPoints((prev) => [...prev.slice(-45), { x: sx, y: sy }]);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;

    // Subtle axes
    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(CANVAS_W, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, CANVAS_H);
    ctx.stroke();

    const meanScreenX = cx + pca.mx;
    const meanScreenY = cy - pca.my;

    // Principal Axes PC1 & PC2
    const drawAxis = (dx: number, dy: number, color: string, span: number, label: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(meanScreenX - dx * span, meanScreenY + dy * span);
      ctx.lineTo(meanScreenX + dx * span, meanScreenY - dy * span);
      ctx.stroke();
      ctx.font = "700 12px ui-sans-serif, system-ui";
      ctx.fillStyle = color;
      ctx.fillText(label, meanScreenX + dx * (span * 0.72) + 8, meanScreenY - dy * (span * 0.72) - 8);
    };

    drawAxis(pca.ux, pca.uy, "rgba(168, 85, 247, 0.7)", 120, "PC2");
    drawAxis(pca.vx, pca.vy, "#ec4899", 260, "PC1 (Max Spread)");

    // Points + optional Rank-1 projection drop lines
    for (const p of points) {
      const px = cx + p.x;
      const py = cy - p.y;
      if (showRank1) {
        const dx = p.x - pca.mx;
        const dy = p.y - pca.my;
        const t = dx * pca.vx + dy * pca.vy;
        const projX = cx + (pca.mx + t * pca.vx);
        const projY = cy - (pca.my + t * pca.vy);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(projX, projY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#f472b6";
        ctx.beginPath();
        ctx.arc(projX, projY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Center mean cross
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(meanScreenX, meanScreenY, 5, 0, Math.PI * 2);
    ctx.fill();
  }, [points, pca, showRank1]);

  const challenges: PlayChallengeItem[] = [
    { id: "svd-hi", title: "Capture >88% Energy on PC1", hint: "Compress a tight diagonal cloud where PC1 carries >=88% variance.", achieved: seen.highPc1 },
    { id: "svd-bal", title: "Destroy Compressibility (~50/50)", hint: "Load Uncorrelated Circle until PC1 variance drops <=60%.", achieved: seen.balanced },
    { id: "svd-paint", title: "Add Custom Scatter Points", hint: "Tap inside the canvas to drop your own points and steer PC1 live!", achieved: seen.painted },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pink-400">
              <Sparkles className="h-4 w-4" />
              <span>Interactive PCA &amp; SVD Cloud Compressor</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Tap anywhere on the canvas to drop points and watch <strong className="text-pink-300">PC1 / SVD</strong> rotate live to capture maximum variance.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasClick}
              className="w-full cursor-crosshair touch-none rounded-xl border border-slate-800 bg-[#060b14]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">PC1 Variance Retained</div>
                <div className="mt-1 font-mono text-lg font-bold text-pink-300">{pca.pc1Pct.toFixed(1)}%</div>
                <div className="text-[10px] text-slate-400">PC2 residual: {(100 - pca.pc1Pct).toFixed(1)}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Singular Values</div>
                <div className="mt-1 font-mono text-sm font-bold text-cyan-300">
                  σ₁={pca.s1.toFixed(0)} · σ₂={pca.s2.toFixed(0)}
                </div>
                <div className="text-[10px] text-slate-400">{points.length} active samples</div>
              </div>
            </div>

            <button
              onClick={() => setShowRank1((v) => !v)}
              className={`min-h-[36px] w-full rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                showRank1 ? "border-pink-400/60 bg-pink-500/20 text-pink-100" : "border-slate-800 bg-slate-950 text-slate-400"
              }`}
            >
              {showRank1 ? "Rank-1 Projection Lines: ON" : "Rank-1 Projection Lines: OFF"}
            </button>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Point Cloud Presets</div>
              <div className="grid grid-cols-1 gap-1.5">
                {Object.entries(PRESET_CLOUDS).map(([k, val]) => (
                  <button
                    key={k}
                    onClick={() => {
                      setPresetKey(k);
                      setPoints(val.pts);
                    }}
                    className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-left text-xs font-semibold ${
                      presetKey === k ? "border-pink-400 bg-pink-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {val.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => {
                setPresetKey("diagonal");
                setPoints(PRESET_CLOUDS.diagonal.pts);
              }}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Cloud
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="linalg"
        factoryName="Visual Linear Algebra & Vectors"
        accentColor="#3b82f6"
        tabId="svd-lab"
        challenges={challenges}
      />
    </div>
  );
}
