import { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Eraser, Eye, Flag, Grid3X3, Play, RefreshCw, ShieldAlert, Target, Waypoints } from "lucide-react";
import { cogworksApi } from "../../../core/api";
import { prepareHiDpiCanvas } from "../../../core/canvasUtils";
import { SimSpeedPill } from "../../../core/components/SimSpeedPill";
import { useLearningMode } from "../../../core/LearningModeContext";
import type { GameEngPathResult } from "../../../core/types";

const GRID_W = 20;
const GRID_H = 12;

type DrawTool = "mud" | "wall" | "erase" | "start" | "goal";

function defaultMudCanyon(): { walls: [number, number][]; mud: [number, number][] } {
  const walls: [number, number][] = [
    [5, 1], [5, 2], [5, 3],
    [14, 8], [14, 9], [14, 10],
  ];
  const mud: [number, number][] = [];
  for (let x = 7; x <= 12; x++) {
    for (let y = 2; y <= 9; y++) {
      mud.push([x, y]);
    }
  }
  return { walls, mud };
}

function uWallMaze(): { walls: [number, number][]; mud: [number, number][] } {
  const walls: [number, number][] = [];
  for (let y = 2; y <= 9; y++) walls.push([12, y]);
  for (let x = 7; x <= 12; x++) {
    walls.push([x, 2]);
    walls.push([x, 9]);
  }
  const mud: [number, number][] = [
    [6, 5], [6, 6], [7, 5], [7, 6], [15, 4], [15, 5],
  ];
  return { walls, mud };
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const STEALTH_PILLARS: Rect[] = [
  { x: 190, y: 85, w: 68, h: 120 },
  { x: 370, y: 175, w: 86, h: 66 },
  { x: 465, y: 55, w: 64, h: 92 },
];

function raySegmentIntersect(
  ox: number, oy: number, dx: number, dy: number,
  x1: number, y1: number, x2: number, y2: number
): number | null {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-6) return null;
  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;
  if (t >= 0 && u >= 0 && u <= 1) return t;
  return null;
}

function castRayDistance(ox: number, oy: number, angle: number, maxDist: number, pillars: Rect[], w: number, h: number): number {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = maxDist;

  const edges: [number, number, number, number][] = [
    [0, 0, w, 0], [w, 0, w, h], [w, h, 0, h], [0, h, 0, 0],
  ];
  for (const r of pillars) {
    edges.push([r.x, r.y, r.x + r.w, r.y]);
    edges.push([r.x + r.w, r.y, r.x + r.w, r.y + r.h]);
    edges.push([r.x + r.w, r.y + r.h, r.x, r.y + r.h]);
    edges.push([r.x, r.y + r.h, r.x, r.y]);
  }
  for (const [x1, y1, x2, y2] of edges) {
    const t = raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2);
    if (t !== null && t < best) best = t;
  }
  return best;
}

function pointBlockedByRect(x: number, y: number, r: Rect, pad = 12): boolean {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

export function AiPathfindingArenaLab({
  initialAlgo,
  focusStealth,
}: {
  initialAlgo?: "bfs" | "dijkstra" | "astar";
  focusStealth?: boolean;
}) {
  const { simSpeed } = useLearningMode();
  const simSpeedRef = useRef(simSpeed);
  simSpeedRef.current = simSpeed;
  const stealthSectionRef = useRef<HTMLDivElement>(null);

  // Pathfinding state
  const [algo, setAlgo] = useState<"bfs" | "dijkstra" | "astar">(initialAlgo || "astar");
  const [heuristic, setHeuristic] = useState<"manhattan" | "euclidean">("manhattan");
  const [tool, setTool] = useState<DrawTool>("mud");
  const [start, setStart] = useState<[number, number]>([2, 6]);
  const [goal, setGoal] = useState<[number, number]>([17, 6]);
  const initialLayout = defaultMudCanyon();
  const [walls, setWalls] = useState<[number, number][]>(initialLayout.walls);
  const [mud, setMud] = useState<[number, number][]>(initialLayout.mud);
  const [pathResult, setPathResult] = useState<GameEngPathResult | null>(null);
  const [revealCount, setRevealCount] = useState<number>(0);
  const [isPainting, setIsPainting] = useState(false);

  // Stealth guard sandbox state
  const stealthCanvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const stealthTargetRef = useRef<{ x: number; y: number } | null>(null);
  const [fovDeg, setFovDeg] = useState(74);
  const [sightRange, setSightRange] = useState(250);
  const [guardMode, setGuardMode] = useState<"PATROL" | "SUSPICIOUS" | "CHASE">("PATROL");
  const [hudStats, setHudStats] = useState({ dotVal: 0, cosHalf: 0.79, losClear: false, awareness: 0 });
  const stealthPresetTriggerRef = useRef<"sneak" | "exposed" | null>(null);

  useEffect(() => {
    if (initialAlgo) setAlgo(initialAlgo);
  }, [initialAlgo]);

  useEffect(() => {
    if (focusStealth && stealthSectionRef.current) {
      stealthSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusStealth]);

  const runPathfinding = useCallback(async (overrideAlgo?: "bfs" | "dijkstra" | "astar") => {
    const activeAlgo = overrideAlgo || algo;
    const res = await cogworksApi.simulateGameEngPathfinding({
      algorithm: activeAlgo,
      heuristic,
      width: GRID_W,
      height: GRID_H,
      start,
      goal,
      walls,
      mud,
    });
    setPathResult(res);
    setRevealCount(0);
  }, [algo, heuristic, start, goal, walls, mud]);

  useEffect(() => {
    runPathfinding();
  }, [runPathfinding]);

  // Animate explored wave cleanly scaled by simSpeed
  useEffect(() => {
    if (!pathResult) return;
    const total = pathResult.visited_order.length;
    if (revealCount >= total) return;
    const stepSize = Math.max(1, Math.ceil(total / 70));
    const delayMs = Math.round(42 / simSpeed);
    const timer = window.setTimeout(() => {
      setRevealCount((prev) => Math.min(total, prev + stepSize));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [pathResult, revealCount, simSpeed]);

  const applyTileEdit = (x: number, y: number) => {
    const sameStart = start[0] === x && start[1] === y;
    const sameGoal = goal[0] === x && goal[1] === y;
    if (tool === "start") {
      if (!sameGoal) {
        setWalls((w) => w.filter(([wx, wy]) => !(wx === x && wy === y)));
        setMud((m) => m.filter(([mx, my]) => !(mx === x && my === y)));
        setStart([x, y]);
      }
      return;
    }
    if (tool === "goal") {
      if (!sameStart) {
        setWalls((w) => w.filter(([wx, wy]) => !(wx === x && wy === y)));
        setMud((m) => m.filter(([mx, my]) => !(mx === x && my === y)));
        setGoal([x, y]);
      }
      return;
    }
    if (sameStart || sameGoal) return;

    const filterCoord = (arr: [number, number][]) => arr.filter(([cx, cy]) => !(cx === x && cy === y));
    if (tool === "wall") {
      setMud(filterCoord);
      setWalls((w) => [...filterCoord(w), [x, y]]);
    } else if (tool === "mud") {
      setWalls(filterCoord);
      setMud((m) => [...filterCoord(m), [x, y]]);
    } else {
      setWalls(filterCoord);
      setMud(filterCoord);
    }
  };

  const applyPreset = (preset: "mud" | "maze") => {
    const layout = preset === "mud" ? defaultMudCanyon() : uWallMaze();
    setStart([2, 6]);
    setGoal([17, 6]);
    setWalls(layout.walls);
    setMud(layout.mud);
  };

  // Keyboard listener for stealth arena
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysRef.current[k] = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  // 60fps Stealth Guard Simulation Canvas
  useEffect(() => {
    const canvas = stealthCanvasRef.current;
    if (!canvas) return;
    if (!prepareHiDpiCanvas(canvas, 680, 330)) return;

    const W = 680;
    const H = 330;
    const waypoints = [
      { x: 110, y: 180 },
      { x: 325, y: 72 },
      { x: 585, y: 185 },
      { x: 325, y: 280 },
    ];
    let wpIdx = 1;
    const guard = { x: 110, y: 180, angle: 0 };
    const player = { x: 560, y: 270 };
    let awareness = 0;
    let lastTime = performance.now();
    let hudTick = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const ctx = prepareHiDpiCanvas(stealthCanvasRef.current, W, H);
      if (!ctx) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000) * simSpeedRef.current;
      lastTime = now;

      if (stealthPresetTriggerRef.current === "sneak") {
        player.x = 224;
        player.y = 240;
        stealthTargetRef.current = null;
        awareness = 0;
        stealthPresetTriggerRef.current = null;
      } else if (stealthPresetTriggerRef.current === "exposed") {
        player.x = guard.x + Math.cos(guard.angle) * 115;
        player.y = guard.y + Math.sin(guard.angle) * 115;
        stealthTargetRef.current = null;
        stealthPresetTriggerRef.current = null;
      }

      // Move player via WASD / arrows or click target
      let mvx = 0;
      let mvy = 0;
      const keys = keysRef.current;
      if (keys["w"] || keys["arrowup"]) mvy -= 1;
      if (keys["s"] || keys["arrowdown"]) mvy += 1;
      if (keys["a"] || keys["arrowleft"]) mvx -= 1;
      if (keys["d"] || keys["arrowright"]) mvx += 1;

      if (mvx !== 0 || mvy !== 0) {
        stealthTargetRef.current = null;
        const len = Math.hypot(mvx, mvy) || 1;
        mvx /= len;
        mvy /= len;
      } else if (stealthTargetRef.current) {
        const dx = stealthTargetRef.current.x - player.x;
        const dy = stealthTargetRef.current.y - player.y;
        const d = Math.hypot(dx, dy);
        if (d > 5) {
          mvx = dx / d;
          mvy = dy / d;
        } else {
          stealthTargetRef.current = null;
        }
      }

      const speed = 155;
      const nx = Math.max(16, Math.min(W - 16, player.x + mvx * speed * dt));
      const ny = Math.max(16, Math.min(H - 16, player.y + mvy * speed * dt));
      if (!STEALTH_PILLARS.some((r) => pointBlockedByRect(nx, player.y, r, 11))) player.x = nx;
      if (!STEALTH_PILLARS.some((r) => pointBlockedByRect(player.x, ny, r, 11))) player.y = ny;

      // Guard dot product + raycast perception
      const toPx = player.x - guard.x;
      const toPy = player.y - guard.y;
      const distToPlayer = Math.hypot(toPx, toPy) || 0.001;
      const ux = toPx / distToPlayer;
      const uy = toPy / distToPlayer;
      const fx = Math.cos(guard.angle);
      const fy = Math.sin(guard.angle);
      const dotVal = fx * ux + fy * uy;
      const halfFovRad = ((fovDeg * 0.5) * Math.PI) / 180;
      const cosHalf = Math.cos(halfFovRad);
      const inCone = distToPlayer <= sightRange && dotVal >= cosHalf;

      // Occlusion raycast test toward player
      const rayAngle = Math.atan2(toPy, toPx);
      const rayDist = castRayDistance(guard.x, guard.y, rayAngle, sightRange, STEALTH_PILLARS, W, H);
      const losClear = inCone && rayDist + 4 >= distToPlayer;

      if (losClear) {
        awareness = Math.min(100, awareness + dt * 95);
      } else {
        awareness = Math.max(0, awareness - dt * 36);
      }

      const currentState: "PATROL" | "SUSPICIOUS" | "CHASE" =
        awareness >= 72 ? "CHASE" : awareness >= 22 ? "SUSPICIOUS" : "PATROL";

      // Guard movement
      const targetPt = currentState === "CHASE" ? player : waypoints[wpIdx];
      const gdx = targetPt.x - guard.x;
      const gdy = targetPt.y - guard.y;
      const gd = Math.hypot(gdx, gdy);
      if (currentState !== "CHASE" && gd < 10) {
        wpIdx = (wpIdx + 1) % waypoints.length;
      } else if (gd > 4) {
        const desiredAngle = Math.atan2(gdy, gdx);
        let diff = desiredAngle - guard.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        guard.angle += diff * Math.min(1, dt * 6);

        const gSpeed = currentState === "CHASE" ? 84 : currentState === "SUSPICIOUS" ? 32 : 54;
        const gnx = guard.x + (gdx / gd) * gSpeed * dt;
        const gny = guard.y + (gdy / gd) * gSpeed * dt;
        if (!STEALTH_PILLARS.some((r) => pointBlockedByRect(gnx, guard.y, r, 13))) guard.x = gnx;
        if (!STEALTH_PILLARS.some((r) => pointBlockedByRect(guard.x, gny, r, 13))) guard.y = gny;
      }

      // Draw Arena
      ctx.fillStyle = "#090d16";
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // Patrol waypoint markers
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      waypoints.forEach((wp, i) => (i === 0 ? ctx.moveTo(wp.x, wp.y) : ctx.lineTo(wp.x, wp.y)));
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);

      // Guard Raycasted Vision Cone
      const raySamples = 48;
      ctx.beginPath();
      ctx.moveTo(guard.x, guard.y);
      for (let i = 0; i <= raySamples; i++) {
        const a = guard.angle - halfFovRad + (i / raySamples) * (halfFovRad * 2);
        const dist = castRayDistance(guard.x, guard.y, a, sightRange, STEALTH_PILLARS, W, H);
        ctx.lineTo(guard.x + Math.cos(a) * dist, guard.y + Math.sin(a) * dist);
      }
      ctx.closePath();
      const coneColor =
        currentState === "CHASE"
          ? "rgba(244, 63, 94, 0.28)"
          : currentState === "SUSPICIOUS"
          ? "rgba(245, 158, 11, 0.24)"
          : "rgba(56, 189, 248, 0.18)";
      ctx.fillStyle = coneColor;
      ctx.fill();
      ctx.strokeStyle =
        currentState === "CHASE" ? "#f43f5e" : currentState === "SUSPICIOUS" ? "#f59e0b" : "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sight ray toward player
      ctx.beginPath();
      ctx.moveTo(guard.x, guard.y);
      const traceEndDist = Math.min(distToPlayer, rayDist);
      ctx.lineTo(guard.x + ux * traceEndDist, guard.y + uy * traceEndDist);
      ctx.strokeStyle = losClear ? "#f43f5e" : "rgba(148, 163, 184, 0.4)";
      ctx.lineWidth = losClear ? 2 : 1;
      ctx.stroke();

      // Pillars (Occlusion Walls)
      for (const p of STEALTH_PILLARS) {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "10px Inter, sans-serif";
        ctx.fillText("WALL", p.x + 8, p.y + 18);
      }

      // Click target indicator
      if (stealthTargetRef.current) {
        ctx.beginPath();
        ctx.arc(stealthTargetRef.current.x, stealthTargetRef.current.y, 6, 0, Math.PI * 2);
        ctx.strokeStyle = "#10b981";
        ctx.stroke();
      }

      // Guard avatar
      ctx.beginPath();
      ctx.arc(guard.x, guard.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = currentState === "CHASE" ? "#f43f5e" : currentState === "SUSPICIOUS" ? "#f59e0b" : "#38bdf8";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Guard facing nose
      ctx.beginPath();
      ctx.moveTo(guard.x, guard.y);
      ctx.lineTo(guard.x + fx * 18, guard.y + fy * 18);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Player avatar
      ctx.beginPath();
      ctx.arc(player.x, player.y, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#10b981";
      ctx.fill();
      ctx.strokeStyle = "#ecfdf5";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 10px Inter, sans-serif";
      ctx.fillText("YOU", player.x - 10, player.y - 16);

      hudTick++;
      if (hudTick % 6 === 0) {
        setGuardMode(currentState);
        setHudStats({
          dotVal: Number(dotVal.toFixed(2)),
          cosHalf: Number(cosHalf.toFixed(2)),
          losClear,
          awareness: Math.round(awareness),
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [fovDeg, sightRange]);

  const wallSet = new Set(walls.map(([x, y]) => `${x},${y}`));
  const mudSet = new Set(mud.map(([x, y]) => `${x},${y}`));
  const visitedSet = new Set((pathResult?.visited_order || []).slice(0, revealCount).map(([x, y]) => `${x},${y}`));
  const pathFinished = !pathResult || revealCount >= pathResult.visited_order.length;
  const pathSet = new Set(pathFinished && pathResult ? pathResult.path.map(([x, y]) => `${x},${y}`) : []);

  return (
    <div className="space-y-6">
      {/* 1. Pathfinding Race Arena */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
              <Waypoints className="w-3.5 h-3.5" /> Interactive 20×12 NavMesh Grid Race
            </div>
            <h2 className="text-lg font-bold text-slate-100">BFS vs Weighted Dijkstra vs Heuristic A*</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SimSpeedPill />
            <button
              onClick={() => applyPreset("mud")}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 border border-slate-700"
            >
              Preset: Mud Canyon
            </button>
            <button
              onClick={() => applyPreset("maze")}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 border border-slate-700"
            >
              Preset: U-Wall Trap
            </button>
            <button
              onClick={() => setRevealCount(0)}
              className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-xs font-semibold text-sky-300 border border-sky-500/40 flex items-center gap-1"
            >
              <Play className="w-3.5 h-3.5" /> Replay Wave
            </button>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800">
          <div className="flex flex-wrap gap-1.5">
            {([
              ["bfs", "BFS (Unweighted)"],
              ["dijkstra", "Dijkstra (Weighted)"],
              ["astar", "A* (g + h)"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setAlgo(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  algo === id
                    ? "bg-sky-500/20 text-sky-300 border-sky-500/50"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
            {algo === "astar" && (
              <select
                value={heuristic}
                onChange={(e) => setHeuristic(e.target.value as "manhattan" | "euclidean")}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="manhattan">Manhattan |dx|+|dy|</option>
                <option value="euclidean">Euclidean sqrt(dx²+dy²)</option>
              </select>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([
              ["mud", "Paint Mud (4x)", "amber"],
              ["wall", "Draw Wall", "slate"],
              ["erase", "Erase", "zinc"],
              ["start", "Move Start", "emerald"],
              ["goal", "Move Goal", "rose"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTool(id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 ${
                  tool === id
                    ? "bg-indigo-500/25 text-indigo-200 border-indigo-400/50"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
              >
                {id === "mud" && <Grid3X3 className="w-3 h-3 text-amber-400" />}
                {id === "erase" && <Eraser className="w-3 h-3" />}
                {id === "start" && <Compass className="w-3 h-3 text-emerald-400" />}
                {id === "goal" && <Flag className="w-3 h-3 text-rose-400" />}
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive 20x12 Grid */}
        <div
          className="select-none overflow-x-auto pb-1"
          onMouseLeave={() => setIsPainting(false)}
          onMouseUp={() => setIsPainting(false)}
        >
          <div
            className="grid gap-1 mx-auto"
            style={{ gridTemplateColumns: `repeat(${GRID_W}, minmax(26px, 1fr))`, maxWidth: "740px" }}
          >
            {Array.from({ length: GRID_H }).map((_, y) =>
              Array.from({ length: GRID_W }).map((__, x) => {
                const key = `${x},${y}`;
                const isStart = start[0] === x && start[1] === y;
                const isGoal = goal[0] === x && goal[1] === y;
                const isWall = wallSet.has(key);
                const isMud = mudSet.has(key);
                const isPath = pathSet.has(key);
                const isVisited = visitedSet.has(key);

                let cls = "bg-slate-950 border-slate-800/90 hover:border-slate-600";
                if (isWall) cls = "bg-slate-700 border-slate-600";
                else if (isStart) cls = "bg-emerald-500 border-emerald-300 text-slate-950 font-bold";
                else if (isGoal) cls = "bg-rose-500 border-rose-300 text-white font-bold";
                else if (isPath) cls = isMud ? "bg-amber-400 border-emerald-300 ring-2 ring-emerald-400" : "bg-emerald-400/85 border-emerald-200";
                else if (isMud && isVisited) cls = "bg-amber-700/75 border-sky-400/60";
                else if (isMud) cls = "bg-amber-900/55 border-amber-700/60";
                else if (isVisited) cls = "bg-sky-500/25 border-sky-500/40";

                return (
                  <button
                    key={key}
                    type="button"
                    onMouseDown={() => {
                      setIsPainting(true);
                      applyTileEdit(x, y);
                    }}
                    onMouseEnter={() => {
                      if (isPainting) applyTileEdit(x, y);
                    }}
                    className={`aspect-square rounded text-[10px] border flex items-center justify-center transition-colors ${cls}`}
                    title={`(${x},${y}) ${isWall ? "Wall" : isMud ? "Mud 4x" : "Open 1x"}`}
                  >
                    {isStart ? "S" : isGoal ? "G" : isMud && !isPath ? "~" : ""}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Metrics & Takeaway */}
        {pathResult && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Nodes Explored</div>
                <div className="text-xl font-bold text-sky-300">{pathResult.nodes_explored}</div>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Path Steps</div>
                <div className="text-xl font-bold text-slate-100">{pathResult.path_steps}</div>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">Total Travel Cost</div>
                <div className="text-xl font-bold text-emerald-300">{pathResult.total_cost}</div>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400">4x Mud Crossed</div>
                <div className={`text-xl font-bold ${pathResult.mud_crossed > 0 ? "text-amber-300" : "text-emerald-400"}`}>
                  {pathResult.mud_crossed}
                </div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 text-xs text-sky-200">
              <span className="font-bold">AI Takeaway: </span>{pathResult.takeaway}
            </div>
          </div>
        )}
      </div>

      {/* 2. Stealth Guard FOV Raycast Arena */}
      <div ref={stealthSectionRef} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> 60fps Playable Stealth Guard Perception Arena
            </div>
            <h3 className="text-lg font-bold text-slate-100">Dot Product Sight Cone + Pillar Occlusion Raycast</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SimSpeedPill />
            <button
              onClick={() => { stealthPresetTriggerRef.current = "sneak"; }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300 border border-slate-700"
            >
              Hide Behind Pillar
            </button>
            <button
              onClick={() => { stealthPresetTriggerRef.current = "exposed"; }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-rose-300 border border-slate-700"
            >
              Step Into Sight Cone
            </button>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                guardMode === "CHASE"
                  ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                  : guardMode === "SUSPICIOUS"
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-sky-500/20 text-sky-300 border-sky-500/40"
              }`}
            >
              AI State: {guardMode} ({hudStats.awareness}%)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          <div className="lg:col-span-2">
            <canvas
              ref={stealthCanvasRef}
              width={680}
              height={330}
              style={{ aspectRatio: "680 / 330" }}
              onPointerDown={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const sx = (e.clientX - rect.left) * (680 / rect.width);
                const sy = (e.clientY - rect.top) * (330 / rect.height);
                stealthTargetRef.current = { x: sx, y: sy };
              }}
              className="w-full rounded-xl border border-slate-800 cursor-crosshair touch-none bg-slate-950"
            />
            <div className="text-[11px] text-slate-400 mt-1.5 flex items-center justify-between">
              <span>Click anywhere on the arena or use WASD / Arrow Keys to steer the green runner behind walls.</span>
              <span className="font-mono text-sky-300">dot(F, D) &ge; cos(halfFOV)</span>
            </div>
          </div>

          <div className="space-y-3 bg-slate-950/70 border border-slate-800 rounded-xl p-4">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Guard FOV Angle</span>
                <span className="font-mono text-sky-300">{fovDeg}°</span>
              </div>
              <input
                type="range"
                min={30}
                max={140}
                value={fovDeg}
                onChange={(e) => setFovDeg(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Sight Range (UU)</span>
                <span className="font-mono text-sky-300">{sightRange}px</span>
              </div>
              <input
                type="range"
                min={140}
                max={340}
                value={sightRange}
                onChange={(e) => setSightRange(Number(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Live dot(Forward, Dir)</span>
                <span className={`font-mono font-bold ${hudStats.dotVal >= hudStats.cosHalf ? "text-amber-300" : "text-slate-300"}`}>
                  {hudStats.dotVal.toFixed(2)} (need &ge; {hudStats.cosHalf.toFixed(2)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Raycast Occlusion</span>
                <span className={`font-bold ${hudStats.losClear ? "text-rose-400" : "text-emerald-400"}`}>
                  {hudStats.losClear ? "LINE OF SIGHT CLEAR" : "BLOCKED / OUT OF CONE"}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 leading-relaxed">
                <span className="font-semibold text-sky-300 flex items-center gap-1 mb-0.5">
                  <ShieldAlert className="w-3 h-3" /> UE5 AIPerception Insight
                </span>
                Never rely on Dot Product alone—always follow an in-cone check with <code className="text-emerald-300">LineTraceSingleByChannel</code> so guards cannot see through brick walls.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
