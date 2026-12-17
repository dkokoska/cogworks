import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FlaskConical,
  GraduationCap,
  Layers,
  Sparkles,
} from "lucide-react";
import { CODEX_INTRO_CHAPTERS } from "../../../core/codexIntroChapters";
import { CodexHeroArt } from "../../../core/components/CogWorksArt";
import {
  UnitZeroFoundationsDrawer,
  UnitZeroIntroDrawer,
} from "../../../core/components/lore/ChapterZeroMapPanel";
import { LORE_FACTORY_CURIOSITY, UNIT_CURIOSITY_HOOKS } from "../../../core/loreCuriosity";
import { openLabGuide } from "../../../core/navigation";
import type { OrgoCurriculum, OrgoLabAction } from "../../../core/types";

export function OverviewTab({
  curriculum,
  completedSteps,
  onNavigate,
  onStartDemo,
}: {
  curriculum: OrgoCurriculum;
  completedSteps: Record<string, boolean>;
  onNavigate: (action: OrgoLabAction) => void;
  onStartDemo: (demoId: string) => void;
}) {
  const [unit0Open, setUnit0Open] = useState(false);
  const [foundationsOpen, setFoundationsOpen] = useState(false);
  const doneSteps = curriculum.labs.reduce(
    (acc, l) => acc + l.steps.filter((s) => completedSteps[s.id]).length,
    0
  );
  const rabbitHoles = LORE_FACTORY_CURIOSITY.orgo?.rabbitHoles || [];
  const unit0 = CODEX_INTRO_CHAPTERS.orgo;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/25 p-5">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-4 w-4" />
                <span>Interactive Organic Chemistry Playground</span>
              </span>
              {unit0 && (
                <span className="rounded-full border border-slate-700/80 bg-slate-950/75 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-300">
                  Unit 0 · ~{unit0.readMinutes}m read
                </span>
              )}
              {doneSteps > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-200">
                  <Sparkles className="h-3 w-3" />
                  {doneSteps} lab {doneSteps === 1 ? "moment" : "moments"} explored
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white">
              Stop Memorizing Reactions — Predict Electron Flow
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              {unit0?.hook ||
                "Explore why mirror-twin molecules smell totally different, push curved arrows across real energy barriers, and decode unknown molecules from light spectra."}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              <button
                type="button"
                onClick={() => onNavigate({ tab: "codex", codexUnitId: curriculum.units[0]?.id })}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/25"
              >
                <span>Start Unit 1</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {unit0?.labId && (
                <button
                  type="button"
                  onClick={() => openLabGuide("orgo", unit0.labId)}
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

          <div className="space-y-2.5">
            <div className="hidden sm:flex items-center justify-center rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5">
              <div className="flex max-h-[116px] items-center justify-center overflow-hidden">
                <CodexHeroArt factoryId="orgo" accent="#10b981" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Jump Straight Into a Toy
              </div>
              <button
                onClick={() => onNavigate({ tab: "retro-lab" })}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3 py-2 text-left transition hover:border-emerald-300 hover:bg-emerald-500/25"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-white">New: Retrosynthesis Puzzle Builder</div>
                  <div className="truncate text-[11px] text-emerald-200/80">Trace multi-step synthesis trees backward and catch competing reactions</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-emerald-300" />
              </button>
              {rabbitHoles.map((rh) => (
                <button
                  key={rh.title}
                  onClick={() => onStartDemo(rh.demoId)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-slate-950/80 px-3 py-2 text-left transition hover:border-emerald-400/60 hover:bg-slate-900"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-white">{rh.title}</div>
                    <div className="truncate text-[11px] text-slate-400">{rh.why}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-emerald-400" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {unit0Open && unit0 && <UnitZeroIntroDrawer factoryId="orgo" unit0={unit0} />}
        {foundationsOpen && unit0?.prerequisites && (
          <UnitZeroFoundationsDrawer prerequisites={unit0.prerequisites} />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {curriculum.units.map((unit) => {
          const unitLab = curriculum.labs.find((l) => l.unit_id === unit.id);
          const unitDoneSteps = unitLab ? unitLab.steps.filter((s) => completedSteps[s.id]).length : 0;
          const hook = UNIT_CURIOSITY_HOOKS[unit.id];

          return (
            <div
              key={unit.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-4 transition hover:border-slate-700"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase"
                    style={{
                      borderColor: `${unit.accent}66`,
                      color: unit.accent,
                      backgroundColor: `${unit.accent}18`,
                    }}
                  >
                    {unit.code}
                  </span>
                  <div className="flex items-center gap-2">
                    {unitDoneSteps > 0 && (
                      <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        ✨ Explored
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {unit.estimated_minutes}m
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-white">{unit.title}</h3>
                <div className="text-xs font-medium text-slate-400">{unit.subtitle}</div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{unit.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {unit.key_concepts.map((kc) => (
                    <span key={kc} className="rounded bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300">
                      {kc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-800/80 pt-3">
                {hook && (
                  <div className="mb-3 rounded-lg border border-slate-800/80 bg-slate-950/60 px-2.5 py-2 text-[11px] leading-snug text-slate-300">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                      <Sparkles className="h-3 w-3" />
                      Why it&apos;s cool:
                    </span>{" "}
                    {hook.spark}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => onNavigate({ tab: "codex", codexUnitId: unit.id })}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Codex
                  </button>
                  {unitLab && (
                    <button
                      onClick={() => onNavigate({ tab: "labs", labId: unitLab.id })}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-700"
                    >
                      <FlaskConical className="h-3.5 w-3.5 text-emerald-400" />
                      Lab
                    </button>
                  )}
                  <button
                    onClick={() => onNavigate({ tab: "drills", unitId: unit.id })}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/25"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Refresh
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
