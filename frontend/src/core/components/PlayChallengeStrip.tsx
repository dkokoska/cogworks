import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Circle, RotateCcw, Sparkles } from "lucide-react";
import { recordDiscovery } from "../loreCuriosity";
import { buildPlayChallengeAthenaRequest } from "../loreAthenaHelpers";
import { useNavigation } from "../navigation";

const STORAGE_KEY = "cogworks_play_challenges_v1";

export interface PlayChallengeItem {
  id: string;
  title: string;
  hint: string;
  achieved: boolean;
}

export interface PlayBridgePortal {
  label: string;
  factoryId: string;
  tab?: string;
  note?: string;
}

function loadUnlockedIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function saveUnlockedIds(ids: Set<string>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // ignore storage quota errors
  }
}

export function PlayChallengeStrip({
  factoryId,
  factoryName,
  accentColor,
  tabId,
  challenges,
  bridges,
}: {
  factoryId: string;
  factoryName: string;
  accentColor: string;
  tabId: string;
  challenges: PlayChallengeItem[];
  bridges?: PlayBridgePortal[];
}) {
  const { launchFactory, openAthena } = useNavigation();
  const [unlocked, setUnlocked] = useState<Set<string>>(() => loadUnlockedIds());
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const newlyUnlocked = challenges.filter((c) => c.achieved && !unlocked.has(c.id));
    if (newlyUnlocked.length === 0) return;
    const next = new Set(unlocked);
    for (const item of newlyUnlocked) {
      next.add(item.id);
      recordDiscovery({
        id: `challenge-${item.id}`,
        factoryId,
        factoryName,
        title: item.title,
        detail: "Play Lab Discovery",
        accent: accentColor,
        tab: tabId,
      });
    }
    saveUnlockedIds(next);
    setUnlocked(next);
  }, [accentColor, challenges, factoryId, factoryName, tabId, unlocked]);

  const unlockedCount = useMemo(
    () => challenges.filter((c) => unlocked.has(c.id) || c.achieved).length,
    [challenges, unlocked]
  );

  const handleReset = () => {
    const next = new Set(unlocked);
    for (const c of challenges) next.delete(c.id);
    saveUnlockedIds(next);
    setUnlocked(next);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <div className={`flex flex-wrap items-center justify-between gap-2 ${collapsed ? "" : "pb-3"}`}>
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: accentColor }} />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Try to… Discovery Challenges
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
            {unlockedCount} / {challenges.length} discovered
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {unlockedCount > 0 && !collapsed && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            data-play-challenges-toggle="true"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <span>{collapsed ? "Show" : "Hide"}</span>
            {collapsed ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
          </button>
        </div>
      </div>
      {!collapsed && (
        <>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {challenges.map((c) => {
              const done = unlocked.has(c.id) || c.achieved;
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border p-3 transition ${
                    done
                      ? "border-emerald-500/45 bg-emerald-950/20 shadow-sm shadow-emerald-950/30"
                      : "border-slate-800 bg-slate-950/75"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                      )}
                      <div className="min-w-0">
                        <div className={`text-xs font-bold ${done ? "text-emerald-200" : "text-white"}`}>
                          {c.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">{c.hint}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-challenge-athena={c.id}
                      onClick={() =>
                        openAthena(
                          buildPlayChallengeAthenaRequest({
                            factoryId,
                            factoryName,
                            title: c.title,
                            hint: c.hint,
                            achieved: done,
                          })
                        )
                      }
                      title={
                        done
                          ? "Ask Athena why this challenge works"
                          : "Ask Athena for a Socratic hint without spoilers"
                      }
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-[10.5px] font-semibold transition ${
                        done
                          ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/22"
                          : "border-indigo-500/35 bg-indigo-500/12 text-indigo-200 hover:bg-indigo-500/22"
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>{done ? "Why?" : "Hint"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {bridges && bridges.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                See This Power Next:
              </span>
              {bridges.map((b) => (
                <button
                  key={`${b.factoryId}-${b.tab || ""}-${b.label}`}
                  type="button"
                  onClick={() => launchFactory(b.factoryId, false, b.tab)}
                  title={b.note || b.label}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60 hover:bg-cyan-500/20"
                >
                  <span>{b.label}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
