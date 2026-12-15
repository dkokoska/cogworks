import type { CodexChapter } from "./components/LoreCodexTab";
import type { ConceptEntry } from "./conceptGlossary";
import type { LoreFactoryCuriosity } from "./loreCuriosity";
import type { ToyDemoScript } from "./toyDemos";

export interface PairedChapterSummary {
  id: string;
  chapterNum: number;
  title: string;
  subtitle: string;
  hook: string;
  keyTakeaway: string;
  labId?: string;
  labTitle?: string;
  firstSandboxHint?: string;
}

export interface PlayLabBriefData {
  title: string;
  whatItModels: string;
  tryFirst: string;
  isFeatured: boolean;
  demoTitle?: string;
  pairedChapter?: PairedChapterSummary;
}

export function resolveStartPlayTab<T extends string>(
  playTabIds: readonly T[],
  lastPlayTab: T | null,
  featuredTab?: string
): T | null {
  if (lastPlayTab && playTabIds.includes(lastPlayTab)) return lastPlayTab;
  if (featuredTab && playTabIds.includes(featuredTab as T)) return featuredTab as T;
  return playTabIds[0] ?? null;
}

function summarizeChapter(ch: CodexChapter<any>, firstSandboxHint?: string): PairedChapterSummary {
  return {
    id: ch.id,
    chapterNum: ch.chapterNum,
    title: ch.title,
    subtitle: ch.subtitle,
    hook: ch.hook,
    keyTakeaway: ch.keyTakeaway,
    labId: ch.labId,
    labTitle: ch.labTitle,
    firstSandboxHint,
  };
}

function tokenizeWords(raw: string): string[] {
  const stop = new Set(["with", "from", "that", "this", "into", "your", "when", "what", "plus", "live"]);
  return (raw || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !stop.has(w));
}

export function findPairedCodexChapter(
  chapters: CodexChapter<any>[],
  activeTab: string,
  demoId?: string,
  tabLabel?: string,
  tabTagline?: string
): PairedChapterSummary | undefined {
  const realChapters = [...chapters]
    .filter((ch) => ch.chapterNum >= 1)
    .sort((a, b) => a.chapterNum - b.chapterNum);
  if (realChapters.length === 0) return undefined;

  const keywords = tokenizeWords(`${tabLabel || ""} ${tabTagline || ""}`);
  let bestChapter = realChapters[0];
  let bestScore = -1;
  let bestHint: string | undefined;

  for (const ch of realChapters) {
    let score = 0;
    let firstSandboxHint: string | undefined;
    if (demoId && ch.featuredDemoId === demoId) score += 2;

    for (const sec of ch.sections || []) {
      for (const link of sec.links || []) {
        const hitsTab = link.action?.tab === activeTab;
        const hitsDemo = Boolean(demoId && link.demoId === demoId);
        if (hitsTab) score += 3;
        else if (hitsDemo) score += 2;
        if ((hitsTab || hitsDemo) && !firstSandboxHint && link.description) {
          firstSandboxHint = link.description;
        }
      }
    }

    const titleHay = `${ch.title} ${ch.subtitle}`.toLowerCase();
    const fullHay = `${titleHay} ${ch.hook} ${ch.keyTakeaway}`.toLowerCase();
    for (const kw of keywords) {
      if (titleHay.includes(kw)) score += 3;
      else if (fullHay.includes(kw)) score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      bestChapter = ch;
      bestHint = firstSandboxHint;
    }
  }

  return summarizeChapter(bestChapter, bestHint);
}

const PAST_TO_IMPERATIVE: Record<string, string> = {
  audited: "Audit",
  built: "Build",
  compared: "Compare",
  computed: "Compute",
  converted: "Convert",
  decoded: "Decode",
  explored: "Explore",
  fired: "Fire",
  hunted: "Hunt",
  integrated: "Integrate",
  mapped: "Map",
  measured: "Measure",
  patched: "Patch",
  plotted: "Plot",
  pumped: "Pump",
  raced: "Race",
  rotated: "Rotate",
  shifted: "Shift",
  simulated: "Simulate",
  solved: "Solve",
  stepped: "Step",
  tested: "Test",
  tracked: "Track",
  tuned: "Tune",
};

function toActiveSentence(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const fixed = trimmed.replace(/^([A-Za-z]+)\b/, (full, word: string) => {
    return PAST_TO_IMPERATIVE[word.toLowerCase()] || full;
  });
  return /[.!?]$/.test(fixed) ? fixed : `${fixed}.`;
}

function ensureSentenceEnd(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

export function buildPlayLabBriefData({
  activeTab,
  tabLabel,
  tabTagline,
  curiosity,
  demo,
  pairedChapter,
}: {
  factoryId: string;
  activeTab: string;
  tabLabel: string;
  tabTagline?: string;
  curiosity?: LoreFactoryCuriosity;
  demo?: ToyDemoScript;
  pairedChapter?: PairedChapterSummary;
}): PlayLabBriefData {
  const sandboxEntry = curiosity?.sandboxLabels?.[activeTab];
  const title = sandboxEntry?.title || tabLabel;
  const rawDetail = sandboxEntry?.detail || tabTagline || "";
  const isFeatured = Boolean(curiosity?.featuredToy?.tab === activeTab);

  let whatItModels = toActiveSentence(rawDetail);
  if (rawDetail.length < 55 && pairedChapter?.hook) {
    whatItModels = whatItModels
      ? `${whatItModels} ${ensureSentenceEnd(pairedChapter.hook)}`
      : ensureSentenceEnd(pairedChapter.hook);
  } else if (!whatItModels && pairedChapter?.subtitle) {
    whatItModels = toActiveSentence(pairedChapter.subtitle);
  }

  const matchingRabbit = curiosity?.rabbitHoles?.find((r) => r.tab === activeTab);
  const firstBeat = demo?.beats?.[0];
  let tryFirst = "";

  if (matchingRabbit) {
    tryFirst = `${ensureSentenceEnd(matchingRabbit.title)} ${ensureSentenceEnd(matchingRabbit.why)}`.trim();
  } else if (isFeatured && curiosity?.featuredToy?.teaser) {
    tryFirst = ensureSentenceEnd(curiosity.featuredToy.teaser);
  } else if (firstBeat?.headline) {
    tryFirst = ensureSentenceEnd(firstBeat.headline);
    if (firstBeat.takeaway && firstBeat.headline.length < 70) {
      tryFirst = `${tryFirst} ${ensureSentenceEnd(firstBeat.takeaway)}`;
    }
  } else if (pairedChapter?.firstSandboxHint) {
    tryFirst = ensureSentenceEnd(pairedChapter.firstSandboxHint);
  } else {
    tryFirst =
      "Start with a preset or adjust one slider below, observe how the output shifts, then open the paired chapter for the underlying intuition.";
  }

  return {
    title,
    whatItModels,
    tryFirst,
    isFeatured,
    demoTitle: demo?.title,
    pairedChapter,
  };
}

export function rankLabConcepts(
  concepts: ConceptEntry[],
  contextText: string,
  limit = 8
): ConceptEntry[] {
  if (!concepts.length) return [];
  const lower = (contextText || "").toLowerCase();
  const matched: ConceptEntry[] = [];
  const rest: ConceptEntry[] = [];
  for (const c of concepts) {
    const terms = [c.term, ...(c.aliases || [])];
    const hit = terms.some((t) => t.length >= 3 && lower.includes(t.toLowerCase()));
    if (hit) matched.push(c);
    else rest.push(c);
  }
  return [...matched, ...rest].slice(0, limit);
}
