import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateBooleanBranch,
  evaluateCallStack,
  evaluateCollectionOps,
  evaluateExecutionTrace,
} from "../src/factories/coding/codingMath";

describe("coding simulation kernels", () => {
  it("Execution trace tracks sequential loops, alias mutation & .copy() isolation", () => {
    const sum = evaluateExecutionTrace({ programId: "sum_loop", nValue: 5, stepLimit: 24 });
    assert.equal(sum.final_vars.total, 15);
    assert.equal(sum.hit_limit, false);

    const alias = evaluateExecutionTrace({ programId: "alias_mutation", nValue: 5, stepLimit: 24 });
    assert.ok(String(alias.final_vars.b).includes("50"));
    assert.ok(String(alias.final_vars.copy_c).includes("99"));

    const bin = evaluateExecutionTrace({ programId: "binary_halving", nValue: 8, stepLimit: 24 });
    assert.equal(bin.final_vars.x, 0);
  });

  it("Call stack handles factorial unwind, Stack Overflow on missing base case & Fibonacci memoization", () => {
    const fact = evaluateCallStack({ mode: "factorial", nArg: 5, memoize: false });
    assert.equal(fact.result, 120);
    assert.equal(fact.max_depth, 5);
    assert.equal(fact.overflowed, false);

    const ov = evaluateCallStack({ mode: "countdown_bug", nArg: 5, memoize: false });
    assert.equal(ov.overflowed, true);
    assert.equal(ov.result, null);

    const fibRaw = evaluateCallStack({ mode: "fibonacci", nArg: 6, memoize: false });
    const fibMemo = evaluateCallStack({ mode: "fibonacci", nArg: 6, memoize: true });
    assert.equal(fibRaw.result, 8);
    assert.equal(fibMemo.result, 8);
    assert.ok(fibMemo.total_calls < fibRaw.total_calls);
  });

  it("Boolean short-circuit & De Morgan engine skips unsafe/trailing checks cleanly", () => {
    const guard = evaluateBooleanBranch({ opMode: "and_guard", condA: false, condB: true, condC: true });
    assert.equal(guard.result_bool, false);
    assert.equal(guard.short_circuited, true);
    assert.equal(guard.skipped_nodes.length, 1);

    const cache = evaluateBooleanBranch({ opMode: "or_fallback", condA: true, condB: false, condC: true });
    assert.equal(cache.result_bool, true);
    assert.equal(cache.short_circuited, true);

    const dm = evaluateBooleanBranch({ opMode: "demorgan_not", condA: true, condB: false, condC: true });
    assert.equal(dm.result_bool, true);
  });

  it("Collection Big-O engine contrasts Array O(1) index & HashMap O(1) lookup vs O(n) shifts", () => {
    const hm = evaluateCollectionOps({ structure: "hashmap", sizeN: 32, lookupMode: "key_lookup" });
    assert.equal(hm.ops_count, 1);
    assert.equal(hm.speedup_vs_scan, 32);

    const shift = evaluateCollectionOps({ structure: "array", sizeN: 32, lookupMode: "insert_front" });
    assert.equal(shift.ops_count, 32);
    assert.equal(shift.memory_contiguous, true);

    const ll = evaluateCollectionOps({ structure: "linked_list", sizeN: 32, lookupMode: "insert_front" });
    assert.equal(ll.ops_count, 1);
    assert.equal(ll.memory_contiguous, false);
  });
});
