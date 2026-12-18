"""Curriculum, presets, quiz, rubric challenges, landmarks & 36 SM-2 cards for Earth Science, Geology & Weather Systems (geoscience)."""

from __future__ import annotations

from typing import Any

GEOSCIENCE_UNITS: list[dict[str, Any]] = [
    {
        "id": "geo_e1-earth-layers",
        "code": "Unit 1",
        "title": "Plate Tectonics, Mantle Convection & Continental Boundaries",
        "subtitle": "Subduction Trenches, Himalayan Collisions, Mid-Ocean Ridges & Transform Faults",
        "duration_min": 21,
        "accent": "#f97316",
        "description": (
            "Explore why Earth's rigid lithosphere splits into giant floating slabs! Contrast dense oceanic subduction trenches "
            "against mountain-building continental collisions, basaltic seafloor spreading ridges & strike-slip transform faults."
        ),
        "key_concepts": ["Subduction Density Sink", "Orogenic Mountain Uplift", "Seafloor Spreading", "Strike-Slip Transform"],
    },
    {
        "id": "geo_e2-seismic-waves",
        "code": "Unit 2",
        "title": "Earthquakes, P vs. S Wave Speed & Liquid Outer Core Discovery",
        "subtitle": "Triangulating Epicenters From S−P Arrival Lags & Why 104°–180° Shadows Prove Molten Core",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": (
            "How do geologists image Earth's deep core thousands of kilometers down without digging? Compare compressional P-waves (8 km/s) "
            "with shear S-waves (4.5 km/s) that vanish completely whenever liquid outer-core iron blocks shear waves past 104°!"
        ),
        "key_concepts": ["Compressional P vs Shear S", "S−P Arrival Triangulation", "Logarithmic Moment Mw (31.6x)", "104° Liquid Core Shadow"],
    },
    {
        "id": "geo_e3-rock-cycle",
        "code": "Unit 3",
        "title": "Igneous, Sedimentary & Metamorphic Rocks + Deep Geological Time",
        "subtitle": "Pressure, Cooling Rates & Radiometric Dating Clocks",
        "duration_min": 20,
        "accent": "#a855f7",
        "description": (
            "Decode rock textures instantly: rapid surface lava freezes fine-grained basalt while slow deep plutons grow coarse granite crystals, "
            "sediments record ancient basins layer by layer, and metamorphic recrystallization transforms limestone under tectonic pressures."
        ),
        "key_concepts": ["Cooling Rate -> Grain Size", "Clastic & Carbonate Strata", "Heat + Pressure Metamorphism", "Deep Radiometric Dating"],
    },
    {
        "id": "geo_e4-coriolis-winds",
        "code": "Unit 4",
        "title": "Coriolis Deflection, Hadley Cells & Planetary Wind Belts",
        "subtitle": "Why Rotating Earth Bends Trade Winds, Westerlies & Hurricane Spins Opposite Across Equator",
        "duration_min": 22,
        "accent": "#10b981",
        "description": (
            "See why winds swirl counterclockwise around Northern low-pressure storms yet never spin at the exact Equator (f = 2Ω sin φ = 0)! "
            "Connect Earth's spherical rotation speed directly into 0°–30° Trade Winds and 30°–60° Mid-Latitude Westerlies."
        ),
        "key_concepts": ["Coriolis Parameter 2Ω sin φ", "Zero Equatorial Spin", "Hadley vs Ferrel Circulation", "Geostrophic Cyclone Spin"],
    },
    {
        "id": "geo_e5-weather-storms",
        "code": "Unit 5",
        "title": "Rain Shadows, Moist/Dry Lapse Rates & Tropical Cyclones",
        "subtitle": "Why Windward Ranges Drench Forests (-6.5 °C/km) While Leeward Valleys Bake Dry (+9.8 °C/km)",
        "duration_min": 22,
        "accent": "#eab308",
        "description": (
            "Watch humid ocean wind climb 4 km peaks—condensing latent rain as moist air cools slowly—before tumbling down the leeward slope warm & arid via dry adiabatic compression, "
            "plus check the 26.5°C sea-surface heat threshold powering tropical cyclones!"
        ),
        "key_concepts": ["Orographic Rain Shadow", "Moist -6.5 vs Dry +9.8 °C/km", "Chinook / Foehn Warming", "26.5°C Cyclone Threshold"],
    },
    {
        "id": "geo_e6-oceans-carbon",
        "code": "Unit 6",
        "title": "Greenhouse Radiative Forcing, Ice-Albedo Feedback & AMOC Conveyor",
        "subtitle": "Balancing CO₂ Logarithmic Forcing, Ice Reflectivity & Freshwater Shutdown Risks",
        "duration_min": 23,
        "accent": "#ec4899",
        "description": (
            "Connect atmosphere and ocean circulation! Model `5.35 ln(CO₂/280)` warming, runaway white-ice albedo reflection, "
            "and how glacial freshwater runoff slows salty North Atlantic thermohaline sinking (AMOC in Sverdrups)."
        ),
        "key_concepts": ["5.35 ln(CO2/280) Forcing", "Ice-Albedo Tipping Feedback", "Thermohaline Density Pump", "AMOC Sverdrup Collapse"],
    },
]

PLATE_PRESETS: list[dict[str, Any]] = [
    {"id": "mariana_subduction", "label": "Subduction Trench & Volcanic Arc", "boundary_type": "convergent_subduction", "speed_cm_yr": 7.5, "age_myr": 20.0, "note": "Dense oceanic slab dives steeply under light continental crust, carving deep ocean trenches, deep 600+ km quakes & explosive arcs!"},
    {"id": "himalaya_collision", "label": "Himalayan Continental Collision", "boundary_type": "convergent_collision", "speed_cm_yr": 5.0, "age_myr": 35.0, "note": "Two buoyant continents refuse to sink, crumpling upward into towering 8+ km peaks with broad shallow earthquakes!"},
    {"id": "atlantic_ridge", "label": "Mid-Atlantic Seafloor Spreading Ridge", "boundary_type": "divergent_ridge", "speed_cm_yr": 3.0, "age_myr": 40.0, "note": "Hot upwelling mantle melts gently along divergent crests, continuously paving young oceanic basalt crust outward."},
    {"id": "san_andreas_transform", "label": "San Andreas Transform Shear", "boundary_type": "transform_fault", "speed_cm_yr": 4.5, "age_myr": 15.0, "note": "Grinding sideways produces frequent shallow earthquakes with virtually zero magma volcanism or mountain building."},
]

SEISMIC_PRESETS: list[dict[str, Any]] = [
    {"id": "regional_m7_station", "label": "Regional Station Mw 7.0 (1200 km, θ=40°)", "epicenter_km": 1200.0, "magnitude_mw": 7.0, "core_angle_deg": 40.0, "note": "Clean separation: P arrives at 150s, S arrives at 266.7s -> 116.7s lag pins distance uniquely when 3 stations triangulate!"},
    {"id": "liquid_core_shadow", "label": "Outer Core Shadow Zone (θ=122°, Mw 7.8)", "epicenter_km": 8800.0, "magnitude_mw": 7.8, "core_angle_deg": 122.0, "note": "Between 104° and 140°, liquid outer core BOTH absorbs shear S-waves completely AND refracts P-waves away cleanly!"},
    {"id": "mega_mw9_energy", "label": "Mega-Thrust Mw 9.0 (1,000,000x M5!)", "epicenter_km": 2400.0, "magnitude_mw": 9.0, "core_angle_deg": 65.0, "note": "Each +1.0 step releases ~31.6x more seismic energy—so Mw 9.0 unleashes ~1,000,000x the energy of Mw 5.0!"},
    {"id": "antipodal_p_only", "label": "Far-Side Antipodal Core Transit (θ=165°)", "epicenter_km": 9500.0, "magnitude_mw": 7.4, "core_angle_deg": 165.0, "note": "Refracted P-waves re-emerge past 140° (and reveal the solid inner core), while shear S-waves remain blocked across liquids."},
]

ATMOSPHERE_PRESETS: list[dict[str, Any]] = [
    {"id": "cascades_rain_shadow", "label": "Mid-Latitude Westerlies Rain Shadow (4 km peak)", "latitude_deg": 45.0, "wind_speed_ms": 18.0, "mountain_height_km": 4.0, "sea_temp_c": 16.0, "note": "Moist air cools slowly (-6.5 °C/km) dumping heavy windward rain, then compresses dry at +9.8 °C/km to bake leeward valleys warm & arid!"},
    {"id": "caribbean_cyclone", "label": "Warm Tropical Cyclone Nursery (18°N, 29°C)", "latitude_deg": 18.0, "wind_speed_ms": 22.0, "mountain_height_km": 0.5, "sea_temp_c": 29.0, "note": "Exceeding 26.5°C sea heat + non-zero 18°N Coriolis vorticity launches rotating tropical cyclones cleanly!"},
    {"id": "equator_doldrums", "label": "Equatorial Zero-Coriolis Doldrums (0°)", "latitude_deg": 0.0, "wind_speed_ms": 6.0, "mountain_height_km": 1.0, "sea_temp_c": 30.0, "note": "Even over boiling 30°C oceans, zero horizontal Coriolis torque (`sin 0° = 0`) stops hurricanes from spinning up on the Equator!"},
    {"id": "southern_hemisphere_trades", "label": "Southern Hemisphere Left Deflection (-22°S)", "latitude_deg": -22.0, "wind_speed_ms": 16.0, "mountain_height_km": 2.0, "sea_temp_c": 25.0, "note": "Negative latitude flips `sin(lat)` negative—bending winds cleanly LEFT in the Southern Hemisphere!"},
]

CLIMATE_PRESETS: list[dict[str, Any]] = [
    {"id": "holocene_preindustrial", "label": "Holocene Baseline (280 ppm, α=0.30)", "co2_ppm": 280.0, "albedo": 0.30, "freshwater_melt": 0.05, "note": "Pre-industrial radiative balance stabilizes global mean near +14.0°C with strong 17.5 Sv North Atlantic overturning."},
    {"id": "anthropocene_melt", "label": "Elevated CO₂ + Greenland Melt (450 ppm)", "co2_ppm": 450.0, "albedo": 0.28, "freshwater_melt": 0.45, "note": "Higher greenhouse forcing + lower dark-ocean albedo warn above +16°C while buoyant freshwater slows AMOC circulation sharply."},
    {"id": "ice_age_albedo", "label": "Glacial Maximum + High Ice Albedo (185 ppm, α=0.32)", "co2_ppm": 185.0, "albedo": 0.32, "freshwater_melt": 0.15, "note": "Expanding white ice sheets bounce sunlight out to space (higher α), dropping planetary equilibrium below +8°C."},
    {"id": "meltwater_amoc_collapse", "label": "Severe Meltwater AMOC Slowdown (0.90 melt)", "co2_ppm": 520.0, "albedo": 0.27, "freshwater_melt": 0.90, "note": "Flooding salty northern waters with buoyant glacial melt suppresses deep sinking below 6.5 Sv into weakened/collapsed AMOC!"},
]

GEOSCIENCE_LABS: list[dict[str, Any]] = [
    {
        "id": "geos-lab-1", "unit_id": "geo_e1-earth-layers",
        "title": "Lab 1: Plate Boundaries, Trenches & Himalayan Uplift",
        "target_tab": "plate-lab",
        "goal": "Contrast oceanic subduction trenches against continental mountain collisions.",
        "steps": [
            {"id": "geos-1-s1", "title": "Inspect deep Mariana trench subduction", "instruction": "Load Subduction Trench -> note negative trench relief (-11.0 km) and deep 600+ km Wadati–Benioff quakes.", "intuition": "Dense cold ocean basalt sinks deep into mantle pulling slabs cleanly downward.", "takeaway": "Deep >300 km earthquakes and explosive volcano chains mark active subduction!", "action": {"tab": "plate-lab", "platePreset": "mariana_subduction"}},
            {"id": "geos-1-s2", "title": "Compare Himalayan continental collision", "instruction": "Click Himalayan Collision -> see relief flip strongly positive (+8.8 km mountains) with shallow earthquakes.", "intuition": "Two light granitic continents buckle skyward instead of sinking.", "takeaway": "Buoyant crust builds the highest plateaus on Earth rather than trenches!", "action": {"tab": "plate-lab", "platePreset": "himalaya_collision"}},
            {"id": "geos-1-s3", "title": "Notice zero volcanism on Transform faults", "instruction": "Compare San Andreas Transform -> note shallow quakes with zero crust uplift and zero volcanoes.", "intuition": "Horizontal grinding generates shear slip without decompressing wet mantle.", "takeaway": "Boundary motion direction predicts mountains, trenches & eruptions cleanly.", "action": {"tab": "plate-lab", "platePreset": "san_andreas_transform"}},
        ],
    },
    {
        "id": "geos-lab-2", "unit_id": "geo_e2-seismic-waves",
        "title": "Lab 2: S−P Epicenter Distance & Liquid Core Shadow",
        "target_tab": "seismic-lab",
        "goal": "Use wave-speed lag and shadow angles to infer deep Earth structure.",
        "steps": [
            {"id": "geos-2-s1", "title": "Measure S−P wave arrival lag cleanly", "instruction": "Load Regional Station Mw 7.0 -> compare P (150s) vs S (266.7s) leaving 116.7s early warning lag.", "intuition": "Faster compressional waves race ahead at 8.0 km/s vs slower 4.5 km/s shear waves.", "takeaway": "Multiplying Δt by relative speed yields exact distance to an invisible epicenter!", "action": {"tab": "seismic-lab", "seismicPreset": "regional_m7_station"}},
            {"id": "geos-2-s2", "title": "Probe 104°–140° Outer Core Shadow", "instruction": "Select Outer Core Shadow Zone (θ=122°) -> observe BOTH s_wave_blocked=True and p_shadow_zone=True!", "intuition": "Liquids support zero shear stress, extinguishing S-waves completely while refracting P-waves inward.", "takeaway": "Global shadow zones proved Earth's outer core is liquid iron!", "action": {"tab": "seismic-lab", "seismicPreset": "liquid_core_shadow"}},
            {"id": "geos-2-s3", "title": "Scale logarithmic Mw energy cleanly", "instruction": "Load Mega-Thrust Mw 9.0 -> confirm energy multiplier hits ~1,000,000x relative to Mw 5.0.", "intuition": "Each +2 moment magnitude step multiplies radiated energy by 1,000x!", "takeaway": "Seismic moment scales logarithmically—small visual digits hide giant jumps.", "action": {"tab": "seismic-lab", "seismicPreset": "mega_mw9_energy"}},
        ],
    },
    {
        "id": "geos-lab-3", "unit_id": "geo_e3-rock-cycle",
        "title": "Lab 3: Seafloor Crust Generation & Plate Ages",
        "target_tab": "plate-lab",
        "goal": "Track oceanic basalt creation at divergent ridges vs crustal recycling.",
        "steps": [
            {"id": "geos-3-s1", "title": "Generate new oceanic basalt crust", "instruction": "Load Mid-Atlantic Ridge -> sweep Age upward to see steady seafloor displacement (km = cm/yr × Myr × 10).", "intuition": "Slow 3 cm/yr spreading opens entire oceans cleanly over tens of millions of years.", "takeaway": "1 cm/yr equals 10 km per million years—turning geological time into ocean basins!", "action": {"tab": "plate-lab", "platePreset": "atlantic_ridge"}},
            {"id": "geos-3-s2", "title": "Contrast basalt rift vs explosive arc", "instruction": "Toggle back to Mariana Subduction -> notice partial hydrous melting shifts volcanism from gentle basalt to explosive arcs.", "intuition": "Subducted seawater lowers overriding mantle melting point asymmetrically.", "takeaway": "Plate tectonics cycles surface rock through mantle heat continuously!", "action": {"tab": "plate-lab", "platePreset": "mariana_subduction"}},
            {"id": "geos-3-s3", "title": "Test Mw 7.4 antipodal refraction", "instruction": "Switch to Seismic Lab antipodal preset -> observe P-waves emerging through solid inner core while S remains blocked.", "intuition": "Solid inner iron core sits inside the liquid S-blocking outer shell.", "takeaway": "Travel-time seismology maps deep layers invisible to surface drills!", "action": {"tab": "seismic-lab", "seismicPreset": "antipodal_p_only"}},
        ],
    },
    {
        "id": "geos-lab-4", "unit_id": "geo_e4-coriolis-winds",
        "title": "Lab 4: Planetary Coriolis Spin & Equatorial Doldrums",
        "target_tab": "atmosphere-lab",
        "goal": "Verify Coriolis deflection sign flips across hemispheres and vanishes at 0°.",
        "steps": [
            {"id": "geos-4-s1", "title": "Zero out Coriolis torque on the Equator", "instruction": "Load Equatorial Doldrums (0°) -> confirm cyclone_viable stays False even over 30°C oceans!", "intuition": "f = 2Ω sin(0°) = 0 leaves converging air un-twisted, preventing cyclone spin-up.", "takeaway": "Hurricanes need BOTH warm ocean energy AND >=5° distance from Equator!", "action": {"tab": "atmosphere-lab", "atmospherePreset": "equator_doldrums"}},
            {"id": "geos-4-s2", "title": "Ignite Caribbean cyclone spin at 18°N", "instruction": "Switch to Warm Tropical Cyclone Nursery -> verify cyclone_viable flips TRUE with right NH deflection.", "intuition": "Non-zero Coriolis deflects inflowing winds into an intense balanced eyewall vortex.", "takeaway": "Northern storms rotate opposite Southern storms directly via sin(φ) sign!", "action": {"tab": "atmosphere-lab", "atmospherePreset": "caribbean_cyclone"}},
            {"id": "geos-4-s3", "title": "Flip deflection cleanly in Southern Hemisphere", "instruction": "Load Southern Hemisphere Trades (-22°S) -> confirm deflection flips to `left_sh`.", "intuition": "Surface eastward velocity drops outward toward poles oppositely in North vs South.", "takeaway": "Coriolis deflects RIGHT in North, LEFT in South across all large flows.", "action": {"tab": "atmosphere-lab", "atmospherePreset": "southern_hemisphere_trades"}},
        ],
    },
    {
        "id": "geos-lab-5", "unit_id": "geo_e5-weather-storms",
        "title": "Lab 5: Orographic Rain Shadows & Chinook Warming",
        "target_tab": "atmosphere-lab",
        "goal": "Compute windward condensation vs dry leeward compression across 4 km peaks.",
        "steps": [
            {"id": "geos-5-s1", "title": "Drive humid air over a 4 km range", "instruction": "Load Mid-Latitude Westerlies Rain Shadow -> see windward summit drop to 4.6°C while rain peaks windward.", "intuition": "Rising air cools and condenses moisture into rain, releasing latent heat (-6.5 °C/km).", "takeaway": "Mountains wring Pacific moisture cleanly onto lush coastal rainforests!", "action": {"tab": "atmosphere-lab", "atmospherePreset": "cascades_rain_shadow"}},
            {"id": "geos-5-s2", "title": "Bake leeward valleys via +9.8 °C/km Foehn", "instruction": "Verify leeward_foehn_c warms significantly ABOVE starting windward air while rain_shadow_ratio drops below 0.2!", "intuition": "Dry air warms faster compressing down (+9.8 °C/km) than wet air cooled going up.", "takeaway": "Latent rain heat released windward stays behind as permanent dry leeward warmth!", "action": {"tab": "atmosphere-lab", "atmospherePreset": "cascades_rain_shadow"}},
            {"id": "geos-5-s3", "title": "Test flat coastal flow without topography", "instruction": "Drag Mountain Height down toward 0 km -> watch rain_shadow_ratio climb cleanly to 1.00.", "intuition": "No forced orographic lift means uniform temperature & precipitation downwind.", "takeaway": "Mountain relief drives sharp continental desert boundaries!", "action": {"tab": "atmosphere-lab", "atmospherePreset": "cascades_rain_shadow"}},
        ],
    },
    {
        "id": "geos-lab-6", "unit_id": "geo_e6-oceans-carbon",
        "title": "Lab 6: Radiative Forcing, Ice-Albedo & AMOC Shutdown",
        "target_tab": "climate-lab",
        "goal": "Balance CO2 forcing, surface ice albedo & Atlantic thermohaline circulation.",
        "steps": [
            {"id": "geos-6-s1", "title": "Establish 280 ppm Holocene equilibrium", "instruction": "Load Holocene Baseline -> verify 14.0°C global mean and healthy 17.5+ Sv AMOC pump.", "intuition": "Zero net radiative delta keeps ocean overturning strong and planetary climate temperate.", "takeaway": "Salty cold northern water sinking drives Atlantic heat transport!", "action": {"tab": "climate-lab", "climatePreset": "holocene_preindustrial"}},
            {"id": "geos-6-s2", "title": "Trigger glacial cooling via ice-albedo", "instruction": "Select Glacial Maximum (185 ppm, α=0.32) -> watch surface temperature plunge into `ice_age`.", "intuition": "Bright snow bounces extra sunlight out to space, amplifying small CO2 drops nonlinearly.", "takeaway": "Ice-albedo acts as Earth's strongest positive climate amplifier!", "action": {"tab": "climate-lab", "climatePreset": "ice_age_albedo"}},
            {"id": "geos-6-s3", "title": "Suppress AMOC conveyor via meltwater", "instruction": "Select Severe Meltwater AMOC Slowdown -> see buoyant freshwater drop overturning below 6.5 Sv!", "intuition": "Diluting North Atlantic salt density prevents surface waters from sinking to the abyss.", "takeaway": "Freshwater caps can weaken or collapse Atlantic thermohaline heat transport!", "action": {"tab": "climate-lab", "climatePreset": "meltwater_amoc_collapse"}},
        ],
    },
]

GEOSCIENCE_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "geos-q1", "unit_id": "geo_e1-earth-layers", "question": "Why do dense oceanic plates sink into deep trenches below continents, whereas two colliding continents crumple upward like the Himalayas?", "options": ["Oceanic basalt is thinner and denser than thick, buoyant granitic continental crust!", "Oceans always push continents downward magically", "Continental granite melts instantly at 100°C", "Ocean plates hold negative gravity"], "correct_index": 0, "explanation": "Isostatic density contrast makes dense oceanic basalt subduct cleanly while light granite resists sinking."},
    {"id": "geos-q2", "unit_id": "geo_e1-earth-layers", "question": "At a steady seafloor spreading speed of 4.0 cm/yr, roughly how many km does an ocean basin widen over 25 million years?", "options": ["1,000 km (since 1 cm/yr × 1 Myr = 10 km!)", "40 km only", "10,000 km", "25 km"], "correct_index": 0, "explanation": "4 × 25 × 10 = 1,000 km—explaining entire ocean widths over geological time."},
    {"id": "geos-q3", "unit_id": "geo_e2-seismic-waves", "question": "What clean physical observation proved to early 20th-century seismologists that Earth's Outer Core MUST be liquid?", "options": ["Transverse shear S-waves vanish completely across a 104°–180° global shadow because liquids cannot transmit shear!", "Volcanoes erupt solid sulfur crystals cleanly", "P-waves accelerate 10x through magma oceans", "Mountains sink symmetrically downward at night"], "correct_index": 0, "explanation": "Shear rigidity drops to zero inside liquids, halting S-waves completely across the outer core."},
    {"id": "geos-q4", "unit_id": "geo_e2-seismic-waves", "question": "If seismic P-waves arrive at 100 s and S-waves arrive at 178 s, how does Δt = 78 s locate the earthquake?", "options": ["Distance grows strictly proportional to S−P delay Δt—plotting circles from 3 stations intersects cleanly at one epicenter!", "Wave amplitude decays linearly with 100/178", "S-waves travel faster cleanly in granite", "One single station pins both angle and depth alone"], "correct_index": 0, "explanation": "Known speeds (~8 vs ~4.5 km/s) convert arrival delay Δt cleanly to radial distance."},
    {"id": "geos-q5", "unit_id": "geo_e3-rock-cycle", "question": "Why does deep magma cooling slowly underground grow giant coarse quartz/feldspar crystals (Granite), whereas surface lava freezes nearly glassy (Basalt/Obsidian)?", "options": ["Slow deep cooling grants atoms millions of seconds to diffuse and organize onto large mineral crystal lattices!", "Surface pressure crushes atoms into spheres", "Water dissolves surface crystals instantaneously", "Deep granite contains radioactive helium bubbles"], "correct_index": 0, "explanation": "Cooling rate directly governs crystal nucleation vs growth time."},
    {"id": "geos-q6", "unit_id": "geo_e3-rock-cycle", "question": "An earthquake upgrades from Moment Magnitude Mw 5.0 cleanly up to Mw 7.0 (+2.0). Roughly how much MORE seismic energy did it release?", "options": ["~1,000x more energy (31.6² ≈ 1,000)!", "Only 2x more energy", "14x more energy cleanly", "40x more energy"], "correct_index": 0, "explanation": "Each +1 Mw step multiplies seismic energy by ~31.6x, so +2 steps multiplies by ~1,000x."},
    {"id": "geos-q7", "unit_id": "geo_e4-coriolis-winds", "question": "Why can catastrophic Category 5 hurricanes form at 18°N or 18°S over warm water, yet NEVER spin up right on the Equator (0°)?", "options": ["Coriolis parameter f = 2Ω sin(0°) vanishes cleanly at 0°, depriving converging storm air of horizontal rotational spin!", "Equatorial seawater is too salty & cold", "Trade winds blow straight vertically downward at 0°", "Gravity pulls clouds flat at 0°"], "correct_index": 0, "explanation": "Zero Coriolis deflection at 0° means inflowing winds rush straight into low pressure without building a rotating eyewall."},
    {"id": "geos-q8", "unit_id": "geo_e4-coriolis-winds", "question": "Because Coriolis deflects winds RIGHT in the Northern Hemisphere, which direction do Southern Hemisphere air currents deflect?", "options": ["Cleanly LEFT (since negative latitude flips sin φ negative!)", "Still rightward everywhere identically", "Straight upward toward stratospheres", "Zero deflection at all southern latitudes"], "correct_index": 0, "explanation": "Sign flip of sin(latitude) reverses horizontal Coriolis deflection across hemispheres."},
    {"id": "geos-q9", "unit_id": "geo_e5-weather-storms", "question": "Why are leeward valleys downwind of tall mountain ranges BOTH significantly warmer AND bone-dry compared to windward coasts?", "options": ["Rising air cools gently at moist rate (-6.5 °C/km) dumping rain windward, then descends compressing at steeper dry rate (+9.8 °C/km)!", "Mountains block sunlight completely on west slopes", "Snow turns directly into argon heat", "Leeward lakes evaporate faster at night"], "correct_index": 0, "explanation": "Latent heat added during condensation stays trapped in the air parcel while moisture leaves as rain."},
    {"id": "geos-q10", "unit_id": "geo_e5-weather-storms", "question": "Which two necessary ingredients must BOTH hold simultaneously before a warm tropical cyclone engine ignites?", "options": ["Warm sea surface (>=26.5°C) fueling latent evaporation AND off-equatorial Coriolis vorticity (|lat| >= 5°)!", "Freezing polar water + mountain peaks", "Zero ocean moisture + 0° Equator location", "Subduction trench depth > 8 km"], "correct_index": 0, "explanation": "Both thermodynamic ocean fuel and rotational Coriolis spin are indispensable."},
    {"id": "geos-q11", "unit_id": "geo_e6-oceans-carbon", "question": "Why does bright polar snow melting into dark open ocean amplify global warming beyond CO2 alone?", "options": ["Ice-Albedo feedback: replacing high-albedo snow (reflecting ~80% sun) with dark absorbing ocean locks far more solar heat into Earth!", "Ice emits infrared carbon dioxide rapidly", "Dark water slows Earth's rotation angle", "Clouds disappear above oceans completely"], "correct_index": 0, "explanation": "Lower planetary albedo reduces reflected sunlight and boosts net radiative forcing nonlinearly."},
    {"id": "geos-q12", "unit_id": "geo_e6-oceans-carbon", "question": "How could rapid glacial freshwater runoff slow or weaken the Atlantic Meridional Overturning Circulation (AMOC)?", "options": ["Freshwater dilutes cold salty North Atlantic water, lowering its density so surface waters stop sinking deeply!", "Cold fresh rivers freeze Earth's outer mantle", "Extra water raises ocean floor basalt mountains", "Freshwater speeds up Coriolis deflection cleanly"], "correct_index": 0, "explanation": "Thermohaline sinking depends on BOTH cold temperatures and high salt density."},
]

GEOSCIENCE_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "geos-r1", "unit_id": "geo_e1-earth-layers", "topic": "Density Contrast Across Plate Boundaries", "prompt": "Contrast why subduction carves deep trenches + volcanoes whereas continental collision raises non-volcanic plateau peaks.", "rubric_criteria": ["Explains oceanic basalt density sinking vs granitic crust buoyancy", "Links hydrated slab flux melting to arc volcanism", "Contrasts shallow collision quakes vs 600+ km Benioff zones"], "model_answer": "Dense cold oceanic basalt sinks underneath light continental granite, pulling down deep trenches, triggering deep 600+ km Benioff quakes, and releasing trapped seawater that fluxes overlying mantle melting into explosive volcanic arcs. When two buoyant continents meet, neither subducts cleanly; crust thickens upward into towering peaks like the Himalayas."},
    {"id": "geos-r2", "unit_id": "geo_e2-seismic-waves", "topic": "Triangulation & Probing the Liquid Core", "prompt": "Explain how S−P arrival lags locate earthquakes and how shadow zones prove Earth holds a liquid outer core.", "rubric_criteria": ["Relates 8 vs 4.5 km/s speeds to distance from Δt", "Notes shear waves cannot propagate through liquids", "Cites 104°–180° S-wave shadow & 104°–140° P-wave refraction"], "model_answer": "Because compressional P-waves outrun shear S-waves (8 vs 4.5 km/s), arrival delay Δt converts directly into distance around a station, intersecting 3 circles at the epicenter. Globally, shear S-waves disappear completely beyond 104° while P-waves refract across 104°–140°, proving the outer core is a low-velocity liquid metal unable to transmit shear."},
    {"id": "geos-r3", "unit_id": "geo_e3-rock-cycle", "topic": "Rock Texture Clues & Seafloor Age", "prompt": "Explain how mineral grain size diagnoses igneous cooling history and how seafloor spreading quantifies ocean basin age.", "rubric_criteria": ["Links slow deep plutonic cooling to large crystals vs rapid lava glass", "Applies km = cm/yr × Myr × 10 scaling cleanly", "Connects ridge production to trench recycling balance"], "model_answer": "Slow cooling deep underground grants ions time to grow large visible grains (granite), whereas rapid eruption freezes micro-crystalline or glassy basalt. Moving outward from mid-ocean ridges at ~3 cm/yr creates 30 km per million years—turning young ridge basalt slowly outward before recycling back into subduction trenches."},
    {"id": "geos-r4", "unit_id": "geo_e4-coriolis-winds", "topic": "Coriolis Geometry & Equatorial Storm Absence", "prompt": "Derive conceptually why Coriolis deflection reverses across the Equator and kills tropical cyclone spin right at latitude 0°.", "rubric_criteria": ["References f = 2Ω sin(latitude) scaling", "Identifies right deflection in NH vs left in SH", "Explains lack of horizontal vorticity at Equator"], "model_answer": "As Earth spins eastward faster at the Equator than at higher latitudes, north/south moving air carries excess or deficit eastward momentum, turning flows RIGHT in the Northern Hemisphere and LEFT in the Southern Hemisphere (`sin φ` sign flip). Right on the Equator `sin 0° = 0` eliminates horizontal spin torque, blocking cyclone formation despite warm oceans."},
    {"id": "geos-r5", "unit_id": "geo_e5-weather-storms", "topic": "Asymmetric Lapse Rates & Orographic Rain Shadows", "prompt": "Trace why air crossing a 4 km coastal mountain emerges warmer and far drier on the leeward valley floor.", "rubric_criteria": ["Contrasts moist -6.5 °C/km vs dry +9.8 °C/km lapse rates", "Explains latent condensation heat locked in windward cloud drop", "Identifies resulting dry Chinook/Foehn warmth + arid leeward zone"], "model_answer": "Rising moist air cools gently at -6.5 °C/km because condensing clouds release latent heat while dumping windward rain. Stripped of moisture over the crest, dry descending air compresses and warms sharply at +9.8 °C/km down the leeward side—leaving valleys both arid and net warmer (Foehn/Chinook effect)."},
    {"id": "geos-r6", "unit_id": "geo_e6-oceans-carbon", "topic": "Radiative Forcing, Ice Albedo & AMOC Collapse", "prompt": "Connect logarithmic CO2 warming, planetary ice albedo, and North Atlantic freshwater dilution into tipping behavior.", "rubric_criteria": ["Explains 5.35 ln(CO2/280) greenhouse forcing", "Describes white-ice vs dark-ocean albedo positive loop", "Links glacial melt dilution to reduced density sinking in AMOC"], "model_answer": "Rising CO2 traps infrared outgoing heat via 5.35 ln(CO2/280), melting bright snow into heat-absorbing dark ocean water (lower albedo α -> amplified warming). Simultaneously, large fresh meltwater pulses lower North Atlantic surface salinity and density, suppressing deep sinking and threatening AMOC overturning collapse below 6.5 Sv."},
]

GEOSCIENCE_LANDMARKS: list[dict[str, str]] = [
    {"title": "1912 Alfred Wegener — Continental Drift & Pangaea", "finding": "Matched coastlines, fossils & rock strata across Atlantic shelves decades before seafloor spreading mechanics existed.", "lesson": "Independent geological clues unite once global mantle plate mechanics are uncovered."},
    {"title": "1936 Inge Lehmann — Liquid Outer vs Solid Inner Core", "finding": "Used global seismic P- and S-wave shadow recordings to prove Earth holds both a liquid outer core and solid inner core.", "lesson": "Wave reflection and blockages image interiors completely unreachable by drilling."},
    {"title": "1957–1968 Marie Tharp & Harry Hess — Mid-Ocean Ridges & Plate Synthesis", "finding": "Mapped continuous submarine rift valleys worldwide, unlocking seafloor spreading and unified Plate Tectonics.", "lesson": "Careful bathymetric mapping can overturn entire planetary paradigms cleanly."},
    {"title": "1961 Henry Stommel — Thermohaline Two-Box Bistability", "finding": "Showed salty sinking ocean conveyor currents hold nonlinear freshwater tipping points.", "lesson": "Coupled temperature-and-salinity density loops create sensitive ocean switches."},
]

GEOSCIENCE_LIBRARY: list[dict[str, str]] = [
    {"title": "Annals of the Former World", "author": "John McPhee", "category": "Geology & Deep Time", "why": "Makes North American continental collisions, rifts & geological deep time unforgettable."},
    {"title": "Timefulness", "author": "Marcia Bjornerud", "category": "Earth History Thinking", "why": "Trains deep geological intuition connecting rock cycles cleanly to atmospheric survival."},
    {"title": "Atmosphere, Ocean and Climate Dynamics", "author": "Marshall & Plumb", "category": "Geophysical Fluids", "why": "Clean physical derivation of Coriolis geostrophy, lapse rates & thermohaline boxes."},
    {"title": "The Sixth Extinction", "author": "Elizabeth Kolbert", "category": "Carbon & Biosphere", "why": "Links planetary chemistry, carbonate shifts & biological waves across strata cleanly."},
]

GEOSCIENCE_GLOSSARY: list[dict[str, str]] = [
    {"term": "Subduction Trench", "definition": "Deep ocean trough where dense cold oceanic lithosphere plunges into the mantle beneath lighter crust."},
    {"term": "Orogenic Collision", "definition": "Mountain-building buckling when two buoyant continental plates slam together (e.g. Himalayas)."},
    {"term": "P-Wave vs S-Wave", "definition": "Fast (~8 km/s) compressional body waves vs slower (~4.5 km/s) transverse shear waves blocked by liquids."},
    {"term": "104° Core Shadow Zone", "definition": "Angle band beyond 104° where liquid outer core blocks shear S-waves completely and refracts P-waves."},
    {"term": "Moment Magnitude (Mw)", "definition": "Logarithmic earthquake scale where each +1.0 step releases ~31.6x more seismic energy (+2.0 ≈ 1,000x)."},
    {"term": "Igneous Cooling Texture", "definition": "Slow deep cooling yields coarse granite crystals; rapid surface lava freezes fine-grained basalt."},
    {"term": "Coriolis Parameter (f)", "definition": "2Ω sin(latitude) spin term deflecting winds right in North, left in South, and vanishing at 0° Equator."},
    {"term": "Hadley / Westerly Bands", "definition": "Planetary wind cells driven by tropical solar heating and Earth rotation: 0–30° Trades, 30–60° Westerlies."},
    {"term": "Orographic Rain Shadow", "definition": "Warm arid leeward valley caused when wet ocean wind dumps moisture windward crossing mountains."},
    {"term": "Moist vs Dry Adiabatic Lapse", "definition": "Rising wet cooling (-6.5 °C/km, latent heat buffered) vs descending dry compression heating (+9.8 °C/km)."},
    {"term": "Tropical Cyclone 26.5°C Threshold", "definition": "Minimum warm sea surface + off-Equator Coriolis vorticity (>=5°) required to power hurricanes."},
    {"term": "Logarithmic CO2 Forcing", "definition": "Greenhouse radiative forcing delta RF = 5.35 ln(CO2 / 280 ppm) trapping outgoing thermal infrared."},
    {"term": "Ice-Albedo Feedback", "definition": "Positive climate amplifier where bright ice (α≈0.8) melts into heat-absorbing dark ocean (α≈0.06)."},
    {"term": "Thermohaline AMOC (Sv)", "definition": "Atlantic overturning circulation (measured in million m³/s Sverdrups) driven by cold salty sinking."},
    {"term": "Freshwater Meltwater Cap", "definition": "Buoyant glacial melt reducing North Atlantic surface salinity and suppressing deep convective sinking."},
    {"term": "Basalt Seafloor Spreading", "definition": "Steady magma upwelling at mid-ocean ridges paving symmetric oceanic crust (~1–15 cm/yr)."},
]

GEOSCIENCE_RELATED_VIDEOS: list[dict[str, str]] = [
    {"youtube_id": "kwfNGatxUJI", "title": "Plate Tectonics Explained", "channel": "MinuteEarth", "focus": "Why slabs move, subduction density vs seafloor ridges"},
    {"youtube_id": "gGIW_W9jqfk", "title": "Seismic P and S Waves (IRIS Animation)", "channel": "IRIS Earthquake Science", "focus": "Particle motion, S-P arrival lags & liquid outer core shadows"},
    {"youtube_id": "kJv-8Ny11po", "title": "The Coriolis Effect & Storm Spin", "channel": "Veritasium", "focus": "Rotating frames, 2Ω sin φ sign flip & equatorial zero-spin"},
    {"youtube_id": "xa6SdvFA3w0", "title": "How Do Oceans Circulate? (Thermohaline)", "channel": "Crash Course Geography", "focus": "Salinity density sinks, AMOC conveyor belts & heat transport"},
]

GEOSCIENCE_SRS_CARDS: list[dict[str, Any]] = [
    {"id": "geos-c1", "unit_id": "geo_e1-earth-layers", "topic": "Subduction vs Collision", "difficulty": "easy", "card_type": "concept", "front": "Why do oceanic plates subduct cleanly down into trenches while colliding continents push up towering mountains?", "back": "Dense iron-rich oceanic basalt sinks into the mantle, whereas thick low-density granitic continents float buoyantly and crumple skyward!", "hint": "Basalt density > mantle vs buoyant granite.", "formula_or_smiles": "Subduction (Ocean) vs Orogeny (Cont)"},
    {"id": "geos-c2", "unit_id": "geo_e1-earth-layers", "topic": "Spreading Speed Scaling", "difficulty": "easy", "card_type": "formula", "front": "Translate a plate speed of `5.0 cm/yr` cleanly into km traveled over 10 million years.", "back": "500 km! Because `1 cm/yr × 1 Myr = 10 km`, multiplying cm/yr × Myr × 10 jumps directly to km!", "hint": "1 cm/yr = 10 km/Myr.", "formula_or_smiles": "d(km) = speed(cm/yr) * age(Myr) * 10"},
    {"id": "geos-c3", "unit_id": "geo_e1-earth-layers", "topic": "Volcanism by Boundary", "difficulty": "medium", "card_type": "concept", "front": "Which plate boundary produces explosive volcanoes, gentle basalt rifts, or almost ZERO volcanism?", "back": "Subduction = explosive arcs (fluxed by water); Divergent ridge = gentle basalt; Transform fault = sideways slip, almost zero magma!", "hint": "Track hydrous slab flux vs dry sideways slip.", "formula_or_smiles": "Subd=Explosive | Div=Basalt | Trans=0"},
    {"id": "geos-c4", "unit_id": "geo_e1-earth-layers", "topic": "Wadati–Benioff Quakes", "difficulty": "medium", "card_type": "intuition", "front": "Where are Earth's deepest 400–680 km earthquakes exclusively found?", "back": "Tracing the cold sinking oceanic slab plunging downward along Subduction Zones (Wadati–Benioff plane)!", "hint": "Cold stiff rock stays brittle down to 680 km.", "formula_or_smiles": "Benioff Plane -> Deep Subduction"},
    {"id": "geos-c5", "unit_id": "geo_e1-earth-layers", "topic": "Earth Structural Layers", "difficulty": "easy", "card_type": "concept", "front": "Order Earth's chemical & rheological zones from surface center outward vs inward.", "back": "Lithosphere crust/upper mantle -> Ductile Asthenosphere -> Lower Mantle -> Liquid Iron Outer Core -> Solid Iron Inner Core!", "hint": "Rigid shell floats on warm slowly flowing mantle.", "formula_or_smiles": "Crust -> Mantle -> Liq Outer -> Sol Inner"},
    {"id": "geos-c6", "unit_id": "geo_e1-earth-layers", "topic": "Ridge Seafloor Age", "difficulty": "easy", "card_type": "concept", "front": "Why is oceanic crust ALWAYS vastly younger (<200 Myr) than continental shield rocks (>3.5 Gyr)?", "back": "Ocean basalt is forged fresh at divergent ridges and recycled cleanly down subduction trenches like a conveyor belt!", "hint": "Buoyant continents never subduct.", "formula_or_smiles": "Ocean Recycled <200Myr | Cont >3.5Gyr"},

    {"id": "geos-c7", "unit_id": "geo_e2-seismic-waves", "topic": "P vs S Wave Speeds", "difficulty": "easy", "card_type": "formula", "front": "Contrast P-waves and S-waves on motion direction, speed & media traversal.", "back": "P-waves: push-pull compressional (~8 km/s, solid + liquid); S-waves: side-to-side shear (~4.5 km/s, solids ONLY!)", "hint": "P = Primary Push | S = Secondary Shear.", "formula_or_smiles": "vP ~ 8 km/s | vS ~ 4.5 km/s (no liquid)"},
    {"id": "geos-c8", "unit_id": "geo_e2-seismic-waves", "topic": "Liquid Core Shadow Proof", "difficulty": "easy", "card_type": "intuition", "front": "What global seismic observation proves Earth's Outer Core is liquid metal?", "back": "S-waves vanish completely across 104°–180° from epicenters while P-waves bend across a 104°–140° refracted shadow!", "hint": "Shear rigidity drops to zero in fluid.", "formula_or_smiles": "θ >= 104° => S-wave Blocked"},
    {"id": "geos-c9", "unit_id": "geo_e2-seismic-waves", "topic": "Epicenter S-P Lag", "difficulty": "easy", "card_type": "intuition", "front": "How many seismograph stations are needed to pin an invisible earthquake epicenter uniquely on Earth's surface?", "back": "Three! Each station draws a distance circle from its S−P arrival lag Δt; three circles intersect uniquely at one point!", "hint": "2 circles cross twice; 3rd breaks the tie.", "formula_or_smiles": "3 Stations -> Unique Triangulation"},
    {"id": "geos-c10", "unit_id": "geo_e2-seismic-waves", "topic": "Magnitude Energy Jump", "difficulty": "medium", "card_type": "formula", "front": "Compare radiated seismic energy of Mw 8.0 vs Mw 6.0 (or Mw 9.0 vs Mw 5.0).", "back": "+1 Mw = 31.6x energy; +2 Mw = 1,000x energy; +4 Mw (Mw 9 vs Mw 5) explodes by ~1,000,000x!", "hint": "31.6^(ΔMw).", "formula_or_smiles": "E_ratio = 31.6^(ΔMw)"},
    {"id": "geos-c11", "unit_id": "geo_e2-seismic-waves", "topic": "Surface Waves (Love/Rayleigh)", "difficulty": "medium", "card_type": "concept", "front": "Although P and S arrive FIRST, why do surface waves cause the most building damage?", "back": "Surface Love/Rayleigh waves travel slower yet concentrate giant rolling amplitude strictly along shallow foundations!", "hint": "Slow final arrival, maximum ground sway.", "formula_or_smiles": "P -> S -> Damaging Surface Waves"},
    {"id": "geos-c12", "unit_id": "geo_e2-seismic-waves", "topic": "Inner Core Solid Proof", "difficulty": "hard", "card_type": "concept", "front": "How did Inge Lehmann prove a SOLID inner core sits inside the liquid outer core using P-waves?", "back": "Weak P-wave echoes bounced cleanly inside the 104°–140° shadow off a sharp dense solid boundary deeper down!", "hint": "Unexpected faint arrivals at ~120°.", "formula_or_smiles": "PKiKP / PKIKP reflections"},

    {"id": "geos-c13", "unit_id": "geo_e3-rock-cycle", "topic": "Grain Size Cooling Rate", "difficulty": "easy", "card_type": "concept", "front": "Tell Granite vs Rhyolite/Basalt apart cleanly just from naked-eye crystal size!", "back": "Visible coarse crystals = slow underground plutonic cooling (Granite/Gabbro); microscopic/glassy = rapid surface eruption!", "hint": "Fast chill traps small crystals.", "formula_or_smiles": "Slow = Coarse | Rapid = Fine/Glass"},
    {"id": "geos-c14", "unit_id": "geo_e3-rock-cycle", "topic": "Three Rock Families", "difficulty": "easy", "card_type": "concept", "front": "Contrast Igneous, Sedimentary, and Metamorphic rock formation paths.", "back": "Igneous freezes magma; Sedimentary cements weathered grains/shells at surface; Metamorphic bakes & squeezes solid rock without melting!", "hint": "Melt vs Cement vs Squeeze-Bake.", "formula_or_smiles": "Ig=Freeze | Sed=Cement | Meta=Bake+P"},
    {"id": "geos-c15", "unit_id": "geo_e3-rock-cycle", "topic": "Stratigraphy Superposition", "difficulty": "easy", "card_type": "intuition", "front": "In undeformed Grand Canyon cliffs, how do relative bed ages stack vertically?", "back": "Oldest deposited strata sit deepest at bottom while progressively younger layers accumulate on top (Law of Superposition)!", "hint": "Bottom papers in an inbox stack.", "formula_or_smiles": "Deeper Unflipped Bed = Older"},
    {"id": "geos-c16", "unit_id": "geo_e3-rock-cycle", "topic": "Radiometric Decay Clocks", "difficulty": "medium", "card_type": "formula", "front": "If Zircon crystals lock Uranium-238 inside granite upon crystallizing (zero initial lead), how do half-lives date rock age?", "back": "Measuring ratio of accumulated daughter Pb-206 back to parent U-238 gives exact elapsed billion-year cooling time!", "hint": "Zircon rejects Pb on crystal birth.", "formula_or_smiles": "N(t) = N0 (1/2)^(t / t_half)"},
    {"id": "geos-c17", "unit_id": "geo_e3-rock-cycle", "topic": "Metamorphic Foliation", "difficulty": "medium", "card_type": "concept", "front": "Why do tectonic mountain collisions press platy micas into wavy aligned bands (Slate -> Schist -> Gneiss)?", "back": "Directed differential compression rotates flat sheet-silicate crystals perpendicular to crushing stress!", "hint": "Alignment perpendicular to squeeze.", "formula_or_smiles": "Shale -> Slate -> Schist -> Gneiss"},
    {"id": "geos-c18", "unit_id": "geo_e3-rock-cycle", "topic": "Carbonate Weathering Sink", "difficulty": "hard", "card_type": "intuition", "front": "How do weathering mountain silicates slowly regulate Earth's CO2 thermostat over millions of years?", "back": "Rainwater CO2 dissolves uplifted mountains, washing Ca²⁺ & bicarbonate into oceans where corals/shells bury it into limestone rock!", "hint": "Tectonic uplift feeds negative CO2 thermostat.", "formula_or_smiles": "CaSiO3 + CO2 -> CaCO3 (limestone)"},

    {"id": "geos-c19", "unit_id": "geo_e4-coriolis-winds", "topic": "Coriolis Parameter f", "difficulty": "easy", "card_type": "formula", "front": "State Earth's Coriolis parameter f(φ) and explain its sign in North vs South hemispheres.", "back": "f = 2Ω sin(φ) -> positive (deflects RIGHT) in North, negative (deflects LEFT) in South, and strictly 0 on the Equator!", "hint": "Tracks sin(latitude).", "formula_or_smiles": "f = 2 Omega sin(lat)"},
    {"id": "geos-c20", "unit_id": "geo_e4-coriolis-winds", "topic": "Why Hurricanes Skip Equator", "difficulty": "easy", "card_type": "intuition", "front": "Why is an un-broken warm 30°C ocean directly on latitude 0° safe from tropical cyclones?", "back": "Zero Coriolis deflection (`sin 0° = 0`) removes lateral spin needed to wind converging air into a rotating hurricane!", "hint": "Requires |lat| >= ~5° vorticity.", "formula_or_smiles": "lat=0 => f=0 => No Cyclone Spin"},
    {"id": "geos-c21", "unit_id": "geo_e4-coriolis-winds", "topic": "Trade Winds vs Westerlies", "difficulty": "medium", "card_type": "concept", "front": "Name global wind belts spanning 0°–30° vs 30°–60° and where subtropical deserts cluster.", "back": "0°–30° blow westward Trade Winds (Hadley cell), descending dry high-pressure air around ~30° deserts; 30°–60° blow eastward Westerlies!", "hint": "30° sinking dry Hadley limb builds Sahara/Atacama.", "formula_or_smiles": "0-30 Trades | 30 Deserts | 30-60 West"},
    {"id": "geos-c22", "unit_id": "geo_e4-coriolis-winds", "topic": "NH Low Pressure Spin", "difficulty": "medium", "card_type": "intuition", "front": "In the Northern Hemisphere, why does wind circling IN toward a low-pressure eye spiral Counterclockwise instead of straight inward?", "back": "Rightward Coriolis deflection turns inward-rushing air right of center, settling into Counterclockwise geostrophic flow!", "hint": "Draws inward -> bent right -> CCW.", "formula_or_smiles": "NH Low = Counterclockwise"},
    {"id": "geos-c23", "unit_id": "geo_e4-coriolis-winds", "topic": "Eastward Surface Speed", "difficulty": "medium", "card_type": "intuition", "front": "Physically, why does shooting wind poleward out of the Equator veer sharply EASTWARD?", "back": "The Equator spins fastest eastward (~1670 km/h); flying poleward over slower-spinning ground makes air race ahead eastward (RIGHT in NH)!", "hint": "Conservation of angular momentum.", "formula_or_smiles": "v_eq ~ 465 m/s > v_mid"},
    {"id": "geos-c24", "unit_id": "geo_e4-coriolis-winds", "topic": "Hadley Solar Engine", "difficulty": "easy", "card_type": "concept", "front": "What thermal engine lifts warm humid air at the Equator to dump daily tropical rainforest rain?", "back": "Intense solar heating drives buoyant moist convection up the ITCZ, condensing rain aloft before spreading dry poleward toward 30°!", "hint": "Intertropical Convergence Zone chimney.", "formula_or_smiles": "Solar Peak -> Ascent -> 30° Descent"},

    {"id": "geos-c25", "unit_id": "geo_e5-weather-storms", "topic": "Moist vs Dry Adiabatic Rates", "difficulty": "medium", "card_type": "formula", "front": "Compare rising moist air cooling rate (~6.5 °C/km) vs descending dry air warming rate (~9.8 °C/km).", "back": "Condensing water droplets release latent heat that buffers cooling going up; descending dry air absorbs full compression warmth going down!", "hint": "9.8 - 6.5 = +3.3 °C/km net warming.", "formula_or_smiles": "Wet -6.5 C/km | Dry +9.8 C/km"},
    {"id": "geos-c26", "unit_id": "geo_e5-weather-storms", "topic": "Orographic Rain Shadow", "difficulty": "easy", "card_type": "intuition", "front": "Why do lush temperate rainforests sit west of Washington's Cascades while semi-arid desert lies immediately east?", "back": "Eastward Westerlies dump Pacific moisture cooling up the windward slope, leaving dry Chinook/Foehn air warming leeward!", "hint": "Mountains wring wet clouds dry.", "formula_or_smiles": "Windward Wet | Leeward Dry + Warm"},
    {"id": "geos-c27", "unit_id": "geo_e5-weather-storms", "topic": "26.5°C Cyclone Fuel", "difficulty": "easy", "card_type": "formula", "front": "Why do Atlantic/Pacific hurricanes intensify explosively over oceans >=26.5°C yet collapse quickly over cool currents or land?", "back": "Latent heat from rapid warm-ocean evaporation powers hurricane heat engines—cool water or dry soil cuts the fuel cord cleanly!", "hint": "Carnot heat engine over warm sea.", "formula_or_smiles": "SST >= 26.5 C Fuels Latent Heat"},
    {"id": "geos-c28", "unit_id": "geo_e5-weather-storms", "topic": "Clausius–Clapeyron Moisture", "difficulty": "medium", "card_type": "formula", "front": "For every +1°C rise in air temperature, by roughly what % does atmospheric water-vapor saturation capacity climb?", "back": "+7% per °C cleanly (`~e^(0.07 ΔT)`), explaining heavier extreme downpours in a warmer climate!", "hint": "~7% moisture jump per degree.", "formula_or_smiles": "d(es)/dT ~ +7% / C"},
    {"id": "geos-c29", "unit_id": "geo_e5-weather-storms", "topic": "Sea vs Land Breeze", "difficulty": "easy", "card_type": "intuition", "front": "Why do coastal breezes blow onshore during sunny afternoons and flip offshore at night?", "back": "High water heat capacity keeps oceans cool while land heats quickly (rising afternoon air pulls cool sea breeze) and cools faster at night!", "hint": "Specific heat capacity contrast.", "formula_or_smiles": "Day: Warm Land | Night: Warm Sea"},
    {"id": "geos-c30", "unit_id": "geo_e5-weather-storms", "topic": "Latent Heat Release", "difficulty": "medium", "card_type": "concept", "front": "Where do towering thunderstorm anvil clouds draw most of their vertical buoyant lift?", "back": "Latent heat dumped directly into the parcel whenever rising water vapor condenses into liquid droplets!", "hint": "2.26 MJ per kg condensed.", "formula_or_smiles": "Condensation Warms Air Parcel"},

    {"id": "geos-c31", "unit_id": "geo_e6-oceans-carbon", "topic": "Greenhouse Radiative Forcing", "difficulty": "medium", "card_type": "formula", "front": "Write the classic radiative forcing relationship linking atmospheric CO2 (ppm) above 280 ppm baseline.", "back": "ΔF = 5.35 ln(CO2 / 280) W/m² — doubling CO2 adds ~3.7 W/m² trapped heat globally!", "hint": "Logarithmic absorption band broadening.", "formula_or_smiles": "RF = 5.35 ln(CO2 / 280)"},
    {"id": "geos-c32", "unit_id": "geo_e6-oceans-carbon", "topic": "Ice-Albedo Tipping Amplifier", "difficulty": "easy", "card_type": "concept", "front": "Why does raising planetary albedo α from 0.30 to 0.35 plunge global equilibrium temperature several degrees colder?", "back": "White ice reflects incoming solar watts cleanly back to space; melting ice exposes dark ~0.06 seawater that absorbs heat faster!", "hint": "Reflective shield vs solar sponge.", "formula_or_smiles": "Higher alpha -> Less Absorbed Sun"},
    {"id": "geos-c33", "unit_id": "geo_e6-oceans-carbon", "topic": "Thermohaline AMOC Engine", "difficulty": "medium", "card_type": "concept", "front": "What two seawater properties increase density enough in the far North Atlantic to sink surface water abyssally (~18 Sv)?", "back": "Cold temperatures PLUS high surface salinity left behind as sea ice freezes and Atlantic waters evaporate!", "hint": "Thermo (cold) + Haline (salty).", "formula_or_smiles": "Cold + Salty -> Abyssal Sinking"},
    {"id": "geos-c34", "unit_id": "geo_e6-oceans-carbon", "topic": "Freshwater Melt Cap", "difficulty": "medium", "card_type": "intuition", "front": "How could rapid Greenland glacial melt suppress AMOC ocean overturning below 6.5 Sv?", "back": "Flooding North Atlantic waters with light low-salt meltwater forms a buoyant freshwater lid resisting cold sinking!", "hint": "Lower salinity prevents vertical overturning.", "formula_or_smiles": "Fresh Melt Cap -> Weakened AMOC"},
    {"id": "geos-c35", "unit_id": "geo_e6-oceans-carbon", "topic": "Earth's Natural Greenhouse", "difficulty": "easy", "card_type": "intuition", "front": "Without any greenhouse atmosphere at all (at albedo α=0.30), what frigid average temperature would Earth sit at (~255 K)?", "back": "About -18°C (255 K) frozen snowball! Natural H2O/CO2 blankets add +32°C up to +14°C habitable warmth!", "hint": "Stefan-Boltzmann blackbody ~255 K.", "formula_or_smiles": "No GHG = -18C | Preind = +14C"},
    {"id": "geos-c36", "unit_id": "geo_e6-oceans-carbon", "topic": "Ocean Heat Buffer Capacity", "difficulty": "medium", "card_type": "concept", "front": "Why does climate warming lag decades behind peak CO2 emissions rather than jumping instantaneously?", "back": "Oceans absorb >90% of excess planetary heat, adding massive thermal inertia before surface air reaches full equilibrium!", "hint": "Deep water thermal flywheel.", "formula_or_smiles": "90%+ Heat -> Ocean Thermal Lag"},
]


def get_full_geoscience_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "geoscience",
        "title": "Earth Science, Geology & Weather Systems",
        "subtitle": "Plate Tectonics & Subduction, P/S Seismic Shadow Tomography, Coriolis Winds & Rain Shadows, and Carbon–AMOC Climate",
        "units": GEOSCIENCE_UNITS,
        "labs": GEOSCIENCE_LABS,
        "plate_presets": PLATE_PRESETS,
        "seismic_presets": SEISMIC_PRESETS,
        "atmosphere_presets": ATMOSPHERE_PRESETS,
        "climate_presets": CLIMATE_PRESETS,
        "quiz_questions": GEOSCIENCE_QUIZ_QUESTIONS,
        "rubric_challenges": GEOSCIENCE_RUBRIC_CHALLENGES,
        "landmarks": GEOSCIENCE_LANDMARKS,
        "library": GEOSCIENCE_LIBRARY,
        "glossary": GEOSCIENCE_GLOSSARY,
        "related_videos": GEOSCIENCE_RELATED_VIDEOS,
        "srs_cards": GEOSCIENCE_SRS_CARDS,
    }
