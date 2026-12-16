"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Materials Science & Fluid/Aero Mechanics."""

from __future__ import annotations

from typing import Any

MATFLUID_UNITS: list[dict[str, Any]] = [
    {
        "id": "mf1-crystals",
        "code": "Unit 1",
        "title": "Crystal Lattices, Dislocations & Heat Treatment",
        "subtitle": "Why BCC Iron, FCC Copper & Edge Dislocations Enable Ductile Slip Far Below Ideal Bond Strength",
        "duration_min": 20,
        "accent": "#38bdf8",
        "description": "See why real metals bend cleanly at 100× lower stress than perfect atomic bonds via crystal dislocation slip planes—and how grain boundaries & quenching harden steel.",
        "key_concepts": ["FCC / BCC / HCP Packing", "Edge Dislocations", "Work Hardening", "Grain Boundary Pinned Slip", "Martensite Quench"],
    },
    {
        "id": "mf2-stress-fracture",
        "code": "Unit 2",
        "title": "Stress–Strain Curves, Toughness & Griffith Crack Fracture",
        "subtitle": "Hooke's Modulus E, Yield vs UTS, Plastic Necking & Why Brittle Ceramics Snap Cleanly",
        "duration_min": 22,
        "accent": "#0ea5e9",
        "description": "Read stiffness (E slope), yield safety margins, plastic area-under-curve Toughness, and A. A. Griffith's crack-tip stress concentration that doomed early Liberty ships & Comet jets.",
        "key_concepts": ["Hooke's Law σ = Eε", "Yield vs Ultimate Strength", "Toughness Area (MJ/m³)", "Griffith Crack Amplification", "Ductile-Brittle Transition"],
    },
    {
        "id": "mf3-alloys-composites",
        "code": "Unit 3",
        "title": "Alloys, Titanium Aero-Structures & Anisotropic Carbon Composites",
        "subtitle": "Ashby Strength-to-Weight Tradeoffs & Why Carbon Fiber Loves Tension Along One Axis",
        "duration_min": 20,
        "accent": "#6366f1",
        "description": "Compare 1045 steel, 6061 aluminum, Ti-6Al-4V, and unidirectional CFRP carbon laminates across stiffness-to-weight, fatigue endurance & impact fracture toughness.",
        "key_concepts": ["Specific Strength σ/ρ", "Anisotropic Ply Layups", "Polymer Crosslinking", "Fatigue Endurance Limit", "Thermal Expansion Mismatch"],
    },
    {
        "id": "mf4-fluid-reynolds",
        "code": "Unit 4",
        "title": "Navier–Stokes Intuition, Reynolds Number & Boundary Layers",
        "subtitle": "Inertial Momentum vs Viscous Friction, Laminar Separation & Golf-Ball Dimples Paradox",
        "duration_min": 22,
        "accent": "#22d3ee",
        "description": "Compute dimensionless Re = ρvL/μ explaining why bacteria swim through water like thick molasses while Boeing 787 wings cut turbulent boundary layers.",
        "key_concepts": ["Reynolds Number Re", "Bernoulli Dynamic Pressure ½ρv²", "No-Slip Boundary Layer", "Flow Separation", "Turbulent Energized Wake"],
    },
    {
        "id": "mf5-airfoils-drag",
        "code": "Unit 5",
        "title": "Airfoils, Circulation Downwash, Induced Drag & Aerodynamic Stall",
        "subtitle": "Turning Air Downward (Newton 3rd Law + Pressure), L/D Ratios & 15° Angle-of-Attack Stall",
        "duration_min": 24,
        "accent": "#10b981",
        "description": "Swept-wing glide ratios, induced wingtip vortex drag scaling as C_L², and why exceeding the ~15° critical angle detaches top-wing boundary air into stall.",
        "key_concepts": ["Angle of Attack α", "Downwash Momentum Lift", "Induced Drag C_L²", "Wingtip Vortices", "Critical Stall Separation"],
    },
    {
        "id": "mf6-heat-engines",
        "code": "Unit 6",
        "title": "Thermodynamic Engines: Carnot Ceiling, Otto Pistons & Brayton Turbines",
        "subtitle": "Compression Ratio Efficiency 1 − r^(1−γ), Turbine Inlet Temperature Limits & Jet Thrust",
        "duration_min": 24,
        "accent": "#f59e0b",
        "description": "Evaluate Otto spark-ignition, Brayton jet turbines, and Rankine steam cycles against Carnot's unbreakable 1 − T_c/T_h efficiency wall.",
        "key_concepts": ["Carnot Ceiling 1−Tc/Th", "Otto Compression Ratio", "Brayton Gas Turbine", "Single-Crystal Superalloys", "Thermal Barrier Coatings"],
    },
]

MATFLUID_LABS: list[dict[str, Any]] = [
    {
        "id": "mflab-1-stress",
        "unit_id": "mf2-stress-fracture",
        "title": "Lab 1 · Compare Ductile Steel Necking vs Brittle Ceramic Glass Fracture",
        "difficulty": "Foundational",
        "duration_min": 9,
        "goal": "Contrast energy-absorbing plastic yielding in 1045 Steel against catastrophic zero-warning glass snap.",
        "steps": [
            {"id": "mf1-s1", "title": "Trigger Glass Brittle Snap at 0.25% Strain", "instruction": "Open Stress–Strain Lab with material='borosilicate_glass' at 0.25% strain, then switch to 'steel_1045' at 4.0% strain.", "intuition": "Glass holds steep stiffness until tiny micro-cracks exceed Griffith energy and snap immediately (<0.2%), while steel yields plastically all the way past 14%!", "takeaway": "Toughness (area under σ–ε) matters as much as raw strength for real survival.", "action": {"tab": "stress-lab", "material": "borosilicate_glass", "strainPct": 0.25}},
        ],
    },
    {
        "id": "mflab-2-aero",
        "unit_id": "mf5-airfoils-drag",
        "title": "Lab 2 · Push Airfoil Angle of Attack Past Critical 15° Stall",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Maximize L/D glide efficiency near 6–8°, then cross 15° to witness lift drop & drag spike.",
        "steps": [
            {"id": "mf2-s1", "title": "Trigger Flow Separation Stall at α = 18°", "instruction": "Open Airfoil & Reynolds Lab at α = 6°, then sweep AoA up to 18°.", "intuition": "High-angle adverse pressure gradients detach top boundary flow—collapsing C_L while exploding pressure drag!", "takeaway": "Wings stall strictly by exceeding critical Angle of Attack—never just low airspeed.", "action": {"tab": "aero-lab", "airspeed": 55, "aoa": 18, "fluid": "air"}},
        ],
    },
    {
        "id": "mflab-3-engine",
        "unit_id": "mf6-heat-engines",
        "title": "Lab 3 · Chase Carnot Ceiling With Compression Ratio & Turbine Hot Limits",
        "difficulty": "Core",
        "duration_min": 9,
        "goal": "Raise Brayton & Otto cycle pressure ratios and T_hot to see why jet turbines rely on cooled Ni-superalloys.",
        "steps": [
            {"id": "mf3-s1", "title": "Boost Compression Ratio r = 4 → r = 24", "instruction": "Open Heat Engine Lab ('brayton') and raise compression ratio to 24 at T_hot = 1700K.", "intuition": "Both higher turbine inlet temperature T_hot and steeper pressure ratio push cycle efficiency steeply toward Carnot limits!", "takeaway": "Materials engineering (cooling blades above melting point!) directly unlocks thermodynamic efficiency.", "action": {"tab": "engine-lab", "cycle": "brayton", "tHot": 1700, "compRatio": 24}},
        ],
    },
    {
        "id": "mflab-4-synthesis",
        "unit_id": "mf3-alloys-composites",
        "title": "Lab 4 · Drill Crystal Dislocations, Composites & Navier–Stokes Intuition",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Connect metallurgy, crack mechanics, boundary layers & heat engines cleanly.",
        "steps": [
            {"id": "mf4-s1", "title": "Complete Materials & Fluids Diagnostics", "instruction": "Run Units 1–6 assessments in Proving Grounds.", "intuition": "Every turbine, aircraft wing, and spacecraft fuses atomic crystal mechanics with fluid dynamics cleanly.", "takeaway": "Structure at nanometer defects governs performance at 100-ton scale.", "action": {"tab": "drills", "unitId": "mf1-crystals"}},
        ],
    },
]

MATFLUID_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "mf-q01", "unit_id": "mf1-crystals", "question": "Why do real crystalline metals bend permanently (yield) at ~100× LOWER shear stress than predicted by breaking entire atomic planes simultaneously?", "options": ["Metals melt inside room air", "Edge & screw Dislocations glide step-by-step across slip planes like pulling a small rug wrinkle by wrinkle!", "Electrons weigh nothing", "Oxygen dissolves steel instantly"], "correct_index": 1, "explanation": "Moving one row of bonds at a time via dislocations requires tiny stress compared to shearing an entire crystal lattice at once."},
    {"id": "mf-q02", "unit_id": "mf1-crystals", "question": "How does cold-rolling / Work Hardening actually make aluminum or steel STRONGER?", "options": ["Atoms turn into diamonds", "Plastic deformation multiplies entangled dislocations that block each other's slip motion cleanly!", "Grain size doubles instantaneously", "Mass evaporates"], "correct_index": 1, "explanation": "More tangled dislocations jam slip planes—raising yield strength at the cost of reduced remaining ductility."},
    {"id": "mf-q03", "unit_id": "mf2-stress-fracture", "question": "Two steel beams hold identical Yield Strength 450 MPa, yet one shatters immediately on cold winter decks while the other bends safely—what material metric explains it?", "options": ["Young's Modulus E only", "Fracture Toughness & Ductile-to-Brittle Transition Energy (BCC iron loses dislocation mobility below cold transition temps!)", "Electrical conductivity", "Density ρ"], "correct_index": 1, "explanation": "BCC mild steel loses easy slip ductility when cold, allowing Griffith sharp cracks to unzip dynamically (Titanic/Liberty Ship lesson)."},
    {"id": "mf-q04", "unit_id": "mf2-stress-fracture", "question": "On a stress–strain plot, what geometric feature measures Young's Modulus (stiffness) vs Fracture Toughness?", "options": ["Height equals Modulus; X-axis equals Density", "Initial linear Slope (σ/ε) = Young's Modulus E; Total Area under the curve up to fracture = Toughness (MJ/m³)!", "Area equals Stiffness", "Slope equals Melting Point"], "correct_index": 1, "explanation": "Glass has high E stiffness yet tiny area (low toughness); steel absorbs huge energy per cubic meter via ductile elongation."},
    {"id": "mf-q05", "unit_id": "mf3-alloys-composites", "question": "Why are Carbon-Fiber Epoxy (CFRP) sheets laid at alternating 0° / ±45° / 90° ply angles inside aircraft wings instead of aligning 100% fibers at 0°?", "options": ["Epoxy is magnetic", "Unidirectional composites are wildly Anisotropic (super-strong along fibers yet weak perpendicular across epoxy resin!)", "To make sheets heavier", "Carbon melts at 90°"], "correct_index": 1, "explanation": "Quasi-isotropic ply orientations share torsional shear and transverse loads cleanly alongside axial bending."},
    {"id": "mf-q06", "unit_id": "mf4-fluid-reynolds", "question": "Which physical forces compete inside the dimensionless Reynolds Number Re = ρ v L / μ?", "options": ["Gravity vs Electrostatics", "Fluid Inertial Momentum vs Viscous Sticky Shear Friction!", "Magnetic Flux vs Pressure", "Surface Tension vs Radiation"], "correct_index": 1, "explanation": "Tiny Re << 1 (bacteria) means viscosity locks motion instantly when swimming stops; huge Re >> 10⁵ (airplanes) means inertia & eddies rule."},
    {"id": "mf-q07", "unit_id": "mf4-fluid-reynolds", "question": "Why does a dimpled golf ball fly roughly TWICE as far as a glassy-smooth identical sphere?", "options": ["Dimples trap helium inside", "Micro-turbulence trips the boundary layer earlier so swirling air clings farther behind the ball, shrinking the massive low-pressure drag wake!", "Smooth balls reverse gravity", "Dimples spin infinitely"], "correct_index": 1, "explanation": "Delayed flow separation dramatically slashes form pressure drag more than tiny skin-friction drag adds."},
    {"id": "mf-q08", "unit_id": "mf5-airfoils-drag", "question": "Why does an airplane wing inevitably generate 'Induced Drag' whenever it produces lift—and why do gliders sport ultra-long slender wings?", "options": ["Air freezes on long wings", "High-pressure under-wing air spills around wingtips into trailing vortices (C_D_i = C_L²/(π e AR)), dropping inversely with Aspect Ratio AR!", "Long wings skip Bernoulli", "Vortices speed planes up"], "correct_index": 1, "explanation": "High Aspect Ratio b²/S (long narrow wings & winglets) weakens wingtip spill vortices at low climb speeds."},
    {"id": "mf-q09", "unit_id": "mf5-airfoils-drag", "question": "What triggers Aerodynamic Wing Stall during steep flight?", "options": ["Engine overheating", "Angle of Attack α exceeds critical threshold (~14–16°), detaching smooth upper airflow into swirling separated wakes—independent of airspeed!", "Altitude dropping below 1,000 ft", "Turning flaps up 2°"], "correct_index": 1, "explanation": "A jet can stall even at 300 knots in a violent pull-up if AoA crosses the critical separation angle!"},
    {"id": "mf-q10", "unit_id": "mf6-heat-engines", "question": "In a modern turbofan jet Brayton cycle, why do high-pressure turbine blades literally survive continuous combustion gas hotter than the nickel alloy's melting point?", "options": ["Jet fuel runs cold", "Single-crystal Ni-superalloys lack weak grain boundaries AND laser-drilled internal film-cooling air blankets every blade!", "Airplanes fly only in winter", "Aluminum absorbs all heat"], "correct_index": 1, "explanation": "Removing grain boundaries stops creep rupture while compressor bleed air + ceramic TBC keep blades ~200K below melting."},
    {"id": "mf-q11", "unit_id": "mf6-heat-engines", "question": "According to Carnot's Theorem, what is the maximum theoretical efficiency of ANY heat engine running between 300 K cold air and 1,500 K burner gas?", "options": ["100%", "1 − 300/1500 = 80.0% unbreakable ceiling!", "20.0%", "50.0%"], "correct_index": 1, "explanation": "Second Law entropy forces rejecting at least T_c / T_h = 20% of heat into the cold sink."},
    {"id": "mf-q12", "unit_id": "mf6-heat-engines", "question": "Why does raising piston Compression Ratio r inside an Otto gasoline engine hit a sharp Knock / Auto-ignition wall around r ≈ 11–13?", "options": ["Pistons break springs", "Compressing fuel–air mixture heats it adiabatically past auto-ignition temperature before spark timing (detonation knock)!", "Exhaust cools cylinders", "Valves weld closed"], "correct_index": 1, "explanation": "Diesel engines eliminate premixed spark knock cleanly by compressing pure air first (r ≈ 18–22) before injecting fuel!"},
]

MATFLUID_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "mf-rub-1", "unit_id": "mf2-stress-fracture", "topic": "Why Perfect Crystals Are Weak Yet Controlled Defects Make Steel Strong", "prompt": "Explain why single crystals deform cleanly via Dislocation Glide, contrast Stiffness (E), Yield Strength (σ_y), and Toughness, and show how cold grain/precipitate pinning & Griffith crack prevention guide aerospace alloys.", "rubric_criteria": ["Explains step-by-step dislocation slip vs theoretical bond shear strength", "Distinguishes elastic slope E, permanent plastic onset σ_y, and energy-absorption Toughness", "Connects sharp stress-concentrating crack tips (Griffith) to why brittle glass fails vs ductile metals"], "model_answer": "Perfect metallic bonds require gigapascals to shear instantaneously, yet edge dislocations glide row-by-row at tens of megapascals. Engineers strengthen alloys precisely by jamming dislocation glide using fine grain boundaries, solute atoms, or entangled work-hardening—always guarding Fracture Toughness so microscopic flaws cannot unzip brittlely via Griffith stress amplification."},
    {"id": "mf-rub-2", "unit_id": "mf4-fluid-reynolds", "topic": "Reynolds Number Scaling & Boundary Layer Separation", "prompt": "Compare inertia vs viscosity via Re = ρvL/μ across swimming microbes and passenger aircraft, and explain why golf ball dimples cut total drag cleanly while steep wings trigger Stall.", "rubric_criteria": ["Computes inertia/viscous ratio Re and contrasts Laminar vs Turbulent boundary behavior", "Explains turbulent mixing energizing boundary layers against adverse pressure separation (dimples)", "Explains supercritical Angle-of-Attack flow separation collapsing Lift while multiplying drag"], "model_answer": "Low-Re fluids behave like honey because viscous friction stops momentum cleanly; high-Re aircraft flow glides on inertia inside thin boundary layers. Paradoxically, tiny golf-ball dimples trip laminar air turbulent so energetic eddies hug behind the sphere longer, shrinking low-pressure wake drag dramatically. On steep wings (>15° AoA), however, extreme adverse pressure snaps even turbulent flow off the top skin—triggering aerodynamic Stall."},
    {"id": "mf-rub-3", "unit_id": "mf5-airfoils-drag", "topic": "Unifying Bernoulli Pressure & Newton Downwash on Airfoils", "prompt": "Reconcile how Bernoulli pressure differences around curved wings AND Newton's 3rd Law momentum downwash describe the EXACT SAME physical lift—and explain Induced Drag scaling C_L²/(π e AR).", "rubric_criteria": ["Shows pressure fields above/below wing integrate identically to downward momentum deflection of captured air", "Avoids 'equal transit time' fallacy—turning angle α + Kutta trailing edge enforce circulation", "Explains wingtip spill vortices creating backward-tilted lift (Induced Drag) reduced by high Aspect Ratio"], "model_answer": "Wings do not require air parcels to meet simultaneously at the trailing edge; instead, camber and positive angle of attack turn incoming airflow downward seamlessly (Kutta condition). Lower pressure above and higher pressure below IS the force vector accelerating air down (Newton 3rd Law). Because finite wings leak high-pressure air around tips into swirling trailing vortices, downwash tilts net lift backward slightly—yielding Induced Drag inversely proportional to wing Aspect Ratio."},
    {"id": "mf-rub-4", "unit_id": "mf6-heat-engines", "topic": "Chasing Carnot Limits Inside Jet Turbines & Pistons", "prompt": "Contrast Carnot, Otto, and Brayton thermodynamic limits, explain why compression ratio and T_hot drive engine efficiency, and describe how single-crystal superalloys unlock modern turbofans.", "rubric_criteria": ["Writes Carnot 1 − Tc/Th ceiling and compression ratio scaling 1 − r^(1−γ)", "Identifies Otto spark auto-ignition knock ceiling vs turbine continuous combustion temperature cap", "Connects grain-boundary creep removal & film cooling directly to higher T_hot efficiency"], "model_answer": "Every engine remains bounded below Carnot 1 − T_c/T_h; raising compression ratio extracts steeper adiabatic work prior to exhaust. Spark-ignited Otto pistons cap r near ~12 due to premixed knock, whereas jet Brayton turbines hit material melting walls inside rotating blades. Growing single-crystal nickel superalloys free of creeping grain boundaries and shielding surfaces with cool compressor film air push T_hot past 1,700 K—turning materials science straight into fuel savings."},
]

MATFLUID_SRS_CARDS: list[dict[str, str]] = [
    {"id": "mf-srs-01", "unit_id": "mf1-crystals", "topic": "Dislocation Slip Plasticity", "difficulty": "easy", "card_type": "Materials", "front": "What crystal defect allows ductile metals to bend permanently far below theoretical atomic shear strength?", "back": "Edge & screw Dislocations gliding row-by-row across close-packed slip planes (Hall-Petch grain boundaries & solute atoms pin them to harden!).", "hint": "Line defect gliding plane-by-plane", "formula_or_smiles": "Dislocation Glide → Ductile Yield"},
    {"id": "mf-srs-02", "unit_id": "mf1-crystals", "topic": "Hall–Petch Grain Strengthening", "difficulty": "medium", "card_type": "Formula", "front": "How does refining crystal grain diameter d affect metallic yield strength σ_y?", "back": "Smaller grains create MORE grain-boundary roadblocks pinning dislocations cleanly: σ_y = σ_0 + k_y · d^(−1/2)!", "hint": "Finer grains == stronger metal", "formula_or_smiles": "σ_y ∝ 1 / √d"},
    {"id": "mf-srs-03", "unit_id": "mf1-crystals", "topic": "Quench & Temper Steel Tradeoff", "difficulty": "medium", "card_type": "Metallurgy", "front": "Why do blacksmiths temper brittle quenched Martensite steel before using a blade or structural bolt?", "back": "Rapid water quenching traps carbon in ultra-hard, glassy Martensite prone to snapping; gentle reheating ('tempering') precipitates fine carbides restoring vital Toughness.", "hint": "Unlock toughness without losing hardness", "formula_or_smiles": "Quench(Hard) → Temper(Tough)"},
    {"id": "mf-srs-04", "unit_id": "mf1-crystals", "topic": "FCC vs BCC Cold Toughness", "difficulty": "hard", "card_type": "Structures", "front": "Why does FCC Aluminum / Austenite stay ductile at liquid-nitrogen cryogenic temps while BCC mild Steel turns brittle below freezing?", "back": "FCC has dense close-packed slip planes easy to move at all temps; BCC lattice Peierls friction rises steeply when cold, slipping below cleavage fracture stress!", "hint": "Close-packed FCC resists cold snap", "formula_or_smiles": "FCC Cryo-Safe vs BCC Transition"},
    {"id": "mf-srs-05", "unit_id": "mf2-stress-fracture", "topic": "Hooke's Law & Young's Modulus E", "difficulty": "easy", "card_type": "Formula", "front": "Define engineering Stress σ, Strain ε, and Young's Modulus E in the elastic regime.", "back": "σ = F/A (MPa); ε = ΔL/L₀ (dimensionless); σ = E · ε — E (GPa) measures atomic bond springiness cleanly.", "hint": "Force/Area == Modulus × Stretch%", "formula_or_smiles": "σ = E · ε"},
    {"id": "mf-srs-06", "unit_id": "mf2-stress-fracture", "topic": "Yield vs UTS vs Toughness", "difficulty": "easy", "card_type": "Metrics", "front": "Distinguish Stiffness (E), Yield Strength (σ_y), UTS, and Toughness on a stress–strain diagram.", "back": "E = initial slope; σ_y = onset of permanent bend; UTS = peak stress; Toughness = TOTAL area (energy MJ/m³) absorbed before snapping!", "hint": "Slope, Onset, Peak, Area", "formula_or_smiles": "Toughness = ∫ σ dε"},
    {"id": "mf-srs-07", "unit_id": "mf2-stress-fracture", "topic": "Griffith Fracture & Sharp Notches", "difficulty": "medium", "card_type": "Mechanics", "front": "Why did early square cabin windows cause de Havilland Comet pressurized fuselages to rip midair?", "back": "Sharp 90° corners multiply local stress factor K_I ∝ σ √(π a) massively across cyclic fatigue flights until critical crack length a_c triggers instant unzipping!", "hint": "Sharp corners concentrate crack stress", "formula_or_smiles": "K_I = Y σ √(π a) >= K_Ic"},
    {"id": "mf-srs-08", "unit_id": "mf2-stress-fracture", "topic": "Poisson Lateral Contraction", "difficulty": "easy", "card_type": "Physics", "front": "Stretch a rubber or steel bar lengthwise—why does its thickness shrink sideways (Poisson's Ratio ν ≈ 0.3–0.5)?", "back": "To conserve atomic spacing/volume under uniaxial stretch, cross-section contracts laterally at ν = −ε_lateral / ε_axial (0.5 = perfectly incompressible rubber!).", "hint": "Stretch long → thin sideways", "formula_or_smiles": "ν = −ε_lat / ε_ax"},
    {"id": "mf-srs-09", "unit_id": "mf3-alloys-composites", "topic": "Specific Strength & Aircraft Composites", "difficulty": "easy", "card_type": "Design", "front": "Compare CFRP Carbon-Epoxy against 7075 Aluminum on stiffness-to-weight and anisotropic design rules.", "back": "CFRP delivers ~2–3× Aluminum's specific stiffness & tensile strength along fiber axes, yet lacks transverse matrix strength—requiring cross-plied 0°/±45°/90° laminates!", "hint": "Ultra-light along fibers; cross-ply angles", "formula_or_smiles": "Specific Strength = σ_y / ρ"},
    {"id": "mf-srs-10", "unit_id": "mf3-alloys-composites", "topic": "Thermal Barrier Expansion Mismatch", "difficulty": "medium", "card_type": "Thermomech", "front": "What happens when rigidly bolted steel (α ≈ 12 ppm/K) and aluminum (α ≈ 23 ppm/K) heat up together by +200 K?", "back": "Different thermal expansion coefficients α cause massive internal Thermal Stress σ = E Δα ΔT, bowing wings or cracking ceramic bonds cleanly without expansion joints!", "hint": "Different α creates huge internal strain", "formula_or_smiles": "σ_therm = E · Δα · ΔT"},
    {"id": "mf-srs-11", "unit_id": "mf3-alloys-composites", "topic": "Metal Fatigue S–N Endurance", "difficulty": "medium", "card_type": "Failure", "front": "Why do aircraft fuselages inspect cycles even when peak cabin pressure stays well BELOW Yield Strength σ_y?", "back": "Microscopic slip bands accumulate cyclic Fatigue cracks below yield! Aluminum lacks an absolute zero-wear endurance limit (unlike steel's ~0.5 UTS threshold).", "hint": "Repeated sub-yield loads grow cracks", "formula_or_smiles": "Sub-Yield Cycles → Crack Growth"},
    {"id": "mf-srs-12", "unit_id": "mf3-alloys-composites", "topic": "Elastomer Entropic Elasticity", "difficulty": "hard", "card_type": "Polymers", "front": "Heat a stretched rubber band slightly with a hairdryer—why does it CONTRACT and pull tighter instead of expanding?", "back": "Rubber elasticity is ENTROPIC (ΔG = ΔH − TΔS): polymer chains prefer coiled tangled disorder; raising T increases entropic restoring springiness k_B T!", "hint": "Thermodynamic entropy pulls coils tighter", "formula_or_smiles": "F_rubber ∝ +T · ΔS"},
    {"id": "mf-srs-13", "unit_id": "mf4-fluid-reynolds", "topic": "Reynolds Number Formula", "difficulty": "easy", "card_type": "Formula", "front": "Write the dimensionless Reynolds Number Re and state what Re >> 1 vs Re << 1 signify.", "back": "Re = ρ v L / μ (or vL/ν). Re << 1: viscosity dominates smoothly; Re >> 10⁴: fluid inertia dominates generating turbulent eddies.", "hint": "Density × Speed × Length / Viscosity", "formula_or_smiles": "Re = ρ v L / μ"},
    {"id": "mf-srs-14", "unit_id": "mf4-fluid-reynolds", "topic": "Bernoulli Dynamic Pressure ½ρv²", "difficulty": "easy", "card_type": "Formula", "front": "Along a smooth steady streamline ignoring height/friction, write Bernoulli's pressure–velocity balance.", "back": "P_static + ½ ρ v² = Constant — accelerating air smoothly over curved camber trades static pressure down for dynamic velocity head!", "hint": "Static + ½ρv² constant", "formula_or_smiles": "P + ½ ρ v² + ρgz = C"},
    {"id": "mf-srs-15", "unit_id": "mf4-fluid-reynolds", "topic": "Golf Ball Dimple Paradox", "difficulty": "medium", "card_type": "Fluids", "front": "Why do rough golf ball dimples cut aerodynamic drag nearly in HALF compared to a smooth sphere?", "back": "Dimples trigger a turbulent boundary layer that carries momentum down close to the surface, hugging the back curve much farther and shrinking the low-pressure wake!", "hint": "Turbulent boundary delays wake separation", "formula_or_smiles": "Tripped BL → Smaller Pressure Wake"},
    {"id": "mf-srs-16", "unit_id": "mf4-fluid-reynolds", "topic": "No-Slip Wall Boundary Condition", "difficulty": "easy", "card_type": "Fluids", "front": "At the solid skin of an aircraft cruising at 250 m/s, what exact fluid velocity sits directly at y = 0 mm on the metal?", "back": "0 m/s relative to the metal! Molecular collisions stick air right onto walls (No-Slip Condition), forming the thin shear boundary layer cleanly.", "hint": "Fluid velocity matches wall = zero relative", "formula_or_smiles": "u(y = 0) = 0 (No-Slip)"},
    {"id": "mf-srs-17", "unit_id": "mf5-airfoils-drag", "topic": "Aerodynamic Lift Equation", "difficulty": "easy", "card_type": "Formula", "front": "Write the standard Lift Force equation in terms of density ρ, speed v, wing area S, and C_L.", "back": "L = ½ · ρ · v² · S · C_L — doubling flight speed quadruples lift (and drag!) cleanly.", "hint": "Dynamic pressure q × Area × C_L", "formula_or_smiles": "L = ½ ρ v² S C_L"},
    {"id": "mf-srs-18", "unit_id": "mf5-airfoils-drag", "topic": "Critical Stall Mechanism", "difficulty": "easy", "card_type": "Flight", "front": "What actually causes an aircraft wing to Stall—slow airspeed OR exceeding critical Angle of Attack α?", "back": "Strictly exceeding CRITICAL ANGLE OF ATTACK (~14–16°)! Steep upward tilt breaks boundary attachment off the top wing regardless of speed.", "hint": "Stall is ALWAYS an Angle of Attack limit", "formula_or_smiles": "α > α_crit (~15°) → Stall Separation"},
    {"id": "mf-srs-19", "unit_id": "mf5-airfoils-drag", "topic": "Induced Drag vs Parasitic Drag", "difficulty": "medium", "card_type": "Aero", "front": "How does Parasitic form drag scale with speed v vs Lift-Induced drag (from wingtip vortices)?", "back": "Parasitic drag rises quadratically ~ v², whereas Induced drag drops ~ 1/v² cleanly at high speeds—meeting at minimum total drag for Peak L/D glide!", "hint": "v² up vs 1/v² down = U-shaped curve", "formula_or_smiles": "D = A v² + B / v²"},
    {"id": "mf-srs-20", "unit_id": "mf5-airfoils-drag", "topic": "Equal Transit Time Fallacy Debunked", "difficulty": "medium", "card_type": "Physics", "front": "Must air parcels splitting at a wing's leading edge reunite at the trailing edge at the exact same instant?", "back": "NO! Top curved flow accelerates MUCH FASTER and arrives at the trailing edge well before bottom parcels—driven by circulation & pressure turning, not equal time.", "hint": "Top parcels win the trailing-edge race", "formula_or_smiles": "Lift = Turning + Circulation (Not Equal Time)"},
    {"id": "mf-srs-21", "unit_id": "mf6-heat-engines", "topic": "Carnot Heat Engine Limit", "difficulty": "easy", "card_type": "Formula", "front": "Write Carnot's unbreakable upper efficiency ceiling between reservoir temperatures T_c and T_h (Kelvin).", "back": "η_Carnot = 1 − T_c / T_h — achieving 100% requires either T_c = 0 K absolute zero or infinite T_h!", "hint": "1 minus cold over hot Kelvin", "formula_or_smiles": "η_max = 1 − T_c / T_h"},
    {"id": "mf-srs-22", "unit_id": "mf6-heat-engines", "topic": "Otto Compression Efficiency", "difficulty": "medium", "card_type": "Formula", "front": "Write ideal Otto piston efficiency in terms of compression ratio r and specific heat ratio γ = cp/cv.", "back": "η_Otto = 1 − 1 / r^(γ − 1) — squeezing air–fuel denser extracts higher work expansion per burn.", "hint": "1 minus r^(1-gamma)", "formula_or_smiles": "η_Otto = 1 − r^(1−γ)"},
    {"id": "mf-srs-23", "unit_id": "mf6-heat-engines", "topic": "Brayton Jet Turbine Efficiency", "difficulty": "medium", "card_type": "Formula", "front": "Write ideal Brayton gas-turbine cycle efficiency as a function of compressor pressure ratio r_p = P₂/P₁.", "back": "η_Brayton = 1 − r_p^((1−γ)/γ) — paired with high T_hot single-crystal superalloy blades for peak thrust!", "hint": "Uses pressure ratio exponent (1-γ)/γ", "formula_or_smiles": "η_Brayton = 1 − r_p^((1−γ)/γ)"},
    {"id": "mf-srs-24", "unit_id": "mf6-heat-engines", "topic": "Single-Crystal Turbine Superalloys", "difficulty": "hard", "card_type": "Engineering", "front": "Why are modern jet turbine blades grown as single Ni-alloy crystals without internal grain boundaries?", "back": "At >1,300 K under massive centrifugal pull, atoms diffuse along grain boundaries causing slow Creep elongation until blades hit casing—zero boundaries stop creep!", "hint": "Eliminate high-temp grain boundary creep", "formula_or_smiles": "Single Crystal → Zero Grain Creep"},
]

MATFLUID_SPECS: list[dict[str, str]] = [
    {"name": "Hooke's Modulus (E)", "value": "Steel 205 GPa | Al 69 GPa | CFRP 135 GPa", "meaning": "Linear elastic stiffness before permanent dislocation slip onset."},
    {"name": "Reynolds Transition", "value": "Pipe Re ≈ 2,300 | Airfoil Re ≈ 10⁵–10⁷", "meaning": "Separates smooth viscous streamlines from chaotic inertial turbulence."},
    {"name": "Dynamic Pressure (q)", "value": "q = ½ ρ v²", "meaning": "Kinetic energy per unit volume powering aircraft lift, drag & structural wind loads."},
    {"name": "Optimal Glide Ratio (L/D)", "value": "787 Jet ~21:1 | Competition Sailplane ~60:1", "meaning": "Horizontal meters traveled per 1 meter lost with engines idle."},
    {"name": "Carnot Thermal Ceiling", "value": "η_max = 1 − T_cold / T_hot", "meaning": "Hard thermodynamic bound forcing cooling air & superalloys in power turbines."},
]

MATFLUID_PARADOXES: list[dict[str, str]] = [
    {"title": "Rough Golf Ball Dimples Fly 2× Farther Than Smooth Spheres", "paradox": "Adding dimple friction slows air near the skin—so why does total aerodynamic drag plummet cleanly by ~50%?", "resolution": "Tripped turbulent eddies transfer fast outer momentum inward, hugging the ball farther backward and collapsing the giant low-pressure rear wake!"},
    {"title": "Tiny Microcracks Shatter Strong Glass Bridges", "paradox": "Atomic Si–O bonds exceed 15,000 MPa ideal strength—yet common window glass cracks around ~70 MPa!", "resolution": "Griffith crack-tip geometry concentrates tensile force across sub-micron flaws faster than brittle covalent bonds can blunt via dislocation slip."},
    {"title": "Turbine Blades Spin Inside Gas Hotter Than Their Melting Point", "paradox": "Combustion exit gas reaches 1,900 K while Nickel melts near 1,650 K!", "resolution": "Internal laser-etched serpentine channels blow cool compressor bleed air through pinholes creating an insulating film blanket around single-crystal blades."},
    {"title": "Heated Rubber Bands Shrink Tighter Instead of Expanding", "paradox": "Warm steel rails lengthen cleanly—why does warming a stretched elastomer band pull harder?", "resolution": "Restoring tension inside coiled polymers comes strictly from thermodynamic Entropy TΔS rather than energetic bond stretch."},
]

MATFLUID_PIONEERS: list[dict[str, str]] = [
    {"id": "hooke", "name": "Robert Hooke", "era": "1635–1703", "tradition": "Elasticity & Materials", "core_idea": "Formulated Ut tensio, sic vis (stress proportional to strain) launching structural solid mechanics."},
    {"id": "griffith", "name": "A. A. Griffith", "era": "1893–1963", "tradition": "Fracture Mechanics", "core_idea": "Solved why brittle glass snaps 100× below atomic strength via elastic strain energy vs new crack surface energy."},
    {"id": "reynolds", "name": "Osborne Reynolds", "era": "1842–1912", "tradition": "Fluid Turbulence", "core_idea": "Discovered dimensionless Re = ρvL/μ governing laminar-to-turbulent pipe transitions universally."},
    {"id": "prandtl", "name": "Ludwig Prandtl", "era": "1875–1953", "tradition": "Boundary Layers & Wing Theory", "core_idea": "Unified frictionless Bernoulli outer air with viscous no-slip skin boundary layers, unlocking lift & stall physics."},
    {"id": "carnot", "name": "Sadi Carnot", "era": "1796–1832", "tradition": "Thermodynamic Cycles", "core_idea": "Proved heat engine efficiency depends solely on hot and cold Kelvin temperatures before energy conservation was even coined."},
]

MATFLUID_GLOSSARY: list[dict[str, str]] = [
    {"term": "Dislocation Slip", "category": "Materials", "intuition": "Line crystal defects letting atomic planes shear step-by-step for ductile bending rather than shattering."},
    {"term": "Fracture Toughness", "category": "Failure Mechanics", "intuition": "Resistance against sharp cracks unzipping catastrophically under tension (total σ–ε area energy)."},
    {"term": "Reynolds Number", "category": "Fluid Mechanics", "intuition": "Inertial vs viscous force ratio ρvL/μ predicting laminar flow vs turbulent eddies."},
    {"term": "Boundary Layer", "category": "Aerodynamics", "intuition": "Thin slowed-down fluid film hugging walls due to no-slip adhesion; separation triggers aerodynamic stall."},
    {"term": "Induced Drag", "category": "Flight Physics", "intuition": "Drag penalty (∝ C_L²/AR) generated by wingtip pressure spill vortices whenever wings create lift."},
    {"term": "Carnot Efficiency", "category": "Thermodynamics", "intuition": "Unbreakable Second-Law limit 1 − T_cold/T_hot capping all steam, piston, and jet engines."},
]

MATFLUID_LIBRARY: list[dict[str, str]] = [
    {"title": "Structures: Or Why Things Don't Fall Down", "author": "J. E. Gordon", "category": "Structural & Materials", "why": "Witty classic turning tension, compression, Griffith cracks & composite wings into crystal clarity."},
    {"title": "The New Science of Strong Materials", "author": "J. E. Gordon", "category": "Metallurgy & Solids", "why": "Explains dislocations, quenched steel martensite, carbon fibers & crack blunting effortlessly."},
    {"title": "Understand Flight / Stick and Rudder", "author": "David Anderson / Wolfgang Langewiesche", "category": "Aerodynamics", "why": "Shatters lift myths cleanly around Angle of Attack, downwash, boundary layers & induced drag."},
    {"title": "Thermodynamics: An Engineering Approach", "author": "Cengel & Boles", "category": "Heat Engines", "why": "Clear visual walkthrough of Carnot, Otto, Diesel, Brayton jet & Rankine power cycles."},
]


def get_full_matfluid_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "matfluid",
        "title": "Materials Science & Fluid/Aero Mechanics",
        "subtitle": "Stress–Strain Toughness, Airfoil Lift/Stall Polar & Carnot/Brayton Heat Engines",
        "units": MATFLUID_UNITS,
        "labs": MATFLUID_LABS,
        "quiz_questions": MATFLUID_QUIZ_QUESTIONS,
        "rubric_challenges": MATFLUID_RUBRIC_CHALLENGES,
        "srs_cards": MATFLUID_SRS_CARDS,
        "glossary": MATFLUID_GLOSSARY,
        "specs": MATFLUID_SPECS,
        "paradoxes": MATFLUID_PARADOXES,
        "pioneers": MATFLUID_PIONEERS,
        "library": MATFLUID_LIBRARY,
    }
