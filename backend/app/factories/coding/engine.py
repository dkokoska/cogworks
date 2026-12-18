"""Deterministic execution trace, call-stack recursion, short-circuit logic & collection complexity engines (coding)."""

from __future__ import annotations

from typing import Any


def _clamp_int(val: int | float, lo: int, hi: int) -> int:
    return max(lo, min(hi, int(round(float(val)))))


def evaluate_execution_trace(
    program_id: str = "sum_loop",
    n_value: int = 5,
    step_limit: int = 24,
) -> dict[str, Any]:
    prog = (
        program_id
        if program_id in ("sum_loop", "alias_mutation", "fizz_filter", "binary_halving")
        else "sum_loop"
    )
    n = _clamp_int(n_value, 2, 10)
    limit = _clamp_int(step_limit, 4, 40)

    steps: list[dict[str, Any]] = []
    out_log: list[str] = []

    def push(line_no: int, code_line: str, vmap: dict[str, Any], note: str) -> bool:
        if len(steps) >= limit:
            return False
        steps.append(
            {
                "step_num": len(steps) + 1,
                "line_no": line_no,
                "code_line": code_line,
                "vars": dict(vmap),
                "output_log": list(out_log),
                "note": note,
            }
        )
        return True

    vars_state: dict[str, Any] = {}
    hit_limit = False

    if prog == "alias_mutation":
        a = [10, 20]
        b = a  # shared alias reference
        vars_state = {"a": "[10, 20] @ref1", "b": "-> @ref1", "copy_c": "unset"}
        push(1, "a = [10, 20]; b = a", vars_state, "b aliases the exact same heap list @ref1 as a!")
        a[0] = n * 10
        vars_state = {"a": f"[{n * 10}, 20] @ref1", "b": f"-> @ref1 ([{n * 10}, 20])", "copy_c": "unset"}
        push(2, f"a[0] = {n * 10}", vars_state, "Mutating a[0] updates b[0] simultaneously through the shared reference.")
        c = list(a)
        vars_state["copy_c"] = f"[{c[0]}, 20] @ref2"
        push(3, "c = a.copy()", vars_state, "Shallow copy allocates fresh storage @ref2 independent of @ref1.")
        c[1] = 99
        vars_state["copy_c"] = f"[{c[0]}, 99] @ref2"
        out_log.append(f"b[0]={b[0]}, c[1]={c[1]}")
        push(4, "c[1] = 99; print(b[0], c[1])", vars_state, "Changing copy c leaves a and alias b untouched.")

    elif prog == "fizz_filter":
        kept: list[int] = []
        vars_state = {"n": n, "i": 0, "kept": "[]"}
        push(1, f"n = {n}; kept = []", vars_state, "Initialize accumulator list before iterating.")
        for i in range(1, n + 1):
            vars_state = {"n": n, "i": i, "kept": str(kept)}
            if not push(2, f"for i in range(1, {n + 1}):  # i={i}", vars_state, f"Evaluate loop body for i = {i}."):
                hit_limit = True
                break
            if i % 2 == 0 or i % 3 == 0:
                kept.append(i)
                out_log.append(f"keep {i}")
                vars_state = {"n": n, "i": i, "kept": str(kept)}
                note = f"i={i} passes divisibility predicate -> appended to kept."
            else:
                note = f"i={i} skips branch (neither mod 2 nor mod 3)."
            if not push(3, "if i % 2 == 0 or i % 3 == 0: kept.append(i)", vars_state, note):
                hit_limit = True
                break

    elif prog == "binary_halving":
        val = max(4, n * 4)
        count = 0
        vars_state = {"x": val, "halvings": count}
        push(1, f"x = {val}; halvings = 0", vars_state, "Start exponential shrink loop (halve x until 0).")
        while val > 0:
            val //= 2
            count += 1
            vars_state = {"x": val, "halvings": count}
            out_log.append(f"step {count}: x={val}")
            if not push(2, "while x > 0: x //= 2; halvings += 1", vars_state, f"Integer floor division cuts remaining work cleanly in half (x -> {val})."):
                hit_limit = True
                break

    else:
        total = 0
        vars_state = {"n": n, "i": 0, "total": 0}
        push(1, f"n = {n}; total = 0", vars_state, "Bind accumulator total = 0 before loop starts.")
        for i in range(1, n + 1):
            total += i
            out_log.append(f"+{i} => {total}")
            vars_state = {"n": n, "i": i, "total": total}
            if not push(2, f"for i in 1..{n}: total += i  # i={i}", vars_state, f"Advance loop state: total accumulates cleanly to {total}."):
                hit_limit = True
                break

    return {
        "program_id": prog,
        "n_value": n,
        "steps": steps,
        "final_vars": vars_state,
        "total_steps": len(steps),
        "hit_limit": hit_limit,
        "summary": (
            f"Trace '{prog}' (n={n}): {len(steps)} steps executed"
            + (" (step cap hit)" if hit_limit else f", final={vars_state}.")
        ),
    }


def evaluate_call_stack(
    mode: str = "factorial",
    n_arg: int = 5,
    memoize: bool = False,
) -> dict[str, Any]:
    m = mode if mode in ("factorial", "fibonacci", "countdown_bug", "power_fast") else "factorial"
    frames: list[dict[str, Any]] = []
    max_depth_seen = 0
    overflowed = False

    if m == "fibonacci":
        n = _clamp_int(n_arg, 1, 8)
        cache: dict[int, int] = {}

        def _fib(k: int, depth: int) -> int:
            nonlocal max_depth_seen
            max_depth_seen = max(max_depth_seen, depth)
            if memoize and k in cache:
                val = cache[k]
                frames.append({"depth": depth, "label": f"fib({k})", "arg": k, "ret_val": val, "cache_hit": True})
                return val
            if k <= 1:
                frames.append({"depth": depth, "label": f"fib({k}) [base]", "arg": k, "ret_val": k, "cache_hit": False})
                if memoize:
                    cache[k] = k
                return k
            idx = len(frames)
            frames.append({"depth": depth, "label": f"fib({k})", "arg": k, "ret_val": None, "cache_hit": False})
            res = _fib(k - 1, depth + 1) + _fib(k - 2, depth + 1)
            frames[idx]["ret_val"] = res
            if memoize:
                cache[k] = res
            return res

        ans: int | None = _fib(n, 1)

    elif m == "countdown_bug":
        n = _clamp_int(n_arg, 1, 12)
        ans = None
        overflowed = True
        cap = 12
        for d in range(1, cap + 1):
            cur = n - (d - 1)
            frames.append(
                {
                    "depth": d,
                    "label": f"bad_count({cur})" + (" [STACK OVERFLOW!]" if d == cap else ""),
                    "arg": cur,
                    "ret_val": None,
                    "cache_hit": False,
                }
            )
        max_depth_seen = cap

    elif m == "power_fast":
        n = _clamp_int(n_arg, 1, 12)

        def _pow2(exp: int, depth: int) -> int:
            nonlocal max_depth_seen
            max_depth_seen = max(max_depth_seen, depth)
            if exp == 0:
                frames.append({"depth": depth, "label": "pow2(0) [base]", "arg": 0, "ret_val": 1, "cache_hit": False})
                return 1
            idx = len(frames)
            frames.append({"depth": depth, "label": f"pow2({exp})", "arg": exp, "ret_val": None, "cache_hit": False})
            half = _pow2(exp // 2, depth + 1)
            res = half * half * (2 if exp % 2 == 1 else 1)
            frames[idx]["ret_val"] = res
            return res

        ans = _pow2(n, 1)

    else:
        n = _clamp_int(n_arg, 1, 7)

        def _fact(k: int, depth: int) -> int:
            nonlocal max_depth_seen
            max_depth_seen = max(max_depth_seen, depth)
            if k <= 1:
                frames.append({"depth": depth, "label": f"fact({k}) [base]", "arg": k, "ret_val": 1, "cache_hit": False})
                return 1
            idx = len(frames)
            frames.append({"depth": depth, "label": f"fact({k})", "arg": k, "ret_val": None, "cache_hit": False})
            res = k * _fact(k - 1, depth + 1)
            frames[idx]["ret_val"] = res
            return res

        ans = _fact(n, 1)

    return {
        "mode": m,
        "n_arg": n,
        "memoize": bool(memoize),
        "frames": frames,
        "total_calls": len(frames),
        "max_depth": max_depth_seen,
        "overflowed": overflowed,
        "result": ans,
        "summary": (
            f"Stack '{m}' (n={n}, memo={memoize}): {len(frames)} calls, max depth={max_depth_seen}, "
            + ("STACK OVERFLOW (missing base case!)" if overflowed else f"result={ans}.")
        ),
    }


def evaluate_boolean_branch(
    cond_a: bool = False,
    cond_b: bool = True,
    cond_c: bool = True,
    op_mode: str = "and_guard",
) -> dict[str, Any]:
    a = bool(cond_a)
    b = bool(cond_b)
    c = bool(cond_c)
    mode = (
        op_mode
        if op_mode in ("and_guard", "or_fallback", "demorgan_not", "nested_elif")
        else "and_guard"
    )

    evaluated: list[str] = []
    skipped: list[str] = []
    short_circuited = False

    if mode == "and_guard":
        evaluated.append(f"A (user != null) -> {a}")
        if not a:
            skipped.append("B (user.is_admin) SKIPPED cleanly -> prevents null crash!")
            short_circuited = True
            res_bool = False
            branch = "guard_aborted_false"
        else:
            evaluated.append(f"B (user.is_admin) -> {b}")
            res_bool = b
            branch = "admin_granted" if b else "denied_not_admin"
        truth_equiv = "A && B"

    elif mode == "or_fallback":
        evaluated.append(f"A (cache_hit) -> {a}")
        if a:
            skipped.append("B (slow_db_query) SKIPPED cleanly -> fast return!")
            short_circuited = True
            res_bool = True
            branch = "fast_cache_return"
        else:
            evaluated.append(f"B (slow_db_query) -> {b}")
            res_bool = b
            branch = "db_hit_fallback" if b else "both_missed"
        truth_equiv = "A || B"

    elif mode == "demorgan_not":
        evaluated.append(f"!(A={a} && B={b}) == (!A={not a} || !B={not b})")
        if not a:
            skipped.append("De Morgan equivalence short-circuits on !A == True")
            short_circuited = True
        else:
            evaluated.append(f"!B -> {not b}")
        res_bool = not (a and b)
        assert res_bool == ((not a) or (not b))
        truth_equiv = "!(A && B) ≡ (!A || !B)"
        branch = "blocked_by_not_gate" if res_bool else "both_required_true"

    else:
        evaluated.append(f"if A ({a})")
        if a:
            skipped.extend(["elif B (skipped)", "elif C (skipped)", "else (skipped)"])
            short_circuited = True
            res_bool = True
            branch = "branch_1_A"
        else:
            evaluated.append(f"elif B ({b})")
            if b:
                skipped.extend(["elif C (skipped)", "else (skipped)"])
                short_circuited = True
                res_bool = True
                branch = "branch_2_B"
            else:
                evaluated.append(f"elif C ({c})")
                res_bool = c
                branch = "branch_3_C" if c else "else_default"
        truth_equiv = "Exclusive if / elif / else chain"

    return {
        "op_mode": mode,
        "cond_a": a,
        "cond_b": b,
        "cond_c": c,
        "result_bool": res_bool,
        "evaluated_nodes": evaluated,
        "skipped_nodes": skipped,
        "short_circuited": short_circuited,
        "truth_equiv": truth_equiv,
        "branch_taken": branch,
        "summary": (
            f"Logic '{mode}' (A={a}, B={b}, C={c}) -> {res_bool} via '{branch}'"
            + (" [SHORT-CIRCUITED]" if short_circuited else " [FULL EVAL]")
        ),
    }


def evaluate_collection_ops(
    structure: str = "hashmap",
    size_n: int = 16,
    lookup_mode: str = "key_lookup",
) -> dict[str, Any]:
    st = structure if structure in ("array", "hashmap", "linked_list") else "hashmap"
    n = _clamp_int(size_n, 4, 64)
    lmode = (
        lookup_mode
        if lookup_mode in ("by_index", "by_value_search", "insert_front", "key_lookup")
        else "key_lookup"
    )

    if st == "array":
        contiguous = True
        if lmode == "by_index":
            ops, big_o = 1, "O(1)"
        elif lmode == "insert_front":
            ops, big_o = n, "O(n) shift right"
        else:
            ops, big_o = n, "O(n) scan"
    elif st == "linked_list":
        contiguous = False
        if lmode == "insert_front":
            ops, big_o = 1, "O(1) pointer splice"
        else:
            ops, big_o = n, "O(n) pointer hop"
    else:
        contiguous = False
        if lmode in ("key_lookup", "by_index"):
            ops, big_o = 1, "O(1) amortized hash"
        elif lmode == "insert_front":
            ops, big_o = 1, "O(1) hash insert"
        else:
            ops, big_o = 1, "O(1) bucket hit"

    vis_count = min(12, n)
    target_idx = vis_count - 1 if ops > 1 else min(4, vis_count - 1)
    slots: list[dict[str, Any]] = []
    for idx in range(vis_count):
        if st == "hashmap":
            touched = idx == target_idx
            hit = idx == target_idx
        elif lmode == "by_index" and st == "array":
            touched = idx == target_idx
            hit = idx == target_idx
        elif lmode == "insert_front" and st == "linked_list":
            touched = idx == 0
            hit = idx == 0
        else:
            touched = idx <= target_idx
            hit = idx == target_idx
        prefix = "B" if st == "hashmap" else ("@" if st == "linked_list" else "#")
        slots.append({"idx": idx, "label": f"{prefix}{idx}", "touched": touched, "hit": hit})

    speedup = round(n / max(1, ops), 2)
    return {
        "structure": st,
        "size_n": n,
        "lookup_mode": lmode,
        "ops_count": ops,
        "big_o_label": big_o,
        "memory_contiguous": contiguous,
        "slots": slots,
        "speedup_vs_scan": speedup,
        "summary": (
            f"{st.replace('_', ' ').title()} ({lmode}, N={n}): {ops} op(s) [{big_o}], "
            f"{speedup}x vs linear scan ({'contiguous' if contiguous else 'bucket/pointer'} memory)."
        ),
    }
