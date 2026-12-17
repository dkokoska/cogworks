import { ALL_CODEX_SOURCES } from "../../core/loreRegistry";
import type {
  FeynmanAuditPayload,
  FeynmanConceptPrompt,
  FeynmanPersona,
  FeynmanSession,
} from "../../core/types";

export interface SparringStarterChip {
  id: string;
  kind: "hand_wave" | "assumption" | "followup" | "persona";
  label: string;
  prompt: string;
}

export interface PassDeltaSummary {
  passCount: number;
  firstFlags: number | null;
  latestFlags: number;
  improved: boolean;
  isClean: boolean;
}

export interface CodexChapterOption {
  id: string;
  chapterNum: number;
  label: string;
}

export function getCodexChaptersForFactory(factoryId: string): CodexChapterOption[] {
  const cleanId = (factoryId || "").trim().toLowerCase();
  const source = ALL_CODEX_SOURCES.find((entry) => entry.factoryId === cleanId);
  if (!source || !source.chapters.length) {
    return [{ id: `${cleanId || "ml"}-ch-0`, chapterNum: 0, label: "Unit 0 · Before You Begin" }];
  }
  return source.chapters
    .filter((ch) => Boolean(ch && ch.id))
    .map((ch) => ({
      id: ch.id,
      chapterNum: ch.chapterNum,
      label: ch.chapterNum === 0 ? `Unit 0 · ${ch.title}` : `Ch. ${ch.chapterNum} · ${ch.title}`,
    }));
}

export function buildSparringContextText(params: {
  conceptTitle: string;
  explanation: string;
  persona: FeynmanPersona | undefined;
  audit: FeynmanAuditPayload | undefined;
}): string {
  const personaLabel = params.persona?.label || "Curious 12-Year-Old";
  const personaVoice =
    params.persona?.voice ||
    "Warm, direct, allergic to undefined buzzwords—wants everyday mental pictures.";
  const personaTagline =
    params.persona?.tagline ||
    "Asks 'wait, why?' whenever jargon or hand-waving hides the real mechanism";

  const lines: string[] = [
    `ACTIVE LISTENER PERSONA: ${personaLabel}`,
    `Persona Voice & Focus: ${personaVoice} (${personaTagline})`,
    "STRICT RULE: Stay 100% in character as this listener persona. Give ZERO grades, ZERO letter scores, and ZERO numeric scores or percentages. Ask ONE sharp, curious question or challenge at a time grounded directly in the learner's wording below.",
    `Concept Being Taught: ${params.conceptTitle.trim() || "Plain-language concept explanation"}`,
  ];

  const draft = params.explanation.trim();
  if (draft) {
    lines.push(`Learner's Current Draft:\n"""\n${draft.slice(0, 1400)}\n"""`);
  } else {
    lines.push("Learner has not written a draft yet—invite a 3-sentence plain-words opening in this persona's voice.");
  }

  const hw = params.audit?.hand_waving || [];
  if (hw.length > 0) {
    lines.push("Hand-Waving & Jargon Spots Triggered:");
    hw.slice(0, 4).forEach((item, idx) => {
      lines.push(`${idx + 1}. "${item.phrase}" — ${item.issue} (Probe: ${item.probe})`);
    });
  }

  const assumptions = params.audit?.hidden_assumptions || [];
  if (assumptions.length > 0) {
    lines.push("Hidden Assumptions Spotted:");
    assumptions.slice(0, 3).forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item}`);
    });
  }

  if (params.audit?.next_challenge) {
    lines.push(`Next Clarity Micro-Goal: ${params.audit.next_challenge}`);
  }

  return lines.join("\n\n");
}

export function buildSparringStarters(params: {
  conceptTitle: string;
  persona: FeynmanPersona | undefined;
  audit: FeynmanAuditPayload | undefined;
}): SparringStarterChip[] {
  const personaLabel = params.persona?.label || "Curious 12-Year-Old";
  const concept = params.conceptTitle.trim() || "this concept";
  const chips: SparringStarterChip[] = [];

  (params.audit?.hand_waving || []).slice(0, 2).forEach((hw, idx) => {
    const shortPhrase = hw.phrase.length > 28 ? `${hw.phrase.slice(0, 26)}...` : hw.phrase;
    chips.push({
      id: `hw-${idx}`,
      kind: "hand_wave",
      label: `Press "${shortPhrase}"`,
      prompt: `Stay in character as a ${personaLabel} and press me on why I wrote "${hw.phrase}" when explaining ${concept}. Make me unpack the hidden step without jargon.`,
    });
  });

  (params.audit?.hidden_assumptions || []).slice(0, 2).forEach((ha, idx) => {
    const shortHa = ha.length > 34 ? `${ha.slice(0, 32)}...` : ha;
    chips.push({
      id: `ha-${idx}`,
      kind: "assumption",
      label: `Test assumption: ${shortHa}`,
      prompt: `As a ${personaLabel}, challenge this hidden assumption in my explanation of ${concept}: "${ha}". Ask me one concrete counterfactual question.`,
    });
  });

  (params.audit?.follow_up_questions || []).slice(0, 2).forEach((q, idx) => {
    const cleanQ = q.replace(/^\[[^\]]+\]\s*/, "").trim();
    const shortQ = cleanQ.length > 36 ? `${cleanQ.slice(0, 34)}...` : cleanQ;
    chips.push({
      id: `fq-${idx}`,
      kind: "followup",
      label: shortQ,
      prompt: `Let's spar in character as a ${personaLabel} on this follow-up about ${concept}: "${cleanQ}". Wait for my reply before revealing the answer.`,
    });
  });

  if (chips.length === 0) {
    chips.push(
      {
        id: "persona-open",
        kind: "persona",
        label: `Open as ${personaLabel}`,
        prompt: `Speak strictly in character as a ${personaLabel} and ask me to explain ${concept} from scratch in 3 plain sentences.`,
      },
      {
        id: "persona-break",
        kind: "persona",
        label: "Find my weakest analogy",
        prompt: `As a ${personaLabel}, test what breaks first in a naive explanation of ${concept} and ask me to defend it without buzzwords.`,
      }
    );
  }

  return chips.slice(0, 6);
}

export function filterFeynmanSessions(
  sessions: FeynmanSession[],
  filters: { query: string; persona: string; status: "all" | "clean" | "needs_tightening" }
): FeynmanSession[] {
  const q = filters.query.trim().toLowerCase();
  const personaFilter = filters.persona.trim();

  return sessions.filter((s) => {
    if (personaFilter && personaFilter !== "all" && s.audience_persona !== personaFilter) {
      return false;
    }
    const hwCount = s.audit?.hand_waving?.length || 0;
    if (filters.status === "clean" && hwCount > 0) {
      return false;
    }
    if (filters.status === "needs_tightening" && hwCount === 0) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      s.concept_title,
      s.user_explanation,
      s.source_factory_id,
      s.audit?.clarity_summary || "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getPassDeltaSummary(session: FeynmanSession): PassDeltaSummary {
  const history = Array.isArray(session.history) ? session.history : [];
  const latestFlags = session.audit?.hand_waving?.length ?? 0;
  const passCount = Math.max(session.revision_count || 1, history.length || 1);

  let firstFlags: number | null = null;
  if (history.length > 0) {
    // History is newest-first in service.py (insert at 0); guard both orders via revision number
    const oldest = [...history].sort((a, b) => a.revision - b.revision)[0];
    if (typeof oldest?.hand_waving_count === "number") {
      firstFlags = oldest.hand_waving_count;
    }
  }

  const improved = firstFlags !== null && passCount > 1 && latestFlags < firstFlags;
  return {
    passCount,
    firstFlags,
    latestFlags,
    improved,
    isClean: latestFlags === 0,
  };
}

export function getPromptDomains(prompts: FeynmanConceptPrompt[]): string[] {
  const domains: string[] = [];
  for (const p of prompts) {
    if (p.domain && !domains.includes(p.domain)) {
      domains.push(p.domain);
    }
  }
  return ["All", ...domains];
}

export function filterConceptPrompts(
  prompts: FeynmanConceptPrompt[],
  domain: string
): FeynmanConceptPrompt[] {
  if (!domain || domain === "All") return prompts;
  return prompts.filter((p) => p.domain === domain);
}
