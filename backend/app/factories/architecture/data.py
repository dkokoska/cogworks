"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Architecture, Structures & Urban Systems (architecture)."""

from __future__ import annotations

from typing import Any

ARCHITECTURE_UNITS: list[dict[str, Any]] = [
    {
        "id": "arch1-truss-statics",
        "code": "Unit 1",
        "title": "Truss Geometry, Tension vs. Compression & Load Paths",
        "subtitle": "Triangles, Method of Joints, Internal Axial Forces & Why Span Depth Cuts Stress",
        "duration_min": 22,
        "accent": "#fbbf24",
        "description": (
            "Explore why triangles are the sole rigid polygon! Trace dead-load and live truck forces cleanly along Warren truss diagonals "
            "and watch shallow span depth skyrocket top compression and bottom tension proportionally."
        ),
        "key_concepts": [
            "Determinate Trusses (m+r=2j)",
            "Method of Joints",
            "Tension vs Compression",
            "Span-to-Depth Ratio",
            "Zero-Force & Shear Members",
        ],
    },
    {
        "id": "arch2-arches-beams",
        "code": "Unit 2",
        "title": "Bending Moments, Catenary Arches & Buckling Limits",
        "subtitle": "Pure Compression Shells, Euler Column Buckling π²EI/(KL)² & Factor of Safety",
        "duration_min": 23,
        "accent": "#f97316",
        "description": (
            "Invert a hanging tension chain cleanly into a compression-only catenary arch! Contrast bending stress against pure axial compression "
            "and discover why tall slender compression columns buckle long before steel yields."
        ),
        "key_concepts": [
            "Hooke's Inverted Catenary",
            "Euler Critical Buckling",
            "Bending Moment vs Thrust",
            "Factor of Safety (FoS)",
            "Lateral Thrust Abutments",
        ],
    },
    {
        "id": "arch3-urban-braess",
        "code": "Unit 3",
        "title": "Urban Mobility, Wardrop Equilibrium & Braess's Paradox",
        "subtitle": "Selfish Route Nash Equilibrium, Price of Anarchy & Pigouvian Congestion Tolling",
        "duration_min": 24,
        "accent": "#38bdf8",
        "description": (
            "Why can demolishing a highway or closing a zero-delay shortcut make EVERY single commuter faster? Simulate Wardrop traffic equilibrium "
            "and watch selfish routing raise everyone's commute unless cured by closure or Pigouvian congestion tolls."
        ),
        "key_concepts": [
            "Braess's Paradox",
            "Wardrop Nash Equilibrium",
            "Social Optimum vs Anarchy",
            "Externalities on Arteries",
            "Pigouvian Congestion Toll",
        ],
    },
    {
        "id": "arch4-solar-envelope",
        "code": "Unit 4",
        "title": "Solar Geometry, Overhang Shading & Passive House Thermal Mass",
        "subtitle": "73° Summer vs 27° Winter Solstice Angles, Concrete Thermal Flywheels & R-Value Envelopes",
        "duration_min": 24,
        "accent": "#10b981",
        "description": (
            "Use pure geometry instead of air-conditioning kilowatts! Tune roof eave overhangs to admit low winter sunlight directly onto "
            "interior concrete slabs while blocking steep summer glare automatically."
        ),
        "key_concepts": [
            "Solstice Altitude Geometry",
            "Eave Overhang Design",
            "Thermal Mass Flywheel",
            "Passivhaus R-Value",
            "Night Flush Cooling",
        ],
    },
    {
        "id": "arch5-seismic-dampers",
        "code": "Unit 5",
        "title": "Modal Resonance, Tuned Mass Dampers & Base Isolation",
        "subtitle": "Den Hartog Twin-Peak Splitting, 660-Ton Taipei 101 Pendulum & Soft Elastomeric Bearings",
        "duration_min": 25,
        "accent": "#f43f5e",
        "description": (
            "Stop tall skyscrapers from tearing apart when earthquake ground motion locks onto natural sway frequency! "
            "Hang a tuned mass pendulum counter-phase to split resonance peaks or decouple the foundation altogether."
        ),
        "key_concepts": [
            "Natural Structural Frequency",
            "Resonance Amplification",
            "Tuned Mass Damper (TMD)",
            "Den Hartog Peak Split",
            "Seismic Base Isolation",
        ],
    },
    {
        "id": "arch6-urban-ecology",
        "code": "Unit 6",
        "title": "Urban Heat Islands, Transit Geometry & Resilient Cities",
        "subtitle": "Albedo Cooling, Human-Scale Permeability, Pedestrian Catchment & Sponge-City Infrastructure",
        "duration_min": 22,
        "accent": "#a855f7",
        "description": (
            "Unite structural craft with civic design: slash urban heat islands via high-albedo canopies and bioswales, "
            "shorten block walksheds around high-frequency transit, and build cities that bend safely under climate extremes."
        ),
        "key_concepts": [
            "Urban Heat Island (UHI)",
            "Radiative Cooling & Albedo",
            "Transit-Oriented Geometry",
            "Induced Traffic Demand",
            "Sponge-City Pervious Buffers",
        ],
    },
]

TRUSS_PRESETS: list[dict[str, Any]] = [
    {
        "id": "balanced_warren_center",
        "label": "Balanced Warren Bridge (120 kN Center · H=3.5 m)",
        "load_kn": 120.0,
        "truss_height_m": 3.5,
        "load_pos": "center",
        "capacity_kn": 160.0,
        "note": "With symmetric center loading and H=3.5 m depth, max member stress is just 69.1 kN (FoS=2.32)—leaving middle diagonals M7/M8 at zero load.",
    },
    {
        "id": "shallow_truss_overload",
        "label": "Shallow Truss Collapse Risk (180 kN · H=1.5 m!)",
        "load_kn": 180.0,
        "truss_height_m": 1.5,
        "load_pos": "center",
        "capacity_kn": 160.0,
        "note": "Flattening truss height down to 1.5 m forces horizontal top compression and bottom tension up to 240 kN (>160 kN capacity)—multiple chord & diagonal overloads!",
    },
    {
        "id": "asymmetric_truck_left",
        "label": "Heavy Asymmetric Truck Left (150 kN @ Node 1)",
        "load_kn": 150.0,
        "truss_height_m": 3.5,
        "load_pos": "left",
        "capacity_kn": 160.0,
        "note": "Moving full 150 kN weight asymmetrically onto Node 1 wakes up center diagonals M7 (+57.6 kN tension) and M8 (-57.6 kN compression) cleanly.",
    },
    {
        "id": "deep_arch_efficiency",
        "label": "Deep Truss Span (200 kN · H=5.5 m High Clearance)",
        "load_kn": 200.0,
        "truss_height_m": 5.5,
        "load_pos": "center",
        "capacity_kn": 160.0,
        "note": "Even carrying 200 kN (vs 180 kN shallow!), raising depth H to 5.5 m expands lever arms and cuts max stress neatly down to 106.4 kN (FoS=1.50).",
    },
]

BRAESS_PRESETS: list[dict[str, Any]] = [
    {
        "id": "braess_shortcut_paradox",
        "label": "Braess Shortcut OPEN (0 min · +22.5 min Worse!)",
        "shortcut_open": True,
        "shortcut_delay": 0.0,
        "demand_scale": 1.0,
        "note": "Every rational driver switches onto S->A->B->E, overloading both shared arteries cleanly from 67.5 min straight up to 90.0 min!",
    },
    {
        "id": "closed_road_faster",
        "label": "Close / Pedestrians-Only Shortcut (67.5 min Fast)",
        "shortcut_open": False,
        "shortcut_delay": 0.0,
        "demand_scale": 1.0,
        "note": "Demolishing the cross-link forces balanced 50/50 top/bottom routing—cutting EVERY commuter's trip by 22.5 minutes!",
    },
    {
        "id": "pigouvian_toll_cure",
        "label": "Pigouvian Congestion Toll (24 min on A->B Cures Paradox)",
        "shortcut_open": True,
        "shortcut_delay": 24.0,
        "demand_scale": 1.0,
        "note": "Pricing the A->B shortcut at 24 min prices selfish externality perfectly, returning equilibrium cleanly down to optimal 67.5 min!",
    },
    {
        "id": "low_demand_genuine_gain",
        "label": "Low Off-Peak Demand (0.6x · Shortcut Actually Helps!)",
        "shortcut_open": True,
        "shortcut_delay": 0.0,
        "demand_scale": 0.6,
        "note": "When traffic demand is light (0.6x), variable artery links aren't congested enough—so adding the express bridge trims commute from 58.5 to 54.0 min.",
    },
]

SOLAR_PRESETS: list[dict[str, Any]] = [
    {
        "id": "passive_winter_harvest",
        "label": "Passivhaus Winter Harvest (27° Sun · 24/24h Comfort)",
        "season": "winter",
        "overhang_m": 1.0,
        "thermal_mass": 3.0,
        "r_value": 32.0,
        "note": "Low 27° winter sunlight slips 74.5% underneath the 1.0 m eave overhang, charging R-32 concrete mass cleanly between 21.9 and 24.1°C!",
    },
    {
        "id": "passive_summer_shaded",
        "label": "Passivhaus Summer Shaded (73° Glare · 100% Blocked)",
        "season": "summer",
        "overhang_m": 1.0,
        "thermal_mass": 3.0,
        "r_value": 32.0,
        "note": "Same exact 1.0 m eave blocks 100% of steep 73° summer sun while night-flush ventilation holds indoor air steady around 22.2–24.1°C.",
    },
    {
        "id": "glass_box_overheat",
        "label": "Unshaded Glass Box Summer (0m Eave · Peaks 42.7°C!)",
        "season": "summer",
        "overhang_m": 0.0,
        "thermal_mass": 0.6,
        "r_value": 10.0,
        "note": "Zero overhang plus lightweight dry-wall mass traps 100% high-angle summer irradiance, baking indoor air past 42°C!",
    },
    {
        "id": "uninsulated_winter_freeze",
        "label": "Over-Shaded Uninsulated Winter (1.8m Eave · Drops 1.8°C)",
        "season": "winter",
        "overhang_m": 1.8,
        "thermal_mass": 0.6,
        "r_value": 6.0,
        "note": "Blocking precious winter sun beneath a deep 1.8 m canopy alongside leaky R-6 glazing freezes rooms down near outside air.",
    },
]

SEISMIC_PRESETS: list[dict[str, Any]] = [
    {
        "id": "bare_tower_resonance",
        "label": "Undamped Tower at Resonance (0.25 Hz · 25.0x Collapse!)",
        "tmd_mass_ratio": 0.0,
        "tmd_tuning": 0.95,
        "tmd_damping": 0.14,
        "quake_freq_hz": 0.25,
        "base_isolated": False,
        "note": "With 2% intrinsic concrete damping and zero tuned damper, a 0.25 Hz quake multiplies sway cleanly 25.0x—catastrophic structural failure!",
    },
    {
        "id": "taipei_tmd_tuned",
        "label": "Taipei 101 Golden Pendulum (μ=5% · −80.5% Sway!)",
        "tmd_mass_ratio": 0.05,
        "tmd_tuning": 0.95,
        "tmd_damping": 0.14,
        "quake_freq_hz": 0.25,
        "base_isolated": False,
        "note": "Suspending just 5% of modal building mass tuned near optimal Den Hartog ratio (0.95) slashes resonance sway down from 25.0x to 4.87x!",
    },
    {
        "id": "mistuned_damper_fail",
        "label": "Mistuned Lightly Damped Pendulum (γ=1.35 · Peak 23.3x!)",
        "tmd_mass_ratio": 0.05,
        "tmd_tuning": 1.35,
        "tmd_damping": 0.05,
        "quake_freq_hz": 0.25,
        "base_isolated": False,
        "note": "Miscalibrating pendulum frequency shifts only slightly while low damping (ζ=0.05) leaves a lethal 23.3x secondary peak nearby!",
    },
    {
        "id": "seismic_base_isolation",
        "label": "Elastomeric Base Isolation (−99.2% Quake Sway @ 0.25 Hz)",
        "tmd_mass_ratio": 0.0,
        "tmd_tuning": 0.95,
        "tmd_damping": 0.14,
        "quake_freq_hz": 0.25,
        "base_isolated": True,
        "note": "Mounting the building atop soft elastomeric/lead bearings drops natural frequency to 0.10 Hz—decoupling 0.25 Hz quakes down to just 0.19x!",
    },
]

ARCHITECTURE_LABS: list[dict[str, Any]] = [
    {
        "id": "arch-lab-1",
        "unit_id": "arch1-truss-statics",
        "title": "Lab 1: Warren Truss Axial Stress & Depth Ratio",
        "target_tab": "truss-lab",
        "goal": "Contrast shallow chord overloads against deep-truss lever-arm efficiency.",
        "steps": [
            {
                "id": "arch-1-s1",
                "title": "Inspect balanced center load",
                "instruction": "Run Balanced Warren Bridge (120 kN, H=3.5 m) and note top chord compression vs bottom chord tension.",
                "intuition": "Under downward gravity loads, upper chords shorten (compression) while bottom decks stretch (tension).",
                "takeaway": "Triangles convert bending into pure axial tension/compression paths cleanly.",
                "action": {"tab": "truss-lab", "trussPreset": "balanced_warren_center"},
            },
            {
                "id": "arch-1-s2",
                "title": "Overload by flattening truss height",
                "instruction": "Select Shallow Truss Collapse Risk (H=1.5 m) and inspect chords reaching 240 kN (>160 kN limit).",
                "intuition": "Horizontal chord forces scale inversely with height (F ~ M/H), starving thin profiles.",
                "takeaway": "Halving bridge depth doubles peak chord stress even before adding extra vehicles.",
                "action": {"tab": "truss-lab", "trussPreset": "shallow_truss_overload"},
            },
            {
                "id": "arch-1-s3",
                "title": "Rescue heavier load with tall H=5.5 m",
                "instruction": "Switch to Deep Truss Span carrying 200 kN safely under capacity!",
                "intuition": "Taller triangle diagonals cut horizontal axial tension steeply across all bays.",
                "takeaway": "Structural geometry buys free strength far cheaper than piling raw steel thickness.",
                "action": {"tab": "truss-lab", "trussPreset": "deep_arch_efficiency"},
            },
        ],
    },
    {
        "id": "arch-lab-2",
        "unit_id": "arch2-arches-beams",
        "title": "Lab 2: Asymmetric Shear Diagonals & Zero-Force Members",
        "target_tab": "truss-lab",
        "goal": "See symmetric zero-force diagonals activate cleanly under moving truck loads.",
        "steps": [
            {
                "id": "arch-2-s1",
                "title": "Observe zero shear at midspan",
                "instruction": "Under balanced center loading, inspect center diagonals M7 and M8 holding 0.0 kN axial force.",
                "intuition": "Left and right support reactions balance equally cleanly across symmetry planes.",
                "takeaway": "Real trusses MUST include center diagonals because traffic moves asymmetrically!",
                "action": {"tab": "truss-lab", "trussPreset": "balanced_warren_center"},
            },
            {
                "id": "arch-2-s2",
                "title": "Shift truck load onto left joint",
                "instruction": "Load Heavy Asymmetric Truck Left (150 kN) and watch M7 (+57.6 kN) and M8 (-57.6 kN) engage immediately.",
                "intuition": "Support reaction asymmetry routes unbalanced vertical shear straight across interior diagonals.",
                "takeaway": "Envelope design evaluates moving loads across every joint sequentially.",
                "action": {"tab": "truss-lab", "trussPreset": "asymmetric_truck_left"},
            },
            {
                "id": "arch-2-s3",
                "title": "Compare compression risk",
                "instruction": "Identify which red compression chords face Euler buckling first as H widens or load surges.",
                "intuition": "Tension members never buckle, whereas slim compressed chords require bracing.",
                "takeaway": "Compression geometry dominates bridge mass budgets.",
                "action": {"tab": "truss-lab", "trussPreset": "shallow_truss_overload"},
            },
        ],
    },
    {
        "id": "arch-lab-3",
        "unit_id": "arch3-urban-braess",
        "title": "Lab 3: Braess's Paradox, Induced Congestion & Road Tolls",
        "target_tab": "braess-lab",
        "goal": "Witness selfish Nash equilibrium slow commutes by +22.5 min and test closures/tolls.",
        "steps": [
            {
                "id": "arch-3-s1",
                "title": "Trigger Braess's Paradox",
                "instruction": "Run Braess Shortcut OPEN (delay=0) and see 100% of commuters pile onto S->A->B->E for 90.0 min trips.",
                "intuition": "Individually selfish switching ignores the delay inflicted onto all fellow artery drivers.",
                "takeaway": "Adding road capacity inside congested networks can degrade equilibrium travel time for everyone!",
                "action": {"tab": "braess-lab", "braessPreset": "braess_shortcut_paradox"},
            },
            {
                "id": "arch-3-s2",
                "title": "Pedestrianize shortcut bridge",
                "instruction": "Select Close / Pedestrians-Only Shortcut to watch commute time drop immediately back down to 67.5 min.",
                "intuition": "Removing the tempting shortcut eliminates dominant-strategy prisoner's dilemma routing.",
                "takeaway": "Real cities (Seoul Cheonggyecheon, NYC Times Square) sped up traffic by closing key links.",
                "action": {"tab": "braess-lab", "braessPreset": "closed_road_faster"},
            },
            {
                "id": "arch-3-s3",
                "title": "Sweep Pigouvian toll curve",
                "instruction": "Load Pigouvian Congestion Toll (24 min) or Off-Peak Demand (0.6x) to separate congestion regimes.",
                "intuition": "Pricing externalities restores social efficiency cleanly without breaking light-demand routes.",
                "takeaway": "Congestion pricing rescues Braess arteries cleanly at peak demand.",
                "action": {"tab": "braess-lab", "braessPreset": "pigouvian_toll_cure"},
            },
        ],
    },
    {
        "id": "arch-lab-4",
        "unit_id": "arch4-solar-envelope",
        "title": "Lab 4: Passive Solar Overhangs & Thermal Mass Flywheels",
        "target_tab": "solar-lab",
        "goal": "Achieve 24/24h thermal comfort winter AND summer purely through geometry and mass.",
        "steps": [
            {
                "id": "arch-4-s1",
                "title": "Harvest low 27° winter sun",
                "instruction": "Load Passivhaus Winter Harvest and confirm 74.5% winter sunlight passes below the 1.0 m eave.",
                "intuition": "High-heat-capacity interior concrete drinks midday solar gain smoothly without overheating.",
                "takeaway": "Thermal mass + R-32 glass flattens daily temperature swings to 2.2°C.",
                "action": {"tab": "solar-lab", "solarPreset": "passive_winter_harvest"},
            },
            {
                "id": "arch-4-s2",
                "title": "Block 73° summer glare passively",
                "instruction": "Flip season directly to Passivhaus Summer Shaded keeping identical 1.0 m overhang -> 0.0% sun penetration!",
                "intuition": "Earth's axial tilt geometry does the seasonal switching with zero moving parts!",
                "takeaway": "Proper eaves heat passively in January while shading 100% in July.",
                "action": {"tab": "solar-lab", "solarPreset": "passive_summer_shaded"},
            },
            {
                "id": "arch-4-s3",
                "title": "Expose glass-box greenhouse overheat",
                "instruction": "Compare Unshaded Glass Box Summer hitting 42.7°C without roof shading or slab inertia.",
                "intuition": "Unshaded low-mass towers convert sunshine straight into runaway indoor heat.",
                "takeaway": "Shading comes BEFORE cooling load sizing.",
                "action": {"tab": "solar-lab", "solarPreset": "glass_box_overheat"},
            },
        ],
    },
    {
        "id": "arch-lab-5",
        "unit_id": "arch5-seismic-dampers",
        "title": "Lab 5: Skyscraper Resonance, Taipei TMD & Base Isolation",
        "target_tab": "seismic-lab",
        "goal": "Slash 25x resonant earthquake sway via Den Hartog tuned mass dampers and base bearings.",
        "steps": [
            {
                "id": "arch-5-s1",
                "title": "Witness bare resonance amplification",
                "instruction": "Run Undamped Tower at 0.25 Hz and note dynamic sway shoots 25.0x static drift.",
                "intuition": "Lightly damped tall towers store seismic cyclic energy across beats until hinges yield.",
                "takeaway": "Static wind strength alone never guarantees resonant seismic survival.",
                "action": {"tab": "seismic-lab", "seismicPreset": "bare_tower_resonance"},
            },
            {
                "id": "arch-5-s2",
                "title": "Hang Taipei 101 pendulum",
                "instruction": "Select Taipei 101 Golden Pendulum (μ=5%, γ=0.95, ζ=0.14) and watch 0.25 Hz notch cut sway 80.5%!",
                "intuition": "Counter-phase inertial swing transfers primary tower kinetic energy into viscous damper heat.",
                "takeaway": "One single notch splits into twin heavily damped side shoulders.",
                "action": {"tab": "seismic-lab", "seismicPreset": "taipei_tmd_tuned"},
            },
            {
                "id": "arch-5-s3",
                "title": "Inspect base isolation decoupling",
                "instruction": "Load Mistuned Pendulum first, then compare Elastomeric Base Isolation (−99.2% sway at 0.25 Hz).",
                "intuition": "Detuning primary stiffness down to 0.10 Hz shifts the whole structure below damaging quake bands.",
                "takeaway": "Base isolation decouples critical hospitals cleanly from high-frequency shaking.",
                "action": {"tab": "seismic-lab", "seismicPreset": "seismic_base_isolation"},
            },
        ],
    },
    {
        "id": "arch-lab-6",
        "unit_id": "arch6-urban-ecology",
        "title": "Lab 6: Civic Resilience, Peak Shifting & Modal Urban Design",
        "target_tab": "braess-lab",
        "goal": "Connect urban heat mitigation, road diets, and seismic redundancy into city resilience.",
        "steps": [
            {
                "id": "arch-6-s1",
                "title": "Compare peak vs off-peak road geometry",
                "instruction": "Contrast Peak Paradox (90 min) against Low Off-Peak Demand (54 min) in the Braess network.",
                "intuition": "Non-linear congestion sensitivity turns extra lanes from help into gridlock magnets at peak hours.",
                "takeaway": "Transit priority beats chasing endless highway widening.",
                "action": {"tab": "braess-lab", "braessPreset": "low_demand_genuine_gain"},
            },
            {
                "id": "arch-6-s2",
                "title": "Pair envelope mass with urban shade",
                "instruction": "Inspect Passive Summer Shaded to measure peak heat reduction before touching mechanical HVAC.",
                "intuition": "Building-scale shade lowers aggregate grid AC demand peaks dramatically during heatwaves.",
                "takeaway": "Passive architecture prevents cascading urban grid blackouts.",
                "action": {"tab": "solar-lab", "solarPreset": "passive_summer_shaded"},
            },
            {
                "id": "arch-6-s3",
                "title": "Verify resilience against shifted quakes",
                "instruction": "Sweep quake_freq_hz from 0.10 to 0.45 Hz under TMD vs Base Isolation.",
                "intuition": "No single frequency assumption is safe without inspecting full spectral bandwidth.",
                "takeaway": "Resilient infrastructure engineers both structure AND network externalities together.",
                "action": {"tab": "seismic-lab", "seismicPreset": "taipei_tmd_tuned"},
            },
        ],
    },
]

ARCHITECTURE_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "arch-q1",
        "unit_id": "arch1-truss-statics",
        "question": "If you double the height H of a 12 m Warren bridge truss carrying identical center load, what happens to peak horizontal chord forces?",
        "options": [
            "They quadruple proportionally",
            "They stay unchanged",
            "They are cut roughly in half (larger internal moment lever arm!)",
            "They switch instantly from tension to torsion",
        ],
        "correct_index": 2,
        "explanation": "Resisting midspan bending moment M requires chord force T = M / H — doubling truss depth H halves chord axial stress!",
    },
    {
        "id": "arch-q2",
        "unit_id": "arch1-truss-statics",
        "question": "Why are interior center diagonals M7 and M8 near 0.0 kN under symmetric center loading, yet required in real bridges?",
        "options": [
            "Zero-force under symmetry wake up immediately whenever asymmetric live loads cross one side first!",
            "They only carry paint thickness",
            "They generate vertical uplift exclusively under snow",
            "Steel beams require even member counts only",
        ],
        "correct_index": 0,
        "explanation": "Moving traffic creates unequal left/right reactions, shifting vertical shear directly into interior diagonals.",
    },
    {
        "id": "arch-q3",
        "unit_id": "arch2-arches-beams",
        "question": "Why does Robert Hooke's inverted hanging chain form an ideal masonry arch curve?",
        "options": [
            "Reversing pure cable tension turns every block link along exact axial compression with zero tensile cracking!",
            "Hanging chains maximize lateral bending moments at crown tips",
            "Catenaries eliminate gravity load from foundations entirely",
            "Stone beams resist extreme tension far better than steel",
        ],
        "correct_index": 0,
        "explanation": "A flexible chain supports loads purely by tension along its tangent—flipping upside down guarantees zero bending and pure compression!",
    },
    {
        "id": "arch-q4",
        "unit_id": "arch2-arches-beams",
        "question": "According to Euler column buckling P_cr = π²EI / (KL)², how does doubling an unbraced steel column's height L alter its buckling load?",
        "options": [
            "Reduces buckling load by half (1/2)",
            "Reduces critical buckling capacity cleanly by 4x (inverse square 1/L²!)",
            "Increases buckling resistance by 2x",
            "Leaves strength untouched if cross-section area stays fixed",
        ],
        "correct_index": 1,
        "explanation": "Because buckling varies inversely with (KL)², doubling unsupported column height quarters stable compression capacity!",
    },
    {
        "id": "arch-q5",
        "unit_id": "arch3-urban-braess",
        "question": "How can adding a zero-travel-time express bridge between routes cleanly WORSEN every commuter's Wardrop travel time?",
        "options": [
            "Selfish drivers pile onto shared variable-delay arteries to cut their personal route—pushing system congestion above optimal split!",
            "Bridges increase highway speed limits negatively",
            "Adding edges breaks graph connectivity",
            "GPS systems forbid drivers from using shortcuts",
        ],
        "correct_index": 0,
        "explanation": "Dominant selfish routing switches everyone onto S->A->B->E, overloading BOTH congested S->A and B->E links cleanly from 67.5 to 90 min!",
    },
    {
        "id": "arch-q6",
        "unit_id": "arch3-urban-braess",
        "question": "Without tearing down the Braess shortcut physically, what policy intervention completely cures the +22.5 min paradox at peak demand?",
        "options": [
            "Widening the shortcut infinitely",
            "Adding a calibrated Pigouvian congestion toll (delay/cost >= 22.5 min) pricing negative routing externalities!",
            "Doubling vehicle demand scale simultaneously",
            "Turning intersections into three-way stop signs randomly",
        ],
        "correct_index": 1,
        "explanation": "Making the shortcut pay its true marginal congestion cost removes the selfish incentive to overload shared arteries.",
    },
    {
        "id": "arch-q7",
        "unit_id": "arch4-solar-envelope",
        "question": "How does a single fixed 1.0 m south-facing roof overhang warm a Passivhaus in winter yet shade it passively in summer?",
        "options": [
            "Roof tiles expand thermally in winter",
            "Steep 73° summer solstice rays hit the eave cleanly (100% blocked) while shallow 27° winter sun enters underneath!",
            "R-32 windows reflect infrared photons only in June",
            "Winter air absorbs all UV light above 500 meters",
        ],
        "correct_index": 1,
        "explanation": "Overhang shade length L = overhang * tan(altitude) switches cleanly between ~3.3 m shadow in summer vs ~0.5 m in winter!",
    },
    {
        "id": "arch-q8",
        "unit_id": "arch4-solar-envelope",
        "question": "Why does pairing passive solar glazing with interior concrete thermal mass prevent wild afternoon overheating?",
        "options": [
            "High specific heat capacity absorbs daytime kW pulses into slow temperature rises and releases warmth gradually overnight",
            "Concrete blocks outdoor wind infiltration directly",
            "Dark floors erase infrared radiation permanently",
            "Thermal mass lowers window U-value dynamically",
        ],
        "correct_index": 0,
        "explanation": "Mass acts like a thermal battery smoothing dT/dt spikes cleanly across 24-hour diurnal cycles.",
    },
    {
        "id": "arch-q9",
        "unit_id": "arch5-seismic-dampers",
        "question": "When Taipei 101 hangs a 660-ton Tuned Mass Damper (μ ≈ 5%), how does it eliminate the tower's single dangerous resonance spike?",
        "options": [
            "Freezes foundation anchors magnetically during shaking",
            "Splits the single 25x resonant peak into two smaller, heavily damped counter-phase side peaks (<6x sway!)",
            "Pushes natural frequency upward past 50 Hz",
            "Eliminates gravity loads from upper steel floors",
        ],
        "correct_index": 1,
        "explanation": "Adding a second tuned mass-spring-damper creates counter-phase inertia at f1, converting sharp resonance cleanly into twin low shoulders.",
    },
    {
        "id": "arch-q10",
        "unit_id": "arch5-seismic-dampers",
        "question": "What happens if an engineer hangs a Tuned Mass Damper tuned 35% OFF tower natural frequency (γ=1.35) with weak damping?",
        "options": [
            "It cuts sway even more effectively",
            "Counter-phase cancellation misses f1 cleanly, leaving a lethal ~23x resonant spike dangerously unattenuated!",
            "The tower stays rigid horizontally",
            "Base isolation activates automatically",
        ],
        "correct_index": 1,
        "explanation": "Off-tuned TMDs fail to create the out-of-phase inertial cancellation notch precisely where tower resonance lives.",
    },
    {
        "id": "arch-q11",
        "unit_id": "arch5-seismic-dampers",
        "question": "How do elastomeric/lead-rubber seismic base isolators cut 0.25 Hz earthquake building sway by >99%?",
        "options": [
            "Shifting whole-structure natural frequency DOWN (~0.10 Hz) on flexible pads—so fast quake ground shakes beneath a mostly stationary mass!",
            "Locking steel columns tighter directly into granite bedrock",
            "Doubling upper skyscraper roof mass",
            "Converting horizontal S-waves cleanly into sound",
        ],
        "correct_index": 0,
        "explanation": "By inserting soft lateral shear compliance at the base, seismic frequencies above √2 f1 experience intense roll-off attenuation.",
    },
    {
        "id": "arch-q12",
        "unit_id": "arch6-urban-ecology",
        "question": "Why does replacing black asphalt alleys with reflective canopies and permeable tree trenches directly cool whole neighborhoods overnight?",
        "options": [
            "High albedo reflects solar flux while moisture evapotranspiration shifts incoming heat cleanly away from stored sensible asphalt heat!",
            "Reflective surfaces stop atmospheric wind shear",
            "Trees consume carbon dioxide adiabatically at night",
            "Permeable concrete traps higher groundwater temperatures",
        ],
        "correct_index": 0,
        "explanation": "Black dark surfaces store extreme thermal mass re-radiating infrared all night; high albedo + shade + green evapotranspiration break Urban Heat Islands.",
    },
]

ARCHITECTURE_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "arch-r1",
        "unit_id": "arch1-truss-statics",
        "topic": "Truss Depth vs Internal Member Stress",
        "prompt": "Why did flattening our Warren truss height from 3.5 m down to 1.5 m trigger severe structural overload without adding extra truck load?",
        "rubric_criteria": [
            "Relates midspan bending moment M directly to chord tension/compression F = M / H",
            "Identifies diagonal angle sine shrink forcing larger axial loads along diagonals",
            "Concludes increasing depth trades slight diagonal length for massive FoS safety margin",
        ],
        "model_answer": "Bending resistance equals chord force times lever-arm height H. Cutting H by more than half triples chord compression and tension up to 240 kN cleanly above member limits.",
    },
    {
        "id": "arch-r2",
        "unit_id": "arch2-arches-beams",
        "topic": "Compression Arches & Column Buckling",
        "prompt": "Compare tension-member yielding against Euler compression buckling P_cr = π²EI/(KL)² in long-span bridges and slender columns.",
        "rubric_criteria": [
            "Explains tension pulls fibers straight whereas compression triggers sudden lateral elastic instability",
            "Cites 1/L² unbraced length sensitivity and role of lateral cross-bracing",
            "Connects catenary shapes to eliminating bending tension in masonry spans",
        ],
        "model_answer": "Tension members safely resist up to material yield strength. Slim compression chords deflect sideways and collapse via Euler buckling long before steel yields—requiring deeper cross-sections I, bracing (shorter effective L), or pure catenary compression paths.",
    },
    {
        "id": "arch-r3",
        "unit_id": "arch3-urban-braess",
        "topic": "Braess's Paradox & Congestion Pricing",
        "prompt": "Explain why opening an instant cross-town expressway worsened peak commutes from 67.5 to 90 min, and give two distinct cures.",
        "rubric_criteria": [
            "Shows Wardrop Nash switching shifts 100% flow onto both variable-congestion links S->A and B->E",
            "Contrasts selfish individual shortcut savings against collective externality imposed on others",
            "Names both physical road closure/pedestrianization AND Pigouvian congestion tolling (>=22.5 min)",
        ],
        "model_answer": "Drivers chase shorter personal steps along S->A->B->E even as their extra cars slow S->A and B->E for everyone. Closing the bridge or tolling it removes the perverse equilibrium and restores balanced 67.5 min flow.",
    },
    {
        "id": "arch-r4",
        "unit_id": "arch4-solar-envelope",
        "topic": "Seasonal Overhang & Thermal Mass Synergy",
        "prompt": "Why do passive solar houses require BOTH calibrated south roof overhangs AND heavy indoor thermal mass rather than just triple-pane glass alone?",
        "rubric_criteria": [
            "Uses high summer vs low winter solar altitude angle difference to filter solstice light passively",
            "Explains why low thermal mass overheats midday and freezes swiftly after sunset",
            "Connects R-value airtightness with concrete/masonry heat flywheel buffering",
        ],
        "model_answer": "Glass without overhangs overheats past 40°C in July; overhangs + glass without thermal mass cause sharp daily temperature swings. Pairing seasonal shading geometry with high heat capacity slabs smooths 24h indoor temperature effortlessly.",
    },
    {
        "id": "arch-r5",
        "unit_id": "arch5-seismic-dampers",
        "topic": "Tuned Mass Dampers vs Base Isolation",
        "prompt": "Contrast how a roof Tuned Mass Damper (Taipei 101) and Seismic Base Isolation each defeat destructive 0.25 Hz earthquake resonance.",
        "rubric_criteria": [
            "Explains TMD swings out-of-phase near f1, splitting one sharp peak into two damped side shoulders",
            "Explains base isolation lowers whole-building frequency (0.10 Hz) on flexible elastomeric bearings",
            "Notes critical importance of tuning accuracy γ and bearing displacement clearances",
        ],
        "model_answer": "A roof TMD absorbs modal energy at structural resonance via tuned counter-phase damping, slashing sway ~80%. Base isolation puts flexible bearings under the foundation to lower natural frequency far below incoming earthquake bands—cutting upper floor acceleration >95%.",
    },
    {
        "id": "arch-r6",
        "unit_id": "arch6-urban-ecology",
        "topic": "Designing Heat- & Shock-Resilient Cities",
        "prompt": "Synthesize structural redundancy, induced-demand street geometry, and passive cooling into a neighborhood resilience blueprint.",
        "rubric_criteria": [
            "Replaces induced-capacity roads with walkable/transit networks avoiding Braess congestion traps",
            "Applies passive shading, green canopies & high-albedo roofs to slash heat-wave blackout risk",
            "Integrates seismic damping or base isolation on lifeline hospitals and bridges",
        ],
        "model_answer": "Resilient cities design networks rather than isolated parts: reallocating congested car shortcuts to transit, cooling streets passively with geometry and shade rather than peak AC, and isolating hospitals structurally.",
    },
]

ARCHITECTURE_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "Robert Hooke — Catenary Arch Anagram (1675)",
        "finding": "\"As hangs the flexible line, so but inverted will stand the rigid arch\"—founding tension-compression shell dualities.",
        "lesson": "Force follows geometry: let shape carry loads in pure compression instead of fighting bending!",
    },
    {
        "title": "Leonhard Euler — Elastic Column Buckling Law (1757)",
        "finding": "Derived exact stability limit P_cr = π²EI/(KL)² showing tall slender columns snap geometrically before steel yields.",
        "lesson": "Stiffness EI and bracing length L govern compressive survival more than raw strength alone.",
    },
    {
        "title": "James Warren — Triangulated Truss Patents (1848)",
        "finding": "Standardized lightweight equilateral triangular bays splitting dead/live bridge loads cleanly between chords and diagonals.",
        "lesson": "Triangular trusses span rivers cleanly using minimal steel compared to solid girders.",
    },
    {
        "title": "Dietrich Braess — Traffic Equilibrium Paradox (1968)",
        "finding": "Proved mathematically that adding a cost-free express link inside a congested Wardrop network slows EVERY traveler cleanly.",
        "lesson": "Selfish human routing optimizes personal steps—not system efficiency!",
    },
    {
        "title": "Den Hartog & Taipei 101 Golden Pendulum (1928–2004)",
        "finding": "Derived optimal TMD mass/damping splitting—crowned by Taipei 101's 660-ton suspended steel sphere cutting typhoon sway.",
        "lesson": "A small counter-phase secondary oscillator tames giant resonant skyscrapers safely.",
    },
    {
        "title": "Passivhaus & Base Isolation Standards (1991–Modern)",
        "finding": "Cut heating/cooling loads ~90% via solar eaves & thermal mass while elastomeric bearings let hospitals survive major earthquakes intact.",
        "lesson": "Passive physics outlasts brute-force mechanical fixes under extreme stress.",
    },
]

ARCHITECTURE_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Structures: Or Why Things Don't Fall Down",
        "author": "J.E. Gordon",
        "category": "Classic Intuition",
        "why": "Unmatched witty crystal-clear guide to stress, strain, trusses, arches, buckling & structural disasters.",
    },
    {
        "title": "Why Buildings Stand Up & Why Buildings Fall Down",
        "author": "Mario Salvadori & Matthys Levy",
        "category": "Structural Storytelling",
        "why": "Visual engineering tours through domes, skyscrapers, earthquake dampers & famous collapse forensics.",
    },
    {
        "title": "Algorithmic Game Theory — Selfish Routing (Ch. 18)",
        "author": "Tim Roughgarden",
        "category": "Urban Networks",
        "why": "Rigorous intuitive derivation of Braess's Paradox, Wardrop equilibrium & Price of Anarchy.",
    },
    {
        "title": "Sun, Wind & Light: Architectural Design Strategies",
        "author": "G.Z. Brown & Mark DeKay",
        "category": "Passive Environmental Design",
        "why": "Comprehensive pattern handbook linking sun angles, roof overhangs, thermal mass & passive ventilation.",
    },
]

ARCHITECTURE_GLOSSARY: list[dict[str, str]] = [
    {"term": "Statically Determinate Truss", "definition": "Pin-jointed triangular frame satisfying m + r = 2j solvable solely from static equilibrium."},
    {"term": "Tension vs Compression", "definition": "Positive pulling stretch vs negative squeezing thrust along structural members."},
    {"term": "Zero-Force Member", "definition": "Member carrying zero load under symmetric static cases yet essential under moving live loads."},
    {"term": "Factor of Safety (FoS)", "definition": "Ratio of member failure capacity to peak actual applied force (minimum >1.5 typical)."},
    {"term": "Euler Critical Buckling", "definition": "Sudden lateral snap instability P_cr = π²EI/(KL)² affecting slim compressed columns."},
    {"term": "Catenary Compression Arch", "definition": "Inverted hanging-chain geometry transmitting roof/bridge weight cleanly purely in compression."},
    {"term": "Braess's Paradox", "definition": "Counterintuitive equilibrium effect where opening a fast shortcut worsens ALL commuters' trip times."},
    {"term": "Wardrop Nash Equilibrium", "definition": "Traffic state where every commuter holds equal route latency and zero solo switch speeds them up."},
    {"term": "Price of Anarchy (PoA)", "definition": "Ratio between selfish user-equilibrium travel latency and coordinated social optimum."},
    {"term": "Pigouvian Congestion Toll", "definition": "Dynamic road fee forcing selfish drivers to internalize downstream congestion externalities."},
    {"term": "Solar Solstice Altitude", "definition": "Seasonal noon sun angle (steep ~73° summer vs shallow ~27° winter) driving eave shading math."},
    {"term": "Overhang Eave Shading", "definition": "Fixed architectural projection calibrated to block high summer glare while welcoming low winter heat."},
    {"term": "Thermal Mass Flywheel", "definition": "High-heat-capacity interior concrete/stone smoothing outdoor diurnal temperature spikes cleanly."},
    {"term": "Natural Sway Frequency (f_1)", "definition": "Fundamental horizontal oscillation frequency inversely tied to building height (~10 / stories Hz)."},
    {"term": "Resonance Amplification", "definition": "Destructive growth in sway amplitude when earthquake shaking matches building natural frequency."},
    {"term": "Tuned Mass Damper (TMD)", "definition": "Secondary suspended mass-spring-damper oscillating out-of-phase to siphon seismic/wind energy."},
    {"term": "Den Hartog Optimum Tuning", "definition": "Exact mass/tuning/damping law splitting resonant spikes into two flat low-amplitude shoulders."},
    {"term": "Seismic Base Isolation", "definition": "Flexible elastomeric foundation bearings shifting structural frequency low below quake energy."},
]

ARCHITECTURE_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "O1h_16U_U2U",
        "title": "Every Kind of Bridge Explained in 15 Minutes",
        "channel": "Practical Engineering",
        "focus": "Truss compression/tension chords, arches & load paths",
    },
    {
        "youtube_id": "cALezV_Fwi0",
        "title": "Braess's Paradox: Why Adding Roads Slows Traffic",
        "channel": "Up and Atom",
        "focus": "Selfish Nash routing equilibrium & counterintuitive road closures",
    },
    {
        "youtube_id": "jW9Pv_cVyhc",
        "title": "What is a Tuned Mass Damper?",
        "channel": "Practical Engineering",
        "focus": "Resonant skyscraper sway, Taipei 101 pendulum & counter-phase damping",
    },
    {
        "youtube_id": "qt2j2gn0yWc",
        "title": "How Earthquake Bearings Work (Base Isolation)",
        "channel": "Practical Engineering",
        "focus": "Lead-rubber elastomeric bearings decoupling buildings from seismic ground motion",
    },
]

ARCHITECTURE_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1
    {"id": "arch-c1", "unit_id": "arch1-truss-statics", "topic": "Truss Determinacy", "difficulty": "easy", "card_type": "formula", "front": "State the 2D pin-jointed truss static determinacy rule relating members m, reactions r, and joints j.", "back": "m + r = 2j (each joint supplies 2 equilibrium equations ΣFx=0, ΣFy=0).", "hint": "Test 7 joints, 11 members, 3 reactions: 11+3 = 14 = 2(7).", "formula_or_smiles": "m + r = 2j"},
    {"id": "arch-c2", "unit_id": "arch1-truss-statics", "topic": "Chord Stress vs Depth", "difficulty": "medium", "card_type": "intuition", "front": "Why does making a simple beam or Warren bridge twice as tall cut top/bottom chord axial forces roughly in half?", "back": "Bending moment resistance T*H stays constant—doubling lever-arm depth H directly halves internal axial tension & compression!", "hint": "Torque = Force x Lever Arm.", "formula_or_smiles": "F_chord ~ M / H"},
    {"id": "arch-c3", "unit_id": "arch1-truss-statics", "topic": "Symmetric Zero-Force Bar", "difficulty": "medium", "card_type": "concept", "front": "Why don't bridge engineers delete truss diagonals that show 0.0 kN axial force under balanced dead load?", "back": "Moving asymmetric trucks/trains wake up vertical shear straight across those interior diagonals instantly!", "hint": "Live load breaks symmetry.", "formula_or_smiles": "Live Asymmetric Shear -> |F| > 0"},
    {"id": "arch-c4", "unit_id": "arch1-truss-statics", "topic": "Top vs Bottom Deck State", "difficulty": "easy", "card_type": "concept", "front": "In a simply supported span sagging gently downward under traffic, which truss chord is under compression vs tension?", "back": "Top chord squeezes into COMPRESSION (−), while bottom deck chord stretches cleanly in TENSION (+).", "hint": "Smile curve: top shrinks, bottom stretches.", "formula_or_smiles": "Top = Comp(-), Bottom = Tens(+)"},
    {"id": "arch-c5", "unit_id": "arch1-truss-statics", "topic": "Factor of Safety", "difficulty": "easy", "card_type": "formula", "front": "How is structural Factor of Safety (FoS) defined from member capacity vs peak axial demand?", "back": "FoS = Capacity / max|F| — requiring FoS > 1.0 strictly (typically 1.5–2.0+) to handle unmodeled gusts & wear.", "hint": "Capacity divided by worst member load.", "formula_or_smiles": "FoS = Capacity / max|F|"},
    {"id": "arch-c6", "unit_id": "arch1-truss-statics", "topic": "Why Triangles Stay Rigid", "difficulty": "easy", "card_type": "intuition", "front": "Why do four pin-connected steel bars collapse sideways effortlessly into a parallelogram while three bars form a rigid truss?", "back": "SSS triangle congruence locks interior angles uniquely from edge lengths alone, unlike 4+ sided polygons!", "hint": "Adding one diagonal cuts a rectangle into 2 rigid triangles.", "formula_or_smiles": "3 edges fix angles"},

    # Unit 2
    {"id": "arch-c7", "unit_id": "arch2-arches-beams", "topic": "Hooke's Catenary Inversion", "difficulty": "medium", "card_type": "concept", "front": "What structural principle did Robert Hooke discover linking hanging chains directly to masonry stone arches?", "back": "Inverting a hanging pure-tension chain creates an arch carrying uniform gravity purely along axial COMPRESSION with zero bending!", "hint": "Zero tensile cracks inside mortar joints.", "formula_or_smiles": "Inverted Catenary = Pure Compression"},
    {"id": "arch-c8", "unit_id": "arch2-arches-beams", "topic": "Euler Buckling Scaling", "difficulty": "medium", "card_type": "formula", "front": "Write Euler's critical buckling load P_cr for an elastic compression column of length L and flexural rigidity EI.", "back": "P_cr = π² E I / (K L)² — making buckling 4x easier whenever unsupported length L doubles!", "hint": "Inverse square of effective column height.", "formula_or_smiles": "P_cr = pi^2 E I / (K L)^2"},
    {"id": "arch-c9", "unit_id": "arch2-arches-beams", "topic": "Ties vs Struts Asymmetry", "difficulty": "easy", "card_type": "intuition", "front": "Why can slender steel cables span 100+ meters safely in tension yet snap instantly under modest compression?", "back": "Tension stretches fibers back toward straight equilibrium; compression amplifies tiny imperfections laterally into Euler buckling!", "hint": "Push on a rope vs pull on a rope.", "formula_or_smiles": "Buckling strikes compression ONLY"},
    {"id": "arch-c10", "unit_id": "arch2-arches-beams", "topic": "Arch Lateral Thrust", "difficulty": "medium", "card_type": "concept", "front": "Why do wide shallow stone arches require massive masonry abutments or tie rods at their bases?", "back": "Shallow arch curvature redirects downward roof weight outward into intense horizontal thrust wanting to splay walls apart!", "hint": "Tie-rod keeps ends from spreading.", "formula_or_smiles": "H_thrust = w L^2 / (8 rise)"},
    {"id": "arch-c11", "unit_id": "arch2-arches-beams", "topic": "I-Beam Flange Geometry", "difficulty": "easy", "card_type": "concept", "front": "Why does an I-beam concentrate most steel at top/bottom flanges leaving a thin middle web?", "back": "Moment of inertia I = ∫ y² dA rewards placing material far from the neutral center axis where bending stress peaks!", "hint": "Neutral middle carries almost zero bending stress.", "formula_or_smiles": "I ~ integral(y^2 dA)"},
    {"id": "arch-c12", "unit_id": "arch2-arches-beams", "topic": "Effective Length Factor K", "difficulty": "hard", "card_type": "formula", "front": "Between pin-pin (K=1.0), fixed-fixed (K=0.5), and flagpole cantilever (K=2.0), which column buckles easiest?", "back": "Cantilever fixed-free (K=2.0) has 16x LOWER buckling capacity than fixed-fixed (K=0.5) at equal height!", "hint": "Compare 1/(2^2) vs 1/(0.5^2).", "formula_or_smiles": "K=2 -> 16x weaker vs K=0.5"},

    # Unit 3
    {"id": "arch-c13", "unit_id": "arch3-urban-braess", "topic": "Braess's Paradox", "difficulty": "easy", "card_type": "concept", "front": "In Braess's Paradox, why does adding a zero-delay express road between two paths slow EVERY commuter from 67.5 to 90 min?", "back": "Greedy individual switching locks everyone onto S->A->B->E, saturating both shared congestion-sensitive arteries simultaneously!", "hint": "Individual optimization ≠ social optimum.", "formula_or_smiles": "Closed 67.5m < Open 90.0m"},
    {"id": "arch-c14", "unit_id": "arch3-urban-braess", "topic": "Wardrop Nash Condition", "difficulty": "medium", "card_type": "concept", "front": "How do transportation engineers define a Wardrop User Equilibrium across urban street paths?", "back": "All used paths carry equal latency, and zero lone commuter can shave commute time by switching routes unilaterally.", "hint": "Exact transport analog of Nash equilibrium.", "formula_or_smiles": "Nash Eq: No solo switch saves min"},
    {"id": "arch-c15", "unit_id": "arch3-urban-braess", "topic": "Price of Anarchy", "difficulty": "medium", "card_type": "formula", "front": "In our classic linear Braess diamond (90 min Nash vs 67.5 min optimum), compute the exact Price of Anarchy.", "back": "PoA = 90.0 / 67.5 = 4/3 ≈ 1.333 (Roughgarden & Tardos tight worst-case bound for linear latency networks!).", "hint": "Ratio of selfish to optimal travel time.", "formula_or_smiles": "PoA = 90 / 67.5 = 4/3"},
    {"id": "arch-c16", "unit_id": "arch3-urban-braess", "topic": "Pigouvian Congestion Cure", "difficulty": "medium", "card_type": "intuition", "front": "What minimum congestion toll d on shortcut A->B restores the optimal 67.5 min split in our 45-min demand Braess network?", "back": "Toll d >= 22.5 min (45 − 0.5*45 = 22.5) makes selfish switching unattractive cleanly at peak load.", "hint": "Matches the full +22.5 min externality.", "formula_or_smiles": "Toll >= 22.5 min -> Eq 67.5 min"},
    {"id": "arch-c17", "unit_id": "arch3-urban-braess", "topic": "When Shortcuts Actually Help", "difficulty": "easy", "card_type": "intuition", "front": "Why did closing the express link speed peak demand (1.0x) yet slow off-peak demand (0.6x)?", "back": "At light demand, variable arteries carry tiny congestion—so sharing them still stays faster than taking slow 45-min fixed detours!", "hint": "Paradox requires congestion gradient > detour cost.", "formula_or_smiles": "Off-peak: 54.0m < 58.5m"},
    {"id": "arch-c18", "unit_id": "arch3-urban-braess", "topic": "Induced Demand Loop", "difficulty": "easy", "card_type": "concept", "front": "Beyond Braess switching, why do wider urban freeways frequently fill straight back up within 3–5 years?", "back": "Lowered initial travel cost triggers latent trips, mode shifts off transit & farther sprawl until marginal delay re-equilibrates!", "hint": "Supply of lanes induces demand toward congestion ceiling.", "formula_or_smiles": "Wider lanes -> Equilibrium refill"},

    # Unit 4
    {"id": "arch-c19", "unit_id": "arch4-solar-envelope", "topic": "Passive Eave Shadow Math", "difficulty": "medium", "card_type": "formula", "front": "Given overhang length L_ov and noon solar altitude α, compute vertical shadow height cast down a 2.0 m south window.", "back": "Shadow drop = L_ov * tan(α) — steep 73° summer gives ~3.3 m shadow from 1 m eave, while shallow 27° winter casts just ~0.51 m!", "hint": "Tangent scales sharply past 45°.", "formula_or_smiles": "Shadow = L_ov * tan(alpha)"},
    {"id": "arch-c20", "unit_id": "arch4-solar-envelope", "topic": "Thermal Mass Flywheel", "difficulty": "easy", "card_type": "concept", "front": "Why does exposed interior stone or concrete keep passive solar rooms steady even when outdoor temperatures swing wildly?", "back": "High volumetric thermal capacitance C buffers daytime solar kW bursts and radiates steady warmth overnight.", "hint": "Large C lowers dT/dt amplitude.", "formula_or_smiles": "dT/dt = Q_net / C"},
    {"id": "arch-c21", "unit_id": "arch4-solar-envelope", "topic": "Night Flush Ventilation", "difficulty": "easy", "card_type": "concept", "front": "How do high-mass buildings cool back down naturally without air conditioners during hot summer weeks?", "back": "Open vents between 22:00 and 06:00 whenever cool night air (< indoor T) flushes stored slab heat outdoors!", "hint": "Pre-cool concrete flywheel for tomorrow's sun.", "formula_or_smiles": "Night T_out < T_in -> Passive Purge"},
    {"id": "arch-c22", "unit_id": "arch4-solar-envelope", "topic": "R-Value & Heat Loss", "difficulty": "easy", "card_type": "formula", "front": "How does doubling wall/window R-value from R-16 to R-32 change conductive heat loss ΔT/R?", "back": "Halves conductive heat flux directly—allowing small internal gains (people, laptops, low winter sun) to hold 22°C effortlessly!", "hint": "Passivhaus targets continuous airtight thermal wraps.", "formula_or_smiles": "Q_cond = (T_out - T_in) / R"},
    {"id": "arch-c23", "unit_id": "arch4-solar-envelope", "topic": "Glass Box Greenhouse Effect", "difficulty": "medium", "card_type": "intuition", "front": "Why do unshaded all-glass curtain-wall towers overheat catastrophically even on cool crisp 22°C spring afternoons?", "back": "Shortwave sunlight penetrates glass easily, heats interior surfaces, and re-emitted longwave IR stays trapped indoors unless shaded OUTSIDE!", "hint": "Exterior shading beats interior blinds.", "formula_or_smiles": "Shade OUTSIDE before glass"},
    {"id": "arch-c24", "unit_id": "arch4-solar-envelope", "topic": "East/West Glare Trap", "difficulty": "medium", "card_type": "concept", "front": "Why don't horizontal roof eaves protect west-facing windows from intense late-afternoon summer heat?", "back": "Setting western sun strikes nearly horizontally (low altitude α < 25°), slipping completely underneath horizontal overhangs!", "hint": "Use vertical fins or minimal glazing East/West.", "formula_or_smiles": "South=Horizontal Eave, West=Vertical Fin"},

    # Unit 5
    {"id": "arch-c25", "unit_id": "arch5-seismic-dampers", "topic": "Skyscraper Natural Period", "difficulty": "easy", "card_type": "formula", "front": "Roughly how do structural engineers estimate a steel/concrete tower's fundamental sway period T_1 (in seconds) from story count N?", "back": "T_1 ≈ N / 10 seconds (so a 40-story building sways around 4 seconds -> f_1 ≈ 0.25 Hz!).", "hint": "Tall skyscrapers match slow quake surface waves!", "formula_or_smiles": "T_1 ~ N / 10 s (f_1 = 1/T_1)"},
    {"id": "arch-c26", "unit_id": "arch5-seismic-dampers", "topic": "Bare Resonance Factor", "difficulty": "medium", "card_type": "formula", "front": "At exact resonant frequency ω = ω_1 on an undamped tower with ζ_1 = 0.02 intrinsic damping, what is the dynamic amplification factor 1/(2ζ_1)?", "back": "1 / (2 × 0.02) = 25.0x! Every earthquake pulse pushes in exact sync with existing building sway.", "hint": "Pushing a playground swing in phase.", "formula_or_smiles": "Amp_res = 1 / (2 zeta_1) = 25x"},
    {"id": "arch-c27", "unit_id": "arch5-seismic-dampers", "topic": "Den Hartog Dual Peak Split", "difficulty": "medium", "card_type": "concept", "front": "What happens to the resonance spectrum when you attach a properly tuned Tuned Mass Damper (μ = 5%) to a tower roof?", "back": "The single lethal 25x spike splits cleanly into a deep notch at f_1 plus two modest well-damped side peaks (<6x sway)!", "hint": "Anti-resonance counter-phase inertia.", "formula_or_smiles": "1 Peak (25x) -> 2 Low Shoulders (<6x)"},
    {"id": "arch-c28", "unit_id": "arch5-seismic-dampers", "topic": "Optimum TMD Mass Ratio", "difficulty": "medium", "card_type": "intuition", "front": "Why do real landmarks like Taipei 101 use ~1–5% modal mass for their pendulums rather than 40%?", "back": "Just 2–5% oscillating out-of-phase cuts sway >75–80% while saving priceless upper-floor structural weight and real estate.", "hint": "Higher μ widens bandwidth slowly while costing mass.", "formula_or_smiles": "mu = 0.02..0.05 (~80% sway cut)"},
    {"id": "arch-c29", "unit_id": "arch5-seismic-dampers", "topic": "Mistuned TMD Hazard", "difficulty": "hard", "card_type": "intuition", "front": "Why did tuning a damper 35% too stiff (γ=1.35) with weak damping restore ~23x collapse risk?", "back": "Coupled mode shapes avoid damping cleanly when secondary stiffness decouples from primary resonance!", "hint": "Optimal Den Hartog tuning γ_opt = 1/(1 + μ) ≈ 0.95.", "formula_or_smiles": "gamma_opt = 1 / (1 + mu)"},
    {"id": "arch-c30", "unit_id": "arch5-seismic-dampers", "topic": "Seismic Base Isolation Physics", "difficulty": "easy", "card_type": "concept", "front": "Contrast Roof TMD vs Base Isolation: how does a lead-rubber bearing hospital survive intense 0.25–1 Hz ground shaking?", "back": "Lowering whole-building natural frequency down near ~0.10 Hz lets the foundation glide laterally beneath a nearly still superstructure!", "hint": "Decouples ground acceleration from upper floors.", "formula_or_smiles": "Soft Bearings -> Shift f_1 << f_quake"},

    # Unit 6
    {"id": "arch-c31", "unit_id": "arch6-urban-ecology", "topic": "Urban Heat Island Causes", "difficulty": "easy", "card_type": "concept", "front": "Name the two biggest physical drivers making dense asphalt downtowns 3–7°C hotter at night than surrounding parks.", "back": "Low-albedo dark asphalt absorbing massive solar thermal mass PLUS deep street canyons trapping longwave sky cooling!", "hint": "Lack of vegetation evapotranspiration compounds heat.", "formula_or_smiles": "Dark Albedo + Low Sky-View = UHI"},
    {"id": "arch-c32", "unit_id": "arch6-urban-ecology", "topic": "Transit Walkshead Geometry", "difficulty": "easy", "card_type": "concept", "front": "Why do interconnected human-scale street grids boost bus/rail ridership far more than cul-de-sac suburban pods at identical density?", "back": "Direct pedestrian permeability slashes detour distance into the 400–600 m walkable circle around stations.", "hint": "Grid permeability shrinks effective walkshed radius.", "formula_or_smiles": "Short Grid Blocks -> High Catchment"},
    {"id": "arch-c33", "unit_id": "arch6-urban-ecology", "topic": "Sponge-City Peak Attenuation", "difficulty": "medium", "card_type": "intuition", "front": "How do bioswales, permeable pavements, and retention parks protect downstream concrete storm sewers?", "back": "Delaying and infiltrating peak cloudburst runoff widens the hydrograph tail smoothly below culvert overflow threshold.", "hint": "Exact hydraulic analog of thermal mass buffering!", "formula_or_smiles": "Retention Delay -> Cut Peak Flood"},
    {"id": "arch-c34", "unit_id": "arch6-urban-ecology", "topic": "Embodied vs Operational Carbon", "difficulty": "medium", "card_type": "concept", "front": "Contrast 'Operational Carbon' vs 'Embodied Carbon' in net-zero building lifecycles.", "back": "Operational comes from decades of HVAC/lighting energy; Embodied is upfront CO2 locked inside cement, steel, and aluminum!", "hint": "Deep timber & Passivhaus envelopes slash both.", "formula_or_smiles": "Total CO2 = Embodied + Operational"},
    {"id": "arch-c35", "unit_id": "arch6-urban-ecology", "topic": "Street Canyon Wind Tunnel", "difficulty": "medium", "card_type": "intuition", "front": "Why do sheer slab skyscrapers plunging straight to sidewalks create fierce pedestrian wind gusts at corners?", "back": "High-altitude wind hitting broad facades gets driven downward cleanly into street-level corner jets unless broken by podium setbacks!", "hint": "Setbacks deflect downwash above street canopy.", "formula_or_smiles": "Podium Setback Cuts Downwash Gusts"},
    {"id": "arch-c36", "unit_id": "arch6-urban-ecology", "topic": "Adaptive Structural Redundancy", "difficulty": "easy", "card_type": "concept", "front": "Why do modern codes prioritize ductile load-path redistribution over pure brittle strength?", "back": "If one chord yields locally, ductile frames redistribute force through alternate load paths cleanly with visible warning instead of brittle collapse!", "hint": "Graceful yielding beats sudden fracture.", "formula_or_smiles": "Redundancy + Ductility = Safe Failure"},
]


def get_full_architecture_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "architecture",
        "title": "Architecture, Structures & Urban Systems",
        "subtitle": "2D Truss Stress Solver, Braess's Paradox Traffic Equilibrium, Passive Solar Thermal Envelope & Seismic Tuned Mass Dampers",
        "units": ARCHITECTURE_UNITS,
        "labs": ARCHITECTURE_LABS,
        "truss_presets": TRUSS_PRESETS,
        "braess_presets": BRAESS_PRESETS,
        "solar_presets": SOLAR_PRESETS,
        "seismic_presets": SEISMIC_PRESETS,
        "quiz_questions": ARCHITECTURE_QUIZ_QUESTIONS,
        "rubric_challenges": ARCHITECTURE_RUBRIC_CHALLENGES,
        "landmarks": ARCHITECTURE_LANDMARKS,
        "library": ARCHITECTURE_LIBRARY,
        "glossary": ARCHITECTURE_GLOSSARY,
        "related_videos": ARCHITECTURE_RELATED_VIDEOS,
        "srs_cards": ARCHITECTURE_SRS_CARDS,
    }
