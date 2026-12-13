import { useEffect, useRef, useState } from "react";
import { Flame, Play, RotateCcw, StepForward } from "lucide-react";

type Residue = "H" | "P";

interface PresetSeq {
  id: string;
  label: string;
  seq: Residue[];
  note: string;
}

const PRESETS: PresetSeq[] = [
  {
    id: "globular",
    label: "Globular Core (HPPHPHHPHHPPHHPH)",
    seq: ["H", "P", "P", "H", "P", "H", "H", "P", "H", "H", "P", "P", "H", "H", "P", "H"],
    note: "Alternating hydrophobic blocks pack into a compact 4x4 core.",
  },
  {
    id: "hairpin",
    label: "Beta-Hairpin Zipper (HHHHPPPPPPPHHHHH)",
    seq: ["H", "H", "H", "H", "P", "P", "P", "P", "P", "P", "P", "H", "H", "H", "H", "H"],
    note: "Polars form a flexible loop turn while H-strands zip side by side.",
  },
  {
    id: "trap",
    label: "Frustrated Chain (HPHPHPHPHPHPHPHP)",
    seq: ["H", "P", "H", "P", "H", "P", "H", "P", "H", "P", "H", "P", "H", "P", "H", "P"],
    note: "Parity checkerboards resist tight cores—many competing shallow minima.",
  },
];

type Pt = [number, number];

function straightChain(len: number): Pt[] {
  return Array.from({ length: len }, (_, i) => [i, 0]);
}

function scoreHpEnergy(coords: Pt[], seq: Residue[]): { energy: number; contacts: [number, number][] } {
  const occupied = new Map<string, number>();
  coords.forEach(([x, y], idx) => occupied.set(`${x},${y}`, idx));
  const contacts: [number, number][] = [];
  for (let i = 0; i < coords.length; i++) {
    if (seq[i] !== "H") continue;
    const [x, y] = coords[i];
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
    ]) {
      const j = occupied.get(`${x + dx},${y + dy}`);
      if (j !== undefined && Math.abs(j - i) > 1 && seq[j] === "H") {
        contacts.push([i, j]);
      }
    }
  }
  return { energy: -contacts.length, contacts };
}

function tryPivotMove(coords: Pt[], rng: () => number): Pt[] | null {
  const n = coords.length;
  if (n < 4) return null;
  const pivot = 1 + Math.floor(rng() * (n - 2));
  const rotateTail = rng() < 0.5;
  const dir = rng() < 0.5 ? 1 : -1; // +90 or -90 deg
  const [px, py] = coords[pivot];

  const next: Pt[] = coords.map(([x, y], idx) => {
    const move = rotateTail ? idx > pivot : idx < pivot;
    if (!move) return [x, y];
    const rx = x - px;
    const ry = y - py;
    return dir === 1 ? [px - ry, py + rx] : [px + ry, py - rx];
  });

  const seen = new Set<string>();
  for (const [x, y] of next) {
    const key = `${x},${y}`;
    if (seen.has(key)) return null; // self-avoiding collision
    seen.add(key);
  }
  return next;
}

export function ProteinFoldingVisualizerLab() {
  const [seq, setSeq] = useState<Residue[]>(PRESETS[0].seq);
  const [coords, setCoords] = useState<Pt[]>(() => straightChain(PRESETS[0].seq.length));
  const [temp, setTemp] = useState(0.55);
  const [energyTrace, setEnergyTrace] = useState<number[]>([0]);
  const [bestEnergy, setBestEnergy] = useState(0);
  const [acceptedSteps, setAcceptedSteps] = useState(0);

  const funnelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const score = scoreHpEnergy(coords, seq);

  const applyPreset = (p: PresetSeq) => {
    setSeq(p.seq);
    setCoords(straightChain(p.seq.length));
    setEnergyTrace([0]);
    setBestEnergy(0);
    setAcceptedSteps(0);
  };

  const resetChain = () => {
    setCoords(straightChain(seq.length));
    setEnergyTrace([0]);
    setBestEnergy(0);
    setAcceptedSteps(0);
  };

  const runSteps = (iterations: number) => {
    let curCoords = coords;
    let curEnergy = scoreHpEnergy(curCoords, seq).energy;
    let bestC = curCoords;
    let bestE = Math.min(bestEnergy, curEnergy);
    const trace = [...energyTrace];
    let acc = acceptedSteps;

    for (let k = 0; k < iterations; k++) {
      const candidate = tryPivotMove(curCoords, Math.random);
      if (!candidate) continue;
      const candE = scoreHpEnergy(candidate, seq).energy;
      const dE = candE - curEnergy;
      if (dE <= 0 || Math.random() < Math.exp(-dE / Math.max(0.08, temp))) {
        curCoords = candidate;
        curEnergy = candE;
        acc += 1;
        trace.push(candE);
        if (candE <= bestE) {
          bestE = candE;
          bestC = candidate;
        }
      }
    }

    setCoords(iterations > 1 ? bestC : curCoords);
    setBestEnergy(bestE);
    setAcceptedSteps(acc);
    setEnergyTrace(trace.slice(-90));
  };

  useEffect(() => {
    const cv = funnelCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 520;
    const H = 220;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, W, H);

    const pad = { l: 42, r: 16, t: 22, b: 30 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;
    const minE = Math.min(-9, bestEnergy - 1);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    for (let e = 0; e >= minE; e -= 2) {
      const y = pad.t + ((0 - e) / Math.abs(minE)) * ih;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.font = "10px monospace";
      ctx.fillText(`${e}`, 12, y + 3);
    }

    if (energyTrace.length >= 2) {
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      energyTrace.forEach((e, idx) => {
        const x = pad.l + (idx / Math.max(1, energyTrace.length - 1)) * iw;
        const y = pad.t + ((0 - e) / Math.abs(minE)) * ih;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText("Energy E = -H..H contacts", pad.l, 14);
    ctx.fillText(`Accepted moves (${energyTrace.length})`, pad.l, H - 8);
  }, [energyTrace, bestEnergy]);

  // Compute centered SVG coordinates for lattice
  const xs = coords.map((p) => p[0]);
  const ys = coords.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(5, maxX - minX + 2);
  const spanY = Math.max(5, maxY - minY + 2);
  const cell = Math.min(34, Math.floor(330 / Math.max(spanX, spanY)));
  const offX = 190 - ((minX + maxX) / 2) * cell;
  const offY = 155 - ((minY + maxY) / 2) * cell;
  const toSvg = (pt: Pt): [number, number] => [offX + pt[0] * cell, offY + pt[1] * cell];

  return (
    <div className="space-y-5" data-folding-lab="true">
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 2D HP Lattice */}
        <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/80 p-4 lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-white">2D HP Lattice Folding Arena</div>
              <div className="text-[11px] text-slate-400">
                Amber = Hydrophobic (H) · Cyan = Polar (P) · Dashed green = stabilizing H–H core contact
              </div>
            </div>
            <div
              data-folding-energy="true"
              className="rounded-full border border-emerald-500/45 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-300"
            >
              E = {score.energy} ({score.contacts.length} H–H)
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#060b14] p-2">
            <svg viewBox="0 0 380 310" className="mx-auto w-full max-w-[440px] select-none">
              {/* H-H contacts */}
              {score.contacts.map(([i, j]) => {
                const [x1, y1] = toSvg(coords[i]);
                const [x2, y2] = toSvg(coords[j]);
                return (
                  <line
                    key={`hh-${i}-${j}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#34d399"
                    strokeWidth={3}
                    strokeDasharray="4 3"
                  />
                );
              })}
              {/* Peptide backbone */}
              <polyline
                fill="none"
                stroke="#64748b"
                strokeWidth={3}
                points={coords.map((pt) => toSvg(pt).join(",")).join(" ")}
              />
              {/* Residues */}
              {coords.map((pt, idx) => {
                const [sx, sy] = toSvg(pt);
                const isH = seq[idx] === "H";
                return (
                  <g
                    key={idx}
                    className="cursor-pointer"
                    onClick={() => setSeq((prev) => prev.map((r, i) => (i === idx ? (r === "H" ? "P" : "H") : r)))}
                  >
                    <circle
                      cx={sx}
                      cy={sy}
                      r={Math.max(9, cell * 0.32)}
                      fill={isH ? "#f59e0b" : "#22d3ee"}
                      stroke="#090d16"
                      strokeWidth={2}
                    />
                    <text x={sx} y={sy + 3.5} textAnchor="middle" fill="#090d16" fontSize={9.5} fontWeight={800}>
                      {seq[idx]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-folding-anneal-btn="true"
              onClick={() => runSteps(220)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Play className="h-3.5 w-3.5" />
              Run Annealing Fold (220 moves)
            </button>
            <button
              type="button"
              onClick={() => runSteps(25)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
            >
              <StepForward className="h-3.5 w-3.5" />
              Nudge 25 Moves
            </button>
            <button
              type="button"
              onClick={resetChain}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Unfold
            </button>
          </div>
        </div>

        {/* Energy Funnel & Temperature */}
        <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-4 lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-white">Folding Energy Funnel Trajectory</div>
              <div className="text-[11px] text-slate-400">
                Click any bead on the chain to flip H/P and watch the folding core reorganize
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
              <Flame className="h-3 w-3" />
              Best E = {bestEnergy}
            </span>
          </div>

          <canvas ref={funnelCanvasRef} width={520} height={220} className="w-full rounded-xl border border-slate-800" />

          <div>
            <label className="mb-1 flex items-center justify-between text-xs text-slate-300">
              <span>Thermal Temperature T (Boltzmann Exploration vs Greedy Lock-In)</span>
              <span className="font-mono font-bold text-amber-300">T = {temp.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0.15}
              max={2.4}
              step={0.05}
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] text-slate-400">Current E</div>
              <div className="font-bold text-emerald-300">{score.energy}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] text-slate-400">H Count</div>
              <div className="font-bold text-amber-300">{seq.filter((r) => r === "H").length} / 16</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
              <div className="text-[10px] text-slate-400">Accepted</div>
              <div className="font-bold text-cyan-300">{acceptedSteps}</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-300">
            <strong>Takeaway:</strong> Hydrophobic collapse funnels the chain rapidly toward buried H cores, avoiding Levinthal's blind-search curse—unless a cold quench traps the chain inside a local energy pocket.
          </div>
        </div>
      </div>
    </div>
  );
}
