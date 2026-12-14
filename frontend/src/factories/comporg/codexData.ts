import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { ComporgLabAction } from "../../core/types";

export const COMPORG_CODEX_CHAPTERS: CodexChapter<ComporgLabAction>[] = [
  {
    id: "comporg-ch1-silicon",
    unitId: "co1-silicon",
    chapterNum: 1,
    code: "Chapter 1 · Silicon & CMOS",
    title: "Doped MOSFET Switches & Quadratic Dynamic Power (αCV²f)",
    subtitle: "Why Complementary Pull-Up / Pull-Down Networks Built Modern Billions-of-FET Dies",
    accent: "#818cf8",
    readMinutes: 6,
    hook: "A modern processor packs over 100 billion switches onto a thumbnail without vaporizing—how do transistors stay cold until a wire flips?",
    keyTakeaway:
      "Static CMOS pairs **PMOS pull-ups** (active on `0`) against **NMOS pull-downs** (active on `1`) so steady-state current is near zero; switching heat scales quadratically with **`Vdd²`**, explaining why clocks froze near ~4 GHz.",
    featuredDemoId: "comporg-gates",
    featuredDemoLabel: "Probe CMOS FETs Live",
    labId: "colab-1-cmos",
    labTitle: "Lab 1: CMOS & NAND Power",
    sections: [
      {
        id: "co-1-cmos",
        heading: "1. Complementary Conduction & Quadratic V² Scaling",
        body: "Inside a CMOS `NAND` gate, two PMOS transistors sit in **parallel** pulling to `VDD`, while two NMOS transistors sit in **series** pulling to `GND`. Whenever A and B hold steady binary levels, at least one half is broken open—so dynamic heat concentrates inside **`P = α C V² f`** when charging gate capacitances.",
        links: [
          {
            label: "Raise Vdd to 1.4V on CMOS NAND",
            description: "Watch dynamic µW nearly double quadratically (1.96×)",
            kind: "sandbox",
            action: { tab: "gates-lab", gate: "NAND", a: 1, b: 1, vdd: 1.4 },
          },
        ],
      },
    ],
  },
  {
    id: "comporg-ch2-boolean",
    unitId: "co2-boolean",
    chapterNum: 2,
    code: "Chapter 2 · Universal NAND",
    title: "Boolean Algebra, De Morgan Duality & All-NAND CPUs",
    subtitle: "Synthesizing NOT, AND, OR & XOR Cleanly Out of One Primitive Cell",
    accent: "#6366f1",
    readMinutes: 5,
    hook: "You don't need 10 different transistor recipes to build a computer—one repeating 4-FET NAND cell can synthesize any logic gate in the universe.",
    keyTakeaway:
      "By **De Morgan's Law** (`!(A·B) = !A + !B`) and Shannon's switching theorem, tying NAND inputs yields NOT, chaining two makes AND, and **4 universal NANDs build exact XOR**.",
    featuredDemoId: "comporg-gates",
    featuredDemoLabel: "Trace 4-NAND XOR",
    labId: "colab-1-cmos",
    labTitle: "Lab 1: Universal NAND Mesh",
    sections: [
      {
        id: "co-2-nand",
        heading: "1. From Sum-of-Products to 4-NAND XOR",
        body: "Set `u1 = NAND(A, B)`, then feed `(A, u1)` and `(B, u1)` into `u2` and `u3`, and combine `NAND(u2, u3)`. Every asymmetric pair (`0,1` or `1,0`) drops through clean 1s to output `1`, while matching bits cancel cleanly to `0`.",
        links: [
          {
            label: "Trace 4-NAND Universal XOR Mesh",
            description: "Inspect intermediate nodes u1, u2, u3 live",
            kind: "sandbox",
            action: { tab: "gates-lab", gate: "NAND_XOR", a: 1, b: 0, vdd: 1.0 },
          },
        ],
      },
    ],
  },
  {
    id: "comporg-ch3-alu",
    unitId: "co3-alu",
    chapterNum: 3,
    code: "Chapter 3 · 4-Bit Ripple ALU",
    title: "Two's Complement Arithmetic, Carry Chains & Z/N/C/V Flags",
    subtitle: "How One Adder Subtracts via A + (~B) + 1 and Flags Signed Wraparound Instantly",
    accent: "#38bdf8",
    readMinutes: 6,
    hook: "Inside signed 4-bit hardware, `7 + 1` produces `1000` (`−8`) while unsigned math reads `8`. How does the CPU know whether an overflow bug occurred?",
    keyTakeaway:
      "Signed overflow equals **`V = c_{n−1} ⊕ c_n`** (carry *into* the MSB sign bit differs from carry *out* of the MSB), cleanly distinct from unsigned carry-out **`C = c_n`**.",
    featuredDemoId: "comporg-alu",
    featuredDemoLabel: "Trigger 7 + 1 Overflow",
    labId: "colab-2-alu",
    labTitle: "Lab 2: 4-Bit ALU & Flags",
    sections: [
      {
        id: "co-3-alu",
        heading: "1. Unified Add/Sub Datapath & Status Flags",
        body: "Because `−B = (~B) + 1` in two's complement arithmetic, feeding inverted `B` with carry-in `c0 = 1` turns an adder straight into a subtractor—leaving hardware flags **`Z`** (zero), **`N`** (MSB=1), **`C`** (unsigned carry), and **`V`** (signed overflow) ready for conditional branches (`BEQ`, `BLT`).",
        links: [
          {
            label: "Run 7 + 1 = −8 Signed Overflow",
            description: "Watch c3=1 vs c4=0 light up Flag V=1",
            kind: "sandbox",
            action: { tab: "alu-lab", a: 7, b: 1, op: "ADD", signedMode: true },
          },
        ],
      },
    ],
  },
  {
    id: "comporg-ch4-sequential",
    unitId: "co4-sequential",
    chapterNum: 4,
    code: "Chapter 4 · Clocks & FSMs",
    title: "Bistable Latches, Edge-Triggered D Flip-Flops & Metastability",
    subtitle: "Holding Bit State Across Clock Cycles While Respecting Setup & Hold Windows",
    accent: "#22d3ee",
    readMinutes: 5,
    hook: "Combinational gates forget inputs immediately when voltage drops. How do cross-coupled feedback loops trap a `1` cleanly without melting down?",
    keyTakeaway:
      "Rising clock edges isolate inputs inside **master–slave D flip-flops** so state updates synchronously cleanly—requiring **`T_clk >= t_cq + t_logic + t_setup`** to avoid metastability.",
    labId: "colab-4-architecture",
    labTitle: "Lab 4: Sequential & Cache Drills",
    sections: [
      {
        id: "co-4-fsm",
        heading: "1. Moore vs Mealy Machines & Timing Budgets",
        body: "**Moore machines** compute outputs strictly from registered state `Q` (glitch-free cleanly between ticks), whereas **Mealy machines** blend `Q` and live inputs `X` to respond one clock faster. Every critical combinational path between registers bounds maximum GHz clock speed.",
      },
    ],
  },
  {
    id: "comporg-ch5-pipeline",
    unitId: "co5-pipeline",
    chapterNum: 5,
    code: "Chapter 5 · 5-Stage Pipeline",
    title: "Instruction Concurrency (IF/ID/EX/MEM/WB), Forwarding & Hazards",
    subtitle: "Approaching CPI = 1.0 Throughput Despite RAW Data Dependencies & Branch Mispredicts",
    accent: "#a78bfa",
    readMinutes: 7,
    hook: "An instruction still needs 5 stages end-to-end—so how does pipelining speed CPUs up nearly 5× without shrinking individual stage delay?",
    keyTakeaway:
      "Pipelining multiplies instruction **throughput** (`CPI → 1.0`). **EX→EX forwarding** solves ALU RAW dependencies at zero cost, whereas **Load-Use** still incurs a **1-cycle bubble** because memory reads finish after MEM.",
    featuredDemoId: "comporg-pipeline",
    featuredDemoLabel: "Toggle Forwarding Bypass",
    labId: "colab-3-pipeline",
    labTitle: "Lab 3: RISC Pipeline Simulator",
    sections: [
      {
        id: "co-5-hazards",
        heading: "1. Data Bypass vs Load-Use Stall vs Branch Flush",
        body: "Compare `RAW ALU→ALU` with Forwarding OFF (stalls waiting for WB) vs Forwarding ON (`0 stalls`!). Then switch to `Load-Use`: since `LW` delivers RAM data after Cycle 4 (`MEM`), the dependent `ADD` must pause 1 cycle so `MEM→EX` can bypass legally.",
        links: [
          {
            label: "Eliminate ALU RAW Stalls With Forwarding",
            description: "See CPI drop cleanly when bypass paths engage",
            kind: "sandbox",
            action: { tab: "pipeline-lab", programId: "raw_alu", forwarding: true, branchPredictor: "dynamic" },
          },
          {
            label: "Inspect Mandatory Load-Use Bubble",
            description: "Watch LW force 1 bubble even with bypass hardware",
            kind: "sandbox",
            action: { tab: "pipeline-lab", programId: "load_use", forwarding: true, branchPredictor: "dynamic" },
          },
        ],
      },
    ],
  },
  {
    id: "comporg-ch6-memory",
    unitId: "co6-memory-ilp",
    chapterNum: 6,
    code: "Chapter 6 · Caches & Amdahl",
    title: "Memory Hierarchy, 64B Spatial Locality & Amdahl's Parallel Wall",
    subtitle: "Why DRAM Takes ~240 CPU Cycles and Serial Tail Fractions Cap Infinite Cores",
    accent: "#f472b6",
    readMinutes: 6,
    hook: "Your CPU performs integer adds in 0.3 nanoseconds—yet fetching one uncached DRAM integer steals ~80 nanoseconds (~240 clock cycles standing idle!).",
    keyTakeaway:
      "SRAM L1–L3 caches slice addresses `[Tag | Index | Offset]` to capture temporal & spatial locality across 64-byte bursts, while **Amdahl's Law `S <= 1/(1−p)`** caps multi-core speedups strictly by serial code.",
    labId: "colab-4-architecture",
    labTitle: "Lab 4: Cache & Amdahl Drills",
    sections: [
      {
        id: "co-6-wall",
        heading: "1. The 3Cs of Cache Misses & Iron Law",
        body: "Performance follows the Iron Law **`Time = IC × CPI × T_clk`**. Compilers shrink instruction count (`IC`), out-of-order engines hide DRAM stalls cleanly, and N-way set associativity trims Conflict thrashing misses.",
      },
    ],
  },
];
