import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { CodingLabAction } from "../../core/types";

export const CODING_CODEX_CHAPTERS: CodexChapter<CodingLabAction>[] = [
  {
    id: "code-ch1-vars",
    unitId: "code1-variables-state",
    chapterNum: 1,
    code: "Unit 1 · Variables, State & Aliasing",
    title: "Temporal Assignment, Heap Arrows & Why b = a Shares Mutations",
    subtitle: "Reading Code Over Time Instead of Static Math Equations",
    accent: "#10b981",
    readMinutes: 6,
    hook: "In algebra, x = x + 1 is absurd. In code, assignments execute in time—and copying a list variable `b = a` only copies a pointer arrow!",
    keyTakeaway:
      "Mutable collections live on the **heap** (`@ref1`); aliasing binds two names to one address, whereas `.copy()` allocates an independent `@ref2` container.",
    featuredDemoId: "coding-exec",
    featuredDemoLabel: "Expose the Shared Reference Trap",
    labId: "code-lab-1",
    labTitle: "Lab 1: State Traces & The Shared Reference Alias Trap",
    sections: [
      {
        id: "code-1-alias",
        heading: "1. Aliasing vs Shallow Copy Isolation",
        body: "When `a[0] = 50` updates a heap array, every alias (`b = a`) reflects `50` instantly until `c = a.copy()` forks fresh storage.",
        links: [
          {
            label: "Launch Execution Trace Lab",
            description: "Step line-by-line through accumulator loops vs heap aliases",
            kind: "sandbox",
            action: { tab: "exec-lab", execPreset: "alias_ref_trap" },
          },
        ],
      },
    ],
  },
  {
    id: "code-ch2-logic",
    unitId: "code2-control-flow",
    chapterNum: 2,
    code: "Unit 2 · Short-Circuit Control Flow",
    title: "Left-to-Right Short-Circuit Guards & De Morgan's Laws",
    subtitle: "Using `A && B` for Null Safety & `A || B` for Fast Cache Returns",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Swapping the two halves of `user != null && user.is_admin` turns safe access control into a fatal crash!",
    keyTakeaway:
      "Short-circuit evaluation stops left-to-right as soon as truth is certain (`False && ... = False`, `True || ... = True`), while **De Morgan** turns `!(A && B)` cleanly into `!A || !B`.",
    featuredDemoId: "coding-logic",
    featuredDemoLabel: "Test Short-Circuit Guards Live",
    labId: "code-lab-2",
    labTitle: "Lab 2: Short-Circuit Guards & De Morgan Logic Flips",
    sections: [
      {
        id: "code-2-guards",
        heading: "1. Guard Order & Exclusive elif Ladders",
        body: "Notice in `if / elif / else` chains, the first matching branch short-circuits all trailing clauses completely.",
        links: [
          {
            label: "Launch Boolean Logic Lab",
            description: "Inspect skipped expressions & De Morgan flips interactively",
            kind: "sandbox",
            action: { tab: "logic-lab", logicPreset: "null_guard_safe" },
          },
        ],
      },
    ],
  },
  {
    id: "code-ch3-stack",
    unitId: "code3-functions-stack",
    chapterNum: 3,
    code: "Unit 3 · Functions & Call Stack",
    title: "LIFO Stack Frames, Parameter Isolation & Unwinding Returns",
    subtitle: "How Nested Calls Keep Local Variables Completely Separate in RAM",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Every `fact(5)` call allocates a separate parameter box for `k`—otherwise `fact(4)` would clobber `fact(5)` mid-flight!",
    keyTakeaway:
      "Each call pushes a **LIFO stack frame** with private local variables and return address; answers only assemble as base cases return cleanly upward.",
    featuredDemoId: "coding-stack",
    featuredDemoLabel: "Inspect fact(5) Frame Unwinding",
    labId: "code-lab-3",
    labTitle: "Lab 3: Pushing & Unwinding Local Stack Frames",
    sections: [
      {
        id: "code-3-frames",
        heading: "1. Frame Depth vs O(log n) Binary Splits",
        body: "Linear recursion stacks $n$ frames, whereas halving problems (`pow2(n//2)`) stacks only $\\lceil\\log_2 n\\rceil$ frames.",
        links: [
          {
            label: "Launch Call Stack Visualizer",
            description: "Watch stack depth push down and return values unwind",
            kind: "sandbox",
            action: { tab: "stack-lab", stackPreset: "fact_5_unwind" },
          },
        ],
      },
    ],
  },
  {
    id: "code-ch4-recursion",
    unitId: "code4-recursion-base",
    chapterNum: 4,
    code: "Unit 4 · Recursion & Memoization",
    title: "Escaping Stack Overflow & Rescuing O(2ⁿ) Trees With Memoization",
    subtitle: "Mandatory Base Cases + Caching Repeated Subtree Calls",
    accent: "#a855f7",
    readMinutes: 6,
    hook: "Flipping a 3-line cache ON slashes `fib(6)` from 25 nested calls down to 11—and saves `fib(40)` from billions down to 40!",
    keyTakeaway:
      "Recursion needs a reachable **base case** AND shrinking arguments; **memoization** caches solved arguments so overlapping subtrees become $O(1)$ hits.",
    featuredDemoId: "coding-stack",
    featuredDemoLabel: "Compare Naive vs Memoized fib(6)",
    labId: "code-lab-4",
    labTitle: "Lab 4: Stack Overflow Crashes & Memoization Cache Wins",
    sections: [
      {
        id: "code-4-memo",
        heading: "1. Missing Base Case vs Memo Cache Hits",
        body: "Try running `countdown_bug` to watch stack depth run past 0 until overflow cap, then compare `fib(6)` with memoization OFF vs ON.",
        links: [
          {
            label: "Compare Naive vs Memoized Fib(6)",
            description: "See cache hits prune exponential branching live",
            kind: "sandbox",
            action: { tab: "stack-lab", stackPreset: "fib_memo_cached" },
          },
        ],
      },
    ],
  },
  {
    id: "code-ch5-collections",
    unitId: "code5-data-collections",
    chapterNum: 5,
    code: "Unit 5 · Collections & Big-O Memory",
    title: "Contiguous Arrays vs. Linked Pointer Splices vs. Hash Buckets",
    subtitle: "Why Random Index Read is O(1), Array Prepend is O(n) & Hash Lookups Beat Scans 32x+",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Replacing a nested list scan with a hash set is often a 1-line refactor that turns a sluggish 10-second loop into 3 milliseconds!",
    keyTakeaway:
      "Arrays win on **O(1) stride indexing** `base + i*w`, linked lists win on **O(1) head splices**, and hash tables turn key search cleanly from **O(n)** to **O(1)**.",
    featuredDemoId: "coding-collections",
    featuredDemoLabel: "Benchmark Arrays vs Linked vs HashMap",
    labId: "code-lab-5",
    labTitle: "Lab 5: Array Index vs Front Shift vs Hashmap Bucket Lookups",
    sections: [
      {
        id: "code-5-tradeoffs",
        heading: "1. Picking the Right Container for the Operation",
        body: "Array front insertion slides $N$ slots right (`insert(0)`), whereas hash keys hash straight to a single bucket slot.",
        links: [
          {
            label: "Open Data Collections Lab",
            description: "Compare touched memory slots across Array, Linked List & HashMap",
            kind: "sandbox",
            action: { tab: "collections-lab", collectionsPreset: "hash_o1_key" },
          },
        ],
      },
    ],
  },
  {
    id: "code-ch6-debugging",
    unitId: "code6-bugs-testing",
    chapterNum: 6,
    code: "Unit 6 · Debugging & Boundary Cases",
    title: "Fencepost Bounds, Loop Termination Variants & Edge-Case Tests",
    subtitle: "Systematic Trace Hypothesis Over Random Edits",
    accent: "#f43f5e",
    readMinutes: 6,
    hook: "Nearly every rookie crash hides at `idx == len(arr)`, empty input `[]`, or a `while` loop whose counter stalls!",
    keyTakeaway:
      "Verify valid indices `0..N-1`, prove each `while` loop makes strict positive progress toward exit (`x //= 2`), and test `[]`, `[x]` & boundaries immediately.",
    featuredDemoId: "coding-exec",
    featuredDemoLabel: "Trace Binary Halving Termination",
    labId: "code-lab-6",
    labTitle: "Lab 6: Loop Boundaries, Step Caps & Filter Predicates",
    sections: [
      {
        id: "code-6-variants",
        heading: "1. Loop Termination & Boundary Traces",
        body: "Step through `binary_halving` cleanly to see why integer floor division always reaches 0 in $\\lfloor\\log_2 x\\rfloor + 1$ steps.",
        links: [
          {
            label: "Step Binary Halving Trace",
            description: "Watch x //= 2 converge strictly to 0 without infinite loops",
            kind: "sandbox",
            action: { tab: "exec-lab", execPreset: "binary_shrink" },
          },
        ],
      },
    ],
  },
];
