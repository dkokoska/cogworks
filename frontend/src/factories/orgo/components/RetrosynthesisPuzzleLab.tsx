import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, FlaskConical, RotateCcw, Sparkles } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";

const CANVAS_W = 860;
const CANVAS_H = 360;

type MolShape = "1-bromobutane" | "1-butanol" | "cyclohexene" | "trans-dibromo" | "1-pentene" | "1-pentanol" | "2-pentanol" | "bromocyclohexane" | "cyclohexanol";

interface TargetSpec {
  id: string;
  title: string;
  startLabel: string;
  targetLabel: string;
  startShape: MolShape;
  targetShape: MolShape;
  stepsRequired: { reagent: string; resultShape: MolShape; intermediateLabel: string; note: string }[];
  wrongFeedback: Record<string, string>;
}

const REAGENT_SHELF = [
  "NaOH / DMSO (SN2)",
  "Br₂ / CCl₄ (Anti)",
  "BH₃·THF; H₂O₂/NaOH",
  "t-BuOK / Δ (E2)",
  "H₃O⁺ / H₂O (Markovnikov)",
] as const;

const TARGETS: TargetSpec[] = [
  {
    id: "t1-sn2",
    title: "1-Bromobutane → 1-Butanol",
    startLabel: "1-Bromobutane",
    targetLabel: "1-Butanol",
    startShape: "1-bromobutane",
    targetShape: "1-butanol",
    stepsRequired: [
      {
        reagent: "NaOH / DMSO (SN2)",
        resultShape: "1-butanol",
        intermediateLabel: "1-Butanol",
        note: "Polar aprotic DMSO leaves OH⁻ unshielded for a clean 1-step backside SN2 attack!",
      },
    ],
    wrongFeedback: {
      "t-BuOK / Δ (E2)": "Bulky t-BuOK strips a β-proton instead of substituting, forming 1-butene.",
      "Br₂ / CCl₄ (Anti)": "Br₂ needs an alkene π-bond; saturated 1-bromobutane won't react here.",
    },
  },
  {
    id: "t2-anti",
    title: "Cyclohexene → trans-1,2-Dibromocyclohexane",
    startLabel: "Cyclohexene",
    targetLabel: "trans-1,2-Dibromocyclohexane",
    startShape: "cyclohexene",
    targetShape: "trans-dibromo",
    stepsRequired: [
      {
        reagent: "Br₂ / CCl₄ (Anti)",
        resultShape: "trans-dibromo",
        intermediateLabel: "trans-1,2-Dibromocyclohexane",
        note: "A 3-membered cyclic bromonium intermediate forces Br⁻ to attack from the opposite face (strict anti-addition)!",
      },
    ],
    wrongFeedback: {
      "H₃O⁺ / H₂O (Markovnikov)": "Acid hydration gives cyclohexanol, not a trans-dibromide.",
      "NaOH / DMSO (SN2)": "Alkenes aren't electrophiles for hydroxide SN2.",
    },
  },
  {
    id: "t3-hydroboration",
    title: "1-Pentene → 1-Pentanol (Anti-Markovnikov)",
    startLabel: "1-Pentene",
    targetLabel: "1-Pentanol",
    startShape: "1-pentene",
    targetShape: "1-pentanol",
    stepsRequired: [
      {
        reagent: "BH₃·THF; H₂O₂/NaOH",
        resultShape: "1-pentanol",
        intermediateLabel: "1-Pentanol (1° Alcohol)",
        note: "Boron lands on the less hindered C1 carbon so oxidation installs -OH at the primary position (anti-Markovnikov)!",
      },
    ],
    wrongFeedback: {
      "H₃O⁺ / H₂O (Markovnikov)": "Carbocation rearrangement puts -OH on C2 (2-pentanol), the Markovnikov isomer—try Boron!",
    },
  },
  {
    id: "t4-twostep",
    title: "Bromocyclohexane → Cyclohexanol (2 Steps)",
    startLabel: "Bromocyclohexane",
    targetLabel: "Cyclohexanol",
    startShape: "bromocyclohexane",
    targetShape: "cyclohexanol",
    stepsRequired: [
      {
        reagent: "t-BuOK / Δ (E2)",
        resultShape: "cyclohexene",
        intermediateLabel: "Cyclohexene (Alkene Intermediate)",
        note: "Step 1 complete! Bulky t-BuOK eliminates HBr cleanly to open up the alkene π-handle.",
      },
      {
        reagent: "H₃O⁺ / H₂O (Markovnikov)",
        resultShape: "cyclohexanol",
        intermediateLabel: "Cyclohexanol",
        note: "Step 2 complete! Acid-catalyzed hydration turns cyclohexene cleanly into cyclohexanol.",
      },
    ],
    wrongFeedback: {
      "BH₃·THF; H₂O₂/NaOH": "Starting from bromocyclohexane, first make cyclohexene via E2 elimination before hydrating!",
    },
  },
];

function drawMolecule(ctx: CanvasRenderingContext2D, shape: MolShape, cx: number, cy: number, accent: string) {
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawChain = (carbons: number, tag?: { text: string; color: string; doubleFirst?: boolean }) => {
    const step = 30;
    const startX = cx - ((carbons - 1) * step) / 2;
    const pts: [number, number][] = [];
    for (let i = 0; i < carbons; i++) {
      pts.push([startX + i * step, cy + (i % 2 === 0 ? 10 : -14)]);
    }
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    if (tag?.doubleFirst && pts.length >= 2) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] + 3, pts[0][1] - 7);
      ctx.lineTo(pts[1][0] - 2, pts[1][1] - 7);
      ctx.stroke();
    }
    if (tag && !tag.doubleFirst) {
      const last = pts[pts.length - 1];
      ctx.strokeStyle = tag.color;
      ctx.beginPath();
      ctx.moveTo(last[0], last[1]);
      ctx.lineTo(last[0] + 22, last[1] - 12);
      ctx.stroke();
      ctx.fillStyle = tag.color;
      ctx.font = "bold 13px ui-sans-serif, system-ui";
      ctx.fillText(tag.text, last[0] + 26, last[1] - 8);
    }
  };

  const drawHex = (mode: "plain" | "ene" | "trans-br" | "br" | "oh") => {
    const r = 42;
    const pts: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.stroke();

    if (mode === "ene") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] - 6, pts[0][1] - 2);
      ctx.lineTo(pts[1][0] - 6, pts[1][1] - 4);
      ctx.stroke();
    } else if (mode === "trans-br") {
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 12px ui-sans-serif, system-ui";
      ctx.fillText("Br (wedge)", pts[0][0] + 10, pts[0][1] - 2);
      ctx.fillText("Br (dash)", pts[1][0] + 10, pts[1][1] + 12);
    } else if (mode === "br") {
      ctx.fillStyle = "#f59e0b";
      ctx.font = "bold 13px ui-sans-serif, system-ui";
      ctx.fillText("—Br", pts[0][0] + 4, pts[0][1] + 4);
    } else if (mode === "oh") {
      ctx.fillStyle = "#10b981";
      ctx.font = "bold 13px ui-sans-serif, system-ui";
      ctx.fillText("—OH", pts[0][0] + 4, pts[0][1] + 4);
    }
  };

  if (shape === "1-bromobutane") drawChain(4, { text: "Br", color: "#f59e0b" });
  else if (shape === "1-butanol") drawChain(4, { text: "OH", color: accent });
  else if (shape === "1-pentene") drawChain(5, { text: "", color: "#38bdf8", doubleFirst: true });
  else if (shape === "1-pentanol") drawChain(5, { text: "OH", color: accent });
  else if (shape === "2-pentanol") drawChain(5, { text: "2-OH", color: "#fb7185" });
  else if (shape === "cyclohexene") drawHex("ene");
  else if (shape === "trans-dibromo") drawHex("trans-br");
  else if (shape === "bromocyclohexane") drawHex("br");
  else drawHex("oh");
}

export function RetrosynthesisPuzzleLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [targetIdx, setTargetIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [statusMsg, setStatusMsg] = useState("Pick the reagent on the right to advance your synthesis route.");
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set());
  const [flashGood, setFlashGood] = useState(false);

  const target = TARGETS[targetIdx];
  const isSolved = stepIdx >= target.stepsRequired.length;
  const currentShape: MolShape =
    stepIdx === 0
      ? target.startShape
      : target.stepsRequired[Math.min(stepIdx - 1, target.stepsRequired.length - 1)].resultShape;
  const currentLabel =
    stepIdx === 0
      ? target.startLabel
      : target.stepsRequired[Math.min(stepIdx - 1, target.stepsRequired.length - 1)].intermediateLabel;

  const selectTarget = (idx: number) => {
    setTargetIdx(idx);
    setStepIdx(0);
    setFlashGood(false);
    setStatusMsg("Pick the reagent on the right to convert Starting Material into Target Product.");
  };

  const applyReagent = (reagent: string) => {
    if (isSolved) return;
    const expected = target.stepsRequired[stepIdx];
    if (reagent === expected.reagent) {
      const nextStep = stepIdx + 1;
      setStepIdx(nextStep);
      setFlashGood(true);
      setStatusMsg(expected.note);
      if (nextStep >= target.stepsRequired.length) {
        setSolvedIds((prev) => new Set([...Array.from(prev), target.id]));
      }
    } else {
      setFlashGood(false);
      setStatusMsg(
        target.wrongFeedback[reagent] ||
          `Not quite — ${reagent} doesn't match what this functional group needs next.`
      );
    }
  };

  useEffect(() => {
    const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
    if (!ctx) return;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const cards = [
      { x: 155, title: "STARTING MATERIAL", label: target.startLabel, shape: target.startShape, border: "#334155" },
      {
        x: 430,
        title: isSolved ? "SYNTHESIZED!" : `YOUR BENCH (${stepIdx}/${target.stepsRequired.length})`,
        label: currentLabel,
        shape: currentShape,
        border: isSolved ? "#10b981" : "#38bdf8",
      },
      { x: 705, title: "TARGET PRODUCT", label: target.targetLabel, shape: target.targetShape, border: "#10b981" },
    ];

    for (const c of cards) {
      ctx.fillStyle = "#0b1324";
      ctx.strokeStyle = c.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(c.x - 110, 48, 220, 240, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 10px ui-sans-serif, system-ui";
      ctx.fillText(c.title, c.x - 94, 72);

      drawMolecule(ctx, c.shape, c.x, 165, "#10b981");

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 12px ui-sans-serif, system-ui";
      ctx.fillText(c.label, c.x - 94, 272);
    }

    // Reaction arrows between cards
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.5;
    for (const ax of [275, 550]) {
      ctx.beginPath();
      ctx.moveTo(ax, 165);
      ctx.lineTo(ax + 34, 165);
      ctx.lineTo(ax + 26, 158);
      ctx.moveTo(ax + 34, 165);
      ctx.lineTo(ax + 26, 172);
      ctx.stroke();
    }

    ctx.fillStyle = isSolved ? "#34d399" : "#cbd5e1";
    ctx.font = "bold 11px ui-sans-serif, system-ui";
    ctx.fillText(
      isSolved
        ? `SOLVED ${target.title}! Pick another target or reset.`
        : `STEP ${stepIdx + 1} OF ${target.stepsRequired.length}: CHOOSE NEXT REAGENT`,
      45,
      328
    );
  }, [currentLabel, currentShape, isSolved, stepIdx, target]);

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "or-ret-sn2",
        title: "Clean SN2 Substitution",
        hint: "Solve Target 1 (1-Bromobutane → 1-Butanol) using a polar aprotic nucleophile.",
        achieved: solvedIds.has("t1-sn2"),
      },
      {
        id: "or-ret-anti",
        title: "Beat Markovnikov's Rule",
        hint: "Solve Target 3 (1-Pentene → 1-Pentanol) to place -OH on the less hindered primary carbon.",
        achieved: solvedIds.has("t3-hydroboration"),
      },
      {
        id: "or-ret-two-step",
        title: "Chain a 2-Step Route",
        hint: "Solve Target 4 (Bromocyclohexane → Cyclohexanol) via E2 elimination then hydration.",
        achieved: solvedIds.has("t4-twostep"),
      },
    ],
    [solvedIds]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <FlaskConical className="h-4 w-4" />
              Retrosynthesis Reagent Puzzle
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Pick the right reagent sequence to transform each starting hydrocarbon into its target molecule without triggering unwanted regioisomers.
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
          <div className="space-y-3 xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060b16]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
                className="block h-auto w-full"
              />
            </div>

            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                flashGood || isSolved
                  ? "border-emerald-500/45 bg-emerald-950/25 text-emerald-200"
                  : "border-slate-800 bg-slate-950 text-slate-300"
              }`}
            >
              <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-emerald-400" />
              {statusMsg}
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Synthesis Targets ({solvedIds.size}/4 Solved)
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {TARGETS.map((t, idx) => {
                  const solved = solvedIds.has(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectTarget(idx)}
                      className={`flex min-h-[36px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition ${
                        idx === targetIdx
                          ? "border-emerald-500/60 bg-emerald-500/20 text-white"
                          : "border-slate-800 bg-slate-950 text-slate-300 hover:text-white"
                      }`}
                    >
                      <span className="truncate">{t.title}</span>
                      {solved && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Reagent Shelf</span>
                <button
                  type="button"
                  onClick={() => selectTarget(targetIdx)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" /> Reset Step
                </button>
              </div>
              <div className="space-y-1.5">
                {REAGENT_SHELF.map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={isSolved}
                    onClick={() => applyReagent(r)}
                    className="flex min-h-[36px] w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-left text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:bg-slate-900 disabled:opacity-45"
                  >
                    <span>{r}</span>
                    <span className="text-[10px] text-emerald-400">Add →</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="orgo"
        factoryName="Organic Chemistry"
        accentColor="#10b981"
        tabId="retro-lab"
        challenges={challenges}
      />
    </div>
  );
}
