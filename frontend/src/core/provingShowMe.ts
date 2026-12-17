import { getFactoryWing } from "./factoryTaxonomy";
import { isLikelyMathFormula } from "./formulaUtils";
import { getCardFormulaLabel } from "./srsHelpers";
import { TOY_DEMOS, type ToyDemoScript } from "./toyDemos";

export interface ProvingShowMeItem {
  id: string;
  source: "flashcard" | "quiz" | "rubric";
  factoryId: string;
  unitId?: string;
  topic: string;
  question: string;
  answer: string;
  hint?: string;
  formulaOrSmiles?: string;
  userAttempt?: string;
}

const STOPWORDS = new Set([
  "the",
  "and",
  "how",
  "what",
  "does",
  "into",
  "from",
  "with",
  "that",
  "this",
  "for",
  "are",
  "why",
  "when",
  "which",
  "who",
  "can",
  "not",
  "use",
  "used",
  "using",
  "your",
  "you",
  "their",
  "about",
  "more",
  "than",
  "between",
  "under",
  "over",
  "only",
]);

function tokenizeKeywords(text: string | undefined): string[] {
  if (!text) return [];
  const matches = text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tok of matches) {
    if (STOPWORDS.has(tok) || seen.has(tok)) continue;
    seen.add(tok);
    out.push(tok);
  }
  return out;
}

/**
 * Pick the most relevant Play Lab interactive demo script for a Proving Grounds item.
 */
export function matchBestToyDemo(
  item: Pick<ProvingShowMeItem, "factoryId" | "topic" | "question" | "answer" | "unitId">
): ToyDemoScript | null {
  const candidates = Object.values(TOY_DEMOS).filter((d) => d.factoryId === item.factoryId);
  if (candidates.length === 0) return null;

  const queryTokens = tokenizeKeywords(
    [item.topic, item.question, item.answer, item.unitId].filter(Boolean).join(" ")
  );
  if (queryTokens.length === 0) return candidates[0];

  let bestDemo = candidates[0];
  let bestScore = -1;

  for (const demo of candidates) {
    const headerText = `${demo.id} ${demo.tab} ${demo.title}`.toLowerCase();
    const beatsText = demo.beats
      .map((b) => `${b.badge} ${b.headline} ${b.bubble} ${b.takeaway}`)
      .join(" ")
      .toLowerCase();

    let score = 0;
    for (const tok of queryTokens) {
      if (headerText.includes(tok)) {
        score += 3;
      } else if (beatsText.includes(tok)) {
        score += 1;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestDemo = demo;
    }
  }

  return bestDemo;
}

/**
 * Determine whether a Proving Grounds card formula is safe to send to Formula & Graph Workbench.
 */
export function canGraphCardFormula(factoryId: string, formulaOrSmiles?: string): boolean {
  const trimmed = (formulaOrSmiles || "").trim();
  if (!trimmed) return false;
  if (getCardFormulaLabel(factoryId, trimmed) === "SMILES") return false;
  return isLikelyMathFormula(trimmed, "rule");
}

function sanitizeContextSegment(raw: string): string {
  return (raw || "item")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "item";
}

/**
 * Build deterministic Socratic Coach context, chips, and initial prompt for a Show Me modal.
 */
export function buildShowMeContext(item: ProvingShowMeItem): {
  contextKey: string;
  topic: string;
  contextText: string;
  defaultPrompt: string;
  chips: string[];
} {
  const rawKey = `showme-${sanitizeContextSegment(item.factoryId)}-${item.source}-${sanitizeContextSegment(item.id)}`;
  const contextKey = rawKey.slice(0, 80);
  const topic = item.topic?.trim() || item.question.trim().slice(0, 60);
  const sourceLabel =
    item.source === "flashcard"
      ? "Flashcard"
      : item.source === "quiz"
      ? "Quick Quiz"
      : "Written Challenge";

  const lines = [
    `Source: Proving Grounds (${sourceLabel})`,
    `Topic: ${topic}`,
    `Question: ${item.question.trim()}`,
    `Revealed Answer: ${item.answer.trim()}`,
  ];

  if (item.formulaOrSmiles?.trim()) {
    const label = getCardFormulaLabel(item.factoryId, item.formulaOrSmiles);
    lines.push(`${label}: ${item.formulaOrSmiles.trim()}`);
  }
  if (item.hint?.trim()) {
    lines.push(`Card Hint: ${item.hint.trim()}`);
  }
  if (item.userAttempt?.trim()) {
    lines.push(`Learner's Attempt: ${item.userAttempt.trim()}`);
  }

  lines.push(
    "The learner has already revealed the answer and clicked Show Me. Give a clear, visual, intuitive step-by-step walkthrough (use concrete numbers, analogies, or ASCII diagrams where helpful) without withholding the answer."
  );

  return {
    contextKey,
    topic,
    contextText: lines.join("\n"),
    defaultPrompt: "Show me visually and step-by-step why this answer is true, with a concrete example.",
    chips: [
      "Show me visually & step-by-step",
      "Walk through a concrete example",
      "Why do people get this mixed up?",
      "How does this connect to the bigger picture?",
    ],
  };
}

/**
 * Only Lore studios with a specific unit id should show a Read Unit in Codex quick link.
 */
export function shouldShowCodexLink(factoryId: string, unitId?: string): boolean {
  return Boolean(unitId && unitId !== "ALL" && getFactoryWing(factoryId) === "lore");
}
