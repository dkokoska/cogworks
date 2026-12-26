export interface InlineCodeSegment {
  type: "text" | "code";
  value: string;
}

const SMILES_FACTORIES = new Set(["orgo", "biochem", "culinary"]);

/**
 * Determine whether a flashcard's `formula_or_smiles` string is an actual
 * SMILES chemical string vs. a general formula or concise takeaway.
 */
export function getCardFormulaLabel(
  factoryId: string,
  value: string
): "SMILES" | "Key Formula / Takeaway" {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Key Formula / Takeaway";
  if (
    SMILES_FACTORIES.has(factoryId) &&
    !/\s/.test(trimmed) &&
    !/[<>→↔]/.test(trimmed)
  ) {
    return "SMILES";
  }
  return "Key Formula / Takeaway";
}

/**
 * Split backtick-wrapped inline code spans (`...`) into structured text/code segments.
 */
export function splitInlineCode(text: string): InlineCodeSegment[] {
  if (!text) return [];
  const segments: InlineCodeSegment[] = [];
  const pattern = /`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    segments.push({ type: "code", value: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }
  return segments;
}

export interface ClozeSegment {
  type: "text" | "cloze";
  value: string;
  hint?: string;
  index?: string;
}

const CLOZE_PATTERN = /\{\{c(\d+)::([^:}]+)(?:::([^}]+))?\}\}/g;

/** Returns true if text contains Anki-style cloze deletions ({{c1::answer}}). */
export function hasClozeSyntax(text: string): boolean {
  if (!text) return false;
  return /\{\{c\d+::[^:}]+(?:::[^}]+)?\}\}/.test(text);
}

/** Parse Anki-style cloze deletions ({{c1::answer::hint}}) into structured segments. */
export function parseClozeSegments(text: string): ClozeSegment[] {
  if (!text) return [];
  const segments: ClozeSegment[] = [];
  const re = new RegExp(CLOZE_PATTERN.source, "g");
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    segments.push({
      type: "cloze",
      index: match[1],
      value: match[2],
      hint: match[3],
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }
  return segments;
}
