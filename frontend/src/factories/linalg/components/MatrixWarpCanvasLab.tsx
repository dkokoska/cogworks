import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Compass, Eye, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 420;
const GRID_SCALE = 76;

interface PresetMatrix {
  id: string;
  label: string;
  a: number;
  b: number;
  c: number;
  d: number;
  note: string;
}

const PRESETS: PresetMatrix[] = [
  { id: "identity", label: "Identity", a: 1, b: 0, c: 0, d: 1, note: "î=(1,0), ĵ=(0,1): untouched unit square (det = +1)." },
  { id: "rotate45", label: "Rotate 45°", a: 0.71, b: -0.71, c: 0.71, d: 0.71, note: "Rigid spin: area = 1.00, ZERO real eigenvectors exist!" },
  { id: "shear", label: "Shear X", a: 1, b: 1, c: 0, d: 1, note: "ĵ slides right to (1,1): same area (det=1), single eigen-ray along X." },
  { id: "stretch", label: "Aniso Stretch", a: 1.8, b: 0, c: 0, d: 0.7, note: "Diagonal stretch: clear perpendicular axes (λ₁=1.8, λ₂=0.7)." },
  { id: "hadamard", label: "Quantum H-Gate", a: 0.71, b: 0.71, c: 0.71, d: -0.71, note: "Hadamard superposition warp: det = -1 mirror reflection!" },
  { id: "singular", label: "Singular Collapse", a: 1.5, b: 1.0, c: 0.75, d: 0.5, note: "ĵ sits parallel on î's ray! 2D area crushes to det = 0.00 (Rank 1)." },
];

export function MatrixWarpCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef<"i" | "j" | null>(null);

  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [d, setD] = useState(1);
  const [activePreset, setActivePreset] = useState<string>("identity");
  const [showEigenvectors, setShowEigenvectors] = useState(true);
  const [seenModes, setSeenModes] = useState<{ negDet: boolean; zeroDet: boolean; complexRot: boolean }>({
    negDet: false,
    zeroDet: false,
    complexRot: false,
  });

  // Smooth visual animation toward target matrix using SimSpeed
  const animRef = useRef({ a: 1, b: 0, c: 0, d: 1 });
  const targetRef = useRef({ a: 1, b: 0, c: 0, d: 1 });
  targetRef.current = { a, b, c, d };

  const stats = useMemo(() => {
    const det = Number((a * d - b * c).toFixed(2));
    const trace = Number((a + d).toFixed(2));
    const disc = trace * trace - 4 * det;
    let eigenText = "Complex spin (0 real rays)";
    const rays: { x: number; y: number; lambda: number }[] = [];
    if (disc >= 0) {
      const sq = Math.sqrt(disc);
      const l1 = (trace + sq) / 2;
      const l2 = (trace - sq) / 2;
      eigenText = `λ₁ = ${l1.toFixed(2)}, λ₂ = ${l2.toFixed(2)}`;
      for (const lam of Math.abs(l1 - l2) < 0.02 ? [l1] : [l1, l2]) {
        // (a - lam)x + b y = 0  OR  c x + (d - lam)y = 0
        let vx = -b;
        let vy = a - lam;
        if (Math.hypot(vx, vy) < 1e-3) {
          vx = d - lam;
          vy = -c;
        }
        if (Math.hypot(vx, vy) < 1e-3) {
          vx = 1;
          vy = 0;
        }
        const n = Math.hypot(vx, vy) || 1;
        rays.push({ x: vx / n, y: vy / n, lambda: lam });
      }
    }
    const singular = Math.abs(det) < 0.08;
    const rank = singular ? (Math.hypot(a, c) < 0.05 && Math.hypot(b, d) < 0.05 ? 0 : 1) : 2;
    return { det, trace, disc, eigenText, rays, singular, rank };
  }, [a, b, c, d]);

  useEffect(() => {
    setSeenModes((prev) => ({
      negDet: prev.negDet || stats.det < -0.15,
      zeroDet: prev.zeroDet || stats.singular,
      complexRot: prev.complexRot || stats.disc < -0.05,
    }));
  }, [stats.det, stats.singular, stats.disc]);

  const toWorld = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const sy = ((clientY - rect.top) / rect.height) * CANVAS_H;
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    return {
      wx: Math.max(-2.6, Math.min(2.6, Number(((sx - cx) / GRID_SCALE).toFixed(2)))),
      wy: Math.max(-2.4, Math.min(2.4, Number(((cy - sy) / GRID_SCALE).toFixed(2)))),
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { wx, wy } = toWorld(e.clientX, e.clientY);
    const distI = Math.hypot(wx - a, wy - c);
    const distJ = Math.hypot(wx - b, wy - d);
    if (distI < 0.45 && distI <= distJ) {
      draggingRef.current = "i";
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (distJ < 0.45) {
      draggingRef.current = "j";
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    const { wx, wy } = toWorld(e.clientX, e.clientY);
    setActivePreset("custom");
    if (draggingRef.current === "i") {
      setA(wx);
      setC(wy);
    } else {
      setB(wx);
      setD(wy);
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = null;
  };

  useEffect(() => {
    let raf = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
        if (ctx) {
        const cur = animRef.current;
        const tgt = targetRef.current;
        const lerp = 0.22;
        cur.a += (tgt.a - cur.a) * lerp;
        cur.b += (tgt.b - cur.b) * lerp;
        cur.c += (tgt.c - cur.c) * lerp;
        cur.d += (tgt.d - cur.d) * lerp;

        ctx.fillStyle = "#060b14";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const cx = CANVAS_W / 2;
        const cy = CANVAS_H / 2;
        const mapPt = (x: number, y: number) => ({
          px: cx + (cur.a * x + cur.b * y) * GRID_SCALE,
          py: cy - (cur.c * x + cur.d * y) * GRID_SCALE,
        });

        // Background faint original reference grid
        ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
        ctx.lineWidth = 1;
        for (let k = -5; k <= 5; k++) {
          ctx.beginPath();
          ctx.moveTo(cx + k * GRID_SCALE, 0);
          ctx.lineTo(cx + k * GRID_SCALE, CANVAS_H);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, cy - k * GRID_SCALE);
          ctx.lineTo(CANVAS_W, cy - k * GRID_SCALE);
          ctx.stroke();
        }

        // Transformed warped grid lines
        for (let k = -5; k <= 5; k++) {
          ctx.strokeStyle = k === 0 ? "rgba(56, 189, 248, 0.38)" : "rgba(59, 130, 246, 0.22)";
          ctx.lineWidth = k === 0 ? 1.8 : 1;
          const v0 = mapPt(k, -6);
          const v1 = mapPt(k, 6);
          ctx.beginPath();
          ctx.moveTo(v0.px, v0.py);
          ctx.lineTo(v1.px, v1.py);
          ctx.stroke();

          const h0 = mapPt(-6, k);
          const h1 = mapPt(6, k);
          ctx.beginPath();
          ctx.moveTo(h0.px, h0.py);
          ctx.lineTo(h1.px, h1.py);
          ctx.stroke();
        }

        // Shaded unit parallelogram [0 -> i -> i+j -> j]
        const p0 = mapPt(0, 0);
        const pI = mapPt(1, 0);
        const pIJ = mapPt(1, 1);
        const pJ = mapPt(0, 1);
        const liveDet = cur.a * cur.d - cur.b * cur.c;
        ctx.fillStyle =
          Math.abs(liveDet) < 0.08
            ? "rgba(245, 158, 11, 0.35)"
            : liveDet < 0
            ? "rgba(244, 63, 94, 0.22)"
            : "rgba(59, 130, 246, 0.22)";
        ctx.strokeStyle =
          Math.abs(liveDet) < 0.08 ? "#fbbf24" : liveDet < 0 ? "#fb7185" : "#60a5fa";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p0.px, p0.py);
        ctx.lineTo(pI.px, pI.py);
        ctx.lineTo(pIJ.px, pIJ.py);
        ctx.lineTo(pJ.px, pJ.py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Eigenvector invariant lines (when real eigenvalues exist)
        if (showEigenvectors && stats.rays.length > 0) {
          stats.rays.forEach((ray, idx) => {
            ctx.save();
            ctx.setLineDash([6, 5]);
            ctx.strokeStyle = idx === 0 ? "rgba(250, 204, 21, 0.8)" : "rgba(168, 85, 247, 0.8)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - ray.x * 460, cy + ray.y * 460);
            ctx.lineTo(cx + ray.x * 460, cy - ray.y * 460);
            ctx.stroke();
            ctx.restore();
          });
        }

        // Helper to draw vector arrow + draggable handle
        const drawVec = (x: number, y: number, color: string, label: string) => {
          const end = { px: cx + x * GRID_SCALE, py: cy - y * GRID_SCALE };
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(end.px, end.py);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(end.px, end.py, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.font = "700 13px ui-sans-serif, system-ui, sans-serif";
          ctx.fillStyle = "#f8fafc";
          ctx.fillText(label, end.px + 13, end.py - 8);
        };

        drawVec(cur.a, cur.c, "#38bdf8", `î (${a.toFixed(2)}, ${c.toFixed(2)})`);
        drawVec(cur.b, cur.d, "#34d399", `ĵ (${b.toFixed(2)}, ${d.toFixed(2)})`);

        // HUD Pill top-left
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(14, 14, 260, 56);
        ctx.strokeStyle = "rgba(59, 130, 246, 0.4)";
        ctx.strokeRect(14, 14, 260, 56);
        ctx.fillStyle = "#93c5fd";
        ctx.font = "700 11px ui-sans-serif, system-ui";
        ctx.fillText("DRAG CYAN î OR EMERALD ĵ HANDLES", 24, 34);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "600 12px ui-monospace, monospace";
        ctx.fillText(`det(A) = ${stats.det.toFixed(2)}  |  Rank = ${stats.rank}`, 24, 55);
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [a, b, c, d, showEigenvectors, stats]);

  const applyPreset = (p: PresetMatrix) => {
    setActivePreset(p.id);
    setA(p.a);
    setB(p.b);
    setC(p.c);
    setD(p.d);
  };

  const challenges: PlayChallengeItem[] = [
    {
      id: "la-c-neg",
      title: "Mirror Flip Space Inside-Out",
      hint: "Drag ĵ across î (or click Quantum H-Gate) until det(A) < 0.",
      achieved: seenModes.negDet,
    },
    {
      id: "la-c-zero",
      title: "Trigger Singular Rank-1 Collapse",
      hint: "Align ĵ collinear with î (or pick Singular Collapse) until det(A) ≈ 0.",
      achieved: seenModes.zeroDet,
    },
    {
      id: "la-c-rot",
      title: "Destroy All Real Eigenvectors",
      hint: "Load Rotate 45° with Eigen Rays visible so zero invariant lines survive.",
      achieved: seenModes.complexRot,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
              <Compass className="h-4 w-4" />
              <span>2D Basis Transformation &amp; Eigenvector Sandbox</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Grab and drag transformed <strong className="text-sky-300">î</strong> and{" "}
              <strong className="text-emerald-300">ĵ</strong> directly on the canvas to bend grid space live.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full cursor-grab touch-none rounded-xl border border-slate-800 bg-[#060b14] active:cursor-grabbing"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Determinant Area</div>
                <div className={`mt-1 font-mono text-lg font-bold ${stats.singular ? "text-amber-300" : stats.det < 0 ? "text-rose-300" : "text-blue-300"}`}>
                  {stats.det.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-400">
                  {stats.singular ? "Singular (Non-invertible)" : stats.det < 0 ? "Mirror-flipped" : "Orientation preserved"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-400">Matrix Rank</div>
                <div className="mt-1 font-mono text-lg font-bold text-emerald-300">{stats.rank} / 2</div>
                <div className="text-[10px] text-slate-400">Trace = {stats.trace.toFixed(2)}</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span>Matrix A = [ î | ĵ ]</span>
                <button
                  onClick={() => setShowEigenvectors((v) => !v)}
                  className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
                    showEigenvectors ? "border-amber-400/50 bg-amber-500/15 text-amber-200" : "border-slate-700 text-slate-400"
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  Eigen Rays
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 px-2.5 py-1.5 text-sky-200">
                  î.x = {a.toFixed(2)}
                </div>
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-2.5 py-1.5 text-emerald-200">
                  ĵ.x = {b.toFixed(2)}
                </div>
                <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 px-2.5 py-1.5 text-sky-200">
                  î.y = {c.toFixed(2)}
                </div>
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-2.5 py-1.5 text-emerald-200">
                  ĵ.y = {d.toFixed(2)}
                </div>
              </div>
              <div className="mt-2 text-[11px] font-mono text-amber-300">{stats.eigenText}</div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Transform Presets</div>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => applyPreset(p)}
                    className={`min-h-[36px] rounded-xl border px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                      activePreset === p.id
                        ? "border-blue-400 bg-blue-500/20 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => applyPreset(PRESETS[0])}
              className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Identity
            </button>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="linalg"
        factoryName="Visual Linear Algebra & Vectors"
        accentColor="#3b82f6"
        tabId="matrix-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Quantum Mechanics: Bloch Sphere & H-Gate Rotations",
            factoryId: "quantum",
            tab: "circuit-lab",
            note: "Watch that 2×2 Hadamard matrix put a real qubit into superposition!",
          },
        ]}
      />
    </div>
  );
}
