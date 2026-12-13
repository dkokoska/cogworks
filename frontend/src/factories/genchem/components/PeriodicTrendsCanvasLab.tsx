import { useEffect, useMemo, useRef, useState } from "react";
import { Atom } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 420;

interface ElementSpec {
  z: number;
  sym: string;
  name: string;
  group: number;
  period: number;
  radiusPm: number;
  en: number; // Pauling electronegativity (0 if noble gas)
  ieEv: number; // 1st ionization energy eV
  shells: number[];
  family: string;
  color: string;
  orgoRole: string;
}

const ELEMENTS: ElementSpec[] = [
  { z: 1, sym: "H", name: "Hydrogen", group: 1, period: 1, radiusPm: 53, en: 2.20, ieEv: 13.6, shells: [1], family: "Nonmetal", color: "#38bdf8", orgoRole: "Acid-base proton donor/acceptor & backbone stabilizer." },
  { z: 2, sym: "He", name: "Helium", group: 18, period: 1, radiusPm: 31, en: 0, ieEv: 24.6, shells: [2], family: "Noble Gas", color: "#a855f7", orgoRole: "Closed 1s² shell — highest ionization resistance." },
  { z: 3, sym: "Li", name: "Lithium", group: 1, period: 2, radiusPm: 167, en: 0.98, ieEv: 5.39, shells: [2, 1], family: "Alkali Metal", color: "#f97316", orgoRole: "Tiny polar cation stabilizing organolithium nucleophiles." },
  { z: 6, sym: "C", name: "Carbon", group: 14, period: 2, radiusPm: 67, en: 2.55, ieEv: 11.26, shells: [2, 4], family: "Backbone", color: "#94a3b8", orgoRole: "4 valence bonds — builds chains, rings & chiral scaffolds." },
  { z: 7, sym: "N", name: "Nitrogen", group: 15, period: 2, radiusPm: 56, en: 3.04, ieEv: 14.53, shells: [2, 5], family: "Heteroatom", color: "#6366f1", orgoRole: "1 lone pair makes amines nucleophilic bases & peptide bridges." },
  { z: 8, sym: "O", name: "Oxygen", group: 16, period: 2, radiusPm: 48, en: 3.44, ieEv: 13.62, shells: [2, 6], family: "Chalcogen", color: "#ef4444", orgoRole: "Tight compact 2p shell — intense electronegativity & H-bonds." },
  { z: 9, sym: "F", name: "Fluorine", group: 17, period: 2, radiusPm: 42, en: 3.98, ieEv: 17.42, shells: [2, 7], family: "Halogen", color: "#eab308", orgoRole: "Highest EN element (3.98): pulls σ-bonds tightly (inductive ARIO!)." },
  { z: 10, sym: "Ne", name: "Neon", group: 18, period: 2, radiusPm: 38, en: 0, ieEv: 21.56, shells: [2, 8], family: "Noble Gas", color: "#a855f7", orgoRole: "Full valence octet — chemically inert." },
  { z: 11, sym: "Na", name: "Sodium", group: 1, period: 3, radiusPm: 190, en: 0.93, ieEv: 5.14, shells: [2, 8, 1], family: "Alkali Metal", color: "#f97316", orgoRole: "Readily sheds lone 3s electron -> spectator Na⁺ in aqueous labs." },
  { z: 15, sym: "P", name: "Phosphorus", group: 15, period: 3, radiusPm: 98, en: 2.19, ieEv: 10.49, shells: [2, 8, 5], family: "Pnictogen", color: "#fb923c", orgoRole: "Larger 3p orbitals build ATP phosphoanhydrides & Wittig reagents." },
  { z: 16, sym: "S", name: "Sulfur", group: 16, period: 3, radiusPm: 88, en: 2.58, ieEv: 10.36, shells: [2, 8, 6], family: "Chalcogen", color: "#facc15", orgoRole: "Huge squishy 3p shell beats O at stabilizing RS⁻ (thiols > alcohols!)." },
  { z: 17, sym: "Cl", name: "Chlorine", group: 17, period: 3, radiusPm: 79, en: 3.16, ieEv: 12.97, shells: [2, 8, 7], family: "Halogen", color: "#22c55e", orgoRole: "Clean leaving group Cl⁻ in SN2/E2 substitutions." },
  { z: 35, sym: "Br", name: "Bromine", group: 17, period: 4, radiusPm: 94, en: 2.96, ieEv: 11.81, shells: [2, 8, 18, 7], family: "Halogen", color: "#f43f5e", orgoRole: "Diffuse 4p cloud -> super-polarizable weak base & elite leaving group." },
  { z: 36, sym: "Kr", name: "Krypton", group: 18, period: 4, radiusPm: 88, en: 3.00, ieEv: 14.00, shells: [2, 8, 18, 8], family: "Noble Gas", color: "#a855f7", orgoRole: "4th shell valence — tiny ionization gap allows KrF₂ under extreme pull." },
];

export function PeriodicTrendsCanvasLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { simSpeed } = useLearningMode();

  const [selectedZ, setSelectedZ] = useState(8); // Start on Oxygen
  const [compareZ, setCompareZ] = useState(16); // Compare against Sulfur (Orgo ARIO!)
  const [angleOff, setAngleOff] = useState(0);
  const [seen, setSeen] = useState({ halogen: false, alkali: false, pairOrS: false });

  const primary = ELEMENTS.find((e) => e.z === selectedZ) || ELEMENTS[5];
  const partner = ELEMENTS.find((e) => e.z === compareZ) || ELEMENTS[10];

  useEffect(() => {
    if (primary.family === "Halogen") setSeen((s) => (s.halogen ? s : { ...s, halogen: true }));
    if (primary.family === "Alkali Metal") setSeen((s) => (s.alkali ? s : { ...s, alkali: true }));
    if ((primary.z === 8 && partner.z === 16) || (primary.z === 16 && partner.z === 8)) {
      setSeen((s) => (s.pairOrS ? s : { ...s, pairOrS: true }));
    }
  }, [primary, partner]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAngleOff((a) => (a + dt * 0.9 * simSpeed) % (Math.PI * 2));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [simSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const drawAtom = (el: ElementSpec, cx: number, cy: number, titleTag: string) => {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${titleTag}: ${el.name} (Z=${el.z})`, cx, 32);

      // Nucleus glow proportional to charge
      const maxR = Math.min(138, 40 + el.radiusPm * 0.52);
      const ringCount = el.shells.length;

      for (let sIdx = 0; sIdx < ringCount; sIdx++) {
        const r = 28 + ((sIdx + 1) / ringCount) * (maxR - 22);
        const isValence = sIdx === ringCount - 1;
        ctx.strokeStyle = isValence ? el.color : "rgba(148, 163, 184, 0.25)";
        ctx.lineWidth = isValence ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        const eCount = el.shells[sIdx];
        for (let k = 0; k < eCount; k++) {
          const theta = (k / eCount) * Math.PI * 2 + angleOff * (sIdx % 2 === 0 ? 1 : -0.7);
          const ex = cx + Math.cos(theta) * r;
          const ey = cy + Math.sin(theta) * r;
          ctx.fillStyle = isValence ? "#fde047" : "#64748b";
          ctx.beginPath();
          ctx.arc(ex, ey, isValence ? 4.2 : 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Nucleus
      ctx.fillStyle = el.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#060b16";
      ctx.font = "bold 12px Inter, sans-serif";
      ctx.fillText(el.sym, cx, cy + 4);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "11px ui-monospace, monospace";
      ctx.fillText(`Shells [${el.shells.join("·")}] · Radius ${el.radiusPm} pm`, cx, CANVAS_H - 36);
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(`EN ${el.en || "—"} · 1st IE ${el.ieEv} eV`, cx, CANVAS_H - 18);
    };

    drawAtom(primary, CANVAS_W * 0.28, CANVAS_H * 0.48, "PRIMARY ELEMENT");
    drawAtom(partner, CANVAS_W * 0.72, CANVAS_H * 0.48, "COMPARE ATOM");

    // Center trend divider
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CANVAS_W * 0.5, 48);
    ctx.lineTo(CANVAS_W * 0.5, CANVAS_H - 48);
    ctx.stroke();
    ctx.textAlign = "left";
  }, [primary, partner, angleOff]);

  const radiusRatio = useMemo(() => Number((partner.radiusPm / Math.max(1, primary.radiusPm)).toFixed(2)), [primary, partner]);

  const challenges: PlayChallengeItem[] = [
    {
      id: "pt-o-vs-s",
      title: "Compare Oxygen (O) vs Sulfur (S) Cloud Size",
      hint: "Set Primary = O (48 pm) and Compare = S (88 pm) to see why Sulfur spreads anion charge cleanly!",
      achieved: seen.pairOrS,
    },
    {
      id: "pt-halogen",
      title: "Inspect Peak Electronegativity (F / Cl / Br)",
      hint: "Select Fluorine or another Halogen to compare tight valence pull vs diffuse shells.",
      achieved: seen.halogen,
    },
    {
      id: "pt-alkali",
      title: "Inspect Giant Loose Alkali Shell (Li / Na)",
      hint: "Select Lithium or Sodium to see its solitary exposed valence electron and low IE (~5 eV).",
      achieved: seen.alkali,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Atom className="h-3.5 w-3.5" />
              <span>Periodic Trends, Valence Shells &amp; Polarizability</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Watch shells grow down a column (`O → S` &amp; `F → Cl → Br`) while electronegativity climbs across right!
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
                <div className="text-[10px] uppercase text-slate-400">Valence Electrons</div>
                <div className="font-mono text-lg font-bold text-yellow-300">{primary.shells[primary.shells.length - 1]} e⁻</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
                <div className="text-[10px] uppercase text-slate-400">Radius Ratio (B/A)</div>
                <div className="font-mono text-lg font-bold text-sky-300">{radiusRatio}×</div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs">
              <div className="text-[11px] font-semibold text-slate-300">Pick Primary Atom (Left):</div>
              <div className="flex flex-wrap gap-1">
                {ELEMENTS.map((e) => (
                  <button
                    key={e.z}
                    onClick={() => setSelectedZ(e.z)}
                    className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-bold transition ${
                      selectedZ === e.z
                        ? "border-sky-400 bg-sky-500/20 text-sky-200"
                        : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    {e.sym}
                  </button>
                ))}
              </div>

              <div className="text-[11px] font-semibold text-slate-300 pt-1">Compare Against (Right):</div>
              <div className="flex flex-wrap gap-1">
                {ELEMENTS.map((e) => (
                  <button
                    key={`cmp-${e.z}`}
                    onClick={() => setCompareZ(e.z)}
                    className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-bold transition ${
                      compareZ === e.z
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    {e.sym}
                  </button>
                ))}
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5 text-[11px] text-slate-300">
                <strong className="text-sky-300">{primary.name} ({primary.family}):</strong> {primary.orgoRole}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="genchem"
        factoryName="General & Physical Chemistry"
        accentColor="#0ea5e9"
        tabId="periodic-lab"
        challenges={challenges}
        bridges={[
          {
            label: "Organic Chemistry: ARIO Stability & Resonance Stepper",
            factoryId: "orgo",
            tab: "overview",
            note: "Apply Atom Size (O vs S) and Electronegativity (F/N/O) straight inside Organic Acid-Base rankings!",
          },
        ]}
      />
    </div>
  );
}
