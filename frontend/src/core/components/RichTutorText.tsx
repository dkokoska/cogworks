import type { ReactNode } from "react";
import { isLikelyMathFormula } from "../formulaUtils";
import { useNavigation } from "../navigation";
import { parseWikiLinks, resolveWikiTargetFactoryId } from "../wave3Helpers";
import { ConceptText } from "./ConceptPopover";
import { FormulaSpan } from "./FormulaPopover";

const LATEX_SYMBOLS: Record<string, string> = {
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  Delta: "Δ",
  epsilon: "ε",
  varepsilon: "ε",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  Theta: "Θ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  Lambda: "Λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  pi: "π",
  Pi: "Π",
  rho: "ρ",
  sigma: "σ",
  Sigma: "Σ",
  tau: "τ",
  phi: "φ",
  varphi: "φ",
  Phi: "Φ",
  chi: "χ",
  psi: "ψ",
  Psi: "Ψ",
  omega: "ω",
  Omega: "Ω",
  hbar: "ℏ",
  nabla: "∇",
  partial: "∂",
  infty: "∞",
  rightarrow: "→",
  to: "→",
  leftarrow: "←",
  leftrightarrow: "↔",
  rightleftharpoons: "⇌",
  Rightarrow: "⇒",
  implies: "⇒",
  Leftarrow: "⇐",
  Leftrightarrow: "⇔",
  times: "×",
  cdot: "·",
  pm: "±",
  mp: "∓",
  approx: "≈",
  neq: "≠",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  equiv: "≡",
  propto: "∝",
  sum: "∑",
  prod: "∏",
  int: "∫",
  in: "∈",
  notin: "∉",
  subset: "⊂",
  subseteq: "⊆",
  cup: "∪",
  cap: "∩",
  langle: "⟨",
  rangle: "⟩",
  dagger: "†",
  circ: "°",
  degree: "°",
  ell: "ℓ",
  forall: "∀",
  exists: "∃",
  ne: "≠",
  Vert: "‖",
  qquad: "  ",
  quad: " ",
  ln: "ln",
  log: "log",
  sin: "sin",
  cos: "cos",
  tan: "tan",
  sec: "sec",
  csc: "csc",
  cot: "cot",
  arcsin: "arcsin",
  arccos: "arccos",
  arctan: "arctan",
  sinh: "sinh",
  cosh: "cosh",
  tanh: "tanh",
  exp: "exp",
  lim: "lim",
  max: "max",
  min: "min",
  sup: "sup",
  inf: "inf",
  det: "det",
  dim: "dim",
  arg: "arg",
  gcd: "gcd",
  mod: "mod",
  Re: "Re",
  Im: "Im",
  sim: "~",
  simeq: "≃",
  cong: "≅",
  perp: "⊥",
  parallel: "∥",
  therefore: "∴",
  because: "∵",
};

function readBracedGroup(src: string, startIdx: number): [string, number] {
  if (src[startIdx] !== "{") return ["", startIdx];
  let depth = 0;
  let i = startIdx;
  while (i < src.length) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") {
      depth--;
      if (depth === 0) {
        return [src.slice(startIdx + 1, i), i + 1];
      }
    }
    i++;
  }
  return [src.slice(startIdx + 1), src.length];
}

function normalizeLatexToText(raw: string): string {
  let s = raw.trim();
  s = s.replace(/\\left\b|\\right\b/g, "");
  s = s.replace(/\\\|/g, "‖");
  s = s.replace(/\\,/g, " ").replace(/\\;/g, " ").replace(/\\:/g, " ").replace(/\\!/g, "");

  // Unwrap \text{...}, \mathrm{...}, \mathbf{...}, \mathcal{...}, \vec{...}, etc.
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit|mathcal|vec|hat|tilde|operatorname|boldsymbol)\s*\{([^{}]*)\}/g, (_m, inner: string) => {
      changed = true;
      return inner;
    });

    // Convert \frac{a}{b} -> a / b (parenthesizing compound parts)
    const fracIdx = s.indexOf("\\frac");
    if (fracIdx >= 0) {
      let cursor = fracIdx + 5;
      while (cursor < s.length && s[cursor] === " ") cursor++;
      if (s[cursor] === "{") {
        const [num, afterNum] = readBracedGroup(s, cursor);
        let c2 = afterNum;
        while (c2 < s.length && s[c2] === " ") c2++;
        if (s[c2] === "{") {
          const [den, afterDen] = readBracedGroup(s, c2);
          const nClean = /^[A-Za-z0-9\\α-ωΑ-Ωℏ]+$/.test(num.trim()) ? num.trim() : `(${num.trim()})`;
          const dClean = /^[A-Za-z0-9\\α-ωΑ-Ωℏ]+$/.test(den.trim()) ? den.trim() : `(${den.trim()})`;
          s = `${s.slice(0, fracIdx)}${nClean} / ${dClean}${s.slice(afterDen)}`;
          changed = true;
        }
      }
    }

    // Convert \sqrt{x} -> √(x)
    const sqrtIdx = s.indexOf("\\sqrt");
    if (sqrtIdx >= 0) {
      let cursor = sqrtIdx + 5;
      while (cursor < s.length && s[cursor] === " ") cursor++;
      if (s[cursor] === "{") {
        const [inner, after] = readBracedGroup(s, cursor);
        s = `${s.slice(0, sqrtIdx)}√(${inner.trim()})${s.slice(after)}`;
        changed = true;
      }
    }

    if (!changed) break;
  }

  s = s.replace(/\^\s*\\circ/g, "°");
  s = s.replace(/\\([A-Za-z]+)/g, (full, cmd: string) => LATEX_SYMBOLS[cmd] ?? full);
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

function renderScriptedMath(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let i = 0;
  let buf = "";

  const flush = () => {
    if (buf) {
      out.push(buf);
      buf = "";
    }
  };

  while (i < text.length) {
    const ch = text[i];
    if ((ch === "^" || ch === "_") && i + 1 < text.length) {
      const next = text[i + 1];
      let content = "";
      let nextIdx = i + 2;
      if (next === "{") {
        const [grp, after] = readBracedGroup(text, i + 1);
        content = grp;
        nextIdx = after;
      } else if (next && /[A-Za-z0-9+\-°*]/.test(next)) {
        content = next;
      } else {
        buf += ch;
        i++;
        continue;
      }

      flush();
      const children = renderScriptedMath(content, `${keyPrefix}-s${i}`);
      if (ch === "^") {
        out.push(
          <sup key={`${keyPrefix}-sup-${i}`} className="text-[0.75em] leading-none">
            {children}
          </sup>
        );
      } else {
        out.push(
          <sub key={`${keyPrefix}-sub-${i}`} className="text-[0.75em] leading-none">
            {children}
          </sub>
        );
      }
      i = nextIdx;
      continue;
    }
    buf += ch;
    i++;
  }

  flush();
  return out;
}

export function renderMathExpression(raw: string, keyPrefix = "math"): ReactNode {
  const normalized = normalizeLatexToText(raw);
  return renderScriptedMath(normalized, keyPrefix);
}

function looksLikeCurrencySpan(inner: string): boolean {
  // Reject currency ranges such as "$10 to $20" or "$50 million"
  return /^\d+(?:[.,]\d+)?(?:\s+[A-Za-z]{2,})/.test(inner.trim());
}

type TextDecorator = (plain: string, keyPrefix: string) => ReactNode;

function renderInline(
  text: string,
  keyPrefix = "in",
  textDecorator?: TextDecorator,
  formulaCtx?: { factoryId?: string; onAskCoach?: (topic: string, prompt: string) => void; disableFormulaPopovers?: boolean }
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let remaining = text;
  let step = 0;

  while (remaining.length > 0) {
    step++;
    const k = `${keyPrefix}-${step}`;

    // Match the earliest inline token cleanly
    const patterns: {
      type: "code" | "latexParen" | "mathDollar" | "link" | "boldItalic" | "bold" | "italic" | "strike";
      regex: RegExp;
    }[] = [
      { type: "code", regex: /`([^`\n]+)`/ },
      { type: "latexParen", regex: /\\\((.+?)\\\)/ },
      { type: "mathDollar", regex: /\$([^\s$][^$\n]*?[^\s$]|\S)\$/ },
      { type: "link", regex: /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/ },
      { type: "boldItalic", regex: /\*\*\*([^*]+?)\*\*\*/ },
      { type: "bold", regex: /\*\*([^*\n]+?)\*\*|__([^_\n]+?)__/ },
      { type: "strike", regex: /~~([^~\n]+?)~~/ },
      { type: "italic", regex: /(^|[^*])\*([^*\n]+?)\*/ },
    ];

    let best: { type: (typeof patterns)[number]["type"]; index: number; match: RegExpExecArray } | null = null;
    for (const p of patterns) {
      const m = p.regex.exec(remaining);
      if (!m) continue;
      if (p.type === "mathDollar" && looksLikeCurrencySpan(m[1] ?? "")) {
        continue;
      }
      const matchIndex = p.type === "italic" ? m.index + (m[1]?.length ?? 0) : m.index;
      if (!best || matchIndex < best.index) {
        best = { type: p.type, index: matchIndex, match: m };
      }
    }

    if (!best) {
      nodes.push(textDecorator ? textDecorator(remaining, `${keyPrefix}-txt`) : remaining);
      break;
    }

    if (best.index > 0) {
      const slice = remaining.slice(0, best.index);
      nodes.push(textDecorator ? textDecorator(slice, `${keyPrefix}-pre`) : slice);
    }

    const m = best.match;
    const rawMatchText = best.type === "italic" ? m[0].slice(m[1]?.length ?? 0) : m[0];
    const consumedEnd = best.index + rawMatchText.length;

    if (best.type === "code") {
      const codeStr = m[1] ?? "";
      if (!formulaCtx?.disableFormulaPopovers && isLikelyMathFormula(codeStr, "code")) {
        nodes.push(
          <FormulaSpan
            key={k}
            raw={codeStr}
            display={codeStr}
            variant="code"
            factoryId={formulaCtx?.factoryId}
            onAskCoach={formulaCtx?.onAskCoach}
          />
        );
      } else {
        nodes.push(
          <code
            key={k}
            className="rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 font-mono text-[11.5px] text-cyan-200"
          >
            {codeStr}
          </code>
        );
      }
    } else if (best.type === "latexParen" || best.type === "mathDollar") {
      const rawMath = m[1] ?? "";
      const renderedMath = renderMathExpression(rawMath, k);
      if (!formulaCtx?.disableFormulaPopovers && isLikelyMathFormula(rawMath, "latex")) {
        nodes.push(
          <FormulaSpan
            key={k}
            raw={rawMath}
            display={renderedMath}
            variant="latex"
            factoryId={formulaCtx?.factoryId}
            onAskCoach={formulaCtx?.onAskCoach}
          />
        );
      } else {
        nodes.push(
          <span
            key={k}
            className="rounded bg-indigo-500/10 px-1 py-0.5 font-mono text-[12px] text-indigo-200"
          >
            {renderedMath}
          </span>
        );
      }
    } else if (best.type === "link") {
      nodes.push(
        <a
          key={k}
          href={m[2] ?? "#"}
          target="_blank"
          rel="noreferrer"
          className="text-cyan-300 underline decoration-cyan-500/50 hover:text-cyan-200"
        >
          {renderInline(m[1] ?? "", `${k}-lnk`, textDecorator, formulaCtx)}
        </a>
      );
    } else if (best.type === "boldItalic") {
      nodes.push(
        <strong key={k} className="font-semibold italic text-white">
          {renderInline(m[1] ?? "", `${k}-bi`, textDecorator, formulaCtx)}
        </strong>
      );
    } else if (best.type === "bold") {
      nodes.push(
        <strong key={k} className="font-semibold text-white">
          {renderInline(m[1] ?? m[2] ?? "", `${k}-b`, textDecorator, formulaCtx)}
        </strong>
      );
    } else if (best.type === "strike") {
      nodes.push(
        <del key={k} className="text-slate-400">
          {renderInline(m[1] ?? "", `${k}-s`, textDecorator, formulaCtx)}
        </del>
      );
    } else if (best.type === "italic") {
      nodes.push(
        <em key={k} className="italic text-slate-100">
          {renderInline(m[2] ?? "", `${k}-i`, textDecorator, formulaCtx)}
        </em>
      );
    }

    remaining = remaining.slice(consumedEnd);
  }

  return nodes;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableDivider(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|") && !trimmed.includes("-")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function isBlockBoundary(line: string): boolean {
  const trimmed = line.trim();
  return (
    trimmed === "" ||
    trimmed.startsWith("```") ||
    trimmed.startsWith("$$") ||
    trimmed.startsWith("\\[") ||
    /^#{1,4}\s+/.test(trimmed) ||
    /^[-*_]{3,}$/.test(trimmed) ||
    trimmed.startsWith(">") ||
    /^[-*•]\s+/.test(trimmed) ||
    /^\d+[.)]\s+/.test(trimmed)
  );
}

export function RichTutorText({
  content,
  conceptFactoryId,
  onAskCoach,
  disableFormulaPopovers = false,
}: {
  content: string;
  conceptFactoryId?: string;
  onAskCoach?: (topic: string, prompt: string) => void;
  disableFormulaPopovers?: boolean;
}) {
  const { factories, launchFactory } = useNavigation();
  const seenIds = new Set<string>();
  const decorator: TextDecorator | undefined = (plain, kp) => {
    const segs = parseWikiLinks(plain);
    const hasWiki = segs.some((s) => s.type === "wikilink");
    if (!hasWiki) {
      return conceptFactoryId ? (
        <ConceptText key={kp} text={plain} factoryId={conceptFactoryId} seenIds={seenIds} onAskCoach={onAskCoach} />
      ) : (
        <span key={kp}>{plain}</span>
      );
    }
    return (
      <span key={kp}>
        {segs.map((seg, si) => {
          if (seg.type === "wikilink" && seg.target) {
            const fid = resolveWikiTargetFactoryId(seg.target, factories);
            return (
              <button
                key={`${kp}-wl-${si}`}
                type="button"
                onClick={() => {
                  if (fid) launchFactory(fid);
                  else onAskCoach?.(seg.label || seg.target!, `Explain ${seg.target}`);
                }}
                className="mx-0.5 inline-flex items-center rounded border border-cyan-500/35 bg-cyan-500/12 px-1.5 py-0 text-[0.92em] font-medium text-cyan-200 hover:bg-cyan-500/25 hover:text-white"
              >
                {seg.label}
              </button>
            );
          }
          return conceptFactoryId ? (
            <ConceptText
              key={`${kp}-tx-${si}`}
              text={seg.value}
              factoryId={conceptFactoryId}
              seenIds={seenIds}
              onAskCoach={onAskCoach}
            />
          ) : (
            <span key={`${kp}-tx-${si}`}>{seg.value}</span>
          );
        })}
      </span>
    );
  };
  const decorateInline = (txt: string, kp: string) =>
    renderInline(txt, kp, decorator, { factoryId: conceptFactoryId, onAskCoach, disableFormulaPopovers });
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? "";
    const trimmed = raw.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <div
          key={`code-${i}`}
          className="overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/95"
        >
          {lang && (
            <div className="border-b border-slate-800 bg-slate-950/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-3 font-mono text-[12px] leading-relaxed text-cyan-100">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // 2. Display math block ($$ ... $$ or \[ ... \])
    if (trimmed.startsWith("$$") || trimmed.startsWith("\\[")) {
      const isBracket = trimmed.startsWith("\\[");
      const endDelim = isBracket ? "\\]" : "$$";
      const startStrip = trimmed.slice(2).trim();
      let expr = "";
      if (startStrip.endsWith(endDelim) && startStrip.length >= endDelim.length) {
        expr = startStrip.slice(0, startStrip.length - endDelim.length).trim();
        i++;
      } else {
        const mathLines = startStrip ? [startStrip] : [];
        i++;
        while (i < lines.length) {
          const cur = (lines[i] ?? "").trim();
          if (cur.includes(endDelim)) {
            const before = cur.split(endDelim)[0]?.trim() ?? "";
            if (before) mathLines.push(before);
            i++;
            break;
          }
          mathLines.push(cur);
          i++;
        }
        expr = mathLines.join(" ");
      }
      const displayExpr = renderMathExpression(expr, `dmath-${i}`);
      blocks.push(
        <div
          key={`mathblk-${i}`}
          className="overflow-x-auto rounded-xl border border-indigo-500/25 bg-slate-900/90 px-4 py-2.5 text-center font-mono text-[13px] text-indigo-100"
        >
          {!disableFormulaPopovers && isLikelyMathFormula(expr, "latex") ? (
            <FormulaSpan
              raw={expr}
              display={displayExpr}
              variant="block"
              factoryId={conceptFactoryId}
              onAskCoach={onAskCoach}
            />
          ) : (
            displayExpr
          )}
        </div>
      );
      continue;
    }

    // 3. Markdown table
    if (trimmed.includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1] ?? "")) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? "").trim();
        if (!rowLine || !rowLine.includes("|")) break;
        rows.push(splitTableRow(rowLine));
        i++;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-900 text-[11px] font-semibold uppercase tracking-wide text-slate-300">
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="border-b border-slate-800 px-3 py-2">
                    {decorateInline(h, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-950/70">
              {rows.map((r, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-900/40">
                  {headers.map((_h, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-slate-200">
                      {decorateInline(r[cIdx] ?? "", `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // 4. Horizontal rule
    if (/^[-*_]{3,}$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-2 border-slate-800" />);
      i++;
      continue;
    }

    // 5. Headings (# through ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1]?.length ?? 2;
      const body = headingMatch[2] ?? "";
      const cls =
        level === 1
          ? "mt-1 text-sm font-bold text-white"
          : level === 2
          ? "mt-1 text-[13px] font-bold text-indigo-200"
          : "mt-0.5 text-xs font-semibold uppercase tracking-wide text-emerald-300";
      blocks.push(
        <div key={`h-${i}`} className={cls}>
          {decorateInline(body, `h-${i}`)}
        </div>
      );
      i++;
      continue;
    }

    // 6. Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="rounded-r-lg border-l-2 border-indigo-400/60 bg-indigo-500/10 py-1.5 pl-3 pr-2.5 text-indigo-100/95"
        >
          {quoteLines.map((ql, idx) => (
            <p key={idx} className="leading-relaxed">
              {decorateInline(ql, `bq-${i}-${idx}`)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }

    // 7. Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc space-y-1 pl-5 text-slate-200 marker:text-indigo-400">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {decorateInline(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 8. Ordered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal space-y-1 pl-5 text-slate-200 marker:font-semibold marker:text-emerald-300">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {decorateInline(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // 9. Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i] ?? "";
      if (isBlockBoundary(cur)) break;
      if (cur.trim().includes("|") && i + 1 < lines.length && isTableDivider(lines[i + 1] ?? "")) break;
      paraLines.push(cur.trim());
      i++;
    }
    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed text-slate-200">
        {paraLines.map((pl, idx) => (
          <span key={idx}>
            {idx > 0 && <br />}
            {decorateInline(pl, `p-${i}-${idx}`)}
          </span>
        ))}
      </p>
    );
  }

  return <div className="space-y-2.5 text-[13px] leading-relaxed">{blocks}</div>;
}
