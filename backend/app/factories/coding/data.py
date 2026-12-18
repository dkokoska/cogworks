"""Curriculum, presets, quiz, rubric challenges, landmarks & 36 SM-2 cards for Programming Foundations & How Code Runs (coding)."""

from __future__ import annotations

from typing import Any

CODING_UNITS: list[dict[str, Any]] = [
    {
        "id": "code1-variables-state",
        "code": "Unit 1",
        "title": "Variables, Values vs. References & Stepping State Over Time",
        "subtitle": "How Names Bind Objects, Mutability Aliases & Line-by-Line Execution Traces",
        "duration_min": 20,
        "accent": "#10b981",
        "description": (
            "Stop treating variables like magic algebra labels! Trace line-by-line execution as memory updates, "
            "and watch two variable names alias one shared list (`b = a`) versus creating an independent `.copy()`."
        ),
        "key_concepts": ["Variable State Box vs Arrow", "Aliasing Mutation Bug", "Shallow Copy Isolation", "Step-by-Step Trace"],
    },
    {
        "id": "code2-control-flow",
        "code": "Unit 2",
        "title": "Boolean Guards, Short-Circuit Logic & Branch Ordering",
        "subtitle": "Why A && B Protects Against Null Crashes & Exclusive if / elif Ladders",
        "duration_min": 21,
        "accent": "#38bdf8",
        "description": (
            "Master truth-table branches cleanly! See why `if user != null && user.is_admin` skips the right operand safely on `False`, "
            "how De Morgan's Law flips negated conditions, and why `elif` skips trailing checks once matched."
        ),
        "key_concepts": ["Short-Circuit && Guard", "Fast Cache || Fallback", "De Morgan Equivalence", "Mutual Exclusion elif"],
    },
    {
        "id": "code3-functions-stack",
        "code": "Unit 3",
        "title": "Functions, Local Scope & The Call Stack",
        "subtitle": "LIFO Stack Frames, Parameter Isolation & Pushing/Popping Return Values",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": (
            "Visualize what happens inside CPU RAM every time a function calls another function: each invocation pushes an isolated stack frame, "
            "computes downward, and hands return values cleanly back up the chain."
        ),
        "key_concepts": ["Stack Frame Allocation", "LIFO Return Unwinding", "Local Variable Isolation", "Function Abstraction"],
    },
    {
        "id": "code4-recursion-base",
        "code": "Unit 4",
        "title": "Base Cases, Recursion Trees, Stack Overflow & Memoization",
        "subtitle": "Stopping Infinite Descent & Turning Exponential Fibonacci Into Instant Lookup",
        "duration_min": 23,
        "accent": "#a855f7",
        "description": (
            "Contrast a missing-base-case overflow bug against divide-and-conquer `pow2(n)` and memoized Fibonacci—watching repeated branch calls drop via caching!"
        ),
        "key_concepts": ["Mandatory Base Case", "Stack Overflow Depth Cap", "Divide & Conquer O(log n)", "Memoization Cache Hits"],
    },
    {
        "id": "code5-data-collections",
        "code": "Unit 5",
        "title": "Arrays, Linked Lists & Hash Tables Under the Hood",
        "subtitle": "Contiguous O(1) Indexing, Pointer Splicing vs. Hash Buckets",
        "duration_min": 22,
        "accent": "#ec4899",
        "description": (
            "Choose the right collection deliberately instead of guessing! Compare O(1) array stride indexing against O(n) front shifts, linked-list splices & O(1) hashmap key lookups."
        ),
        "key_concepts": ["Contiguous Stride O(1)", "Array Insert Shift O(n)", "Linked Pointer Splice", "Hash Function Buckets"],
    },
    {
        "id": "code6-bugs-testing",
        "code": "Unit 6",
        "title": "Off-by-One Traps, Edge Cases, Assertions & Scientific Debugging",
        "subtitle": "Binary Halving Termination, Guard Clauses & Systematic Bug Isolation",
        "duration_min": 20,
        "accent": "#f43f5e",
        "description": (
            "Debug like an experimental scientist rather than randomly poking code! Catch loop boundary fenceposts, inspect variable invariants step by step, and lock edge cases down with unit tests."
        ),
        "key_concepts": ["Fencepost Off-by-One", "Loop Termination Proof", "Edge-Case Boundary Testing", "Print / Trace Isolation"],
    },
]

EXEC_PRESETS: list[dict[str, Any]] = [
    {"id": "sum_loop_5", "label": "Accumulator Sum (n=5)", "program_id": "sum_loop", "n_value": 5, "step_limit": 24, "note": "Watches loop counter i step cleanly 1..5 while accumulator total preserves prior history across iterations."},
    {"id": "alias_ref_trap", "label": "Shared List Alias Trap (b = a)", "program_id": "alias_mutation", "n_value": 5, "step_limit": 24, "note": "Assigning b = a copies only the reference arrow—mutating a[0] silently mutates b[0] until copy_c isolates a clone!"},
    {"id": "fizz_predicate", "label": "Conditional Filter Loop (n=7)", "program_id": "fizz_filter", "n_value": 7, "step_limit": 24, "note": "Only values satisfying `i % 2 == 0 or i % 3 == 0` mutate `kept`, skipping non-matching loop turns cleanly."},
    {"id": "binary_shrink", "label": "Binary Halving O(log n) Loop", "program_id": "binary_halving", "n_value": 8, "step_limit": 24, "note": "Starting at x = 32, integer floor halving (`x //= 2`) reaches 0 in just 6 steps instead of 32!"},
]

STACK_PRESETS: list[dict[str, Any]] = [
    {"id": "fact_5_unwind", "label": "Factorial fact(5) Push & Unwind", "mode": "factorial", "n_arg": 5, "memoize": False, "note": "Pushes 5 clean stack frames down to base case fact(1)=1 before multiplying 1→2→6→24→120 on unwinding!"},
    {"id": "fib_tree_no_memo", "label": "Naive Fibonacci fib(6) Explosion", "mode": "fibonacci", "n_arg": 6, "memoize": False, "note": "Without caching, fib(6) recalculates fib(2) and fib(3) redundantly across 25 branching stack calls!"},
    {"id": "fib_memo_cached", "label": "Memoized fib(6) Cache Reuse", "mode": "fibonacci", "n_arg": 6, "memoize": True, "note": "Flipping Memoize ON saves intermediate fib(k) returns, slashing total calls straight from 25 down to 11 with instant cache hits!"},
    {"id": "missing_base_overflow", "label": "Missing Base Case Stack Overflow!", "mode": "countdown_bug", "n_arg": 5, "memoize": False, "note": "Forgetting `if n <= 0: return` keeps allocating downward frames past 0 until stack memory hits overflow cap!"},
]

LOGIC_PRESETS: list[dict[str, Any]] = [
    {"id": "null_guard_safe", "label": "Null-Safe && Guard (A=False)", "op_mode": "and_guard", "cond_a": False, "cond_b": True, "cond_c": True, "note": "When A (`user != null`) evaluates False, short-circuit `&&` NEVER runs right-hand B—avoiding fatal null pointer crashes!"},
    {"id": "cache_fast_path", "label": "Fast Cache || Fallback (A=True)", "op_mode": "or_fallback", "cond_a": True, "cond_b": False, "cond_c": True, "note": "Once left cache hit A=True succeeds inside `A || B`, runtime short-circuits cleanly and skips slow database queries!"},
    {"id": "demorgan_flip", "label": "De Morgan !(A && B) Flip", "op_mode": "demorgan_not", "cond_a": True, "cond_b": False, "cond_c": True, "note": "Negating an AND (`!(A && B)`) flips BOTH inner truths and operator cleanly into `(!A || !B)`."},
    {"id": "elif_cascade", "label": "Exclusive if / elif Ladder", "op_mode": "nested_elif", "cond_a": False, "cond_b": True, "cond_c": True, "note": "Notice even though C is True, matched `elif B` skips checking `elif C` completely!"},
]

COLLECTIONS_PRESETS: list[dict[str, Any]] = [
    {"id": "hash_o1_key", "label": "Hash Table Key Lookup O(1)", "structure": "hashmap", "size_n": 32, "lookup_mode": "key_lookup", "note": "Hashing jumps directly to the matching bucket in 1 op—giving 32x speedup over scanning a 32-item list!"},
    {"id": "array_o1_index", "label": "Contiguous Array Index O(1)", "structure": "array", "size_n": 32, "lookup_mode": "by_index", "note": "Contiguous RAM addresses allow `base + idx * size` arithmetic straight to slot #i in 1 single operation."},
    {"id": "array_front_shift", "label": "Array Insert Front Shift Trap O(n)", "structure": "array", "size_n": 32, "lookup_mode": "insert_front", "note": "Inserting at slot 0 forces EVERY trailing element right by 1 slot—scaling linearly O(n) as lists grow!"},
    {"id": "linked_front_splice", "label": "Linked List Head Splice O(1)", "structure": "linked_list", "size_n": 32, "lookup_mode": "insert_front", "note": "Changing one head pointer inserts cleanly in O(1) without shifting data—at the cost of O(n) index traversal."},
]

CODING_LABS: list[dict[str, Any]] = [
    {
        "id": "code-lab-1", "unit_id": "code1-variables-state",
        "title": "Lab 1: State Traces & The Shared Reference Alias Trap",
        "target_tab": "exec-lab",
        "goal": "Step through mutable bindings vs shallow copy isolation.",
        "steps": [
            {"id": "code-1-s1", "title": "Trace sequential accumulator binding", "instruction": "Load Accumulator Sum (n=5) -> watch total advance monotonically cleanly over 6 steps.", "intuition": "Imperative lines execute strictly in time order, overwriting prior bindings explicitly.", "takeaway": "Assignment `total = total + i` mutates memory over time—unlike timeless algebra equations!", "action": {"tab": "exec-lab", "execPreset": "sum_loop_5"}},
            {"id": "code-1-s2", "title": "Trigger aliasing side-effect via b = a", "instruction": "Select Shared List Alias Trap -> observe b[0] turn 50 immediately when a[0] = 50 runs.", "intuition": "Two names pointing to one heap object alias every in-place mutation.", "takeaway": "Copy mutable containers explicitly (`a.copy()`) when callers must not mutate shared state!", "action": {"tab": "exec-lab", "execPreset": "alias_ref_trap"}},
            {"id": "code-1-s3", "title": "Isolate fresh list via c = a.copy()", "instruction": "Verify final step preserves b[0] while updating copy_c[1] = 99 safely.", "intuition": "Fresh allocation breaks reference sharing cleanly.", "takeaway": "Drawing box-and-arrow diagrams spots aliasing bugs immediately!", "action": {"tab": "exec-lab", "execPreset": "alias_ref_trap"}},
        ],
    },
    {
        "id": "code-lab-2", "unit_id": "code2-control-flow",
        "title": "Lab 2: Short-Circuit Guards & De Morgan Logic Flips",
        "target_tab": "logic-lab",
        "goal": "Verify skipped evaluations protect null checks and speed fallbacks.",
        "steps": [
            {"id": "code-2-s1", "title": "Prevent null crash with A && B guard", "instruction": "Load Null-Safe && Guard (A=False) -> confirm node B is marked SKIPPED cleanly.", "intuition": "Left-to-right short-circuiting stops `&&` immediately when the first operand guarantees False.", "takeaway": "Always put cheap or null-safety checks on the LEFT of `&&`!", "action": {"tab": "logic-lab", "logicPreset": "null_guard_safe"}},
            {"id": "code-2-s2", "title": "Skip DB via fast cache || fallback", "instruction": "Select Fast Cache || Fallback (A=True) -> confirm slow DB lookup stays skipped.", "intuition": "`||` guarantees True once left operand hits, eliminating wasted downstream calls.", "takeaway": "Put common fast paths on the LEFT of `||`!", "action": {"tab": "logic-lab", "logicPreset": "cache_fast_path"}},
            {"id": "code-2-s3", "title": "Check De Morgan !(A && B) equivalence", "instruction": "Click De Morgan Flip -> verify `!(A && B)` evaluates identically to `(!A || !B)`.", "intuition": "Negating an AND clause breaks BOTH sub-requirements into OR.", "takeaway": "Forgetting to flip `&&` <-> `||` under `!` causes classic access-control bugs!", "action": {"tab": "logic-lab", "logicPreset": "demorgan_flip"}},
        ],
    },
    {
        "id": "code-lab-3", "unit_id": "code3-functions-stack",
        "title": "Lab 3: Pushing & Unwinding Local Stack Frames",
        "target_tab": "stack-lab",
        "goal": "Observe LIFO frame depth growth and return assembly.",
        "steps": [
            {"id": "code-3-s1", "title": "Trace LIFO push on fact(5)", "instruction": "Load Factorial fact(5) -> count 5 nested frames reaching max depth 5 at fact(1).", "intuition": "Each pending call suspends on the stack waiting for its callee's return value.", "takeaway": "Stack depth equals active unresolved callers!", "action": {"tab": "stack-lab", "stackPreset": "fact_5_unwind"}},
            {"id": "code-3-s2", "title": "Inspect local arg isolation across depths", "instruction": "Verify each frame stores its own private `arg` (5, 4, 3, 2, 1) cleanly without collision.", "intuition": "Fresh stack frames prevent deeper calls from overwriting outer `n` values.", "takeaway": "Local scope isolation makes functions composable building blocks!", "action": {"tab": "stack-lab", "stackPreset": "fact_5_unwind"}},
            {"id": "code-3-s3", "title": "Compare binary O(log n) vs linear calls", "instruction": "Run mode `power_fast` with n=8 and see stack depth drop cleanly to just 5 frames.", "intuition": "Halving exponent per frame compresses tree height exponentially!", "takeaway": "Halving problems each call yields tiny O(log n) stack depth even at massive N.", "action": {"tab": "stack-lab", "stackPreset": "fact_5_unwind"}},
        ],
    },
    {
        "id": "code-lab-4", "unit_id": "code4-recursion-base",
        "title": "Lab 4: Stack Overflow Crashes & Memoization Cache Wins",
        "target_tab": "stack-lab",
        "goal": "Prevent infinite recursion and tame exponential call trees.",
        "steps": [
            {"id": "code-4-s1", "title": "Trigger Stack Overflow without base case", "instruction": "Load Missing Base Case Stack Overflow -> watch bad_count slide negative (5..0..-6) until capped.", "intuition": "Without a halting base case, frames grow indefinitely until stack memory runs out.", "takeaway": "Every recursive function needs BOTH a base case and guaranteed progress toward it!", "action": {"tab": "stack-lab", "stackPreset": "missing_base_overflow"}},
            {"id": "code-4-s2", "title": "Expose redundant fib(6) tree work", "instruction": "Select Naive Fibonacci fib(6) -> observe 25 total calls recalculating small inputs.", "intuition": "Two recursive branches per node double tree size with every +1 increment in n.", "takeaway": "Naive overlapping recursion turns linear thoughts into O(2^n) slowdowns!", "action": {"tab": "stack-lab", "stackPreset": "fib_tree_no_memo"}},
            {"id": "code-4-s3", "title": "Slash calls cleanly via Memoize toggle", "instruction": "Switch to Memoized fib(6) -> see calls drop cleanly 25 -> 11 via instant cache hits!", "intuition": "Recording computed outputs turns repeated branches into O(1) dictionary hits.", "takeaway": "Memoization bridges clean recursive thinking smoothly into fast Dynamic Programming!", "action": {"tab": "stack-lab", "stackPreset": "fib_memo_cached"}},
        ],
    },
    {
        "id": "code-lab-5", "unit_id": "code5-data-collections",
        "title": "Lab 5: Array Index vs Front Shift vs Hashmap Bucket Lookups",
        "target_tab": "collections-lab",
        "goal": "Pick collections by real memory geometry and O-notation cost.",
        "steps": [
            {"id": "code-5-s1", "title": "Jump straight to Array[idx] in 1 op", "instruction": "Load Contiguous Array Index -> confirm ops_count = 1 and memory_contiguous = True.", "intuition": "Uniform slot spacing means CPU jumps directly to base + i*width without walking.", "takeaway": "Arrays excel at random index access and cache locality!", "action": {"tab": "collections-lab", "collectionsPreset": "array_o1_index"}},
            {"id": "code-5-s2", "title": "Catch Array front-insert O(n) penalty", "instruction": "Switch to Array Insert Front Shift -> watch ops jump to N (32 shifts) vs Linked List O(1) head splice.", "intuition": "Sliding 31 neighbors right preserves contiguity at heavy linear cost.", "takeaway": "Never push onto index 0 of a giant dynamic array in tight loops!", "action": {"tab": "collections-lab", "collectionsPreset": "array_front_shift"}},
            {"id": "code-5-s3", "title": "Achieve O(1) key access via Hash Table", "instruction": "Select Hash Table Key Lookup -> verify 1 op achieves 32x speedup over scanning!", "intuition": "Hashing turns arbitrary keys cleanly into direct bucket offsets.", "takeaway": "Trading linear scans inside loops for a dict/set lookup cuts O(n²) down to O(n)!", "action": {"tab": "collections-lab", "collectionsPreset": "hash_o1_key"}},
        ],
    },
    {
        "id": "code-lab-6", "unit_id": "code6-bugs-testing",
        "title": "Lab 6: Loop Boundaries, Step Caps & Filter Predicates",
        "target_tab": "exec-lab",
        "goal": "Debug boundary steps and guard against infinite loops.",
        "steps": [
            {"id": "code-6-s1", "title": "Trace binary halving termination cleanly", "instruction": "Load Binary Halving O(log n) Loop -> verify floor division hits x = 0 cleanly without hanging.", "intuition": "Strict integer decrease `x // 2 < x` proves termination mathematically for positive x.", "takeaway": "Check every `while` loop makes strict progress toward its exit condition!", "action": {"tab": "exec-lab", "execPreset": "binary_shrink"}},
            {"id": "code-6-s2", "title": "Audit filter branches across range edges", "instruction": "Load Conditional Filter Loop -> inspect which steps mutate `kept` vs skip cleanly.", "intuition": "Tracing boundary values (1 and n) catches off-by-one `<` vs `<=` mistakes immediately.", "takeaway": "Test tiny boundaries (`n=0`, `n=1`, `n=2`) and inspect state traces before guessing!", "action": {"tab": "exec-lab", "execPreset": "fizz_predicate"}},
            {"id": "code-6-s3", "title": "Compare exclusive elif priority", "instruction": "Open Boolean Logic -> inspect Exclusive if/elif Ladder skipping trailing True clauses.", "intuition": "First match wins in `if/elif` chains—ordering wrong checks hides narrower rules!", "takeaway": "Place the narrowest, highest-priority condition first inside `elif` chains!", "action": {"tab": "logic-lab", "logicPreset": "elif_cascade"}},
        ],
    },
]

CODING_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "code-q1", "unit_id": "code1-variables-state", "question": "In Python/JS, after `a = [10, 20]; b = a; a[0] = 99`, what holds cleanly for `b[0]`?", "options": ["99 — because `b = a` aliased the same shared list object in memory rather than cloning!", "10 — assignment automatically deep-copies lists", "Raises NullReferenceError cleanly", "Becomes undefined on read"], "correct_index": 0, "explanation": "Variable names hold references to mutable containers unless an explicit copy is made."},
    {"id": "code-q2", "unit_id": "code1-variables-state", "question": "Why does `x = x + 1` make total sense in programming despite looking impossible in algebra?", "options": ["`=` evaluates the right-hand expression FIRST using old `x`, then stores the new state cleanly back into variable `x` over time!", "Compilers silently ignore the +1", "Variables are strictly immutable constants", "CPU skips line 1 cleanly"], "correct_index": 0, "explanation": "Programming assignment is a temporal state-update command rather than a static mathematical equality."},
    {"id": "code-q3", "unit_id": "code2-control-flow", "question": "Why does writing `if user != null && user.is_admin:` prevent crashing when `user` IS null?", "options": ["Short-circuit evaluation stops immediately after `user != null` returns False, skipping `user.is_admin` completely!", "CPU automatically catches NullPointerException silently", "`&&` evaluates right-hand side first cleanly", "Compiles null to False at runtime everywhere"], "correct_index": 0, "explanation": "Short-circuit boolean guards guarantee left preconditions hold before evaluating risky right expressions."},
    {"id": "code-q4", "unit_id": "code2-control-flow", "question": "By De Morgan's Laws, what cleanly equals the negation `!(is_weekend && has_ticket)`?", "options": ["`!is_weekend || !has_ticket` (negate both operands AND flip `&&` into `||`!)", "`!is_weekend && !has_ticket`", "`is_weekend || !has_ticket`", "`!(is_weekend || has_ticket)`"], "correct_index": 0, "explanation": "Breaking an AND requirement happens whenever EITHER condition fails."},
    {"id": "code-q5", "unit_id": "code3-functions-stack", "question": "What happens in RAM on the Call Stack when `main()` invokes `fact(3)`, which invokes `fact(2)`, then `fact(1)`?", "options": ["Three separate stack frames stay pushed LIFO with private local variables until `fact(1)` returns cleanly upward!", "Outer stack frames overwrite caller locals silently", "All functions share one global return address slot", "Frames unwind FIFO starting from main() first"], "correct_index": 0, "explanation": "Call stacks preserve each suspended function's exact instruction point and local variables cleanly in LIFO order."},
    {"id": "code-q6", "unit_id": "code3-functions-stack", "question": "Why should helper functions pass parameters and return explicit outputs rather than mutating hidden global variables?", "options": ["Isolated inputs/outputs make functions predictable, testable cleanly anywhere & safe against action-at-a-distance bugs!", "Global variables are slower to type on keyboards", "Functions without globals cannot return integers", "Compilers forbid globals completely"], "correct_index": 0, "explanation": "Pure input-to-output isolation shrinks the surface area of bugs across large programs."},
    {"id": "code-q7", "unit_id": "code4-recursion-base", "question": "What two ingredients must EVERY valid recursive function carry so it never crashes with Stack Overflow?", "options": ["A halting **Base Case** AND recursive steps making strict progress toward that base case!", "At least three `for` loops inside every frame", "Global mutable array pointers cleanly shared", "Zero local parameters"], "correct_index": 0, "explanation": "Missing either a base condition or downward progress creates endless call-stack growth."},
    {"id": "code-q8", "unit_id": "code4-recursion-base", "question": "Why does turning Memoization ON rescue recursive `fib(40)` from billions of calls down to <80 operations?", "options": ["Caching each `fib(k)` once turns overlapping repeated branches straight into O(1) dictionary lookups!", "It removes the base case completely", "It doubles stack frame size per call", "It skips arithmetic additions cleanly"], "correct_index": 0, "explanation": "Memoization avoids recomputing identical subproblems across an exponential recursion tree."},
    {"id": "code-q9", "unit_id": "code5-data-collections", "question": "Compare finding element `index = 5000` inside a contiguous Array vs a Singly Linked List:", "options": ["Array computes `base + 5000*size` in **O(1)** time, whereas Linked List must walk 5000 pointers sequentially in **O(n)**!", "Linked List computes memory addresses in O(1) always", "Both require scanning 5000 elements identically", "Arrays shift 5000 slots cleanly on reads"], "correct_index": 0, "explanation": "Contiguous memory gives constant-time arithmetic random access; linked pointers optimize head/node splicing instead."},
    {"id": "code-q10", "unit_id": "code5-data-collections", "question": "Suppose you replace a nested `if x in big_list:` check inside a loop with `if x in big_set:` (Hash Set). How does lookup cost per check drop?", "options": ["From **O(n)** linear scanning straight down to amortized **O(1)** bucket lookup!", "From O(1) slower up to O(n²)", "Identical O(n) runtime always", "Memory becomes strictly contiguous stacks"], "correct_index": 0, "explanation": "Turning repeated membership scans into hash-table lookups is one of the highest-leverage speed fixes in everyday code."},
    {"id": "code-q11", "unit_id": "code6-bugs-testing", "question": "In a `while x > 0:` loop using integer halving `x = x // 2`, what if someone mistakenly wrote `x = round(x / 2.0)` without integer truncation or changed `x += 0`?", "options": ["Whenever loop invariants fail to strictly decrease `x` toward exit `0` (e.g., `1 // 2 == 0` terminates, whereas non-decreasing `x` hangs forever), execution never halts cleanly!", "CPU kills any loop running >10 steps automatically", "Variables reset to 0 after two loops cleanly", "Halving floats always reaches exact integer 0 in 2 steps"], "correct_index": 0, "explanation": "Explicit loop variant checks prove termination before subtle rounding/floating edge cases infinite-loop."},
    {"id": "code-q12", "unit_id": "code6-bugs-testing", "question": "Which edge test cases expose ~80% of everyday collection and boundary bugs immediately?", "options": ["Empty collection `[]`, single element `[x]`, duplicate values, negative numbers & off-by-one endpoints (`0` and `N-1`)!", "Only random middle numbers like 42", "Running strictly the happy sample case once", "Deleting all unit tests before shipping"], "correct_index": 0, "explanation": "Boundary & degenerate inputs stress empty loops, base cases, and `<` vs `<=` limits directly."},
]

CODING_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "code-r1", "unit_id": "code1-variables-state", "topic": "Aliasing vs Copy Mutation Tracing", "prompt": "Explain step by step why `b = a; a[0] = 50` alters `b[0]` in Python/JS, and show how `.copy()` resolves subtle state bugs.", "rubric_criteria": ["Distinguishes variable reference binding from heap object", "Traces shared mutation across aliases cleanly", "Explains shallow copy creating separate container reference"], "model_answer": "`a = [10, 20]` allocates one mutable list object in memory and binds `a` to its reference. Setting `b = a` copies ONLY the pointer arrow, not the list itself, so mutating `a[0] = 50` shows up immediately via `b[0]`. Calling `c = a.copy()` creates a fresh distinct array container so edits to `c` stay isolated."},
    {"id": "code-r2", "unit_id": "code2-control-flow", "topic": "Short-Circuit Guards & De Morgan's Laws", "prompt": "Why does operand order matter inside `user != null && user.is_admin`, and how does De Morgan's Law rewrite `!(A && B)` cleanly?", "rubric_criteria": ["Explains left-to-right short-circuit halting on False", "Shows crash prevention when left check protects right dereference", "Applies !(A && B) == (!A || !B) cleanly"], "model_answer": "Boolean operators evaluate strictly left-to-right and stop immediately once outcome is certain. Putting `user != null` left short-circuits `&&` on null users before `user.is_admin` executes, avoiding NullPointer/TypeError crashes. Likewise, De Morgan turns `!(A && B)` into `(!A || !B)` cleanly when pushing negation inward."},
    {"id": "code-r3", "unit_id": "code3-functions-stack", "topic": "LIFO Call Stack Mechanics", "prompt": "Trace how RAM pushes and unwinds stack frames during nested function calls, preserving local variables with the same name.", "rubric_criteria": ["Identifies LIFO frame push/pop order", "Explains private local variable storage per frame", "Traces return value flowing back up to suspended caller"], "model_answer": "Every call pushes a fresh stack frame containing its parameters, local variables, and return address. Calling `fact(5) -> fact(4) -> ... -> fact(1)` creates 5 isolated `k` slots stacked in LIFO order. Once `fact(1)` hits its base case and returns 1, frames pop top-down multiplying 1→2→6→24→120 back cleanly to the caller."},
    {"id": "code-r4", "unit_id": "code4-recursion-base", "topic": "Stopping Stack Overflow & Taming Fibonacci via Memoization", "prompt": "Contrast a missing-base-case overflow against exponential naive `fib(n)`, explaining how memoization fixes repeated subtree calls.", "rubric_criteria": ["Identifies missing halting base case causing unbounded stack growth", "Explains overlapping recursive subtree redundancy O(2^n)", "Shows memo cache converting repeated calls into O(1) dictionary hits"], "model_answer": "Without a reachable base case, functions recurse past 0 into Stack Overflow. Even with a base case, branching `fib(n-1) + fib(n-2)` recomputes identical small `fib(k)` trees exponentially (`25` calls at `fib(6)`). Storing solved keys in a dictionary (`memoize=True`) intercepts repeat calls immediately in O(1), slashing total work to linear `O(n)`."},
    {"id": "code-r5", "unit_id": "code5-data-collections", "topic": "Choosing Between Arrays, Linked Lists & Hash Maps", "prompt": "Compare O(1) random indexing vs front-insertion tradeoffs across dynamic arrays, linked lists, and hash tables.", "rubric_criteria": ["Links contiguous array memory to O(1) indexing & O(n) front shifts", "Contrasts O(1) linked head splice vs O(n) traversal", "Explains O(1) amortized hash bucket lookup vs linear scanning"], "model_answer": "Contiguous arrays compute `base + i * width` in 1 step for O(1) random indexing, but prepending at index 0 shifts every trailing slot in O(n). Linked lists splice a new head pointer in O(1) at the expense of O(n) chasing to find index `i`. Hash maps hash arbitrary keys straight into buckets for O(1) membership and lookup."},
    {"id": "code-r6", "unit_id": "code6-bugs-testing", "topic": "Scientific Debugging & Edge-Case Boundary Testing", "prompt": "Describe how stepping execution state, verifying loop invariants, and testing edge cases (`[]`, `[x]`, `<` vs `<=`) replace trial-and-error guesswork.", "rubric_criteria": ["Uses deterministic line-by-line variable tracing", "Checks strict progress / loop termination variant", "Names critical boundary cases (empty, length 1, fenceposts)"], "model_answer": "Instead of guessing edits, reproduce the failing input cleanly, step line-by-line comparing actual vs expected variable bindings, verify loop variants move strictly toward exit, and add automated assertions covering empty inputs `[]`, 1-item lists `[x]`, and endpoint indices `0`/`N-1`."},
]

CODING_LANDMARKS: list[dict[str, str]] = [
    {"title": "1936 Alan Turing — Discrete State Transitions", "finding": "Formalized computation cleanly as deterministic step-by-step read/write/branch rules updating explicit state.", "lesson": "Any complex program reduces transparently to unambiguous local state transitions!"},
    {"title": "1945 Grace Hopper — High-Level Subroutines & Debugging", "finding": "Pioneered reusable call routines, readable compilers & systematic hardware/software bug isolation.", "lesson": "Abstraction + clear error tracing scale software far past raw assembly tricks."},
    {"title": "1953 H. P. Luhn — Hash Addressing for Fast Lookup", "finding": "Mapped keys mathematically straight to memory buckets for near-instant search independent of N.", "lesson": "Hash maps remain the #1 everyday upgrade eliminating O(n²) nested loop scans."},
    {"title": "1968 Edsger Dijkstra — Structured Control Flow", "finding": "Showed disciplined sequence, branch, and loop blocks beat tangled `goto` spaghetti cleanly for correctness reasoning.", "lesson": "Clear control structures make programs readable top-to-bottom like logical proofs."},
]

CODING_LIBRARY: list[dict[str, str]] = [
    {"title": "Structure and Interpretation of Computer Programs", "author": "Abelson & Sussman", "category": "Computational Thinking", "why": "Teaches environment frames, substitution models, recursion & abstraction cleanly."},
    {"title": "Think Like a Programmer", "author": "V. Anton Spraul", "category": "Problem Solving & Tracing", "why": "Breaks blank-screen paralysis into incremental state decomposition and edge testing."},
    {"title": "How Computers Really Work", "author": "Matthew Justice", "category": "Code to Hardware Bridge", "why": "Follows lines of high-level code directly down into call stacks, memory & CPU execution."},
    {"title": "Code: The Hidden Language of Computer Hardware & Software", "author": "Charles Petzold", "category": "First Principles CS", "why": "Connects binary logic gates smoothly upward into variables, loops & living code."},
]

CODING_GLOSSARY: list[dict[str, str]] = [
    {"term": "Execution Trace", "definition": "Ordered step-by-step record of line numbers, variable values & outputs as code runs over time."},
    {"term": "Reference Aliasing", "definition": "Two variables pointing to the exact same mutable heap object so edits via one alter the other."},
    {"term": "Shallow Copy isolation", "definition": "Allocating a separate top-level container (`list(a)` / `[...a]`) so container edits stay local."},
    {"term": "Short-Circuit Evaluation", "definition": "Stopping boolean evaluation immediately once left operand determines `&&` (False) or `||` (True)."},
    {"term": "De Morgan's Laws", "definition": "Logical equivalence rules flipping negated clauses: `!(A && B) ≡ (!A || !B)` and `!(A || B) ≡ (!A && !B)`."},
    {"term": "Call Stack Frame", "definition": "Dedicated LIFO memory slice holding one function call's local parameters, variables & return point."},
    {"term": "Base Case", "definition": "Non-recursive halting condition stopping descent cleanly before overflowing stack memory."},
    {"term": "Stack Overflow", "definition": "Runtime crash caused when infinite/too-deep recursive calls exhaust call-stack frame RAM."},
    {"term": "Memoization", "definition": "Caching solved subproblem outputs inside a lookup table so repeated branches return in O(1)."},
    {"term": "Contiguous Array Stride", "definition": "Storing array elements side-by-side in RAM so index `i` resolves via `base + i * size` in O(1)."},
    {"term": "Front-Insert Shift O(n)", "definition": "Sliding all trailing array slots one spot right when prepending at index 0."},
    {"term": "Linked List Splice", "definition": "Updating head/next pointers in O(1) to insert nodes without shifting adjacent memory."},
    {"term": "Hash Table Bucket", "definition": "Direct array slot chosen by `hash(key) % size` enabling O(1) average key lookup."},
    {"term": "Off-by-One Fencepost Error", "definition": "Boundary bug confusing `<` vs `<=` or `0`-indexed vs `1`-indexed loop endpoints."},
    {"term": "Loop Termination Variant", "definition": "Quantity moving strictly toward a halting threshold every iteration so `while` loops finish."},
    {"term": "Edge-Case Boundary Test", "definition": "Probing degenerate inputs (`[]`, `[x]`, `0`, `null`) where code logic most frequently breaks."},
]

CODING_RELATED_VIDEOS: list[dict[str, str]] = [
    {"youtube_id": "b_hx9GX9ovU", "title": "Call Stacks (CS50 Shorts)", "channel": "CS50 · Harvard", "focus": "How stack frames push downward and unwind return values cleanly"},
    {"youtube_id": "mz6tAJMVmfM", "title": "Recursion (CS50 Shorts)", "channel": "CS50 · Harvard", "focus": "Base cases, recursive steps & preventing infinite call descent"},
    {"youtube_id": "Mv9NEXX1VHc", "title": "What on Earth is Recursion?", "channel": "Computerphile", "focus": "Visualizing nested frames and why stack depth behaves like Russian dolls"},
    {"youtube_id": "HXNhEYqFo0o", "title": "Programming Loops vs Recursion", "channel": "Computerphile", "focus": "Comparing iterative trace state against recursive frame overhead"},
]

CODING_SRS_CARDS: list[dict[str, Any]] = [
    {"id": "code-c1", "unit_id": "code1-variables-state", "topic": "Temporal Assignment", "difficulty": "easy", "card_type": "intuition", "front": "What does `count = count + 1` actually perform inside a CPU/runtime step?", "back": "Evaluates the right-hand sum using OLD `count` first, then overwrites box `count` cleanly with the updated integer!", "hint": "Right-hand side finishes before left binding updates.", "formula_or_smiles": "x <- old(x) + 1"},
    {"id": "code-c2", "unit_id": "code1-variables-state", "topic": "Reference Aliasing", "difficulty": "easy", "card_type": "concept", "front": "If `a = [10, 20]` and `b = a`, why does `a[0] = 50` simultaneously change `b[0]`?", "back": "`b = a` binds `b` to the exact same heap list reference (`@ref1`) rather than cloning elements!", "hint": "Two variable labels pointing to one box.", "formula_or_smiles": "b = a  (shared @ref)"},
    {"id": "code-c3", "unit_id": "code1-variables-state", "topic": "Copy Isolation", "difficulty": "easy", "card_type": "concept", "front": "How do you prevent callers from mutating an original list when passing/assigning copies?", "back": "Allocate an independent copy (`a.copy()` / `[...a]`), breaking the shared reference arrow!", "hint": "Fresh heap allocation breaks aliasing.", "formula_or_smiles": "c = a.copy() -> @ref2"},
    {"id": "code-c4", "unit_id": "code1-variables-state", "topic": "Swap Variables Bug", "difficulty": "easy", "card_type": "intuition", "front": "Why does writing sequential `x = y; y = x;` fail to swap `x` and `y`?", "back": "Line 1 overwrites `x`'s old value BEFORE line 2 can read it—both variables end up holding `y`!", "hint": "Use a temporary holder `tmp = x` (or tuple unpack).", "formula_or_smiles": "tmp=x; x=y; y=tmp"},
    {"id": "code-c5", "unit_id": "code1-variables-state", "topic": "Execution Trace", "difficulty": "medium", "card_type": "concept", "front": "What does an execution trace table capture that reading static source code misses?", "back": "Exact line-by-line snapshots of mutating variables, skipped branches & loop iterations over time!", "hint": "State table: step -> line -> vars -> output.", "formula_or_smiles": "(step, line, vars, out)"},
    {"id": "code-c6", "unit_id": "code1-variables-state", "topic": "Immutable Primitives vs Containers", "difficulty": "medium", "card_type": "concept", "front": "Why does `x = 5; y = x; x = 9` leave `y == 5`, whereas `a = [5]; b = a; a[0] = 9` changes `b[0]`?", "back": "Rebinding `x = 9` aims name `x` at a brand-new integer, whereas `a[0] = 9` mutates slots INSIDE the shared container!", "hint": "Rebinding a name vs mutating inside an object.", "formula_or_smiles": "x = 9 rebinds | a[0] = 9 mutates"},

    {"id": "code-c7", "unit_id": "code2-control-flow", "topic": "Short-Circuit AND Guard", "difficulty": "easy", "card_type": "concept", "front": "Why must `user != null` always sit on the LEFT of `user != null && user.is_admin`?", "back": "When left operand is `False`, short-circuit `&&` halts immediately and NEVER evaluates right-hand property access!", "hint": "Left failure cancels right lookup safely.", "formula_or_smiles": "False && <skipped> => False"},
    {"id": "code-c8", "unit_id": "code2-control-flow", "topic": "Short-Circuit OR Fallback", "difficulty": "easy", "card_type": "concept", "front": "In `read_cache() || query_db()`, what happens when `read_cache()` returns True/truthy?", "back": "Short-circuit `||` immediately returns the cache hit and SKIPS `query_db()` completely!", "hint": "Fast common path left, slow fallback right.", "formula_or_smiles": "True || <skipped> => True"},
    {"id": "code-c9", "unit_id": "code2-control-flow", "topic": "De Morgan AND Negation", "difficulty": "medium", "card_type": "formula", "front": "Simplify `!(A && B)` by pushing the NOT operator cleanly inside.", "back": "`!A || !B` — an AND check fails whenever EITHER `A` is false OR `B` is false!", "hint": "Invert operands and flip && <-> ||.", "formula_or_smiles": "!(A && B) == (!A || !B)"},
    {"id": "code-c10", "unit_id": "code2-control-flow", "topic": "De Morgan OR Negation", "difficulty": "medium", "card_type": "formula", "front": "Simplify `!(A || B)` cleanly into separate checks.", "back": "`!A && !B` — avoiding an OR gate requires BOTH `A` false AND `B` false simultaneously!", "hint": "Negating OR demands both sides false.", "formula_or_smiles": "!(A || B) == (!A && !B)"},
    {"id": "code-c11", "unit_id": "code2-control-flow", "topic": "if/elif Exclusion", "difficulty": "easy", "card_type": "concept", "front": "How does an `if / elif / else` chain behave differently from three separate stacked `if` blocks?", "back": "`if/elif` runs AT MOST ONE winning branch and skips all lower `elif` clauses once a condition passes!", "hint": "Mutually exclusive ladder vs independent checks.", "formula_or_smiles": "if -> elif -> else (first match wins)"},
    {"id": "code-c12", "unit_id": "code2-control-flow", "topic": "Branch Ordering Priority", "difficulty": "medium", "card_type": "intuition", "front": "In grading cutoffs, why does `if score >= 60: 'D' elif score >= 90: 'A'` give a 95% score a 'D'?!", "back": "Because the broad `>= 60` branch matches FIRST and short-circuits all remaining `elif` checks!", "hint": "Test strictest thresholds first.", "formula_or_smiles": "Check >=90 before >=60!"},

    {"id": "code-c13", "unit_id": "code3-functions-stack", "topic": "Call Stack Ordering", "difficulty": "easy", "card_type": "concept", "front": "Which discipline orders active Call Stack frames in RAM as functions call nested helpers?", "back": "LIFO (Last-In, First-Out): the most recently called helper must finish and pop before its caller resumes!", "hint": "Stack of cafeteria plates.", "formula_or_smiles": "Push Caller -> Push Callee -> Pop Return"},
    {"id": "code-c14", "unit_id": "code3-functions-stack", "topic": "Local Variable Isolation", "difficulty": "easy", "card_type": "concept", "front": "If `outer(n=5)` calls `fact(n=4)`, why doesn't `fact`'s `n=4` overwrite `outer`'s `n=5`?", "back": "Each invocation allocates its OWN fresh stack frame holding private parameter slots!", "hint": "Same variable name, different stack frame addresses.", "formula_or_smiles": "Frame[1].n=5 != Frame[2].n=4"},
    {"id": "code-c15", "unit_id": "code3-functions-stack", "topic": "Return Value vs Print", "difficulty": "easy", "card_type": "intuition", "front": "Why does printing inside a function break callers expecting `y = f(3) * 2`, whereas `return` works?", "back": "`print()` writes text to console output while leaving `None`/`undefined` returned; `return` hands back the computed value!", "hint": "Console side-effect vs programmatic return pipe.", "formula_or_smiles": "print != return"},
    {"id": "code-c16", "unit_id": "code3-functions-stack", "topic": "Logarithmic Stack Depth", "difficulty": "medium", "card_type": "formula", "front": "In `pow2(n)` halving `n // 2` each call, how deep does the Call Stack grow for `n = 1024`?", "back": "Only ~11 stack frames (`log2(1024) + 1`) instead of 1024 linear frames!", "hint": "Halving shrinks problem exponentially.", "formula_or_smiles": "Depth = O(log2 n)"},
    {"id": "code-c17", "unit_id": "code3-functions-stack", "topic": "Pure Functions", "difficulty": "medium", "card_type": "concept", "front": "What defines a Pure Function and why are pure functions easiest to test and parallelize?", "back": "Always returns identical output for identical arguments with ZERO hidden mutations to external/global state!", "hint": "No side effects + deterministic output.", "formula_or_smiles": "Pure: same args -> same out, 0 side-effects"},
    {"id": "code-c18", "unit_id": "code3-functions-stack", "topic": "Guard Early Return", "difficulty": "easy", "card_type": "intuition", "front": "How do early `return` guard clauses clean up deeply nested `if { if { if { ... } } }` pyramids?", "back": "Handle invalid/empty inputs immediately at top (`if not items: return []`), keeping the happy path shallow and readable!", "hint": "Bail out early on failure.", "formula_or_smiles": "if invalid: return early"},

    {"id": "code-c19", "unit_id": "code4-recursion-base", "topic": "Mandatory Base Case", "difficulty": "easy", "card_type": "concept", "front": "Why does omitting `if k <= 1: return 1` crash factorial immediately at runtime?", "back": "Nothing halts downward calls (`0, -1, -2...`), allocating stack frames nonstop until **Stack Overflow**!", "hint": "Missing exit branch.", "formula_or_smiles": "No Base Case -> Stack Overflow"},
    {"id": "code-c20", "unit_id": "code4-recursion-base", "topic": "Progress Requirement", "difficulty": "easy", "card_type": "concept", "front": "Spot the infinite loop bug cleanly in `def broken(n): return 1 if n == 0 else broken(n)`!", "back": "Even though a base case exists (`n == 0`), calling `broken(n)` fails to shrink `n` toward `0`!", "hint": "Step never moves toward base case.", "formula_or_smiles": "Recurse on smaller step (n-1 or n//2)"},
    {"id": "code-c21", "unit_id": "code4-recursion-base", "topic": "Naive Fibonacci Redundancy", "difficulty": "medium", "card_type": "formula", "front": "Why does naive recursive `fib(n-1) + fib(n-2)` run in exponential O(2^n) time?", "back": "Every node splits into 2 subtrees that solve identical smaller `fib(k)` values repeatedly instead of saving them!", "hint": "25 calls for just n=6!", "formula_or_smiles": "Naive Fib: O(phi^n) calls"},
    {"id": "code-c22", "unit_id": "code4-recursion-base", "topic": "Memoization Rescue", "difficulty": "medium", "card_type": "concept", "front": "How does adding a `cache = {}` dictionary drop `fib(n)` from O(2^n) down to linear O(n)?", "back": "Each subproblem `fib(k)` computes ONCE, saves its answer cleanly, and returns in O(1) on every repeat call!", "hint": "Cache hits prune entire duplicate subtrees.", "formula_or_smiles": "if k in cache: return cache[k] => O(n)"},
    {"id": "code-c23", "unit_id": "code4-recursion-base", "topic": "Factorial Unwinding", "difficulty": "easy", "card_type": "intuition", "front": "During `fact(5)`, when does multiplication `5 * 24` actually happen—going down or unwinding up?", "back": "Unwinding UP! Pushing down merely suspends frames; actual products compute only AFTER base `fact(1)=1` returns!", "hint": "Pending work completes on pop.", "formula_or_smiles": "fact(1)->1 => 2 => 6 => 24 => 120"},
    {"id": "code-c24", "unit_id": "code4-recursion-base", "topic": "Recursion vs Iteration", "difficulty": "medium", "card_type": "concept", "front": "When are `for`/`while` loops safer than plain recursion for a million sequential steps?", "back": "Loops reuse ONE stack frame (O(1) RAM), whereas 1,000,000 un-tailed recursive calls overflow OS call-stack limits!", "hint": "O(1) stack memory vs O(n) frames.", "formula_or_smiles": "Loop: O(1) stack | Recursion: O(depth)"},

    {"id": "code-c25", "unit_id": "code5-data-collections", "topic": "Contiguous Array Indexing", "difficulty": "easy", "card_type": "formula", "front": "Why does reading `arr[i]` run in constant O(1) time regardless of whether an array holds 10 or 10,000,000 items?", "back": "Contiguous RAM lets the CPU multiply `base_addr + i * element_bytes` directly in one arithmetic step!", "hint": "No scanning required.", "formula_or_smiles": "addr(i) = base + i * stride => O(1)"},
    {"id": "code-c26", "unit_id": "code5-data-collections", "topic": "Array Front-Insert Cost", "difficulty": "easy", "card_type": "concept", "front": "Why is `list.insert(0, item)` slow (O(n)) on huge arrays compared to `list.append(item)` (O(1) amortized)?", "back": "Slot 0 insertion must shift ALL `n` existing elements one position right to stay contiguous!", "hint": "Shifting the whole line backward.", "formula_or_smiles": "insert(0): O(n) | append: O(1)"},
    {"id": "code-c27", "unit_id": "code5-data-collections", "topic": "Linked List Tradeoff", "difficulty": "medium", "card_type": "concept", "front": "Contrast Linked List vs Array performance on `insert_front` vs `read_by_index(i)`:", "back": "Linked List splices a new head in **O(1)** without shifting, yet jumping to index `i` takes **O(n)** pointer hopping!", "hint": "Pointer flexibility trades away direct stride arithmetic.", "formula_or_smiles": "LL: head O(1), index O(n)"},
    {"id": "code-c28", "unit_id": "code5-data-collections", "topic": "Hash Table Key Lookup", "difficulty": "easy", "card_type": "concept", "front": "How does a Hash Map / Dict look up `'alice'` in O(1) average time across 1,000,000 users?", "back": "Hashes `'alice'` mathematically straight into a bucket index, checking only that bucket instead of scanning all users!", "hint": "Key -> Hash -> Bucket Offset.", "formula_or_smiles": "bucket = hash(key) % cap => O(1)"},
    {"id": "code-c29", "unit_id": "code5-data-collections", "topic": "Eliminating O(n²) Membership Scans", "difficulty": "medium", "card_type": "intuition", "front": "Why is building a `set(whitelist)` once before a 10,000-row loop orders of magnitude faster than checking `row in whitelist_list`?", "back": "List membership scans 10,000×N (`O(N*M)`), whereas hash-set membership runs 10,000×1 (`O(N + M)`)!", "hint": "Replace inner linear scans with O(1) hash hits.", "formula_or_smiles": "Loop * Hash O(1) = O(N)"},
    {"id": "code-c30", "unit_id": "code5-data-collections", "topic": "Ordered Index vs Key Lookup", "difficulty": "easy", "card_type": "concept", "front": "When do you prefer a contiguous Array over a Hash Map?", "back": "When items live naturally at sequential numeric slots, require compact sorted scans, or need top CPU cache locality!", "hint": "Dense numbers + CPU cache stride.", "formula_or_smiles": "Index seq -> Array | Named key -> Dict"},

    {"id": "code-c31", "unit_id": "code6-bugs-testing", "topic": "Off-by-One Loop Bounds", "difficulty": "easy", "card_type": "concept", "front": "How many loop iterations run in `for i in range(0, 5)` vs `for i in range(1, 5)`?", "back": "`range(0, 5)` yields **5** items (`0,1,2,3,4`); `range(1, 5)` stops BEFORE `5`, yielding only **4** (`1,2,3,4`)!", "hint": "Half-open interval [start, stop).", "formula_or_smiles": "len(range(a, b)) = b - a"},
    {"id": "code-c32", "unit_id": "code6-bugs-testing", "topic": "Last Index Fencepost", "difficulty": "easy", "card_type": "formula", "front": "For a 0-indexed array of length `N`, why does reading `arr[N]` crash out-of-bounds?", "back": "Valid indices run strictly from `0` through `N - 1` (`N` slots total)!", "hint": "Last valid index is N - 1.", "formula_or_smiles": "0 <= idx <= len - 1"},
    {"id": "code-c33", "unit_id": "code6-bugs-testing", "topic": "While-Loop Variant", "difficulty": "medium", "card_type": "intuition", "front": "Before running `while x > 0: x //= 2`, how can you guarantee it will NEVER infinite-loop?", "back": "Notice `x // 2 < x` holds strictly for EVERY integer `x >= 1` (`1 // 2 == 0`), proving finite steps to `0`!", "hint": "Show strict positive decrease toward threshold.", "formula_or_smiles": "x >= 1 => x // 2 <= x - 1 => halts"},
    {"id": "code-c34", "unit_id": "code6-bugs-testing", "topic": "Essential Boundary Cases", "difficulty": "easy", "card_type": "concept", "front": "Which four tiny inputs immediately catch most collection and algorithm bugs before shipping?", "back": "Empty `[]`, single item `[x]`, all-identical duplicates, and already-sorted / reversed boundaries!", "hint": "Stress the edges, not just the middle.", "formula_or_smiles": "[], [x], duplicates, extremes"},
    {"id": "code-c35", "unit_id": "code6-bugs-testing", "topic": "Hypothesis-Driven Debugging", "difficulty": "medium", "card_type": "intuition", "front": "What beats staring at 200 lines of broken code guessing random edits?", "back": "State an explicit hypothesis of expected state at line K, trace or assert actual variables there, and bisect the mismatch!", "hint": "Scientific method on state traces.", "formula_or_smiles": "Hypothesize -> Trace State -> Bisect"},
    {"id": "code-c36", "unit_id": "code6-bugs-testing", "topic": "Assert Invariants Early", "difficulty": "medium", "card_type": "concept", "front": "Why do failing fast with clear assertions (`assert size >= 0`) shorten debugging dramatically?", "back": "Failing immediately at the corrupted assumption pinpoints root cause instead of letting garbage state cascade silently far downstream!", "hint": "Fail loud at source, not silently 5 calls later.", "formula_or_smiles": "Fail Fast > Silent Corruption"},
]


def get_full_coding_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "coding",
        "title": "Programming Foundations & How Code Runs",
        "subtitle": "Line-by-Line State Traces, Reference Aliasing, Call Stack Frames, Short-Circuit Logic & Collection Big-O Intuition",
        "units": CODING_UNITS,
        "labs": CODING_LABS,
        "exec_presets": EXEC_PRESETS,
        "stack_presets": STACK_PRESETS,
        "logic_presets": LOGIC_PRESETS,
        "collections_presets": COLLECTIONS_PRESETS,
        "quiz_questions": CODING_QUIZ_QUESTIONS,
        "rubric_challenges": CODING_RUBRIC_CHALLENGES,
        "landmarks": CODING_LANDMARKS,
        "library": CODING_LIBRARY,
        "glossary": CODING_GLOSSARY,
        "related_videos": CODING_RELATED_VIDEOS,
        "srs_cards": CODING_SRS_CARDS,
    }
