import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Compass,
  Flame,
  GitFork,
  Layers,
  MapPin,
  PanelRightClose,
  PanelRightOpen,
  Pin,
  Plus,
  Route,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { cogworksApi } from "../api";
import { MAP_EDGES, MAP_NODES, type MapEdge, type MapNode, type MapTrack } from "../curriculumGraph";
import {
  deleteCustomTrack,
  getActiveTrackId,
  getAllTracks,
  getCompletedStopKeys,
  isTrackStopExplored,
  saveCustomTrack,
  setActiveTrackId,
  toggleStopComplete,
  type GuidedTrack,
  type GuidedTrackStop,
} from "../learningTracks";
import { getDiscoveries } from "../loreCuriosity";
import type { FactoryActivityRow } from "../types";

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
  { col: 0 as const, title: "1 · Foundations & Core Tools", subtitle: "Math, logic, computing & systems base" },
  { col: 1 as const, title: "2 · Core Sciences & Patterns", subtitle: "Physics, chem, bio, mind & economics" },
  { col: 2 as const, title: "3 · Applied & Deep Lore", subtitle: "Quantum, cyber, AI stack & game craft" },
  { col: 3 as const, title: "4 · Forge & Missions", subtitle: "Apply mastery to tools, craft & exams" },
];

const SVG_WIDTH = 1120;
const COL_RECT_W = 271;
const COL_RECT_X = [0, 283, 566, 849];
const COL_X = [8, 291, 574, 857];
const NODE_W = 255;
const TOP_Y = 8;
const MAX_NODE_ROW = Math.max(...MAP_NODES.map((n) => n.row), 11);

const CUSTOM_TRACK_ACCENTS = ["#22d3ee", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#60a5fa"];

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
  const [compactFiltered, setCompactFiltered] = useState<boolean>(true);
  const [denseMode, setDenseMode] = useState<boolean>(true);
  const [heatOverlay, setHeatOverlay] = useState<boolean>(true);
  const [myActivityOnly, setMyActivityOnly] = useState<boolean>(false);
  const [activityByFactory, setActivityByFactory] = useState<Record<string, FactoryActivityRow>>({});
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [trackQuery, setTrackQuery] = useState<string>("");
  const [allTracks, setAllTracks] = useState<GuidedTrack[]>(() => getAllTracks());
  const [selectedTrackId, setSelectedTrackId] = useState<string>(() => getActiveTrackId() || getAllTracks()[0].id);
  const [pinnedTrackId, setPinnedTrackId] = useState<string | null>(() => getActiveTrackId());
  const [completedStopKeys, setCompletedStopKeys] = useState<string[]>(() => getCompletedStopKeys());
  const [selectedId, setSelectedId] = useState<string>("physics");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [builderOpen, setBuilderOpen] = useState<boolean>(false);
  const [builderTitle, setBuilderTitle] = useState<string>("");
  const [builderSubtitle, setBuilderSubtitle] = useState<string>("");
  const [builderAccent, setBuilderAccent] = useState<string>(CUSTOM_TRACK_ACCENTS[0]);
  const [builderPickerQuery, setBuilderPickerQuery] = useState<string>("");
  const [builderStops, setBuilderStops] = useState<GuidedTrackStop[]>([]);

  const graphScrollRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollIdRef = useRef<string | null>(null);

  const nodeH = denseMode ? 40 : 48;
  const rowStep = denseMode ? 46 : 56;

  useEffect(() => {
    if (!open) return;
    setAllTracks(getAllTracks());
    setPinnedTrackId(getActiveTrackId());
    setCompletedStopKeys(getCompletedStopKeys());
    cogworksApi
      .getHistorySummary(20)
      .then((res) => {
        const next: Record<string, FactoryActivityRow> = {};
        for (const row of res.by_factory || []) next[row.factory_id] = row;
        setActivityByFactory(next);
      })
      .catch(() => {});
    cogworksApi
      .getActivityPulse()
      .then((pulse) => {
        if (!pulse?.by_factory) return;
        setActivityByFactory((prev) => {
          const merged: Record<string, FactoryActivityRow> = { ...prev };
          for (const [fid, stats] of Object.entries(pulse.by_factory)) {
            if (!merged[fid] && stats.total > 0) {
              merged[fid] = {
                factory_id: fid,
                total: stats.total,
              } as FactoryActivityRow;
            }
          }
          return merged;
        });
      })
      .catch(() => {});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const discoveries = useMemo(() => (open ? getDiscoveries() : []), [open]);

  const nodeHeatMap = useMemo(() => {
    const exploredSet = new Set(discoveries.map((d) => d.factoryId));
    const map = new Map<string, { tier: 0 | 1 | 2 | 3; total: number }>();
    for (const n of MAP_NODES) {
      const total = activityByFactory[n.id]?.total || 0;
      const tier: 0 | 1 | 2 | 3 =
        total >= 10 ? 3 : total >= 1 ? 2 : exploredSet.has(n.id) ? 1 : 0;
      map.set(n.id, { tier, total });
    }
    return map;
  }, [discoveries, activityByFactory]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, MapNode>();
    for (const n of MAP_NODES) m.set(n.id, n);
    return m;
  }, []);

  const activeOverlayTrack = useMemo(
    () => allTracks.find((t) => t.id === overlayTrackId) || null,
    [allTracks, overlayTrackId]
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

  const hasActiveFilter = track !== "all" || Boolean(activeOverlayTrack) || myActivityOnly;
  const isCompacted = compactFiltered && hasActiveFilter;

  const { visibleNodes, layoutPosMap, columnCounts, svgHeight } = useMemo(() => {
    const counts: [number, number, number, number] = [0, 0, 0, 0];
    const posMap = new Map<string, { x: number; y: number }>();

    if (isCompacted) {
      let filtered: MapNode[];
      if (activeOverlayTrack) {
        const stopSet = new Set(activeOverlayTrack.stops.map((s) => s.factoryId));
        filtered = MAP_NODES.filter(
          (n) => stopSet.has(n.id) && (track === "all" || n.tracks.includes(track))
        );
        if (filtered.length === 0) {
          filtered = MAP_NODES.filter((n) => stopSet.has(n.id));
        }
      } else {
        filtered = track === "all" ? MAP_NODES : MAP_NODES.filter((n) => n.tracks.includes(track));
      }
      if (myActivityOnly) {
        const activeFiltered = filtered.filter((n) => (activityByFactory[n.id]?.total || 0) > 0);
        if (activeFiltered.length > 0) filtered = activeFiltered;
      }

      const byCol: MapNode[][] = [[], [], [], []];
      for (const n of filtered) byCol[n.col].push(n);

      let maxRow = 0;
      for (let c = 0; c < 4; c++) {
        byCol[c].sort((a, b) => a.row - b.row);
        counts[c as 0 | 1 | 2 | 3] = byCol[c].length;
        byCol[c].forEach((n, idx) => {
          posMap.set(n.id, { x: COL_X[c], y: TOP_Y + idx * rowStep });
          if (idx > maxRow) maxRow = idx;
        });
      }

      const h = TOP_Y + Math.max(1, maxRow + 1) * rowStep + 14;
      return { visibleNodes: filtered, layoutPosMap: posMap, columnCounts: counts, svgHeight: h };
    }

    for (const n of MAP_NODES) {
      counts[n.col] += 1;
      posMap.set(n.id, { x: COL_X[n.col], y: TOP_Y + n.row * rowStep });
    }
    const h = TOP_Y + (MAX_NODE_ROW + 1) * rowStep + 14;
    return { visibleNodes: MAP_NODES, layoutPosMap: posMap, columnCounts: counts, svgHeight: h };
  }, [activeOverlayTrack, activityByFactory, isCompacted, myActivityOnly, rowStep, track]);

  const visibleNodeIdSet = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);

  const focusNode = useMemo(() => {
    const exact = nodeMap.get(selectedId);
    if (exact && (!isCompacted || visibleNodeIdSet.has(exact.id))) return exact;
    return visibleNodes[0] || nodeMap.get("physics") || MAP_NODES[0];
  }, [isCompacted, nodeMap, selectedId, visibleNodeIdSet, visibleNodes]);

  const incomingEdges = useMemo(
    () => MAP_EDGES.filter((e) => e.to === focusNode.id && (!isCompacted || visibleNodeIdSet.has(e.from))),
    [focusNode.id, isCompacted, visibleNodeIdSet]
  );
  const outgoingEdges = useMemo(
    () => MAP_EDGES.filter((e) => e.from === focusNode.id && (!isCompacted || visibleNodeIdSet.has(e.to))),
    [focusNode.id, isCompacted, visibleNodeIdSet]
  );

  const visibleEdges = useMemo(
    () =>
      isCompacted
        ? MAP_EDGES.filter((e) => visibleNodeIdSet.has(e.from) && visibleNodeIdSet.has(e.to))
        : MAP_EDGES,
    [isCompacted, visibleNodeIdSet]
  );

  const neighborIds = useMemo(() => {
    const set = new Set<string>([focusNode.id]);
    for (const e of incomingEdges) set.add(e.from);
    for (const e of outgoingEdges) set.add(e.to);
    return set;
  }, [focusNode.id, incomingEdges, outgoingEdges]);

  const overlaySequencePaths = useMemo(() => {
    if (!activeOverlayTrack) return [];
    const arcs: { key: string; d: string }[] = [];
    for (let i = 0; i < activeOverlayTrack.stops.length - 1; i++) {
      const aNode = nodeMap.get(activeOverlayTrack.stops[i].factoryId);
      const bNode = nodeMap.get(activeOverlayTrack.stops[i + 1].factoryId);
      if (!aNode || !bNode) continue;
      const p1 = layoutPosMap.get(aNode.id);
      const p2 = layoutPosMap.get(bNode.id);
      if (!p1 || !p2) continue;
      const y1 = p1.y + nodeH / 2;
      const y2 = p2.y + nodeH / 2;
      let d = "";
      if (aNode.col < bNode.col) {
        const x1 = p1.x + NODE_W;
        const x2 = p2.x;
        const dx = Math.max(36, (x2 - x1) * 0.45);
        d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      } else if (aNode.col === bNode.col) {
        const xRight = p1.x + NODE_W;
        const offset = 22 + Math.min(20, Math.abs(y2 - y1) * 0.08);
        d = `M ${xRight} ${y1} C ${xRight + offset} ${y1}, ${xRight + offset} ${y2}, ${xRight} ${y2}`;
      } else {
        const x1 = p1.x;
        const x2 = p2.x + NODE_W;
        const dx = Math.max(36, (x1 - x2) * 0.45);
        d = `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`;
      }
      arcs.push({ key: `${aNode.id}->${bNode.id}-${i}`, d });
    }
    return arcs;
  }, [activeOverlayTrack, layoutPosMap, nodeH, nodeMap]);

  const scrollNodeIntoView = useCallback((nodeId: string, behavior: ScrollBehavior = "smooth") => {
    const container = graphScrollRef.current;
    if (!container) return;
    const nodeEl = container.querySelector<SVGGElement>(`[data-map-node="${nodeId}"]`);
    if (!nodeEl) return;

    const cRect = container.getBoundingClientRect();
    const nRect = nodeEl.getBoundingClientRect();
    const stickyEl = container.querySelector<HTMLElement>('[data-map-sticky-headers="true"]');
    const stickyH = stickyEl ? stickyEl.getBoundingClientRect().height : 48;

    const visibleTop = cRect.top + stickyH + 10;
    const visibleBottom = cRect.bottom - 12;

    if (nRect.top < visibleTop || nRect.bottom > visibleBottom) {
      const targetOffset = nRect.top - (cRect.top + stickyH) - (cRect.height - stickyH) * 0.3;
      container.scrollTo({
        top: Math.max(0, container.scrollTop + targetOffset),
        behavior,
      });
    }
  }, []);

  const selectAndScroll = useCallback(
    (nodeId: string) => {
      setSelectedId(nodeId);
      setInspectorOpen(true);
      pendingScrollIdRef.current = nodeId;
      requestAnimationFrame(() => scrollNodeIntoView(nodeId, "smooth"));
    },
    [scrollNodeIntoView]
  );

  useEffect(() => {
    if (!open || mode !== "graph") return;
    const target = pendingScrollIdRef.current;
    if (!target) return;
    pendingScrollIdRef.current = null;
    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => scrollNodeIntoView(target, "smooth"));
    });
    return () => cancelAnimationFrame(raf1);
  }, [open, mode, overlayTrackId, track, isCompacted, denseMode, scrollNodeIntoView]);

  const handleTrackChange = (nextTrack: MapTrack) => {
    setTrack(nextTrack);
    if (nextTrack !== "all") {
      const matching = MAP_NODES.filter((n) => n.tracks.includes(nextTrack));
      if (matching.length > 0 && !matching.some((n) => n.id === selectedId)) {
        setSelectedId(matching[0].id);
        pendingScrollIdRef.current = matching[0].id;
      }
    }
    if (graphScrollRef.current) {
      graphScrollRef.current.scrollTop = 0;
    }
  };

  const handleOverlayChange = (nextOverlayId: string) => {
    setOverlayTrackId(nextOverlayId);
    if (nextOverlayId) {
      const gt = allTracks.find((t) => t.id === nextOverlayId);
      if (gt?.stops[0]) {
        setSelectedId(gt.stops[0].factoryId);
        pendingScrollIdRef.current = gt.stops[0].factoryId;
      }
    }
  };

  const filteredGuidedTracks = useMemo(() => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) return allTracks;
    return allTracks.filter(
      (gt) =>
        gt.title.toLowerCase().includes(q) ||
        gt.subtitle.toLowerCase().includes(q) ||
        gt.estimatedLabel.toLowerCase().includes(q)
    );
  }, [allTracks, trackQuery]);

  const selectedGuidedTrack = useMemo(
    () => allTracks.find((t) => t.id === selectedTrackId) || allTracks[0],
    [allTracks, selectedTrackId]
  );

  const builderCandidates = useMemo(() => {
    const q = builderPickerQuery.trim().toLowerCase();
    return MAP_NODES.filter((n) => n.wing !== "upcoming").filter((n) =>
      q ? n.title.toLowerCase().includes(q) || n.shortTag.toLowerCase().includes(q) || n.id.includes(q) : true
    );
  }, [builderPickerQuery]);

  const handleTogglePin = (trackId: string) => {
    const next = pinnedTrackId === trackId ? null : trackId;
    setActiveTrackId(next);
    setPinnedTrackId(next);
  };

  const handleViewTrackOnGraph = (trackId: string) => {
    setOverlayTrackId(trackId);
    const gt = allTracks.find((t) => t.id === trackId);
    if (gt?.stops[0]) {
      setSelectedId(gt.stops[0].factoryId);
      pendingScrollIdRef.current = gt.stops[0].factoryId;
    }
    setInspectorOpen(true);
    setMode("graph");
  };

  const handleOpenBuilder = () => {
    setBuilderTitle("");
    setBuilderSubtitle("");
    setBuilderAccent(CUSTOM_TRACK_ACCENTS[0]);
    setBuilderPickerQuery("");
    setBuilderStops([]);
    setBuilderOpen(true);
  };

  const handleAddBuilderStop = (node: MapNode) => {
    if (builderStops.some((s) => s.factoryId === node.id)) return;
    setBuilderStops((prev) => [
      ...prev,
      {
        factoryId: node.id,
        label: node.title,
        why: node.summary.slice(0, 120),
      },
    ]);
  };

  const handleMoveBuilderStop = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= builderStops.length) return;
    setBuilderStops((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleSaveCustomTrack = () => {
    const title = builderTitle.trim();
    if (!title || builderStops.length === 0) return;
    const id = `custom-${Date.now()}`;
    const newTrack: GuidedTrack = {
      id,
      title,
      subtitle: builderSubtitle.trim() || `Custom ${builderStops.length}-stop learning path.`,
      accent: builderAccent,
      estimatedLabel: `${builderStops.length} stops · Custom`,
      stops: builderStops,
      isCustom: true,
    };
    saveCustomTrack(newTrack);
    setActiveTrackId(id);
    setAllTracks(getAllTracks());
    setPinnedTrackId(id);
    setSelectedTrackId(id);
    setBuilderOpen(false);
  };

  const handleDeleteCustomTrack = (trackId: string) => {
    deleteCustomTrack(trackId);
    const refreshed = getAllTracks();
    setAllTracks(refreshed);
    setPinnedTrackId(getActiveTrackId());
    if (overlayTrackId === trackId) setOverlayTrackId("");
    if (selectedTrackId === trackId && refreshed[0]) setSelectedTrackId(refreshed[0].id);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-2 sm:p-3 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="CogWorks Curriculum & Prerequisite Map"
    >
      <div
        data-curriculum-map-modal="true"
        className="flex h-[94vh] max-h-[94vh] w-[96vw] max-w-[1520px] flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-[#0a101d] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-slate-900/80 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
              {mode === "graph" ? <GitFork className="h-4 w-4" /> : <Route className="h-4 w-4" />}
            </span>
            <div>
              <h2 className="text-sm font-bold leading-tight text-white">AI University Curriculum &amp; Guided Tracks</h2>
              <p className="text-[11px] text-slate-400">
                {mode === "graph"
                  ? "Click any node to trace prerequisites & unlocks, or compact a Guided Track"
                  : "Follow curated cross-factory sequences — pin any track to your Hub ribbon"}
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
                Guided Tracks ({allTracks.length})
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
            {/* Graph Track Filter & Layout Controls Sub-bar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/70 px-4 py-2">
              <div className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-800 bg-slate-900 p-0.5 text-[11px]">
                {TRACKS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTrackChange(t.id)}
                    className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                      track === t.id ? "bg-indigo-500/25 text-indigo-200" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span className="text-slate-400">Overlay:</span>
                  <select
                    value={overlayTrackId}
                    onChange={(e) => handleOverlayChange(e.target.value)}
                    className="max-w-[200px] bg-transparent font-semibold text-amber-200 focus:outline-none"
                    aria-label="Overlay Guided Track"
                  >
                    <option value="" className="bg-slate-950 text-slate-300">
                      None
                    </option>
                    {allTracks.map((gt) => (
                      <option key={gt.id} value={gt.id} className="bg-slate-950 text-white">
                        {gt.isCustom ? `★ ${gt.title}` : gt.title}
                      </option>
                    ))}
                  </select>
                  {overlayTrackId && (
                    <button
                      type="button"
                      onClick={() => handleOverlayChange("")}
                      aria-label="Clear track overlay"
                      title="Clear track overlay"
                      className="ml-0.5 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {hasActiveFilter && (
                  <button
                    type="button"
                    data-map-compact-toggle={isCompacted ? "compact" : "full"}
                    onClick={() => setCompactFiltered((v) => !v)}
                    title={
                      compactFiltered
                        ? "Packing filtered nodes from top — click for full map positions"
                        : "Showing full map positions — click to compact filtered nodes"
                    }
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                      compactFiltered
                        ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>{compactFiltered ? "Compact Filter" : "Full Map"}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMyActivityOnly((v) => !v)}
                  title="Filter graph to studios with your notes, chats, drills, or reviews"
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                    myActivityOnly
                      ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-100"
                      : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                  }`}
                >
                  <span>My Activity</span>
                </button>

                <button
                  type="button"
                  data-map-heat-toggle={heatOverlay ? "on" : "off"}
                  onClick={() => setHeatOverlay((v) => !v)}
                  title="Highlight studios by exploration & SQLite study activity"
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                    heatOverlay
                      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-200"
                      : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>Heat Overlay</span>
                </button>

                <button
                  type="button"
                  data-map-density-toggle={denseMode ? "dense" : "comfy"}
                  onClick={() => setDenseMode((v) => !v)}
                  title="Switch card density between compact and comfortable row height"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  <span>{denseMode ? "Dense Rows" : "Comfy Rows"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInspectorOpen((v) => !v)}
                  aria-label={inspectorOpen ? "Collapse details panel" : "Expand details panel"}
                  title={inspectorOpen ? "Collapse details panel" : "Expand details panel"}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                    inspectorOpen
                      ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-200"
                      : "border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                  }`}
                >
                  {inspectorOpen ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">Inspector</span>
                </button>
              </div>
            </div>

            {/* Graph Main Workspace: Scrollable Canvas + Right Inspector Rail */}
            <div className="flex min-h-0 flex-1 overflow-hidden bg-[#070b14]">
              {/* Scrollable SVG Canvas w/ Sticky Column Headers */}
              <div ref={graphScrollRef} className="min-h-0 min-w-0 flex-1 overflow-auto px-3 pb-3">
                <div className="mx-auto w-full min-w-[740px]">
                  <div
                    data-map-sticky-headers="true"
                    className="sticky top-0 z-10 grid grid-cols-4 gap-3 border-b border-slate-800/80 bg-[#070b14]/95 py-2 backdrop-blur-sm"
                  >
                    {COL_HEADERS.map((ch) => (
                      <div
                        key={ch.col}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-[#0d1424] px-2.5 py-1.5"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[11.5px] font-bold text-slate-100">{ch.title}</div>
                          <div className="truncate text-[9.5px] text-slate-400">{ch.subtitle}</div>
                        </div>
                        <span className="shrink-0 rounded-md border border-slate-700/80 bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                          {columnCounts[ch.col]}
                        </span>
                      </div>
                    ))}
                  </div>

                  <svg
                    data-curriculum-map-svg="true"
                    viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
                    className="mx-auto mt-2 block w-full select-none"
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
                      <clipPath id="map-node-clip-std">
                        <rect x={24} y={0} width={223} height={54} />
                      </clipPath>
                      <clipPath id="map-node-clip-badge">
                        <rect x={24} y={0} width={200} height={54} />
                      </clipPath>
                    </defs>

                    {/* Tier Columns Background Rails */}
                    {COL_HEADERS.map((ch) => (
                      <rect
                        key={ch.col}
                        x={COL_RECT_X[ch.col]}
                        y={2}
                        width={COL_RECT_W}
                        height={svgHeight - 6}
                        rx={14}
                        fill="#0d1424"
                        fillOpacity={0.5}
                        stroke="#1e293b"
                        strokeWidth={1}
                        pointerEvents="none"
                      />
                    ))}

                    {/* Prerequisite & Unlock Edges */}
                    {visibleEdges.map((edge) => {
                      const src = nodeMap.get(edge.from);
                      const dst = nodeMap.get(edge.to);
                      if (!src || !dst) return null;
                      const p1 = layoutPosMap.get(src.id);
                      const p2 = layoutPosMap.get(dst.id);
                      if (!p1 || !p2) return null;
                      const y1 = p1.y + nodeH / 2;
                      const y2 = p2.y + nodeH / 2;
                      let d = "";
                      if (src.col < dst.col) {
                        const x1 = p1.x + NODE_W;
                        const x2 = p2.x;
                        const dx = Math.max(36, (x2 - x1) * 0.48);
                        d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
                      } else if (src.col === dst.col) {
                        const xRight = p1.x + NODE_W;
                        const arcOffset = 22 + Math.min(18, Math.abs(y2 - y1) * 0.08);
                        d = `M ${xRight} ${y1} C ${xRight + arcOffset} ${y1}, ${xRight + arcOffset} ${y2}, ${xRight} ${y2}`;
                      } else {
                        const x1 = p1.x;
                        const x2 = p2.x + NODE_W;
                        const dx = Math.max(36, (x1 - x2) * 0.48);
                        d = `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`;
                      }

                      const isIncoming = edge.to === focusNode.id;
                      const isOutgoing = edge.from === focusNode.id;
                      const inTrack = track === "all" || (src.tracks.includes(track) && dst.tracks.includes(track));

                      let stroke = "#334155";
                      let strokeOpacity = activeOverlayTrack ? (isCompacted ? 0.2 : 0.12) : inTrack ? 0.28 : 0.08;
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
                          strokeWidth={2.5}
                          strokeDasharray="6 4"
                          markerEnd="url(#map-arrow-track)"
                          pointerEvents="none"
                        />
                      ))}

                    {/* Subject Nodes */}
                    {visibleNodes.map((n) => {
                      const pos = layoutPosMap.get(n.id);
                      if (!pos) return null;
                      const isSelected = n.id === focusNode.id;
                      const isHovered = hoveredId === n.id;
                      const isNeighbor = neighborIds.has(n.id);
                      const inTrack = track === "all" || n.tracks.includes(track);
                      const isUpcoming = n.wing === "upcoming";
                      const overlayStep = overlayStepMap.get(n.id);
                      const dimmedByOverlay = Boolean(activeOverlayTrack) && !overlayStep && !isSelected;
                      const opacity = isCompacted
                        ? dimmedByOverlay
                          ? 0.45
                          : 1
                        : dimmedByOverlay
                        ? 0.28
                        : !inTrack && !isSelected && !isNeighbor
                        ? 0.25
                        : 1;

                      const heat = nodeHeatMap.get(n.id) || { tier: 0 as const, total: 0 };
                      const heatStroke =
                        heatOverlay && !isUpcoming
                          ? heat.tier === 3
                            ? "#fbbf24"
                            : heat.tier === 2
                            ? "#22d3ee"
                            : heat.tier === 1
                            ? "#34d399"
                            : undefined
                          : undefined;
                      const heatFill =
                        heatOverlay && !isUpcoming && !isSelected && !isHovered
                          ? heat.tier === 3
                            ? "#1a170c"
                            : heat.tier === 2
                            ? "#0c1c26"
                            : heat.tier === 1
                            ? "#0b1a17"
                            : "#0b1120"
                          : isSelected
                          ? "#162036"
                          : isHovered
                          ? "#111b30"
                          : "#0b1120";
                      const dotCy = denseMode ? 14 : 17;
                      const titleY = denseMode ? 17.5 : 20.5;
                      const tagY = denseMode ? 31.5 : 36;
                      const badgeY = denseMode ? 4 : 6;

                      return (
                        <g
                          key={n.id}
                          data-map-node={n.id}
                          transform={`translate(${pos.x}, ${pos.y})`}
                          opacity={opacity}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredId(n.id)}
                          onMouseLeave={() => setHoveredId((prev) => (prev === n.id ? null : prev))}
                          onClick={() => {
                            setSelectedId(n.id);
                            setInspectorOpen(true);
                          }}
                          onDoubleClick={() => {
                            if (!isUpcoming) onLaunchFactory(n.id);
                          }}
                        >
                          <rect
                            x={0}
                            y={0}
                            width={NODE_W}
                            height={nodeH}
                            rx={11}
                            fill={heatFill}
                            stroke={
                              isSelected
                                ? "#f8fafc"
                                : overlayStep && activeOverlayTrack
                                ? activeOverlayTrack.accent
                                : isHovered || isNeighbor
                                ? n.accent
                                : heatStroke || "#1e293b"
                            }
                            strokeWidth={isSelected ? 2 : overlayStep ? 2 : isHovered ? 1.8 : isNeighbor ? 1.5 : heatStroke ? 1.4 : 1}
                            strokeDasharray={isUpcoming ? "4 3" : undefined}
                          />
                          <circle cx={15} cy={dotCy} r={denseMode ? 4 : 4.5} fill={n.accent} />
                          <g clipPath={overlayStep || (heatOverlay && heat.total > 0) ? "url(#map-node-clip-badge)" : "url(#map-node-clip-std)"}>
                            <text
                              x={26}
                              y={titleY}
                              fill={isUpcoming ? "#94a3b8" : "#f8fafc"}
                              fontSize={denseMode ? 11.5 : 12}
                              fontWeight={700}
                            >
                              {n.title}
                            </text>
                            <text
                              x={26}
                              y={tagY}
                              fill={isUpcoming ? "#64748b" : "#94a3b8"}
                              fontSize={denseMode ? 9.5 : 10}
                            >
                              {n.shortTag}
                            </text>
                          </g>

                          {heatOverlay && !overlayStep && heat.total > 0 && (
                            <g transform={`translate(${NODE_W - 28}, ${badgeY + 2})`}>
                              <rect
                                x={0}
                                y={0}
                                width={22}
                                height={14}
                                rx={7}
                                fill={heat.tier === 3 ? "#f59e0b" : "#06b6d4"}
                                fillOpacity={0.22}
                                stroke={heat.tier === 3 ? "#fbbf24" : "#22d3ee"}
                                strokeWidth={0.8}
                              />
                              <text
                                x={11}
                                y={10.2}
                                textAnchor="middle"
                                fill={heat.tier === 3 ? "#fde68a" : "#cffafe"}
                                fontSize={8.5}
                                fontWeight={700}
                              >
                                {heat.total > 99 ? "99+" : heat.total}
                              </text>
                            </g>
                          )}

                          {overlayStep && activeOverlayTrack && (
                            <g transform={`translate(${NODE_W - 23}, ${badgeY})`}>
                              <circle cx={8} cy={8} r={8.5} fill={activeOverlayTrack.accent} />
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
              </div>

              {/* Right Side Inspector Rail */}
              {inspectorOpen && (
                <aside
                  data-curriculum-map-inspector="true"
                  className="flex w-[290px] lg:w-[324px] shrink-0 flex-col border-l border-slate-800 bg-slate-900/90 min-h-0"
                >
                  {/* Pinned Top Summary + Launch Action */}
                  <div className="shrink-0 space-y-2.5 border-b border-slate-800 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: focusNode.accent }}
                        />
                        <div className="min-w-0">
                          <h3
                            className="text-sm font-bold leading-snug text-white"
                            data-inspector-title="true"
                          >
                            {focusNode.title}
                          </h3>
                          <span className="mt-1 inline-block rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-300">
                            {focusNode.wing === "upcoming" ? "Upcoming Roadmap Prereq" : focusNode.shortTag}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectorOpen(false)}
                        aria-label="Close inspector panel"
                        title="Collapse inspector"
                        className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                      >
                        <PanelRightClose className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-300">{focusNode.summary}</p>

                    {activityByFactory[focusNode.id] && (
                      <div className="grid grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-slate-950/75 p-2 text-center text-[10px]">
                        <div>
                          <div className="font-mono font-bold text-cyan-300">{activityByFactory[focusNode.id].srs_reviews}</div>
                          <div className="text-slate-500">SRS</div>
                        </div>
                        <div>
                          <div className="font-mono font-bold text-emerald-300">{activityByFactory[focusNode.id].labs}</div>
                          <div className="text-slate-500">Labs</div>
                        </div>
                        <div>
                          <div className="font-mono font-bold text-indigo-300">{activityByFactory[focusNode.id].athena_messages}</div>
                          <div className="text-slate-500">Athena</div>
                        </div>
                        <div>
                          <div className="font-mono font-bold text-amber-300">
                            {activityByFactory[focusNode.id].codex_notes + activityByFactory[focusNode.id].saved_discussions}
                          </div>
                          <div className="text-slate-500">Notes</div>
                        </div>
                      </div>
                    )}

                    {focusNode.wing === "upcoming" ? (
                      <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-400">
                        <Compass className="h-3.5 w-3.5" />
                        <span>Planned Prerequisite Node</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onLaunchFactory(focusNode.id)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                        style={{ backgroundColor: focusNode.accent }}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Open {focusNode.title}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Scrollable Prerequisites, Unlocks & Active Track Sequence */}
                  <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-xs">
                    {activeOverlayTrack && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          <span>Track Sequence ({activeOverlayTrack.stops.length})</span>
                        </div>
                        <div className="space-y-1">
                          {activeOverlayTrack.stops.map((st, idx) => {
                            const stNode = nodeMap.get(st.factoryId);
                            const isCur = st.factoryId === focusNode.id;
                            return (
                              <button
                                key={`${activeOverlayTrack.id}-seq-${idx}`}
                                type="button"
                                onClick={() => selectAndScroll(st.factoryId)}
                                className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition ${
                                  isCur
                                    ? "border-amber-400/50 bg-amber-500/15 text-white"
                                    : "border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:text-white"
                                }`}
                              >
                                <span
                                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold text-slate-950"
                                  style={{ backgroundColor: activeOverlayTrack.accent }}
                                >
                                  {idx + 1}
                                </span>
                                <span className="min-w-0 truncate text-[11px] font-semibold">
                                  {stNode?.title || st.factoryId}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                        <span>Feeds Into Here</span>
                        <span className="text-[10px] font-semibold text-cyan-400/80">{incomingEdges.length}</span>
                      </div>
                      {incomingEdges.length === 0 ? (
                        <p className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-2.5 py-2 text-[11px] text-slate-500">
                          Zero prerequisites — jump straight in.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {incomingEdges.map((e) => {
                            const src = nodeMap.get(e.from);
                            if (!src) return null;
                            return (
                              <button
                                key={e.from}
                                type="button"
                                onClick={() => selectAndScroll(src.id)}
                                className="w-full rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-2 text-left transition hover:border-cyan-400/50 hover:bg-cyan-500/15"
                              >
                                <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-cyan-200">
                                  <span className="truncate">{src.title}</span>
                                  <ArrowRight className="h-3 w-3 shrink-0 opacity-70" />
                                </div>
                                <div className="mt-0.5 text-[10.5px] leading-snug text-slate-400">{e.why}</div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        <span>Unlocks</span>
                        <span className="text-[10px] font-semibold text-amber-400/80">{outgoingEdges.length}</span>
                      </div>
                      {outgoingEdges.length === 0 ? (
                        <p className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-2.5 py-2 text-[11px] text-slate-500">
                          Capstone studio.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {outgoingEdges.map((e) => {
                            const dst = nodeMap.get(e.to);
                            if (!dst) return null;
                            return (
                              <button
                                key={e.to}
                                type="button"
                                onClick={() => selectAndScroll(dst.id)}
                                className="w-full rounded-xl border border-amber-500/25 bg-amber-500/10 px-2.5 py-2 text-left transition hover:border-amber-400/50 hover:bg-amber-500/15"
                              >
                                <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-amber-200">
                                  <span className="truncate">{dst.title}</span>
                                  <ArrowRight className="h-3 w-3 shrink-0 opacity-70" />
                                </div>
                                <div className="mt-0.5 text-[10.5px] leading-snug text-slate-400">{e.why}</div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </aside>
              )}
            </div>
          </>
        ) : (
          /* Guided Tracks Mode */
          <div className="flex min-h-0 flex-1 overflow-hidden bg-[#070b14]">
            {/* Left Track Selector Rail */}
            <div className="flex w-[290px] lg:w-[340px] shrink-0 flex-col border-r border-slate-800 min-h-0">
              <div className="shrink-0 space-y-2 border-b border-slate-800/80 px-3 py-2.5">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <span>Tracks ({allTracks.length})</span>
                  <button
                    type="button"
                    data-custom-track-new="true"
                    onClick={handleOpenBuilder}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold normal-case text-indigo-200 hover:bg-indigo-500/25"
                  >
                    <Plus className="h-3 w-3" />
                    Custom Track
                  </button>
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={trackQuery}
                    onChange={(e) => setTrackQuery(e.target.value)}
                    placeholder="Filter tracks..."
                    aria-label="Filter Guided Tracks"
                    className="h-7.5 w-full rounded-lg border border-slate-800 bg-slate-900 pl-8 pr-2.5 text-[11px] text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2.5">
                {filteredGuidedTracks.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-center text-[11px] text-slate-400">
                    No tracks match &ldquo;{trackQuery}&rdquo;
                  </div>
                ) : (
                  filteredGuidedTracks.map((gt) => {
                    const isSelected = gt.id === selectedGuidedTrack.id;
                    const isPinned = pinnedTrackId === gt.id;
                    const exploredCount = gt.stops.filter((s) =>
                      isTrackStopExplored(gt.id, s.factoryId, discoveries, completedStopKeys)
                    ).length;
                    const pct = gt.stops.length > 0 ? Math.round((exploredCount / gt.stops.length) * 100) : 0;

                    return (
                      <button
                        key={gt.id}
                        type="button"
                        data-guided-track-item={gt.id}
                        onClick={() => {
                          setBuilderOpen(false);
                          setSelectedTrackId(gt.id);
                        }}
                        className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                          isSelected
                            ? "bg-slate-900 shadow-md"
                            : "border-slate-800/90 bg-slate-900/45 hover:border-slate-700 hover:bg-slate-900/75"
                        }`}
                        style={isSelected ? { borderColor: `${gt.accent}88` } : undefined}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-3 w-1 shrink-0 rounded-full"
                              style={{ backgroundColor: gt.accent }}
                            />
                            <span className="truncate text-xs font-bold text-white">{gt.title}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {gt.isCustom && (
                              <span className="rounded-full border border-indigo-400/45 bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-indigo-200">
                                Custom
                              </span>
                            )}
                            {isPinned && (
                              <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-400/50 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                                <Pin className="h-2.5 w-2.5" />
                                Pin
                              </span>
                            )}
                            <span className="text-[10px] font-bold" style={{ color: gt.accent }}>
                              {exploredCount}/{gt.stops.length}
                            </span>
                          </div>
                        </div>

                        <p className="mt-1 truncate text-[10.5px] text-slate-400">{gt.subtitle}</p>

                        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${pct}%`, backgroundColor: gt.accent }}
                          />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Selected Track Timeline or Custom Track Builder */}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              {builderOpen ? (
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-white">Build Custom Learning Track</h3>
                      <p className="text-xs text-slate-400">
                        Assemble your own multi-studio syllabus and pin it directly to the Hub ribbon.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBuilderOpen(false)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="space-y-1 text-xs">
                      <span className="font-semibold text-slate-300">Track Title</span>
                      <input
                        type="text"
                        value={builderTitle}
                        onChange={(e) => setBuilderTitle(e.target.value)}
                        placeholder="e.g. Weekend Complexity Sprint"
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-indigo-400 focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1 text-xs">
                      <span className="font-semibold text-slate-300">Short Subtitle</span>
                      <input
                        type="text"
                        value={builderSubtitle}
                        onChange={(e) => setBuilderSubtitle(e.target.value)}
                        placeholder="What ties these studios together?"
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-indigo-400 focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-300">Accent:</span>
                    {CUSTOM_TRACK_ACCENTS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setBuilderAccent(hex)}
                        className={`h-5 w-5 rounded-full border-2 transition ${
                          builderAccent === hex ? "border-white scale-110" : "border-transparent opacity-70"
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Select accent ${hex}`}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {/* Studio picker */}
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Add Studios ({builderCandidates.length})
                      </div>
                      <input
                        type="text"
                        value={builderPickerQuery}
                        onChange={(e) => setBuilderPickerQuery(e.target.value)}
                        placeholder="Search studios to add..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                      />
                      <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
                        {builderCandidates.map((n) => {
                          const added = builderStops.some((s) => s.factoryId === n.id);
                          return (
                            <button
                              key={n.id}
                              type="button"
                              disabled={added}
                              onClick={() => handleAddBuilderStop(n)}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                                added
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200 opacity-70"
                                  : "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-600"
                              }`}
                            >
                              <span className="truncate font-semibold">{n.title}</span>
                              <span className="shrink-0 text-[10px]">{added ? "Added" : "+ Add"}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Ordered stops */}
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Selected Sequence ({builderStops.length})
                      </div>
                      {builderStops.length === 0 ? (
                        <p className="py-8 text-center text-xs text-slate-500">
                          Click studios on the left to build your sequence.
                        </p>
                      ) : (
                        <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
                          {builderStops.map((stop, idx) => (
                            <div
                              key={`${stop.factoryId}-${idx}`}
                              className="space-y-1 rounded-lg border border-slate-800 bg-slate-950/75 p-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate font-semibold text-white">
                                  {idx + 1}. {stop.label}
                                </span>
                                <div className="flex shrink-0 items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => handleMoveBuilderStop(idx, -1)}
                                    disabled={idx === 0}
                                    className="rounded p-0.5 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveBuilderStop(idx, 1)}
                                    disabled={idx === builderStops.length - 1}
                                    className="rounded p-0.5 text-slate-400 hover:bg-slate-800 disabled:opacity-30"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setBuilderStops((prev) => prev.filter((_, i) => i !== idx))
                                    }
                                    className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                              <input
                                type="text"
                                value={stop.why}
                                onChange={(e) =>
                                  setBuilderStops((prev) =>
                                    prev.map((s, i) => (i === idx ? { ...s, why: e.target.value } : s))
                                  )
                                }
                                placeholder="Why this stop?"
                                className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 focus:border-indigo-400 focus:outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      disabled={!builderTitle.trim() || builderStops.length === 0}
                      onClick={handleSaveCustomTrack}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/60 bg-indigo-500/25 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500/35 disabled:opacity-40"
                    >
                      <Pin className="h-3.5 w-3.5" />
                      Save &amp; Pin Track
                    </button>
                  </div>
                </div>
              ) : (
              <>
              <div className="shrink-0 border-b border-slate-800 bg-slate-900/60 px-5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{selectedGuidedTrack.title}</h3>
                    <span
                      className="rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        borderColor: `${selectedGuidedTrack.accent}66`,
                        backgroundColor: `${selectedGuidedTrack.accent}1a`,
                        color: selectedGuidedTrack.accent,
                      }}
                    >
                      {selectedGuidedTrack.estimatedLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-300">
                      Zero Grades · Self-Paced
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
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

                    {selectedGuidedTrack.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomTrack(selectedGuidedTrack.id)}
                        title="Delete custom track"
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/12 px-2.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-1 text-xs leading-snug text-slate-300">{selectedGuidedTrack.subtitle}</p>
              </div>

              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-5 py-3.5">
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
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 transition ${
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
                          className={`mt-0.5 flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                            explored
                              ? "border-emerald-400 bg-emerald-500/25 text-emerald-200"
                              : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                          }`}
                        >
                          {explored ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </button>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="text-[11px] font-bold uppercase tracking-wider"
                              style={{ color: node?.accent || selectedGuidedTrack.accent }}
                            >
                              {node?.title || stop.factoryId}
                            </span>
                            {explored && (
                              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-200">
                                Explored
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-bold text-white">{stop.label}</div>
                          <p className="text-xs leading-snug text-slate-300">{stop.why}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onLaunchFactory(stop.factoryId, stop.tab)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:brightness-110"
                        style={{ backgroundColor: node?.accent || selectedGuidedTrack.accent }}
                      >
                        <span>Jump to Stop</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
              </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
