import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { SocraticTutorPanel } from "../../../core/components/SocraticTutorPanel";
import type { OrgoCurriculum, OrgoLabAction } from "../../../core/types";

export function AtlasTutorTab({
  curriculum,
  initialSection = "pka",
  tutorTopic,
  tutorContext,
  pendingPrompt,
  onConsumedPrompt,
  onNavigate,
}: {
  curriculum: OrgoCurriculum;
  initialSection?: "pka" | "spec" | "carbonyls" | "glossary";
  tutorTopic: string;
  tutorContext: string;
  pendingPrompt: string;
  onConsumedPrompt: () => void;
  onNavigate: (action: OrgoLabAction) => void;
}) {
  const [section, setSection] = useState<"pka" | "spec" | "carbonyls" | "glossary">(initialSection);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const filteredGlossary = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return curriculum.glossary;
    return curriculum.glossary.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.intuition.toLowerCase().includes(q)
    );
  }, [curriculum.glossary, search]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "pka", label: "pKa & ARIO Ladder" },
            { id: "spec", label: "IR & ¹H NMR Bands" },
            { id: "carbonyls", label: "EAS & Carbonyl Ladders" },
            { id: "glossary", label: `Concept Glossary (${curriculum.glossary.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSection(t.id as any)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                section === t.id
                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                  : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {section === "pka" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <BookOpen className="h-4 w-4" />
              <span>Benchmark pKa Ladder (−10 Strongest Acid → +50 Weakest Acid)</span>
            </div>
            <div className="space-y-1.5">
              {curriculum.atlas.pka_ladder.map((row) => {
                const widthPct = Math.min(100, Math.max(8, ((row.pka + 12) / 65) * 100));
                return (
                  <div key={row.acid} className="rounded-xl border border-slate-800/80 bg-slate-950/75 p-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="text-white">{row.acid}</strong>{" "}
                        <code className="rounded bg-slate-900 px-1.5 py-0.5 text-cyan-300">{row.formula}</code>{" "}
                        <span className="text-slate-400">→ {row.conj_base}</span>
                      </div>
                      <span className="font-mono font-bold text-amber-300">pKa {row.pka}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full" style={{ width: `${widthPct}%`, backgroundColor: row.color }} />
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">{row.ario}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === "spec" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <h3 className="mb-2.5 text-sm font-bold text-rose-300">Diagnostic IR Stretches</h3>
              <div className="space-y-2 text-xs">
                {curriculum.atlas.ir_bands.map((b) => (
                  <div key={b.range + b.group} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                    <div className="flex justify-between font-semibold text-white">
                      <span>{b.group}</span>
                      <span className="font-mono text-rose-300">{b.range}</span>
                    </div>
                    <div className="mt-0.5 text-slate-400">
                      <em>{b.shape}:</em> {b.note}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <h3 className="mb-2.5 text-sm font-bold text-cyan-300">¹H NMR Chemical Shift Zones</h3>
              <div className="space-y-2 text-xs">
                {curriculum.atlas.nmr_zones.map((z) => (
                  <div key={z.zone} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                    <div className="flex justify-between font-semibold text-white">
                      <span>{z.group}</span>
                      <span className="font-mono text-cyan-300">{z.zone}</span>
                    </div>
                    <div className="mt-0.5 text-slate-400">{z.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === "carbonyls" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <h3 className="mb-2.5 text-sm font-bold text-amber-300">Carbonyl Acyl Reactivity Ladder</h3>
              <div className="space-y-2 text-xs">
                {curriculum.atlas.carbonyl_ladder.map((c) => (
                  <div key={c.family} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                    <div className="flex justify-between font-semibold text-white">
                      <span>
                        #{c.rank} {c.family}
                      </span>
                      <span className="font-mono text-amber-300">LG: {c.leaving_group}</span>
                    </div>
                    <div className="mt-0.5 text-slate-400">{c.reactivity}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <h3 className="mb-2.5 text-sm font-bold text-purple-300">EAS Aromatic Ring Directors</h3>
              <div className="space-y-2 text-xs">
                {curriculum.atlas.eas_directors.map((d) => (
                  <div key={d.group} className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                    <div className="flex flex-wrap justify-between gap-2 font-semibold text-white">
                      <span>{d.group}</span>
                      <span className="text-emerald-300">
                        {d.effect} → {d.directs}
                      </span>
                    </div>
                    <div className="mt-0.5 text-slate-400">{d.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === "glossary" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Orgo concepts (ARIO, Bromonium, IHD, Bürgi-Dunitz...)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white"
              />
            </div>
            <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
              {filteredGlossary.map((g) => (
                <div key={g.term} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-white">{g.term}</span>{" "}
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-emerald-300">{g.category}</span>
                    </div>
                    {g.action && (
                      <button
                        onClick={() => onNavigate(g.action!)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200"
                      >
                        Try Live
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">{g.intuition}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5">
        <SocraticTutorPanel
          factoryId="orgo"
          contextKey="orgo-general"
          topic={tutorTopic}
          contextText={tutorContext}
          pendingPrompt={pendingPrompt}
          onConsumedPrompt={onConsumedPrompt}
        />
      </div>
    </div>
  );
}
