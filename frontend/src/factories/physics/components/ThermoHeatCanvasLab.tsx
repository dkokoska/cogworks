import { useEffect, useMemo, useRef, useState } from "react";
import { Flame, RotateCcw } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 420;
const SEGMENTS = 36;

interface MaterialSpec {
  id: string;
  name: string;
  k: number; // W/(m*K)
  alphaRel: number; // normalized stable diffusion step multiplier
  note: string;
}

const MATERIALS: MaterialSpec[] = [
  { id: "copper", name: "Copper", k: 401, alphaRel: 0.44, note: "401 W/m·K — spreads stove hotspots fast." },
  { id: "aluminum", name: "Aluminum", k: 237, alphaRel: 0.34, note: "237 W/m·K — lightweight CPU heat-sink core." },
  { id: "iron", name: "Cast Iron", k: 55, alphaRel: 0.12, note: "55 W/m·K — modest k, huge heat reservoir." },
  { id: "steel", name: "Stainless Steel", k: 16, alphaRel: 0.036, note: "16 W/m·K — 25× slower than Copper!" },
  { id: "wood", name: "Oak Wood", k: 0.15, alphaRel: 0.004, note: "0.15 W/m·K — keeps pot handles cool." },
];

function tempColor(t: number, tCold: number, tHot: number): string {
  const u = Math.max(0, Math.min(1, (t - tCold) / Math.max(1, tHot - tCold)));
  if (u < 0.25) {
    const f = u / 0.25;
    return `rgb(${Math.round(30 + f * 50)}, ${Math.round(58 + f * 55)}, ${Math.round(138 + f * 52)})`;
  }
  if (u < 0.6) {
    const f = (u - 0.25) / 0.35;
    return `rgb(${Math.round(80 + f * 155)}, ${Math.round(113 - f * 20)}, ${Math.round(190 - f * 145)})`;
  }
  const f = (u - 0.6) / 0.4;
  return `rgb(${Math.round(235 + f * 20)}, ${Math.round(93 + f * 135)}, ${Math.round(45 + f * 75)})`;
}

export function ThermoHeatCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { simSpeed } = useLearningMode();

  const [hotC, setHotC] = useState(300);
  const [coldC, setColdC] = useState(25);
  const [selectedMatId, setSelectedMatId] = useState("copper");
  const [tickCount, setTickCount] = useState(0);
  const [seen, setSeen] = useState({ ranRace: false, carnotHigh: false, steelInspected: false });

  const barsRef = useRef<number[][]>(MATERIALS.map(() => new Array(SEGMENTS).fill(25)));

  const resetBars = (nextCold = coldC) => {
    barsRef.current = MATERIALS.map(() => {
      const arr = new Array(SEGMENTS).fill(nextCold);
      arr[0] = hotC;
      return arr;
    });
    setTickCount(0);
  };

  useEffect(() => {
    if (hotC >= 400) setSeen((s) => (s.carnotHigh ? s : { ...s, carnotHigh: true }));
  }, [hotC]);

  useEffect(() => {
    if (selectedMatId === "steel" || selectedMatId === "wood") {
      setSeen((s) => (s.steelInspected ? s : { ...s, steelInspected: true }));
    }
  }, [selectedMatId]);

  useEffect(() => {
    if (tickCount >= 60) {
      setSeen((s) => (s.ranRace ? s : { ...s, ranRace: true }));
    }
  }, [tickCount]);

  useEffect(() => {
    let raf = 0;
    const step = () => {
      const substeps = Math.max(1, Math.round(simSpeed * 2));
      for (let s = 0; s < substeps; s++) {
        for (let m = 0; m < MATERIALS.length; m++) {
          const arr = barsRef.current[m];
          const next = [...arr];
          next[0] = hotC;
          next[SEGMENTS - 1] = coldC;
          const alpha = MATERIALS[m].alphaRel;
          for (let i = 1; i < SEGMENTS - 1; i++) {
            next[i] = arr[i] + alpha * (arr[i - 1] - 2 * arr[i] + arr[i + 1]);
          }
          barsRef.current[m] = next;
        }
      }
      setTickCount((c) => c + 1);

      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        const padL = 152;
        const padR = 78;
        const barW = CANVAS_W - padL - padR;
        const segW = barW / SEGMENTS;
        const startY = 58;
        const rowStep = 68;
        const barH = 34;

        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 11px Inter, sans-serif";
        ctx.fillText(`HOT SOURCE (${hotC}°C)`, padL, 28);
        ctx.fillText(`COLD SINK (${coldC}°C)`, padL + barW - 102, 28);

        for (let m = 0; m < MATERIALS.length; m++) {
          const mat = MATERIALS[m];
          const arr = barsRef.current[m];
          const y = startY + m * rowStep;
          const isSel = mat.id === selectedMatId;

          ctx.fillStyle = isSel ? "#fde047" : "#e2e8f0";
          ctx.font = "bold 12px Inter, sans-serif";
          ctx.fillText(mat.name, 16, y + 14);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "10.5px ui-monospace, monospace";
          ctx.fillText(`k = ${mat.k} W/mK`, 16, y + 29);

          for (let i = 0; i < SEGMENTS; i++) {
            ctx.fillStyle = tempColor(arr[i], coldC, hotC);
            ctx.fillRect(padL + i * segW, y, Math.ceil(segW) + 0.5, barH);
          }

          ctx.strokeStyle = isSel ? "#eab308" : "#334155";
          ctx.lineWidth = isSel ? 2 : 1;
          ctx.strokeRect(padL, y, barW, barH);

          const midT = arr[Math.floor(SEGMENTS / 2)] || coldC;
          ctx.fillStyle = "#f8fafc";
          ctx.font = "bold 11.5px ui-monospace, monospace";
          ctx.fillText(`${midT.toFixed(0)}°C`, padL + barW + 12, y + 21);
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [hotC, coldC, selectedMatId, simSpeed]);

  const selectedMat = MATERIALS.find((m) => m.id === selectedMatId) || MATERIALS[0];
  const stats = useMemo(() => {
    const dT = Math.max(1, hotC - coldC);
    const fluxKw = (selectedMat.k * dT) / 0.25 / 1000;
    const carnotPct = (1 - (coldC + 273.15) / (hotC + 273.15)) * 100;
    return {
      fluxKw: Number.isFinite(fluxKw) ? fluxKw : 0,
      carnotPct: Number.isFinite(carnotPct) ? Math.max(0, carnotPct) : 0,
    };
  }, [selectedMat, hotC, coldC]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "thermo-race",
      title: "Compare Conductor vs Insulator Waves",
      hint: "Let the bars diffuse side-by-side and compare Copper's mid-bar °C against Wood.",
      achieved: seen.ranRace,
    },
    {
      id: "thermo-steel",
      title: "Inspect Low-k Cladding (Steel / Wood)",
      hint: "Select Stainless Steel or Wood below to inspect its Fourier flux vs Copper.",
      achieved: seen.steelInspected,
    },
    {
      id: "thermo-carnot",
      title: "Push Carnot Bound Past 55%",
      hint: "Raise Hot Bath ≥ 400°C to watch theoretical engine ceiling climb via η = 1 − Tc/Th.",
      achieved: seen.carnotHigh,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-300">
              <Flame className="h-3.5 w-3.5" />
              <span>1D Fourier Heat Race &amp; Carnot Ceiling</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Compare how fast heat diffuses down equal 25 cm bars—and check max reversible engine efficiency in Kelvin.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <canvas
              ref={canvasRef}
              className="w-full rounded-xl border border-slate-800 bg-[#060b16]"
              style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
            />
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Fourier Flux (25cm)</div>
                <div className="font-mono text-lg font-bold text-orange-300">{stats.fluxKw.toFixed(1)} kW/m²</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Carnot Max η</div>
                <div className="font-mono text-lg font-bold text-yellow-300">{stats.carnotPct.toFixed(1)}%</div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Hot Bath (T_hot)</span>
                  <span className="font-mono text-orange-300">{hotC}°C ({Math.round(hotC + 273)} K)</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={450}
                  step={10}
                  value={hotC}
                  onChange={(e) => setHotC(Number(e.target.value))}
                  className="w-full accent-orange-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>Cold Sink (T_cold)</span>
                  <span className="font-mono text-sky-300">{coldC}°C ({Math.round(coldC + 273)} K)</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={5}
                  value={coldC}
                  onChange={(e) => setColdC(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {MATERIALS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMatId(m.id)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                      selectedMatId === m.id
                        ? "border-yellow-400/60 bg-yellow-500/20 text-yellow-200"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">{selectedMat.note}</p>

              <button
                onClick={() => resetBars()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-semibold text-slate-200 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Cold Bars &amp; Re-Race
              </button>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="physics"
        factoryName="Classical Physics & Thermodynamics"
        accentColor="#f97316"
        tabId="thermo-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Kitchen Chemistry: 2D Steak Sear & Pan Diffusion",
            factoryId: "culinary",
            tab: "steak-lab",
            note: "See Copper vs Cast Iron heat diffusivity cook real steaks without stalling at 100°C steam!",
          },
        ]}
      />
    </div>
  );
}
