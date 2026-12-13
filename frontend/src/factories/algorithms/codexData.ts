import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { AlgorithmsLabAction } from "../../core/types";

export const ALGORITHMS_CODEX_CHAPTERS: CodexChapter<AlgorithmsLabAction>[] = [
  {
    id: "algo-ch-1",
    unitId: "algo1-bigo",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Asymptotic Scaling Curves & Big-O Intuition",
    subtitle: "Why Exponents Beat Hardware Clock Speeds Every Single Time",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Suppose an `O(N²)` algorithm runs `10× faster` per loop than an `O(N log N)` alternative at `N = 100`. Why does the 'slower' algorithm lap the fast one cleanly by `N = 10,000`?",
    keyTakeaway:
      "Hardware clock multipliers only shift a curve vertically; the scaling exponent (`log N`, `N`, `N log N`, `N²`, `2ⁿ`) bends its slope upward. Spot nested loops (`N²`) and combinatorial branching (`2ⁿ`) immediately!",
    labId: "algo-lab-1",
    labTitle: "Lab 1: Big-O Race",
    featuredDemoId: "algo-bigo-wall",
    featuredDemoLabel: "Race Big-O Growth Curves",
    sections: [
      {
        id: "algo1-curves",
        heading: "1. Reading Scaling Shapes Visually",
        body: "- **`O(1)` & `O(log N)`:** Practically flat! Searching a billion sorted items takes `~30` steps.\n- **`O(N log N)`:** The sweet spot for sorting (`Merge`/`Quick`) and balanced divide-and-conquer.\n- **`O(N²)` & `O(2ⁿ)`:** Fine on 50 items—catastrophic past 100k or recursion trees!",
        callout: {
          kind: "myth",
          title: "The Fast-CPU Illusion",
          body: "Buying a CPU twice as fast lets an `O(2ⁿ)` solver handle literally ONE more item (`n -> n + 1`), whereas algorithmic switching solves 10,000× larger inputs!",
        },
        links: [
          { label: "Race Big-O Growth Curves Live", description: "Sweep N from 4 to 128 on logarithmic vs linear charts", kind: "sandbox", action: { tab: "bigo-lab" } },
        ],
      },
    ],
  },
  {
    id: "algo-ch-2",
    unitId: "algo2-hashing",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Arrays, Hash Tables & Space-Time Tradeoffs",
    subtitle: "Paying O(N) RAM for Instant O(1) Equality Lookups",
    accent: "#3b82f6",
    readMinutes: 5,
    hook: "Finding whether any two users share a birthday across 100,000 accounts takes 5 billion pairwise checks naively—or 100,000 instant hash lookups in Python/C++!",
    keyTakeaway:
      "A Hash Table turns keys directly into bucket offsets via `hash(key) % buckets`, giving amortized `O(1)` membership and complement lookups—when sorted order isn't needed.",
    labId: "algo-lab-2",
    labTitle: "Lab 2: Hash Buckets",
    sections: [
      {
        id: "algo2-hash",
        heading: "1. Direct Dispatch vs. Resizing Collisions",
        body: "- **Load Factor `α = count / buckets`:** Resizing buckets at `~0.75` preserves short collision chains.\n- **Exact vs. Range:** Hash maps crush equality lookups (`seen[target - x]`), while sorted arrays/trees win `< / >=` range scans.",
        callout: {
          kind: "rule",
          title: "Spot Two-Sum Everywhere",
          body: "Whenever you see a nested `for j in i+1..N` checking `matches(a[i], a[j])`, ask immediately: can a Set or Dict answer `matches` in one `O(1)` pass?",
        },
        links: [
          { label: "Test Hash vs Binary vs Linear Probes", description: "Compare lookup step counts side by side", kind: "sandbox", action: { tab: "search-sort-lab" } },
        ],
      },
    ],
  },
  {
    id: "algo-ch-3",
    unitId: "algo3-twoptr",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Binary Search, Sliding Windows & Monotonicity",
    subtitle: "Halving Sorted Ranges & Reusing Overlapping State",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Guess any number from 1 to 1,000,000,000 and I can nail it in at most **30 yes/no guesses**—zero brute forcing required!",
    keyTakeaway:
      "Whenever a range or feasibility question moves monotonically (`False..False..True..True`), checking `mid` chops half the universe away cleanly (`O(log N)`).",
    labId: "algo-lab-3",
    labTitle: "Lab 3: Binary Halving",
    featuredDemoId: "algo-binary-probe",
    featuredDemoLabel: "Step Binary Search Halving",
    sections: [
      {
        id: "algo3-bisect",
        heading: "1. Invariants & Overlapping Windows",
        body: "- **Safe Midpoint:** `lo + (hi - lo) // 2` stops 32-bit overflow cleanly.\n- **Sliding Windows:** Maintain running window state (`+= right`, `-= left`) so contiguous intervals finish in one `O(N)` pass.",
        callout: {
          kind: "analogy",
          title: "Ripping a Phonebook Cleanly",
          body: "Opening strictly in the middle eliminates half on probe 1, three-quarters on probe 2, leaving `1 / 2³⁰ < 10⁻⁹` in 30 flips!",
        },
        links: [
          { label: "Step Binary Search Live", description: "Trace exact midpoint probes and speedup", kind: "sandbox", action: { tab: "search-sort-lab" } },
        ],
      },
    ],
  },
  {
    id: "algo-ch-4",
    unitId: "algo4-sorting",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "Merge Sort, Quick Sort & the O(N log N) Ceiling",
    subtitle: "Why Recursive Splitting Unlocks Million-Row Speed",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "Shuffling a 52-card deck spans more permutations than atoms on Earth (`52!`), yet sorting `N` arbitrary items strictly tops out at **`log₂(N!) ≈ N log₂ N`** comparisons.",
    keyTakeaway:
      "Merge Sort guarantees `O(N log N)` worst-case and equal-key stability via `log2 N` tree merges; Quick Sort runs faster in L1 cache once randomized pivots avoid worst-case sorted skew.",
    labId: "algo-lab-4",
    labTitle: "Lab 4: Divide & Conquer",
    sections: [
      {
        id: "algo4-sorts",
        heading: "1. Decision Trees & Cache Tradeoffs",
        body: "- **Merge Sort:** Predictable `O(N log N)`, preserves tie stability, needs `O(N)` scratch array.\n- **Quick Sort (Randomized):** In-place sequential scanning loves CPU cache lines (`Systems`), pairing neatly with heap fallback (`Introsort`).",
        callout: {
          kind: "rule",
          title: "Sorting Unlocks Binary Search",
          body: "Paying `O(N log N)` once to sort lets thousands of future queries answer at `O(log N)` cost cleanly.",
        },
        links: [
          { label: "Compare N log N vs N² Curves", description: "See split-level depth advantage in Big-O Lab", kind: "sandbox", action: { tab: "bigo-lab" } },
        ],
      },
    ],
  },
  {
    id: "algo-ch-5",
    unitId: "algo5-graphs",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Graphs, BFS Shortest Hops, DFS & DAG Ordering",
    subtitle: "Queues for Distance Rings, Stacks for Depth & Dependency Graphs",
    accent: "#8b5cf6",
    readMinutes: 6,
    hook: "CogWorks' own 26-subject Learning Map is literally a **Directed Acyclic Graph (DAG)**—ensuring foundation courses unlock cleanly before upper capstones without circular loops!",
    keyTakeaway:
      "`BFS` FIFO queues ripple outward in minimum unweighted hop layers; `DFS` explores full depth for cycles and backtracking—always tracking a `visited` set (`O(V + E)`).",
    labId: "algo-lab-5",
    labTitle: "Lab 5: Graph Traversal",
    sections: [
      {
        id: "algo5-dfsbfs",
        heading: "1. Choosing Queue vs. Stack Traversal",
        body: "- **BFS (Queue):** Minimum hops in social networks, unweighted shortest paths, word ladders.\n- **DFS (Stack / Recursion):** Dependency scheduling (`Topological Sort`), connected islands, maze permutations.",
        callout: {
          kind: "analogy",
          title: "Pond Ripples vs. Cave Spelunking",
          body: "BFS spreads smoothly like ripples on a pond reaching all 1-step neighbors first; DFS walks straight down a single tunnel until hitting bedrock, then backtracks.",
        },
        links: [
          { label: "Inspect Recursion Tree Depth", description: "Visualize recursive stack calls in Tree/DP Lab", kind: "sandbox", action: { tab: "dp-tree-lab" } },
        ],
      },
    ],
  },
  {
    id: "algo-ch-6",
    unitId: "algo6-dp",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Recursion Trees & Dynamic Programming Memoization",
    subtitle: "Remembering Past Subproblems So Exponential Branches Collapse Into Linear Passes",
    accent: "#ec4899",
    readMinutes: 6,
    hook: "Computing `fib(30)` naively executes **over 2.6 million recursive calls** recalculating `fib(3)` hundreds of thousands of times—yet adding ONE memo dictionary drops that straight down to **59 calls**!",
    keyTakeaway:
      "**Dynamic Programming = Recurrence + Memory Cache**. Identify overlapping subtrees, store each solved state key ONCE (`memo[state]`), or fill a bottom-up array sequentially.",
    labId: "algo-lab-6",
    labTitle: "Lab 6: Memoization Tree",
    featuredDemoId: "algo-dp-memo",
    featuredDemoLabel: "Collapse Fibonacci Call Tree",
    sections: [
      {
        id: "algo6-memo",
        heading: "1. Pruning Redundant Branches",
        body: "- **Top-Down Memo:** Wrap recursive steps cleanly in a cache (`@lru_cache` / dict).\n- **Bottom-Up Table:** Build answers cleanly from `dp[0]` onward (`O(N)` or rolling `O(1)` variables).",
        callout: {
          kind: "myth",
          title: "DP Isn't Black Magic Equations",
          body: "Write the clean brute-force recursive decision first, spot repeated subproblem coordinates (`i, cap`), and cache them!",
        },
        links: [
          { label: "Collapse Recursion Trees Live", description: "Toggle Memo Cache on/off to prune exponential subtrees", kind: "sandbox", action: { tab: "dp-tree-lab" } },
        ],
      },
    ],
  },
];
