import React from "react";

export type RichFormatKind = "bold" | "italic" | "heading" | "bullets" | "quote" | "rule";

export function applyMarkdownFormat(
  textarea: HTMLTextAreaElement | null,
  value: string,
  kind: RichFormatKind
): { nextValue: string; selStart: number; selEnd: number } {
  const start = textarea ? textarea.selectionStart : value.length;
  const end = textarea ? textarea.selectionEnd : value.length;
  const before = value.slice(0, start);
  const selected = value.slice(start, end);
  const after = value.slice(end);

  if (kind === "bold" || kind === "italic") {
    const marker = kind === "bold" ? "**" : "*";
    const inner = selected || (kind === "bold" ? "bold text" : "italic text");
    const nextValue = `${before}${marker}${inner}${marker}${after}`;
    const s = start + marker.length;
    return { nextValue, selStart: s, selEnd: s + inner.length };
  }

  const leadingBreak = before && !before.endsWith("\n") ? "\n\n" : before && !before.endsWith("\n\n") ? "\n" : "";
  const trailingBreak = after && !after.startsWith("\n") ? "\n\n" : "";

  if (kind === "rule") {
    const snippet = `${leadingBreak}---${trailingBreak || "\n\n"}`;
    const nextValue = `${before}${snippet}${after}`;
    const pos = before.length + snippet.length;
    return { nextValue, selStart: pos, selEnd: pos };
  }

  if (kind === "heading") {
    const inner = selected.trim() || "Section Subheading";
    const snippet = `${leadingBreak}## ${inner}${trailingBreak}`;
    const nextValue = `${before}${snippet}${after}`;
    const s = before.length + leadingBreak.length + 3;
    return { nextValue, selStart: s, selEnd: s + inner.length };
  }

  if (kind === "bullets") {
    const lines = (selected || "First key point\nSecond key point")
      .split(/\r?\n/)
      .map((ln) => ln.trim())
      .filter(Boolean)
      .map((ln) => (ln.startsWith("- ") || ln.startsWith("* ") ? ln : `- ${ln}`));
    const body = lines.join("\n");
    const snippet = `${leadingBreak}${body}${trailingBreak}`;
    const nextValue = `${before}${snippet}${after}`;
    const s = before.length + leadingBreak.length;
    return { nextValue, selStart: s, selEnd: s + body.length };
  }

  // quote
  const qLines = (selected || "Notable quote or callout line")
    .split(/\r?\n/)
    .map((ln) => ln.trim())
    .filter(Boolean)
    .map((ln) => (ln.startsWith(">") ? ln : `> ${ln}`));
  const qBody = qLines.join("\n");
  const snippet = `${leadingBreak}${qBody}${trailingBreak}`;
  const nextValue = `${before}${snippet}${after}`;
  const s = before.length + leadingBreak.length;
  return { nextValue, selStart: s, selEnd: s + qBody.length };
}

function renderInlineNodes(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /\*\*(.+?)\*\*|(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    if (match[1] !== undefined) {
      nodes.push(<strong key={`${keyPrefix}-b-${idx++}`}>{match[1]}</strong>);
    } else if (match[2] !== undefined) {
      nodes.push(<em key={`${keyPrefix}-i-${idx++}`}>{match[2]}</em>);
    }
    lastIdx = tokenRe.lastIndex;
  }
  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

function renderTextWithBreaks(text: string, keyPrefix: string): React.ReactNode[] {
  const lines = text.split(/\r?\n/);
  const out: React.ReactNode[] = [];
  lines.forEach((ln, i) => {
    if (i > 0) out.push(<br key={`${keyPrefix}-br-${i}`} />);
    out.push(...renderInlineNodes(ln, `${keyPrefix}-l-${i}`));
  });
  return out;
}

export function RichArticleBody({
  body,
  dateline,
  accent,
  palette,
  dropCap = false,
}: {
  body: string;
  dateline?: string;
  accent: string;
  palette: { bg: string; card: string; ink: string; muted: string; border: string };
  dropCap?: boolean;
}) {
  const blocks = (body || "")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  let firstParaRendered = false;

  return (
    <>
      {blocks.map((blk, idx) => {
        const lines = blk
          .split(/\r?\n/)
          .map((l) => l.trimEnd())
          .filter((l) => l.trim().length > 0);
        if (lines.length === 0) return null;

        if (lines.length === 1 && /^(---|\*\*\*|___)$/.test(lines[0].trim())) {
          return (
            <hr
              key={idx}
              className="my-3 border-0 border-t"
              style={{ borderColor: palette.border }}
            />
          );
        }

        if (lines.length === 1 && /^#{2,3}\s+/.test(lines[0].trim())) {
          const txt = lines[0].trim().replace(/^#{2,3}\s+/, "");
          return (
            <h3
              key={idx}
              className="pt-2 font-sans text-[13px] font-extrabold tracking-tight"
              style={{ color: palette.ink }}
            >
              {renderInlineNodes(txt, `h-${idx}`)}
            </h3>
          );
        }

        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={idx} className="list-disc space-y-1 pl-5">
              {lines.map((l, li) => (
                <li key={li}>{renderInlineNodes(l.trim().replace(/^[-*]\s+/, ""), `ul-${idx}-${li}`)}</li>
              ))}
            </ul>
          );
        }

        if (lines.every((l) => l.trim().startsWith(">"))) {
          const qt = lines.map((l) => l.trim().replace(/^>\s?/, "")).join("\n");
          return (
            <blockquote
              key={idx}
              className="my-2.5 rounded-r px-3 py-2 text-[13px] italic"
              style={{
                backgroundColor: palette.card,
                borderLeft: `3px solid ${accent}`,
                color: palette.ink,
              }}
            >
              {renderTextWithBreaks(qt, `q-${idx}`)}
            </blockquote>
          );
        }

        const isFirstPara = !firstParaRendered;
        firstParaRendered = true;

        return (
          <React.Fragment key={idx}>
            {isFirstPara && dateline && dropCap ? (
              <div
                data-scoop-lead-dateline="true"
                className="mb-1 font-sans text-[11px] font-bold uppercase tracking-wider"
                style={{ color: palette.muted }}
              >
                {dateline}
              </div>
            ) : null}
            <p
              className={
                dropCap && isFirstPara
                  ? "first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.85]"
                  : undefined
              }
            >
              {isFirstPara && dateline && !dropCap ? (
                <span className="font-sans text-[11px] font-bold uppercase tracking-wider">
                  {dateline} —{" "}
                </span>
              ) : null}
              {renderTextWithBreaks(blk, `p-${idx}`)}
            </p>
          </React.Fragment>
        );
      })}
    </>
  );
}
