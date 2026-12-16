"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Relativity, Spacetime & Particles."""

from __future__ import annotations

from typing import Any

from app.factories.relativity.engine import BINDING_CURVE, NUCLEAR_REACTIONS, STANDARD_MODEL_PARTICLES

RELATIVITY_UNITS: list[dict[str, Any]] = [
    {
        "id": "relat1-special-relativity",
        "code": "Unit 1",
        "title": "Light-Speed Invariance, Time Dilation & Length Contraction",
        "subtitle": "Lorentz Factor γ, Relativistic Doppler & Why Nothing Outruns c",
        "duration_min": 22,
        "accent": "#f472b6",
        "description": "Accept Maxwell's c-invariance as nature's hard bedrock and watch clocks run slow and meter sticks shrink geometrically at speed.",
        "key_concepts": ["Light-Clock Derivation", "Lorentz Factor γ", "Time Dilation Δt = γΔτ", "Length Contraction L₀/γ", "Muon Proof"],
    },
    {
        "id": "relat2-minkowski-twins",
        "code": "Unit 2",
        "title": "Minkowski Spacetime, Light Cones & the Twin Paradox",
        "subtitle": "Relativity of Simultaneity, Tilted Axes & Spacetime Interval Invariance",
        "duration_min": 24,
        "accent": "#c084fc",
        "description": "Plot ct vs x light cones and watch the Twin Paradox resolve cleanly via a broken turnaround worldline and tilted planes of 'now'.",
        "key_concepts": ["Spacetime Interval s²", "Light Cones", "Simultaneity Tilt", "Twin Paradox Break", "Causality Horizon"],
    },
    {
        "id": "relat3-energy-momentum",
        "code": "Unit 3",
        "title": "E = mc² & the Full Relativistic Energy–Momentum Triangle",
        "subtitle": "Rest Mass vs. Photons Inside E² = (pc)² + (mc²)²",
        "duration_min": 20,
        "accent": "#38bdf8",
        "description": "Complete Einstein's famous equation so massless photons (E = pc) and massive protons (E = γmc²) live inside one Pythagorean identity.",
        "key_concepts": ["E² = (pc)² + (mc²)²", "Rest Energy mc²", "Photon Momentum p = E/c", "Mass-Energy Conversion", "Cosmic Speed Barrier"],
    },
    {
        "id": "relat4-general-relativity",
        "code": "Unit 4",
        "title": "General Relativity, GPS Clocks & Gravitational Lensing",
        "subtitle": "Equivalence Principle, Curved Geodesics & Why Phones Need Einstein Daily",
        "duration_min": 24,
        "accent": "#fbbf24",
        "description": "Balance Special Relativity speed slowdown (−7.2 μs/day) against General Relativity weak-gravity speedup (+45.9 μs/day) inside live GPS satellites.",
        "key_concepts": ["Equivalence Principle", "GPS +38.7 μs/day Drift", "Schwarzschild Radius", "Light Deflection", "Gravitational Redshift"],
    },
    {
        "id": "relat5-nuclear-binding",
        "code": "Unit 5",
        "title": "E = Δmc², Fe-56 Binding Peak, Fusion & Fission",
        "subtitle": "Why Merging Light Nuclei & Splitting Heavy Uranium Both Release Energy",
        "duration_min": 22,
        "accent": "#10b981",
        "description": "Climb the Nuclear Binding Energy curve from Hydrogen up to Iron-56 via fusion—or slide down from Uranium-235 via fission.",
        "key_concepts": ["Mass Defect Δm", "Iron-56 Peak", "D-T & Solar Fusion", "U-235 Fission", "Exponential Half-Life"],
    },
    {
        "id": "relat6-standard-model",
        "code": "Unit 6",
        "title": "The Standard Model: Quarks, Leptons, Bosons & Higgs",
        "subtitle": "Three Matter Generations, Asymptotic Freedom & Weak Flavor Changes",
        "duration_min": 24,
        "accent": "#818cf8",
        "description": "Explore the 17 fundamental quantum fields—seeing how gluons hold protons together (most proton mass!) and how W bosons power the Sun.",
        "key_concepts": ["6 Quarks & Confinement", "6 Leptons & Muons", "Gauge Bosons (γ, g, W, Z)", "Higgs Mass Mechanism", "Open Frontiers"],
    },
]

RELATIVITY_LABS: list[dict[str, Any]] = [
    {
        "id": "relatlab-1-sr",
        "unit_id": "relat1-special-relativity",
        "title": "Lab 1 · Stretch γ From Everyday Speed to 0.98c",
        "difficulty": "Foundational",
        "duration_min": 9,
        "goal": "See why relativity barely stirs below 0.1c before γ explodes above 0.85c.",
        "steps": [
            {"id": "relat1-s1", "title": "Check Near-Classical Regime (β = 0.10)", "instruction": "Set Velocity β = 0.10c (30,000 km/s!) in Minkowski Lab and inspect γ and Contracted Length.", "intuition": "Even at 10% light speed, γ is only 1.005—explaining why Newton ruled everyday rockets completely unseen for centuries.", "takeaway": "Lorentz distortions stay tiny until β pushes past ~0.5c.", "action": {"tab": "spacetime-lab", "beta": 0.10}},
            {"id": "relat1-s2", "title": "Push Into Muon Regime (β = 0.98c)", "instruction": "Crank β to 0.98c and compare proper length 100 m against contracted length.", "intuition": "From a cosmic-ray muon's perspective at 0.98c, Earth's entire 10 km atmosphere squashes to ~2 km so it hits ground before decaying!", "takeaway": "Time dilation in Earth's frame equals length contraction in the muon's frame.", "action": {"tab": "spacetime-lab", "beta": 0.98}},
            {"id": "relat1-s3", "title": "Inspect Relativistic Doppler Shifts", "instruction": "Compare approaching blueshift vs receding redshift multipliers at β = 0.60c.", "intuition": "Relativistic Doppler folds classical wave bunching together with genuine time dilation γ.", "takeaway": "Distant receding galaxies shift cleanly toward deep infrared.", "action": {"tab": "spacetime-lab", "beta": 0.60}},
        ],
    },
    {
        "id": "relatlab-2-twins",
        "unit_id": "relat2-minkowski-twins",
        "title": "Lab 2 · Resolve the Twin Paradox on a Minkowski Diagram",
        "difficulty": "Core",
        "duration_min": 11,
        "goal": "Watch the ct' and x' axes scissor shut and trace the turnaround simultaneity jump.",
        "steps": [
            {"id": "relat2-s1", "title": "Watch ct' & x' Scissor Toward 45° Light Cone", "instruction": "Sweep β from 0.0 to 0.85c in Minkowski Lab and watch purple ct' & x' lines tilt symmetrically toward gold light rays.", "intuition": "Both space AND time rotate together in hyperbolic spacetime so light stays bisected identically at 45° for every traveler.", "takeaway": "Simultaneity ('same horizontal slice of now') tilts dramatically with motion.", "action": {"tab": "spacetime-lab", "beta": 0.85}},
            {"id": "relat2-s2", "title": "Trace the Turnaround Jump Breaking Symmetry", "instruction": "Read the Outbound vs Inbound Earth Simultaneity Years for a 5-year outbound trip at 0.80c.", "intuition": "Only the rocket fires thrusters and switches inertial frames at turnaround—sweeping its 'plane of now' forward across years on Earth instantly.", "takeaway": "Longest straight path (Earth inertial) accumulates MAXIMUM proper time in Minkowski geometry!", "action": {"tab": "spacetime-lab", "beta": 0.80}},
            {"id": "relat2-s3", "title": "Inspect Einstein & Minkowski Thinkers", "instruction": "Open Atlas -> Thinkers to connect spacetime geometry to Newton's bucket.", "intuition": "Minkowski turned 'space and time' into one unified 4D block manifold with invariant intervals.", "takeaway": "Acceleration picks out curved worldlines cleanly without needing external ether.", "action": {"tab": "atlas", "atlasSection": "thinkers"}},
        ],
    },
    {
        "id": "relatlab-3-energy",
        "unit_id": "relat3-energy-momentum",
        "title": "Lab 3 · Climb the Relativistic Kinetic Barrier & E² Triangle",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Track kinetic energy (γ−1)mc² shooting toward infinity as velocity approaches c.",
        "steps": [
            {"id": "relat3-s1", "title": "Compare Momentum & Kinetic Energy Near c", "instruction": "Set β = 0.90c then 0.98c and watch Kinetic Energy (γ − 1)mc² multiply far faster than ½β².", "intuition": "Dumping energy into a fast proton boosts γ toward infinity rather than letting v cross 1.00c.", "takeaway": "c is an infinite-energy asymptote for any massive particle.", "action": {"tab": "spacetime-lab", "beta": 0.95}},
            {"id": "relat3-s2", "title": "Inspect Mass-Defect Conversion in Stars", "instruction": "Switch to Particles & Nuclear Lab and select Solar Proton-Proton Chain.", "intuition": "Turning 0.71% of hydrogen rest mass into photons lights Earth smoothly across billions of years.", "takeaway": "E = mc² reveals quiet atomic mass as locked colossal energy reservoirs.", "action": {"tab": "particles-lab", "reactionId": "pp_chain"}},
            {"id": "relat3-s3", "title": "Audit Energy Triangle Drills", "instruction": "Complete Unit 3 quiz checks in Proving Grounds.", "intuition": "Setting m = 0 in E² = (pc)² + (mc²)² yields E = pc directly for photons.", "takeaway": "Photons carry genuine momentum p = E/c with zero rest mass.", "action": {"tab": "drills", "unitId": "relat3-energy-momentum"}},
        ],
    },
    {
        "id": "relatlab-4-gps",
        "unit_id": "relat4-general-relativity",
        "title": "Lab 4 · Balance GPS Clock Drift & Bend Starlight",
        "difficulty": "Core",
        "duration_min": 11,
        "goal": "Observe SR slowdown vs GR speedup inside GPS satellites and see Eddington's solar lensing.",
        "steps": [
            {"id": "relat4-s1", "title": "Verify Real GPS Satellite +38.7 μs/day Net Drift", "instruction": "Open Gravity & GPS Lab at default 20,200 km orbit and inspect SR (−7.2) vs GR (+45.9) microsecond readouts.", "intuition": "Because light moves ~300 m per microsecond, ignoring those 38.7 millionths of a second accumulates 11.6 km of map error daily!", "takeaway": "Smartphone GPS literally tests both Special & General Relativity every second.", "action": {"tab": "gravity-lab", "altitudeKm": 20200}},
            {"id": "relat4-s2", "title": "Drop Orbit Down to Low Earth (ISS ~400 km)", "instruction": "Slide Orbital Altitude down to 400 km so orbital speed climbs above 7.6 km/s!", "intuition": "Faster low-altitude speed makes SR velocity slowdown overpower GR height speedup—flipping net drift negative!", "takeaway": "Low-Earth ISS clocks run slightly SLOWER than Earth ground, whereas GPS runs FASTER.", "action": {"tab": "gravity-lab", "altitudeKm": 400}},
            {"id": "relat4-s3", "title": "Bend Light Grazing a Heavy Compact Mass", "instruction": "Lower Impact Parameter b toward 5 R_s and watch geodesic photon deflection soar.", "intuition": "Photons follow straight lines inside curved 4D spacetime metrics near massive bodies.", "takeaway": "Spacetime curvature deflects light at double the naive Newtonian guess.", "action": {"tab": "gravity-lab"}},
        ],
    },
    {
        "id": "relatlab-5-nuclear",
        "unit_id": "relat5-nuclear-binding",
        "title": "Lab 5 · Climb Up & Slide Down the Iron-56 Binding Peak",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Explore why light fusion and heavy fission both shed mass toward Fe-56, plus exponential decay.",
        "steps": [
            {"id": "relat5-s1", "title": "Compare D-T Fusion vs U-235 Fission on Fe-56 Curve", "instruction": "Open Particles & Nuclear Lab and toggle D-T Fusion against U-235 Fission.", "intuition": "Fe-56 sits at the tightest bound mountain peak (~8.79 MeV/nucleon); both climbing from left (Fusion) and stepping up from right (Fission) release leftover rest energy!", "takeaway": "Iron-56 is nuclear ash—fusing past iron costs energy inside supernova cores.", "action": {"tab": "particles-lab", "reactionId": "dt_fusion"}},
            {"id": "relat5-s2", "title": "Check Exponential Half-Life Curves", "instruction": "Adjust Half-Life & Elapsed Seconds to verify 50% -> 25% -> 12.5% remaining nuclei.", "intuition": "Radioactive decay is memoryless quantum tunneling: a surviving nucleus stays just as fresh after 100 half-lives as at t=0.", "takeaway": "Fixed half-lives turn carbon-14 and uranium into cosmic atomic clocks.", "action": {"tab": "particles-lab", "reactionId": "u235_fission"}},
            {"id": "relat5-s3", "title": "Trace Eddington & Nuclear Landmarks", "instruction": "Read Atlas -> Experiments on Aston's mass defect & solar fusion.", "intuition": "Tiny nuclear weight deficits explain how stars burn across eons.", "takeaway": "Nuclear astrophysics rests directly on E = Δmc².", "action": {"tab": "atlas", "atlasSection": "experiments"}},
        ],
    },
    {
        "id": "relatlab-6-particles",
        "unit_id": "relat6-standard-model",
        "title": "Lab 6 · Tour the 17 Standard Model Quantum Fields",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Distinguish matter quarks/leptons from force-carrying gauge bosons and the Higgs field.",
        "steps": [
            {"id": "relat6-s1", "title": "Inspect Proton Quark + Gluon Mass Puzzle", "instruction": "In Particles & Standard Model Lab, compare u/d quark masses (~9 MeV total) against the 938 MeV proton!", "intuition": "~99% of everyday atomic weight comes NOT from the Higgs on quarks, but from confined QCD gluon binding energy E/c² inside protons!", "takeaway": "You weigh what you weigh largely because of gluon relativistic interaction energy.", "action": {"tab": "particles-lab"}},
            {"id": "relat6-s2", "title": "Compare Weak W± Bosons vs Photon Mass", "instruction": "Contrast massless γ (infinite range) against heavy 80–91 GeV W± / Z⁰ bosons.", "intuition": "Heavy carrier mass restricts weak nuclear range inside femtometers—slowing solar p-p fusion politely across 10 billion years!", "takeaway": "Heavy force carriers explain why weak beta decay stays rare & gentle.", "action": {"tab": "particles-lab"}},
            {"id": "relat6-s3", "title": "Drill Standard Model Diagnostics", "instruction": "Test Unit 6 Standard Model items in Proving Grounds.", "intuition": "Cleanly separating Fermions (spin 1/2 matter) from Bosons (integer-spin forces + Higgs) organizes all known particle physics.", "takeaway": "Every known chemistry and star reaction reduces cleanly to 17 fields.", "action": {"tab": "drills", "unitId": "relat6-standard-model"}},
        ],
    },
]

RELATIVITY_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "relat-q1", "unit_id": "relat1-special-relativity", "question": "Two spaceships zoom directly toward each other, each at 0.80c relative to Earth. At what speed does Ship A measure Ship B's laser pulse?", "options": ["1.60c", "1.00c (exactly light speed invariant for all inertial observers!)", "0.975c", "0.20c"], "correct_index": 1, "explanation": "Maxwell's c is invariant in every inertial frame—only material ship velocity adds sub-luminally via (u+v)/(1+uv/c²)."},
    {"id": "relat-q2", "unit_id": "relat1-special-relativity", "question": "At β = 0.60c (where γ = 1.25), how long does a 100-meter rocket measure according to stationary ground beacons?", "options": ["125 meters", "80 meters (L = L₀ / γ = 100 / 1.25)", "60 meters", "100 meters unchanged"], "correct_index": 1, "explanation": "Length contracts strictly along the direction of motion by factor 1/γ."},
    {"id": "relat-q3", "unit_id": "relat2-minkowski-twins", "question": "In the Twin Paradox, both twins see the other's clock running slow during cruise. Why does ONLY the spacefaring twin return biologically younger?", "options": ["Gravity stops engines", "Only the rocket fires thrusters and changes inertial frames at turnaround, sweeping its Minkowski plane of 'now' forward cleanly across Earth years", "Light signals travel faster back to Earth", "Biological aging ignores physics"], "correct_index": 1, "explanation": "Broken inertial symmetry—jumping between outbound and inbound Minkowski frames—gives the straight Earth worldline maximal proper time."},
    {"id": "relat-q4", "unit_id": "relat2-minkowski-twins", "question": "Across all inertial observers traveling at any velocity, what geometric Minkowski quantity remains 100% invariant?", "options": ["Spatial distance Δx alone", "Coordinate time Δt alone", "Spacetime interval Δs² = (cΔt)² − Δx²", "Simultaneity order for spacelike flashes"], "correct_index": 2, "explanation": "Space and time trade off across boosted frames while keeping (cΔt)² − Δx² strictly constant."},
    {"id": "relat-q5", "unit_id": "relat3-energy-momentum", "question": "A massless photon has rest mass m = 0. According to E² = (pc)² + (mc²)², what is its exact energy–momentum relation?", "options": ["Energy must equal zero", "E = p·c (zero rest mass yet real momentum p = E/c!)", "E = ½mc²", "p = γmc"], "correct_index": 1, "explanation": "Setting m=0 reduces Einstein's full identity to E = pc—which is why solar sails feel photon radiation pressure."},
    {"id": "relat-q6", "unit_id": "relat4-general-relativity", "question": "High up at 20,200 km orbit, how do Special Relativity and General Relativity pull on GPS atomic clocks?", "options": ["Both speed up GPS clocks equally", "Speed slows GPS clocks (−7.2 μs/day SR) while weaker gravity speeds them up MORE (+45.9 μs/day GR), netting +38.7 μs/day", "Gravity slows GPS clocks down", "Relativity only matters near black holes"], "correct_index": 1, "explanation": "Without subtracting +38.7 μs/day continuously, GPS position errors drift ~11.6 km every single day."},
    {"id": "relat-q7", "unit_id": "relat4-general-relativity", "question": "Inside an orbiting Low-Earth-Orbit ISS at ~400 km altitude, why does the ISS clock actually tick slightly SLOWER overall than Earth surface?", "options": ["Stronger Earth gravity up high", "At 400 km, huge orbital speed (~7.67 km/s) makes SR kinematic slowdown beat the modest GR altitude speedup", "Magnetic fields slow quartz", "Tidal forces cancel SR"], "correct_index": 1, "explanation": "Velocity v = √(GM/r) is much faster near Earth's surface, making SR −v²/(2c²) overpower the weak height gain until ~3,200 km crossover altitude."},
    {"id": "relat-q8", "unit_id": "relat5-nuclear-binding", "question": "Why does merging light Hydrogen into Helium (Fusion) AND splitting heavy Uranium-235 (Fission) BOTH release energy?", "options": ["Mass increases in both", "Both move toward the tightest Binding-Energy-per-Nucleon mountain peak at Iron-56, shedding leftover rest mass via E = Δmc²", "Electrons radiate neutrons", "Iron repels strong forces"], "correct_index": 1, "explanation": "Fe-56 marks maximum nuclear stability (~8.79 MeV/nucleon); both uphill fusion from H and downhill fission from U end up more tightly bound (lighter!)."},
    {"id": "relat-q9", "unit_id": "relat6-standard-model", "question": "Sum of two Up quarks + one Down quark bare Higgs masses is only ~9 MeV, yet a proton weighs 938 MeV/c². Where does ~99% of proton mass live?", "options": ["Inside electron shells", "Confined QCD gluon & kinetic binding energy trapped inside the proton via E/c²!", "Higgs boson direct drag", "Dark matter neutrinos"], "correct_index": 1, "explanation": "QCD flux-tube interaction energy dominates everyday nucleon mass—proving m = E/c² right inside your own atoms."},
    {"id": "relat-q10", "unit_id": "relat6-standard-model", "question": "Why can cosmic-ray muons created 10 km up in Earth's upper atmosphere reach sea-level detectors despite a rest lifetime of only 2.2 microseconds?", "options": ["Muons travel faster than c", "Both SR time dilation (Earth sees slow muon decay) AND length contraction (muon sees a thin <2 km atmosphere)", "Muons bounce on photons", "Weak force turns off in air"], "correct_index": 1, "explanation": "Muons traveling at ~0.99c give a real textbook confirmation of Special Relativity's reciprocal frame perspectives."},
]

RELATIVITY_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "relat-rub-1", "unit_id": "relat2-minkowski-twins", "topic": "Resolving the Twin Paradox Geometrically", "prompt": "Two twins start together; Twin B flies 5 years out at 0.8c and 5 years back. Explain why Twin B returns younger without invoking 'mystery gravity magic'.", "rubric_criteria": ["Notes Twin A stays inside a single inertial straight worldline", "Shows Twin B accelerates to switch outbound/inbound Minkowski frames at turnaround", "Demonstrates that straight inertial paths maximize elapsed proper time in Minkowski geometry (+ simultaneous 'now' plane jump)"], "model_answer": "In Minkowski spacetime (+−−− metric), straight inertial paths maximize proper time—opposite of Euclidean triangles. Because Twin B fires rockets at turnaround to jump from an outbound frame into an inbound frame, their tilted plane of simultaneity sweeps forward across multiple Earth years, guaranteeing Twin B returns genuinely younger."},
    {"id": "relat-rub-2", "unit_id": "relat4-general-relativity", "topic": "GPS Satellite SR vs GR Clock Calibration", "prompt": "Explain quantitatively why GPS satellites at 20,200 km orbit need Einstein's equations daily, comparing Special Relativity and General Relativity effects.", "rubric_criteria": ["High orbital speed (~3.87 km/s) causes SR kinematic clock slowdown (~−7.2 μs/day)", "Higher gravitational potential weakens redshift, speeding GR clocks (~+45.9 μs/day)", "Net ~+38.7 μs/day × c creates ~11.6 km/day navigation error unless corrected"], "model_answer": "A GPS clock ticks ~7.2 μs/day slower from its 3.9 km/s motion (SR) yet ~45.9 μs/day faster sitting high above Earth's gravity well (GR), yielding +38.7 μs/day net drift. Because light moves ~300 meters per microsecond, ignoring relativity would ruin GPS accuracy by >11 km every single day."},
    {"id": "relat-rub-3", "unit_id": "relat1-special-relativity", "topic": "Cosmic-Ray Muons Across Two Frames", "prompt": "How do BOTH an Earth ground physicist AND a fast downward-bound cosmic-ray muon (v = 0.99c, τ₀ = 2.2 μs) explain how the muon survives a 10 km atmospheric dive?", "rubric_criteria": ["Ground frame: time dilation stretches muon lifetime by γ (~7×), letting it clear 10 km before decaying", "Muon frame: time ticks normally (2.2 μs), while Earth's 10 km atmosphere contracts to ~1.4 km", "Both observers agree strictly on the physical detection event at sea level"], "model_answer": "From Earth's view, the muon's internal clock runs ~7× slow (time dilation), stretching its flight path well past 10 km. From the muon's rest frame, its decay timer hits 2.2 μs normally—but Earth's 10 km sky rushes upward length-contracted down to ~1.4 km, arriving cleanly before decay."},
    {"id": "relat-rub-4", "unit_id": "relat5-nuclear-binding", "topic": "Binding Peak Fe-56 Fusion & Fission", "prompt": "Explain how merging hydrogen AND breaking uranium BOTH turn nuclear mass into heat, referencing Iron-56.", "rubric_criteria": ["Defines binding energy per nucleon peak at Fe-56 (~8.79 MeV)", "Fusion climbs uphill from light H/He toward Fe-56, lowering total mass", "Fission splits heavy Coulomb-strained U-235 toward mid-mass nuclei, lowering total mass -> Δmc²"], "model_answer": "Iron-56 sits at the peak of nuclear stability (~8.79 MeV bound per nucleon). Merging tiny protons into helium climbs sharply toward that peak, while splitting bloated U-235 into barium/krypton climbs up from the right side—both resulting in daughter nuclei whose total mass is smaller than the inputs, radiating Δmc² heat."},
    {"id": "relat-rub-5", "unit_id": "relat6-standard-model", "topic": "Origin of Everyday Atomic Mass (Higgs vs Gluons)", "prompt": "Correct the popular misconception that 'the Higgs boson gives protons 99% of their weight', contrasting Higgs Yukawa mass with QCD confinement energy.", "rubric_criteria": ["Notes Higgs field gives bare mass (~9 MeV total) to elementary u/d quarks and electrons", "Identifies confined gluon interaction & relativistic quark kinetic energy as ~99% of nucleon 938 MeV mass", "Applies m = E_binding / c² cleanly"], "model_answer": "While the Higgs field gives fundamental electrons and quarks (~2–5 MeV each for u/d) their baseline rest mass, adding three quarks yields under 10 MeV out of a 938 MeV proton! Almost 99% of nucleon—and therefore human—weight is trapped QCD gluon field & quark kinetic energy obeying Einstein's m = E/c²."},
    {"id": "relat-rub-6", "unit_id": "relat3-energy-momentum", "topic": "Why Photons Have Momentum Without Mass", "prompt": "Using E² = (pc)² + (mc²)², resolve how massless laser light can push solar sails cleanly while still being bounded strictly at speed c.", "rubric_criteria": ["Writes full invariant dispersion E² = (pc)² + (mc²)²", "Substitutes m = 0 giving E = p·c cleanly", "Shows massive objects diverge as γmc² near c whereas zero-mass bosons move purely along null light cones"], "model_answer": "Newton's p = mv breaks near light speed; Einstein's full relation E² = (pc)² + (mc²)² holds universally. Setting m=0 for a photon immediately gives p = E/c—real radiation pressure with zero rest mass—while any particle with m > 0 needs infinite energy (γ→∞) to touch c."},
]

RELATIVITY_SRS_CARDS: list[dict[str, str]] = [
    {"id": "relat-srs-01", "unit_id": "relat1-special-relativity", "topic": "Lorentz Factor γ", "difficulty": "core", "card_type": "formula", "front": "Compute γ cleanly at β = v/c = 0.60 and at β = 0.80.", "back": "At 0.60c: γ = 1 / √(1 − 0.36) = 1/0.8 = 1.25. At 0.80c: γ = 1 / √(1 − 0.64) = 1/0.6 = 1.667!", "hint": "3-4-5 right triangles!", "formula_or_smiles": "γ = 1/√(1 - β²)"},
    {"id": "relat-srs-02", "unit_id": "relat1-special-relativity", "topic": "Moving Clocks Tick Slow", "difficulty": "core", "card_type": "rule", "front": "How does a stationary ground observer compare a passing spaceship's wristwatch rate against Earth clocks?", "back": "Moving clocks run slow by factor 1/γ (coordinate time Δt = γ · proper time Δτ).", "hint": "Proper time Δτ is shortest.", "formula_or_smiles": "Δt = γ Δτ"},
    {"id": "relat-srs-03", "unit_id": "relat1-special-relativity", "topic": "Velocity Addition Limit", "difficulty": "core", "card_type": "formula", "front": "If Ship A cruises right at 0.8c and launches a probe right at 0.8c relative to itself, what is Earth's speed v?", "back": "(0.8 + 0.8) / (1 + 0.64) = 1.60 / 1.64 = 0.9756c — cleanly under 1.00c!", "hint": "Divide by 1 + uv/c².", "formula_or_smiles": "v = (u+w)/(1+uw/c²)"},
    {"id": "relat-srs-04", "unit_id": "relat1-special-relativity", "topic": "Cosmic-Ray Muon Symmetry", "difficulty": "core", "card_type": "concept", "front": "Earth sees fast cosmic muons live longer (time dilation); how does the muon itself reach sea level in 2.2 μs?", "back": "Length contraction squashes Earth's 10 km atmosphere below 2 km from the muon's frame—matching identical survival odds!", "hint": "Dilation <-> Contraction dual.", "formula_or_smiles": "L = L₀ / γ"},
    {"id": "relat-srs-05", "unit_id": "relat2-minkowski-twins", "topic": "Spacetime Interval Invariant", "difficulty": "core", "card_type": "formula", "front": "Write the Minkowski invariant spacetime interval between two events.", "back": "Δs² = (cΔt)² − Δx² — note the crucial MINUS sign that preserves the 45° speed-of-light cone for all frames!", "hint": "Hyperbolic metric.", "formula_or_smiles": "Δs² = (cΔt)² - Δx²"},
    {"id": "relat-srs-06", "unit_id": "relat2-minkowski-twins", "topic": "Tilted Simultaneity Lines", "difficulty": "advanced", "card_type": "concept", "front": "At velocity β = v/c, by what slope does a traveler's x' ('simultaneous now') axis tilt upward on a Minkowski chart?", "back": "Slope Δ(ct)/Δx = β (identical symmetric scissor toward the 45° light cone just like the ct' time axis!).", "hint": "Scissors toward 45°.", "formula_or_smiles": "angle = arctan(β)"},
    {"id": "relat-srs-07", "unit_id": "relat2-minkowski-twins", "topic": "Twin Paradox Asymmetry", "difficulty": "core", "card_type": "distinction", "front": "What cleanly breaks symmetry in the Twin Paradox so only the rocket twin returns younger?", "back": "Turnaround acceleration switches the rocket between outbound & inbound inertial frames—sweeping its 'now' slice forward across years on Earth.", "hint": "Inertial frame jump.", "formula_or_smiles": "Δτ_straight = MAX"},
    {"id": "relat-srs-08", "unit_id": "relat2-minkowski-twins", "topic": "Light Cone Boundary", "difficulty": "core", "card_type": "concept", "front": "Why can two spatially separated events with Δx > cΔt ('Spacelike') flip chronological order between observers?", "back": "Because even photons cannot link them causally, relativity of simultaneity tilts time slices safely without allowing backwards cause-and-effect!", "hint": "Zero causal violation.", "formula_or_smiles": "Δx > cΔt => No Cause"},
    {"id": "relat-srs-09", "unit_id": "relat3-energy-momentum", "topic": "Full Dispersion Relation", "difficulty": "core", "card_type": "formula", "front": "Write the full relativistic equation connecting total energy E, momentum p, and rest mass m.", "back": "E² = (p·c)² + (m·c²)² — Pythagoras in energy space unifying stationary rest mass and massless photons!", "hint": "Triangle with E hypotenuse.", "formula_or_smiles": "E² = (pc)² + (mc²)²"},
    {"id": "relat-srs-10", "unit_id": "relat3-energy-momentum", "topic": "Photon Momentum Formula", "difficulty": "core", "card_type": "formula", "front": "Even with zero rest mass (m = 0), how much momentum does a photon of energy E carry?", "back": "p = E / c = h / λ (driving solar sails and laser cooling cleanly).", "hint": "Set m = 0.", "formula_or_smiles": "p = E / c"},
    {"id": "relat-srs-11", "unit_id": "relat3-energy-momentum", "topic": "Relativistic Kinetic Energy", "difficulty": "core", "card_type": "formula", "front": "Exact relativistic kinetic energy K of a particle at Lorentz factor γ?", "back": "K = (γ − 1) m c² — smoothly reducing to ½mv² when v ≪ c, yet diverging to infinity as v → c!", "hint": "Total minus rest.", "formula_or_smiles": "K = (γ - 1)mc²"},
    {"id": "relat-srs-12", "unit_id": "relat3-energy-momentum", "topic": "Rest Energy Conversion Scale", "difficulty": "core", "card_type": "concept", "front": "How much energy sits inside 1 single kilogram of matter via E = mc²?", "back": "c² ≈ 9 × 10¹⁶ Joules (~21 megatons TNT — why tiny gram mass defects power cities & stars).", "hint": "c² ~ 9e16 J/kg.", "formula_or_smiles": "E = m · 9e16 J/kg"},
    {"id": "relat-srs-13", "unit_id": "relat4-general-relativity", "topic": "Equivalence Principle", "difficulty": "core", "card_type": "concept", "front": "State Einstein's 'Happiest Thought' (Equivalence Principle) inside a windowless elevator.", "back": "A sealed elevator hovering in 1g gravity is locally indistinguishable from accelerating at 9.81 m/s² in empty deep space—forcing gravity to bend light horizontally!", "hint": "Elevator + laser beam.", "formula_or_smiles": "Gravity_local = Accel"},
    {"id": "relat-srs-14", "unit_id": "relat4-general-relativity", "topic": "GPS Satellite Net Drift", "difficulty": "core", "card_type": "formula", "front": "What are the SR speed effect and GR gravity effect on 20,200 km GPS satellite clocks daily?", "back": "SR speed slows by −7.2 μs/day; weaker GR gravity speeds up by +45.9 μs/day -> NET +38.7 μs/day (~11.6 km/day map drift without fix!).", "hint": "GR wins 6-to-1 over SR.", "formula_or_smiles": "+45.9 - 7.2 = +38.7 μs/d"},
    {"id": "relat-srs-15", "unit_id": "relat4-general-relativity", "topic": "Schwarzschild Horizon Formula", "difficulty": "core", "card_type": "formula", "front": "At what critical compression radius R_s does escape velocity reach light speed c?", "back": "R_s = 2 G M / c² (~2.95 km per Solar Mass, or ~9 mm if you crushed the entire Earth!).", "hint": "2GM / c².", "formula_or_smiles": "R_s = 2GM / c²"},
    {"id": "relat-srs-16", "unit_id": "relat4-general-relativity", "topic": "Eddington Solar Deflection", "difficulty": "stretch", "card_type": "concept", "front": "How much did GR predict starlight grazing the Sun bends vs naive Newtonian corpuscle gravity?", "back": "1.75 arcseconds—EXACTLY 2× the naive Newtonian value (0.875\"), due to combined spatial curvature + time-dilation refraction!", "hint": "Double Newtonian deflection.", "formula_or_smiles": "α = 4GM / (c² b)"},
    {"id": "relat-srs-17", "unit_id": "relat5-nuclear-binding", "topic": "Iron-56 Peak Significance", "difficulty": "core", "card_type": "concept", "front": "Why does Iron-56 (~8.79 MeV/nucleon) act as the universal end-station of normal stellar fusion?", "back": "Fe-56 is the most tightly bound nucleus; fusing anything heavier into super-iron ABSORBS energy instead of releasing it—triggering core-collapse supernovae!", "hint": "Top of binding mountain.", "formula_or_smiles": "Peak = Fe-56 (8.79 MeV)"},
    {"id": "relat-srs-18", "unit_id": "relat5-nuclear-binding", "topic": "Mass Defect Paradox", "difficulty": "core", "card_type": "concept", "front": "Weigh 2 separate protons + 2 neutrons vs 1 assembled Helium-4 nucleus. Which weighs MORE?", "back": "The 4 separate nucleons weigh ~0.7% MORE! Helium-4 shed ~28.3 MeV / c² of binding energy upon assembling.", "hint": "Tighter bond = lighter scale!", "formula_or_smiles": "m(He-4) < 2m_p + 2m_n"},
    {"id": "relat-srs-19", "unit_id": "relat5-nuclear-binding", "topic": "Memoryless Half-Life", "difficulty": "core", "card_type": "rule", "front": "After 3 half-lives (t = 3 · t₁/₂), what fraction of an original radioactive sample remains undecayed?", "back": "(1/2)³ = 1/8 = 12.5% (and surviving atoms have zero 'age fatigue').", "hint": "(1/2)^(t/t_half).", "formula_or_smiles": "N(t) = N₀ (1/2)^(t/T)"},
    {"id": "relat-srs-20", "unit_id": "relat5-nuclear-binding", "topic": "Hoyle Carbon-12 Resonance", "difficulty": "stretch", "card_type": "concept", "front": "Why did Fred Hoyle predict an exact 7.65 MeV energy resonance inside Carbon-12 before labs saw it?", "back": "Without a resonance bridge, three Helium-4 nuclei colliding in stars would barely ever fuse into Carbon-12, leaving the universe sterile!", "hint": "Triple-alpha bridge.", "formula_or_smiles": "3 He-4 -> C-12*"},
    {"id": "relat-srs-21", "unit_id": "relat6-standard-model", "topic": "Where Proton Mass Lives", "difficulty": "core", "card_type": "distinction", "front": "What percentage of a proton's 938 MeV/c² mass comes from Higgs-coupled bare quark weights vs confined QCD gluons?", "back": "~1% from bare u/u/d quark masses (~9 MeV total); ~99% from confined QCD gluon & kinetic interaction energy E/c²!", "hint": "Energy = inertia!", "formula_or_smiles": "99% QCD Gluon E/c²"},
    {"id": "relat-srs-22", "unit_id": "relat6-standard-model", "topic": "Quark Confinement", "difficulty": "core", "card_type": "concept", "front": "What happens if you try yanking two quarks apart inside a proton with a particle collider?", "back": "QCD color tension stays constant with distance until energy stored in the string snaps into a brand-new quark–antiquark meson pair—never an isolated free quark!", "hint": "String snaps into pairs.", "formula_or_smiles": "Zero Free Quarks"},
    {"id": "relat-srs-23", "unit_id": "relat6-standard-model", "topic": "Weak W± Boson Role", "difficulty": "core", "card_type": "concept", "front": "Which gauge boson alone can transmute a Proton's Up quark into a Down quark (fueling solar p-p fusion & beta decay)?", "back": "The charged weak W± boson (~80.4 GeV)—its massive size limits weak force range cleanly so the Sun burns slowly over billions of years.", "hint": "Changes quark flavor.", "formula_or_smiles": "u -> d + e⁺ + ν_e"},
    {"id": "relat-srs-24", "unit_id": "relat6-standard-model", "topic": "Fermions vs Bosons", "difficulty": "core", "card_type": "distinction", "front": "Contrast Standard Model Fermions (spin 1/2) vs Bosons (spin 0 or 1).", "back": "Fermions (6 quarks, 6 leptons) obey Pauli exclusion to form rigid matter structures; Bosons (γ, g, W/Z, Higgs) pile freely into coherent force fields.", "hint": "Matter bricks vs Force glue.", "formula_or_smiles": "Spin 1/2 vs 0,1"},
]

RELATIVITY_GLOSSARY: list[dict[str, str]] = [
    {"term": "Lorentz Factor (γ)", "category": "Special Relativity", "intuition": "Multiplier 1/√(1−β²) scaling time dilation, length contraction, and relativistic momentum cleanly near speed c."},
    {"term": "Proper Time (τ)", "category": "Special Relativity", "intuition": "Elapsed clock ticks measured strictly by the clock traveling directly between two events along its own worldline."},
    {"term": "Length Contraction", "category": "Special Relativity", "intuition": "Spatial shortening L₀/γ strictly along velocity direction; explains why cosmic muons clear our atmosphere cleanly."},
    {"term": "Minkowski Interval", "category": "Spacetime", "intuition": "Hyperbolic spacetime invariant (cΔt)² − Δx² agreed on by every inertial observer regardless of speed."},
    {"term": "Light Cone", "category": "Spacetime", "intuition": "45° photon envelope dividing spacetime into causally reachable Future/Past versus causally disconnected Elsewhere."},
    {"term": "Twin Paradox", "category": "Spacetime", "intuition": "Why an accelerating space traveler returns younger: jumping frames tilts simultaneity slices forward across Earth years."},
    {"term": "Dispersion E²=(pc)²+(mc²)²", "category": "Relativistic Energy", "intuition": "Full Pythagorean relativistic law unifying massless photons (E = pc) and stationary mass (E = mc²)."},
    {"term": "Equivalence Principle", "category": "General Relativity", "intuition": "Einstein's insight that local uniform gravity feels identical to rocket acceleration—forcing gravity to bend light."},
    {"term": "Geodesic", "category": "General Relativity", "intuition": "Straightest possible path through curved 4D spacetime followed effortlessly by orbiting planets and starlight."},
    {"term": "GPS Clock Offset (+38.7 μs/d)", "category": "Applied GR/SR", "intuition": "Real daily drift (+45.9 GR height speedup minus −7.2 SR speed slowdown) corrected inside navigation software continuously."},
    {"term": "Schwarzschild Radius", "category": "General Relativity", "intuition": "Critical horizon radius 2GM/c² where spacetime light cones tip inward completely into a black hole."},
    {"term": "Gravitational Lensing", "category": "General Relativity", "intuition": "Deflection angle α = 4GM/(c²b) bending background star and galaxy images cleanly around foreground mass."},
    {"term": "Binding Energy Peak (Fe-56)", "category": "Nuclear Physics", "intuition": "Iron-56 holds ~8.79 MeV/nucleon maximum stability—energy source of both light fusion and heavy fission."},
    {"term": "Mass Defect (Δm)", "category": "Nuclear Physics", "intuition": "Tiny weight difference between loose protons/neutrons and bound nuclei released directly as E = Δmc²."},
    {"term": "Quark Confinement", "category": "Standard Model", "intuition": "QCD gluon flux keeps quarks locked inside protons/mesons; pulling harder creates fresh quark pairs instead of isolated quarks."},
    {"term": "Lepton", "category": "Standard Model", "intuition": "Electroweak spin-1/2 matter particles ignoring strong QCD glue (electron, muon, tau & three neutrinos)."},
    {"term": "Gauge Boson", "category": "Standard Model", "intuition": "Spin-1 force carrier quanta (photon γ, gluon g, weak W± and Z⁰) mediating fundamental couplings."},
    {"term": "Higgs Mechanism", "category": "Standard Model", "intuition": "Background scalar condensate slowing W/Z bosons & fermions into rest mass while leaving photons massless."},
]

RELATIVITY_THINKERS: list[dict[str, str]] = [
    {"id": "einstein", "name": "Albert Einstein", "era": "1879–1955", "tradition": "Special & General Relativity", "core_idea": "Derived time dilation, E=mc², and spacetime curvature gravity purely from light-speed invariance & equivalence."},
    {"id": "minkowski", "name": "Hermann Minkowski", "era": "1864–1909", "tradition": "Spacetime Geometry", "core_idea": "Fused space and time into a single 4D hyperbolic manifold with invariant interval s² and light cones."},
    {"id": "lorentz", "name": "Hendrik Lorentz", "era": "1853–1928", "tradition": "Lorentz Transformations", "core_idea": "Found exact coordinate transforms keeping Maxwell's equations invariant across moving frames."},
    {"id": "noether", "name": "Emmy Noether", "era": "1882–1935", "tradition": "Symmetry & Conservation", "core_idea": "Proved every continuous spacetime symmetry creates a conservation law (time -> energy, space -> momentum)."},
    {"id": "schwarzschild", "name": "Karl Schwarzschild", "era": "1873–1916", "tradition": "Exact GR Solutions", "core_idea": "Solved Einstein's field equations from WWI trenches, revealing event horizons and light-bending radii."},
    {"id": "eddington", "name": "Arthur Eddington", "era": "1882–1944", "tradition": "Observational GR & Stars", "core_idea": "Confirmed GR starlight bending in 1919 eclipse and deduced hydrogen fusion powers stellar cores."},
    {"id": "meitner", "name": "Lise Meitner", "era": "1878–1968", "tradition": "Nuclear Fission", "core_idea": "Explained Hahn–Strassmann uranium splitting quantitatively via liquid-drop Coulomb instability & E = Δmc²."},
    {"id": "bethe", "name": "Hans Bethe", "era": "1906–2005", "tradition": "Stellar Nucleosynthesis", "core_idea": "Worked out both proton–proton chain and CNO cycles keeping main-sequence stars shining."},
    {"id": "gellmann", "name": "Murray Gell-Mann", "era": "1929–2019", "tradition": "Quarks & QCD", "core_idea": "Organized the particle zoo into the Eightfold Way & proposed quarks bound by gluons."},
    {"id": "higgs", "name": "Peter Higgs", "era": "1929–2024", "tradition": "Electroweak Symmetry Breaking", "core_idea": "Predicted the scalar mass field whose quantum excitation (125.1 GeV Higgs boson) CERN confirmed in 2012."},
]

RELATIVITY_EXPERIMENTS: list[dict[str, str]] = [
    {"name": "Michelson–Morley Interferometer (1887)", "breakthrough": "Sensitive light-splitting mirrors showed zero seasonal 'ether wind', forcing speed c invariant in every direction."},
    {"name": "Eddington 1919 Solar Eclipse", "breakthrough": "Photographed Hyades stars shifting 1.75\" around the eclipsed Sun—making Einstein world-famous overnight."},
    {"name": "Rossi–Hall Mt. Washington Muons (1941)", "breakthrough": "Counted fast atmospheric muons surviving mountain descent far past 2.2 μs—first direct time-dilation measurement."},
    {"name": "Hafele–Keating Jet Clocks (1971)", "breakthrough": "Flew cesium atomic clocks east vs west on commercial airliners, confirming SR & GR nanoseconds cleanly."},
    {"name": "LIGO Gravitational Waves (2015)", "breakthrough": "Measured 10⁻¹⁸ m spacetime ripples from colliding black holes 1.3 billion light-years away."},
    {"name": "ATLAS & CMS Higgs Discovery (2012)", "breakthrough": "Completed the Standard Model at CERN by spotting the 125.1 GeV scalar boson diphoton & ZZ decay resonance."},
]

RELATIVITY_LIBRARY: list[dict[str, str]] = [
    {"title": "Spacetime Physics", "author": "Edwin F. Taylor & John Archibald Wheeler", "category": "Classic Textbook", "why": "Visual parables & spacetime interval mastery requiring little beyond high-school algebra."},
    {"title": "Relativity: The Special and the General Theory", "author": "Albert Einstein (1916)", "category": "Primary Source", "why": "Einstein's own train, lightning, and elevator intuition written for curious readers."},
    {"title": "A Most Incomprehensible Thing", "author": "Peter Collier", "category": "Self-Study Math", "why": "Gentle self-contained ladder from basic derivatives up through GR curvature & black holes."},
    {"title": "Black Holes & Time Warps", "author": "Kip S. Thorne", "category": "Astrophysics Narrative", "why": "Behind-the-scenes story of horizons, gravitational waves, and LIGO from a Nobel laureate."},
    {"title": "QED / Character of Physical Law", "author": "Richard P. Feynman", "category": "Conceptual Gem", "why": "Explains Noether symmetries, quantum amplitudes, and Standard Model interactions without fluff."},
    {"title": "Deep Down Things", "author": "Bruce A. Schumm", "category": "Particle Physics", "why": "Rare readable intuition for gauge symmetries, SU(3) color, weak mixing & the Higgs."},
    {"title": "The Theory of Everything Else / Cosmic Landscape", "author": "Sean Carroll (Spacetime & Geometry)", "category": "Modern Relativity", "why": "Deep conceptual & geometric intuition for Minkowski metrics, curvature, and cosmic horizons."},
    {"title": "Wait, It Doesn't Add Up? Mass & QCD", "author": "Frank Wilczek (The Lightness of Being)", "category": "Modern QCD", "why": "Reveals why 99% of your body weight comes from pure gluon energy inside weightless-looking vacuum fields."},
    {"title": "Lise Meitner: A Life in Physics", "author": "Ruth Lewin Sime", "category": "History of Science", "why": "Tracks how nuclear mass defect and liquid-drop physics unlocked E = Δmc² fission cleanly."},
    {"title": "A Student's Guide to Atomic & Nuclear Physics", "author": "Harry Mark", "category": "Quick Guide", "why": "Crisp overview bridging binding energy curves straight into fission, fusion & decay timers."},
]


def get_full_relativity_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "relativity",
        "title": "Relativity, Spacetime & Particle Physics",
        "subtitle": "Minkowski Cones, Twin Paradox, GPS Clock Drift, Lensing, Fe-56 Binding & the Standard Model",
        "units": RELATIVITY_UNITS,
        "labs": RELATIVITY_LABS,
        "quiz_questions": RELATIVITY_QUIZ_QUESTIONS,
        "rubric_challenges": RELATIVITY_RUBRIC_CHALLENGES,
        "srs_cards": RELATIVITY_SRS_CARDS,
        "glossary": RELATIVITY_GLOSSARY,
        "thinkers": RELATIVITY_THINKERS,
        "experiments": RELATIVITY_EXPERIMENTS,
        "library": RELATIVITY_LIBRARY,
        "binding_curve": BINDING_CURVE,
        "reactions": list(NUCLEAR_REACTIONS.values()),
        "standard_model": STANDARD_MODEL_PARTICLES,
    }
