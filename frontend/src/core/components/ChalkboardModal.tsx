import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Download,
  Eraser,
  Grid,
  Loader2,
  PenTool,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { cogworksApi } from "../api";
import { useGlassSurface } from "../glassSurface";
import { computeStrokeWidth } from "../multimodalHelpers";
import { GlassOpacityControl } from "./GlassOpacityControl";
import { RichTutorText } from "./RichTutorText";

export interface ChalkboardRequest {
  factoryId?: string;
  topic?: string;
  contextKey?: string;
  prompt?: string;
}

interface StrokePoint {
  x: number;
  y: number;
  w: number;
}

interface VectorStroke {
  color: string;
  eraser: boolean;
  points: StrokePoint[];
}

const ChalkboardContext = createContext<{ openChalkboard: (req?: ChalkboardRequest) => void }>({
  openChalkboard: () => {},
});

export function useChalkboard() {
  return useContext(ChalkboardContext);
}

const CHALK_COLORS = [
  { id: "white", hex: "#f8fafc", label: "White" },
  { id: "cyan", hex: "#38bdf8", label: "Cyan" },
  { id: "amber", hex: "#fbbf24", label: "Amber" },
  { id: "emerald", hex: "#34d399", label: "Emerald" },
  { id: "rose", hex: "#fb7185", label: "Rose" },
];

const CANVAS_W = 960;
const CANVAS_H = 520;
const BG_COLOR = "#0b1120";

function ChalkboardModal({
  open,
  request,
  onClose,
}: {
  open: boolean;
  request: ChalkboardRequest | null;
  onClose: () => void;
}) {
  const [strokes, setStrokes] = useState<VectorStroke[]>([]);
  const [redoStack, setRedoStack] = useState<VectorStroke[]>([]);
  const [color, setColor] = useState("#f8fafc");
  const [brushSize, setBrushSize] = useState(3);
  const [eraser, setEraser] = useState(false);
  const [penOnly, setPenOnly] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [prompt, setPrompt] = useState("Inspect my sketch and coach me Socratically.");
  const [critique, setCritique] = useState<{ reply: string; model_used: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<VectorStroke | null>(null);
  const drawingRef = useRef(false);
  const glass = useGlassSurface();

  useEffect(() => {
    if (open) {
      setPrompt(request?.prompt || "Inspect my sketch and coach me Socratically.");
      setCritique(null);
    }
  }, [open, request]);

  const redraw = useCallback(
    (strokeList: VectorStroke[], liveStroke: VectorStroke | null = null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = BG_COLOR;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      if (showGrid) {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 40; x < CANVAS_W; x += 40) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, CANVAS_H);
        }
        for (let y = 40; y < CANVAS_H; y += 40) {
          ctx.moveTo(0, y);
          ctx.lineTo(CANVAS_W, y);
        }
        ctx.stroke();
      }

      const drawOne = (s: VectorStroke) => {
        if (s.points.length === 0) return;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = s.eraser ? BG_COLOR : s.color;
        if (s.points.length === 1) {
          ctx.fillStyle = s.eraser ? BG_COLOR : s.color;
          ctx.beginPath();
          ctx.arc(s.points[0].x, s.points[0].y, s.points[0].w / 2, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        for (let i = 1; i < s.points.length; i++) {
          const p0 = s.points[i - 1];
          const p1 = s.points[i];
          ctx.lineWidth = p1.w;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      };

      for (const s of strokeList) drawOne(s);
      if (liveStroke) drawOne(liveStroke);
    },
    [showGrid]
  );

  useEffect(() => {
    if (open) redraw(strokes, activeStrokeRef.current);
  }, [open, strokes, redraw]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const toCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = CANVAS_W / Math.max(1, rect.width);
    const scaleY = CANVAS_H / Math.max(1, rect.height);
    const base = eraser ? brushSize * 5 : brushSize;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      w: computeStrokeWidth(base, e.pressure, e.pointerType),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (penOnly && e.pointerType !== "pen") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = toCanvasPoint(e);
    activeStrokeRef.current = { color, eraser, points: [pt] };
    redraw(strokes, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    if (penOnly && e.pointerType !== "pen") return;
    activeStrokeRef.current.points.push(toCanvasPoint(e));
    redraw(strokes, activeStrokeRef.current);
  };

  const finishStroke = () => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    drawingRef.current = false;
    const done = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setStrokes((prev) => [...prev, done]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r, last]);
      return prev.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setStrokes((s) => [...s, last]);
      return prev.slice(0, -1);
    });
  };

  const handleClear = () => {
    setStrokes([]);
    setRedoStack([]);
    setCritique(null);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `cogworks-sketch-${Date.now()}.png`;
    a.click();
  };

  const handleCritique = async () => {
    const canvas = canvasRef.current;
    if (!canvas || busy) return;
    setBusy(true);
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const res = await cogworksApi.critiqueSketch({
        factory_id: request?.factoryId || "orgo",
        context_key: request?.contextKey || "chalkboard",
        topic: request?.topic || "Diagram Critique",
        prompt: prompt.trim() || "Inspect my sketch and coach me Socratically.",
        image_data_url: dataUrl,
      });
      setCritique(res);
    } catch (err) {
      setCritique({
        reply: `Could not critique sketch: ${(err as Error).message}`,
        model_used: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5 transition-colors ${
        glass.isFrosted ? "bg-black/35 backdrop-blur-[2px]" : "bg-black/75 backdrop-blur-sm"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="S-Pen Vector Chalkboard"
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        onClick={(e) => e.stopPropagation()}
        className="cw-glass-surface flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
              <PenTool className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">S-Pen Vector Chalkboard</h2>
              <p className="text-[11px] text-slate-400">
                {request?.topic || "Freehand diagrams, mechanisms, circuits & scratchpad"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="cyan"
              ariaLabel="Chalkboard background opacity"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chalkboard"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {CHALK_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                onClick={() => {
                  setColor(c.hex);
                  setEraser(false);
                }}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  !eraser && color === c.hex ? "scale-110 border-white" : "border-slate-700"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <span className="mx-1 h-4 w-px bg-slate-800" />
            {([
              [2, "Thin"],
              [4, "Med"],
              [7, "Bold"],
            ] as const).map(([sz, label]) => (
              <button
                key={sz}
                type="button"
                onClick={() => setBrushSize(sz)}
                className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                  brushSize === sz
                    ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setEraser((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                eraser
                  ? "border-amber-500/50 bg-amber-500/20 text-amber-200"
                  : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              Erase
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                showGrid
                  ? "border-sky-500/40 bg-sky-500/15 text-sky-200"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setPenOnly((v) => !v)}
              title="Ignore finger/palm touches and only draw with S-Pen / stylus"
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                penOnly
                  ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-200"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              {penOnly ? "S-Pen Only: ON" : "Palm Reject"}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={handleUndo} disabled={strokes.length === 0} className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white disabled:opacity-40" title="Undo">
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={handleRedo} disabled={redoStack.length === 0} className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-white disabled:opacity-40" title="Redo">
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={handleClear} className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:text-rose-300" title="Clear board">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={handleDownload} className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-[11px] font-semibold text-slate-300 hover:text-white" title="Download PNG">
              <Download className="h-3.5 w-3.5" />
              PNG
            </button>
          </div>
        </div>

        {/* Drawing surface + optional critique panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1120]">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              onPointerLeave={finishStroke}
              style={{ touchAction: "none" }}
              className="block h-auto w-full cursor-crosshair select-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask Athena what to check in your drawing..."
              className="min-w-[220px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCritique}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/45 bg-indigo-500/20 px-4 py-2 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>Critique Sketch with Athena</span>
            </button>
          </div>

          {critique && (
            <div className="rounded-xl border border-indigo-500/35 bg-slate-950/85 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                <span>Athena Visual Feedback</span>
                <span className="font-mono text-emerald-400">{critique.model_used}</span>
              </div>
              <RichTutorText content={critique.reply} conceptFactoryId={request?.factoryId} />
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function ChalkboardProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<ChalkboardRequest | null>(null);
  const openChalkboard = useCallback((req?: ChalkboardRequest) => {
    setRequest(req || null);
    setOpen(true);
  }, []);
  return (
    <ChalkboardContext.Provider value={{ openChalkboard }}>
      {children}
      <ChalkboardModal open={open} request={request} onClose={() => setOpen(false)} />
    </ChalkboardContext.Provider>
  );
}
