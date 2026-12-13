import { ArrowRight, BookOpen, CheckCircle2, Circle } from "lucide-react";
import { cogworksApi } from "../../api";
import { IntuitionCallout } from "../../LearningModeContext";
import { recordDiscovery } from "../../loreCuriosity";
import { ConceptText } from "../ConceptPopover";

export interface LoreGuidedStep<A> {
  id: string;
  title: string;
  instruction: string;
  intuition: string;
  takeaway?: string;
  action?: A;
}

export interface LoreGuidedLab<A> {
  id: string;
  unit_id: string;
  title: string;
  goal: string;
  steps: LoreGuidedStep<A>[];
}

export function LoreGuidedLabsTab<A>({
  factoryId,
  factoryName,
  accentColor,
  labs,
  activeLabId,
  onSelectLab,
  completedSteps,
  onStepsUpdated,
  onNavigate,
  onOpenCodexUnit,
}: {
  factoryId: string;
  factoryName: string;
  accentColor: string;
  labs: LoreGuidedLab<A>[];
  activeLabId: string;
  onSelectLab: (labId: string) => void;
  completedSteps: Record<string, boolean>;
  onStepsUpdated: (steps: Record<string, boolean>) => void;
  onNavigate: (action: A) => void;
  onOpenCodexUnit: (unitId: string) => void;
}) {
  const activeLab = labs.find((l) => l.id === activeLabId) || labs[0];
  if (!activeLab) return null;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-4">
        {labs.map((lab) => {
          const done = lab.steps.filter((s) => completedSteps[s.id]).length;
          const active = lab.id === activeLab.id;
          return (
            <button
              key={lab.id}
              onClick={() => onSelectLab(lab.id)}
              style={
                active
                  ? {
                      borderColor: `${accentColor}88`,
                      backgroundColor: `${accentColor}1f`,
                    }
                  : undefined
              }
              className={`w-full rounded-xl border p-3 text-left transition ${
                active
                  ? "text-white shadow-sm"
                  : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              <div className="text-sm font-semibold">{lab.title}</div>
              <div className="mt-1 text-xs text-slate-400">
                {done} / {lab.steps.length} steps explored
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-4 lg:col-span-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">{activeLab.title}</h2>
              <p className="mt-1 text-sm text-slate-300">{activeLab.goal}</p>
            </div>
            <button
              onClick={() => onOpenCodexUnit(activeLab.unit_id)}
              style={{
                borderColor: `${accentColor}66`,
                backgroundColor: `${accentColor}22`,
                color: "#f8fafc",
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold hover:brightness-110"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read Codex Chapter
            </button>
          </div>
        </div>

        {activeLab.steps.map((step, i) => {
          const done = Boolean(completedSteps[step.id]);
          return (
            <div
              key={step.id}
              className={`rounded-2xl border p-4 ${
                done ? "border-emerald-500/40 bg-emerald-950/15" : "border-slate-800 bg-slate-900/75"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button
                  onClick={async () => {
                    const nextCompleted = !done;
                    const res = await cogworksApi.toggleLabProgress({
                      factory_id: factoryId,
                      lab_id: activeLab.id,
                      step_id: step.id,
                      completed: nextCompleted,
                    });
                    onStepsUpdated(res.completed_steps);
                    if (nextCompleted) {
                      recordDiscovery({
                        id: `${factoryId}-lab-${step.id}`,
                        factoryId,
                        factoryName,
                        title: step.title,
                        detail: `Guided Lab: ${activeLab.title}`,
                        accent: accentColor,
                        tab: "labs",
                      });
                    }
                  }}
                  className="flex flex-1 items-start gap-3 text-left"
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                  )}
                  <div>
                    <div className="text-xs text-slate-400">Step {i + 1}</div>
                    <div className="text-base font-semibold text-white">{step.title}</div>
                    <p className="mt-1 text-sm text-slate-300 select-text">
                      <ConceptText text={step.instruction} factoryId={factoryId} />
                    </p>
                  </div>
                </button>

                {step.action && (
                  <button
                    onClick={() => onNavigate(step.action!)}
                    style={{ backgroundColor: accentColor }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-950 hover:brightness-110"
                  >
                    Open Sandbox
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-3 pl-8 space-y-1.5">
                <IntuitionCallout>{step.intuition}</IntuitionCallout>
                {step.takeaway && (
                  <div className="text-xs text-slate-200/90">
                    <strong>Takeaway:</strong> {step.takeaway}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
