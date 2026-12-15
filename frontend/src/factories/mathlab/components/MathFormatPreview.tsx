import type { ReactNode } from "react";

function normalizeMathString(raw: string): string {
  return raw
    .replace(/\bpi\b/gi, "π")
    .replace(/\bsqrt\(/g, "√(")
    .replace(/\*\*/g, "^")
    .replace(/([0-9)])\*([a-zA-Z(π√])/g, "$1$2")
    .replace(/([a-zA-Z])\*([a-zA-Z])/g, "$1·$2")
    .replace(/\*/g, "·")
    .replace(/ - /g, " − ")
    .replace(/^-([0-9A-Za-z(√π])/g, "−$1");
}

function findMatchingParen(s: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function renderFormattedNodes(text: string, keyPrefix = "m"): ReactNode[] {
  const nodes: ReactNode[] = [];
  let buffer = "";
  let i = 0;

  const flush = () => {
    if (buffer) {
      nodes.push(buffer);
      buffer = "";
    }
  };

  while (i < text.length) {
    if (text[i] === "^" && i + 1 < text.length) {
      flush();
      const next = text[i + 1];
      if (next === "(") {
        const closeIdx = findMatchingParen(text, i + 1);
        if (closeIdx > i + 1) {
          const inner = text.slice(i + 2, closeIdx);
          nodes.push(
            <sup key={`${keyPrefix}-sup-${i}`} className="text-[0.72em] leading-none text-cyan-200">
              {renderFormattedNodes(inner, `${keyPrefix}-${i}`)}
            </sup>
          );
          i = closeIdx + 1;
          continue;
        }
      }
      const m = text.slice(i + 1).match(/^-?[A-Za-z0-9π]+/);
      if (m) {
        nodes.push(
          <sup key={`${keyPrefix}-sup-${i}`} className="text-[0.72em] leading-none text-cyan-200">
            {m[0].replace("-", "−")}
          </sup>
        );
        i += 1 + m[0].length;
        continue;
      }
    }
    buffer += text[i];
    i++;
  }
  flush();
  return nodes;
}

export function MathText({ expr, className = "" }: { expr: string; className?: string }) {
  const cleaned = normalizeMathString(expr.trim());
  if (!cleaned) return null;
  return <span className={`font-mono tracking-tight ${className}`}>{renderFormattedNodes(cleaned)}</span>;
}
