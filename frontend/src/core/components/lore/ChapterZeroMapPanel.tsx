import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  Lightbulb,
} from "lucide-react";
import { CODEX_INTRO_CHAPTERS } from "../../codexIntroChapters";
import { openLabGuide, useNavigation } from "../../navigation";
import { CodexHeroArt } from "../CogWorksArt";
import { RichTutorText } from "../RichTutorText";

export function ChapterZeroMapPanel({
  factoryId,
  accentColor,
  onStartCodexCh1,
}: {
  factoryId: string;
  accentColor: string;
  onStartCodexCh1: () => void;
}) {
  const { launchFactory } = useNavigation();
  const [expanded, setExpanded] = useState(true);
  const [foundationsOpen, setFoundationsOpen] = useState(false);

  const ch0 = CODEX_INTRO_CHAPTERS[factoryId];
  if (!ch0) return null;

  return (
    <section
      data-explore-map-ch0={factoryId}
      className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 bg-slate-950/55 px-5 py-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{ch0.code}</span>
            <span className="text-slate-600">·</span>
            <span className="font-medium text-slate-400">~{ch0.readMinutes} min read</span>
          </div>
          <h3 className="text-xl font-bold tracking-tight text-white">{ch0.title}</h3>
          <p className="text-xs text-slate-300">{ch0.subtitle}</p>

          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <button
              type="button"
              onClick={onStartCodexCh1}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/25"
            >
              <span>Start Ch. 1</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {ch0.labId && (
              <button
                type="button"
                onClick={() => openLabGuide(factoryId, ch0.labId)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                <Compass className="h-3.5 w-3.5 text-cyan-300" />
                <span>Lab Guide</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              <span>{expanded ? "Hide Ch. 0" : "Read Ch. 0"}</span>
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div className="hidden md:flex shrink-0 flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-slate-950/65 p-3">
          <CodexHeroArt factoryId={factoryId} accent={accentColor} />
          <span className="mt-1.5 text-[10px] font-medium tracking-wide text-slate-400">
            Self-Paced · Zero Grades
          </span>
        </div>
      </div>

      {/* Body */}
      {expanded && (
        <div className="space-y-4 p-5">
          {ch0.hook && (
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 px-4 py-3 text-xs leading-relaxed text-slate-200">
              <span className="font-bold uppercase tracking-wider text-cyan-300">
                Why it&apos;s cool:{" "}
              </span>
              {ch0.hook}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {ch0.sections.map((section, idx) => (
              <div
                key={section.id}
                className="space-y-3 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4"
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

          {ch0.keyTakeaway && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3 text-xs leading-relaxed text-slate-200">
              <strong className="text-white">Big Picture Takeaway:</strong> {ch0.keyTakeaway}
            </div>
          )}

          {ch0.prerequisites && ch0.prerequisites.length > 0 && (
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/45">
              <button
                type="button"
                onClick={() => setFoundationsOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs font-semibold text-slate-300 hover:text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="h-3.5 w-3.5 text-indigo-300" />
                  <span>Before You Begin · Helpful Foundations ({ch0.prerequisites.length})</span>
                </span>
                {foundationsOpen ? (
                  <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>

              {foundationsOpen && (
                <div className="grid grid-cols-1 gap-2.5 border-t border-slate-800/80 p-3.5 md:grid-cols-3">
                  {ch0.prerequisites.map((pr) => (
                    <div
                      key={pr.title}
                      className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs"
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
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
