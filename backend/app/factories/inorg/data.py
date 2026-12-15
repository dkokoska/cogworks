"""Curriculum units, qual MCQs, committee rubrics, equations & 24 SM-2 cards for Inorganic Chemistry (inorg)."""

from __future__ import annotations

from typing import Any

INORG_UNITS: list[dict[str, Any]] = [
    {
        "id": "u1-symmetry",
        "code": "Unit 1",
        "title": "Molecular Symmetry, Point Groups & Character Tables",
        "subtitle": "C2v, C3v, D3h, D4h, Td, Oh, IR/Raman Selection Rules & Chirality",
        "duration_min": 24,
        "accent": "#06b6d4",
        "description": "Assign molecular point groups cleanly via principal axis C_n, perpendicular C_2s, and horizontal/vertical planes; read irreducible representations and apply the Rule of Mutual Exclusion.",
        "key_concepts": ["Point Group", "Character Table", "Mutual Exclusion", "IR vs Raman Active"],
    },
    {
        "id": "u2-hsab-bonding",
        "code": "Unit 2",
        "title": "Lewis Acid-Base, HSAB & Polyatomic Ligand MOs",
        "subtitle": "Pearson Hard/Soft Matching, SALCs, pi-Acceptor & pi-Donor Ligands",
        "duration_min": 20,
        "accent": "#0ea5e9",
        "description": "Predict coordination preferences and metathesis equilibria with Hard-Soft Acid-Base (HSAB) polarizability and build symmetry-adapted linear combinations (SALCs).",
        "key_concepts": ["HSAB Theory", "pi-Backbonding", "SALC Orbitals", "Spectrochemical Series"],
    },
    {
        "id": "u3-cft-lft",
        "code": "Unit 3",
        "title": "Crystal Field, Ligand Field Theory & Magnetism",
        "subtitle": "Octahedral/Tetrahedral/Square-Planar d-Splitting, CFSE, mu_eff & Jahn-Teller",
        "duration_min": 25,
        "accent": "#a855f7",
        "description": "Determine high-spin vs low-spin configurations from Delta_o vs Pairing Energy P, calculate Crystal Field Stabilization Energy (CFSE), spin-only magnetic moments, and Jahn-Teller distortions.",
        "key_concepts": ["Crystal Field Splitting", "Spin-Only Magnetism", "Jahn-Teller Distortion", "Spectrochemical Series"],
    },
    {
        "id": "u4-electronic-spec",
        "code": "Unit 4",
        "title": "Electronic Spectroscopy, Tanabe-Sugano & Charge Transfer",
        "subtitle": "Laporte & Spin Selection Rules, LMCT Colors (MnO4-) & d-d Transitions",
        "duration_min": 22,
        "accent": "#ec4899",
        "description": "Separate faint Laporte-forbidden centrosymmetric d-d bands from intensely colored tetrahedral or Ligand-to-Metal Charge Transfer (LMCT) chromophores and interpret Tanabe-Sugano diagrams.",
        "key_concepts": ["Laporte Rule", "Charge Transfer (LMCT)", "Tanabe-Sugano", "Vibronic Coupling"],
    },
    {
        "id": "u5-organometallics",
        "code": "Unit 5",
        "title": "Organometallics, 18-Electron Rule & Catalytic Cycles",
        "subtitle": "Electron Counting, CO Backbonding, Oxidative Addition & Suzuki/Wilkinson Cycles",
        "duration_min": 26,
        "accent": "#10b981",
        "description": "Count valence electrons with precision, diagnose metal electron richness from nu(CO) IR stretches, and step cleanly through Oxidative Addition, Migratory Insertion, Transmetallation & Reductive Elimination.",
        "key_concepts": ["18-Electron Rule", "Oxidative Addition", "Reductive Elimination", "Suzuki-Miyaura Coupling"],
    },
    {
        "id": "u6-solid-bioinorg",
        "code": "Unit 6",
        "title": "Solid-State Lattices, Band Gaps & Bioinorganic Cofactors",
        "subtitle": "Octahedral/Tetrahedral Holes, Born-Lande Lattice Energy & Metalloenzymes",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": "Relate CCP/HCP packing holes to ionic radius ratios and semiconductor band gaps, then extend coordination chemistry to Hemoglobin O2 binding, Nitrogenase FeMo-co & cobalamin.",
        "key_concepts": ["Born-Lande Equation", "Band Theory", "Nitrogenase", "Bioinorganic Iron"],
    },
]

INORG_LABS: list[dict[str, Any]] = [
    {
        "id": "symmetry-lab",
        "unit_id": "u1-symmetry",
        "title": "Lab 1: Point Group Classifier & Character Tables",
        "goal": "Trace the point-group decision tree from C_n and sigma planes to check polarity, chirality & IR vs Raman Mutual Exclusion.",
        "steps": [
            {
                "id": "in-sym-1",
                "title": "Compare Polar NH3 (C3v) vs Centrosymmetric XeF4 (D4h)",
                "instruction": "Inspect XeF4's inversion center (i) toggling Mutual Exclusion ON vs NH3 allowing both IR and Raman overlap.",
                "intuition": "In any centrosymmetric point group (with i), ungerade (u) IR modes and gerade (g) Raman modes cannot coincide!",
                "takeaway": "Mutual Exclusion is the single fastest experimental proof of a molecular center of inversion.",
                "action": {"tab": "symmetry-lab", "symMolId": "xef4"},
            },
            {
                "id": "in-sym-2",
                "title": "Read H2O C2v Stretching Modes",
                "instruction": "Select H2O (C2v) and trace which irreps carry x/y/z (IR) vs quadratic functions (Raman).",
                "intuition": "All vibrational motions of water span A1 + B2, making every stretch both IR and Raman active.",
                "action": {"tab": "symmetry-lab", "symMolId": "h2o"},
            },
        ],
    },
    {
        "id": "cft-lab",
        "unit_id": "u3-cft-lft",
        "title": "Lab 2: Crystal Field Splitting, Magnetism & Color",
        "goal": "Switch d-counts, octahedral/tetrahedral/square-planar geometries, and pi-donor vs pi-acceptor ligands to observe spin crossover, Jahn-Teller strength, mu_eff & color.",
        "steps": [
            {
                "id": "in-cft-1",
                "title": "Flip d6 Octahedral High-Spin [Fe(H2O)6]2+ vs Low-Spin [Fe(CN)6]4-",
                "instruction": "Select d6 Octahedral and toggle H2O vs CN- ligands.",
                "intuition": "pi-Acceptor CN- lifts Delta_o above pairing energy P (~18,000 cm^-1), collapsing mu_eff from 4.90 BM (paramagnetic) to 0.00 BM (diamagnetic).",
                "action": {"tab": "cft-lab", "dCount": 6, "geometry": "octahedral", "ligandId": "cn"},
            },
            {
                "id": "in-cft-2",
                "title": "Trigger d9 Strong Jahn-Teller & d8 Square Planar",
                "instruction": "Test d9 Octahedral (Cu2+) for uneven eg occupation, then inspect d8 Square Planar (Pt2+/Rh+).",
                "intuition": "Uneven occupancy of high-energy sigma* eg orbitals drives strong axial elongation (Cu2+); low-spin d8 achieves massive stabilization in square planar geometries.",
                "action": {"tab": "cft-lab", "dCount": 9, "geometry": "octahedral", "ligandId": "h2o"},
            },
        ],
    },
    {
        "id": "organomet-lab",
        "unit_id": "u5-organometallics",
        "title": "Lab 3: 18-Electron Counter & Catalytic Cycles",
        "goal": "Compute d-count and total valence electrons across classic complexes, then walk Suzuki-Miyaura, Wilkinson, Grubbs & Monsanto catalytic loops.",
        "steps": [
            {
                "id": "in-om-1",
                "title": "Contrast 18e- Ferrocene vs 16e- Wilkinson Catalyst",
                "instruction": "Compare coordinatively saturated 18e- Ferrocene against active 16e- RhCl(PPh3)3 ready for oxidative addition.",
                "intuition": "An open 16e- square-planar d8 complex provides the empty orbital needed to activate H-H or C-X bonds to an 18e- octahedral d6 intermediate.",
                "action": {"tab": "organomet-lab", "omMode": "count", "omPreset": "wilkinson"},
            },
            {
                "id": "in-om-2",
                "title": "Step Through Suzuki-Miyaura Cross-Coupling",
                "instruction": "Switch to Catalytic Cycle mode and advance Pd(0) -> OA -> Transmetallation -> RE.",
                "intuition": "Notice formal Pd oxidation state oscillates Pd(0) <-> Pd(II) while electron count swings 14e- <-> 16e-.",
                "action": {"tab": "organomet-lab", "omMode": "cycle", "cycleId": "suzuki"},
            },
        ],
    },
]

INORG_EQUATIONS: list[dict[str, str]] = [
    {
        "name": "Octahedral CFSE & Pairing Balance",
        "formula": "CFSE = (-0.4 * n_t2g + 0.6 * n_eg) * Delta_o + n_pairs * P",
        "section": "Crystal Field Theory",
        "trap": "Always compare Delta_o vs P BEFORE placing electrons 4–7 in octahedral d orbitals (weak pi-donor < NH3 < en < CN-/CO pi-acceptor).",
    },
    {
        "name": "Tetrahedral vs Octahedral Splitting",
        "formula": "Delta_t = (4 / 9) * Delta_o   (e at -0.6 Delta_t, t2 at +0.4 Delta_t)",
        "section": "Crystal Field Theory",
        "trap": "Because Delta_t is always smaller than pairing energy P, homoleptic tetrahedral complexes are ALWAYS high-spin!",
    },
    {
        "name": "Spin-Only Magnetic Moment",
        "formula": "mu_so = sqrt(n * (n + 2)) Bohr Magnetons (mu_B)",
        "section": "Magnetism",
        "trap": "Orbital angular momentum (T ground terms like Co2+ Oh d7) can add significant extra mu_eff above pure spin-only values.",
    },
    {
        "name": "Complement Color Wavelength Bridge",
        "formula": "lambda_abs (nm) ~ 10^7 / Delta (cm^-1)",
        "section": "Spectroscopy",
        "trap": "You SEE the COMPLEMENTARY color opposite the absorbed photon wavelength (absorbing violet/blue ~420 nm makes a solution look yellow/orange).",
    },
    {
        "name": "Rule of Mutual Exclusion",
        "formula": "Centrosymmetric group (has i): no normal mode can be BOTH IR (u) & Raman (g) active",
        "section": "Symmetry",
        "trap": "Finding even ONE coinciding IR + Raman fundamental frequency immediately rules out an inversion center i!",
    },
    {
        "name": "18-Electron Ionic Valence Count",
        "formula": "VE = (Group - OxState) + 2*L + 2*X + 6*Cp",
        "section": "Organometallics",
        "trap": "Late square-planar d8 catalysts (Rh+, Ir+, Pd2+, Pt2+) strongly prefer 16e- over 18e- because pz* sits too high.",
    },
    {
        "name": "HSAB Pearson Polarizability Rule",
        "formula": "Hard acids (Ti4+, Al3+, Fe3+) -> Hard bases (F-, O2-); Soft acids (Pt2+, Au+, Hg2+) -> Soft bases (PR3, RSH, I-)",
        "section": "Acid-Base",
        "trap": "Soft-soft stability stems from covalent frontier MO overlap rather than electrostatic charge density.",
    },
    {
        "name": "Born-Lande Lattice Energy Scaling",
        "formula": "U_lat proportional to -(z_+ * z_- * A_Madelung) / r_0",
        "section": "Solid State",
        "trap": "Formal ion charges z_+ z_- dominate size r_0 (MgO ~ -3800 kJ/mol dwarfs NaCl ~ -787 kJ/mol).",
    },
]

INORG_GLOSSARY: list[dict[str, str]] = [
    {"term": "Point Group", "category": "Symmetry", "explanation": "Closed mathematical group of symmetry operations (E, C_n, sigma, i, S_n) that leave at least one molecular point fixed."},
    {"term": "Character Table", "category": "Symmetry", "explanation": "Matrix summarizing how each irreducible representation (A, B, E, T) transforms under symmetry classes, plus IR (x,y,z) and Raman (x^2,xy) assignments."},
    {"term": "Mutual Exclusion", "category": "Spectroscopy", "explanation": "In centrosymmetric molecules, IR transitions require ungerade (u) parity while Raman transitions require gerade (g) parity—so IR and Raman peaks never overlap."},
    {"term": "Spectrochemical Series", "category": "Ligand Field", "explanation": "Empirical ordering of ligands from weak pi-donors (I- < Cl- < F- < H2O) through sigma donors (NH3 < en) to strong pi-acceptors (bipy < CO ~ CN-)."},
    {"term": "Jahn-Teller Distortion", "category": "Ligand Field", "explanation": "Any nonlinear molecule in an electronically degenerate ground state (especially uneven octahedral eg occupation like d9 Cu2+ or HS d4 Cr2+) distorts geometrically to break degeneracy."},
    {"term": "Laporte Rule", "category": "Spectroscopy", "explanation": "In centrosymmetric geometries, electric-dipole transitions require a change in parity (g -> u allowed; d -> d / g -> g forbidden, making Oh complexes pale vs bright Td/LMCT)."},
    {"term": "LMCT", "category": "Spectroscopy", "explanation": "Ligand-to-Metal Charge Transfer (e.g., purple MnO4- or orange Cr2O7^2-): Laporte- and spin-allowed electron jump giving molar absorptivities > 10^3 M^-1 cm^-1 even at d0."},
    {"term": "18-Electron Rule", "category": "Organometallics", "explanation": "Filling all 9 transition-metal valence orbitals (1 s + 3 p + 5 d) creates closed-shell stability, analogous to the main-group octet."},
    {"term": "pi-Backbonding", "category": "Organometallics", "explanation": "Filled metal d_pi orbitals donate electron density into empty ligand pi* orbitals (CO, PR3), strengthening M-C while weakening C=O and red-shifting nu(CO) IR frequency."},
    {"term": "Oxidative Addition", "category": "Catalysis", "explanation": "A low-valent metal inserts into a covalent A-B bond (H2, R-X), INCREASING both metal oxidation state AND coordination number by +2 and electron count by +2."},
    {"term": "Reductive Elimination", "category": "Catalysis", "explanation": "Microscopic reverse of oxidative addition: two cis ligands couple and depart as R-R', dropping metal oxidation state, coordination number & electron count by 2."},
    {"term": "Beta-Hydride Elimination", "category": "Catalysis", "explanation": "Metal alkyl transfers a beta-hydrogen to the metal via a syn-coplanar cis-site, forming M-H + alkene (often requires a vacant coordination site!)."},
    {"term": "Transmetallation", "category": "Catalysis", "explanation": "Transfer of an organic group from main-group B/Sn/Zn/Mg onto a Pd(II) catalytic intermediate (core C-B activation step in Suzuki-Miyaura coupling)."},
    {"term": "HSAB Theory", "category": "Bonding", "explanation": "Hard acids/bases are small, high-charge, non-polarizable (F-, Al3+); soft acids/bases are large, low-charge, polarizable (I-, PR3, Au+, Pt2+)."},
    {"term": "Madelung Constant", "category": "Solid State", "explanation": "Geometric electrostatic summation constant reflecting long-range attraction/repulsion in an infinite ionic crystal lattice."},
    {"term": "Spin Crossover", "category": "Magnetism", "explanation": "Thermal or light-induced switching between high-spin and low-spin states when Delta_o lies very close to pairing energy P (e.g., Fe(II) complexes)."},
]

INORG_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "inorg-q1",
        "unit_id": "u1-symmetry",
        "question": "Spectroscopists observe three IR bands and three Raman bands for a planar AB4 molecule, and NONE of the three IR wavenumbers match any Raman wavenumber. What geometry/point group must AB4 adopt?",
        "options": ["Tetrahedral (Td)", "Square Planar (D4h)", "Seesaw (C2v)", "Square Pyramidal (C4v)"],
        "correct_index": 1,
        "explanation": "Zero coincidence between IR and Raman fundamentals proves the Rule of Mutual Exclusion -> the molecule has an inversion center i. Among AB4 geometries, only D4h square planar (e.g., XeF4) possesses i.",
    },
    {
        "id": "inorg-q2",
        "unit_id": "u3-cft-lft",
        "question": "Contrast [Fe(H2O)6]2+ vs [Fe(CN)6]4- (both Fe2+, d6 octahedral). What are their spin-only magnetic moments and unpaired electron counts?",
        "options": [
            "Both have n=4 unpaired electrons (4.90 BM)",
            "[Fe(H2O)6]2+ is high-spin (n=4, 4.90 BM) while pi-acceptor [Fe(CN)6]4- is low-spin diamagnetic (n=0, 0.00 BM)",
            "[Fe(CN)6]4- has n=2 unpaired electrons",
            "[Fe(H2O)6]2+ is diamagnetic low-spin",
        ],
        "correct_index": 1,
        "explanation": "H2O lies near the weak/moderate boundary (Delta_o < P) leaving Fe(II) high-spin t2g^4 eg^2 (4 unpaired -> sqrt(24) = 4.90 BM); strong pi-acceptor CN- creates Delta_o > P -> low-spin t2g^6 eg^0 (n=0).",
    },
    {
        "id": "inorg-q3",
        "unit_id": "u3-cft-lft",
        "question": "Why are aqueous Cu(II) complexes ([Cu(H2O)6]2+, d9) characteristically elongated along the two axial z-bonds rather than forming six equal Cu-O distances?",
        "options": [
            "Tetrahedral crystal field compression",
            "Strong Jahn-Teller distortion caused by uneven electron occupancy in the antibonding sigma* eg doublet (dz2^2 dx2-y2^1)",
            "Hydrogen bonding between equatorial ligands only",
            "Zero-point deuterium shift",
        ],
        "correct_index": 1,
        "explanation": "Degenerate eg orbitals point straight at ligands; placing 3 electrons into two eg orbitals breaks degeneracy by elongating axial ligands to stabilize dz2 relative to dx2-y2.",
    },
    {
        "id": "inorg-q4",
        "unit_id": "u4-electronic-spec",
        "question": "Permanganate MnO4- contains Mn(VII), a d0 ion with NO d-electrons. Why is aqueous MnO4- extraordinarily intense purple (epsilon > 2000 M^-1 cm^-1) compared with pale pink [Mn(H2O)6]2+?",
        "options": [
            "Spin-forbidden d -> d transitions in Mn(VII)",
            "Laporte- and spin-allowed Ligand-to-Metal Charge Transfer (LMCT) from O(2p) into empty Mn(3d) orbitals",
            "Tetrahedral Jahn-Teller splitting of Mn(VII) d9 orbitals",
            "Phosphorescence from potassium counterions",
        ],
        "correct_index": 1,
        "explanation": "LMCT transfers an electron from filled oxo 2p orbitals to empty high-valent Mn 3d orbitals; because this changes parity cleanly and flips no spin, molar absorptivity is ~1000x larger than Oh d-d bands (which are both Laporte and spin forbidden in high-spin d5 Mn2+).",
    },
    {
        "id": "inorg-q5",
        "unit_id": "u5-organometallics",
        "question": "What happens to the C=O infrared stretching wavenumber nu(CO) across the isoelectronic series [Mn(CO)6]+, Cr(CO)6, [V(CO)6]-?",
        "options": [
            "nu(CO) INCREASES monotonically from [Mn(CO)6]+ to [V(CO)6]-",
            "nu(CO) DECREASES monotonically from Mn+ (~2090) -> Cr0 (~2000) -> V- (~1860 cm^-1) as stronger pi-backbonding fills CO pi* orbitals",
            "nu(CO) stays identical near 2143 cm^-1",
            "CO loses all IR dipole activity upon binding V-",
        ],
        "correct_index": 1,
        "explanation": "More electron-rich anionic V(-1) pumps greater electron density from filled metal d_pi orbitals into CO pi* antibonding orbitals, weakening the C-O bond and lowering nu(CO).",
    },
    {
        "id": "inorg-q6",
        "unit_id": "u5-organometallics",
        "question": "What is the metal d-electron count and total valence electron count of Wilkinson's hydrogenation catalyst, RhCl(PPh3)3 (Rh is Group 9)?",
        "options": [
            "d6, 18 electrons",
            "d8, 16 electrons (Rh(I) + 3 L + 1 X)",
            "d9, 17 electrons",
            "d10, 18 electrons",
        ],
        "correct_index": 1,
        "explanation": "Using Cl- as an X- ligand gives Rh(+1) -> Group 9 - 1 = d8. Adding 3 neutral PPh3 (6e-) + 1 anionic Cl- (2e-) yields 8 + 6 + 2 = 16 valence electrons, square planar.",
    },
    {
        "id": "inorg-q7",
        "unit_id": "u5-organometallics",
        "question": "During oxidative addition of CH3I to a 16-electron Rh(I) square-planar complex, how do metal oxidation state (OS), coordination number (CN), and total electron count (VE) change?",
        "options": [
            "OS +1, CN +1, VE +1",
            "OS increases by +2 (to Rh(III)), CN increases by +2, and total VE increases by +2 (to 18e-)",
            "OS decreases by -2 while VE stays 16e-",
            "OS stays +1 while CN increases by +2",
        ],
        "correct_index": 1,
        "explanation": "Cleaving CH3-I forms two new anionic X- ligands (CH3- and I-) on the metal: oxidation state climbs +2, coordination number climbs +2, and total electron count climbs +2 (16e- -> 18e-).",
    },
    {
        "id": "inorg-q8",
        "unit_id": "u2-hsab-bonding",
        "question": "According to Pearson's HSAB principle, why does soft Hg2+ precipitate almost quantitatively with soft S2- or I- rather than staying hydrated like hard Ca2+ with F-?",
        "options": [
            "Hg2+ has greater ionic charge density than Ca2+",
            "Soft polarizable cations form strong covalent HOMO-LUMO orbital interactions with large, polarizable S2-/I- donors",
            "Ca2+ lacks empty s orbitals",
            "S2- forms stronger hydrogen bonds than F-",
        ],
        "correct_index": 1,
        "explanation": "Hard-hard pairs rely on ionic charge density; soft-soft affinity (Hg2+/Au+/Pt2+ with thiolates, phosphines, iodide) is driven by closely matched polarizable covalent MO energies.",
    },
    {
        "id": "inorg-q9",
        "unit_id": "u5-organometallics",
        "question": "In a Suzuki-Miyaura cross-coupling between bromobenzene and phenylboronic acid catalyzed by Pd(0)/base, which step activates the unreactive B-C bond for transfer onto Pd(II)?",
        "options": [
            "Beta-hydride elimination",
            "Base activation forming a nucleophilic anionic R-B(OH)3- boronate intermediate that accelerates transmetallation onto Pd(II)",
            "Radical homolysis of C-B without Pd",
            "Loss of two CO ligands from Pd",
        ],
        "correct_index": 1,
        "explanation": "Neutral organoboranes are poor nucleophiles; base (OH- / F- / OR-) coordinates boron to generate a tetrahedral anionic R-B(OH)3- complex that smoothly transfers R onto Ar-Pd(II)-Br.",
    },
    {
        "id": "inorg-q10",
        "unit_id": "u3-cft-lft",
        "question": "Why does tetrahedral [CoCl4]2- (d7) absorb intensely blue while octahedral [Co(H2O)6]2+ is pale pink?",
        "options": [
            "Td complexes have LARGER splitting Delta_t > Delta_o",
            "Tetrahedral Td lacks an inversion center i (relaxing Laporte prohibition via d-p mixing) AND has smaller Delta_t = 4/9 Delta_o shifting absorption down to ~650 nm red (observed blue)",
            "Octahedral Co2+ is d0",
            "Cl- is a stronger pi-acceptor than CN-",
        ],
        "correct_index": 1,
        "explanation": "Breaking centrosymmetry (Td) mixes d and p orbitals so transitions become partially Laporte-allowed (~100x stronger epsilon), and smaller Delta_t absorbs lower-energy red light -> vivid blue solution!",
    },
]

INORG_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "inorg-rubric-1",
        "unit_id": "u1-symmetry",
        "topic": "Mutual Exclusion & IR/Raman Structure Proof",
        "prompt": "Compare cis- vs trans-N2F2 using point groups (C2v vs C2h) and explain how IR and Raman vibrational spectra distinguish the two isomers unambiguously.",
        "rubric_criteria": [
            "Assign cis-N2F2 to C2v (no inversion center i) and trans-N2F2 to C2h (has inversion center i)",
            "State Rule of Mutual Exclusion: trans-N2F2 shows zero frequency overlap between IR (u) and Raman (g) bands",
            "Show cis-N2F2 lacks i so symmetric stretch appears simultaneously in both IR and Raman",
        ],
        "model_answer": "trans-N2F2 belongs to centrosymmetric C2h: every IR-active mode is ungerade (Bu/Au) and every Raman-active mode is gerade (Ag/Bg), yielding strictly zero frequency overlap (Mutual Exclusion). cis-N2F2 belongs to C2v (polar, no inversion center), so modes such as the symmetric N-F stretch are simultaneously IR and Raman active.",
    },
    {
        "id": "inorg-rubric-2",
        "unit_id": "u3-cft-lft",
        "topic": "Spin Crossover, CFSE & Why d8 Metals Favor Square Planar",
        "prompt": "Using ligand-field orbital splitting diagrams, explain why [Ni(CN)4]2- (d8) adopts a diamagnetic square-planar geometry whereas [NiCl4]2- (d8) is paramagnetic tetrahedral.",
        "rubric_criteria": [
            "Identify both Ni(II) centers as d8",
            "Show strong pi-acceptor CN- creates huge dx2-y2 destabilization leaving 4 low-lying orbitals filled with 8e- (n=0, large CFSE in D4h)",
            "Show weak-field bulky Cl- halides favor steric relief in tetrahedral Td with unpaired t2 electrons (n=2, paramagnetic)",
        ],
        "model_answer": "Bulky weak-field Cl- ligands minimize interligand repulsion in tetrahedral geometry (t2 partially filled with 2 unpaired electrons, paramagnetic). Strong sigma-donor/pi-acceptor CN- splits d orbitals dramatically in square planar D4h, leaving dx2-y2 empty and pairing all 8 electrons cleanly into the four lower orbitals.",
    },
    {
        "id": "inorg-rubric-3",
        "unit_id": "u5-organometallics",
        "topic": "Backbonding Diagnostic via nu(CO) + Suzuki Catalytic Cycle",
        "prompt": "Trace the four core steps of the Suzuki-Miyaura cross-coupling cycle starting from 14e- Pd(0)L2, tracking oxidation state and electron count at every intermediate.",
        "rubric_criteria": [
            "Step 1 Oxidative Addition of Ar-X to Pd(0)L2 (14e-) -> square-planar Ar-Pd(II)(X)L2 (16e-)",
            "Step 2 Base-assisted Transmetallation with R-B(OH)3- -> cis-Ar-Pd(II)(R)L2 (16e-)",
            "Step 3/4 Reductive Elimination from cis arrangement -> C-C biaryl product and regenerated 14e- Pd(0)L2",
        ],
        "model_answer": "Catalytically active 14e- Pd(0)L2 undergoes oxidative addition with Ar-Br to give 16e- Pd(II) Ar-Pd(Br)L2. Hydroxide activates Ar'-B(OH)2 to an anionic boronate for transmetallation, displacing Br- to yield 16e- cis-Ar-Pd(II)(Ar')L2. Rapid reductive elimination forms the C-C bond and regenerates 14e- Pd(0)L2.",
    },
    {
        "id": "inorg-rubric-4",
        "unit_id": "u4-electronic-spec",
        "topic": "Deciphering Intense vs Pale Transition-Metal Colors",
        "prompt": "Rank the expected molar absorptivities (epsilon) of [Mn(H2O)6]2+ (high-spin d5 Oh), [CoCl4]2- (d7 Td), and MnO4- (d0 Td), citing both Laporte and Spin selection rules.",
        "rubric_criteria": [
            "[Mn(H2O)6]2+ is weakest (~0.01 M^-1 cm^-1): both Laporte-forbidden (centrosymmetric g->g) AND spin-forbidden (6S -> sextet has no spin-allowed d-d transitions)",
            "[CoCl4]2- is intermediate (~100–500 M^-1 cm^-1): non-centrosymmetric Td relaxes Laporte rule via d-p mixing while spin is allowed",
            "MnO4- is strongest (>2000 M^-1 cm^-1): fully Laporte- AND spin-allowed O->Mn LMCT transition",
        ],
        "model_answer": "High-spin d5 [Mn(H2O)6]2+ has 5 parallel spins so ANY d-d promotion flips a spin (spin-forbidden) inside a centrosymmetric octahedron (Laporte-forbidden), leaving it nearly colorless. [CoCl4]2- lacks i so d-p mixing yields bright blue spin-allowed absorption. MnO4- undergoes a parity-allowed O(2p)->Mn(3d) LMCT transition, producing deep violet absorption.",
    },
]

INORG_SRS_CARDS: list[dict[str, str]] = [
    {"id": "inorg-srs-01", "unit_id": "u1-symmetry", "topic": "Point Groups", "difficulty": "core", "card_type": "concept", "front": "What symmetry element separates C_nv, D_nh, and D_nd point groups cleanly once a principal C_n axis is found?", "back": "Check for n perpendicular C2 axes first: NO perp C2 -> C_nv (if sigma_v) or C_nh (if sigma_h). YES perp C2 -> D_nh (if sigma_h) or D_nd (if only diagonal sigma_d).", "hint": "Always test perpendicular C2s before hunting for mirror planes.", "formula_or_smiles": "C_n -> perp C2? -> sigma_h / sigma_d"},
    {"id": "inorg-srs-02", "unit_id": "u1-symmetry", "topic": "Chirality", "difficulty": "core", "card_type": "concept", "front": "What exact symmetry rule determines whether a molecule is optically chiral?", "back": "A molecule is chiral if and only if it lacks ALL improper rotation axes S_n—remembering S_1 = mirror plane sigma and S_2 = inversion center i!", "hint": "C_n, D_n, and T/O (pure rotational groups) are chiral.", "formula_or_smiles": "No S_n (incl. sigma, i)"},
    {"id": "inorg-srs-03", "unit_id": "u1-symmetry", "topic": "Mutual Exclusion", "difficulty": "core", "card_type": "concept", "front": "Why does SF6 (Oh) show ZERO overlapping vibrational bands between its IR and Raman spectra?", "back": "Oh is centrosymmetric (contains i): IR dipole operator (x,y,z) transforms as ungerade T1u while Raman polarizability tensors transform as gerade A1g, Eg, T2g.", "hint": "u (IR) vs g (Raman) cannot overlap when inversion i exists.", "formula_or_smiles": "F[S](F)(F)(F)(F)F"},
    {"id": "inorg-srs-04", "unit_id": "u1-symmetry", "topic": "Polarity", "difficulty": "core", "card_type": "concept", "front": "Which molecular point groups are strictly FORBIDDEN from having a permanent electric dipole moment?", "back": "Any group with an inversion center i (C_ih, C_nh even, D_nh, O_h), any D group (D_n, D_nh, D_nd), and cubic/icosahedral groups (T_d, O_h, I_h). Only C_1, C_s, C_n, and C_nv can be polar!", "hint": "Dipole vectors can never tilt away from a unique C_n axis.", "formula_or_smiles": "Polar in {C1, Cs, Cn, Cnv}"},
    {"id": "inorg-srs-05", "unit_id": "u2-hsab-bonding", "topic": "HSAB", "difficulty": "core", "card_type": "concept", "front": "Match ambidentate thiocyanate (SCN-) coordination mode to hard Fe3+ vs soft Pt2+.", "back": "Hard Fe3+ binds through the smaller, harder Nitrogen end (Fe-NCS, isothiocyanato); soft Pt2+/Hg2+ binds through polarizable Sulfur (Pt-SCN).", "hint": "Soft prefers S (soft base); Hard prefers N (harder base).", "formula_or_smiles": "[S-]C#N"},
    {"id": "inorg-srs-06", "unit_id": "u2-hsab-bonding", "topic": "pi-Acceptors", "difficulty": "core", "card_type": "concept", "front": "Explain why CO binds dramatically tighter to low-valent Ni(0) or Fe(0) than water, even though CO has almost zero dipole moment.", "back": "Synergistic bonding: weak sigma donation from C lone pair -> M d_sigma combined with strong pi-backbonding from filled M d_pi -> empty CO pi* orbital.", "hint": "pi-Backbonding simultaneously raises M-C order and weakens C-O.", "formula_or_smiles": "[C-]#[O+]"},
    {"id": "inorg-srs-07", "unit_id": "u2-hsab-bonding", "topic": "Spectrochemical Series", "difficulty": "core", "card_type": "concept", "front": "Why do halide pi-donor ligands (I-, Br-, Cl-, F-) sit at the WEAK-field bottom of the Spectrochemical Series?", "back": "Filled ligand p_pi orbitals interact with metal t2g orbitals, pushing t2g energy UP closer to eg* and shrinking Delta_o!", "hint": "pi-Donors raise t2g (shrink Delta_o); pi-acceptors lower t2g (grow Delta_o).", "formula_or_smiles": "I- < Br- < Cl- < F- < H2O < NH3 < CN-"},
    {"id": "inorg-srs-08", "unit_id": "u2-hsab-bonding", "topic": "Chelate Effect", "difficulty": "core", "card_type": "concept", "front": "What thermodynamic term primarily drives the huge stability of ethylenediamine [M(en)3]2+ over [M(NH3)6]2+?", "back": "Positive ENTROPY (+Delta S): replacing 6 monodentate NH3 ligands with 3 bidentate en ligands releases +3 net free particles into solution.", "hint": "Chelate ring release increases translational microstates sharply.", "formula_or_smiles": "NCCN"},
    {"id": "inorg-srs-09", "unit_id": "u3-cft-lft", "topic": "Octahedral CFSE", "difficulty": "core", "card_type": "formula", "front": "Compare CFSE (in Delta_o units, ignoring P) for octahedral high-spin d6 vs low-spin d6.", "back": "High-spin d6 (t2g^4 eg^2): 4(-0.4) + 2(+0.6) = -0.4 Delta_o. Low-spin d6 (t2g^6 eg^0): 6(-0.4) = -2.4 Delta_o (+ 2 extra pairings P).", "hint": "Low-spin d6 (e.g. Co3+, Rh3+, Fe2+(CN-)6) gains massive CFSE stabilization -> slow substitution.", "formula_or_smiles": "CFSE = -0.4 n_t2g + 0.6 n_eg"},
    {"id": "inorg-srs-10", "unit_id": "u3-cft-lft", "topic": "Tetrahedral CFT", "difficulty": "core", "card_type": "concept", "front": "In a tetrahedral crystal field, which orbitals lie LOWER in energy (e vs t2), and why?", "back": "e (dz2, dx2-y2) lies LOWER at -0.6 Delta_t while t2 (dxy, dxz, dyz) points closer to tetrahedron corners at +0.4 Delta_t, with Delta_t = 4/9 Delta_o.", "hint": "Tetrahedron cubes avoid the Cartesian axes x, y, z!", "formula_or_smiles": "Delta_t = (4/9) Delta_o"},
    {"id": "inorg-srs-11", "unit_id": "u3-cft-lft", "topic": "Square Planar", "difficulty": "advanced", "card_type": "concept", "front": "List the 5 d-orbitals in order of increasing energy for a square-planar complex in the xy plane.", "back": "(dxz, dyz) < dz2 < dxy << dx2-y2! Putting ligands only on +/-x and +/-y shoots dx2-y2 skyward, favoring diamagnetic d8 ions.", "hint": "3rd-row 5d (Pt2+, Ir+) and 4d (Pd2+, Rh+) d8 complexes are almost always square planar.", "formula_or_smiles": "d8 -> D4h diamagnetic"},
    {"id": "inorg-srs-12", "unit_id": "u3-cft-lft", "topic": "Jahn-Teller", "difficulty": "core", "card_type": "concept", "front": "Which two high-spin octahedral d-counts exhibit the STRONGEST Jahn-Teller elongation/compression?", "back": "High-spin d4 (t2g^3 eg^1, e.g. Cr2+) and d9 (t2g^6 eg^3, e.g. Cu2+): both have unequal electron counts in the strongly sigma-antibonding eg pair.", "hint": "Uneven eg occupation = Strong JT; uneven t2g (d1, d2, LS d4/d5) = Weak JT.", "formula_or_smiles": "d9 Cu2+ -> 2 long, 4 short"},
    {"id": "inorg-srs-13", "unit_id": "u4-electronic-spec", "topic": "Selection Rules", "difficulty": "core", "card_type": "concept", "front": "Why are d-d absorption bands in centrosymmetric [Ti(H2O)6]3+ only ~5 M^-1 cm^-1 while tetrahedral [CoCl4]2- reaches ~400 M^-1 cm^-1?", "back": "In octahedral complexes, d -> d is g -> g (Laporte-forbidden), appearing weakly only via asymmetric vibronic borrowing; Td lacks an inversion center so d-p mixing partially allows transitions.", "hint": "No center of inversion i = no strict u/g Laporte barrier.", "formula_or_smiles": "Delta l = +/-1, Delta S = 0"},
    {"id": "inorg-srs-14", "unit_id": "u4-electronic-spec", "topic": "Charge Transfer", "difficulty": "core", "card_type": "concept", "front": "Distinguish LMCT vs MLCT spectroscopically and give one canonical example of each.", "back": "LMCT transfers electron from filled ligand to oxidized empty metal (deep purple MnO4-, d0). MLCT transfers electron from reduced metal t2g into empty ligand pi* (orange [Ru(bipy)3]2+).", "hint": "High-ox metal + oxo/halide -> LMCT; low-ox metal + bipy/CO -> MLCT.", "formula_or_smiles": "O=[Mn](=O)(=O)[O-]"},
    {"id": "inorg-srs-15", "unit_id": "u4-electronic-spec", "topic": "Spectroscopy", "difficulty": "advanced", "card_type": "concept", "front": "What does an ascending number of spin-allowed bands in a d2 [V(H2O)6]3+ vs d8 [Ni(H2O)6]2+ Tanabe-Sugano diagram tell you?", "back": "Three spin-allowed d-d bands allow extraction of BOTH ligand splitting Delta_o and interelectronic Racah repulsion parameter B!", "hint": "Nephelauxetic reduction B_complex / B_free measures covalent metal-ligand delocalization.", "formula_or_smiles": "beta = B' / B_free < 1"},
    {"id": "inorg-srs-16", "unit_id": "u4-electronic-spec", "topic": "Complementary Colors", "difficulty": "core", "card_type": "concept", "front": "Why does replacing 6 H2O ligands around Ni2+ (green) with 6 en ligands shift the complex to deep blue-violet?", "back": "Stronger sigma-donor en increases Delta_o from red absorption (~700 nm, appearing green) to yellow/orange absorption (~560 nm, appearing blue-violet).", "hint": "Stronger field -> bigger Delta_o -> shorter absorbed wavelength.", "formula_or_smiles": "Delta = hc / lambda"},
    {"id": "inorg-srs-17", "unit_id": "u5-organometallics", "topic": "18-Electron Rule", "difficulty": "core", "card_type": "formula", "front": "Count d-electrons and total valence electrons in Ferrocene, Fe(eta5-C5H5)2 (Fe is Group 8).", "back": "Two anionic Cp- ligands set Fe(II) -> Group 8 - 2 = d6. Adding 2 x 6e- from two eta5-Cp- rings gives 6 + 12 = 18 valence electrons!", "hint": "Neutral counting gives 8 + 5 + 5 = 18e- identically.", "formula_or_smiles": "[Fe2+].[cH-]1cccc1.[cH-]1cccc1"},
    {"id": "inorg-srs-18", "unit_id": "u5-organometallics", "topic": "Hapticity", "difficulty": "core", "card_type": "concept", "front": "How can an 18e- Cp complex open a vacant coordination site WITHOUT losing its cyclopentadienyl ligand?", "back": "Ring slippage: eta5-Cp (6e-) slips reversibly to eta3-Cp (4e-) freeing 1 empty orbital/2e- vacancy!", "hint": "Common kinetic trick for substitution on saturated Cp carbonyls.", "formula_or_smiles": "eta5 -> eta3 (-2e-)"},
    {"id": "inorg-srs-19", "unit_id": "u5-organometallics", "topic": "Trans Effect", "difficulty": "advanced", "card_type": "concept", "front": "How can chemists selectively prepare BOTH cis- AND trans-[PtCl2(NH3)2] (cisplatin vs inert transplatin) from PtCl4^2-?", "back": "Since Cl- > NH3 in the kinetic trans effect: PtCl4^2- + 2 NH3 installs NH3 cis to each other -> CISPLATIN! Conversely, Pt(NH3)4^2+ + 2 Cl- puts the second Cl- trans to the first -> TRANSPLATIN.", "hint": "Strong trans-directing pi-acceptors (CO, PR3, C2H4, H-) weaken the bond opposite themselves.", "formula_or_smiles": "CO > H- > PR3 > Cl- > NH3"},
    {"id": "inorg-srs-20", "unit_id": "u5-organometallics", "topic": "Beta-Hydride Elim", "difficulty": "advanced", "card_type": "trap", "front": "Why are metal neopentyl (M-CH2-C(CH3)3) and benzyl complexes dramatically more thermally stable than M-ethyl complexes?", "back": "They have ZERO beta-hydrogens (alpha-C bonds only to quaternary/sp2 carbons lacking H), shutting down fast beta-hydride elimination!", "hint": "Also requires a syn-coplanar vacant cis orbital + M-C-C-H dihedral ~ 0 deg.", "formula_or_smiles": "Needs beta-H + vacant cis site"},
    {"id": "inorg-srs-21", "unit_id": "u5-organometallics", "topic": "Carbonyl Insertion", "difficulty": "advanced", "card_type": "concept", "front": "When CO inserts into an M-CH3 bond to form M-C(=O)CH3 under labeled *CO gas, where does the labeled *CO end up?", "back": "On the METAL as an ancillary M-*CO ligand! The methyl group actually MIGRATES onto an already-coordinated cis-CO (1,1-migratory insertion).", "hint": "Requires an external ligand L (or solvent) to fill the opened site after methyl migration.", "formula_or_smiles": "M(CH3)(CO) -> M(COCH3)(*CO)"},
    {"id": "inorg-srs-22", "unit_id": "u5-organometallics", "topic": "Grubbs Metathesis", "difficulty": "core", "card_type": "concept", "front": "What key 4-membered organometallic intermediate executes alkene cross-metathesis / ring-closing metathesis in Grubbs Ru-carbene catalysis?", "back": "[2+2] cycloaddition between M=CHR carbene and an alkene forms a metallacyclobutane, followed by retro-[2+2] cleavage!", "hint": "Driven forward entropically when volatile ethylene gas bubbles out of RCM.", "formula_or_smiles": "Ru=CHPh"},
    {"id": "inorg-srs-23", "unit_id": "u6-solid-bioinorg", "topic": "Ionic Lattices", "difficulty": "core", "card_type": "concept", "front": "In a cubic close-packed (FCC) anion lattice with N spheres, how many octahedral holes and tetrahedral holes exist?", "back": "N octahedral holes (ratio r+/r- >= 0.414) and 2N tetrahedral holes (ratio r+/r- >= 0.225). Spinels AB2O4 fill subsets of both!", "hint": "NaCl fills 100% Oh holes; ZnS Zinc Blende fills 50% Td holes.", "formula_or_smiles": "N Octahedral, 2N Tetrahedral"},
    {"id": "inorg-srs-24", "unit_id": "u6-solid-bioinorg", "topic": "Bioinorganic Iron", "difficulty": "core", "card_type": "concept", "front": "How does O2 binding convert deoxyhemoglobin's high-spin Fe(II) into cooperative R-state oxygenation?", "back": "Deoxy HS d6 Fe2+ is too large to sit inside the porphyrin plane; binding O2 triggers spin-crossover to smaller LS d6 Fe2+ that snaps into the heme ring, pulling the proximal His F-helix to flip T -> R!", "hint": "Low-spin t2g^6 removes sigma* eg antibonding electrons, shrinking Fe2+ ionic radius.", "formula_or_smiles": "HS d6 (out) -> LS d6 (in-plane)"},
]

INORG_THINKERS: list[dict[str, str]] = [
    {"name": "Alfred Werner", "era": "1866–1919", "contribution": "Nobel founder of coordination chemistry: separated primary (oxidation state) vs secondary (octahedral/square planar geometry) valences."},
    {"name": "Hans Bethe & John Van Vleck", "era": "20th C", "contribution": "Crystal Field and Ligand Field Theory splitting d-orbitals cleanly across electrostatic & covalent symmetries."},
    {"name": "Ralph Pearson", "era": "1919–2022", "contribution": "Formulated the Hard-Soft Acid-Base (HSAB) polarizability framework."},
    {"name": "Geoffrey Wilkinson & Ernst Otto Fischer", "era": "Nobel 1973", "contribution": "Sandwich ferrocene bonding proof and homogeneous Rh(I) hydrogenation catalysis."},
    {"name": "Akira Suzuki, Richard Heck & Robert Grubbs", "era": "Nobel 2005 / 2010", "contribution": "Pd-catalyzed cross-coupling and Ru-carbene olefin metathesis transforming synthetic chemistry."},
    {"name": "F. Albert Cotton", "era": "1930–2007", "contribution": "Pioneered quadruple metal-metal bonds and chemical applications of group theory."},
]

INORG_LIBRARY: list[dict[str, str]] = [
    {"title": "Inorganic Chemistry", "author": "Gary Miessler, Paul Fischer & Donald Tarr", "category": "ACS / Grad Spine", "why": "Crystal-clear coverage of symmetry, character tables, LFT & organometallic electron counting."},
    {"title": "Chemical Applications of Group Theory", "author": "F. Albert Cotton", "category": "Symmetry Bible", "why": "Definitive source for point groups, SALCs, vibrational projections & orbital hybridization."},
    {"title": "Organotransition Metal Chemistry", "author": "John F. Hartwig", "category": "PhD Synthesis & Catalysis", "why": "Gold-standard mechanistic treatise on oxidative addition, insertion, coupling & catalysis."},
    {"title": "Inorganic Chemistry (Shriver & Atkins)", "author": "Mark Weller, Tina Overton et al.", "category": "Reference", "why": "Broad treatment connecting solid-state lattices, HSAB, Tanabe-Sugano & bioinorganic enzymes."},
]


def get_full_inorg_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "inorg",
        "title": "Inorganic, Symmetry & Organometallic Chemistry",
        "subtitle": "Point Groups & Character Tables, Crystal/Ligand Field Splitting & Magnetism, 18-Electron Counting & Catalytic Cycles",
        "units": INORG_UNITS,
        "labs": INORG_LABS,
        "quiz_questions": INORG_QUIZ_QUESTIONS,
        "rubric_challenges": INORG_RUBRIC_CHALLENGES,
        "srs_cards": INORG_SRS_CARDS,
        "glossary": INORG_GLOSSARY,
        "equations": INORG_EQUATIONS,
        "thinkers": INORG_THINKERS,
        "library": INORG_LIBRARY,
    }
