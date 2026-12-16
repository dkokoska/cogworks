"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Digital Logic & Computer Architecture."""

from __future__ import annotations

from typing import Any

COMPORG_UNITS: list[dict[str, Any]] = [
    {
        "id": "co1-silicon",
        "code": "Unit 1",
        "title": "Silicon Doping, MOSFET Switches & CMOS Power Physics",
        "subtitle": "From P-N Junctions and Complementary Pull-Up/Pull-Down FETs to P = αCV²f",
        "duration_min": 22,
        "accent": "#818cf8",
        "description": "See how doped crystalline silicon forms voltage-controlled NMOS/PMOS switches—and why complementary CMOS draws almost zero static current until gates switch capacitances.",
        "key_concepts": ["n-type / p-type Silicon", "NMOS vs PMOS Inversion", "Complementary Pull-Up/Down", "Dynamic Power αCV²f", "Dennard Scaling Wall"],
    },
    {
        "id": "co2-boolean",
        "code": "Unit 2",
        "title": "Boolean Algebra, De Morgan's Laws & Universal NAND Logic",
        "subtitle": "Why Any Computable Function Collapses Into One Universal 4-Transistor Gate",
        "duration_min": 20,
        "accent": "#6366f1",
        "description": "Prove Shannon's 1938 insight bridging symbolic Boolean logic directly to switching networks, apply De Morgan's duality, and build NOT, AND, OR & XOR purely out of NANDs.",
        "key_concepts": ["De Morgan's Duality", "NAND Universality", "Sum-of-Products Minterms", "Shannon Switching Theorem", "4-NAND XOR Mesh"],
    },
    {
        "id": "co3-alu",
        "code": "Unit 3",
        "title": "Combinational Circuits: Multiplexers, Ripple Adders & 4-Bit ALU",
        "subtitle": "Two's Complement Encoding, Carry Chains & Signed Overflow Detection (V = c3 ⊕ c4)",
        "duration_min": 24,
        "accent": "#38bdf8",
        "description": "Wire Half-Adders and Full-Adders into a ripple-carry 4-bit ALU, invert-and-add-1 to subtract without separate subtractors, and decode Z/N/C/V hardware flags.",
        "key_concepts": ["Full-Adder Carry Chain", "Two's Complement −2^(n−1)", "Zero/Neg/Carry/Overflow Flags", "Signed c_n-1 ⊕ c_n", "MUX Opcode Select"],
    },
    {
        "id": "co4-sequential",
        "code": "Unit 4",
        "title": "Sequential State, Edge-Triggered Flip-Flops & Clocked FSMs",
        "subtitle": "Breaking Feedback Loops With Rising Clock Edges, Setup/Hold Windows & Mealy/Moore Machines",
        "duration_min": 22,
        "accent": "#22d3ee",
        "description": "Transform combinational gates into memory using cross-coupled SR latches and master-slave D flip-flops—and understand why setup-time violations freeze clock frequencies.",
        "key_concepts": ["SR Latch Bistability", "D Flip-Flop Edge Trigger", "Setup & Hold Margins", "Metastability Risk", "Finite State Machines"],
    },
    {
        "id": "co5-pipeline",
        "code": "Unit 5",
        "title": "Instruction Set Architecture (ISA) & 5-Stage RISC Pipeline",
        "subtitle": "IF / ID / EX / MEM / WB Concurrency, EX→EX Forwarding, Load-Use Bubbles & Branch Flushes",
        "duration_min": 26,
        "accent": "#a78bfa",
        "description": "Walk an instruction through a 5-stage RISC datapath, uncover RAW data hazards and Load-Use latency stalls, and resolve control hazards with dynamic branch predictors.",
        "key_concepts": ["RISC vs CISC Tradeoff", "5-Stage IF/ID/EX/MEM/WB", "EX→EX Bypass Forwarding", "1-Cycle Load-Use Bubble", "BTB Branch Speculation"],
    },
    {
        "id": "co6-memory-ilp",
        "code": "Unit 6",
        "title": "Memory Hierarchy, Caches, Superscalar ILP & Amdahl's Law",
        "subtitle": "Conquering the Memory Wall, Tag-Index-Offset Cache Mapping & Parallel Speedup Ceilings",
        "duration_min": 24,
        "accent": "#f472b6",
        "description": "Bridge sub-nanosecond registers to 100-ns DRAM via SRAM cache associativity, write-back policies, superscalar out-of-order execution, and Amdahl's serial bottleneck limit.",
        "key_concepts": ["Memory Latency Wall", "Direct vs Set-Associative Cache", "Spatial & Temporal Locality", "Out-of-Order ROB", "Amdahl's Law Ceiling"],
    },
]

COMPORG_LABS: list[dict[str, Any]] = [
    {
        "id": "colab-1-cmos",
        "unit_id": "co1-silicon",
        "title": "Lab 1 · Probe CMOS Pull-Up/Pull-Down & Universal 4-NAND XOR",
        "difficulty": "Foundational",
        "duration_min": 9,
        "goal": "Inspect complementary PMOS/NMOS conduction paths and watch dynamic switching power scale quadratically with Vdd².",
        "steps": [
            {"id": "co1-s1", "title": "Inspect NAND Conduction & Quadratic Vdd Power", "instruction": "Open CMOS & NAND Gates Lab with gate='NAND', A=1, B=1 and compare Vdd = 1.0V vs 1.4V.", "intuition": "Raising Vdd just 40% doubles P_dyn (1.4² ≈ 1.96×), explaining why modern chips stalled past ~4 GHz and shifted multi-core.", "takeaway": "P_dyn = α C V² f makes voltage reduction the strongest lever in chip design.", "action": {"tab": "gates-lab", "gate": "NAND", "a": 1, "b": 1, "vdd": 1.4}},
            {"id": "co1-s2", "title": "Build XOR From Pure Universal NAND Gates", "instruction": "Select gate='NAND_XOR' with A=1, B=0 and trace intermediate nodes u1, u2, u3.", "intuition": "Just 4 identical 4-FET NAND blocks synthesize exclusive-OR without any custom silicon primitive!", "takeaway": "Completeness of NAND lets entire CPUs compile down to one repeating transistor cell.", "action": {"tab": "gates-lab", "gate": "NAND_XOR", "a": 1, "b": 0, "vdd": 1.0}},
        ],
    },
    {
        "id": "colab-2-alu",
        "unit_id": "co3-alu",
        "title": "Lab 2 · Trigger 4-Bit Signed Overflow & Carry Flags Inside the ALU",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "See why signed overflow (V = c3 ⊕ c4) differs cleanly from unsigned carry-out (C = c4).",
        "steps": [
            {"id": "co2-s1", "title": "Compute 7 + 1 = −8 Signed Wraparound", "instruction": "Open 4-Bit ALU Lab in signed mode and run 7 + 1 (0111 + 0001).", "intuition": "Carry enters the sign bit (c3=1) while carry-out c4=0, setting V = c3 ⊕ c4 = 1 because two positives summed negative!", "takeaway": "Hardware checks V = c3 ⊕ c4 instantaneously without comparing signs in software.", "action": {"tab": "alu-lab", "a": 7, "b": 1, "op": "ADD", "signedMode": True}},
            {"id": "co2-s2", "title": "Compare Two's Complement Subtraction (5 − 5 = 0)", "instruction": "Switch ALU opcode to SUB with A=5, B=5 and check flags Z, N, C, V.", "intuition": "SUB computes A + (~B) + 1 = 0101 + 1010 + 1 = 1_0000: result is 0000 so Z=1 and unsigned C=1 (no borrow!).", "takeaway": "A single adder plus XOR B-inverter performs both addition and subtraction seamlessly.", "action": {"tab": "alu-lab", "a": 5, "b": 5, "op": "SUB", "signedMode": True}},
        ],
    },
    {
        "id": "colab-3-pipeline",
        "unit_id": "co5-pipeline",
        "title": "Lab 3 · Eliminate RAW Stalls With Bypassing & Expose Load-Use Bubbles",
        "difficulty": "Core",
        "duration_min": 11,
        "goal": "Measure CPI before and after EX→EX forwarding, Load-Use memory waits, and dynamic branch prediction.",
        "steps": [
            {"id": "co3-s1", "title": "Turn EX→EX Forwarding OFF vs ON", "instruction": "Open Pipeline Lab with 'RAW ALU→ALU', toggle Forwarding OFF then ON, and compare total cycles.", "intuition": "Without bypassing, consumer instructions stall waiting for WB; forwarding routes EX output directly to the next cycle's ALU input for 0 stalls!", "takeaway": "Register-to-register RAW hazards dissolve cleanly with ALU bypass multiplexers.", "action": {"tab": "pipeline-lab", "programId": "raw_alu", "forwarding": True, "branchPredictor": "dynamic"}},
            {"id": "co3-s2", "title": "Observe Mandatory 1-Cycle Load-Use Bubble", "instruction": "Switch program to 'Load-Use Hazard' with Forwarding ON and inspect Cycle 3.", "intuition": "Because LW doesn't fetch memory data until MEM finishes, forwarding backward in time is impossible—forcing 1 stall cycle.", "takeaway": "Compilers reorder independent instructions right after loads to fill that 1-cycle slot cleanly.", "action": {"tab": "pipeline-lab", "programId": "load_use", "forwarding": True, "branchPredictor": "dynamic"}},
        ],
    },
    {
        "id": "colab-4-architecture",
        "unit_id": "co6-memory-ilp",
        "title": "Lab 4 · Drill Flip-Flops, Caches & Amdahl's Law",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Unify transistor physics, two's complement math, pipeline CPI, and cache misses.",
        "steps": [
            {"id": "co4-s1", "title": "Complete Units 1–6 Architecture Drills", "instruction": "Practice Units 1–6 in Proving Grounds and inspect Hardware Constants in the Atlas.", "intuition": "Every layer—from MOSFET channel doping up to speculative ROBs—trades area, latency, and energy per bit.", "takeaway": "Software speed lives inside memory hierarchy and hazard physics.", "action": {"tab": "drills", "unitId": "co1-silicon"}},
        ],
    },
]

COMPORG_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "co-q01", "unit_id": "co1-silicon", "question": "In CMOS dynamic switching power P = α C V² f, which change cuts dynamic chip power most dramatically for the same workload?", "options": ["Doubling clock frequency f", "Halving supply voltage Vdd (power drops ~4× quadratically!)", "Adding more parallel PMOS pull-ups", "Increasing load capacitance C"], "correct_index": 1, "explanation": "Power scales linearly with f and C, but quadratically with Vdd²—lowering voltage is the single strongest energy lever in silicon."},
    {"id": "co-q02", "unit_id": "co1-silicon", "question": "Why does an undamaged static CMOS NAND gate draw virtually ZERO steady-state DC current when inputs are stably 0 or 1?", "options": ["CMOS lacks silicon junctions", "Pull-up (PMOS) and pull-down (NMOS) networks are strictly complementary—one path breaks VDD↔GND whenever the other closes", "Clocks turn VDD off every cycle", "NAND outputs float tri-state"], "correct_index": 1, "explanation": "Static CMOS only connects output either to VDD or to GND cleanly, dissipating significant current chiefly when charging/discharging capacitive wires during transitions."},
    {"id": "co-q03", "unit_id": "co2-boolean", "question": "By De Morgan's Law, what logic gate equals NOT(A) OR NOT(B)?", "options": ["AND(A, B)", "NAND(A, B) = NOT(A AND B)", "XOR(A, B)", "NOR(A, B)"], "correct_index": 1, "explanation": "!(A · B) = !A + !B cleanly swaps AND/OR while inverting inputs/outputs, unifying parallel PMOS pull-ups inside NAND."},
    {"id": "co-q04", "unit_id": "co2-boolean", "question": "How many 2-input NAND gates are required at minimum to synthesize a standalone 2-input XOR(A, B) circuit?", "options": ["2 NAND gates", "4 NAND gates", "8 NAND gates", "16 NAND gates"], "correct_index": 1, "explanation": "u1=NAND(A,B), u2=NAND(A,u1), u3=NAND(B,u1), out=NAND(u2,u3) constructs exact XOR in 4 NAND gates (3 gate-delay levels)."},
    {"id": "co-q05", "unit_id": "co3-alu", "question": "What exact range of integers can an n-bit Two's-Complement signed register represent?", "options": ["0 to 2^n − 1", "−2^(n−1) to +(2^(n−1) − 1) (e.g., −8 to +7 in 4 bits)", "−(2^n − 1) to +(2^n − 1)", "−2^n to +2^n"], "correct_index": 1, "explanation": "Weighting the MSB as −2^(n−1) yields a single zero encoding (0000) and asymmetry of one extra negative value."},
    {"id": "co-q06", "unit_id": "co3-alu", "question": "In an n-bit ripple-carry adder, what Boolean gate cleanly computes the Signed Overflow flag (V)?", "options": ["Final carry-out c_n alone", "c_{n−1} XOR c_n (carry-IN to sign bit differs from carry-OUT of sign bit!)", "NOR of all sum bits", "Bit 0 carry-in"], "correct_index": 1, "explanation": "Adding two positives producing a negative (or vice versa) happens if and only if carry-in to MSB differs from carry-out."},
    {"id": "co-q07", "unit_id": "co4-sequential", "question": "What causes hardware 'metastability' inside an edge-triggered D flip-flop?", "options": ["Connecting D directly to GND", "Data D transitions inside the forbidden Setup/Hold time window around the rising clock edge", "Running clock too slowly", "Adding two inverters"], "correct_index": 1, "explanation": "Violating setup (t_su) or hold (t_h) leaves the internal latch balanced on a knife-edge between 0 and 1 for an unpredictable settling delay."},
    {"id": "co-q08", "unit_id": "co4-sequential", "question": "What defines a Moore Finite State Machine compared to a Mealy machine?", "options": ["Moore outputs depend strictly on current state Q (glitch-free between clock edges); Mealy outputs depend on current state Q AND live inputs X", "Moore uses zero flip-flops", "Mealy needs no clock", "Moore only counts downward"], "correct_index": 0, "explanation": "Moore machine outputs change synchronously right after clock edges, whereas Mealy can react one cycle earlier yet pass input glitches."},
    {"id": "co-q09", "unit_id": "co5-pipeline", "question": "Even with full EX→EX and MEM→EX forwarding hardware enabled, why does LW followed immediately by an ALU consumer still incur 1 stall bubble?", "options": ["LW skips EX", "Load data isn't returned from Data Memory until the END of MEM—one cycle too late for the consumer's EX stage!", "Register file has no read ports", "ALU uses two cycles"], "correct_index": 1, "explanation": "Forwarding backward in time is impossible; you can forward from end-of-MEM to EX only after stalling 1 cycle."},
    {"id": "co-q10", "unit_id": "co5-pipeline", "question": "In a 5-stage RISC CPU resolving branches in EX, what happens when static 'predict not taken' guesses wrong on a taken BEQ?", "options": ["Program crashes", "Two sequentially fetched wrong-path instructions in IF & ID must be FLUSHED (converted to NOP bubbles)", "Register R0 overwrites PC", "Memory cache clears completely"], "correct_index": 1, "explanation": "Squashing speculative IF/ID stages preserves architectural correctness at the cost of a 2-cycle branch misprediction penalty."},
    {"id": "co-q11", "unit_id": "co6-memory-ilp", "question": "If 10% of a workload is strictly sequential and cannot be parallelized, what is Amdahl's strict maximum speedup even with 1,000,000 CPU cores?", "options": ["100×", "10× (= 1 / 0.10) — serial code bounds parallel scaling rigidly!", "1,000,000×", "2×"], "correct_index": 1, "explanation": "S_max = 1 / ((1 − p) + p/N) → 1 / 0.10 = 10× as parallel cores N → ∞."},
    {"id": "co-q12", "unit_id": "co6-memory-ilp", "question": "When an array loops sequentially over contiguous elements arr[0], arr[1], arr[2], why do 64-byte CPU cache lines slash DRAM stalls dramatically?", "options": ["Registers enlarge to 64 bytes", "Spatial locality: fetching arr[0] pulls neighboring arr[1..15] into L1 SRAM automatically in the same burst!", "RAM switches to NAND flash", "Clock stalls pause DRAM refresh"], "correct_index": 1, "explanation": "Fetching an entire 64-byte block amortizes one slow main-memory miss across 16 adjacent 4-byte integers."},
]

COMPORG_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "co-rub-1", "unit_id": "co1-silicon", "topic": "Why Dennard Scaling Died & Multi-Core Took Over", "prompt": "Explain CMOS static vs dynamic power (P = αCV²f), why shrinking transistors stopped allowing free frequency scaling past ~4 GHz around 2005, and how Dark Silicon forced multi-core specialization.", "rubric_criteria": ["States P_dyn = α C V² f and highlights quadratic Vdd sensitivity", "Explains threshold voltage floor causing exponential subthreshold leakage when Vdd cannot drop below ~0.7V", "Connects thermal dissipation wall (TDP ceiling) to multi-core & accelerator specialization (Dark Silicon)"], "model_answer": "Under Dennard scaling, shrinking gate capacitance allowed dropping voltage cleanly so power density stayed constant while clocks climbed. Below ~90 nm, subthreshold leakage prevented lowering Vdd below ~0.7–1.0 V without corrupting noise margins. With V² pinned, pushing clocks faster hit an insurmountable ~100 W/cm² heat ceiling—forcing chip architects to freeze ~3–5 GHz clocks and spend transistor budgets on parallel cores and specialized matrix units ('Dark Silicon')."},
    {"id": "co-rub-2", "unit_id": "co3-alu", "topic": "Two's Complement Subtraction & Signed Overflow Hardware", "prompt": "Show how one 4-bit adder performs A − B via A + (~B) + 1, explain why Carry-out C ≠ Signed Overflow V, and verify both flags on 7 + 1 = −8 vs 15 + 2.", "rubric_criteria": ["Derives −B = ~B + 1 cleanly inside two's complement modular arithmetic", "Defines V = c_{n-1} ⊕ c_n and explains why C signals unsigned wrap while V signals signed sign-flip corruption", "Computes 7 + 1 = 0111 + 0001 = 1000 giving C=0, V=1 cleanly"], "model_answer": "In n-bit modular arithmetic, ~B + B = 2^n − 1 ≡ −1 (mod 2^n), so −B ≡ ~B + 1. Setting Cin=1 and inverting B feeds subtraction straight through the addition carry chain. For 7 + 1 (0111 + 0001 = 1000), carry enters MSB (c3=1) while carry-out c4=0: unsigned C=0 (8 fits cleanly!), whereas signed V = 1 ⊕ 0 = 1 signals corrupted sign wraparound to −8."},
    {"id": "co-rub-3", "unit_id": "co5-pipeline", "topic": "Hazards, Forwarding & Speculative Flush Penalties", "prompt": "Contrast Structural, Data (RAW), and Control hazards inside a 5-stage RISC pipeline; explain why EX→EX forwarding handles ALU-ALU chains with zero stalls yet Load-Use still needs 1 bubble.", "rubric_criteria": ["Distinguishes resource conflict (Structural), true operand dependence (RAW), and PC target uncertainty (Control)", "Traces timing of EX result availability (end of Cycle 3) vs Load MEM availability (end of Cycle 4)", "Explains how dynamic branch prediction predicts PC in IF to prevent squashing pipeline lanes"], "model_answer": "Structural hazards arise when two stages share hardware (solved via separate I-Cache & D-Cache). RAW data hazards occur when an instruction reads a register before an earlier instruction writes WB. An ALU result finishes by end of EX so EX→EX bypass muxes deliver it cleanly on the next cycle (0 stalls). However, LW data arrives only after MEM—one cycle too late for the next EX—requiring 1 Load-Use bubble. Control hazards squash speculative instructions when branches mispredict; dynamic BTBs keep CPI near 1.0."},
    {"id": "co-rub-4", "unit_id": "co6-memory-ilp", "topic": "Conquering the Memory Wall With Locality & Amdahl's Law", "prompt": "Explain how L1/L2/L3 caches exploit Temporal and Spatial locality to bridge 0.3 ns registers and 80 ns DRAM, and apply Amdahl's Law to bound infinite-core speedup.", "rubric_criteria": ["Defines Temporal locality (reuse soon) and Spatial locality (neighboring addresses in same cache line)", "Describes Tag / Index / Block-Offset address slicing and Compulsory/Capacity/Conflict 3Cs misses", "Writes Amdahl's Law S = 1 / ((1 − f) + f/N) showing serial tail limits infinite parallelization"], "model_answer": "Modern CPUs stall hundreds of cycles waiting on DRAM unless memory accesses hit tiny fast SRAM caches. Spatial locality loads whole 64B cache lines per miss so sequential scans hit L1 automatically; Temporal locality retains hot loop variables via LRU replacement. Finally, Amdahl's Law bounds any multi-core optimization: if fraction (1−f) stays strictly serial—such as lock contention or single-thread setup—no finite core count N can surpass 1/(1−f)."},
]

COMPORG_SRS_CARDS: list[dict[str, str]] = [
    {"id": "comporg-srs-01", "unit_id": "co1-silicon", "topic": "Dynamic CMOS Power Equation", "difficulty": "easy", "card_type": "Formula", "front": "State the CMOS dynamic switching power equation P_dyn and identify the strongest power lever.", "back": "P_dyn = α · C · V_dd² · f — because supply voltage V_dd enters QUADRATICALLY, cutting V_dd reduces energy sharply.", "hint": "Activity × capacitance × V² × freq", "formula_or_smiles": "P_dyn = α C V² f"},
    {"id": "comporg-srs-02", "unit_id": "co1-silicon", "topic": "PMOS vs NMOS Pull Network", "difficulty": "easy", "card_type": "Silicon", "front": "In complementary CMOS gates, which FET type builds the pull-up (VDD) network vs pull-down (GND) network, and why?", "back": "PMOS conducts ON when Gate = 0 (passes strong HIGH/VDD) in the pull-up tree; NMOS conducts ON when Gate = 1 (passes strong LOW/GND) in the pull-down tree.", "hint": "PMOS=0 pulls UP, NMOS=1 pulls DOWN", "formula_or_smiles": "PMOS→VDD | NMOS→GND"},
    {"id": "comporg-srs-03", "unit_id": "co1-silicon", "topic": "CMOS NAND Topology", "difficulty": "medium", "card_type": "Circuit", "front": "Why does a CMOS NAND gate arrange its two PMOS transistors in PARALLEL and its two NMOS transistors in SERIES?", "back": "Output goes LOW only if BOTH A=1 AND B=1 (series NMOS closes path to GND), whereas EITHER A=0 OR B=0 closes one parallel PMOS path to VDD!", "hint": "Pull-down needs A AND B; pull-up needs !A OR !B", "formula_or_smiles": "PMOS || , NMOS —"},
    {"id": "comporg-srs-04", "unit_id": "co1-silicon", "topic": "Dennard Scaling Breakdown", "difficulty": "medium", "card_type": "Scaling", "front": "What physical limit ended Dennard frequency scaling around 2005 and triggered the multi-core era?", "back": "Subthreshold current leakage halted V_dd reduction (~0.7–1V floor), locking P = αCV²f densities into a hard thermal power wall above ~4 GHz ('Dark Silicon').", "hint": "Voltage floor + thermal wall", "formula_or_smiles": "V_th floor → Leak → Multi-Core"},
    {"id": "comporg-srs-05", "unit_id": "co2-boolean", "topic": "De Morgan's Laws", "difficulty": "easy", "card_type": "Boolean", "front": "State both forms of De Morgan's Duality Theorem.", "back": "¬(A · B) = ¬A + ¬B  and  ¬(A + B) = ¬A · ¬B ('Break the bar, flip the operator').", "hint": "NAND = !A OR !B", "formula_or_smiles": "!(AB) = !A + !B"},
    {"id": "comporg-srs-06", "unit_id": "co2-boolean", "topic": "Universal NAND/NOR Gates", "difficulty": "easy", "card_type": "Logic", "front": "Why are NAND and NOR called functionally complete ('universal') gates?", "back": "Either single primitive alone can synthesize NOT, AND, OR, XOR, Adders, Flip-Flops—and therefore an ENTIRE programmable computer.", "hint": "Tie NAND inputs together = NOT", "formula_or_smiles": "NAND(A,A) = NOT(A)"},
    {"id": "comporg-srs-07", "unit_id": "co2-boolean", "topic": "4-NAND XOR Construction", "difficulty": "medium", "card_type": "Gate Design", "front": "Write the classic 4-NAND decomposition of XOR(A, B).", "back": "u1=NAND(A,B); u2=NAND(A,u1); u3=NAND(B,u1); XOR = NAND(u2, u3).", "hint": "4 universal 2-input NANDs", "formula_or_smiles": "NAND(NAND(A,u1), NAND(B,u1))"},
    {"id": "comporg-srs-08", "unit_id": "co2-boolean", "topic": "Shannon Switching Insight", "difficulty": "easy", "card_type": "History", "front": "What revolutionary bridge did Claude Shannon prove in his 1937 MIT Master's thesis?", "back": "Physical relay/transistor switching networks are isomorphic to formal Boolean algebra—true/false algebra computes arithmetic & control mechanically.", "hint": "1937 MIT thesis linking relays to Boole", "formula_or_smiles": "Switches ↔ Boolean Algebra"},
    {"id": "comporg-srs-09", "unit_id": "co3-alu", "topic": "Full Adder Equations", "difficulty": "easy", "card_type": "Logic", "front": "Write the Sum and Carry-Out Boolean equations of a 1-bit Full Adder (inputs A, B, Cin).", "back": "Sum = A ⊕ B ⊕ Cin ;  Cout = (A·B) + Cin·(A ⊕ B).", "hint": "3-way XOR for Sum; majority vote for Cout", "formula_or_smiles": "S = A⊕B⊕C, Cout = Maj(A,B,C)"},
    {"id": "comporg-srs-10", "unit_id": "co3-alu", "topic": "Two's Complement Negation", "difficulty": "easy", "card_type": "Arithmetic", "front": "How does hardware negate any binary number X in Two's Complement, and how does an Adder subtract A − B?", "back": "Invert all bits and add 1: −X = ~X + 1. Subtract via Adder with B inverted and Carry-In Cin = 1: A + (~B) + 1!", "hint": "Invert + Cin=1", "formula_or_smiles": "A − B = A + (~B) + 1"},
    {"id": "comporg-srs-11", "unit_id": "co3-alu", "topic": "Signed Overflow vs Unsigned Carry", "difficulty": "medium", "card_type": "ALU Flags", "front": "How does an ALU compute Signed Overflow flag V vs Unsigned Carry flag C in n-bit addition?", "back": "C = c_n (carry out of MSB). Signed V = c_{n−1} ⊕ c_n (carry INTO sign bit differs from carry OUT of sign bit!).", "hint": "XOR of last two carries", "formula_or_smiles": "V = c_{n-1} ⊕ c_n"},
    {"id": "comporg-srs-12", "unit_id": "co3-alu", "topic": "Multiplexer Universal Selector", "difficulty": "easy", "card_type": "Combinational", "front": "How many select lines does a 16-to-1 ALU result Multiplexer require?", "back": "log2(16) = 4 select control bits (choosing which of 16 datapath inputs routes to output).", "hint": "2^k inputs → k select wires", "formula_or_smiles": "k = log2(M)"},
    {"id": "comporg-srs-13", "unit_id": "co4-sequential", "topic": "Combinational vs Sequential Logic", "difficulty": "easy", "card_type": "Architecture", "front": "Contrast Combinational vs Sequential digital circuits.", "back": "Combinational output depends purely on CURRENT inputs (gates, MUX, ALU). Sequential circuits retain STATE from past inputs via clocked Flip-Flops.", "hint": "Stateless vs Stateful", "formula_or_smiles": "Y(t) = f(X_t) vs f(X_t, Q_t)"},
    {"id": "comporg-srs-14", "unit_id": "co4-sequential", "topic": "Setup & Hold Clock Constraints", "difficulty": "medium", "card_type": "Timing", "front": "Define Flip-Flop Setup Time (t_setup), Hold Time (t_hold), and the max clock period T_clk inequality.", "back": "D must stay stable t_setup BEFORE rising clock edge and t_hold AFTER. Clock period must satisfy: T_clk >= t_clk-to-q + t_comb_max + t_setup.", "hint": "Latch-to-logic-to-setup bounds max GHz", "formula_or_smiles": "T_min = t_cq + t_logic + t_su"},
    {"id": "comporg-srs-15", "unit_id": "co4-sequential", "topic": "Moore vs Mealy FSM", "difficulty": "medium", "card_type": "FSM", "front": "When should hardware designers pick a Moore FSM over a Mealy FSM?", "back": "Moore outputs depend only on state Q (preventing combinational input glitches on control wires); Mealy reacts immediately within the current cycle.", "hint": "Output = f(Q) vs f(Q, X)", "formula_or_smiles": "Moore: f(State) | Mealy: f(State,In)"},
    {"id": "comporg-srs-16", "unit_id": "co4-sequential", "topic": "Von Neumann Bottleneck", "difficulty": "easy", "card_type": "Architecture", "front": "What is the Von Neumann Bottleneck in stored-program computers?", "back": "A shared single memory/bus pathway must carry BOTH instruction fetches and data reads/writes, starving high-speed CPU ALUs (mitigated via split L1 I/D caches).", "hint": "Single instruction+data bus", "formula_or_smiles": "Shared Bus Bandwidth Limit"},
    {"id": "comporg-srs-17", "unit_id": "co5-pipeline", "topic": "5-Stage RISC Pipeline Stages", "difficulty": "easy", "card_type": "Pipeline", "front": "List the 5 canonical RISC pipeline stages in execution order and what each stage does.", "back": "1) IF (Fetch instr) → 2) ID (Decode + Read Regs) → 3) EX (ALU op / branch target) → 4) MEM (D-Cache load/store) → 5) WB (Writeback to RegFile).", "hint": "IF - ID - EX - MEM - WB", "formula_or_smiles": "IF → ID → EX → MEM → WB"},
    {"id": "comporg-srs-18", "unit_id": "co5-pipeline", "topic": "Pipelining Speedup Myth", "difficulty": "medium", "card_type": "Performance", "front": "Does a 5-stage pipeline cut a SINGLE instruction's latency by 5×, or improve instruction THROUGHPUT?", "back": "THROUGHPUT! Individual instruction latency slightly INCREASES due to pipeline register overhead, while steady-state completion rate rises up to ~5× (CPI → 1).", "hint": "Assembly line improves throughput, not single-car build time", "formula_or_smiles": "Throughput ↑5× | Latency ≈ same"},
    {"id": "comporg-srs-19", "unit_id": "co5-pipeline", "topic": "Load-Use Hazard Bubble", "difficulty": "medium", "card_type": "Hazards", "front": "Why can EX→EX forwarding eliminate RAW stalls between two ALUs, yet CANNOT avoid a 1-cycle stall after LW?", "back": "An ALU computes its answer at end of EX; LW only reads memory data at end of MEM—one cycle too late for the very next instruction's EX stage.", "hint": "MEM finishes 1 cycle after EX", "formula_or_smiles": "LW(MEM) → +1 Bubble → ADD(EX)"},
    {"id": "comporg-srs-20", "unit_id": "co5-pipeline", "topic": "Little Endian vs Big Endian", "difficulty": "easy", "card_type": "ISA", "front": "Where is byte 0x78 stored at lowest memory address for 32-bit hex 0x12345678 in Little Endian vs Big Endian?", "back": "Little Endian (x86/ARM default): LSB byte 0x78 sits at lowest address. Big Endian (Network order): MSB byte 0x12 sits at lowest address.", "hint": "Little-end-first vs Big-end-first", "formula_or_smiles": "LE: [78 56 34 12]"},
    {"id": "comporg-srs-21", "unit_id": "co6-memory-ilp", "topic": "Address Tag / Index / Offset Split", "difficulty": "medium", "card_type": "Caches", "front": "In a 64-byte block cache with S sets, how is a physical memory address decomposed left-to-right?", "back": "[ Tag (upper bits: identity check) | Set Index (log2 S bits: bucket) | Block Offset (log2 64 = 6 bits: byte inside line) ].", "hint": "Tag | Index | Byte Offset", "formula_or_smiles": "Offset = log2(LineBytes)"},
    {"id": "comporg-srs-22", "unit_id": "co6-memory-ilp", "topic": "3Cs of Cache Misses", "difficulty": "medium", "card_type": "Caches", "front": "Name the 'Three Cs' classification of every hardware cache miss.", "back": "1) Compulsory (cold-start first touch), 2) Capacity (working set exceeds cache size), 3) Conflict (too many hot lines hash to same set—fixed by associativity).", "hint": "Compulsory, Capacity, Conflict", "formula_or_smiles": "Cold / Size / Collision"},
    {"id": "comporg-srs-23", "unit_id": "co6-memory-ilp", "topic": "Amdahl's Law Serial Limit", "difficulty": "easy", "card_type": "Scaling", "front": "Write Amdahl's Law for speedup when parallelizing fraction p of a program across N cores.", "back": "Speedup = 1 / ((1 − p) + p / N). Even as N → ∞, maximum speedup caps strictly at 1 / (1 − p)!", "hint": "Sequential part limits speedup", "formula_or_smiles": "S_max <= 1 / (1 − p)"},
    {"id": "comporg-srs-24", "unit_id": "co6-memory-ilp", "topic": "Spectre & Speculative Side-Channel", "difficulty": "hard", "card_type": "Security", "front": "Why did Speculative Execution (Branch Prediction + Out-of-Order ROB) expose Spectre side-channel leaks?", "back": "Even when mispredicted speculative loads are rolled back cleanly from architectural registers, their side effects remain visible in shared L1/L2 cache line timing!", "hint": "Caches don't roll back cleanly on flush", "formula_or_smiles": "Speculative Rollback ≠ Cache Cleanup"},
]

COMPORG_HARDWARE_SPECS: list[dict[str, str]] = [
    {"name": "L1 / L2 / L3 / DRAM Latency", "value": "~1 ns / ~4 ns / ~15 ns / ~80 ns", "meaning": "Why 64-byte spatial cache hits deliver >50× faster effective access than off-chip RAM."},
    {"name": "CMOS Power Law", "value": "P = α C V² f + V I_leak", "meaning": "Quadratic Vdd scaling governs mobile battery efficiency vs data-center TDP ceilings."},
    {"name": "Typical Cache Line Size", "value": "64 Bytes (512 bits)", "meaning": "Fundamental cache-coherency & burst unit; sequential array loops hit 16 ints/fetch."},
    {"name": "Iron Law of CPU Performance", "value": "Time = IC × CPI × T_clk", "meaning": "Every optimization improves Instruction Count (compiler), CPI (pipeline/cache), or Clock Cycle Time."},
    {"name": "Branch Mispredict Penalty", "value": "2 (RISC-5) → ~15–20 cycles (Out-of-Order)", "meaning": "Deep pipelines require >97% dynamic branch prediction accuracy to avoid constant ROB flushes."},
]

COMPORG_PARADOXES: list[dict[str, str]] = [
    {"title": "Dark Silicon Paradox", "paradox": "Moore's Law kept doubling transistor count every ~2 years even after Dennard power scaling ended—leaving billions of transistors on a die!", "resolution": "Thermodynamics forces most of the chip to sit powered-off ('dark') at any instant; architects trade idle area for specialized accelerators (NPUs, codecs)."},
    {"title": "Faster Clocks Can Lower Real Performance", "paradox": "Extending a CPU pipeline from 5 to 31 stages raises GHz—yet Pentium 4 Prescott sometimes ran SLOWER than shorter pipelines!", "resolution": "Ultra-deep pipelines multiply branch misprediction flush penalties (20–30 cycles) and pipeline latch overhead cleanly outweighing raw GHz gains."},
    {"title": "Cache Hits Leak Secrets (Spectre)", "paradox": "CPU rolls back 100% of mispredicted speculative instructions—nothing in registers changes—so how can attackers still read kernel memory?", "resolution": "CPU caches sit outside architectural rollback state: timing L1 cache hit vs miss reveals which secret-indexed line speculative loads touched."},
    {"title": "Memory Wall Divergence", "paradox": "ALU integer addition speeds multiplied >1,000,000× since 1980, yet main DRAM row-access latency only shrank ~5–10×!", "resolution": "Modern CPUs spend >70% of die area and energy NOT computing arithmetic, but moving & caching bytes near the ALU."},
]

COMPORG_PIONEERS: list[dict[str, str]] = [
    {"id": "shannon_co", "name": "Claude Shannon", "era": "1916–2001", "tradition": "Digital Switching Theory", "core_idea": "Proved in 1937 that Boolean algebra maps 1-to-1 onto electronic switching circuits, inventing digital logic design."},
    {"id": "bardeen_shockley", "name": "Bardeen, Brattain & Shockley", "era": "1947", "tradition": "Semiconductor Physics", "core_idea": "Demonstrated the first working solid-state transistor at Bell Labs, replacing fragile power-hungry vacuum tubes."},
    {"id": "von_neumann", "name": "John von Neumann", "era": "1903–1957", "tradition": "Stored-Program Architecture", "core_idea": "Formalized unifying code & data in mutable memory with Fetch-Decode-Execute control inside the EDVAC report (1945)."},
    {"id": "conway_mead", "name": "Lynn Conway & Carver Mead", "era": "1978", "tradition": "VLSI Structured Design", "core_idea": "Standardized scalable CMOS design rules & chip compilers, launching the modern silicon EDA & fabless revolution."},
    {"id": "patterson_hennessy", "name": "David Patterson & John Hennessy", "era": "1980s–Present", "tradition": "RISC & Quantitative Architecture", "core_idea": "Showed streamlined fixed-length RISC ISAs + pipelining + caching beat microcoded CISC complexity quantitatively."},
]

COMPORG_GLOSSARY: list[dict[str, str]] = [
    {"term": "CMOS", "category": "Silicon", "intuition": "Complementary PMOS pull-up + NMOS pull-down logic family drawing negligible static power until switching."},
    {"term": "Two's Complement", "category": "Arithmetic", "intuition": "Standard binary signed encoding weighting MSB as −2^(n−1) so subtraction equals A + (~B) + 1 cleanly."},
    {"term": "Pipeline Forwarding", "category": "Microarchitecture", "intuition": "Hardware bypass wires routing ALU/MEM outputs straight into next cycle's ALU inputs without waiting for WB."},
    {"term": "Load-Use Hazard", "category": "Hazards", "intuition": "Mandatory 1-cycle stall bubble when an instruction immediately reads a register loaded from D-Cache on the previous instruction."},
    {"term": "Cache Associativity", "category": "Memory", "intuition": "Number of candidate slots inside each cache set (N-way) preventing thrashing conflict misses."},
    {"term": "Amdahl's Law", "category": "Scaling", "intuition": "Maximum parallel speedup ceiling 1/(1 − p) fixed permanently by the strictly sequential fraction (1 − p)."},
]

COMPORG_LIBRARY: list[dict[str, str]] = [
    {"title": "The Elements of Computing Systems (Nand2Tetris)", "author": "Noam Nisan & Shimon Schocken", "category": "Hands-On Classic", "why": "Builds every layer cleanly bottom-up from pure NAND gates to ALU, Hack CPU, Assembler, VM, Compiler & OS."},
    {"title": "Computer Organization and Design (RISC-V Edition)", "author": "David A. Patterson & John L. Hennessy", "category": "Canonical Textbook", "why": "Gold-standard deep dive into RISC-V datapaths, pipelined forwarding, caches, virtual memory & Amdahl metrics."},
    {"title": "Code: The Hidden Language of Computer Hardware and Software", "author": "Charles Petzold", "category": "Unforgettable Intuition", "why": "Walks from flashlights and Morse telegraph relays right through full-adders, flip-flops, opcodes, and RAM."},
    {"title": "Digital Design and Computer Architecture", "author": "David Money Harris & Sarah L. Harris", "category": "Modern VLSI + CPU", "why": "Crystal-clear bridge from MOSFET transistors and Verilog RTL directly to pipelined RISC processors."},
]


def get_full_comporg_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "comporg",
        "title": "Digital Logic, Silicon & Computer Architecture",
        "subtitle": "MOSFET Switches, Universal NAND, 4-Bit ALU & 5-Stage RISC Pipelined CPUs",
        "units": COMPORG_UNITS,
        "labs": COMPORG_LABS,
        "quiz_questions": COMPORG_QUIZ_QUESTIONS,
        "rubric_challenges": COMPORG_RUBRIC_CHALLENGES,
        "srs_cards": COMPORG_SRS_CARDS,
        "glossary": COMPORG_GLOSSARY,
        "hardware_specs": COMPORG_HARDWARE_SPECS,
        "paradoxes": COMPORG_PARADOXES,
        "pioneers": COMPORG_PIONEERS,
        "library": COMPORG_LIBRARY,
    }
