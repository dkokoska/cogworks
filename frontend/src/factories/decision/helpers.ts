import type { DecisionCase } from "../../core/types";

export interface DecisionStarterTemplate {
  id: string;
  label: string;
  title: string;
  case_type: "decision" | "argument" | "article";
  proposed_action: string;
  context_text: string;
}

export const DECISION_TEMPLATES: DecisionStarterTemplate[] = [
  {
    id: "career",
    label: "Career Move",
    title: "Leave Stable Staff Role for Seed-Stage Founding Engineer Offer?",
    case_type: "decision",
    proposed_action: "Negotiate a 6-month advisory bridge before full commitment or take the leap with 12 months runway",
    context_text:
      "I have a strong equity offer at a 6-person startup with 18 months of runway, but it cuts base salary by 30%. " +
      "Staying gives guaranteed income and promotion path, yet the learning velocity may plateau.",
  },
  {
    id: "purchase",
    label: "Major Purchase",
    title: "Buy Solar + Battery Backup Now vs. Wait 3 Years?",
    case_type: "decision",
    proposed_action: "Install solar panels only now and leave battery conduit pre-wired",
    context_text:
      "Grid outages happen 2–3 times a year and utility rates are rising 6% annually. " +
      "Bundling a 13 kWh battery adds $14,000 upfront with an 11-year payback, while battery $/kWh continues falling.",
  },
  {
    id: "architecture",
    label: "Tech Architecture",
    title: "Keep Monolith SQLite vs. Split Into Microservices & Kafka?",
    case_type: "decision",
    proposed_action: "Keep modular monolith and extract only background worker queue",
    context_text:
      "Two engineers maintain the core app at 120 req/sec. Some argue Kafka + 5 services will future-proof scale, " +
      "while others point out distributed transactions and DevOps overhead could cut feature velocity in half.",
  },
  {
    id: "article-audit",
    label: "Article Fact-Check",
    title: "Does Viral Productivity Claim Hold Up Under Base Rates?",
    case_type: "article",
    proposed_action: "Check whether survivorship bias & confounders explain the headline effect",
    context_text:
      "An editorial claims a single morning routine doubles executive output based on interviews with 18 top founders. " +
      "No control group of failed founders or sleep-duration baseline is reported.",
  },
];

export function filterDecisionCases(
  cases: DecisionCase[],
  opts: { query?: string; status?: string }
): DecisionCase[] {
  const q = (opts.query || "").trim().toLowerCase();
  const st = (opts.status || "").trim().toLowerCase();

  return cases.filter((c) => {
    const status = (c.decision_status || "open").toLowerCase();
    if (st && st !== "all" && status !== st) return false;
    if (q) {
      const hay = `${c.title} ${c.case_type} ${c.context_text} ${c.verdict} ${c.proposed_action}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function buildDecisionMemoMarkdown(c: DecisionCase): string {
  const statusLabel = (c.decision_status || "open").toUpperCase();
  const lines: string[] = [
    `# ${c.title}`,
    `_${c.case_type} · Status: ${statusLabel} · Confidence: ${c.confidence_pct}% · ${c.model_used}_`,
    "",
    "## Scenario & Proposed Action",
    c.context_text,
    c.proposed_action ? `\n**Proposed Action:** ${c.proposed_action}` : "",
    "",
    "## Synthesized Verdict",
    c.verdict || "—",
    "",
    "## Steelman & Decisive Crux",
    `- **Best Case For:** ${c.steelman?.for_case || "—"}`,
    `- **Best Case Against:** ${c.steelman?.against_case || "—"}`,
    `- **The Decisive Crux:** ${c.steelman?.crux || "—"}`,
    "",
  ];

  if (c.biases?.length) {
    lines.push("## Bias & Fallacy Radar");
    c.biases.forEach((b) => lines.push(`- **${b.name} (${b.severity}):** ${b.evidence}`));
    lines.push("");
  }

  if (c.premortem?.length) {
    lines.push("## Pre-Mortem Failure Matrix");
    c.premortem.forEach((p) =>
      lines.push(`- **${p.failure_mode} (${p.probability_pct}% · ${p.impact}):** Mitigation — ${p.mitigation}`)
    );
    lines.push("");
  }

  if (c.journal && (c.journal.chosen_action || c.journal.reversal_trigger || c.journal.outcome_notes)) {
    lines.push("## Decision Journal");
    if (c.journal.chosen_action) lines.push(`- **Chosen Action:** ${c.journal.chosen_action}`);
    if (c.journal.reversal_trigger) lines.push(`- **Reversal Trigger:** ${c.journal.reversal_trigger}`);
    if (c.journal.review_date) lines.push(`- **Review Date:** ${c.journal.review_date}`);
    if (c.journal.outcome_notes) lines.push(`- **Outcome Retrospective:** ${c.journal.outcome_notes}`);
    lines.push("");
  }

  return lines.filter((ln) => ln !== undefined).join("\n").trim() + "\n";
}

function escapeHtml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildPrintableDecisionMemoHtml(c: DecisionCase): string {
  const safeTitle = escapeHtml(c.title);
  const statusLabel = escapeHtml((c.decision_status || "open").toUpperCase());

  const biasHtml = c.biases?.length
    ? `<h2>Bias &amp; Fallacy Radar</h2><ul>${c.biases
        .map(
          (b) =>
            `<li><strong>${escapeHtml(b.name)} (${escapeHtml(b.severity)}):</strong> ${escapeHtml(b.evidence)}</li>`
        )
        .join("")}</ul>`
    : "";

  const premortemHtml = c.premortem?.length
    ? `<h2>Pre-Mortem Failure Matrix</h2><ul>${c.premortem
        .map(
          (p) =>
            `<li><strong>${escapeHtml(p.failure_mode)} (${p.probability_pct}% · ${escapeHtml(
              p.impact
            )}):</strong> Mitigation: ${escapeHtml(p.mitigation)}</li>`
        )
        .join("")}</ul>`
    : "";

  const j = c.journal || {};
  const hasJournal = Boolean(j.chosen_action || j.reversal_trigger || j.review_date || j.outcome_notes);
  const journalHtml = hasJournal
    ? `<h2>Decision Journal</h2><div class="box">
        <p><strong>Chosen Action:</strong> ${escapeHtml(j.chosen_action || "—")}</p>
        <p><strong>Reversal Trigger:</strong> ${escapeHtml(j.reversal_trigger || "—")}</p>
        <p><strong>Review Date:</strong> ${escapeHtml(j.review_date || "—")}</p>
        <p><strong>Outcome Notes:</strong> ${escapeHtml(j.outcome_notes || "Pending check-in")}</p>
      </div>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeTitle} — Decision Memo</title>
<style>
  body { font-family: Georgia, "Times New Roman", serif; color: #111827; max-width: 780px; margin: 32px auto; padding: 0 24px; line-height: 1.55; }
  h1 { font-size: 24px; margin: 0 0 6px; }
  .meta { font-family: system-ui, sans-serif; font-size: 12px; color: #4b5563; border-bottom: 2px solid #be123c; padding-bottom: 10px; margin-bottom: 18px; }
  h2 { font-family: system-ui, sans-serif; font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: #be123c; margin: 20px 0 8px; }
  p, li { font-size: 14px; }
  .box { border: 1px solid #d1d5db; border-radius: 8px; padding: 12px 14px; background: #f9fafb; break-inside: avoid; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 8px; }
  @media print { body { margin: 12px; } }
</style>
</head>
<body>
  <h1>${safeTitle}</h1>
  <div class="meta">${escapeHtml(c.case_type)} · Status: ${statusLabel} · Confidence: ${c.confidence_pct}% · ${escapeHtml(c.model_used)}</div>
  <h2>Context &amp; Proposed Action</h2>
  <p>${escapeHtml(c.context_text)}</p>
  ${c.proposed_action ? `<p><strong>Proposed Action:</strong> ${escapeHtml(c.proposed_action)}</p>` : ""}
  <h2>Verdict</h2>
  <div class="box">${escapeHtml(c.verdict)}</div>
  <h2>Steelman &amp; Decisive Crux</h2>
  <div class="grid">
    <div class="box"><strong>Best Case For:</strong><p>${escapeHtml(c.steelman?.for_case || "—")}</p></div>
    <div class="box"><strong>Best Case Against:</strong><p>${escapeHtml(c.steelman?.against_case || "—")}</p></div>
  </div>
  <div class="box" style="margin-top:10px"><strong>Decisive Crux:</strong> ${escapeHtml(c.steelman?.crux || "—")}</div>
  ${biasHtml}
  ${premortemHtml}
  ${journalHtml}
</body>
</html>`;
}
