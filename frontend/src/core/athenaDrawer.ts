import { FACTORY_META_MAP, getFactoryWing } from "./factoryTaxonomy";
import type { FactoryInfo } from "./types";

export interface AthenaDrawerRequest {
  factoryId?: string;
  topic?: string;
  prompt?: string;
  contextText?: string;
  revealAnswer?: boolean;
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
      scopeLabel: "Curiosity Studio Hub",
      topic: request?.topic?.trim() || "CogWorks Curiosity Studio",
      contextText:
        request?.contextText?.trim() ||
        "Learner is browsing the CogWorks Curiosity Studio Hub across Lore (49 disciplines), Forge (Distiller, Graph Workbench, Decision Forge, Feynman), Press (Inkwell, Scoop), and Missions (Deep Dives & Exams).",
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
