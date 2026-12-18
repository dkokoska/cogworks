import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, ArrowRight, GitCommitHorizontal, Loader2, MessageSquareQuote, Shuffle, Sparkles, Waypoints, X } from "lucide-react";
import { cogworksApi } from "../api";
import {
  CURATED_BRIDGES,
  findCuratedBridge,
  findShortestBridgePath,
} from "../conceptBridges";
import { MAP_NODES } from "../curriculumGraph";
import { useGlassSurface } from "../glassSurface";
import type { ConceptBridgeSynthesis, FactoryInfo } from "../types";
import { GlassOpacityControl } from "./GlassOpacityControl";
import { RichTutorText } from "./RichTutorText";

export function ConceptBridgesModal({
  open,
  initialFactoryA,
  factories,
  onClose,
  onLaunchFactory,
}: {
  open: boolean;
  initialFactoryA?: string;
  factories: FactoryInfo[];
  onClose: () => void;
  onLaunchFactory: (factoryId: string, tab?: string) => void;
}) {
  const activeFactories = useMemo(
    () => factories.filter((f) => f.status === "active"),
    [factories]
  );

  const [factoryA, setFactoryA] = useState<string>(initialFactoryA || "music");
  const [factoryB, setFactoryB] = useState<string>(() =>
    initialFactoryA === "quantum" ? "music" : "quantum"
  );
  const [aiBridge, setAiBridge] = useState<ConceptBridgeSynthesis | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const glass = useGlassSurface();

  useEffect(() => {
    if (!open) return;
    if (initialFactoryA && activeFactories.some((f) => f.id === initialFactoryA)) {
      setFactoryA(initialFactoryA);
      setFactoryB((prev) => {
        if (prev && prev !== initialFactoryA) return prev;
        return initialFactoryA === "quantum" ? "music" : "quantum";
      });
    }
    setAiBridge(null);
    setAiError("");
  }, [open, initialFactoryA, activeFactories]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const factoryMap = useMemo(() => {
    const m = new Map<string, { id: string; name: string; accent: string; summary: string }>();
    for (const f of activeFactories) {
      m.set(f.id, { id: f.id, name: f.name, accent: f.accent_color, summary: f.subtitle });
    }
    for (const n of MAP_NODES) {
      if (!m.has(n.id)) {
        m.set(n.id, { id: n.id, name: n.title, accent: n.accent, summary: n.summary });
      }
    }
    return m;
  }, [activeFactories]);

  const infoA = factoryMap.get(factoryA) || { id: factoryA, name: factoryA, accent: "#22d3ee", summary: "" };
  const infoB = factoryMap.get(factoryB) || { id: factoryB, name: factoryB, accent: "#a855f7", summary: "" };

  const curatedMatch = useMemo(() => findCuratedBridge(factoryA, factoryB), [factoryA, factoryB]);
  const graphPath = useMemo(() => findShortestBridgePath(factoryA, factoryB), [factoryA, factoryB]);

  const handleSwap = () => {
    setFactoryA(factoryB);
    setFactoryB(factoryA);
    setAiBridge(null);
    setAiError("");
  };

  const handleSurpriseMe = () => {
    const candidates = CURATED_BRIDGES.filter(
      (b) => !(b.factoryA === factoryA && b.factoryB === factoryB) && !(b.factoryB === factoryA && b.factoryA === factoryB)
    );
    const pick = (candidates.length > 0 ? candidates : CURATED_BRIDGES)[
      Math.floor(Math.random() * Math.max(1, candidates.length))
    ];
    setFactoryA(pick.factoryA);
    setFactoryB(pick.factoryB);
    setAiBridge(null);
    setAiError("");
  };

  const handleSelectPair = (a: string, b: string) => {
    setFactoryA(a);
    setFactoryB(b);
    setAiBridge(null);
    setAiError("");
  };

  const handleSynthesizeAi = async () => {
    if (!factoryA || !factoryB || factoryA === factoryB) {
      setAiError("Choose two different factories to synthesize a bridge.");
      return;
    }
    setAiBusy(true);
    setAiError("");
    try {
      const pathNames = graphPath.nodeIds.map((id) => factoryMap.get(id)?.name || id);
      const res = await cogworksApi.synthesizeConceptBridge({
        factory_a: factoryA,
        factory_b: factoryB,
        graph_path: pathNames,
      });
      setAiBridge(res);
    } catch (err) {
      setAiError((err as Error).message || "Could not synthesize bridge.");
    } finally {
      setAiBusy(false);
    }
  };

  const handleTeachBridgeInFeynman = () => {
    const title = curatedMatch
      ? `${curatedMatch.bridge.title} (${infoA.name} <-> ${infoB.name})`
      : `How ${infoA.name} connects to ${infoB.name}`;
    const payload = {
      concept_title: title,
      source_factory_id: factoryA,
    };
    try {
      window.sessionStorage.setItem("cogworks_pending_feynman_topic_v1", JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("cogworks:feynman-load", { detail: payload }));
    onLaunchFactory("feynman", "teach");
  };

  if (!open) return null;

  const sameSelected = factoryA === factoryB;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-colors ${
        glass.isFrosted ? "bg-slate-950/35 backdrop-blur-[2px]" : "bg-slate-950/85 backdrop-blur-sm"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="CogWorks Concept Bridges"
    >
      <div
        data-concept-bridges-modal="true"
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        className="cw-glass-surface flex h-[min(92vh,820px)] max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 transition-[background-color,backdrop-filter] duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/80 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/40 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 text-cyan-200">
              <Waypoints className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">Athena&apos;s Concept Bridges · Cross-Studio Synthesis</h2>
              <p className="text-[11px] text-slate-400">
                Pick any two subjects to uncover shared mathematical skeletons, laws, and side-by-side play labs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <GlassOpacityControl
              glassOpacity={glass.glassOpacity}
              lastFrosted={glass.lastFrosted}
              isFrosted={glass.isFrosted}
              onUpdateOpacity={glass.updateGlassOpacity}
              onToggleMode={glass.toggleGlassMode}
              accent="cyan"
              ariaLabel="Concept Bridges background opacity"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Concept Bridges"
              className="rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Pair Picker Bar */}
        <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-b border-slate-800/80 bg-slate-950/70 px-5 py-3">
          <div className="flex min-w-[200px] flex-1 items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: infoA.accent }} />
            <select
              value={factoryA}
              onChange={(e) => handleSelectPair(e.target.value, factoryB)}
              aria-label="Select Factory A"
              data-bridge-select="a"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
            >
              {activeFactories.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            title="Swap factories"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/50 hover:text-white"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <div className="flex min-w-[200px] flex-1 items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: infoB.accent }} />
            <select
              value={factoryB}
              onChange={(e) => handleSelectPair(factoryA, e.target.value)}
              aria-label="Select Factory B"
              data-bridge-select="b"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-white focus:border-purple-400 focus:outline-none"
            >
              {activeFactories.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSurpriseMe}
            data-bridge-surprise="true"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Surprise Me</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-[#070b14] p-5">
          {/* Featured Surprising Bridges Chips */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Featured Cross-Disciplinary Bridges
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CURATED_BRIDGES.map((b) => {
                const isActive =
                  (b.factoryA === factoryA && b.factoryB === factoryB) ||
                  (b.factoryB === factoryA && b.factoryA === factoryB);
                const labelA = factoryMap.get(b.factoryA)?.name.split("&")[0].trim() || b.factoryA;
                const labelB = factoryMap.get(b.factoryB)?.name.split("&")[0].trim() || b.factoryB;
                return (
                  <button
                    key={b.id}
                    type="button"
                    data-bridge-chip={b.id}
                    onClick={() => handleSelectPair(b.factoryA, b.factoryB)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      isActive
                        ? "border-cyan-400/70 bg-cyan-500/20 text-cyan-100"
                        : "border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-600 hover:text-white"
                    }`}
                  >
                    {labelA} ↔ {labelB}
                  </button>
                );
              })}
            </div>
          </div>

          {sameSelected ? (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-xs text-amber-200">
              Select two different factories above to inspect how they bridge across the curriculum graph.
            </div>
          ) : (
            <>
              {/* Knowledge Graph Path Strip */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    <GitCommitHorizontal className="h-3.5 w-3.5" />
                    <span>Knowledge Graph Bridge Path</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {graphPath.nodeIds.length === 2 && graphPath.edgeWhys.length > 0
                      ? "Direct 1-hop conceptual link!"
                      : graphPath.edgeWhys.length > 0
                      ? `${graphPath.edgeWhys.length} hops via shared foundations`
                      : "Cross-wing synthesis pair"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {graphPath.nodeIds.map((nid, idx) => {
                    const nodeInfo = factoryMap.get(nid);
                    const whyNext = graphPath.edgeWhys[idx];
                    return (
                      <div key={`${nid}-${idx}`} className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLaunchFactory(nid)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1 font-semibold text-white hover:border-slate-500"
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: nodeInfo?.accent || "#22d3ee" }}
                          />
                          <span>{nodeInfo?.name || nid}</span>
                        </button>
                        {idx < graphPath.nodeIds.length - 1 && (
                          <span
                            title={whyNext || "Connected bridge"}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-400 cursor-help"
                          >
                            <ArrowRight className="h-3 w-3 text-cyan-400" />
                            {whyNext && <span className="hidden sm:inline max-w-[180px] truncate">{whyNext}</span>}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Curated Bridge Card (when available) */}
              {curatedMatch && (
                <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/20 p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                        Curated Pattern Bridge
                      </span>
                      <h3 className="text-lg font-bold text-white">{curatedMatch.bridge.title}</h3>
                      <p className="text-xs text-slate-300">{curatedMatch.bridge.tagline}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 text-xs text-slate-200">
                    <RichTutorText content={curatedMatch.bridge.sharedPattern} />
                    {curatedMatch.bridge.sharedFormula && (
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <span className="font-semibold text-indigo-300">Shared Law / Formula:</span>
                        <RichTutorText content={curatedMatch.bridge.sharedFormula} />
                      </div>
                    )}
                  </div>

                  {/* Side by Side Comparison */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: infoA.accent }}>
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: infoA.accent }} />
                          <span>In {infoA.name}</span>
                        </div>
                        <div className="text-sm font-bold text-white">{curatedMatch.sideA.heading}</div>
                        <p className="text-xs leading-relaxed text-slate-300">{curatedMatch.sideA.detail}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchFactory(factoryA, curatedMatch.sideA.tab)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                        style={{ backgroundColor: infoA.accent }}
                      >
                        <span>Open Lab</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/75 p-4 space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: infoB.accent }}>
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: infoB.accent }} />
                          <span>In {infoB.name}</span>
                        </div>
                        <div className="text-sm font-bold text-white">{curatedMatch.sideB.heading}</div>
                        <p className="text-xs leading-relaxed text-slate-300">{curatedMatch.sideB.detail}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchFactory(factoryB, curatedMatch.sideB.tab)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110"
                        style={{ backgroundColor: infoB.accent }}
                      >
                        <span>Open Lab</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Thought Experiment */}
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
                    <span className="font-bold uppercase tracking-wider text-amber-300">Dinner-Table Thought Experiment: </span>
                    <RichTutorText content={curatedMatch.bridge.thoughtExperiment} />
                  </div>
                </div>
              )}

              {/* Any-Pair AI Deep Bridge Synthesizer & Side-by-Side Launcher */}
              <div className="rounded-2xl border border-purple-500/35 bg-slate-900/75 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-white">
                      {curatedMatch ? "Generate a Fresh Angle with AI" : `Bridge ${infoA.name} & ${infoB.name}`}
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Synthesize a bespoke structural connection, shared math invariant, and thought experiment for this exact pair.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSynthesizeAi}
                      disabled={aiBusy}
                      data-bridge-synthesize-btn="true"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
                    >
                      {aiBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                      <span>{aiBusy ? "Athena is synthesizing..." : "Ask Athena to Synthesize Deep Bridge"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTeachBridgeInFeynman}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                      <span>Teach This Bridge in Feynman Studio</span>
                    </button>
                  </div>
                </div>

                {!curatedMatch && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{infoA.name}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">{infoA.summary}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchFactory(factoryA)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-950"
                        style={{ backgroundColor: infoA.accent }}
                      >
                        Open
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{infoB.name}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">{infoB.summary}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchFactory(factoryB)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-950"
                        style={{ backgroundColor: infoB.accent }}
                      >
                        Open
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}

                {aiError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                    {aiError}
                  </div>
                )}

                {aiBridge && (
                  <div className="rounded-2xl border border-purple-500/40 bg-slate-950/85 p-4 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-white">{aiBridge.headline}</h4>
                      <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-400">
                        {aiBridge.model_used}
                      </span>
                    </div>
                    <div className="text-slate-200">
                      <RichTutorText content={aiBridge.shared_pattern} />
                    </div>
                    {aiBridge.shared_formula && (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2">
                        <span className="font-semibold text-indigo-300">Shared Pattern / Equation:</span>
                        <RichTutorText content={aiBridge.shared_formula} />
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3 space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: infoA.accent }}>
                          Inside {infoA.name}
                        </div>
                        <RichTutorText content={aiBridge.in_a} />
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3 space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: infoB.accent }}>
                          Inside {infoB.name}
                        </div>
                        <RichTutorText content={aiBridge.in_b} />
                      </div>
                    </div>
                    <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-amber-100">
                      <span className="font-bold uppercase tracking-wider text-amber-300">Mini Challenge: </span>
                      <RichTutorText content={aiBridge.mini_challenge} />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
