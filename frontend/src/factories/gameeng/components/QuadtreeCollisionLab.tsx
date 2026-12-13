import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Boxes, Eye, EyeOff, Pause, Play, Plus, Zap } from "lucide-react";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { PlayChallengeStrip, type PlayChallengeItem } from "../../../core/components/PlayChallengeStrip";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";

const CANVAS_W = 860;
const CANVAS_H = 380;

interface Actor {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  colliding: boolean;
}

interface QNode {
  x: number;
  y: number;
  w: number;
  h: number;
  items: Actor[];
  children: QNode[] | null;
}

function makeActors(count: number): Actor[] {
  const list: Actor[] = [];
  for (let i = 0; i < count; i++) {
    const r = 5 + (i % 3);
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.8 + Math.random() * 1.4;
    list.push({
      id: i,
      x: r + 8 + Math.random() * (CANVAS_W - 2 * r - 16),
      y: r + 8 + Math.random() * (CANVAS_H - 2 * r - 16),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r,
      colliding: false,
    });
  }
  return list;
}

function createNode(x: number, y: number, w: number, h: number): QNode {
  return { x, y, w, h, items: [], children: null };
}

function insertQuad(node: QNode, actor: Actor, depth: number, cellsOut: QNode[]) {
  if (node.children) {
    const midX = node.x + node.w / 2;
    const midY = node.y + node.h / 2;
    const fitsTop = actor.y + actor.r < midY;
    const fitsBot = actor.y - actor.r > midY;
    const fitsLeft = actor.x + actor.r < midX;
    const fitsRight = actor.x - actor.r > midX;

    if (fitsTop && fitsLeft) insertQuad(node.children[0], actor, depth + 1, cellsOut);
    else if (fitsTop && fitsRight) insertQuad(node.children[1], actor, depth + 1, cellsOut);
    else if (fitsBot && fitsLeft) insertQuad(node.children[2], actor, depth + 1, cellsOut);
    else if (fitsBot && fitsRight) insertQuad(node.children[3], actor, depth + 1, cellsOut);
    else node.items.push(actor);
    return;
  }

  node.items.push(actor);
  if (node.items.length > 4 && depth < 6) {
    const hw = node.w / 2;
    const hh = node.h / 2;
    node.children = [
      createNode(node.x, node.y, hw, hh),
      createNode(node.x + hw, node.y, hw, hh),
      createNode(node.x, node.y + hh, hw, hh),
      createNode(node.x + hw, node.y + hh, hw, hh),
    ];
    cellsOut.push(...node.children);
    const old = node.items;
    node.items = [];
    for (const a of old) insertQuad(node, a, depth, cellsOut);
  }
}

function queryQuad(node: QNode, ax: number, ay: number, ar: number, out: Actor[]) {
  for (const b of node.items) out.push(b);
  if (!node.children) return;
  const midX = node.x + node.w / 2;
  const midY = node.y + node.h / 2;
  const left = ax - ar <= midX;
  const right = ax + ar >= midX;
  const top = ay - ar <= midY;
  const bot = ay + ar >= midY;
  if (top && left) queryQuad(node.children[0], ax, ay, ar, out);
  if (top && right) queryQuad(node.children[1], ax, ay, ar, out);
  if (bot && left) queryQuad(node.children[2], ax, ay, ar, out);
  if (bot && right) queryQuad(node.children[3], ax, ay, ar, out);
}

export function QuadtreeCollisionLab() {
  const { simSpeed } = useLearningMode();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mode, setMode] = useState<"quadtree" | "bruteforce">("quadtree");
  const [actorCount, setActorCount] = useState(260);
  const [showGrid, setShowGrid] = useState(true);
  const [running, setRunning] = useState(true);
  const [selectedId, setSelectedId] = useState<number>(0);

  const [hud, setHud] = useState({
    n: 260,
    pairChecks: 0,
    bruteBaseline: (260 * 259) / 2,
    reduction: 1,
    cells: 1,
    collisions: 0,
    exploredO2: false,
    slashed10x: false,
    inspectedCell: false,
  });

  const simRef = useRef({
    actors: makeActors(260),
    exploredO2: false,
    slashed10x: false,
    inspectedCell: false,
    lastHud: 0,
  });

  const cfgRef = useRef({ mode, showGrid, running, selectedId, simSpeed });
  cfgRef.current = { mode, showGrid, running, selectedId, simSpeed };

  const syncActorCount = useCallback((nextN: number) => {
    const clamped = Math.max(40, Math.min(450, nextN));
    setActorCount(clamped);
    const cur = simRef.current.actors;
    if (clamped < cur.length) {
      simRef.current.actors = cur.slice(0, clamped);
    } else if (clamped > cur.length) {
      const extra = makeActors(clamped - cur.length).map((a, idx) => ({ ...a, id: cur.length + idx }));
      simRef.current.actors = [...cur, ...extra];
    }
    setSelectedId((prev) => (prev >= clamped ? 0 : prev));
  }, []);

  useEffect(() => {
    let rafId = 0;

    const frame = (ts: number) => {
      const { mode: curMode, showGrid: curGrid, running: isRun, selectedId: selId, simSpeed: spd } =
        cfgRef.current;
      const s = simRef.current;
      const actors = s.actors;

      // Move actors
      for (const a of actors) {
        a.colliding = false;
        if (!isRun) continue;
        a.x += a.vx * spd;
        a.y += a.vy * spd;
        if (a.x - a.r < 2) {
          a.x = 2 + a.r;
          a.vx = Math.abs(a.vx);
        } else if (a.x + a.r > CANVAS_W - 2) {
          a.x = CANVAS_W - 2 - a.r;
          a.vx = -Math.abs(a.vx);
        }
        if (a.y - a.r < 2) {
          a.y = 2 + a.r;
          a.vy = Math.abs(a.vy);
        } else if (a.y + a.r > CANVAS_H - 2) {
          a.y = CANVAS_H - 2 - a.r;
          a.vy = -Math.abs(a.vy);
        }
      }

      // Broadphase collision detection
      const root = createNode(0, 0, CANVAS_W, CANVAS_H);
      const allCells: QNode[] = [root];
      let pairChecks = 0;
      let collisions = 0;
      const inspectedCandidates: Actor[] = [];

      if (curMode === "quadtree") {
        for (const a of actors) insertQuad(root, a, 0, allCells);
        const candidates: Actor[] = [];
        for (const a of actors) {
          candidates.length = 0;
          queryQuad(root, a.x, a.y, a.r + 12, candidates);
          for (const b of candidates) {
            if (b.id <= a.id) continue;
            pairChecks += 1;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const radSum = a.r + b.r;
            if (dx * dx + dy * dy <= radSum * radSum) {
              a.colliding = true;
              b.colliding = true;
              collisions += 1;
            }
          }
          if (a.id === selId) {
            for (const b of candidates) {
              if (b.id !== a.id) inspectedCandidates.push(b);
            }
          }
        }
      } else {
        for (let i = 0; i < actors.length; i++) {
          const a = actors[i];
          for (let j = i + 1; j < actors.length; j++) {
            const b = actors[j];
            pairChecks += 1;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const radSum = a.r + b.r;
            if (dx * dx + dy * dy <= radSum * radSum) {
              a.colliding = true;
              b.colliding = true;
              collisions += 1;
            }
            if (a.id === selId || b.id === selId) {
              inspectedCandidates.push(a.id === selId ? b : a);
            }
          }
        }
      }

      const bruteBaseline = (actors.length * (actors.length - 1)) / 2;
      const reduction = pairChecks > 0 ? bruteBaseline / pairChecks : 1;
      if (curMode === "bruteforce" && actors.length >= 280 && pairChecks > 39000) {
        s.exploredO2 = true;
      }
      if (curMode === "quadtree" && actors.length >= 250 && reduction >= 10) {
        s.slashed10x = true;
      }

      // Draw frame
      const ctx = prepareHiDpiCanvas(canvasRef.current, CANVAS_W, CANVAS_H);
      if (ctx) {
        ctx.fillStyle = "#060b16";
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        if (curMode === "quadtree" && curGrid) {
          ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
          ctx.lineWidth = 1;
          for (const cell of allCells) {
            ctx.strokeRect(cell.x, cell.y, cell.w, cell.h);
          }
        }

        // Draw inspection rays from selected actor to checked candidates
        const selectedActor = actors[selId];
        if (selectedActor) {
          ctx.strokeStyle =
            curMode === "quadtree" ? "rgba(52, 211, 153, 0.45)" : "rgba(251, 113, 133, 0.14)";
          ctx.lineWidth = curMode === "quadtree" ? 1.15 : 0.7;
          ctx.beginPath();
          for (const cand of inspectedCandidates) {
            ctx.moveTo(selectedActor.x, selectedActor.y);
            ctx.lineTo(cand.x, cand.y);
          }
          ctx.stroke();
        }

        for (const a of actors) {
          const isSel = a.id === selId;
          ctx.beginPath();
          ctx.arc(a.x, a.y, isSel ? a.r + 2 : a.r, 0, Math.PI * 2);
          ctx.fillStyle = isSel ? "#fde047" : a.colliding ? "#fb7185" : "#38bdf8";
          ctx.fill();
          if (isSel) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }

      if (ts - s.lastHud > 110) {
        s.lastHud = ts;
        setHud({
          n: actors.length,
          pairChecks,
          bruteBaseline,
          reduction: Number(reduction.toFixed(1)),
          cells: curMode === "quadtree" ? allCells.length : 1,
          collisions,
          exploredO2: s.exploredO2,
          slashed10x: s.slashed10x,
          inspectedCell: s.inspectedCell,
        });
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    let bestId = -1;
    let bestDist = 24;
    for (const a of simRef.current.actors) {
      const d = Math.hypot(a.x - cx, a.y - cy);
      if (d < bestDist) {
        bestDist = d;
        bestId = a.id;
      }
    }
    if (bestId >= 0) {
      setSelectedId(bestId);
      if (mode === "quadtree" && showGrid) {
        simRef.current.inspectedCell = true;
      }
    } else if (simRef.current.actors.length < 440) {
      syncActorCount(simRef.current.actors.length + 10);
    }
  };

  const challenges: PlayChallengeItem[] = useMemo(
    () => [
      {
        id: "ge-qt-explosion",
        title: "Trigger an O(n²) Explosion",
        hint: "Switch to Brute-Force O(n²) with ≥ 280 actors and watch pair checks surge past 39,000/frame.",
        achieved: hud.exploredO2,
      },
      {
        id: "ge-qt-speedup",
        title: "Slash Checks by 10×+",
        hint: "Flip back to Quadtree at ≥ 250 actors to cut broadphase checks by 10× or more.",
        achieved: hud.slashed10x,
      },
      {
        id: "ge-qt-inspect",
        title: "Inspect a Local Quadtree Cell",
        hint: "Click any actor with Quadtree Grid ON to highlight only its local candidate rays.",
        achieved: hud.inspectedCell,
      },
    ],
    [hud.exploredO2, hud.inspectedCell, hud.slashed10x]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Boxes className="h-4 w-4" />
              Quadtree vs. Brute-Force Collision Visualizer
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Compare every-pair O(n²) collision checks against recursive Quadtree spatial partitioning. Click any actor (gold) to see its candidate check rays!
            </p>
          </div>
          <SimSpeedPill />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start">
          <div className="xl:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060b16]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                style={{ aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }}
                onPointerDown={handleCanvasClick}
                className="block h-auto w-full cursor-pointer touch-none"
              />
            </div>
          </div>

          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Pair Checks / Frame</div>
                <div className={`text-lg font-bold ${mode === "quadtree" ? "text-emerald-300" : "text-rose-300"}`}>
                  {hud.pairChecks.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Brute-Force O(n²)</div>
                <div className="text-lg font-bold text-slate-300">{hud.bruteBaseline.toLocaleString()}</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Speedup Factor</div>
                <div className="text-lg font-bold text-sky-300">{hud.reduction}× fewer</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-2.5">
                <div className="text-[10px] font-bold uppercase text-slate-500">Cells · Hits</div>
                <div className="text-lg font-bold text-white">
                  {hud.cells} <span className="text-xs text-amber-300">· {hud.collisions}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setMode("quadtree")}
                className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  mode === "quadtree"
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-500/40"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                Quadtree Broadphase
              </button>
              <button
                type="button"
                onClick={() => setMode("bruteforce")}
                className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  mode === "bruteforce"
                    ? "bg-rose-500/20 text-rose-200 border border-rose-500/40"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                Brute-Force O(n²)
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {showGrid ? <Eye className="h-3.5 w-3.5 text-sky-300" /> : <EyeOff className="h-3.5 w-3.5" />}
                Grid {showGrid ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => syncActorCount(actorCount + 30)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/15 px-2.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                +30
              </button>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Resume"}
              </button>
            </div>

            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <div className="flex justify-between text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-sky-400" />
                  Actors (N)
                </span>
                <span className="font-bold text-sky-300">{actorCount}</span>
              </div>
              <input
                type="range"
                min={40}
                max={450}
                step={10}
                value={actorCount}
                onChange={(e) => syncActorCount(Number(e.target.value))}
                className="mt-1.5 w-full accent-sky-400"
              />
            </label>
          </div>
        </div>
      </div>

      <PlayChallengeStrip
        factoryId="gameeng"
        factoryName="Game Engineering & UE5 Systems"
        accentColor="#38bdf8"
        tabId="quadtree-lab"
        challenges={challenges}
      />
    </div>
  );
}
