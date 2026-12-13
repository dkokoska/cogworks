import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { SystemsLabAction } from "../../core/types";

export const SYSTEMS_CODEX_CHAPTERS: CodexChapter<SystemsLabAction>[] = [
  {
    id: "sys-ch-1",
    unitId: "sys1-bits",
    chapterNum: 1,
    code: "Chapter 1 · Unit 1",
    title: "Binary Bits, Hexadecimal & Two's Complement",
    subtitle: "How Hardware Adders Unify Signed & Unsigned Math",
    accent: "#06b6d4",
    readMinutes: 5,
    hook: "Computers don't build separate circuits for subtraction! Flipping every bit and adding `1` (`~x + 1`) turns subtraction into plain binary addition modulo `2ⁿ`.",
    keyTakeaway:
      "One hex digit packs 4 bits cleanly (`2⁴ = 16`), while Two's Complement eliminates duplicate `-0` and lets `0xFF + 1` wrap seamlessly back to zero (`-1 + 1 = 0`).",
    labId: "sys-lab-1",
    labTitle: "Lab 1: Stack Frames & Heap",
    sections: [
      {
        id: "sys1-twos",
        heading: "1. Two's Complement Cheat Table (8-Bit)",
        body: "| Decimal | Binary (`8 bits`) | Hex | Why |\n| :---: | :---: | :---: | :--- |\n| `+1` | `00000001` | `0x01` | Lowest positive value |\n| `+127` | `01111111` | `0x7F` | Highest signed 8-bit positive |\n| `-128` | `10000000` | `0x80` | Sign bit flips weight negative |\n| `-1` | `11111111` | `0xFF` | Add `+1` wraps cleanly to `0x00`! |",
        links: [
          { label: "Inspect Stack/Heap Addresses", description: "Push stack frames and inspect hex addresses", kind: "sandbox", action: { tab: "memory-lab" } },
        ],
      },
    ],
  },
  {
    id: "sys-ch-2",
    unitId: "sys2-stack-heap",
    chapterNum: 2,
    code: "Chapter 2 · Unit 2",
    title: "Call Stack Frames vs. Dynamic Heap RAM",
    subtitle: "Why Stack Beats Heap Speed — Yet Heap Enables Dynamic Lifetimes",
    accent: "#3b82f6",
    readMinutes: 5,
    hook: "Every function call stacks a tidy plate of local variables on top; returning simply drops that plate in one single register instruction (`SP += frame`). Dynamic objects escaping scope must live on the Heap instead.",
    keyTakeaway:
      "Stack handles tiny short-lived locals effortlessly; Heap grants long lifetime and megabyte flexibility—requiring `free()` or RAII destructors to prevent leaks!",
    labId: "sys-lab-2",
    labTitle: "Lab 2: Trigger & Fix Leaks",
    featuredDemoId: "systems-memory",
    featuredDemoLabel: "Push Stack, Leak Heap & Free",
    sections: [
      {
        id: "sys2-diff",
        heading: "1. Stack vs. Heap Side-by-Side",
        body: "| Property | Call Stack | Dynamic Heap |\n| :--- | :--- | :--- |\n| Alloc Cost | `O(1)` (~1 CPU cycle) | OS/Allocator search (`ns–µs`) |\n| Lifetime | Tied strictly to `{ }` function exit | Survives until `free()` / GC sweep |\n| Size Limit | Bounded (~1–8 MB per thread) | System RAM (multi-GB) |\n| Failure Mode | Stack Overflow (infinite recursion) | Memory Leak or Heap Fragmentation |",
        links: [
          { label: "Open Stack & Heap Inspector", description: "Push calls, malloc blocks & trigger leaks intentionally", kind: "sandbox", action: { tab: "memory-lab" } },
        ],
      },
    ],
  },
  {
    id: "sys-ch-3",
    unitId: "sys3-pointers",
    chapterNum: 3,
    code: "Chapter 3 · Unit 3",
    title: "Pointers, Strides & Use-After-Free Bugs",
    subtitle: "How Stale Memory Addresses Break Games & Open Security Exploits",
    accent: "#f59e0b",
    readMinutes: 5,
    hook: "A pointer isn't black magic—it's a street number (`0x4008`) pointing into a row of numbered mailboxes. Freeing the house without burning old sticky notes creates a Dangling Pointer hazard!",
    keyTakeaway:
      "Freeing Heap RAM without nulling pointers (`p = nullptr`) or using RAII triggers Use-After-Free corruption—accounting for most severe C/C++ crashes and CVEs.",
    labId: "sys-lab-3",
    labTitle: "Lab 3: Catch Dangling Pointers",
    sections: [
      {
        id: "sys3-uaf",
        heading: "1. Use-After-Free & Pointer Stride",
        body: "- **Type scaling:** On `int32_t* p = 0x1000`, advancing `p + 1` steps cleanly `+4` bytes to `0x1004` (`+sizeof(T)`).\n- **Use-After-Free:** If `free(p)` runs yet stale code writes `*p = admin`, an attacker refilling that freed address hijacks control flow!",
        callout: {
          kind: "myth",
          title: "free(ptr) Does NOT Zero ptr!",
          body: "Calling `free(ptr)` hands RAM back to the allocator—it leaves `ptr` still holding that stale numeric address unless you explicitly write `ptr = nullptr` (or use `unique_ptr`).",
        },
        links: [
          { label: "Trigger Dangling Warning Live", description: "Free a heap block while stack frame holds pointer", kind: "sandbox", action: { tab: "memory-lab" } },
        ],
      },
    ],
  },
  {
    id: "sys-ch-4",
    unitId: "sys4-cache",
    chapterNum: 4,
    code: "Chapter 4 · Unit 4",
    title: "CPU Cache Lines & Spatial Locality (`20×` Free Speed)",
    subtitle: "Why Contiguous `Row-Major` Loops Crush Strided Scans",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Think of DRAM like a grocery store 20 minutes away, and L1 Cache as your kitchen counter. You never drive 20 minutes just for ONE grape—CPUs always haul an entire 64-byte crate home!",
    keyTakeaway:
      "Packing arrays densely (`Row-Major` + `SoA` structs) ensures nearly every read lands inside already-fetched 64-byte L1 cache lines, accelerating tight loops 10–30× cleanly.",
    labId: "sys-lab-4",
    labTitle: "Lab 4: Cache Locality Race",
    featuredDemoId: "systems-cache",
    featuredDemoLabel: "Race Row vs Column Cache Hits",
    sections: [
      {
        id: "sys4-soa",
        heading: "1. Array-of-Structs (`AoS`) vs. Structure-of-Arrays (`SoA`)",
        body: "- **`AoS` (`Actor actors[1000]`):** Physics updating `pos.x` pulls 500 bytes of textures, sounds & names per actor into L1!\n- **`SoA` (`float posX[1000]`):** Packs `16` floats straight into ONE 64-byte L1 fetch cleanly!",
        links: [
          { label: "Race Row vs Column Locality", description: "Compare L1 hit rates and simulated CPU cycles", kind: "sandbox", action: { tab: "cache-lab" } },
        ],
      },
    ],
  },
  {
    id: "sys-ch-5",
    unitId: "sys5-gc-raii",
    chapterNum: 5,
    code: "Chapter 5 · Unit 5",
    title: "Deterministic RAII vs. Garbage Collection Hitches",
    subtitle: "Surviving the 16.6ms 60fps Frame Budget",
    accent: "#a855f7",
    readMinutes: 5,
    hook: "Your game runs effortlessly at 120 FPS—except every 3 seconds it freezes for 28 milliseconds. Why? Per-frame heap churn just forced a Stop-the-World Garbage Collection pause!",
    keyTakeaway:
      "C++ RAII binds cleanup straight to deterministic scope destructors, while real-time engines pair `Object Pools` with zero-allocation hot loops so frame times never spike above `16.67 ms`.",
    labId: "sys-lab-5",
    labTitle: "Lab 5: Cure GC Spikes",
    featuredDemoId: "systems-gc",
    featuredDemoLabel: "Compare RAII vs GC Spikes",
    sections: [
      {
        id: "sys5-ue5",
        heading: "1. Unreal Engine 5 Memory Hygiene",
        body: "- Keep tight frame arrays inside `TArray` value buffers (`SoA` friendly).\n- Tag long-lived `UObject*` pointers with `UPROPERTY()` so Unreal's incremental GC never collects actors behind your back.\n- Pre-allocate projectile/particle **Object Pools** cleanly instead of calling `SpawnActor` 50 times/sec!",
        links: [
          { label: "Inspect 60fps Frame Oscilloscope", description: "Watch Stop-the-World GC hitches vs flat RAII", kind: "sandbox", action: { tab: "gc-lab" } },
        ],
      },
    ],
  },
  {
    id: "sys-ch-6",
    unitId: "sys6-concurrency",
    chapterNum: 6,
    code: "Chapter 6 · Unit 6",
    title: "Threads, Data Races, Deadlocks & False Sharing",
    subtitle: "Coordination Rules Across Multi-Core CPUs",
    accent: "#f43f5e",
    readMinutes: 5,
    hook: "Two workers increment `hits++` cleanly 1,000 times in parallel—and finish at `1,342` instead of `2,000`! Even simple `++` splits into Load → Add → Store across cores unless synchronized.",
    keyTakeaway:
      "Eliminate races using hardware `std::atomic` / mutexes, stop AB–BA deadlocks via strict global lock ordering, and pad per-thread counters by 64 bytes against false sharing.",
    labId: "sys-lab-6",
    labTitle: "Lab 6: Concurrency Rules",
    sections: [
      {
        id: "sys6-rules",
        heading: "1. Three Laws of Clean Multi-Threading",
        body: "1. **Never share unguarded mutable writes:** Use `std::atomic` or a `mutex` (`lock_guard` RAII).\n2. **Global lock order (`A -> B`):** If every thread acquires locks in matching rank order, circular deadlock becomes mathematically impossible.\n3. **Pad hot thread counters (`alignas(64)`):** Keeps independent cores from fighting over the same 64B L1 cache line!",
        links: [
          { label: "Review Concurrency Table in Atlas", description: "Inspect locks, atomics & false sharing", kind: "atlas", action: { tab: "atlas", atlasSection: "performance" } },
        ],
      },
    ],
  },
];
