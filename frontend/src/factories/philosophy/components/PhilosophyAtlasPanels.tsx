import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, GitBranch, MessageSquareQuote, SlidersHorizontal } from "lucide-react";
import type {
  PhilosophyBook,
  PhilosophyLineageNode,
  PhilosophyOpenProblem,
  PhilosophyThinker,
} from "../../../core/types";

const CREDENCE_KEY = "cogworks_phil_credence_v1";
const BOOKMARK_KEY = "cogworks_phil_bookmarks_v1";

function loadJsonMap<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const STREAM_META: Record<string, { y: number; color: string }> = {
  "Ancient & Classical": { y: 45, color: "#38bdf8" },
  "Eastern Traditions": { y: 105, color: "#fbbf24" },
  "Early Modern": { y: 165, color: "#10b981" },
  "Analytic & Continental": { y: 225, color: "#c084fc" },
  "Mind, AI & Global": { y: 285, color: "#f472b6" },
};

export function PhilosophyLineagePanel({
  nodes,
  edges,
  onAskTutor,
}: {
  nodes: PhilosophyLineageNode[];
  edges: { from: string; to: string; kind: string }[];
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  const [eraYear, setEraYear] = useState<number>(2026);
  const [streamFilter, setStreamFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string>("nagarjuna");

  const visibleNodes = useMemo(
    () =>
      nodes.filter(
        (n) => n.year <= eraYear && (streamFilter === "all" || n.stream === streamFilter)
      ),
    [nodes, eraYear, streamFilter]
  );

  const visibleIds = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);
  const selectedNode = useMemo(
    () => visibleNodes.find((n) => n.id === selectedId) || visibleNodes[visibleNodes.length - 1] || nodes[0],
    [visibleNodes, selectedId, nodes]
  );

  const xById = useMemo(() => {
    const ordered = [...nodes].sort((a, b) => a.year - b.year);
    const map = new Map<string, number>();
    const denom = Math.max(1, ordered.length - 1);
    ordered.forEach((n, idx) => {
      map.set(n.id, 42 + (idx / denom) * 580);
    });
    return map;
  }, [nodes]);
  const projectNodeX = (id: string) => xById.get(id) ?? 42;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-bold text-white">
          <GitBranch className="h-4 w-4 text-purple-300" />
          <span>Global East–West Philosophy Lineage ({visibleNodes.length} / {nodes.length} Schools Active)</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["all", ...Object.keys(STREAM_META)].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStreamFilter(st)}
              className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                streamFilter === st ? "border-purple-400/60 bg-purple-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
              }`}
            >
              {st === "all" ? "All Streams" : st}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-300">Historical Horizon Scrubber</span>
          <span className="font-mono font-bold text-purple-300">{eraYear < 0 ? `${Math.abs(eraYear)} BCE` : `${eraYear} CE`}</span>
        </div>
        <input
          type="range"
          min={-600}
          max={2026}
          step={10}
          value={eraYear}
          onChange={(e) => setEraYear(Number(e.target.value))}
          className="w-full accent-purple-400"
        />
      </div>

      <svg viewBox="0 0 660 325" className="w-full rounded-xl border border-slate-800 bg-[#070b13]">
        {Object.entries(STREAM_META).map(([name, meta]) => (
          <g key={name}>
            <line x1={20} y1={meta.y} x2={640} y2={meta.y} stroke="#1e293b" strokeDasharray="3 3" />
            <text x={12} y={meta.y - 11} fill={meta.color} fontSize={9.5} fontWeight="bold">
              {name}
            </text>
          </g>
        ))}

        {edges.map((e, i) => {
          if (!visibleIds.has(e.from) || !visibleIds.has(e.to)) return null;
          const a = nodes.find((n) => n.id === e.from);
          const b = nodes.find((n) => n.id === e.to);
          if (!a || !b) return null;
          const ax = projectNodeX(a.id);
          const ay = STREAM_META[a.stream]?.y || 150;
          const bx = projectNodeX(b.id);
          const by = STREAM_META[b.stream]?.y || 150;
          const isBridge = e.kind === "cross_pollination";
          return (
            <line
              key={i}
              x1={ax}
              y1={ay}
              x2={bx}
              y2={by}
              stroke={isBridge ? "#fbbf24" : e.kind === "dialectic" ? "#fb7185" : "#475569"}
              strokeWidth={isBridge ? 2 : 1.3}
              strokeDasharray={isBridge ? "4 2" : undefined}
              opacity={0.75}
            />
          );
        })}

        {visibleNodes.map((n) => {
          const cx = projectNodeX(n.id);
          const cy = STREAM_META[n.stream]?.y || 150;
          const color = STREAM_META[n.stream]?.color || "#c084fc";
          const active = selectedNode?.id === n.id;
          return (
            <g key={n.id} className="cursor-pointer" onClick={() => setSelectedId(n.id)}>
              <circle cx={cx} cy={cy} r={active ? 9 : 6.5} fill="#0f172a" stroke={color} strokeWidth={active ? 3 : 2} />
              <text x={cx} y={cy + 16} textAnchor="middle" fill={active ? "#ffffff" : "#94a3b8"} fontSize={8.5}>
                {n.year < 0 ? `${Math.abs(n.year)}B` : n.year}
              </text>
            </g>
          );
        })}
      </svg>

      {selectedNode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-500/30 bg-slate-950 p-3.5">
          <div className="space-y-1 max-w-2xl">
            <div className="text-sm font-bold text-white">
              {selectedNode.name}{" "}
              <span className="ml-1.5 text-[11px] font-normal text-purple-300">
                ({selectedNode.year < 0 ? `${Math.abs(selectedNode.year)} BCE` : `${selectedNode.year} CE`} · {selectedNode.stream})
              </span>
            </div>
            <p className="text-slate-300">{selectedNode.summary}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                selectedNode.name,
                `Explain how ${selectedNode.name} transformed ${selectedNode.stream} and show one surprising parallel or clash with another global tradition.`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/35 bg-purple-500/15 px-3 py-1.5 font-semibold text-purple-200 hover:bg-purple-500/25"
          >
            <MessageSquareQuote className="h-3.5 w-3.5" /> Ask Tutor
          </button>
        </div>
      )}
    </div>
  );
}

export function PhilosophyOpenProblemsPanel({
  problems,
  onAskTutor,
}: {
  problems: PhilosophyOpenProblem[];
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  const [credences, setCredences] = useState<Record<string, number>>(() => loadJsonMap<Record<string, number>>(CREDENCE_KEY, {}));

  const updateCredence = (id: string, val: number) => {
    setCredences((prev) => {
      const next = { ...prev, [id]: val };
      try {
        window.localStorage.setItem(CREDENCE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
      <div className="flex items-center gap-2 font-bold text-white">
        <SlidersHorizontal className="h-4 w-4 text-purple-300" />
        <span>8 Live PhilPapers Open Problems · Log Your Personal Credence (Saved Locally)</span>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {problems.map((p) => {
          const val = credences[p.id] ?? p.default_credence;
          return (
            <div key={p.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-white text-sm">{p.title}</div>
                  <div className="text-[11px] text-purple-300">{p.philpapers_baseline}</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      p.title,
                      `My current credence on "${p.title}" is ${val}%. Steelman whichever side I'm currently leaning away from (${val >= 50 ? p.con_thesis : p.pro_thesis}) and test if my view shifts!`
                    )
                  }
                  className="shrink-0 rounded-lg border border-purple-500/35 bg-purple-500/10 px-2 py-1 text-[10px] font-semibold text-purple-200 hover:bg-purple-500/20"
                >
                  Debate in Tutor
                </button>
              </div>
              <p className="text-slate-300">{p.question}</p>
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Your Credence (Pro-Thesis)</span>
                  <span className="font-mono font-bold text-cyan-300">{val}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={val}
                  onChange={(e) => updateCredence(p.id, Number(e.target.value))}
                  className="w-full accent-purple-400"
                />
              </div>
              <div className="text-[11px] text-emerald-200/90">
                <strong>Pro:</strong> {p.pro_thesis}
              </div>
              <div className="text-[11px] text-rose-200/90">
                <strong>Counter:</strong> {p.con_thesis}
              </div>
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-2.5 py-1.5 text-[11px] text-amber-100">
                <strong>East–West Bridge:</strong> {p.east_west_parallel}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PhilosophyThinkersPanel({
  thinkers,
  onSelectThinkerForBooks,
  onAskTutor,
}: {
  thinkers: PhilosophyThinker[];
  onSelectThinkerForBooks: (thinkerId: string) => void;
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = thinkers.filter(
    (t) =>
      !query.trim() ||
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.tradition.toLowerCase().includes(query.toLowerCase()) ||
      t.core_idea.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-white">18 Global Thinkers (Athens, India, China, Falsafa &amp; Modern Analytic)</div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter thinkers or traditions..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder:text-slate-500"
        />
      </div>
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((th) => (
          <div key={th.id} className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
            <div className="space-y-1">
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-white">{th.name}</span>
                <span className="rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-purple-200">{th.tradition}</span>
              </div>
              <div className="text-[10px] text-slate-400">{th.era}</div>
              <p className="text-slate-300">{th.core_idea}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onSelectThinkerForBooks(th.id)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:border-purple-400/50"
              >
                View Books
              </button>
              <button
                type="button"
                onClick={() => onAskTutor(th.name, th.prompt)}
                className="rounded-lg border border-purple-500/35 bg-purple-500/15 px-2 py-1 text-[10px] font-semibold text-purple-200 hover:bg-purple-500/25"
              >
                Debate in Tutor
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PhilosophyLibraryPanel({
  books,
  thinkerFilter,
  onClearThinkerFilter,
  onAskTutor,
}: {
  books: PhilosophyBook[];
  thinkerFilter: string;
  onClearThinkerFilter: () => void;
  onAskTutor: (topic: string, prompt: string) => void;
}) {
  const [category, setCategory] = useState<string>("all");
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => loadJsonMap<Record<string, boolean>>(BOOKMARK_KEY, {}));

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const categories = ["all", "Primary Classic", "East-West Bridge", "Modern Critique", "Entry Guide", "Bookmarked"];
  const visible = books.filter((b) => {
    if (thinkerFilter && b.thinker_id !== thinkerFilter) return false;
    if (category === "Bookmarked") return Boolean(bookmarks[b.id]);
    if (category !== "all" && b.category !== category) return false;
    return true;
  });

  return (
    <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                category === cat ? "border-purple-400/60 bg-purple-500/20 text-white" : "border-slate-800 bg-slate-950 text-slate-300"
              }`}
            >
              {cat === "all" ? `All Works (${books.length})` : cat}
            </button>
          ))}
        </div>
        {thinkerFilter && (
          <button
            type="button"
            onClick={onClearThinkerFilter}
            className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200"
          >
            Filtered by thinker: {thinkerFilter} ×
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {visible.map((bk) => {
          const saved = Boolean(bookmarks[bk.id]);
          return (
            <div key={bk.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-white">{bk.title}</div>
                  <div className="text-[11px] text-slate-400">
                    {bk.author} · <span className="text-purple-300">{bk.category}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(bk.id)}
                  className={`rounded-lg border p-1.5 transition ${
                    saved ? "border-amber-400/50 bg-amber-500/20 text-amber-300" : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                  title="Bookmark reading item"
                >
                  {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                </button>
              </div>
              <p className="text-slate-300">{bk.why}</p>
              <button
                type="button"
                onClick={() => onAskTutor(bk.title, `Give me a razor-sharp 3-point reading roadmap for "${bk.title}" (${bk.author}) focusing on its sharpest argument and modern counter-critique.`)}
                className="text-[11px] font-semibold text-purple-300 hover:underline"
              >
                Ask Tutor for Reading Roadmap →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
