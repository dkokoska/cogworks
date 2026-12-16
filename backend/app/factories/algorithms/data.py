"""Curriculum, 18-step labs, 12 quizzes, 6 rubrics, atlas, glossary, and 24 SRS cards for Algorithms & Data Structures."""

from __future__ import annotations

from typing import Any

ALGORITHMS_UNITS: list[dict[str, Any]] = [
    {
        "id": "algo1-bigo",
        "code": "Unit 1",
        "title": "Asymptotic Scaling Curves & Big-O Intuition",
        "subtitle": "Why `N log N` Scales Effortlessly While `N²` & `2ⁿ` Hit Brick Walls",
        "description": "See exact step counts diverge visually from `N = 4` to `N = 1000` so complexity classes stop being memorization and become instant curve instincts.",
        "accent": "#06b6d4",
        "key_concepts": ["O(1) Constant", "O(log N) Halving", "O(N log N) Linearithmic", "Combinatorial 2ⁿ Wall"],
        "duration_min": 20,
    },
    {
        "id": "algo2-hashing",
        "code": "Unit 2",
        "title": "Arrays, Hash Tables & Memory Tradeoffs",
        "subtitle": "Trading Tiny Extra Space For Instant `O(1)` Key Lookup & Counting",
        "description": "Learn why Hash Maps eliminate nested `O(N²)` pair scans in Python/C++ dictionaries—and when collisions shrink performance.",
        "accent": "#3b82f6",
        "key_concepts": ["Hash Function Dispatch", "Load Factor & Buckets", "Two-Sum Space/Time Tradeoff", "Contiguous Array Indexing"],
        "duration_min": 22,
    },
    {
        "id": "algo3-twoptr",
        "code": "Unit 3",
        "title": "Binary Search, Sliding Windows & Two Pointers",
        "subtitle": "Halving Sorted Ranges & Reusing Overlapping Window Work",
        "description": "Watch Binary Search prune half the array on every single probe (`1 billion -> 30 steps`) and convert brute-force windows into single linear passes.",
        "accent": "#10b981",
        "key_concepts": ["Midpoint Invariants", "Sorted Search Space", "Sliding Window State", "Monotonic Feasibility"],
        "duration_min": 22,
    },
    {
        "id": "algo4-sorting",
        "code": "Unit 4",
        "title": "Divide & Conquer Sorting: Merge Sort vs. Quick Sort",
        "subtitle": "Why Comparison Sorting Cannot Beat `O(N log N)` Information Bounds",
        "description": "Follow tree splitting, pivot partitioning, and stability guarantees behind sorting millions of rows smoothly.",
        "accent": "#f59e0b",
        "key_concepts": ["Split-and-Merge Trees", "Partition Pivot Balance", "Comparison `N log N` Ceiling", "Stable Ordering"],
        "duration_min": 22,
    },
    {
        "id": "algo5-graphs",
        "code": "Unit 5",
        "title": "Trees, Graphs, BFS Layers & DFS Backtracking",
        "subtitle": "Modeling Dependencies, Shortest Hop Paths & Cycle Safety",
        "description": "Contrast FIFO queue level waves (`BFS`) against stack depth exploration (`DFS`) plus topological DAG ordering.",
        "accent": "#8b5cf6",
        "key_concepts": ["Adjacency Lists", "BFS Shortest Unweighted Path", "DFS Cycle / Backtracking", "Topological Sort (DAGs)"],
        "duration_min": 24,
    },
    {
        "id": "algo6-dp",
        "code": "Unit 6",
        "title": "Recursion Trees & Dynamic Programming Memoization",
        "subtitle": "Remembering Past Subproblems So Exponential Branches Collapse Into Linear Passes",
        "description": "Compare branching duplicate `fib(n)` trees live against memoization caching—making DP feel completely natural rather than magic.",
        "accent": "#ec4899",
        "key_concepts": ["Overlapping Subproblems", "Top-Down Memo Cache", "Bottom-Up Table Fill", "0/1 Knapsack Choice State"],
        "duration_min": 24,
    },
]

ALGORITHMS_LABS: list[dict[str, Any]] = [
    {
        "id": "algo-lab-1",
        "unit_id": "algo1-bigo",
        "title": "Lab 1: Racing Growth Curves From N=8 to N=128",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "See exact operation counts diverge across O(1), O(log N), O(N log N), O(N²), and O(2^N).",
        "steps": [
            {"id": "algo-l1-s1", "title": "Read Codex Ch. 1", "instruction": "Read why constants drop off at large N cleanly.", "intuition": "Doubling N doubles linear runtime cleanly, quadruples quadratic N², yet adds only 1 step to log2 N!", "takeaway": "Scaling exponent dominates hardware speed.", "action": {"tab": "codex", "codexUnitId": "algo1-bigo"}},
            {"id": "algo-l1-s2", "title": "Race Big-O Curves Live", "instruction": "Open Big-O Growth Lab and push N past 20 cleanly.", "intuition": "Notice O(2^n) explodes off the chart while O(log n) barely climbs past zero.", "takeaway": "Exponential algorithms die early even on fast CPUs.", "action": {"tab": "bigo-lab"}},
            {"id": "algo-l1-s3", "title": "Lock Complexity Drills", "instruction": "Complete Unit 1 questions in Proving Grounds.", "intuition": "Every nested `for j in range(i)` pair scan signals quadratic O(N²).", "takeaway": "Identify loops & halving factors visually.", "action": {"tab": "drills", "unitId": "algo1-bigo"}},
        ],
    },
    {
        "id": "algo-lab-2",
        "unit_id": "algo2-hashing",
        "title": "Lab 2: Trading Space for O(1) Hash Lookup",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Compare hash bucket dispatch against full scans & inspect load factor collisions.",
        "steps": [
            {"id": "algo-l2-s1", "title": "Read Ch. 2 Hash Maps", "instruction": "Study hash bucket mapping and amortized O(1).", "intuition": "A Hash Map computes array offset directly from key bytes instead of hunting through neighbors.", "takeaway": "Extra memory converts O(N²) matches into O(N).", "action": {"tab": "codex", "codexUnitId": "algo2-hashing"}},
            {"id": "algo-l2-s2", "title": "Probe Hash Buckets", "instruction": "Compare Linear vs Binary vs Hash Lookup in Search Lab.", "intuition": "Even unsorted data resolves in 1 direct hash bucket check!", "takeaway": "Sorting helps range queries; Hashing wins exact equality.", "action": {"tab": "search-sort-lab"}},
            {"id": "algo-l2-s3", "title": "Check Atlas Patterns", "instruction": "Inspect the Data Structure Pattern table in Atlas.", "intuition": "Dictionaries pair seamlessly with sets for instant duplicate checks.", "takeaway": "Pick structures around your dominant query.", "action": {"tab": "atlas", "atlasSection": "patterns"}},
        ],
    },
    {
        "id": "algo-lab-3",
        "unit_id": "algo3-twoptr",
        "title": "Lab 3: Binary Search Halving & Windows",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Step midpoint halving probes until binary search finds keys in logarithmic time.",
        "steps": [
            {"id": "algo-l3-s1", "title": "Read Ch. 3 Halving", "instruction": "Review why sorted invariants eliminate half every check.", "intuition": "Each comparison eliminates everything strictly left or right—no element revisited.", "takeaway": "1 billion items need at most 30 binary probes.", "action": {"tab": "codex", "codexUnitId": "algo3-twoptr"}},
            {"id": "algo-l3-s2", "title": "Step Search Probes Live", "instruction": "Move the target index inside Search & Hash Lab.", "intuition": "Watch `[lo, hi]` squeeze in half repeatedly on every midpoint step.", "takeaway": "Always preserve sorted monotonicity.", "action": {"tab": "search-sort-lab"}},
            {"id": "algo-l3-s3", "title": "Drill Search Cases", "instruction": "Answer Unit 3 questions cleanly.", "intuition": "Sliding windows avoid resetting inner loops on contiguous intervals.", "takeaway": "Reuse overlapping boundary state.", "action": {"tab": "drills", "unitId": "algo3-twoptr"}},
        ],
    },
    {
        "id": "algo-lab-4",
        "unit_id": "algo4-sorting",
        "title": "Lab 4: Divide & Conquer Log-N Depth",
        "difficulty": "Core",
        "duration_min": 16,
        "goal": "Connect O(log N) split levels × O(N) merge cost into O(N log N) sorting bounds.",
        "steps": [
            {"id": "algo-l4-s1", "title": "Read Ch. 4 Sorting", "instruction": "Compare Merge Sort vs Quick Sort pivot risks.", "intuition": "Halving takes `log2 N` levels, and each level touches `N` items once -> `N log N`.", "takeaway": "Randomized pivots guard Quick Sort from worst-case O(N²).", "action": {"tab": "codex", "codexUnitId": "algo4-sorting"}},
            {"id": "algo-l4-s2", "title": "Inspect O(N log N) Curve", "instruction": "Compare N log N vs N² in Big-O Race Lab.", "intuition": "Notice N log N runs almost flat next to quadratic N² past N = 64.", "takeaway": "O(N log N) unlocks sorting millions of records cleanly.", "action": {"tab": "bigo-lab"}},
            {"id": "algo-l4-s3", "title": "Review Complexity Table", "instruction": "Check Time/Space bounds inside Atlas.", "intuition": "Merge Sort uses O(N) auxiliary buffer while Heapsort stays O(1) extra space.", "takeaway": "Memory & stability guide production sort choices.", "action": {"tab": "atlas", "atlasSection": "complexity"}},
        ],
    },
    {
        "id": "algo-lab-5",
        "unit_id": "algo5-graphs",
        "title": "Lab 5: BFS Waves, DFS & Dependency DAGs",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Distinguish Breadth-First hop layers from Depth-First backtracking & DAG ordering.",
        "steps": [
            {"id": "algo-l5-s1", "title": "Read Ch. 5 Graphs", "instruction": "Compare Queue BFS vs Stack DFS cleanly.", "intuition": "Queues expand outward in equal hop rings; Stacks dive deep until blocked.", "takeaway": "Add `visited` sets so graph cycles never infinite-loop.", "action": {"tab": "codex", "codexUnitId": "algo5-graphs"}},
            {"id": "algo-l5-s2", "title": "Trace Call Tree Depth", "instruction": "Inspect recursive call expansion in Recursion/DP Lab.", "intuition": "Every DFS explores one entire branch before popping back up the call stack.", "takeaway": "DFS powers backtracking puzzles & topological builds.", "action": {"tab": "dp-tree-lab"}},
            {"id": "algo-l5-s3", "title": "Bridge to UE5 AI", "instruction": "Complete Unit 5 Graph drills in Proving Grounds.", "intuition": "CogWorks' own Learning Map is a dependency DAG!", "takeaway": "DAGs order prerequisite builds safely.", "action": {"tab": "drills", "unitId": "algo5-graphs"}},
        ],
    },
    {
        "id": "algo-lab-6",
        "unit_id": "algo6-dp",
        "title": "Lab 6: Collapsing Call Trees With Memoization",
        "difficulty": "Stretch",
        "duration_min": 18,
        "goal": "Toggle Memoization inside the recursion call tree and see O(2^N) crash straight down to O(N).",
        "steps": [
            {"id": "algo-l6-s1", "title": "Read Ch. 6 DP Memo", "instruction": "Read why identical subproblems waste exponential CPU.", "intuition": "Naive Fibonacci computes `fib(3)` dozens of times instead of storing it once.", "takeaway": "DP = Recursion + Cache (or Bottom-Up Table).", "action": {"tab": "codex", "codexUnitId": "algo6-dp"}},
            {"id": "algo-l6-s2", "title": "Toggle Memoization Tree", "instruction": "Flip Memoization Cache ON inside DP Recursion Lab.", "intuition": "Watch redundant exponential subtrees prune straight into cached green hits!", "takeaway": "Memoization turns infeasible searches instant.", "action": {"tab": "dp-tree-lab"}},
            {"id": "algo-l6-s3", "title": "Verify Mastery Rubric", "instruction": "Answer DP & Memoization drills cleanly.", "intuition": "Identify the minimal state parameters (`index`, `remaining_cap`) defining unique subproblems.", "takeaway": "State reuse cleanly cracks hard optimization tasks.", "action": {"tab": "drills", "unitId": "algo6-dp"}},
        ],
    },
]

ALGORITHMS_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "algo-q1", "unit_id": "algo1-bigo", "question": "Doubling input size `N` quadruples runtime on one server and only adds 1 constant check on another. Which complexities describe them?", "options": ["`O(N²)` and `O(log N)` cleanly!", "`O(N)` and `O(1)`", "`O(2ⁿ)` and `O(N)`", "`O(N log N)` and `O(N²)`"], "correct_index": 0, "explanation": "`(2N)² = 4N²` quadruples time, whereas `log2(2N) = log2(N) + 1` adds a single halving step!"},
    {"id": "algo-q2", "unit_id": "algo1-bigo", "question": "Why does Big-O ignore constant multipliers like `3N` vs `0.5N` when analyzing scale behavior?", "options": ["Because at large `N`, asymptotic curve family (`N` vs `N²` vs `2ⁿ`) overwhelms constant hardware factors completely", "Because CPUs run constants infinitely fast", "Because arrays ignore RAM cache lines", "Because constants only affect recursion"], "correct_index": 0, "explanation": "Big-O isolates growth rate shape as `N` scales arbitrarily large; cache locality & constants still matter within the same class."},
    {"id": "algo-q3", "unit_id": "algo2-hashing", "question": "How does a Hash Map solve `Two Sum` (find two numbers adding to target) in `O(N)` instead of brute-force nested loops `O(N²)`?", "options": ["Stores seen values in a hash set/dict so each item checks `target - x` in `O(1)` average time", "Sorts numbers in constant time", "Compresses keys onto GPU", "Splits array recursively in 4"], "correct_index": 0, "explanation": "Trading `O(N)` memory for a hash lookup eliminates the inner scan loop cleanly."},
    {"id": "algo-q4", "unit_id": "algo2-hashing", "question": "When a hash table's load factor climbs near `1.0` with frequent hash collisions, what happens to lookups?", "options": ["Chains grow long and degrade average lookup cleanly toward `O(N)` until buckets resize/rehash", "Lookups accelerate to `O(0)`", "Keys auto-sort alphabetically", "Binary trees spawn inside cache"], "correct_index": 0, "explanation": "Good hash functions + resizing below load factor ~0.75 keep chains short (`~O(1)` amortized)."},
    {"id": "algo-q5", "unit_id": "algo3-twoptr", "question": "Approximately how many midpoint probes does Binary Search need in the worst case on **1,000,000,000 sorted items**?", "options": ["`~30` comparisons (`2³⁰ > 1 billion`!)", "`500,000,000`", "`1,000`", "`100`"], "correct_index": 0, "explanation": "Because `2¹⁰ ≈ 1,024`, `2³⁰ > 10⁹`—just 30 halvings search a billion records!"},
    {"id": "algo-q6", "unit_id": "algo3-twoptr", "question": "What critical requirement MUST hold before applying standard Binary Search or monotonic Two-Pointers?", "options": ["Elements (or predicate feasibility) must follow monotonic sorted ordering so checking `mid` eliminates half cleanly", "Values must be positive integers only", "List length must equal a prime", "Hash codes must fit in 8 bits"], "correct_index": 0, "explanation": "Without monotonic order, discarding the left/right side could throw away the valid answer."},
    {"id": "algo-q7", "unit_id": "algo4-sorting", "question": "Why can general comparison-based sorting algorithms never beat `O(N log N)` worst/average comparisons?", "options": ["Distinguishing `N!` permutations requires a decision tree at least `log2(N!) = Ω(N log N)` deep", "RAM chips block smaller exponents", "Merge sort owns the patent", "Loops cannot run faster than square roots"], "correct_index": 0, "explanation": "Information-theoretic decision trees prove sorting `N` arbitrary items needs `Ω(N log N)` pairwise comparisons."},
    {"id": "algo-q8", "unit_id": "algo4-sorting", "question": "Why does standard deterministic Quick Sort picking the FIRST element degrade to `O(N²)` on already-sorted arrays?", "options": ["Every pivot puts 0 elements left and N−1 right, turning balanced halving into an `N`-deep skew chain", "It copies arrays twice per loop", "Cache lines reverse direction", "Sorted lists fail equality checks"], "correct_index": 0, "explanation": "Randomizing pivot choice (or median-of-3) restores expected balanced `O(N log N)` partitioning."},
    {"id": "algo-q9", "unit_id": "algo5-graphs", "question": "Which traversal guarantees finding the **fewest-hop shortest path** inside an unweighted network graph?", "options": ["Breadth-First Search (`BFS` FIFO queue expanding wave layers outward)", "Depth-First Search (`DFS` recursion)", "Bubble Sort", "Random Walk"], "correct_index": 0, "explanation": "BFS explores all distance-`k` nodes before touching distance-`k+1`."},
    {"id": "algo-q10", "unit_id": "algo5-graphs", "question": "Why does Topological Sort (ordering prerequisites cleanly like CogWorks' Skill Map) fail whenever a graph has a cycle?", "options": ["Circular dependencies (`A needs B` and `B needs A`) leave zero valid starting node cleanly", "BFS queues overflow RAM", "Edges lack weights", "Binary heaps break symmetry"], "correct_index": 0, "explanation": "Topological ordering strictly requires a **Directed Acyclic Graph (DAG)**."},
    {"id": "algo-q11", "unit_id": "algo6-dp", "question": "Naive recursive Fibonacci takes `O(2ⁿ)` calls while Memoized DP takes `O(N)`. What changed?", "options": ["Each unique subproblem `fib(k)` is computed ONCE and cached rather than recomputing identical overlapping subtrees", "Fibonacci stopped calling recursion", "Memoization raises clock speed", "CPUs skip base cases"], "correct_index": 0, "explanation": "Only `N + 1` distinct `k` inputs exist—caching turns exponential tree duplication into linear work."},
    {"id": "algo-q12", "unit_id": "algo6-dp", "question": "Which two signatures signal a problem fits Dynamic Programming nicely rather than pure greedy rules?", "options": ["Optimal substructure + overlapping repeated subproblems", "Random inputs + hash keys", "Unsorted floats + constant lookup", "Sorted bounds + zero memory"], "correct_index": 0, "explanation": "When greedy choices fail and subtrees repeat cleanly, memoization or DP tables reuse solutions cleanly."},
]

ALGORITHMS_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "algo-rub-1", "unit_id": "algo1-bigo", "topic": "Why Constants Yield to Exponents", "prompt": "Server A runs an `O(N²)` search in 1 ms at `N=100`. Server B runs `O(N log N)` cleanly in 5 ms at `N=100`. Predict what happens when traffic jumps 100× to `N=10,000`.", "rubric_criteria": ["Compare quadratic `100² = 10,000×` slowdown (`~10 seconds`) vs linearithmic `~133×` (`~0.66s`)", "Conclude why asymptotic curve order governs large-scale bottlenecks cleanly", "Acknowledge constants matter strictly at tiny N"], "model_answer": "Multiplying N by 100 increases Server A's quadratic work by 100² = 10,000× (~10 seconds), blowing past Server B's ~133× (~0.66s). Small initial constant speedups get crushed rapidly once scaling exponents differ."},
    {"id": "algo-rub-2", "unit_id": "algo2-hashing", "topic": "Hash Table Time-Space Tradeoff", "prompt": "Explain cleanly how investing extra memory into a Hash Set drops finding duplicate emails across 1 million users from hours (`O(N²)`) down to milliseconds (`O(N)`).", "rubric_criteria": ["Contrast nested pairwise comparisons `O(N²)` vs single pass + hash membership `O(1)`", "Describe hash bucket lookup + load-factor resizing intuition", "Identify memory cost (`O(N)` storage) traded away for massive speed gain"], "model_answer": "Checking each user against every earlier user blindly requires ~5×10¹¹ comparisons (`O(N²)`). Instead, hashing each email into an `O(N)` set checks prior existence in ~1 direct bucket lookup, turning hours into milliseconds."},
    {"id": "algo-rub-3", "unit_id": "algo3-twoptr", "topic": "Why Binary Search Beats Brute Force", "prompt": "How can finding a minimum safe server capacity inside an unsorted workload still use Binary Search (`Binary Search on Answer`)?", "rubric_criteria": ["Distinguish sorted input array vs monotonic feasibility predicate (`canHandle(cap)`)", "Note False..False..True..True threshold monotonicity", "Verify logarithmic halving over `[min_cap, max_cap]`"], "model_answer": "Even when raw jobs aren't sorted, feasibility `works(cap)` behaves monotonically (`False` below threshold, `True` everywhere above). Binary searching `[lo, hi]` tests `mid` cleanly and converges in `O(log Range)` checks."},
    {"id": "algo-rub-4", "unit_id": "algo4-sorting", "topic": "Merge Sort Stability & Quick Sort Cache Tradeoffs", "prompt": "Compare why standard library sorts often mix Quick Sort/TimSort styles over textbook naive Quick Sort.", "rubric_criteria": ["Note Quick Sort in-place L1 cache locality vs worst-case `O(N²)` pivot risk", "Note Merge Sort worst-case `O(N log N)` stability vs `O(N)` extra buffer", "Explain hybrid safeguards (median-of-3/introsort or insertion cutoff on small blocks)"], "model_answer": "Naive Quick Sort gets great cache locality but crashes to `O(N²)` on sorted data unless guarded by median pivots or heap fallbacks (Introsort), while TimSort exploits partially sorted real runs with Merge Sort stability."},
    {"id": "algo-rub-5", "unit_id": "algo5-graphs", "topic": "BFS vs DFS & Cycle Guards", "prompt": "Contrast solving shortest maze exit steps (`BFS`) vs checking all valid Sudoku/dependency chains (`DFS`), plus what happens without a `visited` set.", "rubric_criteria": ["Queue BFS explores level-by-level guaranteeing fewest-step exit", "Stack DFS dives deep cleanly for backtracking / cycle detection", "Without `visited`, cyclic graph edges trigger infinite loops"], "model_answer": "BFS expands concentric distance layers using a FIFO queue so the first exit reached is guaranteed shortest. DFS dives down branches cleanly for backtracking or cycle checks—provided a `visited` set blocks cyclic revisiting."},
    {"id": "algo-rub-6", "unit_id": "algo6-dp", "topic": "Turning Exponential Recursion Into Dynamic Programming", "prompt": "Explain step-by-step how caching intermediate results solves overlapping subproblems cleanly using Fibonacci or shortest grid paths.", "rubric_criteria": ["Identify identical repeated recursive calls across sibling branches", "Show storing `(subproblem_key -> value)` eliminates duplicate work (`memoization`)", "Explain equivalent bottom-up table ordering cleanly"], "model_answer": "Naive recursion branches exponentially because `f(k)` gets recomputed across unrelated paths. Caching `memo[k]` computes each subproblem once cleanly—shrinking complexity directly proportional to the count of unique states."},
]

ALGORITHMS_ATLAS: dict[str, Any] = {
    "patterns": [
        {"concept": "Hash Map Lookup", "spec": "`O(1)` avg lookup · `O(N)` space", "intuition": "Replaces nested `for`-scans when testing membership, counts, or complements."},
        {"concept": "Binary Search / Two Pointers", "spec": "`O(log N)` sorted halving · `O(N)` window", "intuition": "Halves monotonic ranges cleanly or reuses contiguous window totals."},
        {"concept": "BFS vs DFS Graph Sweep", "spec": "`O(V + E)` adjacency traversal", "intuition": "Queue BFS finds shortest unweighted hops; Stack DFS backtracks paths & cycles."},
        {"concept": "DP Memo / Table", "spec": "Unique States × Transition Cost", "intuition": "Caches overlapping recursive calls so no subproblem runs twice."},
    ],
    "complexity": [
        {"concept": "`O(1)` / `O(log N)`", "spec": "N=1,000,000 -> `1` or `~20` steps", "intuition": "Array indexing, hash bucket lookup, and sorted binary halving scale invisibly."},
        {"concept": "`O(N)` / `O(N log N)`", "spec": "N=1,000,000 -> `10⁶` or `2×10⁷` steps", "intuition": "Single linear sweeps, sliding windows, and Merge/Quick sorting handle huge datasets smoothly."},
        {"concept": "`O(N²)` / `O(2ⁿ)`", "spec": "N=100 -> `10⁴` vs `1.26×10³⁰`", "intuition": "Nested pairs slow fast past 10k; exponential search requires pruning or memoization!"},
    ],
    "glossary": [
        {"term": "Big-O Notation", "category": "Unit 1 · Scaling", "definition": "Upper-bound growth class describing how steps scale relative to input size `N` as `N -> ∞`."},
        {"term": "Asymptotic Scaling", "category": "Unit 1 · Scaling", "definition": "Behavior where exponential/polynomial order dominates constant hardware factors at large `N`."},
        {"term": "Time-Space Tradeoff", "category": "Unit 2 · Hashing", "definition": "Spending extra RAM (hash tables, caches, DP arrays) to slash runtime complexity sharply."},
        {"term": "Hash Function", "category": "Unit 2 · Hashing", "definition": "Deterministic mapper turning arbitrary keys cleanly into compact integer bucket indices."},
        {"term": "Load Factor", "category": "Unit 2 · Hashing", "definition": "Ratio `(entries / bucket_slots)` determining collision likelihood and trigger threshold for resizing."},
        {"term": "Amortized `O(1)`", "category": "Unit 2 · Hashing", "definition": "Average cost per operation across long sequences where occasional table doubles balance fast steps."},
        {"term": "Binary Search", "category": "Unit 3 · Search", "definition": "Divide-and-conquer probe halving a sorted or monotonic search interval repeatedly (`O(log N)`)."},
        {"term": "Sliding Window", "category": "Unit 3 · Search", "definition": "Two-pointer subrange reusing sum/count state incrementally across linear array passes."},
        {"term": "Invariant", "category": "Unit 3 · Search", "definition": "Logical property guaranteed true across every iteration step (e.g., target sits strictly inside `[lo, hi]`)."},
        {"term": "Divide & Conquer", "category": "Unit 4 · Sorting", "definition": "Splitting inputs recursively into smaller halves before merging/combining cleanly (`Merge Sort`)."},
        {"term": "Comparison Lower Bound", "category": "Unit 4 · Sorting", "definition": "Proof that pairwise comparison sorting requires at least `Ω(N log N)` steps in worst/avg cases."},
        {"term": "Stable Sort", "category": "Unit 4 · Sorting", "definition": "Sorting rule preserving original relative tie order among elements sharing equal keys."},
        {"term": "Breadth-First Search (BFS)", "category": "Unit 5 · Graphs", "definition": "FIFO queue graph traversal expanding equidistant layers outward—finding shortest unweighted hops."},
        {"term": "Depth-First Search (DFS)", "category": "Unit 5 · Graphs", "definition": "Stack/recursive traversal plunging down branches cleanly for backtracking, components & DAGs."},
        {"term": "DAG (Directed Acyclic Graph)", "category": "Unit 5 · Graphs", "definition": "Directed dependency graph containing zero cycles, enabling valid Topological Sort ordering."},
        {"term": "Backtracking", "category": "Unit 5 · Graphs", "definition": "Exploratory DFS testing candidate choices and undoing dead-end paths cleanly."},
        {"term": "Dynamic Programming (DP)", "category": "Unit 6 · DP", "definition": "Solving problems by breaking them into overlapping subproblems stored once in cache/tables."},
        {"term": "Memoization", "category": "Unit 6 · DP", "definition": "Top-down recursive caching saving computed answers keyed by subproblem parameters."},
        {"term": "Overlapping Subproblems", "category": "Unit 6 · DP", "definition": "Condition where recursive branches repeatedly request identical sub-calculations."},
        {"term": "State Transition", "category": "Unit 6 · DP", "definition": "Recurrence relation expressing DP state `dp[i]` cleanly using smaller solved sub-states."},
    ],
}

ALGORITHMS_SRS_CARDS: list[dict[str, str]] = [
    {"id": "algo-srs-01", "unit_id": "algo1-bigo", "topic": "Curve Growth Ordering", "difficulty": "core", "card_type": "rule", "front": "Order these Big-O classes cleanly from fastest scaling to slowest scaling at large N: `N²`, `log N`, `N log N`, `2ⁿ`, `1`, `N`.", "back": "`O(1) < O(log N) < O(N) < O(N log N) < O(N²) < O(2ⁿ)`!", "hint": "Constant, log, linear, sort, nested, combinatorial.", "formula_or_smiles": "1 < logN < N < NlogN < N^2 < 2^N"},
    {"id": "algo-srs-02", "unit_id": "algo1-bigo", "topic": "Doubling Input Size", "difficulty": "core", "card_type": "formula", "front": "When input `N` doubles (`2N`), compare runtime multipliers for `O(log N)`, `O(N)`, and `O(N²)`.", "back": "`O(log N)` adds `+1` step; `O(N)` multiplies by `2×`; `O(N²)` multiplies by `4×` cleanly!", "hint": "Test N -> 2N.", "formula_or_smiles": "(2N)^2 = 4 N^2"},
    {"id": "algo-srs-03", "unit_id": "algo1-bigo", "topic": "Nested Dependent Loop", "difficulty": "core", "card_type": "concept", "front": "For `i = 0..N` running inner loop `j = i..N`, why is complexity STILL `O(N²)` rather than `O(N)`?", "back": "Total inner steps `N + (N−1) + ... + 1 = N(N+1)/2 ≈ ½N²`—dropping the constant `½` leaves `O(N²)`!", "hint": "Triangle half-square.", "formula_or_smiles": "N(N+1)/2 = O(N^2)"},
    {"id": "algo-srs-04", "unit_id": "algo1-bigo", "topic": "Combinatorial Wall", "difficulty": "core", "card_type": "concept", "front": "Why does an `O(2ⁿ)` brute-force subset solver finish effortlessly at `N = 20` (`~1M`) yet hang past decades at `N = 60`?", "back": "Every single `+1` added item DOUBLES runtime (`2⁶⁰ ≈ 1.15 × 10¹⁸` steps)!", "hint": "+10 items = 1,024x slower.", "formula_or_smiles": "2^60 > 10^18 ops"},
    {"id": "algo-srs-05", "unit_id": "algo2-hashing", "topic": "Hash Table Lookup Speed", "difficulty": "core", "card_type": "concept", "front": "How do Python `dict` / `set` and C++ `unordered_map` find keys in `O(1)` average time without sorting?", "back": "Hashing converts keys directly into array bucket addresses (`hash(k) % size`) for direct index jumps!", "hint": "Direct address compute.", "formula_or_smiles": "idx = hash(key) % cap"},
    {"id": "algo-srs-06", "unit_id": "algo2-hashing", "topic": "Two-Sum Tradeoff", "difficulty": "core", "card_type": "distinction", "front": "What Space-Time tradeoff converts `O(N²)` Two-Sum loops cleanly into `O(N)`?", "back": "Spend `O(N)` memory storing prior elements in a Hash Map so complement lookup `target - x` drops to `O(1)` per item!", "hint": "Trade RAM for linear scan.", "formula_or_smiles": "Time O(N) | Space O(N)"},
    {"id": "algo-srs-07", "unit_id": "algo2-hashing", "topic": "Load Factor Resizing", "difficulty": "core", "card_type": "concept", "front": "Why do hash tables automatically double bucket array size cleanly once load factor crosses `~0.75`?", "back": "Preventing crowded buckets keeps collision chains short (~1–2 items) preserving `O(1)` amortized lookup.", "hint": "Keep chains short.", "formula_or_smiles": "alpha = count / buckets"},
    {"id": "algo-srs-08", "unit_id": "algo2-hashing", "topic": "Exact vs Range Queries", "difficulty": "core", "card_type": "distinction", "front": "When should you pick a Sorted Array/Balanced Tree (`O(log N)`) over a Hash Map (`O(1)`)?", "back": "When you need nearest neighbor, minimum/maximum, prefix, or range `[lo..hi]` queries—hash scrambling destroys ordering!", "hint": "Order lost on hashing.", "formula_or_smiles": "Range => Tree/Sorted"},
    {"id": "algo-srs-09", "unit_id": "algo3-twoptr", "topic": "Billion-Item Binary Search", "difficulty": "core", "card_type": "formula", "front": "At most how many comparisons does Binary Search execute across `1,000,000,000` sorted records?", "back": "`~30` comparisons (`log2(10⁹) ≈ 29.9`)!", "hint": "2^30 > 10^9.", "formula_or_smiles": "log2(10^9) ~= 30"},
    {"id": "algo-srs-10", "unit_id": "algo3-twoptr", "topic": "Binary Search Overflow Guard", "difficulty": "stretch", "card_type": "rule", "front": "Why write `mid = lo + (hi - lo) // 2` cleanly inside typed 32-bit systems instead of `(lo + hi) // 2`?", "back": "`lo + hi` can overflow `INT_MAX` when indices are huge, whereas `hi - lo` safely measures range width first!", "hint": "Subtract before adding.", "formula_or_smiles": "mid = lo + (hi - lo)/2"},
    {"id": "algo-srs-11", "unit_id": "algo3-twoptr", "topic": "Sliding Window Speedup", "difficulty": "core", "card_type": "concept", "front": "How does Sliding Window find max-sum `k`-length subarrays in `O(N)` instead of `O(N·k)`?", "back": "Slide one step right by adding just the new right element and subtracting the departed left element (`1 + 1` ops)!", "hint": "Reuse overlapping middle.", "formula_or_smiles": "sum += a[r] - a[l]"},
    {"id": "algo-srs-12", "unit_id": "algo3-twoptr", "topic": "Binary Search on Answer", "difficulty": "stretch", "card_type": "concept", "front": "How can Binary Search solve optimization thresholds cleanly (`min speed to finish by deadline`) without sorting input items?", "back": "Any feasibility predicate flipping cleanly `False -> True` across candidate speeds is monotonic—halving `[lo, hi]` finds the exact boundary!", "hint": "Monotonic boolean predicate.", "formula_or_smiles": "F,F,F,T,T => Bisect"},
    {"id": "algo-srs-13", "unit_id": "algo4-sorting", "topic": "Why O(N log N) Sorts Excel", "difficulty": "core", "card_type": "concept", "front": "Where do BOTH factors in Merge Sort's `O(N log N)` runtime come from visually?", "back": "Halving builds `log2 N` recursion tree levels, and merging across each level touches all `N` elements once cleanly!", "hint": "Levels × Work per level.", "formula_or_smiles": "log2(N) levels * N"},
    {"id": "algo-srs-14", "unit_id": "algo4-sorting", "topic": "Quick Sort Pivot Trap", "difficulty": "core", "card_type": "concept", "front": "What degrades naive first-element Quick Sort to `O(N²)` and what simple trick restores `O(N log N)`?", "back": "Already-sorted arrays split `0` vs `N-1` cleanly; choosing a **random pivot** (or median-of-3) breaks worst-case skew!", "hint": "Avoid sorted skew.", "formula_or_smiles": "Random pivot => O(N log N)"},
    {"id": "algo-srs-15", "unit_id": "algo4-sorting", "topic": "Comparison Sort Lower Bound", "difficulty": "core", "card_type": "rule", "front": "Can any general pairwise comparison sort beat `O(N log N)`?", "back": "NO—decision trees sorting `N!` permutations must reach depth `log2(N!) = Ω(N log N)`!", "hint": "Decision tree height.", "formula_or_smiles": "Omega(N log N) bound"},
    {"id": "algo-srs-16", "unit_id": "algo4-sorting", "topic": "Sort Stability Definition", "difficulty": "core", "card_type": "definition", "front": "What does it mean for a sorting algorithm like Merge Sort / Python TimSort to be **Stable**?", "back": "Items with equal sort keys strictly keep their original input relative order after sorting!", "hint": "Preserve equal ties.", "formula_or_smiles": "Tie order preserved"},
    {"id": "algo-srs-17", "unit_id": "algo5-graphs", "topic": "BFS Shortest Unweighted Path", "difficulty": "core", "card_type": "rule", "front": "Why use a FIFO Queue (`BFS`) rather than recursion (`DFS`) for unweighted minimum-step mazes?", "back": "Queues guarantee checking every `k`-hop tile before touching `k+1`, so first exit arrival is minimal hops!", "hint": "Layer-by-layer ring waves.", "formula_or_smiles": "Queue => Min Hops"},
    {"id": "algo-srs-18", "unit_id": "algo5-graphs", "topic": "Graph Visited Guard", "difficulty": "core", "card_type": "concept", "front": "Why do Trees traverse safely without a `visited` set while general Graphs risk crashing without one?", "back": "Graphs contain cycles (`A->B->A`)—marking nodes visited before enqueuing prevents infinite revisiting!", "hint": "Graphs loop; trees never do.", "formula_or_smiles": "Check visited on push"},
    {"id": "algo-srs-19", "unit_id": "algo5-graphs", "topic": "Topological Sort DAG Rule", "difficulty": "core", "card_type": "concept", "front": "What exact structural requirement lets Topological Sort order prerequisites cleanly?", "back": "The dependency graph MUST be a **DAG** (Directed Acyclic Graph—zero circular dependencies!).", "hint": "No A<->B cycles.", "formula_or_smiles": "DAG => Valid Topo Order"},
    {"id": "algo-srs-20", "unit_id": "algo5-graphs", "topic": "Adjacency List Complexity", "difficulty": "core", "card_type": "formula", "front": "State clean traversal runtime for BFS/DFS using Adjacency Lists on a graph with `V` vertices and `E` edges.", "back": "`O(V + E)`—each node visits once and each directed edge inspects once cleanly!", "hint": "Vertices + Edges.", "formula_or_smiles": "Time = O(V + E)"},
    {"id": "algo-srs-21", "unit_id": "algo6-dp", "topic": "Dynamic Programming Core Equation", "difficulty": "core", "card_type": "rule", "front": "Summarize Memoized Dynamic Programming in one simple equation.", "back": "`DP = Recursion + Subproblem Cache (Memo)` — compute each distinct state once cleanly!", "hint": "Remember solved subtrees.", "formula_or_smiles": "Memo + Recurrence = DP"},
    {"id": "algo-srs-22", "unit_id": "algo6-dp", "topic": "Top-Down vs Bottom-Up DP", "difficulty": "core", "card_type": "distinction", "front": "Contrast Top-Down Memoization against Bottom-Up Tabulation in Dynamic Programming.", "back": "Top-Down starts from target goal recursing + caching reached states; Bottom-Up fills small base arrays iteratively (`dp[0..n]`) with zero call-stack overhead!", "hint": "Recursive cache vs loop table.", "formula_or_smiles": "Memo vs Iterative Table"},
    {"id": "algo-srs-23", "unit_id": "algo6-dp", "topic": "Why Greedy Fails Some Coin/Knapsack Tasks", "difficulty": "stretch", "card_type": "concept", "front": "Coins `[1, 3, 4]` summing to `6`: why does Greedy (`pick 4 first -> 4+1+1 = 3 coins`) lose to DP (`3+3 = 2 coins`)?", "back": "Local greedy bites lock out better global pairings; DP evaluates subproblem choices cleanly!", "hint": "Locally best != globally best.", "formula_or_smiles": "3+3 beats 4+1+1"},
    {"id": "algo-srs-24", "unit_id": "algo6-dp", "topic": "Space Optimization in 1D DP", "difficulty": "stretch", "card_type": "concept", "front": "How does Fibonacci or 1D path DP shrink memory cleanly from `O(N)` table arrays down toward `O(1)`?", "back": "When `dp[i]` depends solely on the previous `1` or `2` slots, rolling `prev1, prev2` variables reuse `O(1)` RAM!", "hint": "Keep only last window.", "formula_or_smiles": "Rolling variables => O(1)"},
]


def get_full_algorithms_curriculum() -> dict[str, Any]:
    """Return full public Algorithms & Data Structures curriculum payload."""
    return {
        "factory_id": "algorithms",
        "title": "Algorithms & Data Structures",
        "subtitle": "Big-O Scaling Curves, Hashing Time-Space Tradeoffs, Binary Search, Graphs & Dynamic Programming",
        "units": ALGORITHMS_UNITS,
        "labs": ALGORITHMS_LABS,
        "quiz_questions": ALGORITHMS_QUIZ_QUESTIONS,
        "rubric_challenges": ALGORITHMS_RUBRIC_CHALLENGES,
        "atlas": ALGORITHMS_ATLAS,
        "glossary": ALGORITHMS_ATLAS["glossary"],
    }
