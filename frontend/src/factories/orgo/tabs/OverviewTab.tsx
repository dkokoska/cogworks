import { ArrowRight, BookOpen, Clock, FlaskConical, Layers, Sparkles } from "lucide-react";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import { LORE_FACTORY_CURIOSITY, UNIT_CURIOSITY_HOOKS } from "../../../core/loreCuriosity";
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
  const doneSteps = curriculum.labs.reduce(
    (acc, l) => acc + l.steps.filter((s) => completedSteps[s.id]).length,
    0
  );
  const rabbitHoles = LORE_FACTORY_CURIOSITY.orgo?.rabbitHoles || [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/25 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-4 w-4" />
              <span>Interactive Organic Chemistry Playground</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold text-white">Stop Memorizing Reactions — Predict Electron Flow</h2>
            <p className="mt-1 text-sm text-slate-300">
              Explore why mirror-twin molecules smell totally different, push curved arrows across real energy barriers, and decode unknown molecules from light spectra.
            </p>
            {doneSteps > 0 && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                {doneSteps} lab {doneSteps === 1 ? "moment" : "moments"} explored
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 sm:min-w-[250px]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Jump Straight Into a Toy
            </div>
            <button
              onClick={() => onNavigate({ tab: "retro-lab" })}
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-2 text-left transition hover:border-emerald-300 hover:bg-emerald-500/25"
            >
              <div>
                <div className="text-xs font-bold text-white">New: Retrosynthesis Puzzle Builder</div>
                <div className="text-[11px] text-emerald-200/80">Trace multi-step synthesis trees backward and catch competing reactions</div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-emerald-300" />
            </button>
            {rabbitHoles.map((rh) => (
              <button
                key={rh.title}
                onClick={() => onStartDemo(rh.demoId)}
                className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-slate-950/80 px-3.5 py-2 text-left transition hover:border-emerald-400/60 hover:bg-slate-900"
              >
                <div>
                  <div className="text-xs font-bold text-white">{rh.title}</div>
                  <div className="text-[11px] text-slate-400">{rh.why}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-emerald-400" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <IntuitionCallout title="Pick Any Rabbit Hole">
        Read a quick chapter in the <strong>Codex</strong>, jump straight into the <strong>Reaction Lab</strong> or <strong>Spectroscopy Bench</strong>, explore a <strong>Guided Lab</strong>, or lock in favorites inside <strong>Play &amp; Refresh</strong>.
      </IntuitionCallout>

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
