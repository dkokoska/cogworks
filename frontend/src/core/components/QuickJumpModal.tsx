import { useEffect, useMemo, useRef, useState } from "react";
import { BookMarked, Clock, Compass, Layers, Search, Sparkles, Wrench, X } from "lucide-react";
import { cogworksApi, IS_STANDALONE } from "../api";
import { ALL_CODEX_SOURCES, ALL_PLAY_LAB_SHORTCUTS } from "../loreRegistry";
import { useGlassSurface } from "../glassSurface";
import { useNavigation } from "../navigation";
import { TOY_DEMOS } from "../toyDemos";
import type { LibrarySearchHit } from "../types";
import { useAudioBriefing } from "./AudioBriefingModal";
import { useChalkboard } from "./ChalkboardModal";
import { GlassOpacityControl } from "./GlassOpacityControl";
import { selectPendingCodexChapter } from "./LoreCodexTab";
import { usePythonSandbox } from "./PythonSandboxModal";

type JumpCategory = "all" | "app" | "toy" | "codex";

interface JumpItem {
  id: string;
  kind: "recent" | "app" | "toy" | "codex" | "library" | "athena";
  title: string;
  subtitle: string;
  factoryId: string;
  factoryName: string;
  accent: string;
  keywords: string;
  onSelect: () => void;
}

const STUDIO_SHORTCUTS: { factoryId: string; title: string; subtitle: string; tab: string; keywords: string }[] = [
  { factoryId: "mcat", title: "MCAT 4-Section Exam Simulator (472–528)", subtitle: "CPBS/CARS/BBLS/PSBB passage & discrete practice with Lore remediations", tab: "exam", keywords: "mcat aamc exam premed cpbs cars bbls psbb 472 528" },
  { factoryId: "mcat", title: "CARS Passage Highlighter & Reasoning Trainer", subtitle: "Clickable paragraph highlight, Main Idea, Within-Text & Beyond-Text drills", tab: "cars", keywords: "mcat cars passage reading highlight critical analysis" },
  { factoryId: "mcat", title: "Peptide pI, Buffer & Lineweaver-Burk Labs", subtitle: "20 Amino Acids grid, Henderson-Hasselbalch, Enzyme inhibition & Poiseuille r^4", tab: "labs", keywords: "mcat peptide pi henderson hasselbalch lineweaver burk amino acids poiseuille" },
  { factoryId: "inkwell", title: "Essay Draft & Batch Grader", subtitle: "Upload or paste essays, multi-page image OCR & rubric scoring", tab: "grade", keywords: "inkwell essay ocr grade writing" },
  { factoryId: "inkwell", title: "Rubrics & Assignment Manager", subtitle: "Create or customize analytic rubrics and assignments", tab: "rubrics", keywords: "inkwell rubric criteria assignment" },
  { factoryId: "inkwell", title: "Writing Analytics & AI Usage Odds", subtitle: "Inspect stylometrics, feedback patterns & revision growth", tab: "insights", keywords: "inkwell ai detection analytics stylometrics" },
  { factoryId: "scoop", title: "Scoop Newsroom & Layout", subtitle: "Compose newspapers, magazines & newsletters from Inkwell essays or external stories", tab: "newsroom", keywords: "scoop newspaper magazine newsletter publish print pdf email" },
  { factoryId: "scoop", title: "Scoop Inkwell Essay Pool", subtitle: "Pull graded student essays directly into your Scoop edition", tab: "inkwell", keywords: "scoop inkwell essays pool pull import" },
  { factoryId: "cissp", title: "Adaptive CAT Practice Exam", subtitle: "Domain-weighted IRT adaptive exam simulation", tab: "cat", keywords: "cissp cat exam test isc2" },
  { factoryId: "cissp", title: "Security Manager Lens Arena", subtitle: "Think like a Risk Advisor across real-world security dilemmas", tab: "dilemmas", keywords: "cissp manager lens scenarios dilemmas" },
  { factoryId: "cissp", title: "Interactive Security Model Labs", subtitle: "Bell-LaPadula, Biba, BIA/ALE, BCP/DRP & RMF workshops", tab: "labs", keywords: "cissp labs biba bell lapadula rmf ale" },
  { factoryId: "lsat", title: "LSAT 120–180 Logical Reasoning Simulator", subtitle: "Timed LR sections, trap tags & flaw pattern breakdown", tab: "exam", keywords: "lsat logical reasoning 120 180 simulator flaw assumption" },
  { factoryId: "lsat", title: "LSAT Comparative Reading Comprehension", subtitle: "Multi-passage highlights & structure-mapping drills", tab: "rc", keywords: "lsat rc reading comprehension comparative passages" },
  { factoryId: "lsat", title: "LSAT Contrapositive & Negation Labs", subtitle: "Interactive formal logic truth-builder & indicator drills", tab: "labs", keywords: "lsat contrapositive negation unless only if logic labs" },
  { factoryId: "chemqual", title: "Chem PhD 4-Division Written Quals", subtitle: "Organic, P-Chem, Inorganic & Analytical cumulative qualifiers", tab: "exam", keywords: "chemqual chemistry phd quals organic pchem inorganic analytical" },
  { factoryId: "chemqual", title: "2nd-Year Oral Defense Committee Arena", subtitle: "Defend catalysis & mechanism proposals against probing controls", tab: "oral", keywords: "chemqual oral defense committee candidacy catalysis controls" },
  { factoryId: "deepdive", title: "Target Deep Dive: 9 Flagship Frontiers", subtitle: "Riemann, P vs NP, Folding, QEC, Consciousness, Abiogenesis, Fusion, AI Interp & Aging", tab: "brief", keywords: "deep dive riemann p vs np protein folding quantum qec shor consciousness abiogenesis fusion mechinterp aging frontier" },
  { factoryId: "deepdive", title: "Deep Dive Interactive Visualizer Labs", subtitle: "Zeta Zeros, 3-Coloring, HP Funnel, QFT, IIT Φ, Eigen Cliff, Lawson Fusion & SAE Steering", tab: "lab", keywords: "riemann zeta prime p vs np 3-coloring protein folding hp lattice shor qft qec consciousness iit eigen fusion lawson sae aging" },
  { factoryId: "distiller", title: "Source Distiller Workbench", subtitle: "Ingest papers, PDFs & photos into claims, Formula Lab & SM-2 flashcards", tab: "workbench", keywords: "distill pdf ocr flashcards srs summary" },
  { factoryId: "decision", title: "Decision & Argument Forge", subtitle: "Steelman For/Against, Bias Radar, Pre-Mortems & Bayesian EV matrix", tab: "forge", keywords: "decision steelman bias fallacy premortem bayesian ev" },
  { factoryId: "mathlab", title: "Formula & Graph Workbench", subtitle: "1D curves/derivatives, 2D contours/gradients & local SymPy + Ollama tutor", tab: "workbench", keywords: "formula graph plot contour derivative sympy math" },
  { factoryId: "feynman", title: "Feynman Teach-Back Studio", subtitle: "Teach concepts to 4 personas with zero grades -> spot hand-waving & jargon", tab: "teach", keywords: "feynman teach back explain plain language hand waving jargon persona" },
];

export function QuickJumpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { factories, activeFactoryId, launchFactory, openAthena, recentVisits } = useNavigation();
  const { openChalkboard } = useChalkboard();
  const { openPythonSandbox } = usePythonSandbox();
  const { openAudioBriefing } = useAudioBriefing();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<JumpCategory>("all");
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [libraryHits, setLibraryHits] = useState<LibrarySearchHit[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const glass = useGlassSurface();

  useEffect(() => {
    if (!open || IS_STANDALONE) {
      setLibraryHits([]);
      return;
    }
    const clean = query.trim();
    if (clean.length < 2) {
      setLibraryHits([]);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(() => {
      cogworksApi
        .searchLibrary(clean, { limit: 6 })
        .then((res) => {
          if (!cancelled) setLibraryHits(res.results || []);
        })
        .catch(() => {
          if (!cancelled) setLibraryHits([]);
        });
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [open, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCategory("all");
      setHighlightIdx(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const factoryMap = useMemo(() => {
    const map = new Map<string, (typeof factories)[number]>();
    for (const f of factories) map.set(f.id, f);
    return map;
  }, [factories]);

  const allItems = useMemo<JumpItem[]>(() => {
    const list: JumpItem[] = [
      {
        id: "tool-chalkboard",
        kind: "toy",
        title: "S-Pen Vector Chalkboard",
        subtitle: "Draw diagrams, mechanisms & derivations · Critique Sketch with Athena",
        factoryId: activeFactoryId || "hub",
        factoryName: "Tool",
        accent: "#22d3ee",
        keywords: "chalkboard sketch draw stylus spen whiteboard diagram critique",
        onSelect: () => {
          onClose();
          openChalkboard({ factoryId: activeFactoryId || "orgo", topic: "Quick Sketch" });
        },
      },
      {
        id: "tool-python-wasm",
        kind: "toy",
        title: "Python WASM Sandbox (Pyodide)",
        subtitle: "Run Python code safely right inside your browser with Athena coaching",
        factoryId: activeFactoryId || "coding",
        factoryName: "Tool",
        accent: "#38bdf8",
        keywords: "python pyodide wasm sandbox code repl notebook",
        onSelect: () => {
          onClose();
          openPythonSandbox({ factoryId: activeFactoryId || "coding", title: "Python Scratchpad" });
        },
      },
      {
        id: "tool-audio-briefing",
        kind: "toy",
        title: "2-Voice Audio Briefing",
        subtitle: "Generate a spoken Host & Athena dialogue summary for your active topic",
        factoryId: activeFactoryId || "hub",
        factoryName: "Tool",
        accent: "#34d399",
        keywords: "audio briefing podcast voice tts listen dialogue summary",
        onSelect: () => {
          const f = activeFactoryId ? factoryMap.get(activeFactoryId) : undefined;
          onClose();
          openAudioBriefing({
            factoryId: activeFactoryId || "orgo",
            title: f?.name || "CogWorks Curiosity Factory",
            sourceText: f?.description || f?.subtitle || "Explore interactive mental models across math, science, writing, and craft.",
          });
        },
      },
    ];

    for (const f of factories.filter((x) => x.status === "active")) {
      list.push({
        id: `app-${f.id}`,
        kind: "app",
        title: f.name,
        subtitle: f.subtitle,
        factoryId: f.id,
        factoryName: f.domain,
        accent: f.accent_color,
        keywords: `${f.name} ${f.subtitle} ${f.domain} ${(f.tags || []).join(" ")}`.toLowerCase(),
        onSelect: () => {
          launchFactory(f.id);
          onClose();
        },
      });
    }

    for (const demo of Object.values(TOY_DEMOS)) {
      const f = factoryMap.get(demo.factoryId);
      const fname = f?.name || demo.factoryId;
      list.push({
        id: `toy-${demo.id}`,
        kind: "toy",
        title: demo.title,
        subtitle: `Interactive Toy Sandbox · ${fname}`,
        factoryId: demo.factoryId,
        factoryName: fname,
        accent: demo.accent,
        keywords: `${demo.title} ${fname} ${demo.tab} ${demo.beats.map((b) => `${b.badge} ${b.headline}`).join(" ")}`.toLowerCase(),
        onSelect: () => {
          launchFactory(demo.factoryId, false, demo.tab);
          onClose();
        },
      });
    }

    for (const ws of STUDIO_SHORTCUTS) {
      const f = factoryMap.get(ws.factoryId);
      const fname = f?.name || ws.factoryId;
      list.push({
        id: `wield-${ws.factoryId}-${ws.tab}`,
        kind: "toy",
        title: ws.title,
        subtitle: `${ws.subtitle} · ${fname}`,
        factoryId: ws.factoryId,
        factoryName: fname,
        accent: f?.accent_color || "#8b5cf6",
        keywords: `${ws.title} ${ws.subtitle} ${ws.keywords}`.toLowerCase(),
        onSelect: () => {
          launchFactory(ws.factoryId, false, ws.tab);
          onClose();
        },
      });
    }

    for (const pl of ALL_PLAY_LAB_SHORTCUTS) {
      const f = factoryMap.get(pl.factoryId);
      const fname = f?.name || pl.factoryId;
      list.push({
        id: `playlab-${pl.factoryId}-${pl.tab}`,
        kind: "toy",
        title: pl.title,
        subtitle: `${pl.subtitle} · ${fname}`,
        factoryId: pl.factoryId,
        factoryName: fname,
        accent: f?.accent_color || "#38bdf8",
        keywords: `${pl.title} ${pl.subtitle} ${pl.keywords} ${fname}`.toLowerCase(),
        onSelect: () => {
          launchFactory(pl.factoryId, false, pl.tab);
          onClose();
        },
      });
    }

    for (const src of ALL_CODEX_SOURCES) {
      const f = factoryMap.get(src.factoryId);
      const fname = f?.name || src.factoryId;
      for (const ch of src.chapters) {
        list.push({
          id: `codex-${src.factoryId}-${ch.id}`,
          kind: "codex",
          title: `Unit ${ch.chapterNum}: ${ch.title}`,
          subtitle: `${ch.subtitle} · ${fname}`,
          factoryId: src.factoryId,
          factoryName: fname,
          accent: ch.accent || f?.accent_color || "#38bdf8",
          keywords: `${ch.title} ${ch.subtitle} ${ch.hook} ${ch.keyTakeaway} ${fname}`.toLowerCase(),
          onSelect: () => {
            selectPendingCodexChapter(src.factoryId, ch.id);
            launchFactory(src.factoryId, false, "codex");
            onClose();
          },
        });
      }
    }

    return list;
  }, [activeFactoryId, factories, factoryMap, launchFactory, onClose, openAudioBriefing, openChalkboard, openPythonSandbox]);

  const results = useMemo<JumpItem[]>(() => {
    const rawQ = query.trim();
    const q = rawQ.toLowerCase();
    if (!q && category === "all") {
      const recents: JumpItem[] = recentVisits.map((v) => ({
        id: `recent-${v.factoryId}`,
        kind: "recent",
        title: v.factoryName,
        subtitle: v.tabLabel ? `Resume on ${v.tabLabel}` : "Resume studio",
        factoryId: v.factoryId,
        factoryName: "Recent",
        accent: v.accentColor,
        keywords: v.factoryName.toLowerCase(),
        onSelect: () => {
          launchFactory(v.factoryId, false, v.tab);
          onClose();
        },
      }));
      const featured = allItems.filter((i) => i.kind === "app" || i.kind === "toy").slice(0, 18);
      return [...recents, ...featured];
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const matched = allItems
      .filter((item) => {
        if (category !== "all" && item.kind !== category) return false;
        return terms.every((t) => item.keywords.includes(t) || item.title.toLowerCase().includes(t));
      })
      .slice(0, rawQ.length >= 2 ? 23 : 24);

    if (rawQ.length >= 2) {
      const libItems: JumpItem[] =
        category === "all" || category === "codex"
          ? libraryHits.map((hit) => ({
              id: `lib-${hit.doc_id}`,
              kind: "library",
              title: hit.title,
              subtitle: `${hit.factory_name} (${hit.kind}) · ${hit.snippet}`,
              factoryId: hit.factory_id,
              factoryName: hit.factory_name,
              accent: "#22d3ee",
              keywords: `${hit.title} ${hit.snippet}`.toLowerCase(),
              onSelect: () => {
                if (hit.kind === "codex" || hit.kind === "note") {
                  selectPendingCodexChapter(hit.factory_id, hit.ref_id);
                }
                launchFactory(hit.factory_id, false, hit.tab);
                onClose();
              },
            }))
          : [];
      const activeStudio = activeFactoryId ? factoryMap.get(activeFactoryId) : undefined;
      const athenaItem: JumpItem = {
        id: `athena-query-${q}`,
        kind: "athena",
        title: `Ask Athena: "${rawQ}"`,
        subtitle: activeStudio
          ? `Ask directly inside ${activeStudio.name}`
          : "Ask Athena across CogWorks Curiosity Factory",
        factoryId: activeFactoryId || "hub",
        factoryName: "Athena",
        accent: "#818cf8",
        keywords: rawQ.toLowerCase(),
        onSelect: () => {
          onClose();
          openAthena({
            factoryId: activeFactoryId || undefined,
            topic: rawQ.slice(0, 60),
            prompt: rawQ,
            revealAnswer: true,
          });
        },
      };
      return [...matched, ...libItems, athenaItem];
    }

    return matched;
  }, [activeFactoryId, allItems, category, factoryMap, launchFactory, libraryHits, onClose, openAthena, query, recentVisits]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [query, category]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightIdx((idx) => (results.length ? (idx + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightIdx((idx) => (results.length ? (idx - 1 + results.length) % results.length : 0));
      } else if (e.key === "Enter" && results[highlightIdx]) {
        e.preventDefault();
        results[highlightIdx].onSelect();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, highlightIdx, onClose]);

  if (!open) return null;

  const badgeIcon = (kind: JumpItem["kind"]) => {
    if (kind === "recent") return <Clock className="h-3.5 w-3.5 text-amber-300" />;
    if (kind === "app") return <Compass className="h-3.5 w-3.5 text-emerald-300" />;
    if (kind === "toy") return <Sparkles className="h-3.5 w-3.5 text-sky-300" />;
    if (kind === "library") return <Search className="h-3.5 w-3.5 text-cyan-300" />;
    if (kind === "athena") return <Sparkles className="h-3.5 w-3.5 text-indigo-300" />;
    return <BookMarked className="h-3.5 w-3.5 text-purple-300" />;
  };

  const badgeLabel = (kind: JumpItem["kind"]) => {
    if (kind === "recent") return "Recent";
    if (kind === "app") return "App";
    if (kind === "toy") return "Sandbox";
    if (kind === "library") return "Library";
    if (kind === "athena") return "Athena";
    return "Codex";
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 transition-colors ${
        glass.isFrosted ? "bg-black/35 backdrop-blur-[2px]" : "bg-black/70 backdrop-blur-sm"
      }`}
      onClick={onClose}
    >
      <div
        data-cw-glass={glass.isFrosted ? "on" : "off"}
        style={glass.glassStyle}
        className="cw-glass-surface w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 transition-[background-color,backdrop-filter] duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-sky-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any studio, Play Lab, Codex unit, or type a question for Athena..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <GlassOpacityControl
            glassOpacity={glass.glassOpacity}
            lastFrosted={glass.lastFrosted}
            isFrosted={glass.isFrosted}
            onUpdateOpacity={glass.updateGlassOpacity}
            onToggleMode={glass.toggleGlassMode}
            accent="cyan"
            ariaLabel="Quick Jump background opacity"
          />
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-900 p-1 text-slate-400 hover:text-white"
            aria-label="Close Quick Jump"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-4 py-2">
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {([
              ["all", "All", <Layers key="i" className="h-3 w-3" />],
              ["app", "Apps", <Compass key="i" className="h-3 w-3" />],
              ["toy", "Toys & Tools", <Wrench key="i" className="h-3 w-3" />],
              ["codex", "Codex", <BookMarked key="i" className="h-3 w-3" />],
            ] as const).map(([id, label, icon]) => (
              <button
                key={id}
                onClick={() => setCategory(id)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold transition ${
                  category === id
                    ? "border-sky-500/50 bg-sky-500/20 text-sky-200"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                }`}
              >
                {icon}
                <span>{label}</span>
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-500">↑↓ Move · Enter Open · Esc Close</span>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No matching studios, Play Labs, or Codex units for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === highlightIdx;
              return (
                <button
                  key={item.id}
                  data-quickjump-athena={item.kind === "athena" ? "true" : undefined}
                  onMouseEnter={() => setHighlightIdx(idx)}
                  onClick={item.onSelect}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                    active
                      ? "border-sky-500/50 bg-sky-500/15"
                      : "border-transparent hover:bg-slate-900/90"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.accent }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">{item.title}</div>
                      <div className="truncate text-[11px] text-slate-400">{item.subtitle}</div>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                    {badgeIcon(item.kind)}
                    {badgeLabel(item.kind)}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
