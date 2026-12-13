import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Circle, FlaskConical } from "lucide-react";
import { ConceptText } from "../../../core/components/ConceptPopover";
import { IntuitionCallout } from "../../../core/LearningModeContext";
import type { OrgoCurriculum, OrgoLabAction } from "../../../core/types";

export function LabsTab({
  curriculum,
  completedSteps,
  initialLabId,
  onToggleStep,
  onNavigate,
}: {
  curriculum: OrgoCurriculum;
  completedSteps: Record<string, boolean>;
  initialLabId?: string;
  onToggleStep: (labId: string, stepId: string, completed: boolean) => void;
  onNavigate: (action: OrgoLabAction) => void;
}) {
  const [activeLabId, setActiveLabId] = useState(initialLabId || curriculum.labs[0]?.id);
  const [expandedTakeaway, setExpandedTakeaway] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialLabId) setActiveLabId(initialLabId);
  }, [initialLabId]);

  const activeLab = curriculum.labs.find((l) => l.id === activeLabId) || curriculum.labs[0];
  if (!activeLab) return null;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-2.5 lg:col-span-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Guided Missions</div>
        {curriculum.labs.map((lab) => {
          const done = lab.steps.filter((s) => completedSteps[s.id]).length;
          const selected = lab.id === activeLab.id;
          return (
            <button
              key={lab.id}
              onClick={() => setActiveLabId(lab.id)}
              className={`w-full rounded-2xl border p-3.5 text-left transition ${
                selected
                  ? "border-emerald-500/50 bg-emerald-950/25"
                  : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-emerald-300">{lab.difficulty} • {lab.duration_min}m</span>
                <span className={done > 0 ? "font-semibold text-emerald-300" : "text-slate-500"}>
                  {done > 0 ? `✨ ${done} explored` : "Interactive Lab"}
                </span>
              </div>
              <div className="mt-1 text-sm font-semibold text-white">{lab.title}</div>
            </button>
          );
        })}
      </div>

      <div data-concept-region className="space-y-4 lg:col-span-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                <FlaskConical className="h-4 w-4" />
                <span>Guided Interactive Lab</span>
              </div>
              <h2 className="mt-1 text-xl font-bold text-white">{activeLab.title}</h2>
              <p className="mt-1 text-sm text-slate-300">{activeLab.goal}</p>
            </div>
            <button
              onClick={() => onNavigate({ tab: "codex", codexUnitId: activeLab.unit_id })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read Codex Chapter
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {activeLab.steps.map((step, idx) => {
            const isDone = Boolean(completedSteps[step.id]);
            const showTakeaway = Boolean(expandedTakeaway[step.id]);
            return (
              <div
                key={step.id}
                className={`rounded-2xl border p-4 transition ${
                  isDone
                    ? "border-emerald-500/35 bg-emerald-950/15"
                    : "border-slate-800 bg-slate-900/75"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    onClick={() => onToggleStep(activeLab.id, step.id, !isDone)}
                    className="flex flex-1 items-start gap-3 text-left"
                  >
                    {isDone ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-slate-400">Step {idx + 1}</div>
                      <div className="text-base font-semibold text-white">{step.title}</div>
                      <p className="mt-1 text-sm text-slate-300 select-text">
                        <ConceptText text={step.instruction} factoryId="orgo" />
                      </p>
                    </div>
                  </button>

                  {step.action && (
                    <button
                      onClick={() => onNavigate(step.action!)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    >
                      Open Live Tool
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="mt-3 space-y-2 pl-8">
                  <IntuitionCallout>{step.intuition}</IntuitionCallout>
                  <button
                    onClick={() => setExpandedTakeaway((p) => ({ ...p, [step.id]: !p[step.id] }))}
                    className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                  >
                    {showTakeaway ? "Hide Key Takeaway" : "Reveal Key Takeaway"}
                  </button>
                  {showTakeaway && (
                    <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/25 px-3 py-2 text-xs text-cyan-100">
                      <strong>Takeaway:</strong> {step.takeaway}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
