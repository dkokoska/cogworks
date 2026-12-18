"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Quantum Computing, Circuits & Error Correction (qcomp)."""

from __future__ import annotations

from typing import Any

QCOMP_UNITS: list[dict[str, Any]] = [
    {
        "id": "qc1-qubits-gates",
        "code": "Unit 1",
        "title": "Qubits, Superposition & Unitary Gate Algebra",
        "subtitle": "Bloch Sphere Amplitudes, Hadamard Interference, Pauli X/Z Reflections & Reversible Evolution",
        "duration_min": 22,
        "accent": "#2dd4bf",
        "description": (
            "Discover why a qubit is NOT merely '0 and 1 at the same time'—its complex amplitude phases cancel wrong answers "
            "and reinforce right ones under Hadamard, Phase Z, and unitary rotations."
        ),
        "key_concepts": [
            "Quantum Superposition",
            "Complex Amplitude Phase",
            "Hadamard Gate H",
            "Born Rule |α|²",
            "Unitary Reversibility",
        ],
    },
    {
        "id": "qc2-entanglement",
        "code": "Unit 2",
        "title": "CNOT Circuits, Bell States & CHSH Nonlocality",
        "subtitle": "Separable vs Entangled Subspaces, von Neumann Entropy S(ρ_A) & Violating Bell's S ≤ 2 Inequality",
        "duration_min": 25,
        "accent": "#38bdf8",
        "description": (
            "Pair Hadamard + CNOT to lock two qubits into shared nonlocal state Φ⁺ where each individual qubit looks maximally mixed—boosting "
            "CHSH game correlations straight past the classical limit of 2.0 up to Tsirelson's 2√2 ≈ 2.828!"
        ),
        "key_concepts": [
            "CNOT Entanglement",
            "Bell State Φ⁺ / Ψ⁻",
            "Reduced Density Matrix",
            "Entanglement Entropy",
            "CHSH Bell Violation",
        ],
    },
    {
        "id": "qc3-grover",
        "code": "Unit 3",
        "title": "Oracle Phase Flip & Grover Amplitude Amplification",
        "subtitle": "Inversion About the Mean, O(√N) Geometric Rotation Speedup & Why Over-Iterating Hurts",
        "duration_min": 24,
        "accent": "#818cf8",
        "description": (
            "Search an unsorted database of N = 16 states in just 3 oracle queries instead of 8 on average! Each Grover step rotates the state vector "
            "toward the target by 2θ—meaning stopping cleanly at k* ≈ (π/4)√N matters because going past it rotates probability back down."
        ),
        "key_concepts": [
            "Phase Oracle",
            "Diffusion Operator",
            "Amplitude Amplification",
            "Quadratic Speedup √N",
            "Over-Rotation Trap",
        ],
    },
    {
        "id": "qc4-qft-shor",
        "code": "Unit 4",
        "title": "Quantum Fourier Transform & Shor's Period Finding",
        "subtitle": "Exponential Periodicity Interference, Modular Exponentiation & Why RSA-2048 Breaks Under Large Fault-Tolerant QC",
        "duration_min": 26,
        "accent": "#c084fc",
        "description": (
            "See how the Quantum Fourier Transform resolves hidden period r inside f(x) = a^x mod N exponentially faster than classical trial division—turning "
            "integer factoring from sub-exponential intractability into O((log N)³) circuit depth."
        ),
        "key_concepts": [
            "Quantum Fourier Transform",
            "Period Finding",
            "Phase Kickback",
            "Shor's Algorithm",
            "Factoring vs RSA",
        ],
    },
    {
        "id": "qc5-qec",
        "code": "Unit 5",
        "title": "Quantum Error Correction, Stabilizers & Fault Tolerance",
        "subtitle": "Bypassing No-Cloning via Syndrome Parity Checks, 3-Qubit Bit/Phase Codes, Shor 9-Qubit & Threshold Theorem",
        "duration_min": 28,
        "accent": "#f472b6",
        "description": (
            "You cannot copy unknown qubits or measure data directly without collapsing superposition! Learn how stabilizer parity measurements isolate Pauli X, Z, "
            "and Y faults while preserving fragile logical information below the fault-tolerance threshold."
        ),
        "key_concepts": [
            "No-Cloning Theorem",
            "Syndrome Measurement",
            "Bit-Flip vs Phase-Flip",
            "Shor 9-Qubit Code",
            "Threshold Theorem",
        ],
    },
    {
        "id": "qc6-qkd-pqc",
        "code": "Unit 6",
        "title": "BB84 Quantum Key Distribution & Post-Quantum Cryptography",
        "subtitle": "Heisenberg Measurement Disturbance, 25% Eavesdropper QBER Alarms, Shor–Preskill 11% Bound & Lattice ML-KEM",
        "duration_min": 24,
        "accent": "#10b981",
        "description": (
            "Turn quantum collapse from bug into unbreakable wiretap alarm! Any eavesdropper intercepting BB84 photons in the wrong rectilinear/diagonal basis "
            "triggers an unmistakable 25% sifted-key bit error rate—paired alongside mathematical ML-KEM lattice cryptography."
        ),
        "key_concepts": [
            "BB84 Protocol",
            "Basis Sifting",
            "QBER Error Rate",
            "Shor–Preskill 11%",
            "Lattice PQC (ML-KEM)",
        ],
    },
]

CIRCUIT_PRESETS: list[dict[str, Any]] = [
    {
        "id": "bell_phi_plus",
        "label": "Bell State Φ⁺ (H + CNOT · Max Entanglement · CHSH 2.83)",
        "mode": "bell_phi_plus",
        "ry_theta_deg": 90.0,
        "apply_cnot": True,
        "apply_z_flip": False,
        "apply_h2": False,
        "note": "Hadamard at 90° puts qubit 0 into equal superposition and CNOT correlates qubit 1 identically—giving S(ρ_A) = 1.0 ebit and CHSH 2.828!",
    },
    {
        "id": "bell_psi_minus",
        "label": "Bell Singlet Ψ⁻ (Anti-Correlated + Phase Flip)",
        "mode": "bell_psi_minus",
        "ry_theta_deg": 90.0,
        "apply_cnot": True,
        "apply_z_flip": True,
        "apply_h2": False,
        "note": "Initializing target qubit to |1⟩ plus phase flip yields (|01⟩ − |10⟩)/√2: every measurement yields opposite outcomes along ALL axes!",
    },
    {
        "id": "product_separable",
        "label": "Separable Product State (CNOT OFF · Zero Entanglement)",
        "mode": "product_separable",
        "ry_theta_deg": 90.0,
        "apply_cnot": False,
        "apply_z_flip": False,
        "apply_h2": False,
        "note": "Without CNOT coupling, qubits remain strictly factorizable: S(ρ_A) = 0 ebits and CHSH stays capped at the classical limit 2.00.",
    },
    {
        "id": "ghz_3qubit",
        "label": "3-Qubit GHZ Cat State (|000⟩ + |111⟩)/√2",
        "mode": "ghz_3qubit",
        "ry_theta_deg": 90.0,
        "apply_cnot": True,
        "apply_z_flip": False,
        "apply_h2": False,
        "note": "Chaining two CNOT gates creates macroscopic 3-qubit entanglement where measuring one qubit collapses all three instantaneously.",
    },
]

GROVER_PRESETS: list[dict[str, Any]] = [
    {
        "id": "grover_optimal_k3",
        "label": "Optimal Grover k = 3 on N = 16 (96.1% Target Peak)",
        "target_index": 11,
        "iterations": 3,
        "n_qubits": 4,
        "note": "On 16 unsorted items, classical brute search averages 8 queries; Grover amplification strikes 96.1% success in merely 3 iterations!",
    },
    {
        "id": "grover_overrotated_k6",
        "label": "Over-Rotated Grover k = 6 (Rotates Back Down to 2.0%!)",
        "target_index": 11,
        "iterations": 6,
        "n_qubits": 4,
        "note": "Quantum amplification is periodic geometric rotation—running twice too long overshoots 90° toward 180°, erasing the speedup!",
    },
    {
        "id": "grover_step1",
        "label": "Single Step k = 1 (First Reflection About the Mean)",
        "target_index": 5,
        "iterations": 1,
        "n_qubits": 4,
        "note": "One phase flip + mean inversion boosts the single marked state from 6.25% straight up to 47.3% immediately!",
    },
    {
        "id": "grover_3qubit_n8",
        "label": "3-Qubit Space N = 8 · Optimal k = 2 (94.5% Success)",
        "target_index": 6,
        "iterations": 2,
        "n_qubits": 3,
        "note": "Smaller search spaces require fewer √N iterations—N=8 peaks sharply after just 2 Grover steps.",
    },
]

QEC_PRESETS: list[dict[str, Any]] = [
    {
        "id": "bitflip_rescued",
        "label": "3-Qubit Bit-Flip Code Rescues X Error (Syndrome Parity Caught)",
        "code_type": "bit_flip_3",
        "error_qubit": 1,
        "error_type": "X",
        "physical_p": 0.04,
        "note": "Stabilizers Z₀Z₁ and Z₁Z₂ flag syndrome (1, 1), identifying and flipping middle qubit q₁ back cleanly without measuring logical state!",
    },
    {
        "id": "bitflip_z_blindspot",
        "label": "3-Qubit Bit-Flip Blindspot to Phase Z Error (Logical Corrupted!)",
        "code_type": "bit_flip_3",
        "error_qubit": 0,
        "error_type": "Z",
        "physical_p": 0.04,
        "note": "Because Z commutes with Z₀Z₁ and Z₁Z₂, syndrome stays silent (0, 0) while a phase error silently corrupts the encoded qubit!",
    },
    {
        "id": "phaseflip_z_rescued",
        "label": "3-Qubit Phase-Flip Code Catches Z Error (+ / − Basis)",
        "code_type": "phase_flip_3",
        "error_qubit": 2,
        "error_type": "Z",
        "physical_p": 0.04,
        "note": "Encoding in |+++⟩/|−−−⟩ turns phase Z flips into detectable X₀X₁ / X₁X₂ parity syndromes cleanly.",
    },
    {
        "id": "shor9_y_corrected",
        "label": "Shor 9-Qubit Code Conquers Simultaneous Y = iXZ Fault",
        "code_type": "shor_9",
        "error_qubit": 1,
        "error_type": "Y",
        "physical_p": 0.03,
        "note": "Concatenating bit-flip and phase-flip blocks corrects arbitrary single-qubit X, Z, and combined Y errors continuously!",
    },
]

BB84_PRESETS: list[dict[str, Any]] = [
    {
        "id": "clean_channel_secure",
        "label": "Clean Quantum Fiber (0% Eve · Low QBER · Key Secure)",
        "eve_rate": 0.0,
        "channel_noise": 0.01,
        "n_photons": 48,
        "note": "When Alice and Bob pick matching +/× bases with zero wiretap, raw sifted bits match near 99%+ and key generation proceeds safely.",
    },
    {
        "id": "full_eve_25pct",
        "label": "Active Eve Wiretap (100% Intercept → ~25% QBER Alarm!)",
        "eve_rate": 1.0,
        "channel_noise": 0.0,
        "n_photons": 48,
        "note": "Eve guesses the wrong basis 50% of the time and re-emits random states—creating an unmistakable ~25% sifted error signature!",
    },
    {
        "id": "partial_eve_stealth",
        "label": "Partial Eavesdropper (55% Intercept · Breaches 11% Shor–Preskill)",
        "eve_rate": 0.55,
        "channel_noise": 0.01,
        "n_photons": 64,
        "note": "Even intercepting roughly half of photons lifts QBER past the unconditional 11% privacy bound—forcing protocol abort!",
    },
    {
        "id": "noisy_fiber_channel",
        "label": "High Optical Fiber Scatter (0% Eve · 14% Thermal Noise)",
        "eve_rate": 0.0,
        "channel_noise": 0.14,
        "n_photons": 64,
        "note": "BB84 treats all unexplained QBER above 11% conservatively as potential adversary knowledge, aborting unsafe keys automatically.",
    },
]

QCOMP_LABS: list[dict[str, Any]] = [
    {
        "id": "qc-lab-1",
        "unit_id": "qc1-qubits-gates",
        "title": "Lab 1: Superposition Angles & Relative Phase Control",
        "target_tab": "circuit-lab",
        "goal": "Sweep R_y(θ) from |0⟩ to equal superposition and verify Z flips phase without altering Z-basis probabilities.",
        "steps": [
            {
                "id": "qc-1-s1",
                "title": "Turn CNOT Off to Isolate Single-Qubit Superposition",
                "instruction": "Load 'Separable Product State' and sweep R_y(θ) from 0° to 90° while observing |00⟩ and |10⟩ amplitudes.",
                "intuition": "At θ = 90°, amplitude settles symmetrically to 1/√2 ≈ 0.707, yielding exact 50/50 measurement probabilities.",
                "takeaway": "Measurement odds equal squared amplitude magnitude |α|², independent of global or relative phase.",
                "action": {"tab": "circuit-lab", "circuitPreset": "product_separable"},
            },
            {
                "id": "qc-1-s2",
                "title": "Toggle Relative Phase Z and Target Hadamard",
                "instruction": "Toggle Phase Z Flip and H on qubit 1 to watch interference shift amplitudes across basis states.",
                "intuition": "Phase gates look invisible in the computational Z-basis until a Hadamard turns phase signs into constructive/destructive interference!",
                "takeaway": "Relative quantum phase drives every quantum algorithm speedup once rotated by H.",
                "action": {"tab": "circuit-lab", "circuitPreset": "bell_psi_minus"},
            },
            {
                "id": "qc-1-s3",
                "title": "Scale Up Into 3-Qubit Coherent Superposition",
                "instruction": "Load '3-Qubit GHZ Cat State' to watch two amplitudes span 8 basis slots cleanly.",
                "intuition": "Adding k qubits doubles classical state capacity 2^k, though only coherent interference extracts answers.",
                "takeaway": "Hilbert space dimension grows exponentially 2^n with qubit count n.",
                "action": {"tab": "circuit-lab", "circuitPreset": "ghz_3qubit"},
            },
        ],
    },
    {
        "id": "qc-lab-2",
        "unit_id": "qc2-entanglement",
        "title": "Lab 2: Bell States, Entanglement Entropy & CHSH Nonlocality",
        "target_tab": "circuit-lab",
        "goal": "Contrast separable states (CHSH 2.00) against maximal Bell entanglement (CHSH 2.83) via CNOT.",
        "steps": [
            {
                "id": "qc-2-s1",
                "title": "Create a Maximally Entangled Bell Pair Φ⁺",
                "instruction": "Load 'Bell State Φ⁺' and verify Entanglement Entropy hits 1.00 ebit and CHSH reaches 2.828.",
                "intuition": "Superposition before CNOT locks both qubits' outcomes together strictly beyond classical hidden-variable bounds (2.00).",
                "takeaway": "Bell inequality violations > 2 certify genuine quantum nonlocality experimentally.",
                "action": {"tab": "circuit-lab", "circuitPreset": "bell_phi_plus"},
            },
            {
                "id": "qc-2-s2",
                "title": "Break Entanglement Simply by Disabling CNOT",
                "instruction": "Compare against 'Separable Product State' where Entanglement S(ρ_A) drops to 0.000.",
                "intuition": "Independent single-qubit gates can NEVER generate entanglement entropy or beat CHSH = 2.0.",
                "takeaway": "Two-qubit entangling gates (CNOT/CZ) are mandatory for universal quantum computing.",
                "action": {"tab": "circuit-lab", "circuitPreset": "product_separable"},
            },
            {
                "id": "qc-2-s3",
                "title": "Verify Anti-Correlated Singlet Ψ⁻ Symmetry",
                "instruction": "Load 'Bell Singlet Ψ⁻' and note probabilities pin purely onto |01⟩ and |10⟩.",
                "intuition": "Spin singlets preserve rotational invariance—opposite spins measured along any matching axis guarantee anti-correlation.",
                "takeaway": "Bell basis states form a complete maximally entangled 4-state basis.",
                "action": {"tab": "circuit-lab", "circuitPreset": "bell_psi_minus"},
            },
        ],
    },
    {
        "id": "qc-lab-3",
        "unit_id": "qc3-grover",
        "title": "Lab 3: Grover Oracle Amplification & The Over-Rotation Trap",
        "target_tab": "grover-lab",
        "goal": "Hit 96.1% target probability at k=3 on N=16 and demonstrate amplitude collapse when over-iterating.",
        "steps": [
            {
                "id": "qc-3-s1",
                "title": "Inspect Step k = 1 Inversion About the Mean",
                "instruction": "Load 'Single Step k = 1' and observe how flipping the target negative then reflecting across the lowered mean lifts it to 47.3%.",
                "intuition": "Because one negative amplitude lowers the average slightly below 1/√N, reflecting across the mean flips target twice the gap upward!",
                "takeaway": "Oracle phase flip + diffuser reflection equals geometric 2θ rotation toward |target⟩.",
                "action": {"tab": "grover-lab", "groverPreset": "grover_step1"},
            },
            {
                "id": "qc-3-s2",
                "title": "Peak Cleanly at k* = 3 Iterations",
                "instruction": "Load 'Optimal Grover k = 3 on N = 16' and confirm target success clears 96% with 3 queries vs 8 classical.",
                "intuition": "Rotation angle nears 90° smoothly at k* = floor(π/4 · √N), compressing nearly all probability into one slot.",
                "takeaway": "Grover search delivers proven optimal quadratic speedup O(√N) over unstructured spaces.",
                "action": {"tab": "grover-lab", "groverPreset": "grover_optimal_k3"},
            },
            {
                "id": "qc-3-s3",
                "title": "Overshoot Past 90° at k = 6",
                "instruction": "Load 'Over-Rotated Grover k = 6' and watch target probability plummet down to 2.0%!",
                "intuition": "Unlike classical probability mixing, unitary rotation keeps swinging smoothly right past the target axis back to uniform!",
                "takeaway": "Knowing approximate target density matters so quantum search stops cleanly near peak phase.",
                "action": {"tab": "grover-lab", "groverPreset": "grover_overrotated_k6"},
            },
        ],
    },
    {
        "id": "qc-lab-4",
        "unit_id": "qc4-qft-shor",
        "title": "Lab 4: Quantum Interference Geometry & Shor Factoring Bounds",
        "target_tab": "grover-lab",
        "goal": "Contrast O(√N) unstructured Grover amplification with exponential QFT periodicity in Shor's algorithm.",
        "steps": [
            {
                "id": "qc-4-s1",
                "title": "Compare N=8 vs N=16 Amplification Curves",
                "instruction": "Load '3-Qubit Space N = 8' and verify peak shifts cleanly earlier to k = 2 (94.5%).",
                "intuition": "Halving qubits cuts search dimension exponentially while √N scales half the exponent smoothly.",
                "takeaway": "Grover accelerates unstructured brute force quadratically, NOT exponentially.",
                "action": {"tab": "grover-lab", "groverPreset": "grover_3qubit_n8"},
            },
            {
                "id": "qc-4-s2",
                "title": "Contrast Unstructured Search vs QFT Structure",
                "instruction": "Open BB84 Crypto Lab next to see why Shor's exponential factoring threat motivates both QKD and lattice Post-Quantum Cryptography.",
                "intuition": "Shor succeeds exponentially because RSA's modular exponentiation a^x mod N hides crisp global periodicity extracted by QFT.",
                "takeaway": "QFT converts hidden periodic structure into polynomial-time RSA/ECC cryptanalysis.",
                "action": {"tab": "bb84-lab", "bb84Preset": "clean_channel_secure"},
            },
            {
                "id": "qc-4-s3",
                "title": "Compare Bell Interference Phases",
                "instruction": "Inspect how relative Z phases transform under Hadamard rotation inside Quantum Circuit Lab.",
                "intuition": "Hadamards act as the 1-qubit base case of the multi-qubit Quantum Fourier Transform!",
                "takeaway": "Every QFT circuit generalizes Hadamard interference across binary root-of-unity phases.",
                "action": {"tab": "circuit-lab", "circuitPreset": "bell_psi_minus"},
            },
        ],
    },
    {
        "id": "qc-lab-5",
        "unit_id": "qc5-qec",
        "title": "Lab 5: Stabilizer Parity Syndromes & Fault-Tolerant Thresholds",
        "target_tab": "qec-lab",
        "goal": "Inject X, Z, and Y faults across qubits and verify why concatenated 9-qubit Shor encoding protects all axes.",
        "steps": [
            {
                "id": "qc-5-s1",
                "title": "Rescue a Single X Bit-Flip via Parity Checks",
                "instruction": "Load '3-Qubit Bit-Flip Code Rescues X Error' and read exact parity syndrome (1, 1) isolating q₁.",
                "intuition": "Checking Z₀Z₁ and Z₁Z₂ tells us WHICH qubit flipped relative to its neighbors without ever reading α|0⟩+β|1⟩!",
                "takeaway": "Syndrome extraction collapses the error channel into discrete Pauli flips while preserving quantum superposition.",
                "action": {"tab": "qec-lab", "qecPreset": "bitflip_rescued"},
            },
            {
                "id": "qc-5-s2",
                "title": "Expose the Z Phase-Error Blindspot",
                "instruction": "Switch to '3-Qubit Bit-Flip Blindspot to Z' and note Syndrome stays silently (0, 0) while Logical state corrupts.",
                "intuition": "Bit-flip parity Z₀Z₁ commutes cleanly with Z errors—letting phase flips corrupt encoded superpositions invisibly!",
                "takeaway": "3-qubit repetition protects only one error axis (X or Z), never full arbitrary quantum errors.",
                "action": {"tab": "qec-lab", "qecPreset": "bitflip_z_blindspot"},
            },
            {
                "id": "qc-5-s3",
                "title": "Defeat Combined Y = iXZ With Shor's 9-Qubit Code",
                "instruction": "Load 'Shor 9-Qubit Code Conquers Y Fault' and sweep physical p below vs above threshold.",
                "intuition": "Concatenating X-stabilizers around Z-blocks discretizes any continuous rotation error into catchable X and Z syndromes.",
                "takeaway": "Once physical gate error drops below the fault-tolerance threshold, encoding reduces logical errors exponentially!",
                "action": {"tab": "qec-lab", "qecPreset": "shor9_y_corrected"},
            },
        ],
    },
    {
        "id": "qc-lab-6",
        "unit_id": "qc6-qkd-pqc",
        "title": "Lab 6: BB84 Wiretap Detection & Shor–Preskill 11% Security Bound",
        "target_tab": "bb84-lab",
        "goal": "Sweep Eve intercept rate cleanly from 0% to 100% and watch sifted QBER jump past 25%.",
        "steps": [
            {
                "id": "qc-6-s1",
                "title": "Verify Clean Key Sifting at 0% Adversary",
                "instruction": "Load 'Clean Quantum Fiber' and inspect matched +/× bases producing <2% QBER.",
                "intuition": "Roughly half of sent photons match Bob's randomly chosen basis—yielding a clean shared one-time secret.",
                "takeaway": "Clean quantum transmission produces near-zero sifted errors after basis reconciliation.",
                "action": {"tab": "bb84-lab", "bb84Preset": "clean_channel_secure"},
            },
            {
                "id": "qc-6-s2",
                "title": "Catch Full Wiretapper at 25% QBER",
                "instruction": "Load 'Active Eve Wiretap (100% Intercept)' and see mismatched measurement collapses force ~25% QBER.",
                "intuition": "Whenever Eve picks the wrong basis (50% odds), re-transmission splits Bob's matched check 50/50 -> exact 25% signature!",
                "takeaway": "No-Cloning + Heisenberg uncertainty prevent silent interception across non-orthogonal bases.",
                "action": {"tab": "bb84-lab", "bb84Preset": "full_eve_25pct"},
            },
            {
                "id": "qc-6-s3",
                "title": "Enforce the 11% Shor–Preskill Abort Cutoff",
                "instruction": "Compare 'Partial Eavesdropper (55%)' and 'High Optical Scatter' breaching the 11% safety gate.",
                "intuition": "Information-theoretic security assumes EVERY unattributed QBER percent belongs to Eve—aborting above 11%!",
                "takeaway": "BB84 protects key exchange physically while ML-KEM/Dilithium secure public-key algorithms mathematically.",
                "action": {"tab": "bb84-lab", "bb84Preset": "partial_eve_stealth"},
            },
        ],
    },
]

QCOMP_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "qc-q1",
        "unit_id": "qc1-qubits-gates",
        "question": "What does applying Hadamard → Pauli Z → Hadamard (H Z H) to a single qubit equal identically?",
        "options": ["Identity I", "Pauli X (NOT bit-flip)", "Phase gate S", "Non-unitary collapse to |0⟩"],
        "correct_index": 1,
        "explanation": "Hadamard conjugates Z into X (HZH = X), converting a pure phase flip inside the Hadamard basis into a measurable bit flip!",
    },
    {
        "id": "qc-q2",
        "unit_id": "qc1-qubits-gates",
        "question": "If qubit state α|0⟩ + β|1⟩ has α = 1/√2 and β = −1/√2, what happens when measured directly in the computational Z basis?",
        "options": [
            "100% chance of |1⟩ because β is negative",
            "50% |0⟩ and 50% |1⟩ because Born rule squares |β|²",
            "Destructive interference yields 0% total",
            "Undefined complex probability",
        ],
        "correct_index": 1,
        "explanation": "Born probability |−1/√2|² = 1/2 hides relative minus signs until a subsequent Hadamard rotates phases into computational interference!",
    },
    {
        "id": "qc-q3",
        "unit_id": "qc2-entanglement",
        "question": "Starting from |00⟩, what circuit creates the maximally entangled Bell state Φ⁺ = (|00⟩ + |11⟩)/√2?",
        "options": [
            "Apply H to both qubits independently",
            "Apply H to qubit 0, then CNOT controlled by qubit 0 targeting qubit 1",
            "Apply X then Z to qubit 0",
            "Apply CNOT first, then H to qubit 1",
        ],
        "correct_index": 1,
        "explanation": "H puts control qubit 0 into (|0⟩+|1⟩)/√2; CNOT then entangles target qubit 1 cleanly into (|00⟩+|11⟩)/√2 with S(ρ_A)=1 ebit.",
    },
    {
        "id": "qc-q4",
        "unit_id": "qc2-entanglement",
        "question": "What maximum CHSH correlation score S can local classical hidden variables reach vs maximally entangled Bell pairs?",
        "options": [
            "Classical ≤ 1.0, Quantum ≤ 2.0",
            "Classical ≤ 2.0, Quantum ≤ 2√2 ≈ 2.828 (Tsirelson's bound)",
            "Classical ≤ 2.5, Quantum ≤ 4.0",
            "Both tie cleanly at 2.0",
        ],
        "correct_index": 1,
        "explanation": "Bell's theorem caps local hidden-variable strategies at S ≤ 2, while entangled qubits reach S = 2√2 ≈ 2.828.",
    },
    {
        "id": "qc-q5",
        "unit_id": "qc3-grover",
        "question": "Approximately how many Grover iterations maximize target probability on an unsorted search space of N = 16 items?",
        "options": ["1 iteration", "3 iterations (floor(π/4 · √16) ≈ 3)", "8 iterations", "16 iterations"],
        "correct_index": 1,
        "explanation": "√16 = 4 and (π/4)×4 ≈ 3.14; stopping cleanly at k = 3 reaches 96.1% probability!",
    },
    {
        "id": "qc-q6",
        "unit_id": "qc3-grover",
        "question": "Why does running Grover's algorithm for k = 6 iterations on N = 16 drop success rate from 96% down to 2%?",
        "options": [
            "Thermal qubit decoherence kicks in at step 6",
            "Grover steps rotate geometrically in the 2D target plane—over-iterating rotates the state past 90° toward 180°",
            "The oracle deletes the solution after 4 calls",
            "Measurement collapses superposition automatically at k = 5",
        ],
        "correct_index": 1,
        "explanation": "Unitary reflection operators rotate strictly periodically; swinging past π/2 takes amplitudes smoothly back down.",
    },
    {
        "id": "qc-q7",
        "unit_id": "qc4-qft-shor",
        "question": "What mathematical property of modular exponentiation f(x) = a^x mod N allows Shor's algorithm to factor large integers exponentially faster?",
        "options": [
            "Brute-force trial division in parallel on every branch simultaneously",
            "QFT extracts the hidden modular period r via constructive interference at multiples of N_q / r",
            "Quantum entanglement breaks AES-256 symmetric block ciphers instantaneously",
            "Teleportation moves primes across qubits directly",
        ],
        "correct_index": 1,
        "explanation": "Fourier interference peaks sharply around k/r frequencies, unlocking factors gcd(a^{r/2} ± 1, N) in polynomial time.",
    },
    {
        "id": "qc-q8",
        "unit_id": "qc4-qft-shor",
        "question": "Why does quantum computing threaten RSA-2048 & ECC cleanly while only weakening AES-256 modestly?",
        "options": [
            "Shor gives exponential speedup on Abelian hidden subgroup structure (RSA/ECC), whereas unstructured AES keys see only √N Grover halving",
            "AES keys cannot fit inside qubit registers",
            "Lattice PQC breaks AES symmetrically",
            "RSA uses real numbers while AES uses binary",
        ],
        "correct_index": 0,
        "explanation": "Doubling symmetric key size (AES-128 → AES-256) defeats Grover's quadratic √N attack cleanly, whereas Shor breaks RSA/ECC completely.",
    },
    {
        "id": "qc-q9",
        "unit_id": "qc5-qec",
        "question": "How does a stabilizer quantum error-correcting code fix errors WITHOUT violating the No-Cloning Theorem or collapsing α|0_L⟩ + β|1_L⟩?",
        "options": [
            "Copies the exact qubit wavefunctions 3 times before running",
            "Measures ONLY multi-qubit parity differences (syndrome checks) like Z₀Z₁ and Z₁Z₂, revealing WHICH qubit errored without learning α or β",
            "Forces physical error rate strictly to 0.000 via cooling",
            "Uses classical majority voting after collapsing all qubits",
        ],
        "correct_index": 1,
        "explanation": "Syndrome ancillas learn parity violations exclusively, projecting continuous amplitude drift discretely cleanly without touching encoded logical data.",
    },
    {
        "id": "qc-q10",
        "unit_id": "qc5-qec",
        "question": "What happens if a single Z phase-flip error strikes qubit 0 inside the 3-qubit bit-flip code (|0_L⟩ = |000⟩)?",
        "options": [
            "Z₀Z₁ flags syndrome (1, 0) and corrects it cleanly",
            "Z commutes with Z-parity stabilizers, leaving syndrome (0, 0) while silently flipping logical phase!",
            "Z flips bit |0⟩ ↔ |1⟩ immediately",
            "The code converts Z automatically into X",
        ],
        "correct_index": 1,
        "explanation": "Because [Z_0, Z_0 Z_1] = 0, bit-flip repetition is completely blind to phase errors—motivating Shor's 9-qubit concatenated code!",
    },
    {
        "id": "qc-q11",
        "unit_id": "qc6-qkd-pqc",
        "question": "In BB84 QKD, if Eve intercepts and re-sends 100% of photons by guessing + vs × bases randomly, what Quantum Bit Error Rate (QBER) appears on Alice & Bob's sifted key?",
        "options": ["0%", "~11%", "~25%", "~50%"],
        "correct_index": 2,
        "explanation": "Eve guesses the wrong basis 50% of the time; when wrong, Bob sees a random 50% error on matched basis checks → 0.5 × 0.5 = 25%!",
    },
    {
        "id": "qc-q12",
        "unit_id": "qc6-qkd-pqc",
        "question": "Why must BB84 abort key distillation whenever unexplained sifted QBER climbs past ~11% (Shor–Preskill bound)?",
        "options": [
            "Fiber optic cables melt past 11% signal loss",
            "Above 11% error rate, Eve's mutual information could exceed Bob's, breaking privacy amplification guarantees",
            "Classical RSA signatures expire at 11%",
            "Photons lose half their frequency past 11%",
        ],
        "correct_index": 1,
        "explanation": "Conservative information-theoretic proofs bound Eve's leaked information strictly below privacy amplification capacity only for QBER < ~11%.",
    },
]

QCOMP_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "qc-r1",
        "unit_id": "qc1-qubits-gates",
        "topic": "Phase Interference vs Classical Coins",
        "prompt": "Why can't a probabilistic classical bit achieve the same result as applying Hadamard twice (H · H |0⟩ = |0⟩)?",
        "rubric_criteria": [
            "Notes a classical coin flip (50/50 matrix) stays maximally random under a second coin flip",
            "Explains complex amplitude signs (+ vs −) cancel one path and reinforce the other cleanly",
            "Writes H|0⟩ = |+⟩ and H|+⟩ = |0⟩ interference cancellation explicitly",
        ],
        "model_answer": "A stochastic 50/50 step yields 50/50 again when repeated. Because Hadamard maps |1⟩ → (|0⟩−|1⟩)/√2, the negative sign cancels the |1⟩ amplitude when H runs twice—recovering |0⟩ with 100% certainty!",
    },
    {
        "id": "qc-r2",
        "unit_id": "qc2-entanglement",
        "topic": "Bell Entanglement & CHSH",
        "prompt": "Explain why Φ⁺ = (|00⟩ + |11⟩)/√2 yields 1.0 ebit of entanglement entropy even though the global 2-qubit state is completely pure.",
        "rubric_criteria": [
            "Contrasts pure global density matrix (S=0) with maximally mixed single-qubit reduced ρ_A = I/2",
            "Computes S(ρ_A) = −(½ log₂½ + ½ log₂½) = 1.0 ebit",
            "Notes information resides entirely in joint correlations rather than local marginals",
        ],
        "model_answer": "Tracing out qubit B leaves qubit A in maximally mixed ρ_A = ½|0⟩⟨0| + ½|1⟩⟨1|, giving S(ρ_A) = 1 ebit. All certainty lives strictly in joint correlation rather than either qubit individually.",
    },
    {
        "id": "qc-r3",
        "unit_id": "qc3-grover",
        "topic": "Grover Geometric Rotation",
        "prompt": "Derive intuitively why Grover search achieves O(√N) scaling AND why running k > k* iterations reduces success rate.",
        "rubric_criteria": [
            "Identifies oracle sign flip + diffusion reflection as rotation by 2θ ≈ 2/√N radians per step",
            "Calculates steps to reach π/2 target axis as k* ≈ (π/4)√N",
            "Explains unitary over-rotation swinging past π/2 back toward unmarked states",
        ],
        "model_answer": "Two reflections compose into rotation by 2θ ≈ 2/√N in the plane spanned by |target⟩ and uniform unmarked superposition. Reaching 90° takes (π/4)√N queries; continuing past π/2 oscillates probability back down.",
    },
    {
        "id": "qc-r4",
        "unit_id": "qc4-qft-shor",
        "topic": "QFT & Post-Quantum Threat",
        "prompt": "Compare the cryptographic impact of Grover's algorithm on symmetric encryption vs Shor's algorithm on RSA/ECC.",
        "rubric_criteria": [
            "Explains Grover quadratically reduces brute force from 2^n to 2^{n/2} (fixed cleanly by doubling keys e.g. AES-256)",
            "Explains Shor exploits periodic algebraic group structure via QFT in polynomial O((log N)³) time",
            "Identifies migration to Post-Quantum lattice standards (ML-KEM / ML-DSA)",
        ],
        "model_answer": "Grover halves effective security bits quadratically—defeated cleanly by AES-256. Shor solves period-finding exponentially fast on RSA factoring and ECC discrete logs, forcing full migration to PQC lattices (ML-KEM).",
    },
    {
        "id": "qc-r5",
        "unit_id": "qc5-qec",
        "topic": "Stabilizer Syndromes vs No-Cloning",
        "prompt": "How can Shor's 9-qubit code detect and fix arbitrary continuous single-qubit noise without copying or collapsing the logical qubit?",
        "rubric_criteria": [
            "Distinguishes direct data measurement from multi-qubit parity syndrome checks",
            "Explains Pauli basis expansion: any error matrix decomposes cleanly into I, X, Y, Z components",
            "Shows measuring X- and Z-stabilizers projects noise into correctable discrete bit/phase flips",
        ],
        "model_answer": "Syndrome parity measurements learn relative mismatches between qubits without revealing α or β. Measuring Z- and X-block stabilizers projects arbitrary continuous error superpositions cleanly onto discrete correctable X, Z, or Y Paulis.",
    },
    {
        "id": "qc-r6",
        "unit_id": "qc6-qkd-pqc",
        "topic": "BB84 25% Eavesdropper Signature",
        "prompt": "Walk step-by-step through why an intercept-resend attacker on 100% of BB84 photons injects an exact 25% QBER into Alice and Bob's sifted key.",
        "rubric_criteria": [
            "Notes Alice & Bob keep only frames where Alice basis == Bob basis",
            "Computes 50% chance Eve picks wrong basis, scrambling re-sent polarization orthogonally",
            "Multiplies 50% wrong Eve basis × 50% random Bob error = 25% observable QBER",
        ],
        "model_answer": "Bob discards mismatched bases cleanly. On the matched sifted subset, Eve used the conjugate wrong basis 50% of the time—collapsing Alice's state randomly so Bob registers an error half of those times: 0.5 × 0.5 = 25% QBER!",
    },
]

QCOMP_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "Bell's Theorem & CHSH Inequality (1964 / 1969)",
        "finding": "Proved local realism caps statistical correlations at S ≤ 2 while entangled quantum pairs violate up to S = 2√2.",
        "lesson": "Entanglement is an observable computational resource stronger than classical randomness.",
    },
    {
        "title": "Bennett & Brassard BB84 QKD (1984)",
        "finding": "First cryptographic protocol whose security rests directly on quantum measurement disturbance rather than unproven math assumptions.",
        "lesson": "Quantum collapse converts silent wiretapping physically into measurable bit errors.",
    },
    {
        "title": "Shor's Factoring Algorithm (1994)",
        "finding": "Combined modular arithmetic with the Quantum Fourier Transform to factor N-bit integers in O((log N)³) operations.",
        "lesson": "Harnessing periodic global phase interference unlocks exponential quantum speedups.",
    },
    {
        "title": "Shor 9-Qubit QEC & Fault-Tolerance Threshold (1995–1997)",
        "finding": "Disproved skepticism that analog quantum noise prevents scaling by encoding discrete stabilizer parity blocks below threshold p_th.",
        "lesson": "Syndrome checks bypass No-Cloning cleanly to suppress logical error arbitrarily low.",
    },
    {
        "title": "Grover's Amplitude Amplification (1996)",
        "finding": "Constructed optimal O(√N) unstructured search via alternating phase oracle flips and inversion about the mean.",
        "lesson": "Amplitude geometry turns uniform ignorance into target focus in quadratic fewer queries.",
    },
    {
        "title": "NIST Post-Quantum Standardization & Surface-Code Break-Even (2023–2024)",
        "finding": "Finalized ML-KEM/ML-DSA lattice standards alongside experimental below-threshold surface-code logical error suppression.",
        "lesson": "Modern quantum security spans both fault-tolerant error suppression and PQC lattices.",
    },
]

QCOMP_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Quantum Computation and Quantum Information",
        "author": "Michael A. Nielsen & Isaac L. Chuang",
        "category": "Canonical Textbook",
        "why": "Definitive encyclopedia spanning gates, Grover, QFT/Shor, stabilizer QEC, and Shannon/von Neumann entropy.",
    },
    {
        "title": "Quantum Computing for Everyone",
        "author": "Chris Bernhardt",
        "category": "Clean Visual Foundations",
        "why": "Crystal-clear vectors-only walkthrough of Bell tests, teleportation, Grover, and Shor without heavy physics prerequisites.",
    },
    {
        "title": "Dancing with Qubits (2nd Ed.)",
        "author": "Robert S. Sutor",
        "category": "Circuits & Engineering",
        "why": "Connects linear algebra gates cleanly to practical circuit depths, QEC overhead, and real hardware noise.",
    },
    {
        "title": "Qiskit Textbook & Error Correction Notes",
        "author": "IBM Quantum Community",
        "category": "Interactive Circuits",
        "why": "Hands-on circuit recipes covering syndrome circuits, CHSH experiments, and variational ansätze.",
    },
]

QCOMP_GLOSSARY: list[dict[str, str]] = [
    {"term": "Qubit", "definition": "Two-level quantum bit α|0⟩ + β|1⟩ with complex amplitudes satisfying |α|² + |β|² = 1."},
    {"term": "Hadamard Gate (H)", "definition": "Unitary √(1/2)[[1,1],[1,−1]] mapping basis states cleanly into ± equal superpositions."},
    {"term": "Relative Phase (Z / R_φ)", "definition": "Sign or phase angle on |1⟩ unseen in Z measurements yet decisive after Hadamard interference."},
    {"term": "CNOT Gate", "definition": "Two-qubit entangling gate flipping target qubit iff control qubit equals |1⟩."},
    {"term": "Bell State (Φ⁺ / Ψ⁻)", "definition": "Maximally entangled 2-qubit basis states carrying 1.0 ebit of entanglement entropy."},
    {"term": "Entanglement Entropy S(ρ_A)", "definition": "von Neumann entropy −Tr(ρ_A log₂ ρ_A) measuring nonlocal coupling after tracing out partner qubits."},
    {"term": "CHSH Inequality", "definition": "Bell test bound S ≤ 2 for local realism violated up to 2√2 ≈ 2.828 by entangled qubits."},
    {"term": "Grover Oracle", "definition": "Reversible black-box unitary flipping the sign |x⟩ → −|x⟩ strictly on target solution states."},
    {"term": "Amplitude Amplification", "definition": "Geometric 2θ rotation combining oracle phase flip and inversion about the mean to hit O(√N)."},
    {"term": "Over-Rotation", "definition": "Continuing Grover iterations past k* ≈ (π/4)√N, oscillating target probability back toward 0."},
    {"term": "Quantum Fourier Transform", "definition": "Unitary frequency transform mapping periodicity r into constructive sharp interference peaks."},
    {"term": "Shor's Algorithm", "definition": "Polynomial-time quantum factoring using modular exponentiation + QFT period extraction."},
    {"term": "No-Cloning Theorem", "definition": "Impossibility of building any unitary that duplicates unknown arbitrary states |ψ⟩ → |ψ⟩|ψ⟩."},
    {"term": "Stabilizer Syndrome", "definition": "Multi-qubit parity measurement identifying bit or phase error locations without collapsing encoded logical data."},
    {"term": "Shor 9-Qubit Code", "definition": "First complete QEC code concatenating bit-flip and phase-flip blocks to fix any single-qubit X, Z, or Y error."},
    {"term": "Fault-Tolerance Threshold", "definition": "Critical physical gate error rate below which adding QEC code layers suppresses logical error exponentially."},
    {"term": "BB84 QKD", "definition": "Quantum key exchange using random rectilinear (+) and diagonal (×) photon bases to expose eavesdroppers."},
    {"term": "QBER & Shor–Preskill Bound", "definition": "Sifted-key error rate (~25% under full Eve intercept) triggering protocol abort past ~11%."},
]

QCOMP_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "RQWpF2Gb-gU",
        "title": "But what is a quantum computer? (Grover's algorithm)",
        "channel": "3Blue1Brown",
        "focus": "Geometric state-vector amplitude flip & O(√N) Grover rotation",
    },
    {
        "youtube_id": "lvTqbM5Dq4Q",
        "title": "How Quantum Computers Break Encryption | Shor's Algorithm Explained",
        "channel": "MinutePhysics",
        "focus": "Modular periodicity interference & RSA decryption speedups",
    },
    {
        "youtube_id": "zcqZHYo7ONs",
        "title": "How Shor's Algorithm Factors 314191",
        "channel": "MinutePhysics",
        "focus": "Step-by-step period finding & QFT frequency extraction",
    },
    {
        "youtube_id": "BJlkkOIFjx4",
        "title": "The Biggest Ideas in the Universe | 7. Quantum Mechanics",
        "channel": "Sean Carroll",
        "focus": "Hilbert space vectors, entanglement & measurement intuition",
    },
]

QCOMP_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1
    {"id": "qc-c1", "unit_id": "qc1-qubits-gates", "topic": "Born Rule", "difficulty": "easy", "card_type": "formula", "front": "Given qubit state α|0⟩ + β|1⟩, what probabilities govern Z-basis measurement outcomes?", "back": "P(0) = |α|² and P(1) = |β|², constrained strictly by normalization |α|² + |β|² = 1.", "hint": "Squared magnitude erases overall phase.", "formula_or_smiles": "|alpha|^2 + |beta|^2 = 1"},
    {"id": "qc-c2", "unit_id": "qc1-qubits-gates", "topic": "Hadamard Gate", "difficulty": "easy", "card_type": "concept", "front": "What does applying Hadamard H twice (H · H) do to any arbitrary qubit state?", "back": "Exact Identity I: relative phase interference cancels wrong branches so H² = I cleanly!", "hint": "Think of H as a 180° reflection on the Bloch sphere X+Z axis.", "formula_or_smiles": "H^2 = I"},
    {"id": "qc-c3", "unit_id": "qc1-qubits-gates", "topic": "Phase Flip Z", "difficulty": "medium", "card_type": "concept", "front": "Why does Z|ψ⟩ leave Z-measurement odds unchanged yet flip H(Z|ψ⟩) outcomes completely?", "back": "Because H Z H = X: phase flip in Z-basis becomes an exact bit flip once rotated into X-basis!", "hint": "Switch |+⟩ and |−⟩.", "formula_or_smiles": "H Z H = X"},
    {"id": "qc-c4", "unit_id": "qc1-qubits-gates", "topic": "Unitary Reversibility", "difficulty": "medium", "card_type": "concept", "front": "Why must every quantum logic gate (before measurement) be unitary (U†U = I)?", "back": "To conserve total probability amplitude 1 across closed evolution—forcing every gate to be reversible.", "hint": "Classical AND/OR erase bits; CNOT preserves them.", "formula_or_smiles": "U^dagger U = I"},
    {"id": "qc-c5", "unit_id": "qc1-qubits-gates", "topic": "R_y(θ) Rotation", "difficulty": "medium", "card_type": "formula", "front": "What amplitude state does R_y(θ)|0⟩ create on the real Bloch circle?", "back": "cos(θ/2)|0⟩ + sin(θ/2)|1⟩ — reaching 50/50 equal superposition at θ = 90° (π/2)!", "hint": "Half-angle spinor scaling.", "formula_or_smiles": "cos(theta/2)|0> + sin(theta/2)|1>"},
    {"id": "qc-c6", "unit_id": "qc1-qubits-gates", "topic": "Global vs Relative Phase", "difficulty": "medium", "card_type": "intuition", "front": "Distinguish unobservable global phase e^{iγ}|ψ⟩ from computational relative phase (|0⟩ + e^{iφ}|1⟩)/√2.", "back": "Global phase cancels in every Born |·|² and expectation value; relative phase φ steers interference cleanly.", "hint": "e^{iπ}|0⟩ acts identically to |0⟩ everywhere.", "formula_or_smiles": "|0> + e^{i phi}|1>"},
    # Unit 2
    {"id": "qc-c7", "unit_id": "qc2-entanglement", "topic": "Bell Circuit", "difficulty": "easy", "card_type": "formula", "front": "Which two gates transform |00⟩ into the entangled Bell pair Φ⁺ = (|00⟩ + |11⟩)/√2?", "back": "Hadamard H on qubit 0 followed cleanly by CNOT(control=0, target=1).", "hint": "Order matters: CNOT then H stays separable!", "formula_or_smiles": "CNOT (H tensor I) |00> = Phi+"},
    {"id": "qc-c8", "unit_id": "qc2-entanglement", "topic": "Entanglement Entropy", "difficulty": "medium", "card_type": "formula", "front": "What is the reduced density matrix ρ_A and entanglement entropy S(ρ_A) of one qubit from a Bell pair?", "back": "ρ_A = I/2 (50% |0⟩, 50% |1⟩ maximally mixed) giving exact S(ρ_A) = 1.0 ebit.", "hint": "Zero entropy product states have pure ρ_A.", "formula_or_smiles": "S(rho_A) = 1.0 ebit"},
    {"id": "qc-c9", "unit_id": "qc2-entanglement", "topic": "CHSH Bell Bounds", "difficulty": "medium", "card_type": "formula", "front": "Compare the classical local hidden-variable ceiling vs Tsirelson's quantum bound in the CHSH game.", "back": "Classical local theories cap strictly at S ≤ 2.0, while entangled qubits achieve S = 2√2 ≈ 2.828!", "hint": "Horodecki formula S = 2√(1 + C²).", "formula_or_smiles": "S_cl <= 2 < S_qm <= 2*sqrt(2)"},
    {"id": "qc-c10", "unit_id": "qc2-entanglement", "topic": "Separability Criterion", "difficulty": "easy", "card_type": "concept", "front": "Give a clean test verifying whether pure state a|00⟩ + b|01⟩ + c|10⟩ + d|11⟩ is entangled.", "back": "Compute concurrence C = 2|ad − bc|: C = 0 iff factorizable product state, C > 0 iff entangled!", "hint": "On Φ⁺, a=d=1/√2, b=c=0 → C=1.", "formula_or_smiles": "C = 2 |a*d - b*c|"},
    {"id": "qc-c11", "unit_id": "qc2-entanglement", "topic": "GHZ State", "difficulty": "medium", "card_type": "concept", "front": "How does the 3-qubit GHZ state (|000⟩ + |111⟩)/√2 behave under single-qubit measurement?", "back": "Measuring just ONE qubit collapses all three simultaneously onto |000⟩ or |111⟩ cleanly.", "hint": "Chained CNOTs link 3 qubits together.", "formula_or_smiles": "(|000> + |111>) / sqrt(2)"},
    {"id": "qc-c12", "unit_id": "qc2-entanglement", "topic": "No-Signaling Theorem", "difficulty": "hard", "card_type": "intuition", "front": "Why can't Alice send faster-than-light messages using Bell pair collapse?", "back": "Bob's local marginal density ρ_B = I/2 stays 50/50 random regardless of what basis Alice chooses to measure!", "hint": "Correlation only shows up when outcomes meet later.", "formula_or_smiles": "Tr_A(U_A rho U_A^dag) = rho_B"},
    # Unit 3
    {"id": "qc-c13", "unit_id": "qc3-grover", "topic": "Grover Speedup", "difficulty": "easy", "card_type": "formula", "front": "Contrast unstructured search complexity classically vs Grover's quantum algorithm over N items.", "back": "Classical brute force requires O(N) checks (~N/2 average); Grover takes O(√N) oracle steps cleanly.", "hint": "N = 1,000,000 drops to ~1,000 steps.", "formula_or_smiles": "k* ~ (pi / 4) * sqrt(N)"},
    {"id": "qc-c14", "unit_id": "qc3-grover", "topic": "Grover Diffuser", "difficulty": "medium", "card_type": "concept", "front": "Explain what the two steps inside ONE Grover iteration do to amplitudes.", "back": "1) Oracle flips target amplitude negative (−a); 2) Diffuser 2|s⟩⟨s|−I reflects all amplitudes across the mean!", "hint": "Negative flip pulls the average slightly downward cleanly.", "formula_or_smiles": "a_i -> 2*mean - a_i"},
    {"id": "qc-c15", "unit_id": "qc3-grover", "topic": "N=16 Peak Step", "difficulty": "medium", "card_type": "formula", "front": "On N = 16 items, at which iteration k* does Grover amplification peak and at roughly what probability?", "back": "k* = 3 iterations, reaching ~96.13% target measurement probability!", "hint": "sin²((2·3 + 1)·arcsin(1/4)).", "formula_or_smiles": "N=16, k*=3 -> 96.1%"},
    {"id": "qc-c16", "unit_id": "qc3-grover", "topic": "Over-Rotation", "difficulty": "medium", "card_type": "intuition", "front": "What happens if you keep running Grover steps well past optimal k* (e.g. k=6 on N=16)?", "back": "Probability oscillates smoothly downward (e.g. 2.0%) as unitary rotation swings past 90° toward 180°!", "hint": "Quantum rotation is periodic, never asymptotic!", "formula_or_smiles": "P(k) = sin^2((2k+1) theta)"},
    {"id": "qc-c17", "unit_id": "qc3-grover", "topic": "Grover on AES", "difficulty": "hard", "card_type": "concept", "front": "Why does AES-256 resist Grover's algorithm cleanly in the quantum era?", "back": "Grover cuts search effort from 2²⁵⁶ down to ~2¹²⁸—still astronomically impossible to exhaust physically!", "hint": "Quadratic speedup halves effective key bit-length.", "formula_or_smiles": "sqrt(2^256) = 2^128"},
    {"id": "qc-c18", "unit_id": "qc3-grover", "topic": "Amplitude Geometric Angle", "difficulty": "hard", "card_type": "formula", "front": "In Grover's 2D plane, what is the initial angle θ between uniform superposition |s⟩ and non-target axis?", "back": "sin θ = 1/√N (or √(M/N) with M solutions); each Grover iteration rotates strictly +2θ.", "hint": "Smaller N yields larger single-step jumps.", "formula_or_smiles": "theta = arcsin(1 / sqrt(N))"},
    # Unit 4
    {"id": "qc-c19", "unit_id": "qc4-qft-shor", "topic": "Shor Period Finding", "difficulty": "medium", "card_type": "concept", "front": "How does finding period r of f(x) = a^x mod N crack RSA modulus N = p·q?", "back": "Whenever r is even and a^{r/2} ≢ −1 (mod N), gcd(a^{r/2} ± 1, N) directly spits out prime factors p or q!", "hint": "Classical part takes milliseconds once QFT finds r.", "formula_or_smiles": "gcd(a^{r/2} +/- 1, N)"},
    {"id": "qc-c20", "unit_id": "qc4-qft-shor", "topic": "QFT Role", "difficulty": "medium", "card_type": "intuition", "front": "Why do we need the Quantum Fourier Transform at the end of Shor's modular circuit?", "back": "Superposed periodic spikes shift randomly in x, whereas QFT shifts phase so destructive/constructive interference locks onto multiples of N_q/r!", "hint": "Shift-invariance of Fourier magnitudes.", "formula_or_smiles": "QFT(|x_0 + j*r>) peaks k/r"},
    {"id": "qc-c21", "unit_id": "qc4-qft-shor", "topic": "Complexity Leap", "difficulty": "easy", "card_type": "formula", "front": "Compare asymptotic RSA-N factoring complexity of General Number Field Sieve vs Shor's circuit.", "back": "Classical GNFS scales sub-exponentially exp(O((log N)^{1/3})), while Shor runs in polynomial O((log N)³)!", "hint": "Turns centuries of CPU time into hours on fault-tolerant QC.", "formula_or_smiles": "O((log N)^3)"},
    {"id": "qc-c22", "unit_id": "qc4-qft-shor", "topic": "Hadamard as Base QFT", "difficulty": "medium", "card_type": "concept", "front": "What is the Quantum Fourier Transform on n = 1 single qubit?", "back": "Simply the standard 1-qubit Hadamard gate H cleanly!", "hint": "Discrete 2-point Fourier matrix [[1,1],[1,-1]]/√2.", "formula_or_smiles": "QFT_2 = H"},
    {"id": "qc-c23", "unit_id": "qc4-qft-shor", "topic": "ECC Vulnerability", "difficulty": "medium", "card_type": "concept", "front": "Why does Shor's algorithm break Elliptic Curve Cryptography (ECC) even more easily than RSA?", "back": "Discrete logarithm on elliptic curves reduces directly to Abelian Hidden Subgroup period-finding using ~2× fewer logical qubits than RSA!", "hint": "256-bit ECC key sizes need narrower registers than 2048-bit RSA.", "formula_or_smiles": "Abelian HSP => ECDLP broken"},
    {"id": "qc-c24", "unit_id": "qc4-qft-shor", "topic": "Physical vs Logical Overhead", "difficulty": "hard", "card_type": "intuition", "front": "If RSA-2048 spans ~4,000 logical qubits, why do real fault-tolerant estimates require ~1–20 MILLION physical qubits?", "back": "Because QEC surface/Shor codes require hundreds to thousands of noisy physical qubits per logical qubit plus magic-state factories!", "hint": "Hardware error rates p set code distance.", "formula_or_smiles": "Logical ~ 10^-10 <= Physical ~ 10^-3"},
    # Unit 5
    {"id": "qc-c25", "unit_id": "qc5-qec", "topic": "No-Cloning Workaround", "difficulty": "medium", "card_type": "concept", "front": "If you cannot clone α|0⟩ + β|1⟩, how does the 3-qubit code encode it into α|000⟩ + β|111⟩?", "back": "Via CNOT entanglement onto initialized |00⟩ ancillas—spreading ONE logical state across 3 qubits without duplicating independent clones!", "hint": "α|000⟩+β|111⟩ ≠ (α|0⟩+β|1⟩)³.", "formula_or_smiles": "(CNOT_01)(CNOT_02)(psi |00>)"},
    {"id": "qc-c26", "unit_id": "qc5-qec", "topic": "Bit-Flip Syndrome Table", "difficulty": "easy", "card_type": "formula", "front": "In the 3-qubit bit-flip code (Z₀Z₁, Z₁Z₂), which qubit q errored if syndrome reads (1, 1)?", "back": "Middle qubit q₁ flipped—because it breaks parity with BOTH q₀ (s₀=1) AND q₂ (s₁=1)!", "hint": "(1,0)→q₀, (1,1)→q₁, (0,1)→q₂.", "formula_or_smiles": "Syndrome (1, 1) => Apply X_1"},
    {"id": "qc-c27", "unit_id": "qc5-qec", "topic": "Discretization of Errors", "difficulty": "hard", "card_type": "intuition", "front": "How can discrete Pauli X/Z/Y corrections repair continuous analog drift angles θ = 0.03 rad?", "back": "Any tiny error e^{−iθX} = cosθ I − i sinθ X collapses cleanly to EITHER pure I (mostly) OR pure discrete X upon syndrome measurement!", "hint": "Measurement quantizes noise into fixable discrete flips.", "formula_or_smiles": "e^{-i eps X} -> {I, X}"},
    {"id": "qc-c28", "unit_id": "qc5-qec", "topic": "Phase-Flip Code Basis", "difficulty": "medium", "card_type": "formula", "front": "How does encoding in the Hadamard basis |0_L⟩=|+++⟩, |1_L⟩=|−−−⟩ repair Z phase errors?", "back": "Because Z|+⟩=|−⟩ turns Z phase flips into bit flips inside X-basis checked by X₀X₁ and X₁X₂ parity!", "hint": "Conjugation HZH = X.", "formula_or_smiles": "|0_L> = |+++>, |1_L> = |--->"},
    {"id": "qc-c29", "unit_id": "qc5-qec", "topic": "Shor 9-Qubit Concatenation", "difficulty": "medium", "card_type": "concept", "front": "How does Shor's 9-qubit code fix simultaneous X AND Z (Pauli Y) faults?", "back": "Three 3-qubit phase-protected clusters concatenated inside 3-qubit bit-flip blocks—protecting against arbitrary single-qubit X, Z, and Y!", "hint": "First CSS / concatenated quantum code.", "formula_or_smiles": "[[9, 1, 3]] code corrects {X, Y, Z}"},
    {"id": "qc-c30", "unit_id": "qc5-qec", "topic": "Break-Even Error Scaling", "difficulty": "medium", "card_type": "formula", "front": "Give the 3-qubit code logical failure rate P_L when independent single-qubit errors occur at probability p.", "back": "Only ≥2 faults break majority correction: P_L = 3p² − 2p³ (drops strictly below p for p < 0.5!).", "hint": "At p = 0.01, logical failure drops ~33× to 0.0003.", "formula_or_smiles": "P_L = 3p^2 - 2p^3"},
    # Unit 6
    {"id": "qc-c31", "unit_id": "qc6-qkd-pqc", "topic": "BB84 Four States", "difficulty": "easy", "card_type": "concept", "front": "Name the two conjugate polarization bases used to encode 0 and 1 in BB84.", "back": "Rectilinear + (Horizontal |0⟩, Vertical |1⟩) and Diagonal × (|45°⟩ = |+⟩, |135°⟩ = |−⟩).", "hint": "Measuring × state in + collapses randomly 50/50.", "formula_or_smiles": "+ : {|0>,|1>} , x : {|+>,|->}"},
    {"id": "qc-c32", "unit_id": "qc6-qkd-pqc", "topic": "BB84 Basis Sifting", "difficulty": "easy", "card_type": "concept", "front": "After transmitting N photons, what fraction roughly survives Alice and Bob's public basis sifting step?", "back": "~50% of transmitted photons—only those rounds where Bob's random measurement basis matched Alice's prep basis!", "hint": "Bases are shared publicly, NEVER the bit values!", "formula_or_smiles": "Sifted ~ 0.5 * N"},
    {"id": "qc-c33", "unit_id": "qc6-qkd-pqc", "topic": "25% Eve Signature", "difficulty": "medium", "card_type": "formula", "front": "Derive the exact 25% QBER introduced when Eve intercepts & re-sends 100% of BB84 photons.", "back": "50% wrong Eve basis guesses × 50% Bob measurement flip when basis mismatches = exact 25% bit disagreement.", "hint": "Triggers immediate alarm vs 11% threshold.", "formula_or_smiles": "QBER_Eve = 0.5 * 0.5 = 25%"},
    {"id": "qc-c34", "unit_id": "qc6-qkd-pqc", "topic": "Shor–Preskill Bound", "difficulty": "hard", "card_type": "formula", "front": "Above what critical sifted QBER must standard BB84 abort key distillation?", "back": "~11.0% (where binary Shannon entropy H₂(p) reaches 0.5, leaving zero private key margin).", "hint": "1 − 2 H₂(0.11) ≈ 0.", "formula_or_smiles": "1 - 2*H_2(Q) > 0 => Q < 11%"},
    {"id": "qc-c35", "unit_id": "qc6-qkd-pqc", "topic": "Harvest Now, Decrypt Later", "difficulty": "medium", "card_type": "intuition", "front": "Why must engineers deploy Post-Quantum Cryptography TODAY even before million-qubit quantum computers exist?", "back": "Adversaries archive encrypted traffic now ('Harvest Now, Decrypt Later') to break it retroactively with Shor decades later!", "hint": "Sensitive medical/state secrets have >15-yr lifespans.", "formula_or_smiles": "ML-KEM (Kyber) resists Shor"},
    {"id": "qc-c36", "unit_id": "qc6-qkd-pqc", "topic": "Post-Quantum Lattices", "difficulty": "medium", "card_type": "concept", "front": "On what hard geometric problem do NIST PQC standards like ML-KEM (Kyber) rely instead of factoring?", "back": "Module Learning With Errors (MLWE) — finding short lattice vectors in 500–1,000+ dimensions where no QFT shortcut exists!", "hint": "Runs fast purely on classical silicon.", "formula_or_smiles": "b = A*s + e (mod q)"},
]


def get_full_qcomp_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "qcomp",
        "title": "Quantum Computing, Circuits & Error Correction",
        "subtitle": "Bell Entanglement & CHSH Nonlocality, Grover Search, QFT/Shor Factoring, Stabilizer QEC & BB84 Cryptography",
        "units": QCOMP_UNITS,
        "labs": QCOMP_LABS,
        "circuit_presets": CIRCUIT_PRESETS,
        "grover_presets": GROVER_PRESETS,
        "qec_presets": QEC_PRESETS,
        "bb84_presets": BB84_PRESETS,
        "quiz_questions": QCOMP_QUIZ_QUESTIONS,
        "rubric_challenges": QCOMP_RUBRIC_CHALLENGES,
        "srs_cards": QCOMP_SRS_CARDS,
        "landmarks": QCOMP_LANDMARKS,
        "library": QCOMP_LIBRARY,
        "glossary": QCOMP_GLOSSARY,
        "related_videos": QCOMP_RELATED_VIDEOS,
    }
