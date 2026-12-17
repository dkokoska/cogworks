import React, { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Clock, Layers, Sparkles } from "lucide-react";
import { UNIT_CURIOSITY_HOOKS } from "../../loreCuriosity";
import { openLabGuide, useNavigation } from "../../navigation";
import { ChapterZeroMapPanel } from "./ChapterZeroMapPanel";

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

  useEffect(() => {
    setLiveExploredCount(null);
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

  return (
    <div className="space-y-6">
      <div
        className="rounded-2xl border bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-5"
        style={{
          borderColor: `${accentColor}4d`,
          backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.92), ${accentColor}1c)`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{ color: accentColor }}
            >
              {eyebrowIcon}
              <span>{eyebrow}</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold text-white">{headline}</h2>
            <p className="mt-1 text-sm text-slate-300">{description}</p>
            {displayedExploredCount > 0 && (
              <div
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold"
                style={{
                  borderColor: `${accentColor}59`,
                  backgroundColor: `${accentColor}22`,
                  color: "#e2e8f0",
                }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: accentColor }} />
                {displayedExploredCount} lab {displayedExploredCount === 1 ? "moment" : "moments"} explored
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:min-w-[260px]">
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
                className="flex items-center justify-between gap-3 rounded-xl border bg-slate-950/80 px-3.5 py-2 text-left transition hover:bg-slate-900"
              >
                <div>
                  <div className="text-xs font-bold text-white">{act.title}</div>
                  {act.subtitle && <div className="text-[11px] text-slate-400">{act.subtitle}</div>}
                </div>
                <ArrowRight className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeFactoryId && (
        <ChapterZeroMapPanel
          factoryId={activeFactoryId}
          accentColor={accentColor}
          onStartCodexCh1={() => onOpenCodexUnit(units[0]?.id || "")}
        />
      )}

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
