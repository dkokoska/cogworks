import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Library,
  MessageSquareQuote,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import type { ReligionCurriculum, ReligionLabAction } from "../../../core/types";

const CREDENCE_STORAGE_KEY = "cogworks_religion_credence_v1";
const READING_LIST_STORAGE_KEY = "cogworks_religion_reading_list_v1";

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage limits
  }
  return fallback;
}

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
  const [familyFilter, setFamilyFilter] = useState<"all" | "core" | "roots">("all");

  const coreCount = useMemo(() => traditions.filter((t) => t.root_tier !== "root").length, [traditions]);
  const rootCount = useMemo(() => traditions.filter((t) => t.root_tier === "root").length, [traditions]);

  const filtered = useMemo(() => {
    if (familyFilter === "core") return traditions.filter((t) => t.root_tier !== "root");
    if (familyFilter === "roots") return traditions.filter((t) => t.root_tier === "root");
    return traditions;
  }, [traditions, familyFilter]);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs" data-religion-worldviews-panel="true">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Full {traditions.length}-Worldview Matrix · All Interactive in Dilemma Arena
        </div>
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
          {(
            [
              ["all", `All (${traditions.length})`],
              ["core", `Major & Restoration (${coreCount})`],
              ["roots", `Historical Roots (${rootCount})`],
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
          const isRoot = tr.root_tier === "root";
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
                      isRoot
                        ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-200"
                        : "border-amber-500/40 bg-amber-500/15 text-amber-200"
                    }`}
                  >
                    {isRoot ? "Historical Root · Arena Ready" : "Interactive Arena"}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">{tr.family} · Branches: {tr.branches}</div>
                <div className="text-[11px] text-cyan-200">Canon: {tr.core_text}</div>
                <div className="leading-relaxed text-slate-200">{tr.axiom}</div>

                {tr.influencers && tr.influencers.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {tr.influencers.map((inf) => (
                      <button
                        key={inf.name}
                        type="button"
                        onClick={() =>
                          onAskTutor(
                            inf.name,
                            `Walk me through ${inf.name} (${inf.era}) within ${tr.name}: ${inf.role}. What were their sharpest arguments and what are the strongest critiques of their view?`
                          )
                        }
                        title={`${inf.era} — ${inf.role} (Click to discuss with AI Tutor)`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300 transition hover:border-amber-400/50 hover:bg-slate-800"
                      >
                        <Users className="h-2.5 w-2.5 text-amber-300" />
                        <span className="font-semibold text-white">{inf.name}</span>
                        <span className="text-slate-500">({inf.era})</span>
                      </button>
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

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onAskTutor(
                        tr.name,
                        `Analyze ${tr.name} through a comparative systems and philosophical lens: core canon (${tr.core_text}), primary teleology (${tr.goal}), and sharpest counter-arguments.`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    <MessageSquareQuote className="h-3 w-3" />
                    <span>Ask Tutor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({
                        tab: "framework-lab",
                        traditions: [
                          tr.id,
                          tr.id === "buddhism" ? "judaism" : "buddhism",
                          tr.id === "effective_altruism" ? "stoicism" : "effective_altruism",
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <span>Load in Arena</span>
                    <ArrowRight className="h-3 w-3" />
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

export function PhilosophyOfReligionPanel({
  arenas,
  onAskTutor,
}: {
  arenas: ReligionCurriculum["atlas"]["philosophy_of_religion"];
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  const [credences, setCredences] = useState<Record<string, number>>(() =>
    loadStoredJson<Record<string, number>>(CREDENCE_STORAGE_KEY, {})
  );

  const updateCredence = (arenaId: string, val: number) => {
    setCredences((prev) => {
      const next = { ...prev, [arenaId]: val };
      try {
        window.localStorage.setItem(CREDENCE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const resetCredences = () => {
    setCredences({});
    try {
      window.localStorage.removeItem(CREDENCE_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const ratedCount = Object.keys(credences).length;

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
              On-Ramp to Our Next Knowledge Factory (Philosophy: Metaphysics, Epistemology &amp; Logic). Log your personal credence on each argument and debate it with the Tutor.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-indigo-400/40 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200">
            Credences logged: {ratedCount}/{arenas.length}
          </span>
          {ratedCount > 0 && (
            <button
              type="button"
              onClick={resetCredences}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {arenas.map((ar) => {
          const val = credences[ar.id] ?? 50;
          const logged = ar.id in credences;
          return (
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
                      `Debate "${ar.title}" with me step-by-step (my starting credence for the affirmative is ${val}%). Steelman "${ar.pro_label}" (${ar.pro_thinkers}) first, then stress-test it with "${ar.con_label}" (${ar.con_thinkers}) around this exact credence pivot: ${ar.credence_pivot}`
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

              <div className="rounded-xl border border-slate-800/90 bg-slate-950/80 p-2.5 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-indigo-200">
                    Your Personal Credence on Pro-Argument: <span className="font-mono text-white">{val}%</span>
                    {!logged && <span className="ml-1.5 text-slate-500">(unrated default)</span>}
                  </span>
                  <span className="text-[10.5px] text-slate-400">
                    {val >= 70 ? "High Affirmative Leaning" : val <= 30 ? "Skeptical / Naturalist Leaning" : "Genuine Uncertainty Zone"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span>0% Counter</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={val}
                    onChange={(e) => updateCredence(ar.id, Number(e.target.value))}
                    aria-label={`Credence for ${ar.title}`}
                    className="flex-1 accent-indigo-400"
                  />
                  <span>100% Pro</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2 text-[11px]">
                <span className="text-amber-200">
                  <strong className="text-amber-300">Credence Pivot:</strong> {ar.credence_pivot}
                </span>
                <span className="text-slate-400">Key Texts: {ar.key_books}</span>
              </div>
            </div>
          );
        })}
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
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [scopeFilter, setScopeFilter] = useState<string>("all");
  const [readingListOnly, setReadingListOnly] = useState<boolean>(false);
  const [savedTitles, setSavedTitles] = useState<string[]>(() =>
    loadStoredJson<string[]>(READING_LIST_STORAGE_KEY, [])
  );

  const toggleSavedBook = (title: string) => {
    setSavedTitles((prev) => {
      const next = prev.includes(title) ? prev.filter((x) => x !== title) : [...prev, title];
      try {
        window.localStorage.setItem(READING_LIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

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
    const seen = new Set<string>();
    return items.filter((it) => {
      const k = it.title.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [library, traditions]);

  const scopes = useMemo(
    () => Array.from(new Set(unifiedBooks.map((b) => b.scope))).sort((a, b) => a.localeCompare(b)),
    [unifiedBooks]
  );

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unifiedBooks.filter((b) => {
      if (tierFilter !== "all" && b.tier !== tierFilter) return false;
      if (difficultyFilter !== "all" && b.difficulty !== difficultyFilter) return false;
      if (scopeFilter !== "all" && b.scope !== scopeFilter) return false;
      if (readingListOnly && !savedTitles.includes(b.title)) return false;
      if (!q) return true;
      return `${b.title} ${b.author} ${b.scope} ${b.why_changed_field} ${b.tier}`.toLowerCase().includes(q);
    });
  }, [unifiedBooks, query, tierFilter, difficultyFilter, scopeFilter, readingListOnly, savedTitles]);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs" data-religion-library-panel="true">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          <Library className="h-4 w-4" />
          <span>Essential Books &amp; Key Influencers ({unifiedBooks.length} Curated Works)</span>
        </div>
        <button
          type="button"
          onClick={() => setReadingListOnly((prev) => !prev)}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
            readingListOnly
              ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
              : "border-slate-700 bg-slate-950 text-slate-300 hover:text-white"
          }`}
        >
          <Bookmark className="h-3 w-3" />
          <span>My Reading List ({savedTitles.length})</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search author (Joseph Smith, Singer, Henrich, Parfit...), book, or topic..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <select
          value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value)}
          aria-label="Filter by tradition or scope"
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="all">All Traditions / Scopes ({scopes.length})</option>
          {scopes.map((sc) => (
            <option key={sc} value={sc}>
              {sc}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="all">All Difficulty</option>
          <option value="Accessible">Accessible</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Deep">Deep</option>
        </select>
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

      <div className="max-h-[560px] space-y-2.5 overflow-y-auto pr-1">
        {filteredBooks.map((bk) => {
          const isSaved = savedTitles.includes(bk.title);
          return (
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

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleSavedBook(bk.title)}
                    title={isSaved ? "Remove from Reading List" : "Bookmark to Reading List"}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                      isSaved
                        ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                        : "border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                    }`}
                  >
                    <Bookmark className="h-3 w-3" />
                    <span>{isSaved ? "Saved" : "Save"}</span>
                  </button>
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
              </div>
              <p className="text-slate-300 leading-relaxed">{bk.why_changed_field}</p>
            </div>
          );
        })}
        {filteredBooks.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-slate-500">
            No books match the active filters{query ? ` ("${query}")` : ""}.
          </div>
        )}
      </div>
    </div>
  );
}
