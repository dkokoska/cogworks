"""Curriculum, presets, quiz, rubric challenges, landmarks & 36 SM-2 cards for Visual Geometry, Trigonometry & Spatial Intuition (geometry)."""

from __future__ import annotations

from typing import Any

GEOMETRY_UNITS: list[dict[str, Any]] = [
    {
        "id": "geo1-angles-triangles",
        "code": "Unit 1",
        "title": "Euclidean Axioms, Triangle Angle Sum & Similarity Ratios",
        "subtitle": "Parallel-Line Alternate Angles, Rigid Congruence & Scale Similarity",
        "duration_min": 20,
        "accent": "#38bdf8",
        "description": (
            "Build spatial proof intuition cleanly from straight-line parallels! Derive why interior triangle angles always total 180°, "
            "compare congruent SSS/SAS rigidity against squares, and scale lengths vs areas seamlessly across similar shapes."
        ),
        "key_concepts": ["Parallel Alternate Interior", "180° Angle Sum", "Triangle Inequality", "SSS/SAS Similarity"],
    },
    {
        "id": "geo2-pythagoras-cosines",
        "code": "Unit 2",
        "title": "Pythagorean Theorem, Distance Metric & Law of Cosines",
        "subtitle": "Visual Area Proofs & Extending a² + b² Cleanly to Acute/Obtuse Angles",
        "duration_min": 22,
        "accent": "#10b981",
        "description": (
            "Understand why a² + b² = c² holds across 2D vectors, Euclidean metrics & high-dimensional inner products—then add the `-2ab cos(C)` angular correction to solve ANY triangle!"
        ),
        "key_concepts": ["Area Rearrangement Proof", "Euclidean Distance √(dx²+dy²)", "Law of Cosines -2ab cos C", "Acute vs Obtuse Test"],
    },
    {
        "id": "geo3-unit-circle",
        "code": "Unit 3",
        "title": "Radians, Unit Circle Coordinates (cos θ, sin θ) & Quadrants",
        "subtitle": "Why 2π Radians Beat 360° in Calculus & How Circles Generalize Right Triangles",
        "duration_min": 22,
        "accent": "#f59e0b",
        "description": (
            "Break free from 0°–90° SOHCAHTOA limits! Define cos(θ) cleanly as x-projection and sin(θ) as y-height on a radius-1 circle, revealing why tan(90°) shoots off toward infinity."
        ),
        "key_concepts": ["Arc-Length Radians (s/r)", "cos²θ + sin²θ = 1", "ASTC Quadrant Signs", "Vertical Tangent Asymptotes"],
    },
    {
        "id": "geo4-trig-waves",
        "code": "Unit 4",
        "title": "Unrolling Circles Into Sine/Cosine Waves, Amplitude & Phase",
        "subtitle": "Turning Circular Rotation Uniformly Into Sound, AC Current & Fourier Harmonics",
        "duration_min": 21,
        "accent": "#a855f7",
        "description": (
            "Watch one rotating dot trace smooth sinusoids across time! Connect circle radius R straight to wave Amplitude, angular velocity ω to Frequency, and 90° lead into Cosine."
        ),
        "key_concepts": ["Circular Projection -> Wave", "Amplitude Scaling", "Frequency Compression", "90° Cos/Sin Quadrature"],
    },
    {
        "id": "geo5-conics-foci",
        "code": "Unit 5",
        "title": "Conic Sections: Eccentricity e, Foci & Reflective Orbits",
        "subtitle": "Circles (e=0), Ellipses (0<e<1), Parabolas (e=1) & Hyperbolas (e>1) From One Polar Rule",
        "duration_min": 23,
        "accent": "#f43f5e",
        "description": (
            "Unify telescope mirrors, planetary ellipses & gravitational slingshots under one polar equation r = p / (1 + e cos θ) simply by sweeping eccentricity e smoothly across 0 to 2!"
        ),
        "key_concepts": ["Eccentricity e Threshold", "Periapsis vs Apoapsis", "Parabolic Focal Dishes", "Hyperbolic Escape Slingshots"],
    },
    {
        "id": "geo6-spatial-3d",
        "code": "Unit 6",
        "title": "3D Solids, Volume Scaling (k³), Cross-Sections & Projection",
        "subtitle": "Galileo's Square–Cube Law & How Rotation Matrices Map 3D Depth Onto Flat Screens",
        "duration_min": 23,
        "accent": "#ec4899",
        "description": (
            "Discover why giant ants would collapse under their own weight and mice lose heat 10x faster than elephants! Multiply dimensions by scale k while rotating wireframes live in 3D space."
        ),
        "key_concepts": ["Square–Cube Law (k² vs k³)", "SA-to-Volume Ratio Decay", "Orthographic Rotation", "Cavalieri Cross-Sections"],
    },
]

UNIT_CIRCLE_PRESETS: list[dict[str, Any]] = [
    {"id": "special_30_deg", "label": "Special 30° / π/6 Triangle (sin = 0.500)", "angle_deg": 30.0, "radius": 1.0, "freq": 1.0, "note": "At 30° (π/6 rad), vertical height sin(30°) hits cleanly half the radius (0.500) while x = cos(30°) = 0.866!"},
    {"id": "right_angle_90", "label": "90° Crest (cos=0 · tan=∞!)", "angle_deg": 90.0, "radius": 1.0, "freq": 1.0, "note": "At the top crest 90°, x=0 makes sin/cos divide by zero—sending tan(θ) asymptoting to infinity!"},
    {"id": "quadrant_3_225", "label": "Quadrant III 225° (cos=-0.707, sin=-0.707)", "angle_deg": 225.0, "radius": 1.0, "freq": 1.0, "note": "Both x and y flip negative cleanly in Q3 yet x² + y² = 1.0 holds Pythagorean truth everywhere around 360°!"},
    {"id": "double_freq_wave", "label": "2x Frequency, 2.0 Radius Orbit Wave", "angle_deg": 45.0, "radius": 2.0, "freq": 2.0, "note": "Doubling radius doubles vertical amplitude and arc length s = rθ, while 2x frequency packs two full wave cycles into 360°."},
]

TRIANGLE_PRESETS: list[dict[str, Any]] = [
    {"id": "pythagorean_345", "label": "3–4–5 Exact Right Triangle (Δ=0)", "side_a": 3.0, "side_b": 4.0, "angle_c_deg": 90.0, "note": "At 90°, cos(90°)=0 eliminates -2ab cos(C) cleanly, leaving c = 5.0 and exact 3²+4² = 5²."},
    {"id": "equilateral_60", "label": "60° Equilateral Symmetry (4–4–4)", "side_a": 4.0, "side_b": 4.0, "angle_c_deg": 60.0, "note": "Two equal 4.0 legs spanning 60° lock the third side cleanly at 4.0 with three identical 60° corners!"},
    {"id": "obtuse_wide_120", "label": "120° Obtuse Hinge (c > √(a²+b²))", "side_a": 4.0, "side_b": 5.0, "angle_c_deg": 120.0, "note": "Swinging angle C past 90° makes cos(C) NEGATIVE—turning -2ab cos(C) additive so c² exceeds a²+b²!"},
    {"id": "narrow_acute_30", "label": "30° Narrow Acute Triangle", "side_a": 6.0, "side_b": 6.0, "angle_c_deg": 30.0, "note": "Closing legs down to 30° shrinks opposite side c far below √(a²+b²) with positive cos(C)."},
]

CONICS_PRESETS: list[dict[str, Any]] = [
    {"id": "perfect_circle", "label": "Perfect Circle (e=0.00)", "eccentricity": 0.0, "semi_latus": 3.0, "note": "Zero eccentricity puts both foci together at origin with identical periapsis and apoapsis radius r = p."},
    {"id": "kepler_ellipse", "label": "Kepler Orbit Ellipse (e=0.65)", "eccentricity": 0.65, "semi_latus": 3.0, "note": "With 0 < e < 1, planets whip tightly past periapsis focus r=1.82 before swinging wide out to r=8.57!"},
    {"id": "escape_parabola", "label": "Parabolic Reflective Dish (e=1.00)", "eccentricity": 1.0, "semi_latus": 3.0, "note": "At critical threshold e=1.0, one end opens cleanly to infinity—focusing parallel radio waves onto one point!"},
    {"id": "slingshot_hyperbola", "label": "Voyager Hyperbolic Flyby (e=1.50)", "eccentricity": 1.5, "semi_latus": 3.0, "note": "Exceeding e > 1 sends visiting comets cleanly back out into interstellar space along open hyperbolic branches."},
]

SPATIAL_PRESETS: list[dict[str, Any]] = [
    {"id": "unit_cube_baseline", "label": "1x Unit Cube (SA=6, Vol=1, Ratio=6.0)", "shape": "cube", "scale_k": 1.0, "yaw_deg": 35.0, "pitch_deg": 22.0, "note": "Tiny 1x cubes hold massive 6.0 surface-area-per-unit-volume—explaining why small cells exchange nutrients rapidly!"},
    {"id": "double_cube_8x_volume", "label": "2x Scaled Cube (4x Area vs 8x Volume!)", "shape": "cube", "scale_k": 2.0, "yaw_deg": 35.0, "pitch_deg": 22.0, "note": "Doubling edge length only 4x increases skin area (2²) while ballooning mass/volume 8x (2³)—cutting SA/V cleanly in half!"},
    {"id": "giant_sphere_heat_trap", "label": "3x Sphere (9x Skin vs 27x Mass)", "shape": "sphere", "scale_k": 3.0, "yaw_deg": 25.0, "pitch_deg": 18.0, "note": "Tripling organism radius multiplies heat-trapping volume 27x while radiating skin expands just 9x."},
    {"id": "cone_perspective_view", "label": "2x Rotated Cone Wireframe", "shape": "cone", "scale_k": 2.0, "yaw_deg": 42.0, "pitch_deg": 28.0, "note": "Circular cones slice cleanly into Circles, Ellipses, Parabolas & Hyperbolas depending strictly on cut tilt!"},
]

GEOMETRY_LABS: list[dict[str, Any]] = [
    {
        "id": "geo-lab-1", "unit_id": "geo1-angles-triangles",
        "title": "Lab 1: Equilateral Symmetry & Triangle Rigidity",
        "target_tab": "triangle-lab",
        "goal": "Inspect equal-angle symmetry vs obtuse/acute edge limits.",
        "steps": [
            {"id": "geo-1-s1", "title": "Verify 60° equilateral balance", "instruction": "Select 60° Equilateral Symmetry (4, 4, ∠C=60°) -> confirm side c locks at 4.0 and ∠A=∠B=60°.", "intuition": "Opposite equal angles enforce equal edge lengths via symmetric hinge reflection.", "takeaway": "Triangles are uniquely rigid once 3 sides or SAS hold!", "action": {"tab": "triangle-lab", "trianglePreset": "equilateral_60"}},
            {"id": "geo-1-s2", "title": "Sweep toward collinear straight limit", "instruction": "Drag ∠C up toward 165° and observe c grow rapidly near a + b while interior area shrinks.", "intuition": "Triangle Inequality c < a + b clamps flat collapse sharply near 180°.", "takeaway": "No triangle side can reach the sum of its two neighbors!", "action": {"tab": "triangle-lab", "trianglePreset": "obtuse_wide_120"}},
            {"id": "geo-1-s3", "title": "Test acute compression", "instruction": "Load 30° Narrow Acute Triangle and verify all three interior angles stay < 90° and sum to 180.0°.", "intuition": "Rotating one leg inward concentrates interior angular budget toward the opposite pair.", "takeaway": "Euclidean flat triangle angles sum cleanly to 180° at every scale.", "action": {"tab": "triangle-lab", "trianglePreset": "narrow_acute_30"}},
        ],
    },
    {
        "id": "geo-lab-2", "unit_id": "geo2-pythagoras-cosines",
        "title": "Lab 2: Pythagorean Right Angles & Law of Cosines",
        "target_tab": "triangle-lab",
        "goal": "Watch -2ab cos(C) morph smoothly around the 90° Pythagorean pivot.",
        "steps": [
            {"id": "geo-2-s1", "title": "Hit zero Pythagorean error on 3-4-5", "instruction": "Load 3-4-5 Right Triangle -> confirm pythag_delta = 0.0 and c = 5.0.", "intuition": "At exact 90° orthogonality, dot product a·b vanishes cleanly.", "takeaway": "Pythagoras IS Law of Cosines at orthogonal angle C=90°!", "action": {"tab": "triangle-lab", "trianglePreset": "pythagorean_345"}},
            {"id": "geo-2-s2", "title": "Watch negative cosine widen obtuse c²", "instruction": "Select 120° Obtuse Hinge -> notice Δpythag jumps positive (+20.0!) because cos(120°) = -0.5.", "intuition": "Opening hinges wider than 90° forces c² strictly above a² + b².", "takeaway": "-2ab cos(C) adds area cleanly past 90° and subtracts below 90°!", "action": {"tab": "triangle-lab", "trianglePreset": "obtuse_wide_120"}},
            {"id": "geo-2-s3", "title": "Verify acute dot-product subtraction", "instruction": "Compare Δpythag negative sign cleanly on 30° Narrow Acute Triangle.", "intuition": "Positive dot projection overlaps sides horizontally, shortening opposite edge c.", "takeaway": "Same Law of Cosines seamlessly powers vectors & cosine similarity!", "action": {"tab": "triangle-lab", "trianglePreset": "narrow_acute_30"}},
        ],
    },
    {
        "id": "geo-lab-3", "unit_id": "geo3-unit-circle",
        "title": "Lab 3: Radians, ASTC Quadrants & Tangent Blow-Up",
        "target_tab": "unit-circle-lab",
        "goal": "Move smoothly around all 4 quadrants observing sign flips & cos²+sin²=1.",
        "steps": [
            {"id": "geo-3-s1", "title": "Confirm special 30° sin = 0.500", "instruction": "Load Special 30° (π/6) -> confirm sin = 0.500 and cos²+sin² = 1.000.", "intuition": "Reflecting a 30-60-90 triangle builds half an equilateral triangle cleanly.", "takeaway": "sin(30°) = 1/2 anchors rapid back-of-the-envelope trig estimates!", "action": {"tab": "unit-circle-lab", "unitCirclePreset": "special_30_deg"}},
            {"id": "geo-3-s2", "title": "Flip signs cleanly in Quadrant III", "instruction": "Select 225° (Q3) -> confirm cos = -0.707, sin = -0.707 while tan flips +1.000.", "intuition": "Negative over negative cancels to positive tangent in Q3!", "takeaway": "All-Sin-Tan-Cos signs fall straight out of (x, y) signs on the unit circle.", "action": {"tab": "unit-circle-lab", "unitCirclePreset": "quadrant_3_225"}},
            {"id": "geo-3-s3", "title": "Trigger vertical tangent infinity at 90°", "instruction": "Click 90° Crest -> verify x=cos(90°)=0 sends tan(90°) undefined (∞).", "intuition": "Tangent equals vertical slope y/x—becoming a vertical cliff at x=0.", "takeaway": "Slope interpretation explains asymptotes cleanly at ±90°!", "action": {"tab": "unit-circle-lab", "unitCirclePreset": "right_angle_90"}},
        ],
    },
    {
        "id": "geo-lab-4", "unit_id": "geo4-trig-waves",
        "title": "Lab 4: Unrolling Circles Into Sine/Cosine Waves",
        "target_tab": "unit-circle-lab",
        "goal": "Link circular radius and speed straight to wave amplitude and frequency.",
        "steps": [
            {"id": "geo-4-s1", "title": "Watch circle height trace sine wave", "instruction": "Sweep Angle slider 0°..360° smoothly while tracking vertical dashed projection onto wave curve.", "intuition": "Sine graph height at x = θ literally copies wheel height y(θ) sideways cleanly.", "takeaway": "Every oscillation is simply uniform rotation viewed edge-on!", "action": {"tab": "unit-circle-lab", "unitCirclePreset": "special_30_deg"}},
            {"id": "geo-4-s2", "title": "Pack cycles via Frequency 2x & Radius 2x", "instruction": "Select 2x Frequency, 2.0 Radius Orbit Wave and count two complete cycles spanning 0°–360°.", "intuition": "Doubling angular speed ω doubles wave cycles per radian; radius scales crest height.", "takeaway": "Radius -> Amplitude; ω -> Frequency; 90° lead -> Cosine!", "action": {"tab": "unit-circle-lab", "unitCirclePreset": "double_freq_wave"}},
            {"id": "geo-4-s3", "title": "Measure arc length s = rθ", "instruction": "Check arc length printout (r * rad) when Radius rises from 1.0 to 2.0 at fixed angle.", "intuition": "Radians literally measure arc-lengths per radius unit cleanly without conversion constants!", "takeaway": "Arc length s = rθ makes radian velocity v = ωr trivial!", "action": {"tab": "unit-circle-lab", "unitCirclePreset": "double_freq_wave"}},
        ],
    },
    {
        "id": "geo-lab-5", "unit_id": "geo5-conics-foci",
        "title": "Lab 5: Sweeping Eccentricity From Circles to Hyperbolas",
        "target_tab": "conics-lab",
        "goal": "Watch conic transitions across e=0, e<1, e=1, and e>1 around one focus.",
        "steps": [
            {"id": "geo-5-s1", "title": "Compare circle e=0 vs ellipse e=0.65", "instruction": "Flip between Perfect Circle and Kepler Ellipse -> observe focus asymmetry r_min vs r_max.", "intuition": "Increasing e stretches one end outward sharply while pulling periapsis tighter.", "takeaway": "Ellipses are stretched off-center orbits with sum-of-distances constant!", "action": {"tab": "conics-lab", "conicPreset": "kepler_ellipse"}},
            {"id": "geo-5-s2", "title": "Hit critical escape boundary at e=1.0", "instruction": "Select Parabolic Dish (e=1.00) -> note apoapsis jumps immediately to infinity!", "intuition": "e=1 sits on the knife-edge separating bound ellipses from open escape trajectories.", "takeaway": "Zero-energy escape velocities follow exact e=1 parabolas!", "action": {"tab": "conics-lab", "conicPreset": "escape_parabola"}},
            {"id": "geo-5-s3", "title": "Fly out along hyperbolic slingshots", "instruction": "Select Voyager Hyperbolic Flyby (e=1.50) and sweep eccentricity smoothly upward to 2.0.", "intuition": "Excess speed cuts open deflection angles cleanly along hyperbolic arms.", "takeaway": "Higher excess escape speed flattens hyperbolic turn angles!", "action": {"tab": "conics-lab", "conicPreset": "slingshot_hyperbola"}},
        ],
    },
    {
        "id": "geo-lab-6", "unit_id": "geo6-spatial-3d",
        "title": "Lab 6: 3D Square–Cube Scaling & Wireframe Projection",
        "target_tab": "spatial-lab",
        "goal": "Observe k² surface vs k³ volume divergence and 3D yaw/pitch projections.",
        "steps": [
            {"id": "geo-6-s1", "title": "Double dimensions: 4x area vs 8x volume", "instruction": "Contrast 1x Unit Cube (SA/V=6.0) against 2x Scaled Cube (4x area, 8x volume, SA/V=3.0!).", "intuition": "Area grows with 2 dimensions (k²), whereas volume fills 3 dimensions (k³)!", "takeaway": "Doubling size ALWAYS cuts surface-to-volume cooling/strength ratio in half!", "action": {"tab": "spatial-lab", "spatialPreset": "double_cube_8x_volume"}},
            {"id": "geo-6-s2", "title": "Test 3x Giant Sphere heat-trap", "instruction": "Select 3x Sphere (9x Skin vs 27x Mass) and verify SA/V drops linearly proportional to 1/k.", "intuition": "Elephants overheat slowly (low SA/V), while shrews shiver frantically (high SA/V).", "takeaway": "Biology, structural strength & planet cooling all obey k² vs k³!", "action": {"tab": "spatial-lab", "spatialPreset": "giant_sphere_heat_trap"}},
            {"id": "geo-6-s3", "title": "Rotate 3D solids live via Yaw & Pitch", "instruction": "Select 2x Cone and drag Yaw & Pitch sliders to see 3D (x,y,z) flatten onto 2D screens.", "intuition": "Orthographic rotation applies two trig rotation matrices seamlessly in order!", "takeaway": "3D graphics engines literally multiply unit-circle sin/cos matrices!", "action": {"tab": "spatial-lab", "spatialPreset": "cone_perspective_view"}},
        ],
    },
]

GEOMETRY_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "geo-q1", "unit_id": "geo1-angles-triangles", "question": "Why must interior angles inside ANY flat Euclidean triangle sum cleanly to 180°?", "options": ["Drawing a parallel line through the top vertex creates Alternate Interior angles matching left and right corners cleanly along a 180° straight line!", "Monitor pixels round triangles to halves", "Hypotenuses always exceed two legs together", "Right angles equal 100° in radians"], "correct_index": 0, "explanation": "Euclid's parallel postulate maps both base angles straight onto a straight line through the apex."},
    {"id": "geo-q2", "unit_id": "geo1-angles-triangles", "question": "Can sides 3 cm, 4 cm, and 8 cm ever close cleanly to form a real triangle?", "options": ["No — by Triangle Inequality a + b = 7 < 8 cannot reach end to end!", "Yes — forms an acute scalene triangle", "Yes — when angle C reaches 180°", "Only inside non-right quadrants"], "correct_index": 0, "explanation": "Any two edges summed must strictly exceed the third edge to enclose nonzero area."},
    {"id": "geo-q3", "unit_id": "geo2-pythagoras-cosines", "question": "How does the Law of Cosines c² = a² + b² − 2ab cos(C) morph when angle C opens past 90° (obtuse)?", "options": ["cos(C) turns NEGATIVE, making −2ab cos(C) positive so c² exceeds a² + b²!", "c² shrinks cleanly toward zero", "2ab vanishes at 120°", "Area becomes negative"], "correct_index": 0, "explanation": "Negative cosine in Q2 adds extra positive length to opposite side c cleanly."},
    {"id": "geo-q4", "unit_id": "geo2-pythagoras-cosines", "question": "In 2D vector geometry, why does c² = a² + b² generalize identically to perpendicular vectors u · v = 0?", "options": ["Orthogonality guarantees cos(90°)=0—killing cross-terms completely so ||u+v||² = ||u||² + ||v||²!", "Vectors cannot point past 90°", "Perpendicular axes erase magnitudes", "Sine equals 0 at 90°"], "correct_index": 0, "explanation": "Law of Cosines IS vector norm expansion ||u - v||² = ||u||² + ||v||² - 2 u·v!"},
    {"id": "geo-q5", "unit_id": "geo3-unit-circle", "question": "What physical length equals 1 Radian cleanly on ANY circle of radius r?", "options": ["The angle sweeping out circular arc length s strictly equal to radius r (hence 2π rad around 360°)!", "1/100th of full diameter", "Angle where sin(θ) = 1.0", "Exact 45° diagonal bisector"], "correct_index": 0, "explanation": "Radians equal dimensionless arc-to-radius ratio s/r—making d/dθ sin θ = cos θ hold cleanly with factor 1."},
    {"id": "geo-q6", "unit_id": "geo3-unit-circle", "question": "At θ = 225° in Quadrant III on the unit circle, which signs hold for cos, sin, and tan?", "options": ["cos < 0, sin < 0, and tan = sin/cos > 0!", "All three negative", "cos > 0, sin < 0", "tan undefined"], "correct_index": 0, "explanation": "Both x and y are negative in Q3, so their ratio tan(225°) = +1.0."},
    {"id": "geo-q7", "unit_id": "geo4-trig-waves", "question": "How is a Cosine wave geometrically related to a Sine wave rotating around the same circle?", "options": ["Identical shape phase-shifted 90° (π/2 rad) LEFT because cosine tracks horizontal x while sine tracks height y!", "Double the frequency always", "Inverted negative amplitude strictly", "Cosine stays flat near 90°"], "correct_index": 0, "explanation": "sin(θ + 90°) = cos(θ) cleanly via 90° quadrature rotation!"},
    {"id": "geo-q8", "unit_id": "geo4-trig-waves", "question": "Doubling angular frequency ω inside r sin(ωθ) changes which property cleanly on an unrolled wave?", "options": ["Compresses horizontally to pack 2x complete wave cycles per 360° without changing crest height r!", "Doubles vertical crest height r", "Shifts vertical equilibrium axis upward", "Turns sine into parabola"], "correct_index": 0, "explanation": "Multiplier ω accelerates phase angle inside the circle while outer radius r sets height."},
    {"id": "geo-q9", "unit_id": "geo5-conics-foci", "question": "Inside polar conic equation r = p / (1 + e cos θ), what critical threshold e separates bound closed orbits from infinite escape trajectories?", "options": ["e = 1.0 (parabolic escape knife-edge between e < 1 ellipses and e > 1 hyperbolas!)", "e = 0.0 exclusively", "e = π", "e = 0.50"], "correct_index": 0, "explanation": "As 1 + e cos θ touches zero at e >= 1, denominator vanishes and radius flies to infinity."},
    {"id": "geo-q10", "unit_id": "geo5-conics-foci", "question": "Why are satellite antennas, solar cookers & car headlights shaped specifically as e=1.0 Parabolic curves?", "options": ["Every parallel incoming ray reflects geometrically through one exact focal point at identical path distance!", "Circles focus rays cleanly onto one single focus", "Hyperbolas collapse rays into heat uniformly", "Ellipses radiate equally backward"], "correct_index": 0, "explanation": "Reflective focal geometry of parabolas concentrates distant parallel beams cleanly into one receiver."},
    {"id": "geo-q11", "unit_id": "geo6-spatial-3d", "question": "By Galileo's Square–Cube Law, if you triple (3x) EVERY linear dimension of a structure or cell, how do surface area and volume scale?", "options": ["Surface area multiplies 9x (3²), while volume/weight explodes 27x (3³)!", "Both triple identically (3x)", "Surface jumps 27x while volume jumps 9x", "Area shrinks while volume stays constant"], "correct_index": 0, "explanation": "Weight/mass scales as k³ while bone cross-section and cooling skin scale only as k²!"},
    {"id": "geo-q12", "unit_id": "geo6-spatial-3d", "question": "How do 3D cameras rotate wireframes onto flat 2D monitors smoothly around Yaw and Pitch?", "options": ["Applying 2×2 unit-circle sin/cos rotation matrices sequentially across (x, z) and (y, z) coordinates!", "Solving cubic polynomials per vertex", "Counting pixel triangles via area sums", "Multiplying every coordinate by scale k³"], "correct_index": 0, "explanation": "Orthographic 3D engines literally compose planar sin/cos rotation formulas from Unit 3!"},
]

GEOMETRY_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "geo-r1", "unit_id": "geo1-angles-triangles", "topic": "Parallel Line Proofs & Triangle Sum 180°", "prompt": "Prove visually why any triangle's three interior angles sum strictly to 180° and why triangles hold rigidity without diagonal braces.", "rubric_criteria": ["Draws parallel auxiliary line across apex", "Identifies alternate interior angles summing along straight line", "Explains SSS rigidity fixes corner angles cleanly"], "model_answer": "Drawing a line parallel to base BC through apex A transfers left base corner B and right base corner C directly beside angle A via alternate interior equality. Because those three angles sit flush along a straight 180° line, A+B+C=180° always. Moreover, SSS side lengths lock angles via Law of Cosines, making triangles rigid unlike 4-bar squares."},
    {"id": "geo-r2", "unit_id": "geo2-pythagoras-cosines", "topic": "Pythagorean Proofs & Law of Cosines", "prompt": "Connect Pythagoras' c² = a² + b² smoothly to obtuse angles via Law of Cosines and 2D vector dot products.", "rubric_criteria": ["Uses c² = a² + b² - 2ab cos C", "Explains cos(90°)=0 kills cross-term at right angles", "Notes negative cos(C) in Q2 increases obtuse c²"], "model_answer": "Vector squared length ||a - b||² = ||a||² + ||b||² - 2||a||||b||cos(C) reduces cleanly to a² + b² when C=90° gives orthogonal zero dot product. Closing C<90° subtracts positive projection length; widening C>90° makes cos(C) negative, adding +2|cos C|ab so obtuse triangles exceed a²+b²."},
    {"id": "geo-r3", "unit_id": "geo3-unit-circle", "topic": "Radians & Extending Trig Past 90°", "prompt": "Explain why defining (cos θ, sin θ) via the Unit Circle outperforms right-triangle memorization—including ASTC signs & tan(90°).", "rubric_criteria": ["Defines coordinate projection (x, y) on radius-1 circle", "Explains ASTC quadrant signs via x/y polarity", "Derives tan(90°) blow-up via zero horizontal x"], "model_answer": "Right-triangle SOHCAHTOA breaks down cleanly past 90°, whereas placing angle θ counterclockwise around the radius-1 circle sets cos θ = x and sin θ = y naturally for every angle. Sign quadrants follow coordinate signs directly, cos²+sin²=1 stays universally valid, and tan θ = y/x blows up vertically when x=cos(90°)=0."},
    {"id": "geo-r4", "unit_id": "geo4-trig-waves", "topic": "Circular Projection -> Wave Oscillation", "prompt": "Show how uniform circular motion transforms into amplitude- and frequency-modulated sine waves and why Radians matter for waves.", "rubric_criteria": ["Links y-height projection smoothly across time θ", "Relates radius to amplitude & speed ω to frequency", "Notes radian arc-length s=rθ yields unit calculus slopes"], "model_answer": "As a point orbits radius r at angular rate ω, graphing vertical height y = r sin(ωt) unrolls circular symmetry into pure sinusoidal waves. Radius r stretches crest amplitude, ω scales cycles per 2π, cos leads by 90° tracking x, and radian arc s=rθ gives clean derivatives."},
    {"id": "geo-r5", "unit_id": "geo5-conics-foci", "topic": "Conic Sections & Orbital Eccentricity", "prompt": "Contrast circles (e=0), ellipses (0<e<1), parabolas (e=1), and hyperbolas (e>1) geometrically and physically.", "rubric_criteria": ["References r = p / (1 + e cos θ) eccentricity sweep", "Separates bound periapsis/apoapsis from infinite open curves", "Connects physical planetary orbits, parabolic dishes & slingshots"], "model_answer": "One polar conic rule transitions seamlessly across e: e=0 gives symmetric circles, 0<e<1 keeps bound planetary ellipses between r_min=p/(1+e) and r_max=p/(1-e), e=1 hits parabolic escape infinity & focuses parallel beams identically onto one dish receiver, and e>1 forms open hyperbolic comet flybys."},
    {"id": "geo-r6", "unit_id": "geo6-spatial-3d", "topic": "Galileo's Square–Cube Law in Nature & Tech", "prompt": "Explain why doubling linear size k=2 halves surface-to-volume ratio cleanly and how 3D wireframes use trig rotations.", "rubric_criteria": ["Contrasts k² area growth vs k³ volume/mass growth", "Explains biological/structural consequences (bones, heat loss)", "Connects yaw/pitch sin-cos rotations to 2D projection"], "model_answer": "Multiplying geometry uniformly by k scales 2D skin/bone cross-sections as k² while 3D internal mass explodes as k³—halving SA/V at 2x scale. Mice therefore burn calories fast via huge 1/k surface ratio while elephants require thick columnar legs. Visually, sequential Unit-Circle yaw/pitch rotations flatten 3D wireframes onto 2D screens."},
]

GEOMETRY_LANDMARKS: list[dict[str, str]] = [
    {"title": "c. 300 BCE Euclid — Elements Book I (Parallel & Area Proofs)", "finding": "Unified spatial reasoning from 5 crisp axioms through the Windmill Pythagorean proof and triangle rigidity.", "lesson": "Every complex shape reduces transparently to rigid triangles!"},
    {"title": "c. 200 BCE Apollonius — Conica (Single Cone Slicing)", "finding": "Proved Circle, Ellipse, Parabola & Hyperbola all emerge seamlessly by tilting one flat knife blade through a double cone.", "lesson": "Shared eccentricity e links planetary gravity, telescopes & dish antennas."},
    {"title": "1638 Galileo Galilei — Two New Sciences (Square–Cube Law)", "finding": "Showed giant scaled bones snap cleanly because weight grows as L³ while strength cross-sections scale only as L².", "lesson": "Scaling dimensions nonlinearly alters physics, biology & engineering limits."},
    {"title": "1748 Leonhard Euler — Trig as Unit-Circle Functions", "finding": "Unified cos θ, sin θ, and complex rotation e^{iθ} around radius-1 circular arcs measured purely in radians.", "lesson": "Trigonometry turns linear angular rotation cleanly into harmonic waves & algebra."},
]

GEOMETRY_LIBRARY: list[dict[str, str]] = [
    {"title": "Measurement", "author": "Paul Lockhart", "category": "Geometric Play & Proof", "why": "Rebuilds triangles, symmetries, cones & 3D volumes completely via visual imagination over rote drill."},
    {"title": "The Joy of x", "author": "Steven Strogatz", "category": "Intuitive Foundations", "why": "Makes Pythagoras, Unit Circle unrolling, conics & sine waves crystal clear geometrically."},
    {"title": "Trigonometric Delights", "author": "Eli Maor", "category": "History & Geometry", "why": "Celebrates unit circles, Lissajous spirals, cosines & real-world wave geometry cleanly."},
    {"title": "Visual Complex Analysis", "author": "Tristan Needham", "category": "Deep Geometric Vision", "why": "Shows how unit-circle Euler rotations scale geometry straight into physics & calculus."},
]

GEOMETRY_GLOSSARY: list[dict[str, str]] = [
    {"term": "Triangle Inequality", "definition": "In any Euclidean triangle, the sum of any two edge lengths strictly exceeds the third (a + b > c)."},
    {"term": "Law of Cosines", "definition": "c² = a² + b² − 2ab cos(C) — generalized Pythagorean theorem holding across all acute, right & obtuse triangles."},
    {"term": "Pythagorean Triple", "definition": "Whole-number right triangle sides such as (3, 4, 5) or (5, 12, 13) satisfying a² + b² = c²."},
    {"term": "Radian", "definition": "Dimensionless angle measure θ = s / r sweeping arc length equal to radius r (360° = 2π rad)."},
    {"term": "Unit Circle", "definition": "Circle of radius r=1 centered at origin where point coordinates define cos θ = x and sin θ = y globally."},
    {"term": "Quadrant Signs (ASTC)", "definition": "Mnemonic mapping positive trig outputs across quadrants: Q1 All, Q2 Sin, Q3 Tan, Q4 Cos."},
    {"term": "Tangent Asymptote", "definition": "Infinite vertical jump of tan θ = sin θ / cos θ whenever x = cos θ vanishes at ±90°."},
    {"term": "Sinusoidal Wave Unrolling", "definition": "Graphing circular projection y = r sin(ωt) over time to map radius -> Amplitude and speed ω -> Frequency."},
    {"term": "Quadrature Phase (90°)", "definition": "Exact π/2 phase offset turning sin(θ + 90°) smoothly into orthogonal cos(θ)."},
    {"term": "Conic Section", "definition": "Planar slice through a double cone yielding Circles, Ellipses, Parabolas & Hyperbolas unified by eccentricity e."},
    {"term": "Eccentricity (e)", "definition": "Dimensionless orbit shape ratio: e=0 Circle, 0<e<1 Ellipse, e=1 Parabola, e>1 Hyperbola."},
    {"term": "Periapsis vs Apoapsis", "definition": "Closest r_min = p/(1+e) vs farthest r_max = p/(1−e) focus approach distances along bound orbits."},
    {"term": "Square–Cube Law", "definition": "Galileo's scaling principle: linear stretch k raises surface area k² while internal volume explodes k³."},
    {"term": "Surface-to-Volume Ratio", "definition": "SA / V (~1/k) governing cell diffusion, thermal cooling speeds & structural limits across scales."},
    {"term": "Orthographic 3D Projection", "definition": "Mapping rotated 3D coordinates (x', y') flat onto screen planes without perspective foreshortening."},
    {"term": "Euler Rotation Matrix", "definition": "2×2 matrix [cos θ, -sin θ; sin θ, cos θ] turning spatial coordinates cleanly around axes."},
]

GEOMETRY_RELATED_VIDEOS: list[dict[str, str]] = [
    {"youtube_id": "yBw67Fb31Cs", "title": "Trigonometry Fundamentals (Lockdown Math Ep. 2)", "channel": "3Blue1Brown", "focus": "Unit circle coordinates, radian arc length & circular wave symmetry"},
    {"youtube_id": "QJYmyhnaaek", "title": "All Possible Pythagorean Triples, Visualized", "channel": "3Blue1Brown", "focus": "Geometric lattice rotation bridging right triangles & complex plane"},
    {"youtube_id": "GhZ3naSgJg4", "title": "Feynman's Lost Lecture (ft. 3Blue1Brown)", "channel": "MinutePhysics", "focus": "Pure elementary circle & ellipse geometry proving Kepler orbits without calculus"},
    {"youtube_id": "i6sbjtJjJ-A", "title": "Conic Sections: Circles, Ellipses, Parabolas & Hyperbolas", "channel": "The Organic Chemistry Tutor", "focus": "Foci, eccentricity ratios & visual standard-form equations"},
]

GEOMETRY_SRS_CARDS: list[dict[str, Any]] = [
    {"id": "geo-c1", "unit_id": "geo1-angles-triangles", "topic": "Triangle Sum 180°", "difficulty": "easy", "card_type": "intuition", "front": "How does drawing one line parallel to a triangle's base prove interior angles sum to 180° visually?", "back": "Alternate interior angles copy both base angles directly beside the apex angle cleanly along one flat 180° straight line!", "hint": "Z-shaped alternate angles.", "formula_or_smiles": "A + B + C = 180°"},
    {"id": "geo-c2", "unit_id": "geo1-angles-triangles", "topic": "Triangle Inequality", "difficulty": "easy", "card_type": "formula", "front": "State the edge condition deciding whether lengths a, b, and c can enclose a triangle.", "back": "Each pair sum strictly exceeds the third side (a + b > c, a + c > b, b + c > a) — otherwise edges fail to meet!", "hint": "Two short sticks reach across long stick.", "formula_or_smiles": "a + b > c"},
    {"id": "geo-c3", "unit_id": "geo1-angles-triangles", "topic": "Structural Rigidity", "difficulty": "easy", "card_type": "concept", "front": "Why do triangles hold rigid shape under pin-joints whereas 4-bar squares collapse sideways into parallelograms?", "back": "Fixing three edge lengths (SSS) locks every interior angle uniquely via Law of Cosines—zero flex freedom!", "hint": "SSS defines 1 unique triangle.", "formula_or_smiles": "SSS Rigid | 4-bar Flexes"},
    {"id": "geo-c4", "unit_id": "geo1-angles-triangles", "topic": "Similarity k vs k²", "difficulty": "medium", "card_type": "formula", "front": "When enlarging a 2D triangle's sides uniformly 3x (similarity ratio k=3), how much does its area multiply?", "back": "Area multiplies 9x (k² = 3² = 9) because both base and height triple simultaneously inside 1/2 bh!", "hint": "Area scales quadratically k².", "formula_or_smiles": "Area' = k² * Area"},
    {"id": "geo-c5", "unit_id": "geo1-angles-triangles", "topic": "Isosceles Base Rule", "difficulty": "easy", "card_type": "concept", "front": "If two edges of a triangle hold equal length (a=b), what follows immediately for angles opposite them?", "back": "Both opposite base angles equal identically (∠A = ∠B) cleanly by vertical reflection symmetry!", "hint": "Equal edges mirror equal corners.", "formula_or_smiles": "a = b <=> A = B"},
    {"id": "geo-c6", "unit_id": "geo1-angles-triangles", "topic": "Polygon Exterior Sum", "difficulty": "medium", "card_type": "intuition", "front": "Walking completely around ANY closed convex polygon (triangle, hexagon, 100-gon), what total exterior turn angle do you rotate?", "back": "Always exactly 360° (2π rad) — one clean full circle turn back toward your starting compass heading!", "hint": "One complete revolution.", "formula_or_smiles": "Sum(Exterior Turns) = 360°"},

    {"id": "geo-c7", "unit_id": "geo2-pythagoras-cosines", "topic": "Law of Cosines Formula", "difficulty": "easy", "card_type": "formula", "front": "Write the Law of Cosines computing third side c cleanly from sides a, b and included angle C.", "back": "c² = a² + b² − 2ab cos(C) — cleanly morphing Pythagoras for ANY angle C in (0°, 180°)!", "hint": "Pythagoras + angle correction.", "formula_or_smiles": "c² = a² + b² - 2ab cos C"},
    {"id": "geo-c8", "unit_id": "geo2-pythagoras-cosines", "topic": "Obtuse Sign Flip", "difficulty": "medium", "card_type": "intuition", "front": "In c² = a² + b² − 2ab cos(C), why does obtuse angle C > 90° force c² strictly GREATER than a² + b²?", "back": "Between 90° and 180°, cos(C) is NEGATIVE, flipping −2ab cos(C) into positive addition cleanly!", "hint": "Double negative turns positive.", "formula_or_smiles": "C > 90° => cos C < 0 => c² > a²+b²"},
    {"id": "geo-c9", "unit_id": "geo2-pythagoras-cosines", "topic": "Euclidean Distance Formula", "difficulty": "easy", "card_type": "formula", "front": "Connect point-to-point distance between (x₁, y₁) and (x₂, y₂) directly back to right triangles.", "back": "d = √((x₂ − x₁)² + (y₂ − y₁)²) — simply horizontal Δx leg and vertical Δy leg squared into hypotenuse d!", "hint": "Hypotenuse of coordinate grid legs.", "formula_or_smiles": "d = sqrt(dx² + dy²)"},
    {"id": "geo-c10", "unit_id": "geo2-pythagoras-cosines", "topic": "3-4-5 & Scale Multiples", "difficulty": "easy", "card_type": "concept", "front": "Name two classic primitive Pythagorean triples and why scaling them preserves exact right angles.", "back": "(3, 4, 5) and (5, 12, 13); scaling all edges by constant k multiplies both sides of a² + b² = c² cleanly by k²!", "hint": "(3k)² + (4k)² = (5k)².", "formula_or_smiles": "3-4-5 & 5-12-13"},
    {"id": "geo-c11", "unit_id": "geo2-pythagoras-cosines", "topic": "Dot Product Link", "difficulty": "hard", "card_type": "formula", "front": "How does 2D Law of Cosines translate straight into Linear Algebra vector dot products?", "back": "||u − v||² = ||u||² + ||v||² − 2(u · v), proving u · v = ||u||||v|| cos θ!", "hint": "Cosine similarity from triangle edge c.", "formula_or_smiles": "u·v = |u||v|cos θ"},
    {"id": "geo-c12", "unit_id": "geo2-pythagoras-cosines", "topic": "Heron / Trig Area", "difficulty": "medium", "card_type": "formula", "front": "Compute triangle area cleanly given two edges a, b and their hinge angle C without knowing base altitude.", "back": "Area = 1/2 a b sin(C) — because b sin(C) IS perpendicular altitude height!", "hint": "Vertical projection height = b sin C.", "formula_or_smiles": "Area = 0.5 a b sin C"},

    {"id": "geo-c13", "unit_id": "geo3-unit-circle", "topic": "Radian Definition", "difficulty": "easy", "card_type": "formula", "front": "Define Radian angle measure geometrically and relate 180° cleanly to π.", "back": "θ = s / r (ratio of circular arc length to radius): half a circle sweeps arc πr -> π radians = 180°!", "hint": "Arc circumference C = 2πr.", "formula_or_smiles": "θ (rad) = s / r | 2π = 360°"},
    {"id": "geo-c14", "unit_id": "geo3-unit-circle", "topic": "Unit Circle Identity", "difficulty": "easy", "card_type": "formula", "front": "Why does cos²(θ) + sin²(θ) = 1 hold universally at EVERY angle around the circle?", "back": "Every unit-circle point (cos θ, sin θ) sits at distance r = 1 from origin: x² + y² = 1² directly via Pythagoras!", "hint": "x=cos, y=sin, r=1.", "formula_or_smiles": "cos²θ + sin²θ = 1"},
    {"id": "geo-c15", "unit_id": "geo3-unit-circle", "topic": "30-45-60 Landmarks", "difficulty": "medium", "card_type": "concept", "front": "Give exact values for sin(30°), cos(45°), and sin(60°).", "back": "sin(30°) = 1/2 (0.5), cos(45°) = √2/2 (≈0.707), and sin(60°) = √3/2 (≈0.866)!", "hint": "√1/2, √2/2, √3/2.", "formula_or_smiles": "1/2 | √2/2 | √3/2"},
    {"id": "geo-c16", "unit_id": "geo3-unit-circle", "topic": "Quadrant Signs (ASTC)", "difficulty": "easy", "card_type": "concept", "front": "Predict coordinate signs (cos, sin) and tan sign cleanly across Q1, Q2, Q3 & Q4.", "back": "Q1 (+, +) tan+, Q2 (−, +) tan−, Q3 (−, −) tan+, Q4 (+, −) tan− ('All Students Take Calculus').", "hint": "Track circle coordinates (x, y).", "formula_or_smiles": "Q1 All | Q2 Sin | Q3 Tan | Q4 Cos"},
    {"id": "geo-c17", "unit_id": "geo3-unit-circle", "topic": "Tangent Blow-Up", "difficulty": "easy", "card_type": "intuition", "front": "Why does tan(θ) explode vertically to infinity at 90° and 270°?", "back": "tan θ = y/x represents ray slope—at x = cos(90°) = 0, the radius stands completely vertical with infinite slope!", "hint": "Vertical slope divides by x=0.", "formula_or_smiles": "tan(90°) = sin/cos -> 1/0 = ∞"},
    {"id": "geo-c18", "unit_id": "geo3-unit-circle", "topic": "Arc Speed v = ωr", "difficulty": "medium", "card_type": "formula", "front": "Why do radians let angular speed ω directly multiply radius r to give linear wheel edge speed v?", "back": "Since arc s = rθ by definition of radians, differentiating cleanly gives ds/dt = r dθ/dt => v = rω with zero degree conversion constants!", "hint": "s = rθ makes rates effortless.", "formula_or_smiles": "s = rθ => v = rω"},

    {"id": "geo-c19", "unit_id": "geo4-trig-waves", "topic": "Amplitude vs Frequency", "difficulty": "easy", "card_type": "concept", "front": "Inside wave y(t) = A sin(ωt + φ), assign physical roles to A, ω, and φ.", "back": "A = crest Amplitude (circle radius), ω = Angular Frequency (rotation speed), φ = Starting Phase angle!", "hint": "Height, speed & starting clock position.", "formula_or_smiles": "A sin(ωt + φ)"},
    {"id": "geo-c20", "unit_id": "geo4-trig-waves", "topic": "Sine vs Cosine Shift", "difficulty": "easy", "card_type": "formula", "front": "How far ahead does Cosine lead Sine cleanly as waves rotate counterclockwise?", "back": "Cosine leads Sine by +90° (π/2 radians): sin(θ + π/2) = cos(θ) cleanly!", "hint": "Horizontal crest occurs 90° earlier than vertical peak.", "formula_or_smiles": "cos θ = sin(θ + 90°)"},
    {"id": "geo-c21", "unit_id": "geo4-trig-waves", "topic": "Period vs Frequency", "difficulty": "easy", "card_type": "formula", "front": "Compute exact wave period T when frequency f doubles inside sin(2θ).", "back": "T = 2π / ω -> doubling frequency cuts full-cycle angle/period cleanly in HALF from 360° down to 180°!", "hint": "Faster spins finish cycles sooner.", "formula_or_smiles": "T = 360° / ω"},
    {"id": "geo-c22", "unit_id": "geo4-trig-waves", "topic": "Phase Cancellation", "difficulty": "medium", "card_type": "intuition", "front": "What happens when two identical sine waves overlap shifted 180° (π rad) out of phase?", "back": "Every +y crest aligns with an identical −y trough: sin(θ + π) = −sin(θ), canceling completely flat (noise cancellation)!", "hint": "Opposite circle height sums to 0.", "formula_or_smiles": "sin(θ) + sin(θ+180°) = 0"},
    {"id": "geo-c23", "unit_id": "geo4-trig-waves", "topic": "Double Angle Power", "difficulty": "hard", "card_type": "formula", "front": "How does instantaneous AC power P ∝ sin²(θ) oscillate relative to line frequency ω?", "back": "By identity sin²θ = (1 − cos 2θ)/2, squaring a wave DOUBLES oscillation ripple cleanly to 2ω above a positive +1/2 mean!", "hint": "Both positive & negative halves deliver positive power.", "formula_or_smiles": "sin²θ = (1 - cos 2θ)/2"},
    {"id": "geo-c24", "unit_id": "geo4-trig-waves", "topic": "Trig Derivative Geometry", "difficulty": "hard", "card_type": "intuition", "front": "On the Unit Circle, why must instantaneous vertical velocity of y = sin(θ) equal cos(θ) cleanly without calculus tables?", "back": "Tangent velocity vector points 90° perpendicular to radius—whose vertical y-component literally equals adjacent horizontal cos(θ)!", "hint": "3Blue1Brown tiny tangent triangle!", "formula_or_smiles": "d(sin θ)/dθ = cos θ"},

    {"id": "geo-c25", "unit_id": "geo5-conics-foci", "topic": "Eccentricity Classification", "difficulty": "easy", "card_type": "concept", "front": "Classify conics cleanly from eccentricity e: e=0, 0<e<1, e=1, and e>1.", "back": "e=0: Circle, 0<e<1: Bound Ellipse, e=1: Critical Parabola, e>1: Open Hyperbola!", "hint": "Threshold at e=1.", "formula_or_smiles": "0=Circ | <1=Ell | 1=Par | >1=Hyp"},
    {"id": "geo-c26", "unit_id": "geo5-conics-foci", "topic": "Periapsis & Apoapsis", "difficulty": "medium", "card_type": "formula", "front": "From polar conic r = p / (1 + e cos θ), compute closest approach periapsis vs farthest apoapsis.", "back": "Periapsis occurs at θ=0° (r_min = p / (1 + e)); Apoapsis occurs at θ=180° (r_max = p / (1 − e) for e<1)!", "hint": "Maximize vs minimize denominator.", "formula_or_smiles": "r_min=p/(1+e) | r_max=p/(1-e)"},
    {"id": "geo-c27", "unit_id": "geo5-conics-foci", "topic": "Elliptic Whispering Gallery", "difficulty": "medium", "card_type": "concept", "front": "Why does whispering softly at one focus of an elliptic hall travel clearly right across to the second focus?", "back": "Every ray bouncing off an ellipse satisfies equal reflection angles connecting Focus 1 directly to Focus 2 with constant path length!", "hint": "r1 + r2 = 2a constant.", "formula_or_smiles": "F1 -> Wall -> F2 Constant Path"},
    {"id": "geo-c28", "unit_id": "geo5-conics-foci", "topic": "Parabolic Dish Gain", "difficulty": "easy", "card_type": "concept", "front": "Why do satellite dishes, telescopes & headlights use parabolic e=1 cross-sections instead of circles?", "back": "Circular spheres suffer focal blur across radius, whereas parabolas concentrate ALL parallel axis rays cleanly onto one focal point!", "hint": "Zero spherical aberration on axis.", "formula_or_smiles": "Parallel Rays -> Exact Focus"},
    {"id": "geo-c29", "unit_id": "geo5-conics-foci", "topic": "Hyperbolic Difference", "difficulty": "medium", "card_type": "formula", "front": "Contrast the geometric locus definition of an Ellipse vs a Hyperbola.", "back": "Ellipse holds SUM of distances (r₁ + r₂ = 2a) constant; Hyperbola holds DIFFERENCE (|r₁ − r₂| = 2a) constant!", "hint": "Plus (closed) vs Minus (open branches).", "formula_or_smiles": "Ell: r1+r2=2a | Hyp: |r1-r2|=2a"},
    {"id": "geo-c30", "unit_id": "geo5-conics-foci", "topic": "Orbital Energy Sign", "difficulty": "hard", "card_type": "intuition", "front": "Link Kepler conic shapes cleanly back to total gravitational orbital energy E = KE + PE.", "back": "Negative bound E < 0 orbits as Ellipses (e<1), zero-escape E = 0 as Parabolas (e=1), and excess E > 0 slingshots as Hyperbolas (e>1)!", "hint": "Energy flips sign cleanly at e=1.", "formula_or_smiles": "E<0 Ell | E=0 Par | E>0 Hyp"},

    {"id": "geo-c31", "unit_id": "geo6-spatial-3d", "topic": "Galileo Square–Cube", "difficulty": "easy", "card_type": "formula", "front": "Doubling linear dimensions (k=2) of a 3D organism or tank scales Area vs Volume by how much?", "back": "Surface area grows 4x (k²), whereas volume/weight grows 8x (k³) — halving Surface-to-Volume ratio!", "hint": "k² skin vs k³ weight.", "formula_or_smiles": "SA ~ k² | Vol ~ k³"},
    {"id": "geo-c32", "unit_id": "geo6-spatial-3d", "topic": "Biological Heat Scaling", "difficulty": "medium", "card_type": "intuition", "front": "Why do tiny mice burn massive calories per gram to stay warm while large whales shed excess metabolic heat slowly?", "back": "Tiny radii give giant 1/r Surface-to-Volume heat-leakage ratios, whereas big whales hold low SA/V cleanly!", "hint": "SA/V scales proportional to 1/scale.", "formula_or_smiles": "SA / V ~ 1 / L"},
    {"id": "geo-c33", "unit_id": "geo6-spatial-3d", "topic": "Cavalieri Slicing", "difficulty": "medium", "card_type": "concept", "front": "What does Cavalieri's Principle guarantee if two 3D solids hold identical horizontal cross-sectional area at every height?", "back": "They carry IDENTICAL total volume even if one leans diagonally sheared like a slanted coin stack!", "hint": "Shearing preserves slice areas.", "formula_or_smiles": "Equal Slice Areas -> Equal Volume"},
    {"id": "geo-c34", "unit_id": "geo6-spatial-3d", "topic": "Cone Volume 1/3 Factor", "difficulty": "medium", "card_type": "formula", "front": "Compare volume of a Cone/Pyramid strictly to an enclosing Cylinder/Prism of matching base area B and height h.", "back": "Exact 1/3 fraction (V = 1/3 B h) — notice 3 matching skew pyramids tile snugly into one complete cube!", "hint": "Area of cross-section shrinks quadratically (z/h)² -> integral = 1/3.", "formula_or_smiles": "V_cone = (1/3) B h"},
    {"id": "geo-c35", "unit_id": "geo6-spatial-3d", "topic": "Sphere Minimal Area", "difficulty": "easy", "card_type": "concept", "front": "Why do raindrops, soap bubbles & planets pull into Spheres instead of Cubes or Pyramids?", "back": "A Sphere encloses maximum 3D volume inside minimum 2D skin area — minimizing surface-tension energy globally!", "hint": "Minimum SA per unit V.", "formula_or_smiles": "Sphere Min SA for Fixed V"},
    {"id": "geo-c36", "unit_id": "geo6-spatial-3d", "topic": "Yaw-Pitch Trig Projection", "difficulty": "hard", "card_type": "formula", "front": "How does rotating a 3D point (x, y, z) horizontally by Yaw θ transform coordinates before dropping z onto 2D screens?", "back": "x' = x cos θ + z sin θ, z' = −x sin θ + z cos θ — pure Unit-Circle projection rotating planes seamlessly!", "hint": "Exact Unit Circle cos/sin pair.", "formula_or_smiles": "x' = x cos θ + z sin θ"},
]


def get_full_geometry_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "geometry",
        "title": "Visual Geometry, Trigonometry & Spatial Intuition",
        "subtitle": "Unit Circle & Radians, Law of Cosines & Triangle Proofs, Conic Sections & Eccentricity, and 3D Square–Cube Scaling",
        "units": GEOMETRY_UNITS,
        "labs": GEOMETRY_LABS,
        "unit_circle_presets": UNIT_CIRCLE_PRESETS,
        "triangle_presets": TRIANGLE_PRESETS,
        "conics_presets": CONICS_PRESETS,
        "spatial_presets": SPATIAL_PRESETS,
        "quiz_questions": GEOMETRY_QUIZ_QUESTIONS,
        "rubric_challenges": GEOMETRY_RUBRIC_CHALLENGES,
        "landmarks": GEOMETRY_LANDMARKS,
        "library": GEOMETRY_LIBRARY,
        "glossary": GEOMETRY_GLOSSARY,
        "related_videos": GEOMETRY_RELATED_VIDEOS,
        "srs_cards": GEOMETRY_SRS_CARDS,
    }
