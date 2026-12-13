import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, ChevronDown, ChevronUp, Compass, Library, MessageSquareQuote, Scale, Search, Sparkles, Swords, Users } from "lucide-react";
import type { ReligionCurriculum, ReligionLabAction } from "../../../core/types";

export function WorldviewsAtlasPanel({
  traditions,
  onNavigate,
  onAskTutor,
}: {
  traditions: ReligionCurriculum["atlas"]["traditions"];
  onNavigate: (action: ReligionLabAction) => void;
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(traditions[0]?.id || null);
  const [familyFilter, setFamilyFilter] = useState<"all" | "interactive" | "roots">("all");

  const filtered = useMemo(() => {
    if (familyFilter === "interactive") return traditions.filter((t) => t.interactive !== false);
    if (familyFilter === "roots") return traditions.filter((t) => t.interactive === false);
    return traditions;
  }, [traditions, familyFilter]);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs" data-religion-worldviews-panel="true">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          11+4 Global Matrix · Interactive Worldviews &amp; Historical Roots
        </div>
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
          {(
            [
              ["all", `All (${traditions.length})`],
              ["interactive", `Interactive Arena (${traditions.filter((t) => t.interactive !== false).length})`],
              ["roots", `Historical Roots (${traditions.filter((t) => t.interactive === false).length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFamilyFilter(id)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                familyFilter === id ? "bg-amber-500/20 text-amber-200" : "text-slate-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((tr) => {
          const isOpen = expandedId === tr.id;
          const isInteractive = tr.interactive !== false;
          return (
            <div
              key={tr.id}
              data-worldview-card={tr.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 space-y-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{tr.name}</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide ${
                      isInteractive
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                        : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                    }`}
                  >
                    {isInteractive ? "Interactive Arena" : "Historical / Global Root"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">{tr.family} · Branches: {tr.branches}</div>
                <div className="text-[11px] text-cyan-200">Canon: {tr.core_text}</div>
                <div className="leading-relaxed text-slate-200">{tr.axiom}</div>

                {tr.influencers && tr.influencers.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {tr.influencers.map((inf) => (
                      <span
                        key={inf.name}
                        title={`${inf.era} — ${inf.role}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300"
                      >
                        <Users className="h-2.5 w-2.5 text-amber-300" />
                        <span className="font-semibold text-white">{inf.name}</span>
                        <span className="text-slate-500">({inf.era})</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {isOpen && tr.reading_ladder && tr.reading_ladder.length > 0 && (
                <div className="space-y-1.5 border-t border-slate-800 pt-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    3-Book Reading Ladder (Entry -&gt; Classic -&gt; Critique)
                  </div>
                  {tr.reading_ladder.map((bk) => (
                    <div key={bk.title} className="rounded-lg border border-slate-800/90 bg-slate-900/75 p-2 space-y-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-amber-200">
                          {bk.tier}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {bk.year} · {bk.difficulty}
                        </span>
                      </div>
                      <div className="font-bold text-white">
                        {bk.title} <span className="font-normal text-slate-400">— {bk.author}</span>
                      </div>
                      <div className="text-[11px] text-slate-300">{bk.why_changed_field}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : tr.id)}
                  data-ladder-toggle={tr.id}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200"
                >
                  <BookOpen className="h-3 w-3" />
                  <span>{isOpen ? "Hide Reading Ladder" : "Reading Ladder (3 Books)"}</span>
                  {isOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </button>

                {isInteractive ? (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        tab: "framework-lab",
                        traditions: [tr.id, tr.id === "buddhism" ? "judaism" : "buddhism", tr.id === "effective_altruism" ? "stoicism" : "effective_altruism"],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <span>Load in Dilemma Arena</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onAskTutor(
                        tr.name,
                        `Explain how ${tr.name} differs structurally from major Big-8 religions—and what foundational concept (${tr.goal}) it contributed or preserves.`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    <MessageSquareQuote className="h-3 w-3" />
                    <span>Explore Root</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PhilosophyOfReligionPanel({
  arenas,
  onAskTutor,
}: {
  arenas: ReligionCurriculum["atlas"]["philosophy_of_religion"];
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  return (
    <div className="space-y-4" data-religion-philosophy-panel="true">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/40 bg-gradient-to-r from-indigo-950/50 via-slate-900 to-amber-950/30 p-4 text-xs">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-400/40 bg-indigo-500/15 text-indigo-200">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <div className="font-bold text-white">Philosophy of Religion · 6 Formal Argument Arenas</div>
            <p className="mt-0.5 text-slate-300">
              On-Ramp to Our Next Knowledge Factory (Philosophy: Metaphysics, Epistemology &amp; Logic). Every arena steelmans both the affirmative proof and its sharpest counter-attack.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {arenas.map((ar) => (
          <div
            key={ar.id}
            data-philosophy-arena={ar.id}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-amber-400" />
                  <h4 className="text-sm font-bold text-white">{ar.title}</h4>
                </div>
                <div className="inline-block rounded-lg border border-indigo-500/35 bg-slate-950 px-2.5 py-1 font-mono text-[11px] text-indigo-200">
                  {ar.core_formulation}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    ar.title,
                    `Debate "${ar.title}" with me step-by-step. Steelman "${ar.pro_label}" (${ar.pro_thinkers}) first, then stress-test it with "${ar.con_label}" (${ar.con_thinkers}) around this exact credence pivot: ${ar.credence_pivot}`
                  )
                }
                data-debate-arena-btn={ar.id}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>Debate With AI Tutor</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/30 bg-slate-950/85 p-3 space-y-1">
                <div className="font-bold text-emerald-300">{ar.pro_label}</div>
                <p className="leading-relaxed text-slate-200">{ar.pro_case}</p>
                <div className="text-[10.5px] text-slate-400">Thinkers: {ar.pro_thinkers}</div>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-slate-950/85 p-3 space-y-1">
                <div className="font-bold text-rose-300">{ar.con_label}</div>
                <p className="leading-relaxed text-slate-200">{ar.con_case}</p>
                <div className="text-[10.5px] text-slate-400">Thinkers: {ar.con_thinkers}</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2 text-[11px]">
              <span className="text-amber-200">
                <strong className="text-amber-300">Credence Pivot:</strong> {ar.credence_pivot}
              </span>
              <span className="text-slate-400">Key Texts: {ar.key_books}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BooksAndInfluencersPanel({
  traditions,
  library,
  onAskTutor,
}: {
  traditions: ReligionCurriculum["atlas"]["traditions"];
  library: ReligionCurriculum["atlas"]["library"];
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");

  const unifiedBooks = useMemo(() => {
    const items = [
      ...library.map((b) => ({ ...b })),
      ...traditions.flatMap((t) =>
        (t.reading_ladder || []).map((bk) => ({
          title: bk.title,
          author: bk.author,
          year: bk.year,
          scope: t.name,
          tier: bk.tier,
          difficulty: bk.difficulty,
          why_changed_field: bk.why_changed_field,
        }))
      ),
    ];
    // Deduplicate by title if a book appears in both global bookshelf and a tradition ladder
    const seen = new Set<string>();
    return items.filter((it) => {
      const k = it.title.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [library, traditions]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unifiedBooks.filter((b) => {
      if (tierFilter !== "all" && b.tier !== tierFilter) return false;
      if (!q) return true;
      return `${b.title} ${b.author} ${b.scope} ${b.why_changed_field} ${b.tier}`.toLowerCase().includes(q);
    });
  }, [unifiedBooks, query, tierFilter]);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs" data-religion-library-panel="true">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          <Library className="h-4 w-4" />
          <span>Essential Books &amp; Key Influencers ({unifiedBooks.length} Curated Works)</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search author (Singer, Henrich, Parfit, Maimonides), book, or topic..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
          {["all", "Entry Guide", "Primary Classic", "Sharp Critique", "Comparative & Systems"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTierFilter(t)}
              className={`rounded-lg px-2 py-1 font-semibold transition ${
                tierFilter === t ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400 hover:text-white"
              }`}
            >
              {t === "all" ? "All Tiers" : t}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[560px] space-y-2.5 overflow-y-auto pr-1">
        {filteredBooks.map((bk) => (
          <div key={bk.title} className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 space-y-1.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-[9.5px] font-bold uppercase text-amber-200">
                    {bk.tier}
                  </span>
                  <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[9.5px] text-slate-300">
                    {bk.scope} · {bk.year}
                  </span>
                  <span className="rounded-full border border-indigo-500/35 bg-indigo-500/15 px-2 py-0.5 text-[9.5px] text-indigo-200">
                    {bk.difficulty}
                  </span>
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {bk.title} <span className="font-normal text-slate-400">by {bk.author}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    bk.title,
                    `Give me a crisp rational breakdown of "${bk.title}" by ${bk.author} (${bk.year}). What core thesis does it advance, why did it reshape the field, and what is the strongest counter-objection to its argument?`
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
              >
                <Sparkles className="h-3 w-3" />
                <span>Book Breakdown</span>
              </button>
            </div>
            <p className="text-slate-300 leading-relaxed">{bk.why_changed_field}</p>
          </div>
        ))}
        {filteredBooks.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-slate-500">
            No books match "{query}".
          </div>
        )}
      </div>
    </div>
  );
}
