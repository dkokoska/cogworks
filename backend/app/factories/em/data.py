"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Electromagnetism, Circuits & Optics."""

from __future__ import annotations

from typing import Any

EM_UNITS: list[dict[str, Any]] = [
    {
        "id": "em1-electrostatics",
        "code": "Unit 1",
        "title": "Coulomb Fields, Dipoles & Potential Hills",
        "subtitle": "Inverse-Square Vector Fields, Field Lines vs. Equipotential Contours",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Map 2D electric vector fields around dipoles and like-charge pairs, linking electric field force E = F/q directly to voltage elevation hills V.",
        "key_concepts": ["Coulomb 1/r²", "Dipole Cancellation", "Equipotential Lines", "Superposition", "Electric Potential V"],
    },
    {
        "id": "em2-gauss-potential",
        "code": "Unit 2",
        "title": "Gauss's Law, Shielding & Capacitance",
        "subtitle": "Closed Flux Φ_E = Q_enc/ε₀, Faraday Cages & Parallel-Plate Energy",
        "duration_min": 22,
        "accent": "#06b6d4",
        "description": "See why closed surface flux counts strictly ENCLOSED charge regardless of shape, why charges cling to Faraday cage exteriors, and how capacitors store E-field energy.",
        "key_concepts": ["Gauss's Law Φ = Q/ε₀", "Faraday Shielding", "Parallel Plate E = σ/ε₀", "Capacitor U = ½CV²", "Dielectrics"],
    },
    {
        "id": "em3-circuits-rc",
        "code": "Unit 3",
        "title": "Ohm, Kirchhoff, RC Timing & RLC Resonance",
        "subtitle": "Loop Voltage Sums, τ = RC Exponentials & Inductive-Capacitive Canceling",
        "duration_min": 24,
        "accent": "#10b981",
        "description": "Solve series vs parallel current dividers cleanly, time exponential RC charging clocks, and tune RLC circuits onto resonant radio frequency f₀ = 1/(2π√LC).",
        "key_concepts": ["Kirchhoff Loop/Node Laws", "Series vs Parallel", "Time Constant τ = RC", "Impedance Z", "RLC Resonance f₀"],
    },
    {
        "id": "em4-magnetism-faraday",
        "code": "Unit 4",
        "title": "Magnetism, Lorentz Force & Faraday Induction",
        "subtitle": "Why Moving Charges Twist, Φ_B = NBA cos θ, Lenz's Opposition & Transformers",
        "duration_min": 24,
        "accent": "#818cf8",
        "description": "Trace perpendicular Lorentz forces q(v × B), see why spinning generators peak when magnetic flux crosses zero, and feel Lenz's eddy-current braking drag.",
        "key_concepts": ["Lorentz q(v × B)", "Ampère Loops", "Faraday EMF = −dΦ/dt", "Lenz's Law", "Step-Up Transformers"],
    },
    {
        "id": "em5-maxwell-waves",
        "code": "Unit 5",
        "title": "Maxwell's Synthesis & Electromagnetic Light",
        "subtitle": "Displacement Current, Self-Propagating E ⊥ B Waves & Speed c = 1/√(μ₀ε₀)",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": "Discover how Maxwell's single symmetry patch inside empty space turned electricity and magnetism into light traveling strictly at speed c.",
        "key_concepts": ["Displacement Current", "Maxwell's 4 Equations", "E ⊥ B Transverse Wave", "Speed c = 1/√(μ₀ε₀)", "EM Spectrum"],
    },
    {
        "id": "em6-optics",
        "code": "Unit 6",
        "title": "Ray & Wave Optics: Snell, Fiber TIR, Lenses & Thin Films",
        "subtitle": "Refraction, Critical Angles, Focal Magnification & Quarter-Wave Coatings",
        "duration_min": 24,
        "accent": "#ec4899",
        "description": "Bounce light through Snell boundaries into Total Internal Reflection, form real vs virtual lens images, and use wave interference to cancel glare on eyeglasses.",
        "key_concepts": ["Snell's Law n₁sinθ₁ = n₂sinθ₂", "Total Internal Reflection", "Thin Lens 1/f", "Quarter-Wave AR Film", "Polarization"],
    },
]

EM_LABS: list[dict[str, Any]] = [
    {
        "id": "emlab-1-fields",
        "unit_id": "em1-electrostatics",
        "title": "Lab 1 · Paint Dipoles & Zero-Flux Gauss Balances",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Contrast dipole attraction loops with like-charge dead zones and verify Gauss enclosed flux.",
        "steps": [
            {"id": "em1-s1", "title": "Inspect Dipole Field Geometry (+4 / −4 μC)", "instruction": "Open Electric Field Sandbox on Dipole preset and inspect vector arrows arcing cleanly out of +q1 into −q2.", "intuition": "Total enclosed dipole charge equals zero so far-field intensity drops faster (1/r³) than a single point charge.", "takeaway": "Equal opposite charges cancel distant net Gauss flux.", "action": {"tab": "field-lab", "preset": "dipole"}},
            {"id": "em1-s2", "title": "Spot the Dead-Zone Null Between Like Charges", "instruction": "Switch to Like-Charge Repulsion (+4 / +4 μC) and probe (0, 0) center point.", "intuition": "Midway between equal charges, opposing electric vectors cancel cleanly to E = 0 even though Voltage V stays high!", "takeaway": "Zero electric field E does NOT require zero electric potential V.", "action": {"tab": "field-lab", "preset": "like_repel"}},
            {"id": "em1-s3", "title": "Unbalance Charges to Watch Gauss Flux Spike", "instruction": "Adjust q₁ to +6 μC and q₂ to −1 μC and inspect Gauss flux Φ_E.", "intuition": "Net enclosed charge +5 μC leaves un-canceled field lines piercing outward everywhere.", "takeaway": "Gauss flux depends solely on total Q_enclosed inside any boundary.", "action": {"tab": "field-lab", "preset": "custom"}},
        ],
    },
    {
        "id": "emlab-2-gauss",
        "unit_id": "em2-gauss-potential",
        "title": "Lab 2 · Faraday Shielding & Test Probe Forces",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Move a test probe across steep vs flat potential contours and connect Gauss flux to shielding.",
        "steps": [
            {"id": "em2-s1", "title": "Sweep Probe Across Dipole Midplane", "instruction": "Set Test Probe X=0, Y=1.5 and check potential V vs field vector magnitude.", "intuition": "Along the perpendicular bisector of an equal dipole, V cancels strictly to 0 V while E points purely sideways!", "takeaway": "Electric field points perpendicular to equipotential contours.", "action": {"tab": "field-lab", "preset": "dipole"}},
            {"id": "em2-s2", "title": "Lock Gauss Shielding Intuition", "instruction": "Check Atlas -> Thinkers & Experiments on Faraday's Ice Pail and Cage.", "intuition": "Free metal electrons rearrange instantly until internal E = 0, shielding electronics inside cars or server racks.", "takeaway": "Conductor interiors carry zero static charge or net E-field.", "action": {"tab": "atlas", "atlasSection": "experiments"}},
            {"id": "em2-s3", "title": "Verify Gauss Problems in Drills", "instruction": "Complete Unit 2 questions in Proving Grounds.", "intuition": "Gaussian symmetry collapses brutal 3D integrals into one-line surface area divides.", "takeaway": "Pick spheres, cylinders, or pillboxes matching the symmetry.", "action": {"tab": "drills", "unitId": "em2-gauss-potential"}},
        ],
    },
    {
        "id": "emlab-3-circuits",
        "unit_id": "em3-circuits-rc",
        "title": "Lab 3 · RC Timing Clocks & RLC Resonance",
        "difficulty": "Core",
        "duration_min": 11,
        "goal": "Compare series vs parallel impedance, measure τ = RC charging, and hit RLC f₀ resonance.",
        "steps": [
            {"id": "em3-s1", "title": "Switch Series to Parallel Loop", "instruction": "In Circuits & Faraday Lab, toggle Parallel topology with R₁=10 Ω, R₂=20 Ω.", "intuition": "Opening a second parallel highway drops equivalent resistance below the SMALLEST resistor (6.67 Ω)!", "takeaway": "Adding parallel loads increases total current draw from the source.", "action": {"tab": "circuit-lab", "circuitMode": "circuit_rc"}},
            {"id": "em3-s2", "title": "Watch Exponential 1τ = 63.2% Charging", "instruction": "Double Capacitance μF and watch time constant τ (ms) double on the RC curve.", "intuition": "As capacitor voltage builds, the voltage gap pushing fresh current shrinks—yielding a decaying exponential.", "takeaway": "τ = R_eq × C sets timing across chip clocks and audio filters.", "action": {"tab": "circuit-lab", "circuitMode": "circuit_rc"}},
            {"id": "em3-s3", "title": "Match Driving Frequency to f₀", "instruction": "Read RLC resonant frequency f₀ and tune Frequency Hz toward f₀ to watch X_L and X_C cancel!", "intuition": "Inductive lag and capacitive lead cancel 180° out of phase cleanly at resonance, leaving pure resistance R.", "takeaway": "Radio tuners lock onto stations by matching f = 1/(2π√LC).", "action": {"tab": "circuit-lab", "circuitMode": "circuit_rc"}},
        ],
    },
    {
        "id": "emlab-4-faraday",
        "unit_id": "em4-magnetism-faraday",
        "title": "Lab 4 · Spinning-Coil Generator & Lenz Opposition",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "See why induced AC EMF leads magnetic flux by 90° and scales with RPM and turns N.",
        "steps": [
            {"id": "em4-s1", "title": "Inspect 90° Phase Shift Between Flux & EMF", "instruction": "Switch Circuits Lab to Faraday Generator mode and compare Flux Φ (sky) vs EMF (amber).", "intuition": "When the loop faces dead-on (maximum Φ), flux momentarily stops changing so voltage hits ZERO—EMF spikes as the coil sweeps flat!", "takeaway": "Voltage tracks the slope −dΦ/dt, not raw flux level.", "action": {"tab": "circuit-lab", "circuitMode": "faraday"}},
            {"id": "em4-s2", "title": "Double RPM to Confirm Linear Voltage & Frequency", "instruction": "Raise RPM from 1,500 to 3,000 RPM and inspect Peak EMF and Hz readouts.", "intuition": "Faster spinning sweeps the same flux in half the time—doubling both AC frequency AND peak voltage.", "takeaway": "Grid turbines spin at tightly locked angular speeds for 50/60 Hz stability.", "action": {"tab": "circuit-lab", "circuitMode": "faraday"}},
            {"id": "em4-s3", "title": "Explore Magnetic Braking & Thinkers", "instruction": "Inspect Faraday & Maxwell profiles in Atlas -> Thinkers.", "intuition": "Lenz's minus sign ensures induced currents ALWAYS push back against motion, conserving energy cleanly.", "takeaway": "Free electrical power is impossible because induced fields brake the turbine.", "action": {"tab": "atlas", "atlasSection": "thinkers"}},
        ],
    },
    {
        "id": "emlab-5-maxwell",
        "unit_id": "em5-maxwell-waves",
        "title": "Lab 5 · Maxwell's Displacement Symmetry & Light Speed c",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Trace how changing E-fields induce B-fields inside vacuum so light propagates self-sufficiently.",
        "steps": [
            {"id": "em5-s1", "title": "Read Codex Ch. 5 on Displacement Current", "instruction": "Open Codex Ch. 5 to inspect why Ampère's Law broke inside charging capacitor gaps.", "intuition": "Without Maxwell's ε₀ dΦ_E/dt term, no loop current bridges empty space between capacitor plates!", "takeaway": "Changing electric flux acts just like real current to twist magnetic loops.", "action": {"tab": "codex", "codexUnitId": "em5-maxwell-waves"}},
            {"id": "em5-s2", "title": "Connect n = c / v Material Slowdown", "instruction": "Inspect high-index diamond (n=2.42) vs air (n=1.00) in Optics Bench -> Snell mode.", "intuition": "Dense electron clouds re-radiate out of phase, lowering effective wave speed v = c / n cleanly.", "takeaway": "Refractive index n is literally the slowdown factor of light in matter.", "action": {"tab": "optics-lab", "opticsMode": "snell"}},
            {"id": "em5-s3", "title": "Test Maxwell Questions in Drills", "instruction": "Solve Unit 5 quiz items in Proving Grounds.", "intuition": "c = 1/√(μ₀ε₀) uses purely lab electricity & magnetism constants—proving optics IS electromagnetism.", "takeaway": "All EM radiation shares one universal vacuum speed c.", "action": {"tab": "drills", "unitId": "em5-maxwell-waves"}},
        ],
    },
    {
        "id": "emlab-6-optics",
        "unit_id": "em6-optics",
        "title": "Lab 6 · Fiber-Optic TIR, Lenses & Anti-Glare Films",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Trigger Total Internal Reflection, flip real/virtual lens images, and design anti-reflective film thickness.",
        "steps": [
            {"id": "em6-s1", "title": "Trap Light Inside Glass Fiber (TIR)", "instruction": "Set n₁=1.50 (Glass) -> n₂=1.00 (Air) in Optics Bench and push Incident Angle past 42°.", "intuition": "Once Snell's equation asks sin θ₂ > 1, ZERO light escapes—it bounces at ~100% reflection down miles of fiber!", "takeaway": "Fiber-optic cables exploit Total Internal Reflection above the critical angle.", "action": {"tab": "optics-lab", "opticsMode": "snell"}},
            {"id": "em6-s2", "title": "Cross Focal Point f in Thin-Lens Mode", "instruction": "Switch to Thin Lens (f = 15 cm) and pull Object Distance d_o from 25 cm inward to 10 cm.", "intuition": "Outside f, rays converge into an inverted real image; inside f, diverging rays trace back into an upright giant virtual image!", "takeaway": "Camera vs magnifying glass depends strictly on whether d_o > f or d_o < f.", "action": {"tab": "optics-lab", "opticsMode": "lens"}},
            {"id": "em6-s3", "title": "Tune Quarter-Wave Anti-Reflective Film", "instruction": "Switch to Thin Film mode and set Film Thickness near 100 nm at n_film = 1.38.", "intuition": "Front and back wave reflections shift half a wavelength (180°) apart and cancel green glare by destructive interference.", "takeaway": "Eyeglass and camera coatings weaponize wave interference to boost transmission.", "action": {"tab": "optics-lab", "opticsMode": "thin_film"}},
        ],
    },
]

EM_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "em-q1", "unit_id": "em1-electrostatics", "question": "Along the perpendicular midline strictly halfway between an equal +q and -q dipole, what holds true?", "options": ["Both V and E equal zero", "Voltage V = 0 V, while Electric Field E points sideways toward -q", "Field E = 0 while V stays positive", "Force pushes radially away from both charges"], "correct_index": 1, "explanation": "Equal distances yield opposite +kq/r and -kq/r potentials canceling V=0, while horizontal field arrows add cleanly from + toward -."},
    {"id": "em-q2", "unit_id": "em2-gauss-potential", "question": "You double the radius of an imaginary spherical Gaussian surface surrounding a single fixed +5 μC charge. Total electric flux Φ_E:", "options": ["Drops by 4× (1/r²)", "Stays completely unchanged (Q_enc / ε₀)", "Doubles linearly", "Drops to zero"], "correct_index": 1, "explanation": "Field drops as 1/r² while surface area grows as r², canceling identically to keep total flux Φ_E = Q_enc / ε₀ invariant."},
    {"id": "em-q3", "unit_id": "em2-gauss-potential", "question": "Why does sitting inside a closed metal Faraday cage protect sensitive electronics from external static lightning bolts?", "options": ["Metal absorbs infinite voltage forever", "Conductive free electrons shift instantly until interior E = 0 everywhere inside", "Air inside turns magnetic", "Protons neutralize photons"], "correct_index": 1, "explanation": "Mobile electrons rearrange on the outer conductor skin to exactly cancel the external E-field inside the cavity."},
    {"id": "em-q4", "unit_id": "em3-circuits-rc", "question": "Compare connecting a 10 Ω and 20 Ω resistor in Parallel vs Series across a 12 V battery:", "options": ["Parallel has lower equivalent resistance (~6.67 Ω) and draws MORE current", "Parallel has 30 Ω resistance and draws less current", "Series draws more current", "Power dissipated is identical in both"], "correct_index": 0, "explanation": "Parallel paths offer multiple simultaneous routes, reducing R_eq below the smallest branch resistor."},
    {"id": "em-q5", "unit_id": "em3-circuits-rc", "question": "In a series RLC circuit tuned to resonance f₀ = 1 / (2π√LC), total impedance Z reaches its minimum equal to R because:", "options": ["Inductance becomes zero Ohms", "Inductive reactance X_L exactly cancels capacitive reactance X_C (180° out of phase)", "Resistance turns negative", "Current stops flowing cleanly"], "correct_index": 1, "explanation": "Capacitor and inductor voltages swing oppositely; at resonance f₀ they cancel cleanly, leaving pure ohmic R."},
    {"id": "em-q6", "unit_id": "em4-magnetism-faraday", "question": "A spinning AC generator coil passes through the orientation where magnetic flux Φ_B through the loop is at its MAXIMUM peak. What is instantaneous induced EMF?", "options": ["Maximum voltage peak", "Zero! Because the derivative dΦ_B/dt crosses zero at the top of a cosine peak", "Half of peak RMS", "Negative infinity"], "correct_index": 1, "explanation": "Faraday's Law EMF = −dΦ/dt responds to the rate of change of flux—fastest when Φ(t) crosses zero with steepest slope."},
    {"id": "em-q7", "unit_id": "em4-magnetism-faraday", "question": "Why does dropping a strong neodymium magnet down a thick non-magnetic copper pipe make it drift slowly like molasses?", "options": ["Copper is weakly ferromagnetic", "Changing flux induces swirling eddy currents whose magnetic fields oppose the fall (Lenz's Law)", "Air pressure traps the magnet", "Copper cools the magnet below zero"], "correct_index": 1, "explanation": "Lenz's Law forces eddy loops to brake any flux change—turning gravitational potential cleanly into warm copper."},
    {"id": "em-q8", "unit_id": "em5-maxwell-waves", "question": "What critical missing piece did James Clerk Maxwell add to Ampère's Law so electricity & magnetism could sustain light waves in empty vacuum?", "options": ["Friction drag", "Displacement current ε₀(dΦ_E/dt): changing electric flux generates curling magnetic fields even with zero moving charges", "Gravity coupling", "Discrete photon mass"], "correct_index": 1, "explanation": "Without displacement current, changing E-fields couldn't generate B-fields in vacuum and electromagnetic waves could never travel."},
    {"id": "em-q9", "unit_id": "em6-optics", "question": "Fiber-optic cables carry internet pulses across curved undersea glass fibers without leaking photons sideways because:", "options": ["Mirrors line every micrometer by hand", "Light inside dense glass hits lower-index cladding past critical angle θ_c, triggering Total Internal Reflection", "Gravity bends light inward", "Lasers avoid walls automatically"], "correct_index": 1, "explanation": "When n₁ > n₂ and incident angle exceeds arcsin(n₂/n₁), Snell's law yields zero refracted ray—100% reflection keeps light trapped."},
    {"id": "em-q10", "unit_id": "em6-optics", "question": "Place an object 10 cm in front of a converging lens of focal length f = 15 cm. What kind of image forms?", "options": ["Real, inverted & shrunk", "Virtual, upright & magnified (magnifying glass)", "No image exists", "Inverted at infinity"], "correct_index": 1, "explanation": "Since d_o < f, 1/d_i = 1/15 − 1/10 = −1/30 -> d_i = −30 cm (virtual, upright, +3× magnified)."},
]

EM_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "em-rub-1", "unit_id": "em2-gauss-potential", "topic": "Gauss Symmetry & Faraday Shielding", "prompt": "Explain why spherical electric flux stays invariant if you triple the balloon radius around a charge, and how that links to metal shielding.", "rubric_criteria": ["States Gauss's Law Φ_E = Q_enc / ε₀", "Notes 1/r² field decay cancels r² sphere area growth", "Explains interior conductors force E=0 everywhere inside"], "model_answer": "Gauss's Law equates closed flux to enclosed charge over ε₀. Tripling radius cuts E by 9× while expanding surface area 9× cleanly. In conductors, mobile electrons flow until internal E=0, trapping electric lines strictly outside Faraday cages."},
    {"id": "em-rub-2", "unit_id": "em3-circuits-rc", "topic": "Parallel Loads, RC τ & Resonance", "prompt": "Contrast why plugging extra appliances in parallel drops total effective resistance while increasing fire breaker risk, and state what happens at RLC resonance f₀.", "rubric_criteria": ["Parallel branches add inverse conductance 1/R_total = Σ(1/R_i)", "Total current I = V/R_eq rises when more branches open", "At f₀, X_L cancels X_C cleanly yielding minimum impedance Z = R"], "model_answer": "Parallel outlets each sit across full mains voltage so every added appliance opens a fresh current lane, cutting equivalent resistance and raising breaker amperage. In AC RLC filters, resonance f₀=1/(2π√LC) cancels X_L against X_C so signal current peaks smoothly."},
    {"id": "em-rub-3", "unit_id": "em4-magnetism-faraday", "topic": "Faraday Generator Phase & Lenz Braking", "prompt": "Why does an AC coil output ZERO volts right when magnetic flux through the coil reaches its peak, and why must turbines keep receiving torque?", "rubric_criteria": ["Quotes EMF = −dΦ/dt derivative rate", "Identifies zero slope at cosine flux peak vs max slope at zero crossing", "Links Lenz's opposition current to mechanical torque conservation"], "model_answer": "Because EMF tracks the time derivative −dΦ/dt, voltage drops to zero momentarily when flux peaks horizontally and surges brightest when the coil sweeps vertically through zero flux. Drawing current under load induces opposing Lenz forces pushing back on the turbine shaft."},
    {"id": "em-rub-4", "unit_id": "em5-maxwell-waves", "topic": "Maxwell's Displacement Patch & Speed c", "prompt": "How did fixing Ampère's Law across a charging capacitor gap predict light waves without looking at a single prism?", "rubric_criteria": ["Notes discontinuity of bare Ampère conduction current across vacuum plate gaps", "Adds Maxwell displacement current ε₀ dΦ_E/dt", "Derives wave equation giving vacuum velocity c = 1/√(μ₀ε₀)"], "model_answer": "Ampère's Law broke inside empty capacitor gaps where electric fields grew without conduction wires. Adding Maxwell's ε₀ dΦ_E/dt symmetry coupled changing E and B directly into a self-sustaining wave equation moving at 1/√(μ₀ε₀) ≈ 3×10⁸ m/s."},
    {"id": "em-rub-5", "unit_id": "em6-optics", "topic": "Fiber-Optic TIR vs Anti-Glare Films", "prompt": "Contrast how telecommunications exploits 100% reflection in glass fibers while camera lenses suppress reflection near 0% with quarter-wave coatings.", "rubric_criteria": ["States n₁ > n₂ and incident angle > θ_c = arcsin(n₂/n₁) for TIR", "States destructive path-difference 2nd = λ/2 phase shift in thin films", "Notes wave optics beats ray approximation cleanly at nanometer thickness"], "model_answer": "Optical fibers keep light inside high-index glass hitting low-index cladding past the critical angle for lossless Total Internal Reflection. Anti-reflective coatings instead use wave interference: a quarter-wave layer forces front and rear boundary reflections half a cycle out of phase to cancel glare."},
    {"id": "em-rub-6", "unit_id": "em6-optics", "topic": "Real Inverted vs Virtual Magnifier Lenses", "prompt": "Using 1/f = 1/d_o + 1/d_i, explain why moving a flower closer inside focal length f makes a converging lens flip from projector into a magnifying glass.", "rubric_criteria": ["Evaluates d_o > f -> positive real inverted d_i", "Evaluates d_o < f -> negative virtual upright d_i", "Applies m = −d_i/d_o for sign & size magnification"], "model_answer": "When d_o > f, the lens bends rays hard enough to cross on the far side (d_i > 0, m < 0, real inverted image). Stepping inside f leaves exiting rays still gently diverging, so your eye traces them backward to a huge upright virtual image on the same side (d_i < 0, m > +1)."},
]

EM_SRS_CARDS: list[dict[str, str]] = [
    {"id": "em-srs-01", "unit_id": "em1-electrostatics", "topic": "Field vs Potential", "difficulty": "core", "card_type": "distinction", "front": "How is Electric Field E related mathematically and intuitively to Electric Potential V?", "back": "E = −∇V (negative slope of Voltage hill). Field arrows always point steeply downhill perpendicular to constant-Voltage contours.", "hint": "Slope of voltage terrain.", "formula_or_smiles": "E = -dV/dx"},
    {"id": "em-srs-02", "unit_id": "em1-electrostatics", "topic": "Midpoint Between Equal Charges", "difficulty": "core", "card_type": "concept", "front": "Halfway between two identical +4 μC charges, what are E and V?", "back": "Field E = 0 (vector arrows push equally opposite ways), while Potential V = +2kq/r stays strongly positive!", "hint": "Scalar sums; vector cancels.", "formula_or_smiles": "E=0, V>0"},
    {"id": "em-srs-03", "unit_id": "em1-electrostatics", "topic": "Dipole Falloff Rate", "difficulty": "stretch", "card_type": "formula", "front": "Why does an electric dipole's field decay as 1/r³ cleanly at large distances instead of 1/r²?", "back": "Opposite +q and -q fields nearly cancel at long range, leaving only a tiny offset term proportional to 1/r³.", "hint": "Near cancellation.", "formula_or_smiles": "E_dipole ∝ 1/r³"},
    {"id": "em-srs-04", "unit_id": "em1-electrostatics", "topic": "Unit of Voltage", "difficulty": "core", "card_type": "concept", "front": "1 Volt literally equals 1 ___ per ___.", "back": "1 Joule per Coulomb (potential energy carried by every unit charge packet).", "hint": "Energy per charge.", "formula_or_smiles": "1 V = 1 J/C"},
    {"id": "em-srs-05", "unit_id": "em2-gauss-potential", "topic": "Gauss's Law", "difficulty": "core", "card_type": "formula", "front": "What does closed surface electric flux Φ_E depend on according to Gauss's Law?", "back": "Strictly the NET charge enclosed inside the surface divided by ε₀—never outside charges or exact surface shape!", "hint": "In vs Out.", "formula_or_smiles": "Φ_E = Q_enc / ε₀"},
    {"id": "em-srs-06", "unit_id": "em2-gauss-potential", "topic": "Faraday Cage Rule", "difficulty": "core", "card_type": "rule", "front": "What is the static electric field inside ANY hollow closed metal conductor cavity?", "back": "Zero (E = 0), unless an isolated charge sits floating inside the cavity itself.", "hint": "Skin screening.", "formula_or_smiles": "E_interior = 0"},
    {"id": "em-srs-07", "unit_id": "em2-gauss-potential", "topic": "Capacitor Energy", "difficulty": "core", "card_type": "formula", "front": "Doubling voltage V across a fixed capacitor C multiplies stored energy U by what factor?", "back": "4×! Since U = ½ C V² (and charge Q = CV doubles simultaneously).", "hint": "Quadratic in V.", "formula_or_smiles": "U = ½ C V²"},
    {"id": "em-srs-08", "unit_id": "em2-gauss-potential", "topic": "Dielectric Effect", "difficulty": "stretch", "card_type": "concept", "front": "Sliding an insulating dielectric (κ > 1) between capacitor plates increases capacitance C by κ×. Why?", "back": "Polarized dielectric molecules create an internal opposing E-field, letting plates hold more charge Q per Volt.", "hint": "Internal depolarization.", "formula_or_smiles": "C = κ ε₀ A / d"},
    {"id": "em-srs-09", "unit_id": "em3-circuits-rc", "topic": "Parallel Equivalent R", "difficulty": "core", "card_type": "formula", "front": "Quick sanity check: two resistors R₁ = 6 Ω and R₂ = 12 Ω in parallel must give R_eq ___.", "back": "4 Ω — strictly SMALLER than the smallest branch resistor (6 Ω)!", "hint": "Always < min(R).", "formula_or_smiles": "1/R = 1/R₁ + 1/R₂"},
    {"id": "em-srs-10", "unit_id": "em3-circuits-rc", "topic": "RC Time Constant", "difficulty": "core", "card_type": "formula", "front": "After 1 time constant τ = R·C, what fraction of battery voltage V has an uncharged capacitor reached?", "back": "1 − e⁻¹ ≈ 63.2% of V (and >99% by 5τ).", "hint": "1 - 1/e.", "formula_or_smiles": "τ = R · C"},
    {"id": "em-srs-11", "unit_id": "em3-circuits-rc", "topic": "Kirchhoff Loop Law", "difficulty": "core", "card_type": "rule", "front": "Which fundamental conservation law guarantees Kirchhoff's Loop Voltage sum equals zero around any closed circuit?", "back": "Conservation of Energy (conservative electrostatic field: returning to your start node brings potential drop back to zero).", "hint": "Round-trip elevation.", "formula_or_smiles": "Σ ΔV_loop = 0"},
    {"id": "em-srs-12", "unit_id": "em3-circuits-rc", "topic": "RLC Resonant Frequency", "difficulty": "core", "card_type": "formula", "front": "At what frequency f₀ does an inductor L cancel a capacitor C in series resonance?", "back": "f₀ = 1 / (2π √(L·C)), where inductive X_L = ωL matches capacitive X_C = 1/(ωC).", "hint": "Radio tuning curve.", "formula_or_smiles": "f₀ = 1/(2π√LC)"},
    {"id": "em-srs-13", "unit_id": "em4-magnetism-faraday", "topic": "Lorentz Magnetic Work", "difficulty": "core", "card_type": "concept", "front": "Can a steady pure magnetic field B EVER speed up or do kinetic work on a free moving electron?", "back": "Never! Because F_B = q(v × B) pushes strictly perpendicular to velocity v, curving trajectories into circles at constant speed.", "hint": "F ⊥ v => W = 0.", "formula_or_smiles": "F = q(v × B)"},
    {"id": "em-srs-14", "unit_id": "em4-magnetism-faraday", "topic": "Faraday Flux vs Slope", "difficulty": "core", "card_type": "rule", "front": "For Φ(t) = NBA cos(ωt), when does generated voltage peak: when Φ is max or when Φ crosses zero?", "back": "When Φ crosses zero! The derivative −dΦ/dt = NBAω sin(ωt) peaks cleanly at the steepest zero-crossing.", "hint": "Sin vs Cos phase.", "formula_or_smiles": "EMF = -dΦ_B/dt"},
    {"id": "em-srs-15", "unit_id": "em4-magnetism-faraday", "topic": "Lenz's Law Conservation", "difficulty": "core", "card_type": "concept", "front": "What does the minus sign inside Faraday's Law EMF = −dΦ/dt enforce physically?", "back": "Lenz's Law: induced current creates its own B-field OPPOSING whatever flux change birthed it—preventing perpetual motion!", "hint": "Opposes the change.", "formula_or_smiles": "Lenz: oppose ΔΦ"},
    {"id": "em-srs-16", "unit_id": "em4-magnetism-faraday", "topic": "Transformer Voltage Ratio", "difficulty": "core", "card_type": "formula", "front": "If a transformer steps 120 V up to 1,200 V with 10× more secondary turns, what happens to secondary current (ideal)?", "back": "Drops by 10×! Ideal transformers conserve power I₁V₁ = I₂V₂.", "hint": "Power P=IV holds.", "formula_or_smiles": "V₂/V₁ = N₂/N₁"},
    {"id": "em-srs-17", "unit_id": "em5-maxwell-waves", "topic": "No Magnetic Monopoles", "difficulty": "core", "card_type": "concept", "front": "What does Maxwell's second equation ∇·B = 0 (closed magnetic flux = 0) state physically?", "back": "Magnetic field lines ALWAYS form closed loops without start/end poles—snapping a magnet creates two dipoles, never an isolated North monopole.", "hint": "Every N pairs with S.", "formula_or_smiles": "Φ_B,closed = 0"},
    {"id": "em-srs-18", "unit_id": "em5-maxwell-waves", "topic": "Displacement Current", "difficulty": "advanced", "card_type": "concept", "front": "What generates a magnetic loop around empty space between charging capacitor plates?", "back": "Maxwell's displacement current: a time-varying electric flux ε₀(dΦ_E/dt) twists magnetic circles identically to wire current.", "hint": "Changing E breeds B.", "formula_or_smiles": "I_d = ε₀ dΦ_E/dt"},
    {"id": "em-srs-19", "unit_id": "em5-maxwell-waves", "topic": "Speed of Light Constant", "difficulty": "core", "card_type": "formula", "front": "Write light speed c purely from vacuum electric permittivity ε₀ and magnetic permeability μ₀.", "back": "c = 1 / √(μ₀ ε₀) ≈ 2.998 × 10⁸ m/s — proving light is a transverse electromagnetic wave!", "hint": "Maxwell's unification.", "formula_or_smiles": "c = 1/√(μ₀ε₀)"},
    {"id": "em-srs-20", "unit_id": "em5-maxwell-waves", "topic": "Refractive Index & Speed", "difficulty": "core", "card_type": "formula", "front": "Inside crown glass with refractive index n = 1.50, what speed and wavelength does 600 nm green light drop to?", "back": "Speed slows to c/1.50 ≈ 2.0×10⁸ m/s and wavelength shrinks to 600/1.50 = 400 nm (while frequency f stays constant!).", "hint": "Frequency f stays fixed.", "formula_or_smiles": "v = c/n, λ_n = λ/n"},
    {"id": "em-srs-21", "unit_id": "em6-optics", "topic": "Total Internal Reflection", "difficulty": "core", "card_type": "rule", "front": "State the TWO necessary conditions for Total Internal Reflection (fiber-optic light trapping).", "back": "1) Ray must start inside the HIGHER refractive index medium (n₁ > n₂), AND 2) incident angle θ₁ must exceed θ_c = arcsin(n₂/n₁).", "hint": "Dense -> sparse + steep.", "formula_or_smiles": "sin θ_c = n₂/n₁"},
    {"id": "em-srs-22", "unit_id": "em6-optics", "topic": "Thin Lens Image Flip", "difficulty": "core", "card_type": "distinction", "front": "For a converging lens (f > 0), what flips when object distance d_o steps closer than f (d_o < f)?", "back": "d_i turns negative -> image flips from REAL INVERTED (camera/projector) to VIRTUAL UPRIGHT MAGNIFIED (magnifying glass).", "hint": "1/d_i = 1/f - 1/d_o.", "formula_or_smiles": "1/f = 1/d_o + 1/d_i"},
    {"id": "em-srs-23", "unit_id": "em6-optics", "topic": "Anti-Reflective Quarter Wave", "difficulty": "advanced", "card_type": "concept", "front": "Why are anti-reflective coatings designed roughly λ / (4·n_film) nanometers thick?", "back": "Round-trip path 2·d adds λ/2 (180° phase lag) cleanly between front and rear boundary reflections so green glare waves cancel.", "hint": "Round-trip = λ/2.", "formula_or_smiles": "d = λ / (4 n_film)"},
    {"id": "em-srs-24", "unit_id": "em6-optics", "topic": "Brewster Polarization Glare", "difficulty": "stretch", "card_type": "concept", "front": "Why do vertical polarized sunglasses erase horizontal road and water glare?", "back": "Shallow oblique reflections strongly polarize light horizontally parallel to the surface; vertical polarizer axes block that component selectively.", "hint": "Horizontal road bounce.", "formula_or_smiles": "Malus: I = I₀ cos²θ"},
]

EM_GLOSSARY: list[dict[str, str]] = [
    {"term": "Coulomb Field E", "category": "Electrostatics", "intuition": "Force vector per positive unit test charge filling space around source charges, decaying as 1/r²."},
    {"term": "Electric Potential (V)", "category": "Electrostatics", "intuition": "Electrical potential energy per Coulomb (J/C); charges accelerate down −∇V hills."},
    {"term": "Gauss's Law", "category": "Electrostatics", "intuition": "Total electric flux crossing any closed envelope equals strictly Q_enclosed / ε₀ regardless of surface geometry."},
    {"term": "Faraday Cage", "category": "Conductors", "intuition": "Conductive shell whose mobile electrons shield interiors down to E = 0 against external static fields."},
    {"term": "Capacitance (C)", "category": "Circuits", "intuition": "Charge stored per Volt (Farads = Q/V); stores energy U = ½CV² inside electric fields between plates."},
    {"term": "Time Constant (τ = RC)", "category": "Circuits", "intuition": "Characteristic charging timescale reaching 63.2% of target voltage in 1τ and 99.3% in 5τ."},
    {"term": "Impedance (Z)", "category": "AC Circuits", "intuition": "Frequency-dependent AC opposition combining Resistance R with Inductive X_L and Capacitive X_C phase lags."},
    {"term": "RLC Resonance (f₀)", "category": "AC Circuits", "intuition": "Specific frequency 1/(2π√LC) where inductive and capacitive reactances cancel, maximizing circuit current."},
    {"term": "Lorentz Force", "category": "Magnetism", "intuition": "Velocity-dependent magnetic push q(v × B) curving moving charges sideways cleanly at zero kinetic work."},
    {"term": "Faraday Induction", "category": "Electrodynamics", "intuition": "Voltage −dΦ_B/dt around a loop triggered whenever magnetic flux changes in magnitude, area, or angle."},
    {"term": "Lenz's Law", "category": "Electrodynamics", "intuition": "Nature's inertia for flux: induced currents always build magnetic fields opposing the flux change creating them."},
    {"term": "Eddy Currents", "category": "Electrodynamics", "intuition": "Swirling induced currents inside solid conductors creating smooth contactless magnetic braking drag."},
    {"term": "Displacement Current", "category": "Maxwell", "intuition": "Maxwell's ε₀(dΦ_E/dt) source showing changing electric fields generate magnetic loops in empty vacuum."},
    {"term": "Speed of Light (c)", "category": "Maxwell", "intuition": "Fixed wave speed 1/√(μ₀ε₀) ≈ 3×10⁸ m/s emerging directly from Maxwell's vacuum field symmetry."},
    {"term": "Snell's Law", "category": "Optics", "intuition": "Refraction law n₁ sin θ₁ = n₂ sin θ₂ governing how wavefronts tilt when crossing slow vs fast materials."},
    {"term": "Total Internal Reflection", "category": "Optics", "intuition": "Zero-escape 100% reflection occurring inside dense glass cables above critical angle arcsin(n₂/n₁)."},
    {"term": "Thin-Lens Equation", "category": "Optics", "intuition": "1/f = 1/d_o + 1/d_i linking focal power to real camera vs upright virtual magnifying images."},
    {"term": "Quarter-Wave AR Film", "category": "Wave Optics", "intuition": "Nanometer lens coating thickness d = λ/(4n) making two reflections cancel 180° out of phase."},
]

EM_THINKERS: list[dict[str, str]] = [
    {"id": "coulomb", "name": "Charles-Augustin de Coulomb", "era": "1736–1806", "tradition": "Electrostatics", "core_idea": "Torsion-balance discovery of the exact inverse-square 1/r² force between electric charges."},
    {"id": "volta", "name": "Alessandro Volta", "era": "1745–1827", "tradition": "Electrochemistry & Circuits", "core_idea": "Invented the Voltaic pile (first continuous battery), enabling sustained electric currents and potential."},
    {"id": "ohm", "name": "Georg Simon Ohm", "era": "1789–1854", "tradition": "Circuit Theory", "core_idea": "Quantified linear Voltage–Current proportionality V = IR through metallic conductors."},
    {"id": "faraday", "name": "Michael Faraday", "era": "1791–1867", "tradition": "Field Vision & Induction", "core_idea": "Conceived spatial field lines, Faraday cages, motors, and changing-flux electromagnetic induction."},
    {"id": "maxwell", "name": "James Clerk Maxwell", "era": "1831–1879", "tradition": "EM Unification", "core_idea": "Added displacement current to unify electricity, magnetism, and light into four covariant field equations."},
    {"id": "hertz", "name": "Heinrich Hertz", "era": "1857–1894", "tradition": "Experimental EM Waves", "core_idea": "Generated & detected radio-frequency Maxwell waves across lab benches, proving light's EM nature."},
    {"id": "kirchhoff", "name": "Gustav Kirchhoff", "era": "1824–1887", "tradition": "Network & Spectral Laws", "core_idea": "Formalized node/loop conservation rules for arbitrary circuits plus emission/absorption line spectra."},
    {"id": "snell", "name": "Willebrord Snellius", "era": "1580–1626", "tradition": "Geometric Optics", "core_idea": "Established exact sine-ratio law of optical refraction across glass, water & crystal interfaces."},
    {"id": "fresnel", "name": "Augustin-Jean Fresnel", "era": "1788–1827", "tradition": "Wave Optics", "core_idea": "Proved transverse light polarization, wave diffraction spots, and lighthouse stepped lenses."},
    {"id": "heaviside", "name": "Oliver Heaviside", "era": "1850–1925", "tradition": "Vector EM & Cables", "core_idea": "Distilled Maxwell's 20 quaternion equations into the crisp 4 vector curl/div equations used today."},
]

EM_EXPERIMENTS: list[dict[str, str]] = [
    {"name": "Coulomb Torsion Balance (1785)", "breakthrough": "Measured micro-Newton electric repulsion cleanly using twisted silver wire angles to verify 1/r²."},
    {"name": "Ørsted Compass Deflection (1820)", "breakthrough": "Current flowing down a wire snapped magnetic compass needles perpendicular—linking E and B forever."},
    {"name": "Faraday Iron Ring Coil (1831)", "breakthrough": "Static current made zero voltage; switching coil current spiked induced EMF across separated windings."},
    {"name": "Hertz Spark-Gap Radio Loop (1887)", "breakthrough": "Oscillating spark currents launched invisible Maxwell waves across a dark room to spark a distant wire ring."},
    {"name": "Arago / Fresnel Diffraction Spot (1818)", "breakthrough": "Light bent around a circular disk to ignite a bright center spot—crushing pure particle-ray skepticism."},
    {"name": "Blodgett / Langmuir Optical AR Film (1938)", "breakthrough": "Molecular-thin transparent soap/fluoride coats canceled double-surface reflections cleanly."},
]

EM_LIBRARY: list[dict[str, str]] = [
    {"title": "Electricity and Magnetism (Vol. 2)", "author": "Edward M. Purcell & David J. Morin", "category": "Classic Textbook", "why": "Derives magnetism directly from electrostatics + Special Relativity length contraction cleanly."},
    {"title": "Introduction to Electrodynamics", "author": "David J. Griffiths", "category": "Gold Standard", "why": "Crystal-clear conversational mastery of vector E, Gauss, Faraday, Maxwell, and wave guides."},
    {"title": "The Feynman Lectures on Physics, Vol. II", "author": "Richard P. Feynman", "category": "Intuition Classic", "why": "Unmatched geometric intuition for vector flux, fields in matter, and why light bends."},
    {"title": "Experimental Researches in Electricity", "author": "Michael Faraday (1839)", "category": "Primary Source", "why": "Proof that deep physical field intuition thrives without heavy differential notation."},
    {"title": "The Art of Electronics", "author": "Horowitz & Hill", "category": "Applied Bench", "why": "Turns abstract Kirchhoff/RC/RLC impedance math into real working bench design intuition."},
    {"title": "Optics (5th Ed.)", "author": "Eugene Hecht", "category": "Optics Classic", "why": "Visual bridge from geometric rays and fiber TIR straight through thin-film wave interference."},
    {"title": "A Dynamical Theory of the Electromagnetic Field", "author": "James Clerk Maxwell (1865)", "category": "Primary Source", "why": "The paper where displacement current revealed that light itself is an electromagnetic ripple."},
    {"title": "Div, Grad, Curl, and All That", "author": "H. M. Schey", "category": "Math Bridge", "why": "Short, joyful workbook building vector calculus muscles specifically for EM Gauss/Stokes laws."},
    {"title": "A Student's Guide to Maxwell's Equations", "author": "Daniel Fleisch", "category": "Quick Guide", "why": "Breaks every single symbol of all four Maxwell equations down into plain intuition."},
    {"title": "Photonic Fiber & Waveguides Primer", "author": "Bahaa Saleh & Malvin Teich", "category": "Applied Optics", "why": "Bridges laboratory Snell TIR straight into modern global fiber-optic communication networks."},
]


def get_full_em_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "em",
        "title": "Electromagnetism, Circuits & Optics",
        "subtitle": "Coulomb Fields, Gauss Flux, RC/RLC Impedance, Faraday AC Generators, Maxwell & Ray/Wave Optics",
        "units": EM_UNITS,
        "labs": EM_LABS,
        "quiz_questions": EM_QUIZ_QUESTIONS,
        "rubric_challenges": EM_RUBRIC_CHALLENGES,
        "srs_cards": EM_SRS_CARDS,
        "glossary": EM_GLOSSARY,
        "thinkers": EM_THINKERS,
        "experiments": EM_EXPERIMENTS,
        "library": EM_LIBRARY,
    }
