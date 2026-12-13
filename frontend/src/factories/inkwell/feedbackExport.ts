import type { InkwellSubmission } from "../../core/types";

function escapeHtml(raw: string): string {
  return (raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function csvCell(val: unknown): string {
  const s = String(val ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * Formats student-facing feedback for Canvas SpeedGrader / Google Classroom copy-paste.
 * Intentionally excludes internal teacher-only fields (AI Usage Odds & teacher_notes).
 */
export function formatStudentFeedbackText(sub: InkwellSubmission): string {
  const pts =
    sub.scoring_mode === "points" && sub.max_points > 0
      ? `${sub.earned_points}/${sub.max_points} pts (${sub.overall_score.toFixed(1)}%, ${sub.letter_grade})`
      : `${sub.overall_score.toFixed(1)}% (${sub.letter_grade})`;

  const lines: string[] = [];
  lines.push(`${sub.title || "Essay Feedback"}${sub.student_name ? ` — ${sub.student_name}` : ""}`);
  if (sub.assignment_name) lines.push(`Assignment: ${sub.assignment_name}`);
  lines.push(`Rubric: ${sub.rubric_name} • Score: ${pts}`);
  lines.push("");

  if (sub.summary) {
    lines.push("Summary:");
    lines.push(sub.summary.trim());
    lines.push("");
  }

  if (sub.criteria_scores?.length) {
    lines.push("Rubric Breakdown:");
    for (const c of sub.criteria_scores) {
      const level = c.level_label ? ` [${c.level_label}]` : "";
      lines.push(`• ${c.name}: ${c.score}/${c.max_points}${level}${c.feedback ? ` — ${c.feedback}` : ""}`);
    }
    lines.push("");
  }

  if (sub.strengths?.length) {
    lines.push("What Worked Well:");
    for (const s of sub.strengths) lines.push(`+ ${s}`);
    lines.push("");
  }

  if (sub.improvements?.length) {
    lines.push("Next Revision Moves:");
    for (const imp of sub.improvements) lines.push(`→ ${imp}`);
    lines.push("");
  }

  if (sub.line_edits?.length) {
    lines.push("Line Edits:");
    for (const le of sub.line_edits) {
      lines.push(`• "${le.original}" → "${le.suggestion}" (${le.reason})`);
    }
    lines.push("");
  }

  if (sub.sample_rewrite) {
    lines.push("Sample Revision Model:");
    lines.push(sub.sample_rewrite.trim());
  }

  return lines.join("\n").trim();
}

/**
 * Opens a clean print window containing one page per student submission.
 * Excludes internal-only AI Usage Odds & teacher notes.
 */
export function openPrintableStudentReports(subs: InkwellSubmission[], heading = "Inkwell Student Feedback") {
  if (!subs.length) return;
  const win = window.open("", "_blank", "width=900,height=720");
  if (!win) return;

  const cards = subs
    .map((sub, idx) => {
      const pts =
        sub.scoring_mode === "points" && sub.max_points > 0
          ? `${sub.earned_points}/${sub.max_points} pts (${sub.overall_score.toFixed(1)}% · ${sub.letter_grade})`
          : `${sub.overall_score.toFixed(1)}% · ${sub.letter_grade}`;

      const criteriaHtml = (sub.criteria_scores || [])
        .map(
          (c) => `
          <tr>
            <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;">${escapeHtml(c.name)}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;white-space:nowrap;">${c.score} / ${c.max_points}${c.level_label ? ` <span style="color:#64748b;font-size:11px;">(${escapeHtml(c.level_label)})</span>` : ""}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;">${escapeHtml(c.feedback)}</td>
          </tr>`
        )
        .join("");

      const strengthsHtml = (sub.strengths || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("");
      const impHtml = (sub.improvements || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("");
      const editsHtml = (sub.line_edits || [])
        .map(
          (e) => `
          <div style="margin-bottom:6px;padding:6px 8px;background:#f8fafc;border-left:3px solid #6366f1;">
            <div style="font-size:12px;color:#b91c1c;text-decoration:line-through;">${escapeHtml(e.original)}</div>
            <div style="font-size:12px;color:#047857;font-weight:600;">→ ${escapeHtml(e.suggestion)}</div>
            <div style="font-size:11px;color:#475569;">${escapeHtml(e.reason)}</div>
          </div>`
        )
        .join("");

      return `
        <section style="${idx > 0 ? "page-break-before:always;" : ""}padding:24px;max-width:780px;margin:0 auto 24px auto;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:14px;">
            <div>
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#64748b;">${escapeHtml(heading)}</div>
              <h1 style="margin:2px 0;font-size:20px;">${escapeHtml(sub.title || "Untitled Essay")}</h1>
              <div style="font-size:13px;color:#475569;">
                ${sub.student_name ? `<strong>${escapeHtml(sub.student_name)}</strong>` : "Student"}
                ${sub.class_period ? ` · ${escapeHtml(sub.class_period)}` : ""}
                ${sub.assignment_name ? ` · ${escapeHtml(sub.assignment_name)}` : ""}
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:22px;font-weight:700;color:#4338ca;">${escapeHtml(pts)}</div>
              <div style="font-size:11px;color:#64748b;">${escapeHtml(sub.rubric_name)} · ${sub.word_count} words</div>
            </div>
          </div>
          ${sub.summary ? `<p style="font-size:13.5px;line-height:1.5;background:#f1f5f9;padding:10px 12px;border-radius:6px;">${escapeHtml(sub.summary)}</p>` : ""}
          ${
            criteriaHtml
              ? `<h2 style="font-size:13px;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-top:16px;">Rubric Evaluation</h2>
                 <table style="width:100%;border-collapse:collapse;font-size:12.5px;">${criteriaHtml}</table>`
              : ""
          }
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px;">
            ${strengthsHtml ? `<div><h3 style="font-size:12.5px;color:#047857;margin:0 0 6px 0;">Strengths</h3><ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.45;">${strengthsHtml}</ul></div>` : ""}
            ${impHtml ? `<div><h3 style="font-size:12.5px;color:#b45309;margin:0 0 6px 0;">Next Revision Moves</h3><ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.45;">${impHtml}</ul></div>` : ""}
          </div>
          ${editsHtml ? `<h2 style="font-size:13px;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-top:16px;">Line Edits</h2>${editsHtml}` : ""}
          ${sub.sample_rewrite ? `<h2 style="font-size:13px;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-top:16px;">Sample Revision Model</h2><p style="font-size:12.5px;line-height:1.5;background:#eef2ff;padding:10px 12px;border-radius:6px;">${escapeHtml(sub.sample_rewrite)}</p>` : ""}
        </section>`;
    })
    .join("");

  win.document.write(`<!doctype html><html><head><title>${escapeHtml(heading)}</title></head><body style="margin:0;background:#fff;">${cards}<script>window.onload=function(){window.print();}</script></body></html>`);
  win.document.close();
}

/**
 * Exports a Canvas-compatible gradebook CSV with optional Points Possible row.
 */
export function downloadCanvasGradebookCsv(subs: InkwellSubmission[], assignmentColumnLabel?: string) {
  if (!subs.length) return;
  const colName = assignmentColumnLabel || subs[0]?.assignment_name || subs[0]?.rubric_name || "Essay Assignment";
  const maxPts = Math.max(...subs.map((s) => Number(s.max_points || 100)), 100);
  const rows: string[] = [
    ["Student", "ID", "SIS User ID", "Section", colName, "Grade (%)", "Letter", "Feedback Summary"].map(csvCell).join(","),
    ["Points Possible", "", "", "", maxPts, 100, "", ""].map(csvCell).join(","),
  ];

  for (const s of subs) {
    const earned = s.scoring_mode === "points" && s.max_points > 0 ? s.earned_points : s.overall_score;
    rows.push(
      [
        s.student_name || "Unnamed Student",
        s.canvas_student_id || "",
        s.canvas_student_id || "",
        s.class_period || "",
        earned,
        s.overall_score.toFixed(1),
        s.letter_grade,
        s.summary || "",
      ]
        .map(csvCell)
        .join(",")
    );
  }

  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inkwell-gradebook-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
