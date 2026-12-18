import type {
  CodingCollectionResult,
  CodingExecResult,
  CodingLogicResult,
  CodingStackResult,
} from "../../core/types";

function clampInt(val: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(val)));
}

export function evaluateExecutionTrace({
  programId = "sum_loop",
  nValue = 5,
  stepLimit = 24,
}: {
  programId?: CodingExecResult["program_id"];
  nValue?: number;
  stepLimit?: number;
}): CodingExecResult {
  const prog: CodingExecResult["program_id"] =
    programId === "alias_mutation" || programId === "fizz_filter" || programId === "binary_halving"
      ? programId
      : "sum_loop";
  const n = clampInt(nValue, 2, 10);
  const limit = clampInt(stepLimit, 4, 40);

  const steps: CodingExecResult["steps"] = [];
  const outLog: string[] = [];

  const push = (lineNo: number, codeLine: string, vmap: Record<string, string | number>, note: string): boolean => {
    if (steps.length >= limit) return false;
    steps.push({
      step_num: steps.length + 1,
      line_no: lineNo,
      code_line: codeLine,
      vars: { ...vmap },
      output_log: [...outLog],
      note,
    });
    return true;
  };

  let varsState: Record<string, string | number> = {};
  let hitLimit = false;

  if (prog === "alias_mutation") {
    const a = [10, 20];
    const b = a;
    varsState = { a: "[10, 20] @ref1", b: "-> @ref1", copy_c: "unset" };
    push(1, "a = [10, 20]; b = a", varsState, "b aliases the exact same heap list @ref1 as a!");
    a[0] = n * 10;
    varsState = { a: `[${n * 10}, 20] @ref1`, b: `-> @ref1 ([${n * 10}, 20])`, copy_c: "unset" };
    push(2, `a[0] = ${n * 10}`, varsState, "Mutating a[0] updates b[0] simultaneously through the shared reference.");
    const c = [...a];
    varsState.copy_c = `[${c[0]}, 20] @ref2`;
    push(3, "c = a.copy()", varsState, "Shallow copy allocates fresh storage @ref2 independent of @ref1.");
    c[1] = 99;
    varsState.copy_c = `[${c[0]}, 99] @ref2`;
    outLog.push(`b[0]=${b[0]}, c[1]=${c[1]}`);
    push(4, "c[1] = 99; print(b[0], c[1])", varsState, "Changing copy c leaves a and alias b untouched.");
  } else if (prog === "fizz_filter") {
    const kept: number[] = [];
    varsState = { n, i: 0, kept: "[]" };
    push(1, `n = ${n}; kept = []`, varsState, "Initialize accumulator list before iterating.");
    for (let i = 1; i <= n; i += 1) {
      varsState = { n, i, kept: `[${kept.join(", ")}]` };
      if (!push(2, `for i in range(1, ${n + 1}):  # i=${i}`, varsState, `Evaluate loop body for i = ${i}.`)) {
        hitLimit = true;
        break;
      }
      let note = `i=${i} skips branch (neither mod 2 nor mod 3).`;
      if (i % 2 === 0 || i % 3 === 0) {
        kept.push(i);
        outLog.push(`keep ${i}`);
        varsState = { n, i, kept: `[${kept.join(", ")}]` };
        note = `i=${i} passes divisibility predicate -> appended to kept.`;
      }
      if (!push(3, "if i % 2 == 0 or i % 3 == 0: kept.append(i)", varsState, note)) {
        hitLimit = true;
        break;
      }
    }
  } else if (prog === "binary_halving") {
    let val = Math.max(4, n * 4);
    let count = 0;
    varsState = { x: val, halvings: count };
    push(1, `x = ${val}; halvings = 0`, varsState, "Start exponential shrink loop (halve x until 0).");
    while (val > 0) {
      val = Math.floor(val / 2);
      count += 1;
      varsState = { x: val, halvings: count };
      outLog.push(`step ${count}: x=${val}`);
      if (!push(2, "while x > 0: x //= 2; halvings += 1", varsState, `Integer floor division cuts remaining work cleanly in half (x -> ${val}).`)) {
        hitLimit = true;
        break;
      }
    }
  } else {
    let total = 0;
    varsState = { n, i: 0, total: 0 };
    push(1, `n = ${n}; total = 0`, varsState, "Bind accumulator total = 0 before loop starts.");
    for (let i = 1; i <= n; i += 1) {
      total += i;
      outLog.push(`+${i} => ${total}`);
      varsState = { n, i, total };
      if (!push(2, `for i in 1..${n}: total += i  # i=${i}`, varsState, `Advance loop state: total accumulates cleanly to ${total}.`)) {
        hitLimit = true;
        break;
      }
    }
  }

  return {
    program_id: prog,
    n_value: n,
    steps,
    final_vars: varsState,
    total_steps: steps.length,
    hit_limit: hitLimit,
    summary: `Trace '${prog}' (n=${n}): ${steps.length} steps executed${hitLimit ? " (step cap hit)" : `, final=${JSON.stringify(varsState)}.`}`,
  };
}

export function evaluateCallStack({
  mode = "factorial",
  nArg = 5,
  memoize = false,
}: {
  mode?: CodingStackResult["mode"];
  nArg?: number;
  memoize?: boolean;
}): CodingStackResult {
  const m: CodingStackResult["mode"] =
    mode === "fibonacci" || mode === "countdown_bug" || mode === "power_fast" ? mode : "factorial";
  const frames: CodingStackResult["frames"] = [];
  let maxDepth = 0;
  let overflowed = false;
  let n = 5;
  let ans: number | null = null;

  if (m === "fibonacci") {
    n = clampInt(nArg, 1, 8);
    const cache = new Map<number, number>();
    const fib = (k: number, depth: number): number => {
      maxDepth = Math.max(maxDepth, depth);
      if (memoize && cache.has(k)) {
        const val = cache.get(k)!;
        frames.push({ depth, label: `fib(${k})`, arg: k, ret_val: val, cache_hit: true });
        return val;
      }
      if (k <= 1) {
        frames.push({ depth, label: `fib(${k}) [base]`, arg: k, ret_val: k, cache_hit: false });
        if (memoize) cache.set(k, k);
        return k;
      }
      const idx = frames.length;
      frames.push({ depth, label: `fib(${k})`, arg: k, ret_val: null, cache_hit: false });
      const res = fib(k - 1, depth + 1) + fib(k - 2, depth + 1);
      frames[idx].ret_val = res;
      if (memoize) cache.set(k, res);
      return res;
    };
    ans = fib(n, 1);
  } else if (m === "countdown_bug") {
    n = clampInt(nArg, 1, 12);
    ans = null;
    overflowed = true;
    const cap = 12;
    for (let d = 1; d <= cap; d += 1) {
      const cur = n - (d - 1);
      frames.push({
        depth: d,
        label: `bad_count(${cur})${d === cap ? " [STACK OVERFLOW!]" : ""}`,
        arg: cur,
        ret_val: null,
        cache_hit: false,
      });
    }
    maxDepth = cap;
  } else if (m === "power_fast") {
    n = clampInt(nArg, 1, 12);
    const pow2 = (exp: number, depth: number): number => {
      maxDepth = Math.max(maxDepth, depth);
      if (exp === 0) {
        frames.push({ depth, label: "pow2(0) [base]", arg: 0, ret_val: 1, cache_hit: false });
        return 1;
      }
      const idx = frames.length;
      frames.push({ depth, label: `pow2(${exp})`, arg: exp, ret_val: null, cache_hit: false });
      const half = pow2(Math.floor(exp / 2), depth + 1);
      const res = half * half * (exp % 2 === 1 ? 2 : 1);
      frames[idx].ret_val = res;
      return res;
    };
    ans = pow2(n, 1);
  } else {
    n = clampInt(nArg, 1, 7);
    const fact = (k: number, depth: number): number => {
      maxDepth = Math.max(maxDepth, depth);
      if (k <= 1) {
        frames.push({ depth, label: `fact(${k}) [base]`, arg: k, ret_val: 1, cache_hit: false });
        return 1;
      }
      const idx = frames.length;
      frames.push({ depth, label: `fact(${k})`, arg: k, ret_val: null, cache_hit: false });
      const res = k * fact(k - 1, depth + 1);
      frames[idx].ret_val = res;
      return res;
    };
    ans = fact(n, 1);
  }

  return {
    mode: m,
    n_arg: n,
    memoize: Boolean(memoize),
    frames,
    total_calls: frames.length,
    max_depth: maxDepth,
    overflowed,
    result: ans,
    summary: `Stack '${m}' (n=${n}, memo=${memoize}): ${frames.length} calls, max depth=${maxDepth}, ${
      overflowed ? "STACK OVERFLOW (missing base case!)" : `result=${ans}.`
    }`,
  };
}

export function evaluateBooleanBranch({
  condA = false,
  condB = true,
  condC = true,
  opMode = "and_guard",
}: {
  condA?: boolean;
  condB?: boolean;
  condC?: boolean;
  opMode?: CodingLogicResult["op_mode"];
}): CodingLogicResult {
  const a = Boolean(condA);
  const b = Boolean(condB);
  const c = Boolean(condC);
  const mode: CodingLogicResult["op_mode"] =
    opMode === "or_fallback" || opMode === "demorgan_not" || opMode === "nested_elif"
      ? opMode
      : "and_guard";

  const evaluated: string[] = [];
  const skipped: string[] = [];
  let shortCircuited = false;
  let resBool = false;
  let truthEquiv = "";
  let branch = "";

  if (mode === "and_guard") {
    evaluated.push(`A (user != null) -> ${a}`);
    if (!a) {
      skipped.push("B (user.is_admin) SKIPPED cleanly -> prevents null crash!");
      shortCircuited = true;
      resBool = false;
      branch = "guard_aborted_false";
    } else {
      evaluated.push(`B (user.is_admin) -> ${b}`);
      resBool = b;
      branch = b ? "admin_granted" : "denied_not_admin";
    }
    truthEquiv = "A && B";
  } else if (mode === "or_fallback") {
    evaluated.push(`A (cache_hit) -> ${a}`);
    if (a) {
      skipped.push("B (slow_db_query) SKIPPED cleanly -> fast return!");
      shortCircuited = true;
      resBool = true;
      branch = "fast_cache_return";
    } else {
      evaluated.push(`B (slow_db_query) -> ${b}`);
      resBool = b;
      branch = b ? "db_hit_fallback" : "both_missed";
    }
    truthEquiv = "A || B";
  } else if (mode === "demorgan_not") {
    evaluated.push(`!(A=${a} && B=${b}) == (!A=${!a} || !B=${!b})`);
    if (!a) {
      skipped.push("De Morgan equivalence short-circuits on !A == True");
      shortCircuited = true;
    } else {
      evaluated.push(`!B -> ${!b}`);
    }
    resBool = !(a && b);
    truthEquiv = "!(A && B) ≡ (!A || !B)";
    branch = resBool ? "blocked_by_not_gate" : "both_required_true";
  } else {
    evaluated.push(`if A (${a})`);
    if (a) {
      skipped.push("elif B (skipped)", "elif C (skipped)", "else (skipped)");
      shortCircuited = true;
      resBool = true;
      branch = "branch_1_A";
    } else {
      evaluated.push(`elif B (${b})`);
      if (b) {
        skipped.push("elif C (skipped)", "else (skipped)");
        shortCircuited = true;
        resBool = true;
        branch = "branch_2_B";
      } else {
        evaluated.push(`elif C (${c})`);
        resBool = c;
        branch = c ? "branch_3_C" : "else_default";
      }
    }
    truthEquiv = "Exclusive if / elif / else chain";
  }

  return {
    op_mode: mode,
    cond_a: a,
    cond_b: b,
    cond_c: c,
    result_bool: resBool,
    evaluated_nodes: evaluated,
    skipped_nodes: skipped,
    short_circuited: shortCircuited,
    truth_equiv: truthEquiv,
    branch_taken: branch,
    summary: `Logic '${mode}' (A=${a}, B=${b}, C=${c}) -> ${resBool} via '${branch}'${
      shortCircuited ? " [SHORT-CIRCUITED]" : " [FULL EVAL]"
    }`,
  };
}

export function evaluateCollectionOps({
  structure = "hashmap",
  sizeN = 16,
  lookupMode = "key_lookup",
}: {
  structure?: CodingCollectionResult["structure"];
  sizeN?: number;
  lookupMode?: CodingCollectionResult["lookup_mode"];
}): CodingCollectionResult {
  const st: CodingCollectionResult["structure"] =
    structure === "array" || structure === "linked_list" ? structure : "hashmap";
  const n = clampInt(sizeN, 4, 64);
  const lmode: CodingCollectionResult["lookup_mode"] =
    lookupMode === "by_index" || lookupMode === "by_value_search" || lookupMode === "insert_front"
      ? lookupMode
      : "key_lookup";

  let contiguous = false;
  let ops = 1;
  let bigO = "O(1) amortized hash";

  if (st === "array") {
    contiguous = true;
    if (lmode === "by_index") {
      ops = 1;
      bigO = "O(1)";
    } else if (lmode === "insert_front") {
      ops = n;
      bigO = "O(n) shift right";
    } else {
      ops = n;
      bigO = "O(n) scan";
    }
  } else if (st === "linked_list") {
    contiguous = false;
    if (lmode === "insert_front") {
      ops = 1;
      bigO = "O(1) pointer splice";
    } else {
      ops = n;
      bigO = "O(n) pointer hop";
    }
  } else {
    contiguous = false;
    ops = 1;
    if (lmode === "insert_front") bigO = "O(1) hash insert";
    else if (lmode === "by_value_search") bigO = "O(1) bucket hit";
    else bigO = "O(1) amortized hash";
  }

  const visCount = Math.min(12, n);
  const targetIdx = ops > 1 ? visCount - 1 : Math.min(4, visCount - 1);
  const prefix = st === "hashmap" ? "B" : st === "linked_list" ? "@" : "#";
  const slots: CodingCollectionResult["slots"] = [];
  for (let idx = 0; idx < visCount; idx += 1) {
    let touched = false;
    let hit = false;
    if (st === "hashmap" || (lmode === "by_index" && st === "array")) {
      touched = idx === targetIdx;
      hit = idx === targetIdx;
    } else if (lmode === "insert_front" && st === "linked_list") {
      touched = idx === 0;
      hit = idx === 0;
    } else {
      touched = idx <= targetIdx;
      hit = idx === targetIdx;
    }
    slots.push({ idx, label: `${prefix}${idx}`, touched, hit });
  }

  const speedup = Math.round((n / Math.max(1, ops)) * 100) / 100;
  const titleSt = st.replace("_", " ").replace(/\b\w/g, (ch) => ch.toUpperCase());
  return {
    structure: st,
    size_n: n,
    lookup_mode: lmode,
    ops_count: ops,
    big_o_label: bigO,
    memory_contiguous: contiguous,
    slots,
    speedup_vs_scan: speedup,
    summary: `${titleSt} (${lmode}, N=${n}): ${ops} op(s) [${bigO}], ${speedup}x vs linear scan (${
      contiguous ? "contiguous" : "bucket/pointer"
    } memory).`,
  };
}
