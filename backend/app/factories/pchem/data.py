"""Curriculum data, PhD-qual MCQs, rubric prompts, equations & 24 SM-2 cards for Physical Chemistry (pchem)."""

from __future__ import annotations

from typing import Any

PCHEM_UNITS: list[dict[str, Any]] = [
    {
        "id": "u1-thermo-potentials",
        "code": "Unit 1",
        "title": "Thermodynamics, Maxwell Relations & Chemical Potential",
        "description": "Natural variables of U, H, F, and G, Euler/Gibbs-Duhem constraints, Maxwell cross-derivatives, and activity/fugacity corrections.",
        "subtitle": "Natural variables of U, H, F & G, Maxwell cross-derivatives & fugacity",
        "duration_min": 22,
        "accent": "#f97316",
        "key_concepts": ["Maxwell Relations", "Chemical Potential", "Gibbs-Duhem Equation", "Fugacity"],
    },
    {
        "id": "u2-phase-equilibria",
        "code": "Unit 2",
        "title": "Phase Diagrams, Clausius-Clapeyron & Binary Solutions",
        "description": "Gibbs phase rule F = C - P + 2, vapor-pressure deviations (Raoult vs Henry), positive/negative azeotropes, and binary eutectic lever-rule tie-lines.",
        "subtitle": "Gibbs Phase Rule F = C - P + 2, Azeotropes, Eutectics & Lever Rule",
        "duration_min": 22,
        "accent": "#06b6d4",
        "key_concepts": ["Clausius-Clapeyron", "Lever Rule", "Azeotrope", "Gibbs Phase Rule"],
    },
    {
        "id": "u3-stat-mech",
        "code": "Unit 3",
        "title": "Statistical Mechanics & Partition Functions",
        "description": "Canonical ensemble Q = sum exp(-beta E), factorization into q_trans * q_rot * q_vib * q_elec, quantum heat-capacity freeze-out, and Sackur-Tetrode entropy.",
        "subtitle": "q_trans, q_rot, q_vib, Thermodynamic Potentials & Quantum Freeze-Out",
        "duration_min": 25,
        "accent": "#f59e0b",
        "key_concepts": ["Partition Function", "Equipartition Theorem", "Sackur-Tetrode Equation", "Boltzmann Populations"],
    },
    {
        "id": "u4-quantum-mo",
        "code": "Unit 4",
        "title": "Quantum Chemistry, Huckel pi-MOs & Term Symbols",
        "description": "Variational principle, particle-on-a-ring angular momentum, Frost circle mnemonics, Huckel eigenvalues for aromatic (4n+2) vs antiaromatic (4n) rings, and Russell-Saunders term symbols.",
        "subtitle": "Variational Principle, Frost Circles (4n+2 vs 4n) & Term Symbols",
        "duration_min": 24,
        "accent": "#a855f7",
        "key_concepts": ["Frost Circle", "Huckel Theory", "Variational Principle", "Term Symbol"],
    },
    {
        "id": "u5-spectroscopy",
        "code": "Unit 5",
        "title": "Molecular Spectroscopy, Morse Oscillator & Franck-Condon",
        "description": "Rigid rotor selection rules (Delta J = +/-1), Morse anharmonic convergence & Birge-Sponer dissociation, P/Q/R ro-vibrational branches, and vertical Franck-Condon overlap.",
        "subtitle": "Anharmonic Bond Dissociation, P/Q/R Branches & Vertical Shifts",
        "duration_min": 22,
        "accent": "#ec4899",
        "key_concepts": ["Morse Potential", "Franck-Condon Principle", "Rotational Selection Rules", "Anharmonicity"],
    },
    {
        "id": "u6-kinetics-dynamics",
        "code": "Unit 6",
        "title": "Reaction Dynamics, Eyring TST & Marcus Theory",
        "description": "Eyring transition-state rate constant via Delta H_ddagger and Delta S_ddagger, Lindemann-Hinshelwood unimolecular falloff, and Marcus Inverted Region electron transfer.",
        "subtitle": "Delta H_ddagger / Delta S_ddagger Kinetics, Lindemann & Inverted Region",
        "duration_min": 25,
        "accent": "#10b981",
        "key_concepts": ["Eyring Equation", "Marcus Inverted Region", "Lindemann Mechanism", "Kinetic Isotope Effect"],
    },
]

PCHEM_LABS: list[dict[str, Any]] = [
    {
        "id": "statmech-lab",
        "unit_id": "u3-stat-mech",
        "title": "Lab 1: Stat Mech Partition Functions & Eyring TST",
        "goal": "Watch quantum vibrational freeze-out collapse classical equipartition at 300 K and test how activation entropy Delta S_ddagger shifts Eyring rates by orders of magnitude.",
        "steps": [
            {
                "id": "pc-sm-1",
                "title": "Compare N2 at 300 K vs 2200 K",
                "instruction": "Select N2 at 300 K, observe Cv/R ~ 2.50, then sweep Temperature past 2000 K.",
                "intuition": "A stiff N≡N bond (Theta_vib = 3374 K) freezes v >= 1 states at ambient temperature until thermal energy k_B T unlocks vibrational modes.",
                "takeaway": "High Theta_vib delays the full 3.5 R diatomic equipartition plateau.",
                "action": {"tab": "statmech-lab", "moleculeId": "n2", "tempK": 300},
            },
            {
                "id": "pc-sm-2",
                "title": "Test Polyatomic CO2 vs Light H2",
                "instruction": "Switch to CO2 at 400 K and inspect how low-frequency degenerate bending modes (954 K) populate early.",
                "intuition": "Soft bending modes contribute measurable vibrational heat capacity near room temperature while stiff stretches stay frozen.",
                "action": {"tab": "statmech-lab", "moleculeId": "co2", "tempK": 400},
            },
            {
                "id": "pc-sm-3",
                "title": "Flip Associative vs Dissociative Delta S_ddagger",
                "instruction": "Adjust activation entropy from -95 J/(mol·K) to +25 J/(mol·K) and watch k_Eyring jump ~10^6x.",
                "intuition": "Loss of translational/rotational freedom in a tight bimolecular transition state imposes an entropic penalty exp(Delta S_ddagger/R).",
                "action": {"tab": "statmech-lab", "moleculeId": "n2", "tempK": 300},
            },
        ],
    },
    {
        "id": "quantum-mo-lab",
        "unit_id": "u4-quantum-mo",
        "title": "Lab 2: Huckel pi-MOs, Frost Circles & Morse Oscillator",
        "goal": "Use Frost circle geometry to see why 6 pi electrons confer closed-shell aromatic stability while 4 pi rings become triplet diradicals, then probe Morse anharmonicity.",
        "steps": [
            {
                "id": "pc-qm-1",
                "title": "Contrast Benzene (6 pi) vs Cyclobutadiene (4 pi)",
                "instruction": "Inspect Benzene's 2.00 |beta| resonance energy vs Cyclobutadiene's 2 unpaired electrons at E = alpha.",
                "intuition": "Vertex-down squares hit the non-bonding center line twice, leaving half-filled degenerate orbitals and zero delocalization bonus.",
                "action": {"tab": "quantum-mo-lab", "quantumMode": "huckel", "systemId": "cyclobutadiene"},
            },
            {
                "id": "pc-qm-2",
                "title": "Examine Open-Chain Hexatriene vs Cyclic Benzene",
                "instruction": "Switch from Benzene to 1,3,5-Hexatriene (same 6 carbons, open chain).",
                "intuition": "Removing ring closure cuts pi stabilization in half and shrinks the HOMO-LUMO gap.",
                "action": {"tab": "quantum-mo-lab", "quantumMode": "huckel", "systemId": "hexatriene"},
            },
            {
                "id": "pc-qm-3",
                "title": "Shift Excited Bond Length Delta r_e on Morse Well",
                "instruction": "Switch to Morse & Franck-Condon mode and increase excited-state shift Delta r_e to +0.25 A.",
                "intuition": "Larger bond lengthening upon excitation drives the vertical arrow high onto v' >= 2 excited vibrational levels.",
                "action": {"tab": "quantum-mo-lab", "quantumMode": "morse"},
            },
        ],
    },
    {
        "id": "phase-kinetics-lab",
        "unit_id": "u2-phase-equilibria",
        "title": "Lab 3: Binary Phase Lever Rule & Marcus Electron Transfer",
        "goal": "Read horizontal tie-lines inside binary eutectic & azeotrope lenses and watch electron transfer slow down inside the Marcus Inverted Region.",
        "steps": [
            {
                "id": "pc-pk-1",
                "title": "Apply the Lever Rule in Sn/Pb Solder",
                "instruction": "Place x_Pb = 0.65 at T = 490 K inside Liquid + Solid beta and read the opposite tie-line arms.",
                "intuition": "Phase fraction tracks the opposite lever distance over full tie-line width.",
                "action": {"tab": "phase-kinetics-lab", "phaseMode": "phase", "phaseSystem": "eutectic_sn_pb"},
            },
            {
                "id": "pc-pk-2",
                "title": "Hit the Ethanol-Water Azeotrope Ceiling",
                "instruction": "Select Minimum-Boiling Azeotrope (Water / Ethanol) and move x_EtOH toward 0.89.",
                "intuition": "Where dew and bubble curves touch (x = y), simple boiling enrichment ceases.",
                "action": {"tab": "phase-kinetics-lab", "phaseMode": "phase", "phaseSystem": "pos_azeotrope_etoh_h2o"},
            },
            {
                "id": "pc-pk-3",
                "title": "Cross Into the Marcus Inverted Region",
                "instruction": "Switch to Marcus Electron Transfer with lambda = 1.0 eV and push Delta G0 from -1.0 eV to -1.9 eV.",
                "intuition": "Past the activationless peak (-Delta G0 = lambda), the product parabola cuts the INNER left wall of the reactant parabola, rebuilding a barrier!",
                "action": {"tab": "phase-kinetics-lab", "phaseMode": "marcus"},
            },
        ],
    },
]

PCHEM_EQUATIONS: list[dict[str, str]] = [
    {
        "name": "Gibbs-Helmholtz Fundamental",
        "formula": "dG = V dP - S dT + sum(mu_i dn_i)",
        "section": "Thermodynamics",
        "trap": "Maxwell relations swap conjugate variables: (dT/dV)_S = -(dP/dS)_V; don't lose the minus sign on S or P.",
    },
    {
        "name": "Clausius-Clapeyron Equation",
        "formula": "d(ln P)/dT = Delta H_vap / (R T^2)",
        "section": "Phase Equilibria",
        "trap": "Only valid for condensed-to-gas boundaries assuming ideal vapor and V_gas >> V_cond; for solid-liquid melting lines use exact Clapeyron dP/dT = Delta H / (T Delta V).",
    },
    {
        "name": "Canonical Internal Energy & Entropy",
        "formula": "U = k_B T^2 (d ln Q / dT)_V ;  S = k_B ln Q + U / T",
        "section": "Statistical Mechanics",
        "trap": "For indistinguishable particles, Q_N = q^N / N!; omitting 1/N! produces non-extensive Gibbs Paradox entropy!",
    },
    {
        "name": "Vibrational Partition Function",
        "formula": "q_vib = 1 / (1 - exp(-Theta_v / T))  [zero at E_0]",
        "section": "Statistical Mechanics",
        "trap": "A stiff bond (high Theta_v ~ 3000 K for C-H/N2) stays frozen near v=0 at 298 K and contributes ~0 to Cv until T approaches Theta_v.",
    },
    {
        "name": "Cyclic Huckel Eigenvalues (Frost Circle)",
        "formula": "E_k = alpha + 2 beta cos(2 pi k / N),  k = 0 .. N-1",
        "section": "Quantum MO",
        "trap": "Always draw a Frost polygon VERTEX-DOWN! Degenerate non-bonding orbitals at E = alpha fill singly with parallel spins (triplet diradical cyclobutadiene).",
    },
    {
        "name": "Morse Anharmonic Energy Levels",
        "formula": "G(v) = omega_e(v + 1/2) - omega_e x_e (v + 1/2)^2",
        "section": "Spectroscopy",
        "trap": "Anharmonicity compresses spacing as v rises AND enables weak Delta v = +/-2, +/-3 overtones forbidden in the pure harmonic limit.",
    },
    {
        "name": "Eyring Transition-State Rate",
        "formula": "k = (k_B T / h) * exp(-Delta H_ddagger / RT + Delta S_ddagger / R)",
        "section": "Reaction Dynamics",
        "trap": "A bimolecular association has Delta S_ddagger < 0 (entropy penalty upon forming one activated complex), depressing the pre-exponential A-factor below unimolecular bond cleavage.",
    },
    {
        "name": "Marcus Electron-Transfer Barrier",
        "formula": "Delta G_ddagger = (lambda + Delta G^0)^2 / (4 lambda)",
        "section": "Reaction Dynamics",
        "trap": "Driving a reaction MORE exergonic beyond -Delta G^0 > lambda RAISES the activation barrier (Marcus Inverted Region)!",
    },
]

PCHEM_GLOSSARY: list[dict[str, str]] = [
    {"term": "Partition Function (Q)", "category": "Stat Mech", "explanation": "Boltzmann-weighted sum over all accessible microstates: Q = sum_i exp(-beta E_i); acts as the thermodynamic generating function."},
    {"term": "Equipartition Theorem", "category": "Stat Mech", "explanation": "Classical theorem giving 1/2 k_B T energy per quadratic degree of freedom once k_B T >> level spacing; fails whenever h nu > k_B T."},
    {"term": "Maxwell Relations", "category": "Thermodynamics", "explanation": "Cross-derivative identities derived from exact differentials dU, dH, dF, and dG connecting measurable P, V, T derivatives to unmeasurable entropy derivatives."},
    {"term": "Chemical Potential (mu)", "category": "Thermodynamics", "explanation": "Partial molar Gibbs energy (dG/dn_i)_{T,P,n!=i}; matter spontaneously flows and phases equilibrate until mu_i is uniform everywhere."},
    {"term": "Fugacity", "category": "Thermodynamics", "explanation": "Effective thermodynamic pressure correcting ideal-gas chemical potential for real intermolecular repulsions and attractions."},
    {"term": "Lever Rule", "category": "Phase Equilibria", "explanation": "Mass/mole-balance across a two-phase horizontal tie-line: fraction of phase alpha equals the opposite lever segment over total tie-line width."},
    {"term": "Azeotrope", "category": "Phase Equilibria", "explanation": "Constant-boiling mixture where liquid and vapor compositions coincide (x = y), halting simple fractional distillation."},
    {"term": "Frost Circle", "category": "Quantum MO", "explanation": "Geometric inscription of a regular N-gon vertex-down inside a radius-2|beta| circle whose vertex heights give exact Huckel pi-orbital energies."},
    {"term": "Term Symbol", "category": "Quantum", "explanation": "Spectroscopic label ^(2S+1)L_J encoding total spin multiplicity, total orbital angular momentum (S,P,D,F), and coupled total J."},
    {"term": "Morse Potential", "category": "Spectroscopy", "explanation": "Anharmonic diatomic bond curve V(r) = D_e(1 - exp(-a(r-r_e)))^2 capturing bond dissociation at D_e and overtone transitions."},
    {"term": "Franck-Condon Principle", "category": "Spectroscopy", "explanation": "Electronic excitation happens ~100x faster than nuclei move, producing vertical transitions whose intensities track vibrational wavefunction overlap squared."},
    {"term": "Eyring Equation", "category": "Dynamics", "explanation": "Transition-state rate law linking thermal barrier Delta G_ddagger = Delta H_ddagger - T Delta S_ddagger to absolute rate via k_B T / h."},
    {"term": "Lindemann Mechanism", "category": "Dynamics", "explanation": "Unimolecular decomposition via collisional activation A + M -> A* + M; first-order at high pressure, second-order in the low-pressure falloff limit."},
    {"term": "Marcus Inverted Region", "category": "Dynamics", "explanation": "Regime where -Delta G^0 > reorganization energy lambda, forcing product and reactant parabolas to cross ABOVE minimum and slowing electron transfer."},
    {"term": "Sackur-Tetrode Equation", "category": "Stat Mech", "explanation": "Exact quantum-statistical formula for the absolute molar translational entropy of a monatomic ideal gas using h^3 phase-space quantization."},
    {"term": "Gibbs-Duhem Equation", "category": "Thermodynamics", "explanation": "Constraint sum(n_i d mu_i) = 0 at constant T,P ensuring component activities in a mixture cannot vary independently."},
]

PCHEM_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "pchem-q1",
        "unit_id": "u3-stat-mech",
        "question": "Why does the constant-volume molar heat capacity C_v of gaseous N2 sit near 5/2 R at 300 K rather than the full classical equipartition value of 7/2 R?",
        "options": [
            "N2 is nonlinear and lacks rotational modes",
            "Translational energy levels are frozen out above 100 K",
            "Its stiff triple bond gives Theta_vib ~ 3370 K >> 300 K, so the vibrational mode is quantum frozen in v=0",
            "Pauli exclusion prevents gas molecules from rotating at 1 atm",
        ],
        "correct_index": 2,
        "explanation": "A strong N≡N triple bond makes h*nu >> k_B T (Theta_vib ~ 3370 K). At 300 K almost every molecule sits in v = 0, so vibration contributes ~0 to C_v until T climbs past ~1000 K.",
    },
    {
        "id": "pchem-q2",
        "unit_id": "u4-quantum-mo",
        "question": "According to Huckel MO theory and a vertex-down Frost circle for planar square cyclobutadiene (N = 4, 4 pi electrons), what is the electronic ground state?",
        "options": [
            "Closed-shell aromatic singlet with large HOMO-LUMO gap",
            "Open-shell triplet diradical with two unpaired electrons in degenerate non-bonding MOs at E = alpha",
            "Closed-shell antiaromatic anion with all electrons below alpha",
            "Completely non-interacting ethylene units with zero pi overlap",
        ],
        "correct_index": 1,
        "explanation": "Cyclic N = 4 eigenvalues are alpha + 2*beta (filled with 2 e-), two degenerate alpha orbitals (1 e- each by Hund's rule -> triplet diradical), and alpha - 2*beta (empty).",
    },
    {
        "id": "pchem-q3",
        "unit_id": "u6-kinetics-dynamics",
        "question": "In Marcus electron-transfer theory, a donor-acceptor reaction has reorganization energy lambda = 1.0 eV. What happens to the rate k_ET when driving force -Delta G^0 increases from 1.0 eV to 1.8 eV?",
        "options": [
            "k_ET continues rising exponentially with exergonicity",
            "k_ET becomes infinite because the process is barrierless",
            "k_ET DECREASES because -Delta G^0 > lambda pushes the crossing point up the reactant parabola (Marcus Inverted Region)",
            "k_ET stays constant regardless of Delta G^0 once -Delta G^0 > lambda",
        ],
        "correct_index": 2,
        "explanation": "Delta G_ddagger = (lambda + Delta G^0)^2 / (4*lambda). At -Delta G^0 = 1.0 eV, barrier = 0 (maximum rate). At -Delta G^0 = 1.8 eV, Delta G_ddagger climbs back to (-0.8)^2/4 = 0.16 eV!",
    },
    {
        "id": "pchem-q4",
        "unit_id": "u1-thermo-potentials",
        "question": "Using the fundamental differential of Helmholtz free energy dF = -S dT - P dV, which Maxwell relation follows immediately?",
        "options": [
            "(dS/dV)_T = (dP/dT)_V",
            "(dS/dV)_T = -(dP/dT)_V",
            "(dT/dP)_S = (dV/dS)_P",
            "(dV/dT)_P = (dS/dP)_T",
        ],
        "correct_index": 0,
        "explanation": "Mixed second derivatives of F match: (d(-S)/dV)_T = (d(-P)/dT)_V, so both minus signs cancel giving (dS/dV)_T = (dP/dT)_V.",
    },
    {
        "id": "pchem-q5",
        "unit_id": "u2-phase-equilibria",
        "question": "For a 1-component system along a coexistence curve where 2 phases are simultaneously in equilibrium (e.g., liquid + vapor), how many intensive degrees of freedom remain by the Gibbs Phase Rule?",
        "options": ["0 (invariant triple point)", "1 (choosing T fixes P)", "2 (T and P vary independently)", "3"],
        "correct_index": 1,
        "explanation": "F = C - P + 2 = 1 - 2 + 2 = 1: temperature and pressure are locked along the Clapeyron coexistence curve.",
    },
    {
        "id": "pchem-q6",
        "unit_id": "u5-spectroscopy",
        "question": "How do successive vibrational energy level gaps Delta E = E_{v+1} - E_v behave in a real anharmonic Morse potential compared with an ideal harmonic oscillator?",
        "options": [
            "They widen quadratically as bond length stretches",
            "They shrink linearly with v until converging at the dissociation continuum D_e",
            "They remain strictly constant at h*nu_e until sudden bond breakage",
            "Only even quantum numbers are bound states",
        ],
        "correct_index": 1,
        "explanation": "Morse levels follow G(v) = omega_e(v+1/2) - omega_e x_e (v+1/2)^2, so adjacent spacing omega_e[1 - 2 x_e(v+1)] decreases linearly as v rises.",
    },
    {
        "id": "pchem-q7",
        "unit_id": "u5-spectroscopy",
        "question": "Why does an electronic absorption band show strong progression into excited vibrational levels v' > 0 when the excited electronic state has a noticeably longer equilibrium bond length r'_e > r_e?",
        "options": [
            "Rotational angular momentum conservation forbids v'=0 transitions",
            "By the Franck-Condon principle, a vertical arrow at ground r_e hits the steep wall / turning point of higher excited v' states with maximal wavefunction overlap",
            "Nuclear masses double upon photon absorption",
            "Anharmonicity forbids v'=0 -> v''=0 transitions globally",
        ],
        "correct_index": 1,
        "explanation": "Nuclei remain frozen during femtosecond electronic excitation; a vertical jump from r_e (ground v=0 peak) intersects the shifted upper well near higher v' classical turning points.",
    },
    {
        "id": "pchem-q8",
        "unit_id": "u6-kinetics-dynamics",
        "question": "Two reactions share identical activation enthalpy Delta H_ddagger = +60 kJ/mol, but Reaction A has Delta S_ddagger = -95 J/(mol*K) while Reaction B has Delta S_ddagger = +20 J/(mol*K). Which is faster at 298 K according to Eyring TST?",
        "options": [
            "Reaction A, because negative entropy stabilizes the solvent cage",
            "Both have identical rates because Delta H_ddagger controls k",
            "Reaction B, by roughly exp(115 / R) ~ 10^6 times faster",
            "Neither proceeds without raising pressure",
        ],
        "correct_index": 2,
        "explanation": "In Eyring TST, k scales with exp(Delta S_ddagger / R). A +115 J/(mol*K) advantage adds ~13.8 to ln(k), boosting Reaction B by e^13.8 ~ 10^6.",
    },
    {
        "id": "pchem-q9",
        "unit_id": "u2-phase-equilibria",
        "question": "In a binary Sn-Pb eutectic phase diagram at 500 K inside a two-phase Liquid + Solid alpha lens, the Liquid edge sits at x_Pb = 0.60 and Solid alpha sits at x_Pb = 0.20. If overall bulk alloy composition is x_Pb = 0.50, what fraction of total moles is Liquid?",
        "options": ["25% Liquid / 75% Solid alpha", "50% Liquid / 50% Solid alpha", "75% Liquid / 25% Solid alpha", "60% Liquid / 40% Solid alpha"],
        "correct_index": 2,
        "explanation": "By the Lever Rule, f_Liquid = (x_bulk - x_alpha) / (x_Liquid - x_alpha) = (0.50 - 0.20) / (0.60 - 0.20) = 0.30 / 0.40 = 75%.",
    },
    {
        "id": "pchem-q10",
        "unit_id": "u3-stat-mech",
        "question": "Why does omitting the Gibbs factor 1/N! from the canonical ideal-gas partition function Q = q^N violate the Second Law upon removing a partition between two identical chambers of the same gas at equal T and P?",
        "options": [
            "It predicts phantom positive entropy of mixing Delta S_mix = 2 N k_B ln 2 even when both gases are identical",
            "It drives the partition function negative at high temperature",
            "It forces Cv to exceed R",
            "It ignores relativistic mass defects",
        ],
        "correct_index": 0,
        "explanation": "Distinguishable counting predicts mixing entropy even for identical molecules (the Gibbs Paradox); dividing by N! restores extensivity and Delta S_mix = 0 for identical gases.",
    },
]

PCHEM_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "pchem-rubric-1",
        "unit_id": "u3-stat-mech",
        "topic": "Explain Vibrational Heat-Capacity Freeze-Out from q_vib",
        "prompt": "Using the harmonic vibrational partition function q_vib = 1 / (1 - exp(-Theta_v / T)), explain why diatomic N2 shows Cv ~ 5/2 R at 298 K and approaches 7/2 R only above 2500 K.",
        "rubric_criteria": [
            "Write U_vib = R Theta_v / (exp(Theta_v/T) - 1) and differentiate to Cv,vib",
            "Note Theta_vib(N2) ~ 3374 K >> 298 K freezes v >= 1 thermal excitation",
            "Show Cv sits near 5/2 R (trans + rot) at 298 K and unlocks to 7/2 R only when T >= Theta_v",
        ],
        "model_answer": "From U_vib = R Theta_v / (exp(Theta_v/T) - 1), differentiating gives Cv,vib = R (Theta_v/T)^2 exp(Theta_v/T) / (exp(Theta_v/T) - 1)^2. Since N2 has Theta_v ~ 3370 K >> 298 K, thermal energy k_B T cannot excite v >= 1 states (vibration is frozen at 0), leaving only 3/2 R trans + R rot = 5/2 R. Only when T >= Theta_v does Cv,vib converge toward the classical equipartition R.",
    },
    {
        "id": "pchem-rubric-2",
        "unit_id": "u4-quantum-mo",
        "topic": "Huckel Frost Circle: Benzene vs. Cyclobutadiene",
        "prompt": "Apply Huckel MO theory and the Frost circle construction to explain why benzene is unusually stable while planar cyclobutadiene distorts structurally.",
        "rubric_criteria": [
            "Inscribe vertex-down hexagon vs vertex-down square inside radius 2|beta|",
            "Show benzene closes 6 pi electrons in bonding orbitals (+2 |beta| delocalization gain)",
            "Show square cyclobutadiene places 2 unpaired electrons in degenerate alpha levels (triplet diradical / rectangular Jahn-Teller distortion)",
        ],
        "model_answer": "Inscribing a vertex-down hexagon gives bonding MOs at alpha+2*beta and degenerate alpha+beta, filling 6 pi electrons into closed shells (2 eV/delocalization gain). Inscribing a vertex-down square puts two degenerate non-bonding MOs at E = alpha; 4 pi electrons leave 2 unpaired electrons by Hund's rule, making square cyclobutadiene an unstable diradical that undergoes rectangular distortion (pseudo-Jahn-Teller) to break degeneracy.",
    },
    {
        "id": "pchem-rubric-3",
        "unit_id": "u6-kinetics-dynamics",
        "topic": "Marcus Inverted Region Mechanism",
        "prompt": "Sketch the physical origin of the Marcus Inverted Region using crossing diabatic reactant and product parabolas G_R(q) and G_P(q) as -Delta G^0 exceeds lambda.",
        "rubric_criteria": [
            "Write quadratic parabolas G_R(q) = lambda q^2 and G_P(q) = lambda(q-1)^2 + Delta G^0 giving Delta G_ddagger = (lambda + Delta G^0)^2 / (4 lambda)",
            "Identify activationless peak at -Delta G^0 = lambda (crossing through minimum of G_R)",
            "Explain that for -Delta G^0 > lambda, intersection climbs the INNER left wall of G_R and rate slows down",
        ],
        "model_answer": "Solvent and bond coordinates respond quadratically: G_R(q) = lambda q^2 and G_P(q) = lambda(q-1)^2 + Delta G^0. Their intersection barrier is Delta G_ddagger = (lambda + Delta G^0)^2 / (4 lambda). When -Delta G^0 = lambda, G_P cuts straight through the bottom of G_R (barrier = 0). Pushing -Delta G^0 > lambda slides G_P left and downward so the crossing climbs the INNER left wall of G_R, re-creating an activation barrier and slowing electron transfer.",
    },
    {
        "id": "pchem-rubric-4",
        "unit_id": "u2-phase-equilibria",
        "topic": "Binary Azeotrope Distillation Limit & Tie-Line Lever Rule",
        "prompt": "Why does a minimum-boiling azeotrope (such as 95.6% ethanol / water) defeat fractional distillation, and how does the lever rule quantify liquid vs vapor moles inside a two-phase lens?",
        "rubric_criteria": [
            "Attribute minimum-boiling azeotrope to positive Raoult deviations (weaker A-B contacts)",
            "Identify that x_liq = x_vap at the azeotrope halts fractional boiling enrichment",
            "State opposite-arm Lever Rule ratio for two-phase tie-line mole fractions",
        ],
        "model_answer": "Positive deviations from Raoult's law create a boiling-point minimum where liquid and vapor curves touch (x = y). Once boiling reaches the azeotropic composition, vapor has identical composition to liquid so enrichment stops. Anywhere else inside a two-phase lens, drawing a horizontal tie-line at T gives phase compositions x_alpha and x_beta, and the opposite lever segment ratio gives exact phase mole fractions.",
    },
]

PCHEM_SRS_CARDS: list[dict[str, str]] = [
    {"id": "pchem-srs-01", "unit_id": "u1-thermo-potentials", "topic": "Maxwell Relations", "difficulty": "core", "card_type": "derivation", "front": "What are the natural variables of G, and what two first derivatives emerge directly from dG?", "back": "Natural variables of G are (T, P, n): dG = -S dT + V dP + sum(mu_i dn_i), so (dG/dT)_P = -S and (dG/dP)_T = V.", "hint": "G decreases with heating (+S) and grows with compression (+V).", "formula_or_smiles": "dG = -S dT + V dP"},
    {"id": "pchem-srs-02", "unit_id": "u1-thermo-potentials", "topic": "Maxwell Relations", "difficulty": "core", "card_type": "derivation", "front": "State the Maxwell relation derived from Helmholtz F (dF = -S dT - P dV).", "back": "(dS/dV)_T = (dP/dT)_V — isothermal volume change of entropy equals isochoric thermal pressure coefficient.", "hint": "Match mixed second partials of -S and -P.", "formula_or_smiles": "(dS/dV)_T = (dP/dT)_V"},
    {"id": "pchem-srs-03", "unit_id": "u1-thermo-potentials", "topic": "Chemical Potential", "difficulty": "advanced", "card_type": "concept", "front": "What does the Gibbs-Duhem equation enforce for a binary liquid mixture at constant T and P?", "back": "x_1 d(mu_1) + x_2 d(mu_2) = 0: raising one component's chemical potential forces the other's chemical potential down.", "hint": "Consequence of G = sum(n_i mu_i) being first-degree homogeneous.", "formula_or_smiles": "x1 dmu1 + x2 dmu2 = 0"},
    {"id": "pchem-srs-04", "unit_id": "u1-thermo-potentials", "topic": "Real Gases", "difficulty": "core", "card_type": "concept", "front": "When is fugacity f greater than pressure P (phi > 1) for a real gas?", "back": "At high pressure or high T where hard-sphere repulsive volume b dominates over intermolecular attraction a (Z > 1).", "hint": "Compressing hard spheres raises chemical potential above ideal gas.", "formula_or_smiles": "mu = mu^0 + RT ln(phi P)"},
    {"id": "pchem-srs-05", "unit_id": "u2-phase-equilibria", "topic": "Phase Rule", "difficulty": "core", "card_type": "formula", "front": "What is the Gibbs Phase Rule for a non-reacting mixture?", "back": "F = C - P + 2, where C is independent components and P is coexisting phases. A pure-substance triple point (C=1, P=3) has F = 0.", "hint": "F = 2 - P + C; invariant points have F = 0.", "formula_or_smiles": "F = C - P + 2"},
    {"id": "pchem-srs-06", "unit_id": "u2-phase-equilibria", "topic": "Phase Equilibria", "difficulty": "core", "card_type": "formula", "front": "Why does water's solid-liquid melting line tilt LEFT (dP/dT < 0) in the Clapeyron equation?", "back": "dP/dT = Delta H_fus / (T Delta V_fus). Ice is less dense than liquid water so Delta V_fus = V_liq - V_ice < 0 while Delta H_fus > 0.", "hint": "High pressure favors the denser liquid water phase.", "formula_or_smiles": "dP/dT = DeltaH / (T DeltaV)"},
    {"id": "pchem-srs-07", "unit_id": "u2-phase-equilibria", "topic": "Binary Mixtures", "difficulty": "core", "card_type": "concept", "front": "What microscopic interaction causes a MINIMUM-boiling azeotrope (positive Raoult deviation)?", "back": "A-B interactions are WEAKER than A-A and B-B interactions (e.g. ethanol-water H-bond disruption), raising total vapor pressure and lowering boiling point.", "hint": "Easier escape to vapor -> higher P_vap -> lower T_b.", "formula_or_smiles": "CCO + O"},
    {"id": "pchem-srs-08", "unit_id": "u2-phase-equilibria", "topic": "Lever Rule", "difficulty": "core", "card_type": "formula", "front": "In a binary T-x diagram with tie-line endpoints x_alpha and x_beta around bulk composition z, how do you compute n_alpha / n_total?", "back": "Use the OPPOSITE arm: f_alpha = (x_beta - z) / (x_beta - x_alpha).", "hint": "Think mechanical torque balance around fulcrum z.", "formula_or_smiles": "f_alpha = (x_beta - z)/(x_beta - x_alpha)"},
    {"id": "pchem-srs-09", "unit_id": "u3-stat-mech", "topic": "Partition Function", "difficulty": "core", "card_type": "formula", "front": "How is internal energy U computed directly from the canonical partition function Q?", "back": "U = k_B T^2 (d ln Q / dT)_{N,V} = -(d ln Q / d beta)_{N,V}.", "hint": "Beta = 1 / (k_B T) generates average energy.", "formula_or_smiles": "U = -(d ln Q / d beta)_V"},
    {"id": "pchem-srs-10", "unit_id": "u3-stat-mech", "topic": "Partition Function", "difficulty": "core", "card_type": "formula", "front": "How do Helmholtz energy A and equilibrium constant K_eq relate to molecular partition functions?", "back": "A = -k_B T ln Q, and K_eq(T) = (Q_prod / Q_react) * exp(-Delta E_0 / k_B T) using common zero-point energy reference.", "hint": "Zero-point offset Delta E_0 sets the exponential factor.", "formula_or_smiles": "A = -k_B T ln Q"},
    {"id": "pchem-srs-11", "unit_id": "u3-stat-mech", "topic": "Heat Capacity", "difficulty": "advanced", "card_type": "concept", "front": "Compare translational, rotational, and vibrational characteristic temperatures Theta in typical diatomics.", "back": "Theta_trans ~ 10^-15 K (always classical), Theta_rot ~ 2–85 K (classical above ~100 K), Theta_vib ~ 500–6000 K (frozen at 298 K).", "hint": "Lighter H2 has unusually large Theta_rot = 85.3 K and Theta_vib = 6332 K.", "formula_or_smiles": "Theta_v = h nu / k_B"},
    {"id": "pchem-srs-12", "unit_id": "u3-stat-mech", "topic": "Symmetry Number", "difficulty": "advanced", "card_type": "trap", "front": "What rotational symmetry numbers sigma apply to N2, CO, NH3, H2O, CH4, and C6H6?", "back": "CO: 1, N2: 2, H2O: 2, NH3: 3, CH4: 12, Benzene C6H6: 12. Failing to divide q_rot by sigma overcounts indistinguishable orientations!", "hint": "Benzene has D6h: 6 C2 + C6 = 12 pure rotations.", "formula_or_smiles": "q_rot = T / (sigma Theta_r)"},
    {"id": "pchem-srs-13", "unit_id": "u4-quantum-mo", "topic": "Variational Theorem", "difficulty": "core", "card_type": "concept", "front": "What guarantee does the quantum Variational Principle give for ANY normalized trial wavefunction psi_trial?", "back": "The Rayleigh quotient E_trial = <psi_trial | H | psi_trial> / <psi_trial | psi_trial> is ALWAYS >= true ground-state energy E_0.", "hint": "Basis for Hartree-Fock SCF energy minimization.", "formula_or_smiles": "<psi|H|psi> >= E0"},
    {"id": "pchem-srs-14", "unit_id": "u4-quantum-mo", "topic": "Huckel Theory", "difficulty": "core", "card_type": "formula", "front": "What are the signs and meanings of Coulomb integral alpha and resonance integral beta in Huckel pi-MO theory?", "back": "Both alpha < 0 (2p electron energy on carbon) and beta < 0 (adjacent p-p bonding interaction, ~ -75 kJ/mol per unit) are NEGATIVE.", "hint": "Negative beta makes E = alpha + 2*beta MORE stable (lower energy) than alpha.", "formula_or_smiles": "c1ccccc1"},
    {"id": "pchem-srs-15", "unit_id": "u4-quantum-mo", "topic": "Frost Circle", "difficulty": "core", "card_type": "concept", "front": "What are the exact Frost circle eigenvalues for a linear vs cyclic 4-carbon polyene?", "back": "Butadiene (linear): alpha +/- 1.618*beta, alpha +/- 0.618*beta (closed shell). Cyclobutadiene (cyclic): alpha +/- 2*beta and DOUBLE alpha (diradical!).", "hint": "Linear N eigenvalues use k*pi/(N+1); cyclic uses 2*pi*k/N.", "formula_or_smiles": "C1=CC=C1"},
    {"id": "pchem-srs-16", "unit_id": "u4-quantum-mo", "topic": "Term Symbols", "difficulty": "advanced", "card_type": "formula", "front": "What is the ground-state atomic term symbol for Carbon ([He] 2s2 2p2)?", "back": "3P_0 (triplet P zero): two parallel p electrons give S=1 (mult=3), L=1 (P), and less-than-half-filled 2p subshell takes J_min = |L-S| = 0.", "hint": "Hund's 3 rules: max S, max L, J_min for < half-filled, J_max for > half-filled.", "formula_or_smiles": "3P0"},
    {"id": "pchem-srs-17", "unit_id": "u5-spectroscopy", "topic": "Rotational Spec", "difficulty": "core", "card_type": "formula", "front": "What two conditions must a molecule satisfy to show a pure microwave rotational absorption spectrum?", "back": "Must possess a PERMANENT electric dipole moment (eliminates N2, CO2, CH4) and transitions obey Delta J = +/- 1 with line spacing ~ 2B.", "hint": "Centrifugal distortion slightly compresses high-J spacing via -4DJ(J+1)^3.", "formula_or_smiles": "DeltaJ = +/- 1"},
    {"id": "pchem-srs-18", "unit_id": "u5-spectroscopy", "topic": "Morse Oscillator", "difficulty": "core", "card_type": "formula", "front": "How do spectroscopic dissociation energy D_0 and electronic well depth D_e differ?", "back": "D_e = D_0 + ZPE (roughly D_0 + 1/2 h*nu_e - 1/4 h*nu_e x_e). Because Zero-Point Energy lifts v=0 above the well bottom, D_0 < D_e!", "hint": "Deuteration lowers ZPE -> raises D_0 (primary KIE!).", "formula_or_smiles": "D_e = D_0 + ZPE"},
    {"id": "pchem-srs-19", "unit_id": "u5-spectroscopy", "topic": "Ro-Vibrational", "difficulty": "advanced", "card_type": "concept", "front": "Why is the central Q-branch (Delta J = 0) absent in IR stretching spectra of closed-shell diatomic molecules like HCl?", "back": "Photons carry 1 unit of spin angular momentum; with zero electronic orbital angular momentum along the axis (1Sigma), Delta J = 0 violates parity/angular-momentum conservation, leaving only P (Delta J=-1) and R (Delta J=+1).", "hint": "Exception: paramagnetic NO (2Pi ground state) DOES show a Q branch.", "formula_or_smiles": "DeltaJ = +/-1, Deltav = +/-1"},
    {"id": "pchem-srs-20", "unit_id": "u5-spectroscopy", "topic": "Franck-Condon", "difficulty": "core", "card_type": "concept", "front": "What does the Franck-Condon factor |<v' | v''>|^2 measure?", "back": "Squared vibrational overlap integral governing relative intensity of vibronic sub-bands during vertical electronic excitation (or emission/Stokes shift).", "hint": "Bigger Delta r_e shifts intensity peak from 0->0 out to 0->2 or 0->3.", "formula_or_smiles": "|<v'|v''>|^2"},
    {"id": "pchem-srs-21", "unit_id": "u6-kinetics-dynamics", "topic": "Eyring TST", "difficulty": "core", "card_type": "formula", "front": "What is the universal pre-exponential frequency factor k_B T / h in Eyring Transition State Theory at 298 K?", "back": "k_B T / h ~ 6.21 x 10^12 s^-1 (~ 6 ps^-1 vibration over the transition barrier), multiplied by exp(-Delta G_ddagger / RT).", "hint": "Every 5.7 kJ/mol drop in Delta G_ddagger speeds rate ~10x at 298 K.", "formula_or_smiles": "k = (k_B T/h) exp(-dG*/RT)"},
    {"id": "pchem-srs-22", "unit_id": "u6-kinetics-dynamics", "topic": "Kinetic Isotope", "difficulty": "advanced", "card_type": "concept", "front": "What maximum semiclassical primary kinetic isotope effect (k_H / k_D at 298 K) arises when C-H vs C-D stretch is lost at the transition state?", "back": "~6.5 to 7! Because mu_D ~ 2*mu_H lowers C-D ZPE by ~5 kJ/mol, making C-D require more activation energy to break.", "hint": "Larger k_H/k_D > 10 signals quantum tunneling!", "formula_or_smiles": "k_H / k_D ~ 6.5"},
    {"id": "pchem-srs-23", "unit_id": "u6-kinetics-dynamics", "topic": "Unimolecular", "difficulty": "advanced", "card_type": "concept", "front": "How does overall reaction order shift from high pressure to low pressure in the Lindemann-Hinshelwood unimolecular mechanism?", "back": "High [M]: k_obs = k_2 k_1 / k_{-1} (1st order in A). Low [M]: collisional activation limits rate, so v = k_1 [A][M] (2nd order overall!).", "hint": "Plot 1/k_uni vs 1/[M] for linear diagnostics.", "formula_or_smiles": "A + M <-> A* + M -> P"},
    {"id": "pchem-srs-24", "unit_id": "u6-kinetics-dynamics", "topic": "Marcus Theory", "difficulty": "core", "card_type": "formula", "front": "At what thermodynamic driving force -Delta G^0 does Marcus outer-sphere electron transfer reach its MAXIMUM (activationless) rate?", "back": "When -Delta G^0 = lambda (reorganization energy), making Delta G_ddagger = (lambda + Delta G^0)^2 / (4*lambda) = 0.", "hint": "Going past -Delta G^0 > lambda puts you in the Marcus Inverted Region.", "formula_or_smiles": "dG* = (lambda + dG0)^2 / 4lambda"},
]

PCHEM_THINKERS: list[dict[str, str]] = [
    {"name": "J. Willard Gibbs", "era": "1839–1903", "contribution": "Chemical potential, phase rule F = C - P + 2, free energy G, and canonical statistical ensemble."},
    {"name": "Ludwig Boltzmann", "era": "1844–1906", "contribution": "S = k_B ln W and statistical distribution bridging microscopic energy spectra to entropy & heat capacity."},
    {"name": "Erich Huckel", "era": "1896–1980", "contribution": "pi-Electron molecular orbital matrix factorization explaining conjugated stability and 4n+2 aromaticity."},
    {"name": "Henry Eyring", "era": "1901–1981", "contribution": "Absolute reaction rate theory (Transition State Theory) linking Delta H_ddagger & Delta S_ddagger to barrier crossing."},
    {"name": "Rudolph A. Marcus", "era": "1923–", "contribution": "Nobel-winning parabolic theory of outer-sphere electron transfer and prediction of the Marcus Inverted Region."},
    {"name": "Philip Morse & Gerhard Herzberg", "era": "20th C", "contribution": "Exact analytical anharmonic potential D_e(1-e^-ar)^2 and modern molecular spectroscopy."},
]

PCHEM_LIBRARY: list[dict[str, str]] = [
    {"title": "Quantum Chemistry & Spectroscopy (Red Book)", "author": "Donald A. McQuarrie", "category": "Graduate / ACS Core", "why": "Unmatched clarity on variational methods, Huckel MOs, harmonic/Morse spectroscopy & term symbols."},
    {"title": "Statistical Mechanics", "author": "Donald A. McQuarrie", "category": "Stat Mech", "why": "The gold-standard PhD text deriving thermodynamic potentials cleanly from partition functions."},
    {"title": "Physical Chemistry (Atkins' P-Chem)", "author": "Peter Atkins & Julio de Paula", "category": "Reference", "why": "Comprehensive coverage of Maxwell relations, phase diagrams, Eyring TST & Marcus kinetics."},
    {"title": "Modern Physical Organic Chemistry", "author": "Eric V. Anslyn & Dennis A. Dougherty", "category": "PhD Synthesis Bridge", "why": "Bridges Marcus theory, KIEs, orbital symmetry & free-energy landscapes directly into mechanism design."},
]


def get_full_pchem_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "pchem",
        "title": "Physical Chemistry: Stat Mech, Quantum MOs & Dynamics",
        "subtitle": "Partition Functions & Quantum Freeze-Out, Huckel pi-MOs & Frost Circles, Morse Spectroscopy, Binary Phase Lever Rules & Marcus Theory",
        "units": PCHEM_UNITS,
        "labs": PCHEM_LABS,
        "quiz_questions": PCHEM_QUIZ_QUESTIONS,
        "rubric_challenges": PCHEM_RUBRIC_CHALLENGES,
        "srs_cards": PCHEM_SRS_CARDS,
        "glossary": PCHEM_GLOSSARY,
        "equations": PCHEM_EQUATIONS,
        "thinkers": PCHEM_THINKERS,
        "library": PCHEM_LIBRARY,
    }
