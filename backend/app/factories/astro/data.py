"""Curriculum units, guided labs, quiz bank, rubric challenges, atlas, glossary & SRS cards for Astronomy & Astrophysics."""

from __future__ import annotations

from typing import Any

ASTRO_UNITS: list[dict[str, Any]] = [
    {
        "id": "ast1-orbits",
        "code": "Unit 1",
        "title": "Keplerian Orbits & Escape Velocity",
        "subtitle": "Why Comets Whip Fast Past the Sun & Crawl Through Outer Darkness",
        "duration_min": 20,
        "accent": "#818cf8",
        "description": "Ellipses balance kinetic and gravitational potential energy: equal areas swept in equal times force fast perihelion slingshots.",
        "key_concepts": ["Kepler 3rd Law T^2 = a^3/M", "Equal Areas Law", "Eccentricity e", "Vis-Viva Speed", "Escape Velocity sqrt(2)v"],
    },
    {
        "id": "ast2-light",
        "code": "Unit 2",
        "title": "Light, Blackbodies & Spectroscopy",
        "subtitle": "Reading Star Temperature & Element Barcodes From Across the Galaxy",
        "duration_min": 20,
        "accent": "#38bdf8",
        "description": "Hotter blackbodies shift peak wavelength bluer (Wien's law), while electron quantum jumps stamp element fingerprints onto starlight.",
        "key_concepts": ["Wien Peak Law", "Stefan–Boltzmann L ~ R^2 T^4", "Absorption Barcodes", "Doppler Shift", "Inverse-Square Dimming"],
    },
    {
        "id": "ast3-stars",
        "code": "Unit 3",
        "title": "Stellar Evolution & the H–R Diagram",
        "subtitle": "Why Blue Supergiants Die Young While Dim Red Dwarfs Outlive Trillions of Years",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": "Luminosity climbs ruthlessly as M^3.5, causing massive stars to burn out millions of times faster before collapsing into neutron stars or black holes.",
        "key_concepts": ["Main Sequence M^3.5", "O-B-A-F-G-K-M Sequence", "Electron Degeneracy", "Chandrasekhar 1.44 Msun", "Core-Collapse Supernova"],
    },
    {
        "id": "ast4-exoplanets",
        "code": "Unit 4",
        "title": "Exoplanets & Transit Detection",
        "subtitle": "Spotting Earth-Sized Worlds From 0.01% Starlight Dips & Radial Wobbles",
        "duration_min": 18,
        "accent": "#10b981",
        "description": "Even when planets vanish in a star's glare, periodic brightness dips (R_p/R_*)^2 and stellar Doppler wobbles reveal orbit size, mass, and atmosphere.",
        "key_concepts": ["Transit Depth (Rp/R*)^2", "Radial Velocity Wobble", "Habitable Zone", "Tidal Locking", "Transmission Spectra"],
    },
    {
        "id": "ast5-galaxies",
        "code": "Unit 5",
        "title": "Galaxies, Dark Matter & Cosmic Redshift",
        "subtitle": "Flat Rotation Curves & Hubble's Expanding Metric Stretching Starlight",
        "duration_min": 20,
        "accent": "#a855f7",
        "description": "Outer stars orbit far too fast for visible mass alone, implicating dark matter halos, while stretching space redshifts distant H-alpha spectra.",
        "key_concepts": ["Flat Rotation Curves", "Dark Matter Halos", "Hubble Law v = H0*d", "Cosmological Redshift z", "Cosmic Distance Ladder"],
    },
    {
        "id": "ast6-blackholes",
        "code": "Unit 6",
        "title": "Relativity, Black Holes & Cosmology",
        "subtitle": "Event Horizons, Gravitational Time Dilation & Cosmic Microwave Echoes",
        "duration_min": 22,
        "accent": "#f43f5e",
        "description": "Near Schwarzschild horizon R_s = 2GM/c^2, clocks run noticeably slower than distant observers—while CMB ripples preserve the universe's acoustic birth.",
        "key_concepts": ["Schwarzschild Radius", "Gravitational Time Dilation", "Photon Sphere 1.5 Rs", "ISCO 3 Rs", "CMB 2.7 K Echo"],
    },
]

ASTRO_LABS: list[dict[str, Any]] = [
    {
        "id": "alab-1-kepler",
        "unit_id": "ast1-orbits",
        "title": "Lab 1 · Slingshot an Eccentric Comet",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Raise orbital eccentricity e and watch perihelion speed dwarf aphelion crawl.",
        "steps": [
            {"id": "al1-s1", "title": "Inspect Circular Earth Baseline", "instruction": "Set e = 0.00, a = 1.0 AU in Kepler Orbit Lab.", "intuition": "A circular orbit keeps distance and speed constant (29.8 km/s).", "takeaway": "Zero eccentricity makes vis-viva simplify to sqrt(GM/r).", "action": {"tab": "orbit-lab", "orbitPreset": {"mass_solar": 1.0, "semi_major_au": 1.0, "eccentricity": 0.0}}},
            {"id": "al1-s2", "title": "Stretch into Comet Orbit (e = 0.70)", "instruction": "Dial eccentricity up to e = 0.70 and compare perihelion vs aphelion speed.", "intuition": "At r_peri = 0.3 AU, potential energy converts into rapid kinetic whip.", "takeaway": "Speed scales inversely with distance to keep angular momentum conserved.", "action": {"tab": "orbit-lab", "orbitPreset": {"mass_solar": 1.0, "semi_major_au": 1.5, "eccentricity": 0.7}}},
            {"id": "al1-s3", "title": "Quadruple Star Mass", "instruction": "Boost central mass to 4.0 M_sun and observe Period halve.", "intuition": "Stronger gravity pulls faster orbits cleanly according to T = sqrt(a^3/M).", "takeaway": "Kepler's Third Law generalizes directly through Newton's GM.", "action": {"tab": "orbit-lab", "orbitPreset": {"mass_solar": 4.0, "semi_major_au": 1.5, "eccentricity": 0.3}}},
        ],
    },
    {
        "id": "alab-2-wien",
        "unit_id": "ast2-light",
        "title": "Lab 2 · Blackbody Star Colors & Spectra",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "Trace why hot O-stars shine blue-white while cool M-dwarfs glow infrared-red.",
        "steps": [
            {"id": "al2-s1", "title": "Compare Cool 0.3 Msun Red Dwarf", "instruction": "Set Stellar Mass to 0.3 Msun in H-R Star Forge.", "intuition": "Surface T ~3,300 K shifts Wien peak deep past 850 nm infrared.", "takeaway": "Cool stars look dim red despite outnumbering bright stars 50:1.", "action": {"tab": "star-lab", "massSolar": 0.3}},
            {"id": "al2-s2", "title": "Contrast 15 Msun Blue Giant", "instruction": "Slide Stellar Mass up to 15 Msun and check Wien peak (~100 nm UV).", "intuition": "Massive cores require enormous radiation pressure, blasting surfaces past 25,000 K.", "takeaway": "Stellar color measures surface temperature directly without touching the star.", "action": {"tab": "star-lab", "massSolar": 15.0}},
            {"id": "al2-s3", "title": "Read Ch. 2 Spectroscopy", "instruction": "Inspect electron absorption barcodes in Codex Ch. 2.", "intuition": "Cool outer gas steals exact photon wavelengths matching atomic gaps.", "takeaway": "Absorption dips identify helium, iron & molecules across light-years.", "action": {"tab": "codex", "codexUnitId": "ast2-light"}},
        ],
    },
    {
        "id": "alab-3-hr",
        "unit_id": "ast3-stars",
        "title": "Lab 3 · Live Fast, Die Supernova (M^3.5)",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "See why a 10x heavier star burns through fuel 300x faster.",
        "steps": [
            {"id": "al3-s1", "title": "Inspect Sun's 10 Gyr Runway", "instruction": "Check Mass = 1.0 Msun baseline (10 Gyr lifetime, White Dwarf fate).", "intuition": "Gentle core pressure sips hydrogen slowly over 10 billion years.", "takeaway": "Sun-like stars end calmly as Earth-sized White Dwarfs.", "action": {"tab": "star-lab", "massSolar": 1.0}},
            {"id": "al3-s2", "title": "Trigger Core-Collapse Mass (12 Msun)", "instruction": "Slide Mass to 12 Msun and inspect lifetime plunging under 25 Myr!", "intuition": "Fuel grows proportional to M, yet burn rate explodes as M^3.5.", "takeaway": "Lifetime ~ M / M^3.5 = M^(-2.5): heavy stars burn out violently.", "action": {"tab": "star-lab", "massSolar": 12.0}},
            {"id": "al3-s3", "title": "Explore Remnant Atlas", "instruction": "Open Atlas Stars table comparing Chandrasekhar & Tolman bounds.", "intuition": "Electron vs neutron degeneracy sets the dividing lines.", "takeaway": "Quantum Pauli exclusion holds dead stars against gravity until mass wins.", "action": {"tab": "atlas", "atlasSection": "stars"}},
        ],
    },
    {
        "id": "alab-4-exo",
        "unit_id": "ast4-exoplanets",
        "title": "Lab 4 · Hunt Exoplanets by Transit",
        "difficulty": "Intermediate",
        "duration_min": 10,
        "goal": "Calculate why Jupiter transits are easy (1%) while Earth transits demand 0.008% precision.",
        "steps": [
            {"id": "al4-s1", "title": "Compare Transit Area Ratios", "instruction": "Read Ch. 4 on (R_p / R_*)^2 light curves.", "intuition": "Earth radius is ~1/109 Sun radius, blocking less than 1 part in 10,000.", "takeaway": "Small stars (M-dwarfs) make Earth-sized transits much deeper and easier.", "action": {"tab": "codex", "codexUnitId": "ast4-exoplanets"}},
            {"id": "al4-s2", "title": "Test Transit Quizzes", "instruction": "Complete Unit 4 checks inside Proving Grounds.", "intuition": "Combining transit depth (radius) + radial wobble (mass) yields planet density!", "takeaway": "Density separates rocky super-Earths from puffy gas mini-Neptunes.", "action": {"tab": "drills", "unitId": "ast4-exoplanets"}},
            {"id": "al4-s3", "title": "Query Astro Coach on Biosignatures", "instruction": "Ask Coach how transmission spectra probe exoplanet air.", "intuition": "Starlight grazing the planet rim picks up CO2, CH4, and H2O dips.", "takeaway": "JWST reads alien atmospheres using the same spectroscopy from Unit 2.", "action": {"tab": "atlas", "tutorTopic": "Exoplanet Spectra", "tutorPrompt": "How does JWST measure gases in a distant exoplanet atmosphere during a transit?"}},
        ],
    },
    {
        "id": "alab-5-redshift",
        "unit_id": "ast5-galaxies",
        "title": "Lab 5 · Stretch Light With Hubble Expansion",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Drag galaxy distance out to 1,500 Mpc and watch hydrogen emission lines creep toward infrared.",
        "steps": [
            {"id": "al5-s1", "title": "Check Local Galaxy Shift", "instruction": "Set Distance = 100 Mpc in Redshift & Black Hole Lab.", "intuition": "Space stretches light gradually in flight by factor (1 + z).", "takeaway": "At 100 Mpc, z ≈ 0.023 moves 656 nm red H-alpha by +15 nm.", "action": {"tab": "cosmos-lab", "cosmosPreset": {"distance_mpc": 100, "bh_mass_solar": 10, "radius_ratio": 3.0}}},
            {"id": "al5-s2", "title": "Push Out to 1,500 Mpc", "instruction": "Slide Distance to 1,500 Mpc and inspect H-alpha shifting beyond 880 nm!", "intuition": "Distant galaxies recede faster because more expanding metric lies between us.", "takeaway": "JWST observes infrared partly because visible starlight got redshifted!", "action": {"tab": "cosmos-lab", "cosmosPreset": {"distance_mpc": 1500, "bh_mass_solar": 10, "radius_ratio": 3.0}}},
            {"id": "al5-s3", "title": "Inspect Dark Matter Halos", "instruction": "Read Ch. 5 on flat galaxy rotation curves.", "intuition": "Outer stars refuse to slow down cleanly via Kepler falloff.", "takeaway": "Invisible mass surrounds galaxies cleanly far past glowing disks.", "action": {"tab": "codex", "codexUnitId": "ast5-galaxies"}},
        ],
    },
    {
        "id": "alab-6-relativity",
        "unit_id": "ast6-blackholes",
        "title": "Lab 6 · Approach an Event Horizon Safely",
        "difficulty": "Core",
        "duration_min": 12,
        "goal": "Lower orbital distance toward R_s and observe gravitational time dilation climb steeply.",
        "steps": [
            {"id": "al6-s1", "title": "Hover at Stable ISCO (3.0 R_s)", "instruction": "Inspect r / R_s = 3.0 in Redshift & Black Hole Lab.", "intuition": "Closer than 3 Schwarzschild radii, no stable circular orbit can hold.", "takeaway": "Accretion disks glow brightest right outside the ISCO edge.", "action": {"tab": "cosmos-lab", "cosmosPreset": {"distance_mpc": 200, "bh_mass_solar": 10, "radius_ratio": 3.0}}},
            {"id": "al6-s2", "title": "Skim Near 1.08 R_s", "instruction": "Slide orbital radius down to 1.08 R_s and read clock dilation (> 3.6x).", "intuition": "Deep inside the gravity well, 1 hour locally passes 3.6+ hours far away.", "takeaway": "Time dilation blows up asymptotically right at the Schwarzschild horizon.", "action": {"tab": "cosmos-lab", "cosmosPreset": {"distance_mpc": 200, "bh_mass_solar": 10, "radius_ratio": 1.08}}},
            {"id": "al6-s3", "title": "Compare Stellar vs Galactic Horizons", "instruction": "Test 4,000,000 Msun Sagittarius A* scale in Cosmology Atlas.", "intuition": "Supermassive black holes have R_s millions of km wide with gentle horizon tides!", "takeaway": "Tidal spaghettification weakens near giant horizons despite huge mass.", "action": {"tab": "atlas", "atlasSection": "cosmology"}},
        ],
    },
]

ASTRO_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "ast-q1", "unit_id": "ast1-orbits", "question": "By Kepler's Third Law (T^2 = a^3 / M), a planet orbiting a 1 Msun star at a = 4 AU takes how long per orbit?", "options": ["2 years", "4 years", "8 years", "16 years"], "correct_index": 2, "explanation": "sqrt(4^3 / 1) = sqrt(64) = 8 Earth years."},
    {"id": "ast-q2", "unit_id": "ast1-orbits", "question": "Escape velocity at any circular orbital radius r equals circular orbital speed times:", "options": ["0.5", "sqrt(2) ≈ 1.414", "2.0", "pi"], "correct_index": 1, "explanation": "Setting kinetic energy 1/2 m v^2 equal to GMm/r yields sqrt(2) * v_circ."},
    {"id": "ast-q3", "unit_id": "ast2-light", "question": "If a star's surface temperature doubles from 3,000 K to 6,000 K at fixed radius, Wien's peak wavelength:", "options": ["Doubles", "Halves (shifts bluer)", "Drops by 16x", "Stays unchanged"], "correct_index": 1, "explanation": "Wien's law lambda_max = b / T is inversely proportional to temperature."},
    {"id": "ast-q4", "unit_id": "ast2-light", "question": "Dark absorption lines inside a stellar spectrum come from:", "options": ["Broken telescope mirrors", "Cool outer atmospheric atoms absorbing specific photon energies", "Gravitational lensing", "Cosmic dust destroying all blue light"], "correct_index": 1, "explanation": "Bound electrons jump upward by exact discrete energies matching photon frequencies."},
    {"id": "ast-q5", "unit_id": "ast3-stars", "question": "Why do 10 Msun blue stars live ~1,000x shorter main-sequence lives than the Sun?", "options": ["They start with less hydrogen", "Luminosity scales roughly as M^3.5, burning fuel massively faster", "Planets steal their gas", "Supernovae strike randomly"], "correct_index": 1, "explanation": "Lifetime ~ Fuel / BurnRate ~ M / M^3.5 = M^(-2.5)."},
    {"id": "ast-q6", "unit_id": "ast3-stars", "question": "What maximum mass can electron degeneracy pressure support inside a White Dwarf (Chandrasekhar limit)?", "options": ["0.5 Msun", "~1.44 Msun", "8.0 Msun", "50 Msun"], "correct_index": 1, "explanation": "Above ~1.44 solar masses, relativistic electrons yield to gravity, triggering Ia supernova or collapse."},
    {"id": "ast-q7", "unit_id": "ast4-exoplanets", "question": "A planet with radius 0.1 R_* passing across a star creates a transit brightness dip of:", "options": ["10%", "1% (0.1^2)", "0.1%", "50%"], "correct_index": 1, "explanation": "Flux dip equals silhouette area ratio (R_p / R_*)^2 = 0.01 = 1%."},
    {"id": "ast-q8", "unit_id": "ast4-exoplanets", "question": "Combining Transit photometry (radius) with Radial Velocity wobble (mass) lets astronomers compute:", "options": ["Star age directly", "Bulk planet density (rocky vs gas giant)", "Galaxy redshift", "Orbital precession"], "correct_index": 1, "explanation": "Density = Mass / (4/3 pi R^3) distinguishes rocky worlds from volatile envelopes."},
    {"id": "ast-q9", "unit_id": "ast5-galaxies", "question": "Flat orbital velocity curves in outer spiral galaxies provide strong evidence for:", "options": ["Extra central black holes", "Extended dark matter halos dominating outer gravity", "Faster speed of light", "Kepler failing at large angles"], "correct_index": 1, "explanation": "If mass stopped at visible starlight, speeds would fall as 1/sqrt(r). Flat curves imply unseen halo mass."},
    {"id": "ast-q10", "unit_id": "ast5-galaxies", "question": "Cosmological redshift z arises primarily because:", "options": ["Galaxies sprint through static empty space at rocketspeed", "Metric expansion of space stretches photon wavelengths during flight", "Dust cools light down", "Black holes emit red jets"], "correct_index": 1, "explanation": "Scale factor expansion stretches lambda_obs = (1 + z) * lambda_em."},
    {"id": "ast-q11", "unit_id": "ast6-blackholes", "question": "A 10 Msun black hole has a Schwarzschild event horizon radius R_s = 2GM/c^2 of roughly:", "options": ["3 meters", "30 km (2.95 km * 10)", "3,000 km", "1 AU"], "correct_index": 1, "explanation": "R_s scales linearly ~2.95 km per solar mass -> ~29.5 km."},
    {"id": "ast-q12", "unit_id": "ast6-blackholes", "question": "As an astronaut hovers closer to a black hole's event horizon, how does their clock tick vs a distant ship?", "options": ["Faster", "Slower (gravitational time dilation)", "Identically", "Backward"], "correct_index": 1, "explanation": "dt_far = dt_local / sqrt(1 - R_s/r), diverging as r approaches R_s."},
]

ASTRO_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "ast-rub1", "topic": "Kepler Equal Areas & Energy", "prompt": "Why does a comet accelerate sharply at perihelion without any rocket engine?", "rubric_criteria": ["Conservation of gravitational + kinetic energy", "Conservation of angular momentum L = r * v_perp", "Perihelion trade of potential for kinetic speed"], "model_answer": "Falling closer to the Sun converts gravitational potential energy into kinetic speed while conserving angular momentum L = m r v_perp, forcing speed to peak at minimum distance."},
    {"id": "ast-rub2", "topic": "Temperature vs Color", "prompt": "How can astronomers tell a star's surface temperature without leaving Earth?", "rubric_criteria": ["Blackbody radiation curve", "Wien displacement peak wavelength", "Color/spectral absorption line ionization"], "model_answer": "Hotter stars shift their thermal Wien peak toward short blue wavelengths and excite higher ionization lines in their spectra, pinning T_eff accurately."},
    {"id": "ast-rub3", "topic": "Stellar Mass-Lifetime Paradox", "prompt": "Even though an O-star starts with 20x more hydrogen fuel than the Sun, why does it vanish in ~6 million years instead of 200 billion?", "rubric_criteria": ["Steep core pressure/fusion sensitivity", "Luminosity scales roughly M^3.5", "Lifetime t ~ M / L ~ M^(-2.5)"], "model_answer": "Crushing gravity forces core fusion rates up as ~M^3.5; burning fuel tens of thousands of times faster drains its larger tank in a cosmic blink."},
    {"id": "ast-rub4", "topic": "Exoplanet Density Bridge", "prompt": "Why is measuring BOTH transit dip and radial velocity far more informative than either method alone?", "rubric_criteria": ["Transit gives Radius via (Rp/R*)^2", "Radial velocity gives Mass via star wobble", "Combining yields density to identify composition"], "model_answer": "Transit reveals planet radius while Doppler wobble reveals planet mass; dividing mass by volume yields bulk density, distinguishing rocky earths from fluffy sub-Neptunes."},
    {"id": "ast-rub5", "topic": "Flat Rotation Curves", "prompt": "Why did Vera Rubin's outer-galaxy star speeds break simple Keplerian predictions?", "rubric_criteria": ["Keplerian prediction v ~ 1/sqrt(r) outside core", "Observed flat velocity plateau at large r", "Inference of invisible massive Dark Matter halo"], "model_answer": "If visible stars held nearly all mass, outer speeds would taper like 1/sqrt(r). Flat outer speeds imply enclosed mass M(r) keeps rising roughly linearly via an unseen dark halo."},
    {"id": "ast-rub6", "topic": "Gravitational Time Dilation", "prompt": "How does time behave for an observer hovering just outside r = 1.05 R_s relative to Earth?", "rubric_criteria": ["General relativity curvature slows local clocks", "Ratio scales by 1/sqrt(1 - Rs/r)", "Distant signals also redshift gravitationally"], "model_answer": "Deeper gravitational potential slows proper time relative to flat space by sqrt(1 - Rs/r); photons escaping outward also lose energy to gravitational redshift."},
]

ASTRO_GLOSSARY: list[dict[str, str]] = [
    {"term": "Kepler's Third Law", "category": "Orbits", "intuition": "Period squared grows with semi-major axis cubed divided by central mass (T^2 = a^3/M)."},
    {"term": "Eccentricity (e)", "category": "Orbits", "intuition": "Ellipse stretch from 0 (circle) toward 1 (long comet arc)."},
    {"term": "Perihelion / Aphelion", "category": "Orbits", "intuition": "Closest fastest point vs farthest slowest point along an orbit."},
    {"term": "Escape Velocity", "category": "Orbits", "intuition": "Minimum speed sqrt(2GM/r) to break free cleanly without falling back."},
    {"term": "Blackbody Spectrum", "category": "Light", "intuition": "Ideal thermal glow shaped purely by temperature T."},
    {"term": "Wien's Law", "category": "Light", "intuition": "Hotter surfaces peak at shorter bluer wavelengths: lambda_max = 2.9e6 / T nm."},
    {"term": "Absorption Spectrum", "category": "Light", "intuition": "Dark barcode notches where cooler atoms snatch exact photon energies."},
    {"term": "Main Sequence", "category": "Stars", "intuition": "Core hydrogen-fusion phase where stars spend ~90% of life cleanly balanced."},
    {"term": "H–R Diagram", "category": "Stars", "intuition": "Luminosity vs Surface Temperature map revealing dwarfs, giants, and stellar tracks."},
    {"term": "Chandrasekhar Limit", "category": "Stars", "intuition": "~1.44 Msun ceiling before White Dwarf electron pressure collapses."},
    {"term": "Neutron Star", "category": "Stars", "intuition": "City-sized city of pure nuclear neutronium left after massive supernovae."},
    {"term": "Transit Depth", "category": "Exoplanets", "intuition": "Fractional star dimming (Rp/R*)^2 as an orbiting world crosses the disk."},
    {"term": "Radial Velocity", "category": "Exoplanets", "intuition": "Tiny periodic star Doppler wobble revealing unseen planet gravitational tug."},
    {"term": "Habitable Zone", "category": "Exoplanets", "intuition": "Orbital band where stellar irradiance allows liquid surface water."},
    {"term": "Dark Matter Halo", "category": "Galaxies", "intuition": "Unseen non-luminous mass surrounding galaxies, keeping outer stars orbiting fast."},
    {"term": "Hubble's Law", "category": "Cosmology", "intuition": "Distant galaxies recede at v = H0 * d as space stretches uniformly."},
    {"term": "Cosmological Redshift (z)", "category": "Cosmology", "intuition": "Fractional wavelength stretch (lambda_obs - lambda_em) / lambda_em."},
    {"term": "Schwarzschild Radius (Rs)", "category": "Relativity", "intuition": "2GM/c^2 event horizon boundary where escape speed equals speed of light."},
    {"term": "Gravitational Time Dilation", "category": "Relativity", "intuition": "Clocks tick slower deep inside curved spacetime wells near massive objects."},
    {"term": "CMB (2.7 K)", "category": "Cosmology", "intuition": "Microwave fossil afterglow released ~380,000 years after the Big Bang."},
]

ASTRO_ATLAS: dict[str, Any] = {
    "orbits": [
        {"law": "Kepler Period", "eq": "T = sqrt(a^3 / M)", "insight": "1 AU around 1 Msun = 1 yr; 4 AU = 8 yrs"},
        {"law": "Vis-Viva Equation", "eq": "v^2 = GM(2/r - 1/a)", "insight": "Explains slingshot speed boost at perihelion"},
        {"law": "Escape vs Circular", "eq": "v_esc = sqrt(2) * v_circ", "insight": "Adding 41.4% speed breaks bound orbit forever"},
    ],
    "stars": [
        {"type": "M Dwarf (0.3 Msun)", "temp": "~3,300 K (Red)", "life": "> 200 Gyr", "fate": "Helium/CO White Dwarf"},
        {"type": "G2 Sun (1.0 Msun)", "temp": "5,778 K (Yellow-White)", "life": "10 Gyr", "fate": "White Dwarf"},
        {"type": "B/O Giant (15 Msun)", "temp": "~26,000 K (Blue)", "life": "~11 Myr", "fate": "Supernova -> Neutron Star"},
    ],
    "cosmology": [
        {"concept": "Hubble Expansion", "eq": "v = H0 * d (~70 km/s/Mpc)", "note": "Stretches distant light waves cleanly"},
        {"concept": "Schwarzschild Horizon", "eq": "Rs = 2GM/c^2 (~2.95 km/Msun)", "note": "Point of no return for light"},
        {"concept": "ISCO Circular Limit", "eq": "r = 3 * Rs", "note": "Innermost stable accretion orbit"},
    ],
}

ASTRO_SRS_CARDS: list[dict[str, Any]] = [
    {"id": f"ast-srs-{i+1}", "unit_id": u_id, "topic": topic, "difficulty": diff, "card_type": "concept", "front": front, "back": back, "hint": hint, "formula_or_smiles": formula}
    for i, (u_id, topic, diff, front, back, hint, formula) in enumerate([
        ("ast1-orbits", "Kepler 3rd Law", "foundational", "What is the orbital period (years) at semi-major axis a = 9 AU around a 1 Msun star?", "27 years (T = sqrt(9^3) = 9^(3/2) = 27).", "Square root of a cubed.", "T = sqrt(a^3 / M)"),
        ("ast1-orbits", "Vis-Viva Peak Speed", "core", "At what orbital point does an eccentric planet travel fastest?", "Perihelion (closest approach to the focus star).", "Minimum r maximizes kinetic energy.", "v^2 = GM(2/r - 1/a)"),
        ("ast1-orbits", "Escape Multiplier", "core", "How much faster than circular velocity must a probe fly to escape gravity forever?", "sqrt(2) ≈ 1.414 times circular speed.", "Only +41.4% boost!", "v_esc = sqrt(2) * v_circ"),
        ("ast1-orbits", "Kepler 2nd Law", "foundational", "What conserved quantity physically guarantees Kepler's Equal-Areas Law?", "Conservation of angular momentum L = r * m * v_perp.", "Zero central torque.", "dA/dt = L / (2m)"),
        ("ast2-light", "Wien Peak Shift", "foundational", "How does peak blackbody wavelength change when surface temperature rises?", "Shifts proportionally shorter/bluer: lambda_max = 2.898e6 / T (nm).", "Inverse T relation.", "lambda_max * T = b"),
        ("ast2-light", "Stefan-Boltzmann", "core", "If a giant star has 2x radius and equal temperature, how much brighter is its luminosity?", "4x brighter (L scales with surface area 4 pi R^2 * T^4).", "Area scales R^2; energy T^4.", "L = 4*pi*R^2*sigma*T^4"),
        ("ast2-light", "Element Barcodes", "foundational", "How do astronomers determine helium or iron abundance in distant stars?", "By matching exact dark absorption line wavelengths to quantum lab spectra.", "Unique electron energy gaps.", "dE = h*c/lambda"),
        ("ast2-light", "Inverse-Square Dimming", "foundational", "Tripling distance to a standard-candle star dims its apparent brightness by:", "9x dimmer (1 / 3^2).", "Flux spreads over sphere 4 pi d^2.", "F = L / (4*pi*d^2)"),
        ("ast3-stars", "Massive Star Lifetime", "core", "Why does a 10 Msun star exhaust its hydrogen in ~30 Myr vs the Sun's 10 Gyr?", "Luminosity scales ~M^3.5, draining the 10x larger fuel tank ~3,000x faster.", "Burn rate outpaces mass.", "t ~ 10 * M^(-2.5) Gyr"),
        ("ast3-stars", "Chandrasekhar Limit", "core", "What happens if degenerate White Dwarf core mass exceeds ~1.44 Msun?", "Electron degeneracy fails, triggering Type Ia thermonuclear explosion or neutron collapse.", "Relativistic Fermi limit.", "M_ch ~ 1.44 M_sun"),
        ("ast3-stars", "Red Dwarf Dominance", "foundational", "Which spectral class accounts for ~75% of stars yet cannot be seen naked-eye?", "M-type Red Dwarfs (cool, faint, ultra-long-lived).", "Dim bottom-right H-R.", "M < 0.5 M_sun"),
        ("ast3-stars", "Supernova Birth", "core", "Why can stars no longer harvest net fusion energy once the core builds Iron-56?", "Iron-56 has near-peak binding energy per nucleon; fusing it absorbs energy instead.", "Core pressure drops abruptly.", "Fe-56 Peak Binding"),
        ("ast4-exoplanets", "Transit Depth Formula", "core", "How does transit dip depth depend on planet and star radii?", "Depth = (R_planet / R_star)^2.", "Disk silhouette area ratio.", "dF/F = (Rp / R*)^2"),
        ("ast4-exoplanets", "Radial Velocity Method", "core", "Why does a giant close-in planet reveal itself even if it never transits?", "Its gravity tugs the star around their shared barycenter, shifting stellar Doppler lines.", "Periodic blue/red wobble.", "v_* ~ M_p sin(i)"),
        ("ast4-exoplanets", "Tidal Locking", "foundational", "Why are planets inside cool M-dwarf habitable zones often tidally locked?", "Being very close to the dim star makes tidal braking huge, syncing spin to orbit.", "One permanent dayside.", "F_tidal ~ 1 / r^3"),
        ("ast4-exoplanets", "Exoplanet Density", "foundational", "How do we confirm an exoplanet is rocky rather than gaseous?", "Divide RV Mass by Transit Volume to measure bulk density (~5.5 g/cm^3 vs ~1.3).", "M / (4/3 pi R^3).", "rho = M / V"),
        ("ast5-galaxies", "Dark Matter Evidence", "core", "How do outer spiral-arm orbital velocities expose Dark Matter halos?", "Velocity stays flat (~220 km/s) instead of falling off as 1/sqrt(r) beyond visible stars.", "More enclosed mass needed.", "v = sqrt(G M(r) / r)"),
        ("ast5-galaxies", "Hubble Velocity Relation", "foundational", "Using H0 ≈ 70 km/s/Mpc, how fast does a galaxy at 200 Mpc recede?", "~14,000 km/s (v = 70 * 200).", "Linear expansion law.", "v = H_0 * d"),
        ("ast5-galaxies", "Redshift Shift Factor", "core", "At cosmological redshift z = 1.0, observed wavelength compares to emitted wavelength by:", "2x longer (lambda_obs = (1 + z) * lambda_em).", "Space doubled since emission.", "1 + z = a_0 / a_em"),
        ("ast5-galaxies", "Type Ia Standard Candles", "core", "Why do Type Ia supernovae calibrate cosmic distances cleanly across billions of light-years?", "Exploding near the exact 1.44 Msun limit gives consistent peak intrinsic luminosity.", "Standardizable peak L.", "d = sqrt(L / 4pi F)"),
        ("ast6-blackholes", "Schwarzschild Radius", "core", "Roughly what is the event horizon radius of a 1 Msun vs 10 Msun black hole?", "~3 km for 1 Msun; ~30 km for 10 Msun.", "Linear ~2.95 km/Msun.", "R_s = 2 G M / c^2"),
        ("ast6-blackholes", "Time Dilation Factor", "core", "Write the Schwarzschild gravitational time dilation factor at radius r > R_s.", "gamma_g = 1 / sqrt(1 - R_s / r).", "Diverges as r -> Rs.", "dt_inf = dt / sqrt(1 - Rs/r)"),
        ("ast6-blackholes", "ISCO Boundary", "advanced", "What is the Innermost Stable Circular Orbit (ISCO) around a non-spinning Schwarzschild black hole?", "r = 3 * R_s (= 6 GM / c^2).", "Accretion inner rim.", "r_ISCO = 3 * R_s"),
        ("ast6-blackholes", "CMB Origin", "foundational", "What event released the 2.7 K Cosmic Microwave Background radiation?", "Recombination (~380,000 yrs post-Big Bang) when protons + electrons cooled into neutral atoms.", "Universe turned transparent.", "T_CMB ~ 2.725 K"),
    ])
]


def get_full_astro_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "astro",
        "title": "Astronomy, Orbits & Astrophysics",
        "subtitle": "Keplerian Slingshots, Stellar H–R Lifecycles, Redshift & Black-Hole Relativity",
        "units": ASTRO_UNITS,
        "labs": ASTRO_LABS,
        "quiz_questions": ASTRO_QUIZ_QUESTIONS,
        "rubric_challenges": ASTRO_RUBRIC_CHALLENGES,
        "atlas": ASTRO_ATLAS,
        "glossary": ASTRO_GLOSSARY,
    }
