import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dna, Flame, Pause, Play, RefreshCw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;
const N_BEADS = 18;

type SolventEnv = "water" | "lipid" | "heat95";
type FoldPreset = "globular" | "pore" | "helix";

interface Bead {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hydrophobic: boolean;
}

const PRESET_PATTERNS: Record<FoldPreset, boolean[]> = {
  globular: [false, true, true, false, false, true, true, true, false, false, true, true, false, false, true, true, false, false],
  pore: [true, true, false, true, true, false, true, true, false, true, true, false, true, true, false, true, true, false],
  helix: [false, false, true, true, false, false, true, true, false, false, true, true, false, false, true, true, false, false],
};

function makeChain(pattern: boolean[]): Bead[] {
  const startX = 185;
  const step = 28;
  return pattern.map((hydrophobic, i) => ({
    x: startX + i * step,
    y: CANVAS_H / 2 + Math.sin(i * 0.7) * 26,
    vx: 0,
    vy: 0,
    hydrophobic,
  }));
}

export function ProteinFolderCanvasLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [env, setEnv] = useState<SolventEnv>("water");
  const [preset, setPreset] = useState<FoldPreset>("globular");
  const [running, setRunning] = useState(true);

  const [hud, setHud] = useState({
    corePackingPct: 50,
    radiusGyration: 96,
    hydrophobicCount: 10,
    mutatedOnce: false,
    packedInWater: false,
    invertedLipid: false,
    heatDenaturedMutant: false,
  });

  const simRef = useRef({
    beads: makeChain(PRESET_PATTERNS.globular),
    flags: {
      mutatedOnce: false,
      packedInWater: false,
      invertedLipid: false,
      heatDenaturedMutant: false,
    },
    lastHud: 0,
  });

  const cfgRef = useRef({ env, running, simSpeed });
  cfgRef.current = { env, running, simSpeed };

  const loadPreset = useCallback((p: FoldPreset) => {
    setPreset(p);
    simRef.current.beads = makeChain(PRESET_PATTERNS[p]);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const frame = (ts: number) => {
      const { env: curEnv, running: isRun, simSpeed: spd } = cfgRef.current;
      const s = simRef.current;
      const beads = s.beads;
      const cxCenter = CANVAS_W / 2;
      const cyCenter = CANVAS_H / 2;

      if (isRun) {
        const subSteps = 2;
        const stepDt = 0.45 * spd;
        const restLen = 30;

        for (let st = 0; st < subSteps; st++) {
          const fx = new Float64Array(beads.length);
          const fy = new Float64Array(beads.length);

          // Backbone peptide bonds
          for (let i = 0; i < beads.length - 1; i++) {
            const a = beads[i];
            const b = beads[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 1;
            const k = 0.34;
            const force = k * (dist - restLen);
            const ux = dx / dist;
            const uy = dy / dist;
            fx[i] += ux * force;
            fy[i] += uy * force;
            fx[i + 1] -= ux * force;
            fy[i + 1] -= uy * force;
          }

          // Pairwise hydrophobic attraction / steric repulsion
          for (let i = 0; i < beads.length; i++) {
            for (let j = i + 1; j < beads.length; j++) {
              const a = beads[i];
              const b = beads[j];
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dist = Math.hypot(dx, dy) || 1;
              const ux = dx / dist;
              const uy = dy / dist;

              if (dist < 26) {
                const rep = (26 - dist) * 0.45;
                fx[i] -= ux * rep;
                fy[i] -= uy * rep;
                fx[j] += ux * rep;
                fy[j] += uy * rep;
              } else if (curEnv === "water" && a.hydrophobic && b.hydrophobic && dist < 240) {
                const att = 0.045;
                fx[i] += ux * att;
                fy[i] += uy * att;
                fx[j] -= ux * att;
                fy[j] -= uy * att;
              } else if (curEnv === "lipid" && !a.hydrophobic && !b.hydrophobic && dist < 240) {
                // In lipid bilayer, hydrophilic beads cluster inward as a polar pore
                const att = 0.045;
                fx[i] += ux * att;
                fy[i] += uy * att;
                fx[j] -= ux * att;
                fy[j] -= uy * att;
              }
            }

            // Solvent boundary forces + thermal jitter
            const b = beads[i];
            const toCenterX = cxCenter - b.x;
            const toCenterY = cyCenter - b.y;
            if (curEnv === "water") {
              const radialPull = b.hydrophobic ? 0.015 : -0.004;
              fx[i] += toCenterX * radialPull;
              fy[i] += toCenterY * radialPull;
            } else if (curEnv === "lipid") {
              const radialPull = b.hydrophobic ? -0.008 : 0.018;
              fx[i] += toCenterX * radialPull;
              fy[i] += toCenterY * radialPull;
            } else {
              // Heat Denature 95C: strong thermal agitation breaks tertiary structure
              fx[i] += (Math.random() - 0.5) * 4.2 + toCenterX * 0.002;
              fy[i] += (Math.random() - 0.5) * 4.2 + toCenterY * 0.002;
            }

            const jitter = curEnv === "heat95" ? 0.9 : 0.14;
            b.vx = Math.max(-7, Math.min(7, (b.vx + fx[i] * stepDt + (Math.random() - 0.5) * jitter) * 0.88));
            b.vy = Math.max(-7, Math.min(7, (b.vy + fy[i] * stepDt + (Math.random() - 0.5) * jitter) * 0.88));
            b.x = Math.max(48, Math.min(CANVAS_W - 48, b.x + b.vx * stepDt));
            b.y = Math.max(48, Math.min(CANVAS_H - 48, b.y + b.vy * stepDt));
          }
        }
      }

      // Compute center of mass, radius of gyration, and core burial
      let comX = 0;
      let comY = 0;
      for (const b of beads) {
        comX += b.x;
        comY += b.y;
      }
      comX /= beads.length;
      comY /= beads.length;

      let rgSq = 0;
      let hydroInner = 0;
      let hydroTotal = 0;
      let nonHydroOuter = 0;
      let nonHydroTotal = 0;
      const avgDist =
        beads.reduce((acc, b) => acc + Math.hypot(b.x - comX, b.y - comY), 0) / beads.length || 1;

      for (const b of beads) {
        const d = Math.hypot(b.x - comX, b.y - comY);
        rgSq += d * d;
        if (b.hydrophobic) {
          hydroTotal += 1;
          if (d <= avgDist * 1.05) hydroInner += 1;
        } else {
          nonHydroTotal += 1;
          if (d >= avgDist * 0.85) nonHydroOuter += 1;
        }
      }
      const rg = Math.sqrt(rgSq / beads.length);
      const corePct =
        hydroTotal > 0 ? Math.round(((hydroInner + nonHydroOuter * 0.4) / (hydroTotal + nonHydroTotal * 0.4)) * 100) : 0;

      if (curEnv === "water" && corePct >= 68) s.flags.packedInWater = true;
      if (curEnv === "lipid" && nonHydroTotal >= 3 && rg > 45) s.flags.invertedLipid = true;
      if (curEnv === "heat95" && s.flags.mutatedOnce && rg >= 78) s.flags.heatDenaturedMutant = true;

      // Render canvas
      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.fillStyle = curEnv === "lipid" ? "#161224" : curEnv === "heat95" ? "#190a0d" : "#07101f";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Solvent hint label
        ctx.fillStyle = curEnv === "lipid" ? "#c4b5fd" : curEnv === "heat95" ? "#fca5a5" : "#7dd3fc";
        ctx.font = "bold 11px ui-sans-serif, system-ui";
        ctx.fillText(
          curEnv === "water"
            ? "WATER CYTOSOL: Hydrophobic (Amber) hides inside core"
            : curEnv === "lipid"
            ? "LIPID MEMBRANE: Hydrophobic (Amber) faces oily tails outward"
            : "95°C HEAT DENATURE: Thermal energy breaks tertiary packing",
          18,
          24
        );

        // Draw peptide backbone
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 4;
        ctx.beginPath();
        beads.forEach((b, idx) => {
          if (idx === 0) ctx.moveTo(b.x, b.y);
          else ctx.lineTo(b.x, b.y);
        });
        ctx.stroke();

        // Draw beads
        beads.forEach((b, idx) => {
          ctx.beginPath();
          ctx.arc(b.x, b.y, 12.5, 0, Math.PI * 2);
          ctx.fillStyle = b.hydrophobic ? "#f59e0b" : "#38bdf8";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#090d16";
          ctx.stroke();
          ctx.fillStyle = "#090d16";
          ctx.font = "bold 9px ui-sans-serif, system-ui";
          ctx.fillText(b.hydrophobic ? "H" : "P", b.x - 3.5, b.y + 3);
          if (idx === 0) {
            ctx.fillStyle = "#94a3b8";
            ctx.font = "9px ui-sans-serif, system-ui";
            ctx.fillText("N", b.x - 18, b.y + 3);
          }
        });
      }

      if (ts - s.lastHud > 120) {
        s.lastHud = ts;
        setHud({
          corePackingPct: corePct,
          radiusGyration: Math.round(rg),
          hydrophobicCount: hydroTotal,
          mutatedOnce: s.flags.mutatedOnce,
          packedInWater: s.flags.packedInWater,
          invertedLipid: s.flags.invertedLipid,
          heatDenaturedMutant: s.flags.heatDenaturedMutant,
        });
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleBeadTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    let closest = -1;
    let bestD = 26;
    simRef.current.beads.forEach((b, idx) => {
      const d = Math.hypot(b.x - cx, b.y - cy);
      if (d < bestD) {
        bestD = d;
        closest = idx;
      }
    });
    if (closest >= 0) {
      simRef.current.beads[closest].hydrophobic = !simRef.current.beads[closest].hydrophobic;
      simRef.current.flags.mutatedOnce = true;
    }
  };

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "bc-fold-core",
        title: "Drive Hydrophobic Collapse",
        hint: "Let a chain fold in Water Cytosol until Core Packing reaches ≥ 68%.",
        achieved: hud.packedInWater,
      },
      {
        id: "bc-fold-invert",
        title: "Invert Inside a Lipid Membrane",
        hint: "Switch environment to Lipid Membrane and watch Amber hydrophobic beads turn outward.",
        achieved: hud.invertedLipid,
      },
      {
        id: "bc-fold-denature",
        title: "Mutate & Heat-Denature",
        hint: "Tap any bead on canvas to flip H↔P, then switch to Heat Denature 95°C to unfold the chain.",
        achieved: hud.heatDenaturedMutant,
      },
    ],
    [hud]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-300">
              <Dna className="h-4 w-4" />
              2D Hydrophobic Protein-Folder Toy
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Tap any amino-acid bead (Amber = Hydrophobic H, Blue = Polar P) to mutate it and watch folding invert between water and lipid membranes.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
          <div className="xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#07101f]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
                onPointerDown={handleBeadTap}
                className="block h-auto w-full cursor-pointer touch-none"
              />
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Core Packing</div>
                <div className="text-lg font-bold text-amber-300">{hud.corePackingPct}%</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Radius of Gyration</div>
                <div className="text-lg font-bold text-sky-300">{hud.radiusGyration} px</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Residues (H / P)</div>
                <div className="text-lg font-bold text-white">
                  {hud.hydrophobicCount}H / {N_BEADS - hud.hydrophobicCount}P
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">State</div>
                <div className="text-xs font-bold text-emerald-300 mt-1">
                  {env === "heat95" ? "Heat Unfolding" : env === "lipid" ? "Inside-Out Pore" : "Native Collapse"}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Solvent Environment</div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 xl:grid-cols-1">
                {(
                  [
                    { id: "water", label: "Water (Cytosol)" },
                    { id: "lipid", label: "Lipid Membrane" },
                    { id: "heat95", label: "Heat Denature 95°C" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEnv(item.id)}
                    className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition ${
                      env === item.id
                        ? item.id === "heat95"
                          ? "border-rose-500/60 bg-rose-500/20 text-rose-200"
                          : "border-violet-500/60 bg-violet-500/20 text-violet-200"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:text-white"
                    }`}
                  >
                    {item.id === "heat95" && <Flame className="mr-1.5 inline h-3.5 w-3.5 text-rose-400" />}
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sequence Preset</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "globular", label: "Globular" },
                    { id: "pore", label: "Pore" },
                    { id: "helix", label: "Helix" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadPreset(p.id)}
                    className={`min-h-[36px] rounded-xl border px-2 py-1.5 text-xs font-semibold transition ${
                      preset === p.id
                        ? "border-sky-500/55 bg-sky-500/20 text-sky-200"
                        : "border-slate-800 bg-slate-950 text-slate-300 hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                onClick={() => loadPreset(preset)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Chain
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="biochem"
        factoryName="Biochemistry & Molecular Medicine"
        accentColor="#8b5cf6"
        tabId="fold-lab"
        challenges={challenges}
      />
    </div>
  );
}
