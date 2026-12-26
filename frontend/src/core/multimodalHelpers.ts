export interface PythonStarterSnippet {
  title: string;
  code: string;
}

/**
 * Compute pressure-sensitive stroke width for stylus/pen input with safe clamping.
 */
export function computeStrokeWidth(
  baseSize: number,
  pressure: number,
  pointerType: string
): number {
  const safeBase = Math.max(1, Number.isFinite(baseSize) ? baseSize : 3);
  if (pointerType !== "pen") {
    return Number(safeBase.toFixed(2));
  }
  const p = Number.isFinite(pressure) && pressure > 0 ? Math.min(1, Math.max(0.1, pressure)) : 0.5;
  const scaled = safeBase * (0.4 + p * 1.4);
  return Number(Math.max(0.8, Math.min(safeBase * 2.2, scaled)).toFixed(2));
}

export const PYTHON_STARTER_SNIPPETS: Record<string, PythonStarterSnippet> = {
  coding: {
    title: "Reference Aliasing vs .copy()",
    code: [
      "a = [1, 2, 3]",
      "b = a          # alias: points to same list object",
      "c = a.copy()   # shallow copy: independent list",
      "b.append(4)",
      "print('a =', a, 'id:', id(a))",
      "print('b =', b, 'id:', id(b))",
      "print('c =', c, 'id:', id(c))",
    ].join("\n"),
  },
  algorithms: {
    title: "Memoized Fibonacci Call Count",
    code: [
      "calls = 0",
      "memo = {}",
      "def fib(n):",
      "    global calls",
      "    calls += 1",
      "    if n in memo: return memo[n]",
      "    if n <= 1: return n",
      "    memo[n] = fib(n - 1) + fib(n - 2)",
      "    return memo[n]",
      "",
      "print('fib(25) =', fib(25), 'total calls =', calls)",
    ].join("\n"),
  },
  ml: {
    title: "1D Gradient Descent Step Trace",
    code: [
      "# Minimize f(x) = (x - 3)^2 + 1",
      "x = -4.0",
      "lr = 0.2",
      "for step in range(1, 10):",
      "    grad = 2 * (x - 3.0)",
      "    x = x - lr * grad",
      "    loss = (x - 3.0) ** 2 + 1.0",
      "    print(f'step {step}: x={x:.4f}, loss={loss:.5f}')",
    ].join("\n"),
  },
  probstats: {
    title: "Bayes Rare-Disease Test Check",
    code: [
      "prev = 0.01       # 1% prevalence",
      "sens = 0.99       # true positive rate",
      "spec = 0.95       # true negative rate",
      "fpr = 1 - spec",
      "p_pos = prev * sens + (1 - prev) * fpr",
      "posterior = (prev * sens) / p_pos",
      "print(f'P(positive) = {p_pos:.4f}')",
      "print(f'P(disease | +) = {posterior:.2%}')",
    ].join("\n"),
  },
  bayesian: {
    title: "Beta-Bernoulli Posterior Update",
    code: [
      "alpha, beta = 2.0, 2.0   # prior",
      "heads, tails = 7, 3      # observed flips",
      "post_a, post_b = alpha + heads, beta + tails",
      "mean = post_a / (post_a + post_b)",
      "print(f'Posterior Beta({post_a:.0f}, {post_b:.0f}), mean = {mean:.3f}')",
    ].join("\n"),
  },
  mathlab: {
    title: "Numerical Derivative & Riemann Integral",
    code: [
      "import math",
      "f = lambda x: x**3 - 3*x",
      "x0, h = 1.5, 1e-5",
      "deriv = (f(x0 + h) - f(x0 - h)) / (2 * h)",
      "n = 1000",
      "a, b = 0.0, 2.0",
      "dx = (b - a) / n",
      "area = sum(f(a + (i + 0.5) * dx) * dx for i in range(n))",
      "print(f\"f'({x0}) ≈ {deriv:.6f}  (exact: {3*x0**2 - 3:.6f})\")",
      "print(f'∫[0,2] f(x)dx ≈ {area:.6f}  (exact: -2.000000)')",
    ].join("\n"),
  },
  default: {
    title: "Quick Python Scratchpad",
    code: [
      "vals = [x**2 for x in range(1, 8)]",
      "print('Squares:', vals)",
      "print('Sum:', sum(vals), 'Mean:', sum(vals) / len(vals))",
    ].join("\n"),
  },
};

export function getPythonStarterSnippet(factoryId?: string): PythonStarterSnippet {
  if (factoryId && factoryId in PYTHON_STARTER_SNIPPETS) {
    return PYTHON_STARTER_SNIPPETS[factoryId];
  }
  return PYTHON_STARTER_SNIPPETS.default;
}

export function formatAudioBriefingMarkdown(
  title: string,
  turns: { speaker: string; text: string }[]
): string {
  const lines = [`# Audio Briefing: ${title}`, ""];
  for (const t of turns) {
    lines.push(`**${t.speaker}:** ${t.text}`);
    lines.push("");
  }
  return lines.join("\n").trim() + "\n";
}
