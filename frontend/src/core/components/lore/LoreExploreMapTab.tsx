import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  GraduationCap,
  Layers,
  Sparkles,
} from "lucide-react";
import { CODEX_INTRO_CHAPTERS } from "../../codexIntroChapters";
import { UNIT_CURIOSITY_HOOKS } from "../../loreCuriosity";
import { openLabGuide, useNavigation } from "../../navigation";
import { CodexHeroArt } from "../CogWorksArt";
import { UnitZeroFoundationsDrawer, UnitZeroIntroDrawer } from "./ChapterZeroMapPanel";

export interface LoreUnitSummary {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  description: string;
  accent: string;
  durationMin?: number;
  keyConcepts?: string[];
}

export interface LoreHeroAction {
  title: string;
  subtitle?: string;
  highlight?: boolean;
  onClick: () => void;
}

export interface LoreExploreMapTabProps {
  accentColor: string;
  eyebrowIcon?: React.ReactNode;
  eyebrow: string;
  headline: string;
  description: string;
  exploredCount: number;
  heroActions: LoreHeroAction[];
  units: LoreUnitSummary[];
  labsByUnitId?: Record<string, { id: string; title: string; doneCount: number }>;
  onOpenCodexUnit: (unitId: string) => void;
  onOpenLab?: (labId: string) => void;
  onOpenSandboxUnit: (unitId: string) => void;
}

export function LoreExploreMapTab({
  accentColor,
  eyebrowIcon,
  eyebrow,
  headline,
  description,
  exploredCount,
  heroActions,
  units,
  labsByUnitId,
  onOpenCodexUnit,
  onOpenLab,
  onOpenSandboxUnit,
}: LoreExploreMapTabProps) {
  const { activeFactoryId } = useNavigation();
  const [liveExploredCount, setLiveExploredCount] = useState<number | null>(null);
  const [unit0Open, setUnit0Open] = useState(false);
  const [foundationsOpen, setFoundationsOpen] = useState(false);

  useEffect(() => {
    setLiveExploredCount(null);
    setUnit0Open(false);
    setFoundationsOpen(false);
  }, [activeFactoryId, exploredCount]);

  useEffect(() => {
    const onProgressUpdated = (ev: Event) => {
      const detail = (
        ev as CustomEvent<{ factoryId?: string; completedSteps?: Record<string, boolean> }>
      ).detail;
      if (detail?.factoryId === activeFactoryId && detail.completedSteps) {
        setLiveExploredCount(Object.values(detail.completedSteps).filter(Boolean).length);
      }
    };
    window.addEventListener("cogworks:lab-progress-updated", onProgressUpdated);
    return () => window.removeEventListener("cogworks:lab-progress-updated", onProgressUpdated);
  }, [activeFactoryId]);

  const displayedExploredCount = liveExploredCount !== null ? liveExploredCount : exploredCount;
  const unit0 = activeFactoryId ? CODEX_INTRO_CHAPTERS[activeFactoryId] : undefined;

  return (
    <div className="space-y-5">
      <div
        className="rounded-2xl border bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-5"
        style={{
          borderColor: `${accentColor}4d`,
          backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.92), ${accentColor}1c)`,
        }}
      >
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
          {/* Left: Unified Headline, Unit 0 Hook & Action Strip */}
          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                style={{ color: accentColor }}
              >
                {eyebrowIcon}
                <span>{eyebrow}</span>
              </span>
              {unit0 && (
                <span className="rounded-full border border-slate-700/80 bg-slate-950/75 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-300">
                  Unit 0 · ~{unit0.readMinutes}m read
                </span>
              )}
              {displayedExploredCount > 0 && (
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold"
                  style={{
                    borderColor: `${accentColor}59`,
                    backgroundColor: `${accentColor}22`,
                    color: "#e2e8f0",
                  }}
                >
                  <Sparkles className="h-3 w-3" style={{ color: accentColor }} />
                  {displayedExploredCount} lab {displayedExploredCount === 1 ? "moment" : "moments"} explored
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">{headline}</h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              {unit0?.hook || description}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <button
                type="button"
                onClick={() => onOpenCodexUnit(units[0]?.id || "")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/25"
              >
                <span>Start Unit 1</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {unit0?.labId && activeFactoryId && (
                <button
                  type="button"
                  onClick={() => openLabGuide(activeFactoryId, unit0.labId)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                >
                  <Compass className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Lab Guide</span>
                </button>
              )}

              {unit0 && (
                <button
                  type="button"
                  onClick={() => setUnit0Open((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    unit0Open
                      ? "border-cyan-500/45 bg-cyan-500/15 text-cyan-100"
                      : "border-slate-700/80 bg-slate-950/75 text-slate-300 hover:border-slate-500 hover:text-white"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 text-cyan-300" />
                  <span>{unit0Open ? "Hide Unit 0 Intro" : "Read Unit 0 Intro"}</span>
                  {unit0Open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              )}

              {unit0?.prerequisites && unit0.prerequisites.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFoundationsOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    foundationsOpen
                      ? "border-indigo-400/50 bg-indigo-500/15 text-indigo-100"
                      : "border-slate-700/80 bg-slate-950/75 text-slate-300 hover:border-slate-500 hover:text-white"
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5 text-indigo-300" />
                  <span>Before You Begin ({unit0.prerequisites.length})</span>
                  {foundationsOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Right: Compact Domain Visual + Jump Straight Into a Toy */}
          <div className="space-y-2.5">
            {activeFactoryId && (
              <div className="hidden sm:flex items-center justify-center rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5">
                <div className="max-h-[116px] overflow-hidden flex items-center justify-center">
                  <CodexHeroArt factoryId={activeFactoryId} accent={accentColor} />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div
                className="text-[10px] font-bold uppercase tracking-wider"
                style={{ color: accentColor }}
              >
                Jump Straight Into a Toy
              </div>
              {heroActions.map((act) => (
                <button
                  key={act.title}
                  onClick={act.onClick}
                  style={
                    act.highlight
                      ? {
                          borderColor: `${accentColor}80`,
                          backgroundColor: `${accentColor}20`,
                        }
                      : {
                          borderColor: `${accentColor}4d`,
                        }
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-xl border bg-slate-950/80 px-3 py-2 text-left transition hover:bg-slate-900"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-white">{act.title}</div>
                    {act.subtitle && <div className="truncate text-[11px] text-slate-400">{act.subtitle}</div>}
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {unit0Open && unit0 && activeFactoryId && (
          <UnitZeroIntroDrawer factoryId={activeFactoryId} unit0={unit0} />
        )}
        {foundationsOpen && unit0?.prerequisites && (
          <UnitZeroFoundationsDrawer prerequisites={unit0.prerequisites} />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {units.map((u) => {
          const matchingLab = labsByUnitId?.[u.id];
          const labDone = matchingLab?.doneCount ?? 0;
          const hook = UNIT_CURIOSITY_HOOKS[u.id];
          return (
            <div
              key={u.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4"
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase"
                    style={{
                      borderColor: `${u.accent}66`,
                      color: u.accent,
                      backgroundColor: `${u.accent}18`,
                    }}
                  >
                    {u.code}
                  </span>
                  <div className="flex items-center gap-2">
                    {labDone > 0 && (
                      <span
                        className="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          borderColor: `${accentColor}59`,
                          backgroundColor: `${accentColor}22`,
                          color: "#f8fafc",
                        }}
                      >
                        ✨ Explored
                      </span>
                    )}
                    {typeof u.durationMin === "number" && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        {u.durationMin}m
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="text-base font-bold text-white">{u.title}</h3>
                {u.subtitle && <div className="text-xs text-slate-400">{u.subtitle}</div>}
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{u.description}</p>
                {u.keyConcepts && u.keyConcepts.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {u.keyConcepts.map((kc) => (
                      <span key={kc} className="rounded bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300">
                        {kc}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-slate-800 pt-3">
                {hook && (
                  <div className="mb-3 rounded-lg border border-slate-800/80 bg-slate-950/60 px-2.5 py-2 text-[11px] leading-snug text-slate-300">
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: accentColor }}>
                      <Sparkles className="h-3 w-3" />
                      Why it&apos;s cool:
                    </span>{" "}
                    {hook.spark}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onOpenCodexUnit(u.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
                  >
                    <BookOpen className="h-3 w-3" />
                    Read Codex
                  </button>
                  {matchingLab && (activeFactoryId || onOpenLab) && (
                    <button
                      onClick={() => {
                        if (activeFactoryId) {
                          openLabGuide(activeFactoryId, matchingLab.id);
                        } else {
                          onOpenLab?.(matchingLab.id);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
                    >
                      <Layers className="h-3 w-3" />
                      Guided Lab
                    </button>
                  )}
                  <button
                    onClick={() => onOpenSandboxUnit(u.id)}
                    style={{
                      backgroundColor: `${accentColor}30`,
                      color: "#f8fafc",
                    }}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold hover:brightness-110"
                  >
                    Open Sandbox →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
