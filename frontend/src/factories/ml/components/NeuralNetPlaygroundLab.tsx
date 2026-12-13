import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrainCircuit, Eraser, Pause, Play, RefreshCw, Sparkles, StepForward } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

type DatasetId = "xor" | "rings" | "linear" | "spiral";
type ActivationId = "linear" | "relu" | "tanh";

interface Point2D {
  x: number;
  y: number;
  label: 0 | 1;
}

interface MlpState {
  hidden: number;
  w1: number[]; // hidden * 2
  b1: number[]; // hidden
  w2: number[]; // hidden
  b2: number;
}

const CANVAS_SIZE = 440;
const GRID_RES = 44;

function makeDataset(id: DatasetId): Point2D[] {
  const pts: Point2D[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  if (id === "xor") {
    for (let i = 0; i < 88; i++) {
      const x = (rand() * 2 - 1) * 0.92;
      const y = (rand() * 2 - 1) * 0.92;
      if (Math.abs(x) < 0.14 || Math.abs(y) < 0.14) continue;
      pts.push({ x, y, label: x * y > 0 ? 1 : 0 });
    }
  } else if (id === "rings") {
    for (let i = 0; i < 96; i++) {
      const inner = i % 2 === 0;
      const r = inner ? 0.18 + rand() * 0.24 : 0.62 + rand() * 0.26;
      const th = rand() * Math.PI * 2;
      pts.push({ x: Math.cos(th) * r, y: Math.sin(th) * r, label: inner ? 1 : 0 });
    }
  } else if (id === "linear") {
    for (let i = 0; i < 84; i++) {
      const x = (rand() * 2 - 1) * 0.9;
      const y = (rand() * 2 - 1) * 0.9;
      const margin = 0.85 * x - y + 0.05;
      if (Math.abs(margin) < 0.12) continue;
      pts.push({ x, y, label: margin > 0 ? 1 : 0 });
    }
  } else {
    // Two interleaved spirals
    const perClass = 48;
    for (let i = 0; i < perClass; i++) {
      const frac = i / perClass;
      const r = 0.12 + frac * 0.8;
      const th = frac * Math.PI * 2.5 + (rand() - 0.5) * 0.22;
      pts.push({ x: Math.cos(th) * r, y: Math.sin(th) * r, label: 1 });
      pts.push({ x: Math.cos(th + Math.PI) * r, y: Math.sin(th + Math.PI) * r, label: 0 });
    }
  }
  return pts;
}

function initMlp(hidden: number): MlpState {
  const scale = Math.sqrt(2 / (2 + hidden));
  const w1 = Array.from({ length: hidden * 2 }, () => (Math.random() * 2 - 1) * scale * 1.4);
  const b1 = Array.from({ length: hidden }, () => (Math.random() * 2 - 1) * 0.2);
  const w2 = Array.from({ length: hidden }, () => (Math.random() * 2 - 1) * scale * 1.4);
  return { hidden, w1, b1, w2, b2: 0 };
}

function actFn(z: number, kind: ActivationId): [number, number] {
  if (kind === "linear") return [z, 1];
  if (kind === "relu") return z > 0 ? [z, 1] : [0.02 * z, 0.02]; // mild leaky ReLU avoids dead units
  const t = Math.tanh(z);
  return [t, 1 - t * t];
}

function sigmoid(z: number): number {
  if (z > 20) return 1 - 1e-9;
  if (z < -20) return 1e-9;
  return 1 / (1 + Math.exp(-z));
}

function forwardPoint(net: MlpState, x: number, y: number, act: ActivationId): number {
  let out = net.b2;
  for (let h = 0; h < net.hidden; h++) {
    const z1 = net.w1[h * 2] * x + net.w1[h * 2 + 1] * y + net.b1[h];
    const [a1] = actFn(z1, act);
    out += net.w2[h] * a1;
  }
  return sigmoid(out);
}

function trainBatch(net: MlpState, pts: Point2D[], act: ActivationId, lr: number): { loss: number; acc: number } {
  if (pts.length === 0) return { loss: 0, acc: 100 };
  const H = net.hidden;
  const dw1 = new Float64Array(H * 2);
  const db1 = new Float64Array(H);
  const dw2 = new Float64Array(H);
  let db2 = 0;
  let totalLoss = 0;
  let correct = 0;

  const hAct = new Float64Array(H);
  const hDeriv = new Float64Array(H);

  for (const p of pts) {
    let z2 = net.b2;
    for (let h = 0; h < H; h++) {
      const z1 = net.w1[h * 2] * p.x + net.w1[h * 2 + 1] * p.y + net.b1[h];
      const [a1, d1] = actFn(z1, act);
      hAct[h] = a1;
      hDeriv[h] = d1;
      z2 += net.w2[h] * a1;
    }
    const prob = sigmoid(z2);
    totalLoss += -(p.label * Math.log(prob + 1e-7) + (1 - p.label) * Math.log(1 - prob + 1e-7));
    if ((prob >= 0.5 ? 1 : 0) === p.label) correct += 1;

    const dZ2 = prob - p.label; // BCE + sigmoid gradient
    db2 += dZ2;
    for (let h = 0; h < H; h++) {
      dw2[h] += dZ2 * hAct[h];
      const dZ1 = dZ2 * net.w2[h] * hDeriv[h];
      db1[h] += dZ1;
      dw1[h * 2] += dZ1 * p.x;
      dw1[h * 2 + 1] += dZ1 * p.y;
    }
  }

  const invN = lr / pts.length;
  const l2 = 0.0008;
  net.b2 -= db2 * invN;
  for (let h = 0; h < H; h++) {
    net.w2[h] -= dw2[h] * invN + l2 * net.w2[h] * lr;
    net.b1[h] -= db1[h] * invN;
    net.w1[h * 2] -= dw1[h * 2] * invN + l2 * net.w1[h * 2] * lr;
    net.w1[h * 2 + 1] -= dw1[h * 2 + 1] * invN + l2 * net.w1[h * 2 + 1] * lr;
  }

  return {
    loss: totalLoss / pts.length,
    acc: Math.round((correct / pts.length) * 100),
  };
}

export function NeuralNetPlaygroundLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [datasetId, setDatasetId] = useState<DatasetId>("xor");
  const [activation, setActivation] = useState<ActivationId>("relu");
  const [hiddenUnits, setHiddenUnits] = useState(5);
  const [learningRate, setLearningRate] = useState(0.28);
  const [paintClass, setPaintClass] = useState<0 | 1>(1);
  const [training, setTraining] = useState(true);

  const [hud, setHud] = useState({
    epoch: 0,
    loss: 0.693,
    acc: 50,
    linearXorDone: false,
    crackXorDone: false,
    ringsDone: false,
  });

  const simRef = useRef<{
    net: MlpState;
    points: Point2D[];
    epoch: number;
    loss: number;
    acc: number;
    flags: { linearXorDone: boolean; crackXorDone: boolean; ringsDone: boolean };
    carry: number;
    lastHud: number;
  }>({
    net: initMlp(5),
    points: makeDataset("xor"),
    epoch: 0,
    loss: 0.693,
    acc: 50,
    flags: { linearXorDone: false, crackXorDone: false, ringsDone: false },
    carry: 0,
    lastHud: 0,
  });

  const cfgRef = useRef({ datasetId, activation, hiddenUnits, learningRate, training, simSpeed });
  cfgRef.current = { datasetId, activation, hiddenUnits, learningRate, training, simSpeed };

  const syncHud = useCallback(() => {
    const s = simRef.current;
    setHud({
      epoch: s.epoch,
      loss: Number(s.loss.toFixed(3)),
      acc: s.acc,
      linearXorDone: s.flags.linearXorDone,
      crackXorDone: s.flags.crackXorDone,
      ringsDone: s.flags.ringsDone,
    });
  }, []);

  const drawCanvas = useCallback(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_SIZE, CANVAS_SIZE);
    if (!ctx) return;

    const s = simRef.current;
    const { activation: act } = cfgRef.current;
    const cell = CANVAS_SIZE / GRID_RES;

    for (let gy = 0; gy < GRID_RES; gy++) {
      const py = 1 - ((gy + 0.5) / GRID_RES) * 2;
      for (let gx = 0; gx < GRID_RES; gx++) {
        const px = ((gx + 0.5) / GRID_RES) * 2 - 1;
        const prob = forwardPoint(s.net, px, py, act);
        // 0 = sky blue (#38bdf8), 0.5 = dark slate, 1 = rose pink (#fb7185)
        const r = Math.round(56 * (1 - prob) + 244 * prob);
        const g = Math.round(189 * (1 - prob) + 63 * prob);
        const b = Math.round(248 * (1 - prob) + 125 * prob);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.38)`;
        ctx.fillRect(gx * cell, gy * cell, cell + 0.8, cell + 0.8);
      }
    }

    // Center axes
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CANVAS_SIZE / 2, 0);
    ctx.lineTo(CANVAS_SIZE / 2, CANVAS_SIZE);
    ctx.moveTo(0, CANVAS_SIZE / 2);
    ctx.lineTo(CANVAS_SIZE, CANVAS_SIZE / 2);
    ctx.stroke();

    // Training points
    for (const pt of s.points) {
      const cx = ((pt.x + 1) / 2) * CANVAS_SIZE;
      const cy = ((1 - pt.y) / 2) * CANVAS_SIZE;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = pt.label === 1 ? "#fb7185" : "#38bdf8";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#090d16";
      ctx.stroke();
    }
  }, []);

  const stepEpochs = useCallback(
    (count: number) => {
      const s = simRef.current;
      const { activation: act, learningRate: lr, datasetId: ds } = cfgRef.current;
      for (let i = 0; i < count; i++) {
        const res = trainBatch(s.net, s.points, act, lr);
        s.epoch += 1;
        s.loss = res.loss;
        s.acc = res.acc;
      }
      if (ds === "xor" && act === "linear" && s.epoch >= 60 && s.acc < 68) {
        s.flags.linearXorDone = true;
      }
      if (ds === "xor" && (act === "relu" || act === "tanh") && s.acc >= 93) {
        s.flags.crackXorDone = true;
      }
      if (ds === "rings" && s.acc >= 90) {
        s.flags.ringsDone = true;
      }
      drawCanvas();
      syncHud();
    },
    [drawCanvas, syncHud]
  );

  const resetWeights = useCallback(
    (nextHidden = cfgRef.current.hiddenUnits) => {
      const s = simRef.current;
      s.net = initMlp(nextHidden);
      s.epoch = 0;
      const initEval = trainBatch(initMlp(nextHidden), s.points, cfgRef.current.activation, 0);
      s.loss = initEval.loss;
      s.acc = initEval.acc;
      drawCanvas();
      syncHud();
    },
    [drawCanvas, syncHud]
  );

  const selectDataset = useCallback(
    (id: DatasetId) => {
      setDatasetId(id);
      simRef.current.points = makeDataset(id);
      simRef.current.net = initMlp(cfgRef.current.hiddenUnits);
      simRef.current.epoch = 0;
      drawCanvas();
      syncHud();
    },
    [drawCanvas, syncHud]
  );

  useEffect(() => {
    let rafId = 0;
    const tick = (ts: number) => {
      const { training: isTrain, simSpeed: spd, activation: act, learningRate: lr, datasetId: ds } =
        cfgRef.current;
      const s = simRef.current;
      if (isTrain) {
        s.carry += 2.2 * spd;
        const steps = Math.floor(s.carry);
        if (steps >= 1) {
          s.carry -= steps;
          for (let i = 0; i < Math.min(steps, 6); i++) {
            const res = trainBatch(s.net, s.points, act, lr);
            s.epoch += 1;
            s.loss = res.loss;
            s.acc = res.acc;
          }
          if (ds === "xor" && act === "linear" && s.epoch >= 60 && s.acc < 68) {
            s.flags.linearXorDone = true;
          }
          if (ds === "xor" && (act === "relu" || act === "tanh") && s.acc >= 93) {
            s.flags.crackXorDone = true;
          }
          if (ds === "rings" && s.acc >= 90) {
            s.flags.ringsDone = true;
          }
        }
      }
      drawCanvas();
      if (ts - s.lastHud > 130) {
        s.lastHud = ts;
        syncHud();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [drawCanvas, syncHud]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = 1 - ((e.clientY - rect.top) / rect.height) * 2;
    const label: 0 | 1 = e.shiftKey ? (paintClass === 1 ? 0 : 1) : paintClass;
    simRef.current.points = [...simRef.current.points, { x: nx, y: ny, label }];
    drawCanvas();
  };

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "ml-nn-linear-xor",
        title: "Prove Linear Fails XOR",
        hint: "Train XOR with Linear activation for ≥ 60 epochs and watch a straight line stay stuck (< 68% acc).",
        achieved: hud.linearXorDone,
      },
      {
        id: "ml-nn-crack-xor",
        title: "Crack the XOR Problem",
        hint: "Switch activation to ReLU or Tanh on XOR and train past 93% accuracy.",
        achieved: hud.crackXorDone,
      },
      {
        id: "ml-nn-rings",
        title: "Separate Concentric Rings",
        hint: "Pick Concentric Rings and reach ≥ 90% accuracy with nonlinear hidden neurons.",
        achieved: hud.ringsDone,
      },
    ],
    [hud.crackXorDone, hud.linearXorDone, hud.ringsDone]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-pink-300">
              <BrainCircuit className="h-4 w-4" />
              2D Neural Net Decision-Boundary Painter
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Watch a real neural net warp 2D space during gradient descent—click the canvas to drop custom points or flip Linear vs. ReLU/Tanh!
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6 xl:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
              <canvas
                ref={canvasRef}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                style={{ aspectRatio: "1 / 1" }}
                onPointerDown={handleCanvasClick}
                className="block h-auto w-full cursor-crosshair touch-none"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>Click canvas to paint a dot (Shift+Click for opposite color)</span>
              <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                <button
                  type="button"
                  onClick={() => setPaintClass(0)}
                  className={`rounded-md px-2 py-1 font-semibold ${
                    paintClass === 0 ? "bg-sky-500/25 text-sky-200" : "text-slate-400"
                  }`}
                >
                  Blue (0)
                </button>
                <button
                  type="button"
                  onClick={() => setPaintClass(1)}
                  className={`rounded-md px-2 py-1 font-semibold ${
                    paintClass === 1 ? "bg-rose-500/25 text-rose-200" : "text-slate-400"
                  }`}
                >
                  Rose (1)
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6 xl:col-span-7">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">Epoch</div>
                <div className="text-lg font-bold text-white">{hud.epoch}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">Accuracy</div>
                <div className="text-lg font-bold text-emerald-300">{hud.acc}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-[10px] font-bold uppercase text-slate-500">BCE Loss</div>
                <div className="text-lg font-bold text-pink-300">{hud.loss.toFixed(3)}</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Dataset Shape</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    { id: "xor", label: "XOR" },
                    { id: "rings", label: "Rings" },
                    { id: "linear", label: "Linear Split" },
                    { id: "spiral", label: "Two Spirals" },
                  ] as const
                ).map((ds) => (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => selectDataset(ds.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      datasetId === ds.id
                        ? "border-pink-500/60 bg-pink-500/20 text-pink-200"
                        : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    {ds.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Hidden Layer Activation</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "linear", label: "Linear (Flat)" },
                    { id: "relu", label: "ReLU (Folded)" },
                    { id: "tanh", label: "Tanh (Curved)" },
                  ] as const
                ).map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      setActivation(act.id);
                      resetWeights();
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      activation === act.id
                        ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-200"
                        : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Hidden Neurons</span>
                  <span className="font-bold text-pink-300">{hiddenUnits}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={8}
                  value={hiddenUnits}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setHiddenUnits(n);
                    resetWeights(n);
                  }}
                  className="mt-1.5 w-full accent-pink-400"
                />
              </label>
              <label className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Learning Rate</span>
                  <span className="font-bold text-emerald-300">{learningRate.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.04}
                  max={0.8}
                  step={0.02}
                  value={learningRate}
                  onChange={(e) => setLearningRate(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-400"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTraining((t) => !t)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-pink-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-pink-400"
              >
                {training ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {training ? "Pause Training" : "Train Net"}
              </button>
              <button
                type="button"
                onClick={() => stepEpochs(25)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-pink-500/40 bg-pink-500/15 px-3 py-2 text-xs font-semibold text-pink-200 hover:bg-pink-500/25"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step +25 Epochs
              </button>
              <button
                type="button"
                onClick={() => resetWeights()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Weights
              </button>
              <button
                type="button"
                onClick={() => selectDataset(datasetId)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                <Eraser className="h-3.5 w-3.5" />
                Reset Points
              </button>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-[11px] text-slate-300 flex items-start gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-pink-400 mt-0.5" />
              <span>
                Why depth matters: stacked <strong className="text-white">Linear</strong> layers can only draw one straight cut. Adding{" "}
                <strong className="text-emerald-300">ReLU</strong> or <strong className="text-emerald-300">Tanh</strong> lets each hidden neuron fold space along a ridge!
              </span>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="ml"
        factoryName="ML & Deep Learning Foundations"
        accentColor="#ec4899"
        tabId="nn-playground"
        challenges={challenges}
      />
    </div>
  );
}
