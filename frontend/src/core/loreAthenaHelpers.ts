import type { AthenaDrawerRequest } from "./athenaDrawer";

/**
 * Build an Athena drawer request for a Play Lab Discovery Challenge (Hint before unlock, Why? after).
 */
export function buildPlayChallengeAthenaRequest(params: {
  factoryId: string;
  factoryName: string;
  title: string;
  hint: string;
  achieved: boolean;
}): AthenaDrawerRequest {
  const { factoryId, factoryName, title, hint, achieved } = params;
  if (!achieved) {
    return {
      factoryId,
      topic: title,
      prompt: `Give me a quick Socratic nudge for this Play Lab challenge without spoiling the exact setting: "${title}".`,
      contextText: [
        `Play Lab Discovery Challenge (${factoryName})`,
        `Challenge: ${title}`,
        `Hint: ${hint}`,
        "Status: In progress — give one sharp intuition clue.",
      ].join("\n"),
      revealAnswer: false,
    };
  }
  return {
    factoryId,
    topic: title,
    prompt: `I just unlocked "${title}" in ${factoryName} — explain intuitively why that happened and what mechanism is behind it.`,
    contextText: [
      `Play Lab Discovery Challenge (${factoryName})`,
      `Challenge: ${title}`,
      `Hint: ${hint}`,
      "Status: Discovered — explain the underlying mechanism clearly.",
    ].join("\n"),
    revealAnswer: true,
  };
}

/**
 * Build an Athena drawer request anchored to an animated Show Me beat.
 */
export function buildShowMeBeatAthenaRequest(params: {
  factoryId: string;
  demoTitle: string;
  beatBadge: string;
  beatHeadline: string;
  beatBubble: string;
  beatTakeaway: string;
}): AthenaDrawerRequest {
  const { factoryId, demoTitle, beatBadge, beatHeadline, beatBubble, beatTakeaway } = params;
  return {
    factoryId,
    topic: beatHeadline,
    prompt: `Explain this Show Me walkthrough step clearly and visually: "${beatHeadline}".`,
    contextText: [
      `Demo: ${demoTitle}`,
      `Step: ${beatBadge}`,
      `Headline: ${beatHeadline}`,
      `Narration: ${beatBubble}`,
      `Why It Matters: ${beatTakeaway}`,
    ].join("\n"),
    revealAnswer: true,
  };
}

/**
 * Build an Athena drawer request anchored to the active Play Lab brief.
 */
export function buildPlayLabBriefAthenaRequest(params: {
  factoryId: string;
  title: string;
  whatItModels: string;
  tryFirst: string;
  pairedUnitTitle?: string;
}): AthenaDrawerRequest {
  const { factoryId, title, whatItModels, tryFirst, pairedUnitTitle } = params;
  const contextLines = [
    `Play Lab: ${title}`,
    `What It Models: ${whatItModels}`,
    `Try First: ${tryFirst}`,
  ];
  if (pairedUnitTitle?.trim()) {
    contextLines.push(`Paired Codex Unit: ${pairedUnitTitle.trim()}`);
  }
  return {
    factoryId,
    topic: title,
    prompt: `Walk me through what I'm looking at in "${title}" and what to notice first when I start moving controls.`,
    contextText: contextLines.join("\n"),
    revealAnswer: true,
  };
}

/**
 * Build domain-generic Codex unit remix prompts suitable for any studio.
 */
export function buildCodexRemixPrompts(params: {
  factoryName: string;
  chapterTitle: string;
  keyTakeaway: string;
}): {
  id: "simple" | "analogy" | "deeper";
  label: string;
  prompt: string;
  contextText: string;
}[] {
  const { factoryName, chapterTitle, keyTakeaway } = params;
  const contextText = `Codex Unit (${factoryName}): ${chapterTitle}\nCore Takeaway: ${keyTakeaway}`;
  return [
    {
      id: "simple",
      label: "Explain Simply (Dinner Table)",
      prompt: `Explain "${chapterTitle}" (${factoryName}) simply as if chatting around the dinner table—keep jargon minimal and lead with intuition.`,
      contextText,
    },
    {
      id: "analogy",
      label: "Give a Real-World Analogy",
      prompt: `Give me a vivid everyday-life analogy for "${chapterTitle}" in ${factoryName} and show how each part of the analogy maps onto the real concept.`,
      contextText,
    },
    {
      id: "deeper",
      label: "Go Deeper (Rigorous Breakdown)",
      prompt: `Go deeper on "${chapterTitle}" in ${factoryName}: walk me through the formal structure, key edge cases, and underlying mechanics rigorously.`,
      contextText,
    },
  ];
}

/**
 * Build an Athena drawer request for a specific Codex chapter section.
 */
export function buildCodexSectionAthenaRequest(params: {
  factoryId: string;
  factoryName: string;
  chapterTitle: string;
  sectionHeading: string;
  sectionBody: string;
  keyTakeaway?: string;
}): AthenaDrawerRequest {
  const { factoryId, factoryName, chapterTitle, sectionHeading, sectionBody, keyTakeaway } = params;
  const cleanHeading = sectionHeading.replace(/^\d+\.\s+/, "").trim() || chapterTitle;
  const snippet = (sectionBody || "").trim().slice(0, 600);
  const contextLines = [
    `Codex Unit (${factoryName}): ${chapterTitle}`,
    `Section: ${cleanHeading}`,
  ];
  if (snippet) {
    contextLines.push(`Section Excerpt: ${snippet}`);
  }
  if (keyTakeaway?.trim()) {
    contextLines.push(`Core Takeaway: ${keyTakeaway.trim()}`);
  }
  return {
    factoryId,
    topic: cleanHeading,
    prompt: `Walk me through the section "${cleanHeading}" in plain English with a concrete example.`,
    contextText: contextLines.join("\n"),
    revealAnswer: true,
  };
}
