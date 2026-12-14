import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Compass, GitFork, MapPin, Pin, Route, Sparkles, X } from "lucide-react";
import { MAP_EDGES, MAP_NODES, type MapEdge, type MapNode, type MapTrack } from "../curriculumGraph";
import {
  getActiveTrackId,
  getCompletedStopKeys,
  GUIDED_TRACKS,
  isTrackStopExplored,
  setActiveTrackId,
  toggleStopComplete,
} from "../learningTracks";
import { getDiscoveries } from "../loreCuriosity";

export { MAP_EDGES, MAP_NODES, type MapEdge, type MapNode };

type MapMode = "graph" | "tracks";

const TRACKS: { id: MapTrack; label: string }[] = [
  { id: "all", label: "All Paths" },
  { id: "physics-quantum", label: "Physics & Quantum" },
  { id: "chem-life", label: "Chemistry & Life" },
  { id: "ai-math", label: "AI & Math" },
  { id: "systems-gamedev", label: "Systems & Game Dev" },
  { id: "core-ideas", label: "Mind, Logic & Society" },
];

const COL_HEADERS = [
  { col: 0, title: "1 · Foundations & Core Tools", subtitle: "Math, logic, computing & systems base" },
  { col: 1, title: "2 · Core Sciences & Patterns", subtitle: "Physics, chem, bio, mind & economics" },
  { col: 2, title: "3 · Applied & Deep Lore", subtitle: "Quantum, cyber, AI stack & game craft" },
  { col: 3, title: "4 · Forge & Missions", subtitle: "Apply mastery to tools, craft & exams" },
];

const NODE_W = 226;
const NODE_H = 48;
const COL_X = [20, 304, 588, 872];
const TOP_Y = 64;
const ROW_STEP = 58;
const MAX_NODE_ROW = Math.max(...MAP_NODES.map((n) => n.row), 11);
const SVG_HEIGHT = TOP_Y + (MAX_NODE_ROW + 1) * ROW_STEP + 16;

function nodePos(n: MapNode): { x: number; y: number } {
  return { x: COL_X[n.col], y: TOP_Y + n.row * ROW_STEP };
}

export function CurriculumMapModal({
  open,
  onClose,
  onLaunchFactory,
}: {
  open: boolean;
  onClose: () => void;
  onLaunchFactory: (factoryId: string, tab?: string) => void;
}) {
  const [mode, setMode] = useState<MapMode>("graph");
  const [track, setTrack] = useState<MapTrack>("all");
  const [overlayTrackId, setOverlayTrackId] = useState<string>("");
  const [selectedTrackId, setSelectedTrackId] = useState<string>(() => getActiveTrackId() || GUIDED_TRACKS[0].id);
  const [pinnedTrackId, setPinnedTrackId] = useState<string | null>(() => getActiveTrackId());
  const [completedStopKeys, setCompletedStopKeys] = useState<string[]>(() => getCompletedStopKeys());
  const [selectedId, setSelectedId] = useState<string>("physics");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPinnedTrackId(getActiveTrackId());
    setCompletedStopKeys(getCompletedStopKeys());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const discoveries = useMemo(() => (open ? getDiscoveries() : []), [open]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, MapNode>();
    for (const n of MAP_NODES) m.set(n.id, n);
    return m;
  }, []);

  const focusNode = nodeMap.get(selectedId) || nodeMap.get("physics")!;

  const incomingEdges = useMemo(
    () => MAP_EDGES.filter((e) => e.to === focusNode.id),
    [focusNode.id]
  );
  const outgoingEdges = useMemo(
    () => MAP_EDGES.filter((e) => e.from === focusNode.id),
    [focusNode.id]
  );

  const neighborIds = useMemo(() => {
    const set = new Set<string>([focusNode.id]);
    for (const e of incomingEdges) set.add(e.from);
    for (const e of outgoingEdges) set.add(e.to);
    return set;
  }, [focusNode.id, incomingEdges, outgoingEdges]);

  const activeOverlayTrack = useMemo(
    () => GUIDED_TRACKS.find((t) => t.id === overlayTrackId) || null,
    [overlayTrackId]
  );

  const overlayStepMap = useMemo(() => {
    const m = new Map<string, number>();
    if (activeOverlayTrack) {
      activeOverlayTrack.stops.forEach((s, idx) => {
        if (!m.has(s.factoryId)) m.set(s.factoryId, idx + 1);
      });
    }
    return m;
  }, [activeOverlayTrack]);

  const overlaySequencePaths = useMemo(() => {
    if (!activeOverlayTrack) return [];
    const arcs: { key: string; d: string }[] = [];
    for (let i = 0; i < activeOverlayTrack.stops.length - 1; i++) {
      const aNode = nodeMap.get(activeOverlayTrack.stops[i].factoryId);
      const bNode = nodeMap.get(activeOverlayTrack.stops[i + 1].factoryId);
      if (!aNode || !bNode) continue;
      const p1 = nodePos(aNode);
      const p2 = nodePos(bNode);
      const y1 = p1.y + NODE_H / 2;
      const y2 = p2.y + NODE_H / 2;
      let d = "";
      if (aNode.col < bNode.col) {
        const x1 = p1.x + NODE_W;
        const x2 = p2.x;
        const dx = Math.max(42, (x2 - x1) * 0.45);
        d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      } else if (aNode.col === bNode.col) {
        const xRight = p1.x + NODE_W;
        const offset = 34 + Math.min(26, Math.abs(y2 - y1) * 0.1);
        d = `M ${xRight} ${y1} C ${xRight + offset} ${y1}, ${xRight + offset} ${y2}, ${xRight} ${y2}`;
      } else {
        const x1 = p1.x;
        const x2 = p2.x + NODE_W;
        const dx = Math.max(42, (x1 - x2) * 0.45);
        d = `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`;
      }
      arcs.push({ key: `${aNode.id}->${bNode.id}-${i}`, d });
    }
    return arcs;
  }, [activeOverlayTrack, nodeMap]);

  const selectedGuidedTrack = useMemo(
    () => GUIDED_TRACKS.find((t) => t.id === selectedTrackId) || GUIDED_TRACKS[0],
    [selectedTrackId]
  );

  const handleTogglePin = (trackId: string) => {
    const next = pinnedTrackId === trackId ? null : trackId;
    setActiveTrackId(next);
    setPinnedTrackId(next);
  };

  const handleViewTrackOnGraph = (trackId: string) => {
    setOverlayTrackId(trackId);
    const gt = GUIDED_TRACKS.find((t) => t.id === trackId);
    if (gt?.stops[0]) setSelectedId(gt.stops[0].factoryId);
    setMode("graph");
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="CogWorks Curriculum & Prerequisite Map"
    >
      <div
        data-curriculum-map-modal="true"
        className="flex h-[min(92vh,840px)] max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-700/90 bg-[#0a101d] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/80 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
              {mode === "graph" ? <GitFork className="h-4 w-4" /> : <Route className="h-4 w-4" />}
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">AI University Curriculum &amp; Guided Tracks</h2>
              <p className="text-[11px] text-slate-400">
                {mode === "graph"
                  ? "Click any subject to trace prerequisites & unlocks — or overlay a Guided Track"
                  : "Follow curated cross-factory sequences at your own pace — pin a track directly to your Hub"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 2-Mode Switcher */}
            <div className="inline-flex items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
              <button
                type="button"
                data-map-mode="graph"
                onClick={() => setMode("graph")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition ${
                  mode === "graph" ? "bg-emerald-500/20 text-emerald-200" : "text-slate-400 hover:text-white"
                }`}
              >
                <GitFork className="h-3 w-3" />
                Prerequisite Graph
              </button>
              <button
                type="button"
                data-map-mode="tracks"
                onClick={() => setMode("tracks")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition ${
                  mode === "tracks" ? "bg-indigo-500/25 text-indigo-200" : "text-slate-400 hover:text-white"
                }`}
              >
                <Route className="h-3 w-3" />
                Guided Tracks ({GUIDED_TRACKS.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Learning Map"
              className="rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {mode === "graph" ? (
          <>
            {/* Graph Track Filter & Guided Overlay Sub-bar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/70 px-5 py-2.5">
              <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-1 text-[11px]">
                {TRACKS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTrack(t.id)}
                    className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                      track === t.id ? "bg-indigo-500/25 text-indigo-200" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-slate-400">Overlay Track:</span>
                <select
                  value={overlayTrackId}
                  onChange={(e) => setOverlayTrackId(e.target.value)}
                  className="bg-transparent font-semibold text-amber-200 focus:outline-none"
                  aria-label="Overlay Guided Track"
                >
                  <option value="" className="bg-slate-950 text-slate-300">
                    None
                  </option>
                  {GUIDED_TRACKS.map((gt) => (
                    <option key={gt.id} value={gt.id} className="bg-slate-950 text-white">
                      {gt.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* SVG Graph Canvas */}
            <div className="min-h-0 flex-1 overflow-auto bg-[#070b14] p-3">
              <svg
                data-curriculum-map-svg="true"
                viewBox={`0 0 1120 ${SVG_HEIGHT}`}
                className="mx-auto block w-full min-w-[820px] select-none"
                role="img"
                aria-label="CogWorks prerequisite graph"
              >
                <defs>
                  <marker id="map-arrow-in" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#22d3ee" />
                  </marker>
                  <marker id="map-arrow-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#f59e0b" />
                  </marker>
                  <marker id="map-arrow-track" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={activeOverlayTrack?.accent || "#f59e0b"} />
                  </marker>
                </defs>

                {/* Tier Columns Background + Headers */}
                {COL_HEADERS.map((ch) => {
                  const x = COL_X[ch.col];
                  return (
                    <g key={ch.col} pointerEvents="none">
                      <rect
                        x={x - 8}
                        y={10}
                        width={NODE_W + 16}
                        height={SVG_HEIGHT - 22}
                        rx={14}
                        fill="#0d1424"
                        fillOpacity={0.55}
                        stroke="#1e293b"
                        strokeWidth={1}
                      />
                      <text x={x + 4} y={32} fill="#e2e8f0" fontSize={12.5} fontWeight={700}>
                        {ch.title}
                      </text>
                      <text x={x + 4} y={48} fill="#64748b" fontSize={10}>
                        {ch.subtitle}
                      </text>
                    </g>
                  );
                })}

                {/* Edges */}
                {MAP_EDGES.map((edge) => {
                  const src = nodeMap.get(edge.from);
                  const dst = nodeMap.get(edge.to);
                  if (!src || !dst) return null;
                  const p1 = nodePos(src);
                  const p2 = nodePos(dst);
                  const y1 = p1.y + NODE_H / 2;
                  const y2 = p2.y + NODE_H / 2;
                  let d = "";
                  if (src.col < dst.col) {
                    const x1 = p1.x + NODE_W;
                    const x2 = p2.x;
                    const dx = Math.max(40, (x2 - x1) * 0.48);
                    d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
                  } else if (src.col === dst.col) {
                    const xRight = p1.x + NODE_W;
                    const arcOffset = 28 + Math.min(20, Math.abs(y2 - y1) * 0.08);
                    d = `M ${xRight} ${y1} C ${xRight + arcOffset} ${y1}, ${xRight + arcOffset} ${y2}, ${xRight} ${y2}`;
                  } else {
                    const x1 = p1.x;
                    const x2 = p2.x + NODE_W;
                    const dx = Math.max(40, (x1 - x2) * 0.48);
                    d = `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`;
                  }

                  const isIncoming = edge.to === focusNode.id;
                  const isOutgoing = edge.from === focusNode.id;
                  const inTrack = track === "all" || (src.tracks.includes(track) && dst.tracks.includes(track));

                  let stroke = "#334155";
                  let strokeOpacity = activeOverlayTrack ? 0.14 : inTrack ? 0.28 : 0.08;
                  let strokeWidth = 1.4;
                  let markerEnd: string | undefined = undefined;

                  if (isIncoming) {
                    stroke = "#22d3ee";
                    strokeOpacity = 0.95;
                    strokeWidth = 2.4;
                    markerEnd = "url(#map-arrow-in)";
                  } else if (isOutgoing) {
                    stroke = "#f59e0b";
                    strokeOpacity = 0.95;
                    strokeWidth = 2.4;
                    markerEnd = "url(#map-arrow-out)";
                  }

                  return (
                    <path
                      key={`${edge.from}->${edge.to}`}
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeOpacity={strokeOpacity}
                      strokeWidth={strokeWidth}
                      markerEnd={markerEnd}
                      pointerEvents="none"
                    />
                  );
                })}

                {/* Overlaid Guided Track Sequence Arcs */}
                {activeOverlayTrack &&
                  overlaySequencePaths.map((arc) => (
                    <path
                      key={arc.key}
                      d={arc.d}
                      fill="none"
                      stroke={activeOverlayTrack.accent}
                      strokeOpacity={0.92}
                      strokeWidth={2.6}
                      strokeDasharray="6 4"
                      markerEnd="url(#map-arrow-track)"
                      pointerEvents="none"
                    />
                  ))}

                {/* Nodes */}
                {MAP_NODES.map((n) => {
                  const { x, y } = nodePos(n);
                  const isSelected = n.id === focusNode.id;
                  const isHovered = hoveredId === n.id;
                  const isNeighbor = neighborIds.has(n.id);
                  const inTrack = track === "all" || n.tracks.includes(track);
                  const isUpcoming = n.wing === "upcoming";
                  const overlayStep = overlayStepMap.get(n.id);
                  const dimmedByOverlay = Boolean(activeOverlayTrack) && !overlayStep && !isSelected;
                  const opacity = dimmedByOverlay ? 0.28 : !inTrack && !isSelected && !isNeighbor ? 0.25 : 1;

                  return (
                    <g
                      key={n.id}
                      data-map-node={n.id}
                      transform={`translate(${x}, ${y})`}
                      opacity={opacity}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredId(n.id)}
                      onMouseLeave={() => setHoveredId((prev) => (prev === n.id ? null : prev))}
                      onClick={() => setSelectedId(n.id)}
                      onDoubleClick={() => {
                        if (!isUpcoming) onLaunchFactory(n.id);
                      }}
                    >
                      <rect
                        x={0}
                        y={0}
                        width={NODE_W}
                        height={NODE_H}
                        rx={12}
                        fill={isSelected ? "#162036" : isHovered ? "#111b30" : "#0b1120"}
                        stroke={
                          isSelected
                            ? "#f8fafc"
                            : overlayStep && activeOverlayTrack
                            ? activeOverlayTrack.accent
                            : isHovered || isNeighbor
                            ? n.accent
                            : "#1e293b"
                        }
                        strokeWidth={isSelected ? 2 : overlayStep ? 2 : isHovered ? 1.8 : isNeighbor ? 1.6 : 1}
                        strokeDasharray={isUpcoming ? "4 3" : undefined}
                      />
                      {/* Left color stripe / dot */}
                      <circle cx={15} cy={17} r={4.5} fill={n.accent} />
                      <text x={27} y={20.5} fill={isUpcoming ? "#94a3b8" : "#f8fafc"} fontSize={12} fontWeight={700}>
                        {n.title}
                      </text>
                      <text x={27} y={36} fill={isUpcoming ? "#64748b" : "#94a3b8"} fontSize={10}>
                        {n.shortTag}
                      </text>

                      {overlayStep && activeOverlayTrack && (
                        <g transform={`translate(${NODE_W - 22}, 6)`}>
                          <circle cx={8} cy={8} r={9} fill={activeOverlayTrack.accent} />
                          <text x={8} y={11.5} textAnchor="middle" fill="#090d16" fontSize={10} fontWeight={800}>
                            {overlayStep}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Bottom Inspector Strip */}
            <div
              data-curriculum-map-inspector="true"
              className="flex h-[136px] shrink-0 items-center justify-between gap-4 border-t border-slate-800 bg-slate-900/90 px-5 py-3 text-xs"
            >
              <div className="flex h-full min-w-0 flex-1 flex-col justify-center gap-2 overflow-y-auto pr-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: focusNode.accent }} />
                  <span className="shrink-0 text-sm font-bold text-white" data-inspector-title="true">
                    {focusNode.title}
                  </span>
                  <span className="shrink-0 rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                    {focusNode.wing === "upcoming" ? "Upcoming Roadmap Prereq" : focusNode.shortTag}
                  </span>
                  <span className="min-w-0 truncate text-slate-400" title={focusNode.summary}>
                    — {focusNode.summary}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-cyan-300">Feeds Into Here:</span>
                    {incomingEdges.length === 0 ? (
                      <span className="text-slate-500">Zero prerequisites — jump straight in</span>
                    ) : (
                      incomingEdges.map((e) => {
                        const src = nodeMap.get(e.from);
                        if (!src) return null;
                        return (
                          <button
                            key={e.from}
                            type="button"
                            onClick={() => setSelectedId(src.id)}
                            title={e.why}
                            className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-medium text-cyan-200 hover:bg-cyan-500/20"
                          >
                            {src.title}
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-amber-300">Unlocks:</span>
                    {outgoingEdges.length === 0 ? (
                      <span className="text-slate-500">Capstone studio</span>
                    ) : (
                      outgoingEdges.map((e) => {
                        const dst = nodeMap.get(e.to);
                        if (!dst) return null;
                        return (
                          <button
                            key={e.to}
                            type="button"
                            onClick={() => setSelectedId(dst.id)}
                            title={e.why}
                            className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-medium text-amber-200 hover:bg-amber-500/20"
                          >
                            {dst.title}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {focusNode.wing === "upcoming" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-400">
                    <Compass className="h-3.5 w-3.5" />
                    Planned Prerequisite Node
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onLaunchFactory(focusNode.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                    style={{ backgroundColor: focusNode.accent }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Open {focusNode.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Guided Tracks Mode */
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden bg-[#070b14] md:grid-cols-12">
            {/* Left Track Selector Rail */}
            <div className="min-h-0 space-y-2 overflow-y-auto border-b border-slate-800 p-4 md:col-span-4 md:border-b-0 md:border-r">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Curated Multi-Factory Tracks
              </div>
              {GUIDED_TRACKS.map((gt) => {
                const isSelected = gt.id === selectedGuidedTrack.id;
                const isPinned = pinnedTrackId === gt.id;
                const exploredCount = gt.stops.filter((s) =>
                  isTrackStopExplored(gt.id, s.factoryId, discoveries, completedStopKeys)
                ).length;

                return (
                  <button
                    key={gt.id}
                    type="button"
                    data-guided-track-item={gt.id}
                    onClick={() => setSelectedTrackId(gt.id)}
                    className={`w-full rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "bg-slate-900 shadow-lg"
                        : "border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/80"
                    }`}
                    style={isSelected ? { borderColor: `${gt.accent}88` } : undefined}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: gt.accent }}
                        />
                        <span className="truncate text-xs font-bold text-white">{gt.title}</span>
                      </div>
                      {isPinned && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/50 bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                          <Pin className="h-2.5 w-2.5" />
                          Pinned
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{gt.subtitle}</p>
                    <div className="mt-2.5 flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-slate-400">{gt.estimatedLabel}</span>
                      <span style={{ color: gt.accent }}>
                        {exploredCount} / {gt.stops.length} explored
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Selected Track Timeline */}
            <div className="min-h-0 flex flex-col overflow-hidden md:col-span-8">
              <div className="shrink-0 border-b border-slate-800 bg-slate-900/60 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                        style={{
                          borderColor: `${selectedGuidedTrack.accent}66`,
                          backgroundColor: `${selectedGuidedTrack.accent}1a`,
                          color: selectedGuidedTrack.accent,
                        }}
                      >
                        {selectedGuidedTrack.estimatedLabel}
                      </span>
                      <span className="text-[11px] text-emerald-300 font-semibold">
                        Zero Grades · Self-Paced Exploration
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{selectedGuidedTrack.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-300">{selectedGuidedTrack.subtitle}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePin(selectedGuidedTrack.id)}
                      data-track-pin-btn={selectedGuidedTrack.id}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        pinnedTrackId === selectedGuidedTrack.id
                          ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                          : "border-slate-700 bg-slate-950 text-slate-200 hover:border-amber-500/50 hover:text-amber-200"
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                      {pinnedTrackId === selectedGuidedTrack.id ? "Pinned to Hub" : "Pin to Hub"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleViewTrackOnGraph(selectedGuidedTrack.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      <GitFork className="h-3.5 w-3.5" />
                      View on Graph
                    </button>
                  </div>
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5">
                {selectedGuidedTrack.stops.map((stop, idx) => {
                  const node = nodeMap.get(stop.factoryId);
                  const explored = isTrackStopExplored(
                    selectedGuidedTrack.id,
                    stop.factoryId,
                    discoveries,
                    completedStopKeys
                  );

                  return (
                    <div
                      key={`${selectedGuidedTrack.id}-${stop.factoryId}-${idx}`}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                        explored
                          ? "border-emerald-500/35 bg-emerald-950/15"
                          : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <button
                          type="button"
                          onClick={() => setCompletedStopKeys(toggleStopComplete(selectedGuidedTrack.id, stop.factoryId))}
                          title={explored ? "Mark stop unvisited" : "Mark stop explored"}
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                            explored
                              ? "border-emerald-400 bg-emerald-500/25 text-emerald-200"
                              : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                          }`}
                        >
                          {explored ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </button>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: node?.accent || selectedGuidedTrack.accent }}>
                              {node?.title || stop.factoryId}
                            </span>
                            {explored && (
                              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-200">
                                Explored
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-bold text-white">{stop.label}</div>
                          <p className="text-xs leading-relaxed text-slate-300">{stop.why}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onLaunchFactory(stop.factoryId, stop.tab)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                        style={{ backgroundColor: node?.accent || selectedGuidedTrack.accent }}
                      >
                        <span>Jump to Stop</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
