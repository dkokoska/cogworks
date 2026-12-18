import { FACTORY_META_MAP, getFactoryWing } from "./factoryTaxonomy";
import type { FactoryInfo } from "./types";

export interface CodexNoteTarget {
  chapterId: string;
  chapterTitle: string;
}

export interface AthenaDrawerRequest {
  factoryId?: string;
  topic?: string;
  prompt?: string;
  contextText?: string;
  revealAnswer?: boolean;
  codexChapterId?: string;
  codexChapterTitle?: string;
}

/**
 * Build a concise, readable Codex section heading from an Athena reply's prompt/topic context.
 */
export function buildAthenaNoteHeading(params: {
  topic?: string;
  userQuestion?: string;
  chapterTitle?: string;
}): string {
  const cleanSingleLine = (raw?: string) => (raw || "").replace(/\s+/g, " ").trim();
  const q = cleanSingleLine(params.userQuestion);
  const t = cleanSingleLine(params.topic);
  const ch = cleanSingleLine(params.chapterTitle);

  let raw = "Athena Study Note";
  if (q && q.length <= 96) {
    raw = `Athena Note: ${q}`;
  } else if (t) {
    raw = `Athena Note: ${t}`;
  } else if (ch) {
    raw = `Athena Note: ${ch}`;
  }
  return raw.slice(0, 140);
}

/**
 * Format an Athena conversation into clean Markdown turns capped safely for Living Codex distillation.
 */
export function buildAthenaTranscriptForCodex(
  messages: { role: string; content: string }[],
  topic?: string
): string {
  const blocks: string[] = [];
  for (const m of messages) {
    const content = (m.content || "").trim();
    if (!content) continue;
    const role = (m.role || "").trim().toLowerCase();
    if (role === "user") {
      blocks.push(`**Question:** ${content}`);
    } else if (role === "assistant") {
      blocks.push(`**Athena:** ${content}`);
    }
  }
  if (blocks.length === 0) return "";

  const header = topic?.trim() ? `### Topic: ${topic.trim()}\n\n` : "";
  const separator = "\n\n---\n\n";
  const maxLen = 11500 - header.length;

  // Keep the most recent turns when transcripts exceed the safe distill budget.
  const kept: string[] = [];
  let used = 0;
  for (let i = blocks.length - 1; i >= 0; i--) {
    const block = blocks[i];
    const addition = kept.length === 0 ? block.length : block.length + separator.length;
    if (used + addition > maxLen) {
      if (kept.length === 0) {
        kept.unshift(block.slice(0, Math.max(0, maxLen)));
      }
      break;
    }
    kept.unshift(block);
    used += addition;
  }

  return `${header}${kept.join(separator)}`.slice(0, 11500);
}

/**
 * Derive scoped context, chips, and thread key for the global Athena slide-over drawer.
 */
export function buildAthenaDrawerContext(params: {
  activeFactory?: FactoryInfo | null;
  activeTabLabel?: string;
  request?: AthenaDrawerRequest | null;
}): {
  factoryId: string;
  contextKey: string;
  scopeLabel: string;
  topic: string;
  contextText: string;
  chips: string[];
  emptyText: string;
  placeholder: string;
  canOpenFullTab: boolean;
} {
  const { activeFactory, activeTabLabel, request } = params;
  const factoryId = request?.factoryId || activeFactory?.id || "hub";
  const contextKey = `athena-drawer-${factoryId}`;

  const emptyText =
    "Ask Athena anything while you stay right on this page—switch between Socratic Hints and Direct Walkthrough above.";
  const placeholder = "Ask Athena about what you're seeing right now...";

  if (factoryId === "hub") {
    return {
      factoryId,
      contextKey,
      scopeLabel: "Curiosity Factory Hub",
      topic: request?.topic?.trim() || "CogWorks Curiosity Factory",
      contextText:
        request?.contextText?.trim() ||
        "Learner is browsing the CogWorks Curiosity Factory Hub across Lore (64 disciplines), Forge (Distiller, Graph Workbench, Decision Forge, Feynman), Press (Inkwell, Scoop), and Missions (Deep Dives & Exams).",
      chips: [
        "Suggest a 15-minute curiosity path for today",
        "Connect two unexpected topics across science & math",
        "Which studio should I explore next for intuition?",
        "Give me a quick brain-teaser from any discipline",
      ],
      emptyText,
      placeholder,
      canOpenFullTab: false,
    };
  }

  const matchedMeta = FACTORY_META_MAP[factoryId];
  const resolvedFactory =
    activeFactory && activeFactory.id === factoryId ? activeFactory : undefined;
  const studioName = resolvedFactory?.name || matchedMeta?.name || factoryId;
  const tabLabel = activeTabLabel?.trim();
  const scopeLabel = tabLabel ? `${studioName} · ${tabLabel}` : studioName;
  const topic =
    request?.topic?.trim() || (tabLabel ? `${studioName}: ${tabLabel}` : studioName);

  const contextLines: string[] = [`Studio: ${studioName}`];
  if (resolvedFactory?.subtitle) {
    contextLines.push(`Subtitle: ${resolvedFactory.subtitle}`);
  }
  if (tabLabel) {
    contextLines.push(`Current View: ${tabLabel}`);
  }
  if (request?.contextText?.trim()) {
    contextLines.push(request.contextText.trim());
  }

  return {
    factoryId,
    contextKey,
    scopeLabel,
    topic,
    contextText: contextLines.join("\n"),
    chips: [
      "Give me the plain-English intuition",
      "Walk me through a concrete example",
      "What's the #1 misconception here?",
      "Quiz me with one quick check-question",
    ],
    emptyText,
    placeholder,
    canOpenFullTab: getFactoryWing(factoryId, resolvedFactory?.wing) === "lore",
  };
}
