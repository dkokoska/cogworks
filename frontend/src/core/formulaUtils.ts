const SUPERSCRIPT_MAP: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁻": "-",
  "⁺": "+",
  "ⁿ": "n",
  "ⁱ": "i",
};

const SUBSCRIPT_MAP: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "ₙ": "n",
  "ᵢ": "i",
};

const GREEK_TO_LATEX: [string, string][] = [
  ["α", "\\alpha"],
  ["β", "\\beta"],
  ["γ", "\\gamma"],
  ["δ", "\\delta"],
  ["Δ", "\\Delta"],
  ["ε", "\\epsilon"],
  ["ζ", "\\zeta"],
  ["η", "\\eta"],
  ["θ", "\\theta"],
  ["Θ", "\\Theta"],
  ["ι", "\\iota"],
  ["κ", "\\kappa"],
  ["λ", "\\lambda"],
  ["Λ", "\\Lambda"],
  ["μ", "\\mu"],
  ["ν", "\\nu"],
  ["ξ", "\\xi"],
  ["π", "\\pi"],
  ["Π", "\\Pi"],
  ["ρ", "\\rho"],
  ["σ", "\\sigma"],
  ["Σ", "\\Sigma"],
  ["τ", "\\tau"],
  ["φ", "\\phi"],
  ["Φ", "\\Phi"],
  ["χ", "\\chi"],
  ["ψ", "\\psi"],
  ["Ψ", "\\Psi"],
  ["ω", "\\omega"],
  ["Ω", "\\Omega"],
  ["ℏ", "\\hbar"],
  ["∇", "\\nabla"],
  ["∂", "\\partial"],
];

export function stripMathDelimiters(raw: string): string {
  let s = raw.trim();
  for (let i = 0; i < 3; i++) {
    if (s.startsWith("$$") && s.endsWith("$$") && lenBetween(s, 4)) {
      s = s.slice(2, -2).trim();
    } else if (s.startsWith("$") && s.endsWith("$") && s.length >= 2) {
      s = s.slice(1, -1).trim();
    } else if (s.startsWith("\\(") && s.endsWith("\\)") && s.length >= 4) {
      s = s.slice(2, -2).trim();
    } else if (s.startsWith("\\[") && s.endsWith("\\]") && s.length >= 4) {
      s = s.slice(2, -2).trim();
    } else if (s.startsWith("`") && s.endsWith("`") && s.length >= 2) {
      s = s.slice(1, -1).trim();
    } else {
      break;
    }
  }
  return s;
}

function lenBetween(s: string, minLen: number): boolean {
  return s.length >= minLen;
}

function replaceScripts(text: string, map: Record<string, string>, prefix: string): string {
  const keys = Object.keys(map).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("");
  const re = new RegExp(`[${keys}]+`, "g");
  return text.replace(re, (m) => {
    const mapped = [...m].map((ch) => map[ch] ?? ch).join("");
    return mapped.length === 1 && /^[A-Za-z0-9]$/.test(mapped) ? `${prefix}${mapped}` : `${prefix}{${mapped}}`;
  });
}

function replaceUnicodeSqrt(text: string, wrapOpen: string, wrapClose: string): string {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "√") {
      let j = i + 1;
      while (j < text.length && text[j] === " ") j++;
      if (text[j] === "(") {
        let depth = 0;
        let k = j;
        let closed = false;
        while (k < text.length) {
          if (text[k] === "(") depth++;
          else if (text[k] === ")") {
            depth--;
            if (depth === 0) {
              out += `${wrapOpen}${text.slice(j + 1, k)}${wrapClose}`;
              i = k + 1;
              closed = true;
              break;
            }
          }
          k++;
        }
        if (closed) continue;
      }
      const m = /^[A-Za-z0-9_.]+/.exec(text.slice(j));
      if (m) {
        out += `${wrapOpen}${m[0]}${wrapClose}`;
        i = j + m[0].length;
        continue;
      }
    }
    out += text[i];
    i++;
  }
  return out;
}

export function normalizeFormulaToLatex(raw: string): string {
  let s = stripMathDelimiters(raw);
  s = replaceScripts(s, SUPERSCRIPT_MAP, "^");
  s = replaceScripts(s, SUBSCRIPT_MAP, "_");
  s = replaceUnicodeSqrt(s, "\\sqrt{", "}");

  const ops: [string, string][] = [
    ["−", "-"],
    ["×", " \\cdot "],
    ["·", " \\cdot "],
    ["÷", " / "],
    ["≤", " \\le "],
    ["≥", " \\ge "],
    ["≠", " \\ne "],
    ["≈", " \\approx "],
    ["∞", "\\infty"],
    ["∝", " \\propto "],
    ["→", " \\to "],
    ["←", " \\leftarrow "],
    ["↔", " \\leftrightarrow "],
    ["⇌", " \\rightleftharpoons "],
    ["⇒", " \\implies "],
    ["⇔", " \\iff "],
    ["±", " \\pm "],
    ["∓", " \\mp "],
  ];
  for (const [k, v] of ops) {
    if (s.includes(k)) s = s.split(k).join(v);
  }
  for (const [ch, cmd] of GREEK_TO_LATEX) {
    if (s.includes(ch)) {
      const escaped = ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      s = s.replace(new RegExp(`${escaped}(?=[A-Za-z0-9])`, "g"), `${cmd} `);
      s = s.split(ch).join(cmd);
    }
  }
  return s.replace(/\s+/g, " ").trim();
}

export function isLikelyMathFormula(raw: string, source: "latex" | "code" | "rule"): boolean {
  const s = stripMathDelimiters(raw);
  if (!s || s.length < 3 || s.length > 240 || s.includes("\n")) return false;

  if (/^[A-Za-z0-9_.]+$/.test(s)) return false;
  if (/^\\[A-Za-z]+$/.test(s)) return false;
  if (/https?:\/\/|\/api\/|\.(?:py|ts|tsx|js|jsx|html|json|css|sql|md)\b/i.test(s)) return false;
  if (/(?:===|!==|=>|&&|\|\||::|SELECT\s+|INSERT\s+|CREATE\s+|npm\s+|pip\s+|git\s+|uvicorn\b|pytest\b)/i.test(s)) {
    return false;
  }

  const normalizedPlain = s.replace(/\\(?:text|mathrm)\s*\{([^{}]*)\}/g, "$1").replace(/\\times/g, "×").trim();
  if (
    /^~?\s*[+-]?\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+(?:[.,]\d+)?)?\s*(?:[%°×xX]|ms|s|Hz|kHz|MHz|GHz|KB|MB|GB|M|mM|µM|nM|kcal|kJ|eV|px|fps|min|hrs?|yrs?|days?|d)?$/i.test(
      normalizedPlain
    )
  ) {
    return false;
  }

  if (/(?:->|→)/.test(s) && !/[=^*]|\\frac|\\sqrt|\\sum|\\int/.test(s)) {
    return false;
  }

  if (/^[OΘΩ]\([^=]+\)$/.test(s) && !s.includes("=")) return false;

  if (!s.includes("=") && /\^\{?[+-]\}?(?:\s|$)/.test(s)) return false;
  if (!s.includes("=") && /^(?:[A-Z][a-z]?(?:_\{?\d+\}?|\d+)?)+$/.test(s.replace(/\s+/g, ""))) return false;

  if (source !== "latex") {
    if (/^[A-Za-z][A-Za-z0-9_]{3,}\s*=\s*[+-]?\d+(?:\.\d+)?(?:\s*[a-zA-Z%]+)?$/.test(s)) {
      return false;
    }
    const words = s.match(/[A-Za-z]{4,}/g) ?? [];
    const mathFnAllow = new Set([
      "sin",
      "cos",
      "tan",
      "sqrt",
      "log",
      "exp",
      "frac",
      "left",
      "right",
      "text",
      "mathrm",
      "approx",
      "nabla",
      "partial",
      "Delta",
      "theta",
      "alpha",
      "beta",
      "gamma",
      "lambda",
      "sigma",
      "omega",
      "argmax",
      "argmin",
      "softmax",
      "logit",
      "grad",
      "loss",
    ]);
    const nonMathWords = words.filter((w) => !mathFnAllow.has(w) && !mathFnAllow.has(w.toLowerCase()));
    if (source === "code" && nonMathWords.length >= 2 && !/[=^]|\\frac|\\sqrt/.test(s)) {
      return false;
    }
  }

  const hasSymbol = /[A-Za-zα-ωΑ-Ωℏ∇∂]/.test(s);
  const hasMathOperator =
    s.includes("=") ||
    /[+−*÷/×^²³⁴⁵⁶⁷⁸⁹√]|\\frac|\\sqrt|\\sum|\\prod|\\int|\\nabla|\\partial|\\approx|\\propto|\\le|\\ge|\\ne/.test(s);

  return hasSymbol && hasMathOperator;
}
