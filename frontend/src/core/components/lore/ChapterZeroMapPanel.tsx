import { ArrowRight, Lightbulb } from "lucide-react";
import { useNavigation } from "../../navigation";
import type { CodexChapter, CodexPrerequisite } from "../LoreCodexTab";
import { RichTutorText } from "../RichTutorText";

export function UnitZeroIntroDrawer({
  factoryId,
  unit0,
}: {
  factoryId: string;
  unit0: CodexChapter<any>;
}) {
  const sections = unit0.sections || [];
  return (
    <div
      data-unit0-intro-drawer={factoryId}
      className="mt-4 space-y-3 border-t border-slate-800/80 pt-4"
    >
      <div
        className={`grid grid-cols-1 gap-3 ${sections.length > 1 ? "lg:grid-cols-2" : ""}`}
      >
        {sections.map((section, idx) => (
          <div
            key={section.id}
            className="space-y-2.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4"
          >
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-[11px] font-bold text-cyan-300">
                {idx + 1}
              </span>
              <h4 className="text-sm font-bold text-white">{section.heading}</h4>
            </div>

            <RichTutorText content={section.body} conceptFactoryId={factoryId} />

            {section.callout && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                  section.callout.kind === "analogy"
                    ? "border-amber-500/35 bg-amber-500/10 text-amber-100"
                    : section.callout.kind === "myth"
                    ? "border-rose-500/35 bg-rose-500/10 text-rose-100"
                    : "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                }`}
              >
                <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                  <Lightbulb className="h-3 w-3" />
                  <span>
                    {section.callout.kind === "analogy"
                      ? `Everyday Analogy · ${section.callout.title}`
                      : section.callout.kind === "myth"
                      ? `Myth Buster · ${section.callout.title}`
                      : `Key Rule · ${section.callout.title}`}
                  </span>
                </div>
                <RichTutorText content={section.callout.body} conceptFactoryId={factoryId} />
              </div>
            )}
          </div>
        ))}
      </div>

      {unit0.keyTakeaway && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-xs leading-relaxed text-slate-200">
          <strong className="text-white">Big Picture Takeaway:</strong> {unit0.keyTakeaway}
        </div>
      )}
    </div>
  );
}

export function UnitZeroFoundationsDrawer({
  prerequisites,
}: {
  prerequisites: CodexPrerequisite[];
}) {
  const { launchFactory } = useNavigation();
  if (!prerequisites.length) return null;

  return (
    <div
      data-unit0-foundations-drawer="true"
      className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-800/80 pt-4 md:grid-cols-3"
    >
      {prerequisites.map((pr) => (
        <div
          key={pr.title}
          className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/65 p-3 text-xs"
        >
          <div>
            <div className="font-bold text-white">{pr.title}</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{pr.why}</p>
          </div>
          {pr.factoryId && (
            <button
              type="button"
              onClick={() => launchFactory(pr.factoryId!)}
              className="mt-2.5 inline-flex items-center gap-1 self-start text-[11px] font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <span>Explore in CogWorks</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
