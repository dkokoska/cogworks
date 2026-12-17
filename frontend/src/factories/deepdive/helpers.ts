import type { DeepDiveDossier } from "../../core/types";

export type DepthTierKey = "intuition" | "college" | "frontier";

export interface FrontierCoachStarter {
  id: string;
  label: string;
  prompt: string;
}

const TIER_NAMES: Record<DepthTierKey, string> = {
  intuition: "Tier 1 · Intuition",
  college: "Tier 2 · College Math",
  frontier: "Tier 3 · Research Frontier",
};

export function buildFrontierCoachContextText(
  dossier: DeepDiveDossier | null,
  activeTier: DepthTierKey
): string {
  if (!dossier) return "Deep Dive Frontier exploration.";

  const lines: string[] = [
    `Active Frontier Dossier: ${dossier.title}`,
    `Subtitle: ${dossier.subtitle}`,
    `Core Tagline: ${dossier.tagline}`,
  ];

  const tierObj = dossier.depth_ladder?.[activeTier];
  if (tierObj) {
    lines.push(
      `Active Depth Ladder Layer: ${TIER_NAMES[activeTier]} — ${tierObj.heading}`,
      `Layer Summary: ${tierObj.summary}`,
      `Layer Exposition Excerpt:\n${tierObj.body.slice(0, 1100)}`
    );
  }

  if (dossier.why_now?.length) {
    lines.push(
      "Why It Matters Now:\n" +
        dossier.why_now
          .slice(0, 3)
          .map((w) => `- [${w.badge}] ${w.title}: ${w.detail}`)
          .join("\n")
    );
  }

  if (dossier.key_formulas?.length) {
    lines.push(
      "Key Equations:\n" +
        dossier.key_formulas
          .slice(0, 4)
          .map((kf) => `- ${kf.label} ($${kf.latex}$): ${kf.note}`)
          .join("\n")
    );
  }

  if (dossier.notes?.length) {
    lines.push(
      "Latest Distilled Drops:\n" +
        dossier.notes
          .slice(0, 2)
          .map((n) => `- ${n.heading}: ${n.takeaway || n.body.slice(0, 180)}`)
          .join("\n")
    );
  }

  return lines.join("\n\n");
}

export function buildFrontierCoachStarters(
  dossier: DeepDiveDossier | null,
  activeTier: DepthTierKey
): FrontierCoachStarter[] {
  if (!dossier) return [];
  const tierLabel = TIER_NAMES[activeTier];
  const starters: FrontierCoachStarter[] = [
    {
      id: "tier-intuition",
      label: `Unpack ${tierLabel} in plain words`,
      prompt: `Translate the key insight from ${tierLabel} of "${dossier.title}" into an intuitive mental model without hiding behind notation.`,
    },
  ];

  if (dossier.key_formulas?.[0]) {
    starters.push({
      id: "key-formula",
      label: `Explain "${dossier.key_formulas[0].label}"`,
      prompt: `Walk me step-by-step through each term in "${dossier.key_formulas[0].label}" (${dossier.key_formulas[0].latex}) for ${dossier.title}.`,
    });
  }

  starters.push(
    {
      id: "bottleneck",
      label: "What is the hardest open bottleneck?",
      prompt: `What specific obstacle stops researchers from closing the frontier gap in ${dossier.title} right now?`,
    },
    {
      id: "quiz-me",
      label: "Quiz me on a common misconception",
      prompt: `Give me one tricky conceptual question about ${dossier.title} that catches common misconceptions, and wait for my answer before explaining.`,
    }
  );

  return starters.slice(0, 4);
}
