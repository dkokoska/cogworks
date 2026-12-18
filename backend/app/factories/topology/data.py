"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Topology, Differential Geometry & Knot Theory (topology)."""

from __future__ import annotations

from typing import Any

TOPOLOGY_UNITS: list[dict[str, Any]] = [
    {
        "id": "top1-invariants",
        "code": "Unit 1",
        "title": "Homeomorphism, Euler Characteristic & Genus",
        "subtitle": "Stretch Without Tearing, V − E + F = 2 − 2g, Orientability & Topological Classification",
        "duration_min": 22,
        "accent": "#c084fc",
        "description": (
            "Discover why a coffee mug and a donut are identical to a topologist while a sphere can never lose its holes. "
            "Every compact surface is uniquely classified by just two discrete numbers: its genus g (handles) and whether a traveler flips orientation around a Möbius loop."
        ),
        "key_concepts": [
            "Homeomorphism",
            "Euler Characteristic χ",
            "Genus g",
            "Orientability",
            "Möbius Strip",
        ],
    },
    {
        "id": "top2-curvature",
        "code": "Unit 2",
        "title": "Gaussian Curvature & The Gauss–Bonnet Theorem",
        "subtitle": "Principal Curvatures κ₁κ₂, Theorema Egregium & ∬ K dA = 2πχ Invariance",
        "duration_min": 26,
        "accent": "#a855f7",
        "description": (
            "Why does folding a pizza slice lengthwise prevent the tip from drooping? Gauss's Theorema Egregium proves that intrinsic curvature K = κ₁κ₂ survives bending without stretching—and integrating K over any closed surface ALWAYS locks onto 2πχ!"
        ),
        "key_concepts": [
            "Gaussian Curvature",
            "Theorema Egregium",
            "Gauss–Bonnet Theorem",
            "Intrinsic Geometry",
            "Saddle vs Dome",
        ],
    },
    {
        "id": "top3-geodesics",
        "code": "Unit 3",
        "title": "Geodesics, Parallel Transport & Holonomy",
        "subtitle": "Great Circles, Poincaré Disk Triangles & Curvature-Induced Vector Rotation Around Closed Loops",
        "duration_min": 25,
        "accent": "#38bdf8",
        "description": (
            "Walk straight North to the North Pole, turn 90°, walk straight to the Equator, and turn 90° home without ever twisting your spear—and watch the spear arrive rotated 90°! Holonomy turns invisible spacetime curvature directly into measurable path-dependent rotation."
        ),
        "key_concepts": [
            "Geodesic",
            "Parallel Transport",
            "Holonomy",
            "Poincaré Disk",
            "Angular Excess",
        ],
    },
    {
        "id": "top4-knots",
        "code": "Unit 4",
        "title": "Knot Theory, Reidemeister Moves & Invariants",
        "subtitle": "Reidemeister Equivalence, Fox 3-Coloring, Writhe, Chirality & The Jones Polynomial V_K(t)",
        "duration_min": 24,
        "accent": "#f472b6",
        "description": (
            "How do you prove a tangled shoelace or supercoiled DNA ring can NEVER untangle without scissors? Check algebraic invariants—3-colorability and Laurent polynomials like V_K(t)—that stay untouched across all three legal Reidemeister twists!"
        ),
        "key_concepts": [
            "Reidemeister Moves",
            "Fox 3-Coloring",
            "Jones Polynomial",
            "Knot Chirality",
            "Amphichiral Figure-Eight",
        ],
    },
    {
        "id": "top5-homotopy",
        "code": "Unit 5",
        "title": "Fundamental Group, Winding Numbers & Index Theorems",
        "subtitle": "Loop Classes π₁, Hairy Ball Vector Singularities & Borsuk–Ulam Antipodal Maps",
        "duration_min": 24,
        "accent": "#22d3ee",
        "description": (
            "Counting how many times a curve winds around a puncture bridges complex analysis, meteorology, and fair-division combinatorics—proving Earth ALWAYS has a zero-wind eye (Hairy Ball) and two opposite points share identical pressure & temperature!"
        ),
        "key_concepts": [
            "Fundamental Group π₁",
            "Winding Number",
            "Poincaré–Hopf Index",
            "Hairy Ball Theorem",
            "Borsuk–Ulam Theorem",
        ],
    },
    {
        "id": "top6-tda",
        "code": "Unit 6",
        "title": "Simplicial Complexes & Persistent Homology",
        "subtitle": "Vietoris–Rips Filtrations, Betti Numbers (β₀, β₁) & Finding Topological Shape Inside Noisy Data",
        "duration_min": 26,
        "accent": "#10b981",
        "description": (
            "Inflate ε-balls around scattered data points to track connected components (β₀) and ring loops (β₁) being born and dying. Real underlying geometry stands out as long horizontal Persistence Barcodes while measurement noise dies instantaneously!"
        ),
        "key_concepts": [
            "Vietoris–Rips Complex",
            "Betti Numbers β_k",
            "GF(2) Boundary Rank",
            "Filtration Radius ε",
            "Persistence Barcode",
        ],
    },
]

EULER_PRESETS: list[dict[str, Any]] = [
    {
        "id": "sphere_dented",
        "label": "Dented Sphere (g = 0 · χ = +2 · ∫∫K dA = +4π)",
        "surface": "sphere",
        "subdivisions": 2,
        "bump_amp": 0.72,
        "note": "Pinching negative saddle dents forces compensatory sharper positive domes elsewhere so the Gauss–Bonnet total stays locked at +4π!",
    },
    {
        "id": "torus_zero_net",
        "label": "Torus (g = 1 · χ = 0 · Outer K>0 Balances Inner K<0)",
        "surface": "torus",
        "subdivisions": 2,
        "bump_amp": 0.25,
        "note": "Positive dome curvature along the outer rim cancels negative saddle curvature inside the hole to sum identically to 2π(0) = 0!",
    },
    {
        "id": "double_torus_neg",
        "label": "Double Torus (g = 2 · χ = −2 · ∫∫K dA = −4π)",
        "surface": "double_torus",
        "subdivisions": 2,
        "bump_amp": 0.35,
        "note": "Adding a second handle drives Euler characteristic negative (χ = 2 − 2g = −2), demanding net negative hyperbolic saddle curvature −4π.",
    },
    {
        "id": "mobius_nonorientable",
        "label": "Möbius Strip (χ = 0 · 1 Boundary · Non-Orientable)",
        "surface": "mobius_strip",
        "subdivisions": 2,
        "bump_amp": 0.15,
        "note": "One half-twist merges front and back into a single non-orientable face with only ONE boundary edge loop!",
    },
]

HOLONOMY_PRESETS: list[dict[str, Any]] = [
    {
        "id": "sphere_octant_90",
        "label": "Spherical Octant (K = +1 · 3×90° = 270° · +90° Twist)",
        "geometry": "spherical",
        "loop_scale": 0.5,
        "note": "Three orthogonal 90° turns trace one spherical octant, rotating a parallel-transported vector by exactly +90° upon return!",
    },
    {
        "id": "flat_plane_zero",
        "label": "Euclidean Plane (K = 0 · Angle Sum 180° · 0° Twist)",
        "geometry": "euclidean",
        "loop_scale": 0.5,
        "note": "With zero intrinsic Gaussian curvature, parallel vectors return pointing identically in their starting direction.",
    },
    {
        "id": "hyperbolic_poincare_tight",
        "label": "Poincaré Hyperbolic Saddle (K = −1 · Sum < 180° · Neg Twist)",
        "geometry": "hyperbolic",
        "loop_scale": 0.68,
        "note": "Negative curvature makes geodesic triangles skinny with angle sums well below 180°—rotating transported vectors in reverse!",
    },
    {
        "id": "sphere_hemisphere_180",
        "label": "Half-Sphere Triangle (K = +1 · Sum 360° · +180° Flip)",
        "geometry": "spherical",
        "loop_scale": 1.0,
        "note": "Enclosing an entire hemisphere (2π area on unit sphere) flips a parallel-transported tangent vector completely 180° backward!",
    },
]

KNOT_PRESETS: list[dict[str, Any]] = [
    {
        "id": "trefoil_chiral",
        "label": "Right-Handed Trefoil 3₁ (Chiral · 3-Colorable · V(t) ≠ V(t⁻¹))",
        "knot_id": "trefoil_right",
        "r1_twists": 0,
        "mirrored": False,
        "note": "The simplest non-trivial knot: 3-colorable AND chiral because V(t) = t + t³ − t⁴ flips under mirror reflection!",
    },
    {
        "id": "figure_eight_amphichiral",
        "label": "Figure-Eight Knot 4₁ (Amphichiral · Palindromic V(t))",
        "knot_id": "figure_eight",
        "r1_twists": 0,
        "mirrored": False,
        "note": "4 minimal crossings with symmetric Jones polynomial t⁻² − t⁻¹ + 1 − t + t²—morphs continuously into its own mirror image!",
    },
    {
        "id": "unknot_reidemeister_twist",
        "label": "Twisted Unknot (+3 R1 Curls · Still V(t) = 1)",
        "knot_id": "unknot",
        "r1_twists": 3,
        "mirrored": False,
        "note": "Adding Reidemeister I kinks inflates diagram crossings to 3 without changing Jones polynomial V(t) = 1!",
    },
    {
        "id": "cinquefoil_torus",
        "label": "Cinquefoil Torus Knot 5₁ (5 Crossings · Fails 3-Coloring)",
        "knot_id": "cinquefoil",
        "r1_twists": 0,
        "mirrored": False,
        "note": "Fox 3-coloring misses 5₁ (colorings collapse), proving why stronger polynomial invariants like Jones V(t) are essential!",
    },
]

TDA_PRESETS: list[dict[str, Any]] = [
    {
        "id": "noisy_ring_h1",
        "label": "Noisy Ring (ε = 0.65 · β₀ = 1 Component · β₁ = 1 Loop)",
        "dataset": "noisy_circle",
        "epsilon": 0.65,
        "noise": 0.08,
        "note": "Short spurious edges die fast while the true circular 1-cycle shines clearly as a long persistent H₁ barcode!",
    },
    {
        "id": "figure_eight_dual_h1",
        "label": "Figure-Eight Dual Loops (ε = 0.68 · β₁ = 2 Independent Cycles)",
        "dataset": "figure_eight_loops",
        "epsilon": 0.68,
        "noise": 0.05,
        "note": "Two joined point loops reveal two distinct long-lived H₁ homology bars until large balls fill both interiors.",
    },
    {
        "id": "two_islands_h0",
        "label": "Two Separated Clusters (ε = 0.65 · β₀ = 2 · β₁ = 0)",
        "dataset": "two_clusters",
        "epsilon": 0.65,
        "noise": 0.1,
        "note": "Zero persistent 1-cycles form inside solid clouds, leaving two crisp persistent H₀ connected components.",
    },
    {
        "id": "high_noise_ring",
        "label": "Heavy Jitter Stress Test (Noise 0.24 · ε = 0.72)",
        "dataset": "noisy_circle",
        "epsilon": 0.72,
        "noise": 0.24,
        "note": "Even when scatter blurs the ring perimeter, topological persistence separates signal lifetime from noisy birth-death dust!",
    },
]

TOPOLOGY_LABS: list[dict[str, Any]] = [
    {
        "id": "top-lab-1",
        "unit_id": "top1-invariants",
        "title": "Lab 1: Subdivision Invariance, Genus & Orientability",
        "target_tab": "euler-lab",
        "goal": "Verify V − E + F = 2 − 2g stays invariant across mesh refinement and diagnose Möbius non-orientability.",
        "steps": [
            {
                "id": "top-1-s1",
                "title": "Count Polyhedral Subdivisions Without Changing χ",
                "instruction": "Load 'Torus (g = 1)' and raise Subdivision Density from 1× to 4× while checking V, E, F and V − E + F.",
                "intuition": "Refining a triangle splits vertices, edges, and faces in lockstep so V − E + F cancels identically every time.",
                "takeaway": "Euler characteristic χ is a pure topological invariant independent of mesh resolution.",
                "action": {"tab": "euler-lab", "eulerPreset": "torus_zero_net"},
            },
            {
                "id": "top-1-s2",
                "title": "Add Handles Into Negative Euler Territory",
                "instruction": "Switch to 'Double Torus (g = 2)' and confirm χ drops cleanly from 0 to −2.",
                "intuition": "Each extra handle cuts two loops and glues a tube, lowering V − E + F by strictly 2.",
                "takeaway": "Closed orientable surfaces are classified completely by genus g = (2 − χ)/2.",
                "action": {"tab": "euler-lab", "eulerPreset": "double_torus_neg"},
            },
            {
                "id": "top-1-s3",
                "title": "Inspect a One-Sided Möbius Boundary",
                "instruction": "Load 'Möbius Strip' and observe Non-Orientable status alongside 1 continuous boundary edge.",
                "intuition": "Walking once around the strip flips your normal arrow upside down—eliminating global inside vs outside.",
                "takeaway": "Topological classification tracks both genus and orientability.",
                "action": {"tab": "euler-lab", "eulerPreset": "mobius_nonorientable"},
            },
        ],
    },
    {
        "id": "top-lab-2",
        "unit_id": "top2-curvature",
        "title": "Lab 2: Conservation of Curvature Under Gauss–Bonnet",
        "target_tab": "euler-lab",
        "goal": "Deform surfaces dramatically and watch local K_min / K_max swing wildly while total ∫∫ K dA stays frozen at 2πχ.",
        "steps": [
            {
                "id": "top-2-s1",
                "title": "Dent a Sphere Into Negative Saddle Pockets",
                "instruction": "Load 'Dented Sphere (g = 0)' and sweep Bump Dent Amplitude from 0.0 to 1.0.",
                "intuition": "Push a dimple inward to create local K < 0 saddle curvature—forcing the rim around the dent to bulge tighter with K > 1!",
                "takeaway": "Smooth bending redistributes Gaussian curvature locally without altering total integral ∫∫ K dA = 4π.",
                "action": {"tab": "euler-lab", "eulerPreset": "sphere_dented"},
            },
            {
                "id": "top-2-s2",
                "title": "Cancel Outer Domes Against Inner Torus Saddles",
                "instruction": "Inspect 'Torus (g = 1)' curvature extrema and compare outer positive rim vs inner hole saddle.",
                "intuition": "A donut must bend saddle-shaped inside its hole to balance its convex outer ring at exact net 0.",
                "takeaway": "No closed metric on a torus can keep K strictly positive everywhere.",
                "action": {"tab": "euler-lab", "eulerPreset": "torus_zero_net"},
            },
            {
                "id": "top-2-s3",
                "title": "Force Hyperbolic Saddles On Double Handles",
                "instruction": "Examine 'Double Torus (g = 2)' where total integrated Gaussian curvature equals −4π.",
                "intuition": "Two-holed pretzels and higher-genus Riemann surfaces live naturally in negative hyperbolic curvature!",
                "takeaway": "Gauss–Bonnet links differential geometry locally to global integer topology.",
                "action": {"tab": "euler-lab", "eulerPreset": "double_torus_neg"},
            },
        ],
    },
    {
        "id": "top-lab-3",
        "unit_id": "top3-geodesics",
        "title": "Lab 3: Geodesic Excess & Parallel-Transport Holonomy",
        "target_tab": "holonomy-lab",
        "goal": "Contrast +90° spherical holonomy, 0° flat transport, and negative Poincaré hyperbolic angular defect.",
        "steps": [
            {
                "id": "top-3-s1",
                "title": "Walk a Spherical Octant for +90° Twist",
                "instruction": "Load 'Spherical Octant' and read Triangle Sum 270° alongside +90° parallel-transport rotation.",
                "intuition": "Each vertex turns 90°, summing to 270° = 180° + 90°, and holonomy equals exact enclosed solid angle ∫∫ K dA!",
                "takeaway": "Curvature makes parallel transport path-dependent around closed loops.",
                "action": {"tab": "holonomy-lab", "holonomyPreset": "sphere_octant_90"},
            },
            {
                "id": "top-3-s2",
                "title": "Verify Zero Twist on Flat Planes",
                "instruction": "Switch to 'Euclidean Plane' and vary Loop Scale to see Triangle Sum stay pinned at 180°.",
                "intuition": "Zero intrinsic curvature lets vectors slide along straight triangles with zero rotation error.",
                "takeaway": "Zero holonomy around every small loop characterizes flat Euclidean space.",
                "action": {"tab": "holonomy-lab", "holonomyPreset": "flat_plane_zero"},
            },
            {
                "id": "top-3-s3",
                "title": "Shrink Triangles Below 180° in Poincaré Disk",
                "instruction": "Select 'Poincaré Hyperbolic Saddle' and increase Loop Scale to watch angle sum plunge well below 180°.",
                "intuition": "Negative curvature makes geodesics diverge faster, creating thin pinched triangles with negative holonomy.",
                "takeaway": "Positive curvature inflates triangles (>180°); negative curvature deflates them (<180°).",
                "action": {"tab": "holonomy-lab", "holonomyPreset": "hyperbolic_poincare_tight"},
            },
        ],
    },
    {
        "id": "top-lab-4",
        "unit_id": "top4-knots",
        "title": "Lab 4: Knot Chirality, Reidemeister Moves & Jones V(t)",
        "target_tab": "knots-lab",
        "goal": "Distinguish chiral trefoils, twisted unknots, amphichiral 4₁, and cinquefoil 5₁ using topological invariants.",
        "steps": [
            {
                "id": "top-4-s1",
                "title": "Twist the Unknot Without Breaking V(t) = 1",
                "instruction": "Load 'Twisted Unknot (+3 R1 Curls)' and observe Crossings/Writhe rise while V(t) stays identically 1.",
                "intuition": "Writhe and raw crossing count depend on how you drew the shadow—not the true knot type!",
                "takeaway": "A valid knot invariant MUST remain unchanged under all Reidemeister moves R1–R3.",
                "action": {"tab": "knots-lab", "knotPreset": "unknot_reidemeister_twist"},
            },
            {
                "id": "top-4-s2",
                "title": "Prove Trefoil Handedness With Mirror Reflection",
                "instruction": "Load 'Right-Handed Trefoil 3₁' and toggle Mirror Reflection to watch V(t) invert exponents t ↔ t⁻¹.",
                "intuition": "Because V_{3₁}(t) ≠ V_{3₁}(t⁻¹), no 3D deformation can turn a right-handed trefoil into a left-handed one!",
                "takeaway": "Asymmetric Jones polynomials certify genuine knot chirality immediately.",
                "action": {"tab": "knots-lab", "knotPreset": "trefoil_chiral"},
            },
            {
                "id": "top-4-s3",
                "title": "Expose Limits of 3-Coloring With 4₁ & 5₁",
                "instruction": "Compare palindromic Figure-Eight 4₁ against Cinquefoil 5₁ and inspect Fox 3-Coloring status.",
                "intuition": "Both 4₁ and 5₁ fail Fox 3-coloring mod 3, yet Jones polynomials cleanly separate them from the unknot and each other.",
                "takeaway": "Stronger algebraic invariants resolve subtle knots where simple coloring tests stall.",
                "action": {"tab": "knots-lab", "knotPreset": "cinquefoil_torus"},
            },
        ],
    },
    {
        "id": "top-lab-5",
        "unit_id": "top5-homotopy",
        "title": "Lab 5: Winding Loops, Pinch Points & Topological Obstructions",
        "target_tab": "tda-lab",
        "goal": "Count independent non-contractible loop classes cleanly inside geometric point clouds.",
        "steps": [
            {
                "id": "top-5-s1",
                "title": "Isolate a Single Fundamental S¹ Generator",
                "instruction": "Load 'Noisy Ring (β₁ = 1)' and trace how one closed cycle surrounds the central puncture.",
                "intuition": "A single punctured plane carries 1 independent loop class analogous to π₁(S¹) = ℤ.",
                "takeaway": "Holes generate non-contractible loop invariants insensitive to smooth warping.",
                "action": {"tab": "tda-lab", "tdaPreset": "noisy_ring_h1"},
            },
            {
                "id": "top-5-s2",
                "title": "Count Free Rank-2 Loops in Figure-Eight",
                "instruction": "Switch to 'Figure-Eight Dual Loops' and verify β₁ rises to 2 independent 1-cycles.",
                "intuition": "Two tangent circles share a basepoint, generating two independent loop generators like π₁(S¹ ∨ S¹) = ℤ * ℤ.",
                "takeaway": "Rank β₁ directly counts independent non-bounding closed cycles.",
                "action": {"tab": "tda-lab", "tdaPreset": "figure_eight_dual_h1"},
            },
            {
                "id": "top-5-s3",
                "title": "Check Even-Genus vs Sphere Vector Constraints",
                "instruction": "Contrast toroidal χ = 0 (combable flat hair) with spherical χ = +2 in Euler Surface Lab.",
                "intuition": "By Poincaré–Hopf, wind vortices on a sphere must sum to χ = +2—forbidding windless perfection globally!",
                "takeaway": "Topological index χ restricts vector fields regardless of smooth dynamics.",
                "action": {"tab": "euler-lab", "eulerPreset": "sphere_dented"},
            },
        ],
    },
    {
        "id": "top-lab-6",
        "unit_id": "top6-tda",
        "title": "Lab 6: Vietoris–Rips Filtration & Persistence Barcodes",
        "target_tab": "tda-lab",
        "goal": "Sweep radius ε across birth and death transitions to distinguish true loops from sampling noise.",
        "steps": [
            {
                "id": "top-6-s1",
                "title": "Watch Spurious Triangles Fill vs True Ring Survive",
                "instruction": "Load 'Heavy Jitter Stress Test' and sweep ε slowly from 0.20 to 1.40 across the barcode.",
                "intuition": "Tiny jitter triangles snap shut almost immediately (short bars), while the global ring stays open deep past ε = 1.4!",
                "takeaway": "Persistence = Death − Birth cleanly filters topological signal from measurement noise.",
                "action": {"tab": "tda-lab", "tdaPreset": "high_noise_ring"},
            },
            {
                "id": "top-6-s2",
                "title": "Distinguish Solid Clusters From Hollow Rings",
                "instruction": "Load 'Two Separated Clusters' and observe β₀ = 2 with zero β₁ loops.",
                "intuition": "H₀ barcodes record hierarchical clustering (merging islands) while H₁ detects hidden cavities.",
                "takeaway": "Betti curves (β₀, β₁) summarize multi-scale geometry across datasets without coordinate axes.",
                "action": {"tab": "tda-lab", "tdaPreset": "two_islands_h0"},
            },
            {
                "id": "top-6-s3",
                "title": "Track Exact 2-Simplex Deaths at Large ε",
                "instruction": "Raise ε past 1.70 on 'Noisy Ring' to watch inscribed Rips triangles finally fill the center and kill β₁ → 0.",
                "intuition": "Adding solid 2-simplices (triangles) turns hollow boundary cycles into boundary images modulo GF(2) rank!",
                "takeaway": "Persistent homology turns geometric data clouds into exact linear algebra over F₂.",
                "action": {"tab": "tda-lab", "tdaPreset": "noisy_ring_h1"},
            },
        ],
    },
]

TOPOLOGY_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "top-q1",
        "unit_id": "top1-invariants",
        "question": "If you refine every triangle on a closed orientable sphere into 4 smaller triangles, what happens to Euler characteristic V − E + F?",
        "options": [
            "It increases from 2 to 8",
            "It stays identically equal to 2",
            "It drops to 0 because faces double",
            "It depends on triangle edge lengths",
        ],
        "correct_index": 1,
        "explanation": "Euler characteristic χ = V − E + F = 2 − 2g is strictly invariant under barycentric or triangle subdivisions.",
    },
    {
        "id": "top-q2",
        "unit_id": "top1-invariants",
        "question": "What is the Euler characteristic χ = 2 − 2g of a closed orientable surface with g = 3 handles?",
        "options": ["+2", "0", "−2", "−4"],
        "correct_index": 3,
        "explanation": "Plugging g = 3 into χ = 2 − 2g gives 2 − 6 = −4.",
    },
    {
        "id": "top-q3",
        "unit_id": "top2-curvature",
        "question": "Gauss's Theorema Egregium proves which curvature quantity remains completely unchanged when bending an unstretchable sheet of paper?",
        "options": [
            "Principal curvature κ₁ individually",
            "Mean curvature (κ₁ + κ₂)/2",
            "Gaussian curvature K = κ₁ · κ₂",
            "Coordinate embedding height z(x, y)",
        ],
        "correct_index": 2,
        "explanation": "While κ₁ and mean curvature change when rolling a flat sheet into a cylinder, the product K = κ₁κ₂ = 0 remains intrinsically invariant!",
    },
    {
        "id": "top-q4",
        "unit_id": "top2-curvature",
        "question": "If you smoothly dent one side of a balloon inward (creating negative saddle regions without tearing or cutting), what MUST happen to the total curvature integral ∫∫ K dA?",
        "options": [
            "It drops proportionally to dent depth",
            "It stays pinned at +4π by Gauss–Bonnet",
            "It converges to 0 like a torus",
            "It becomes undefined at saddle points",
        ],
        "correct_index": 1,
        "explanation": "By Gauss–Bonnet, ∫∫ K dA = 2πχ = 4π on any smooth closed surface homeomorphic to a sphere!",
    },
    {
        "id": "top-q5",
        "unit_id": "top3-geodesics",
        "question": "Carry a spear via parallel transport around a spherical octant triangle (Pole → Equator 0° → Equator 90° → Pole). How much has the spear rotated upon return?",
        "options": ["0°", "+45°", "+90° (π/2 radians)", "+180°"],
        "correct_index": 2,
        "explanation": "On a sphere of curvature K = +1, holonomy rotation equals enclosed spherical excess = 270° − 180° = +90°.",
    },
    {
        "id": "top-q6",
        "unit_id": "top3-geodesics",
        "question": "For an equilateral geodesic triangle inside the Poincaré hyperbolic plane (K = −1), how does its interior angle sum α + β + γ compare to 180°?",
        "options": [
            "Strictly less than 180°, shrinking toward 0° for huge triangles",
            "Always equal to 180°",
            "Strictly greater than 180°",
            "Alternates sign with vertex position",
        ],
        "correct_index": 0,
        "explanation": "Negative curvature forces hyperbolic excess A = π − (α+β+γ) > 0, so large triangles pinch to near-0° vertex angles!",
    },
    {
        "id": "top-q7",
        "unit_id": "top4-knots",
        "question": "How do you prove algebraically using the Jones polynomial V_K(t) that the right-handed trefoil 3₁ cannot be deformed into its mirror image?",
        "options": [
            "Its writhe equals +3 before smoothing",
            "V(t) = t + t³ − t⁴ differs from its mirrored inverse V(t⁻¹) = t⁻¹ + t⁻³ − t⁻⁴",
            "Its crossing count is odd",
            "It admits 3-coloring with 3 distinct colors",
        ],
        "correct_index": 1,
        "explanation": "Mirror reflection swaps t ↔ t⁻¹ in the Jones polynomial; non-palindromic polynomials prove knot chirality rigorously!",
    },
    {
        "id": "top-q8",
        "unit_id": "top4-knots",
        "question": "Why does Fox 3-coloring fail to distinguish the cinquefoil knot 5₁ from the unknot, even though 5₁ is non-trivial?",
        "options": [
            "5₁ has 5 crossings which satisfies 2b − a − c ≡ 0 (mod 3) only trivially (monochromatic)",
            "5₁ is amphichiral",
            "Reidemeister I breaks 3-coloring",
            "Jones polynomials vanish on 5₁",
        ],
        "correct_index": 0,
        "explanation": "Every knot has valid monochromatic colorings, and on 5₁ all non-trivial mod-3 linear equations collapse because det(5₁) = 5 ≢ 0 (mod 3).",
    },
    {
        "id": "top-q9",
        "unit_id": "top5-homotopy",
        "question": "Why must Earth's surface ALWAYS contain at least one calm wind singularity (such as a cyclone eye), even if weather flows smoothly everywhere?",
        "options": [
            "Coriolis acceleration cancels at the Equator",
            "Poincaré–Hopf says vector field zeros on S² must sum to χ(S²) = +2 ≠ 0",
            "Wind vectors on a sphere have winding number −1",
            "S² is non-orientable",
        ],
        "correct_index": 1,
        "explanation": "The Hairy Ball Theorem is a direct consequence of Poincaré–Hopf: only genus-1 tori (χ = 0) allow everywhere-nonzero tangent flows!",
    },
    {
        "id": "top-q10",
        "unit_id": "top5-homotopy",
        "question": "What does the Borsuk–Ulam theorem guarantee about temperature T and pressure P mapped continuously across Earth's surface?",
        "options": [
            "At least one antipodal pair (x, −x) shares exact identical T AND identical P simultaneously",
            "Only one point on the Equator matches its antipode",
            "Temperature is strictly constant on meridians",
            "Air pressure must vanish at both poles",
        ],
        "correct_index": 0,
        "explanation": "Any continuous map f: S² → ℝ² must identify at least one pair of opposite antipodal points f(x) = f(−x).",
    },
    {
        "id": "top-q11",
        "unit_id": "top6-tda",
        "question": "Inside a Vietoris–Rips filtration of points sampled from a noisy circle, when does the primary 1-cycle (β₁ = 1) finally DIE?",
        "options": [
            "The instant every point connects to its nearest neighbor",
            "As soon as 2-simplices (triangles) fill across the interior disk",
            "Whenever noise exceeds 0.05",
            "Only when ε approaches 0",
        ],
        "correct_index": 1,
        "explanation": "Edges create 1-cycles (birth), and filled triangles create 2-chains whose GF(2) boundaries kill those loops (death)!",
    },
    {
        "id": "top-q12",
        "unit_id": "top6-tda",
        "question": "In Persistent Homology barcodes, how do analysts distinguish genuine underlying rings from random point-cloud scatter?",
        "options": [
            "Random scatter produces zero edges at small ε",
            "True topological features persist over wide radius intervals (Death − Birth), whereas noise creates tiny short bars near Birth",
            "True features always have β₀ > β₁",
            "Noise bars lie strictly inside H₀ while features lie inside H₃",
        ],
        "correct_index": 1,
        "explanation": "Long bar persistence (Death − Birth) certifies robust geometric cavities invariant to small perturbations!",
    },
]

TOPOLOGY_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "top-r1",
        "unit_id": "top1-invariants",
        "topic": "Euler Characteristic Classification",
        "prompt": "Explain why a torus (donut) and a two-handled mug have χ = 0 while a sphere has χ = +2, and show how any triangulation satisfies V − E + F = 2 − 2g.",
        "rubric_criteria": [
            "Defines homeomorphism as continuous deformation without cutting or gluing",
            "States genus g = number of handles and χ = V − E + F = 2 − 2g",
            "Explains why subdividing edges/faces adds ΔV − ΔE + ΔF = 0 identically",
        ],
        "model_answer": "Coffee mugs and tori share g=1 and orientability so V−E+F=0. Subdividing any edge splits ΔV=+1, ΔE=+1 (net 0) and splitting a triangle adds ΔE=+1, ΔF=+1 (net 0), locking V−E+F cleanly.",
    },
    {
        "id": "top-r2",
        "unit_id": "top2-curvature",
        "topic": "Theorema Egregium & Pizza Folding",
        "prompt": "Use Gauss's Theorema Egregium and K = κ₁κ₂ to explain why curling a flat slice of pizza transversely holds the tip stiff horizontally.",
        "rubric_criteria": [
            "Identifies flat paper/crust as intrinsically K = 0 initially",
            "Applies K = κ₁ · κ₂ = 0 constraint during isometric bending without stretching",
            "Shows nonzero transverse κ₁ > 0 forces longitudinal drooping curvature κ₂ = 0",
        ],
        "model_answer": "Paper and pizza dough resist metric stretching, fixing intrinsic Gaussian curvature K = κ₁κ₂ = 0. Giving the crust transverse curvature κ₁ ≠ 0 forces longitudinal κ₂ = 0—keeping the tip straight!",
    },
    {
        "id": "top-r3",
        "unit_id": "top3-geodesics",
        "topic": "Parallel Transport Holonomy",
        "prompt": "Contrast spherical holonomy on a globe with Einstein's curved spacetime, explaining why holonomy measures curvature without leaving the surface.",
        "rubric_criteria": [
            "Describes tangent vector transport staying locally straight step-by-step",
            "Relates closed-loop net rotation θ to enclosed Gaussian curvature ∫∫ K dA",
            "Contrasts K=+1 positive excess vs K=-1 negative hyperbolic defect",
        ],
        "model_answer": "Parallel transport keeps a vector locally straight without twisting at every step, yet carrying it around a closed geodesic triangle rotates it by θ = ∫∫ K dA—directly exposing intrinsic curvature purely from inside the manifold.",
    },
    {
        "id": "top-r4",
        "unit_id": "top4-knots",
        "topic": "Invariants Under Reidemeister Moves",
        "prompt": "Why can't raw crossing counts prove two knots are distinct, and how does the Jones polynomial V_K(t) prove both non-triviality and chirality?",
        "rubric_criteria": [
            "Shows R1/R2 twists add arbitrary crossings to an unknot",
            "Explains invariant preservation across R1, R2, R3 diagram moves",
            "Connects mirror reflection t ↔ t⁻¹ asymmetry V_K(t) ≠ V_K(t⁻¹) to chirality",
        ],
        "model_answer": "Reidemeister I/II curls inflate crossing numbers freely on trivial loops. Knot invariants stay locked under all R1–R3 moves; a non-palindromic Jones polynomial V_K(t) ≠ V_K(t⁻¹) proves both knottedness (≠ 1) and mirror-handedness.",
    },
    {
        "id": "top-r5",
        "unit_id": "top5-homotopy",
        "topic": "Poincaré–Hopf & Vector Obstructions",
        "prompt": "Why can you comb hair flat on a torus without cowlicks yet NEVER on a sphere, and how do index theorems constrain fluid/magnetic fields?",
        "rubric_criteria": [
            "States Poincaré–Hopf theorem relating index sum of zeros to χ",
            "Computes χ(S²) = +2 ≠ 0 forcing singularities vs χ(T²) = 0 allowing zero-free flow",
            "Connects local vortex winding indices +1/-1 to global topology",
        ],
        "model_answer": "Poincaré–Hopf mandates that isolated zeros of any smooth tangent vector field carry winding indices summing to χ. On a sphere (χ=2) at least one cowlick or source+sink (+1+1=2) must exist, whereas a torus (χ=0) permits smooth nonzero flow everywhere.",
    },
    {
        "id": "top-r6",
        "unit_id": "top6-tda",
        "topic": "Vietoris–Rips Persistent Homology",
        "prompt": "Walk through how building edges and triangles at growing radius ε lets β₀ and β₁ detect a ring inside noisy measurements.",
        "rubric_criteria": [
            "Describes 0-simplices (vertices), 1-simplices (edges ≤ ε), and 2-simplices (triangles)",
            "Defines β₀ (connected islands) and β₁ (non-bounding 1-cycles mod F₂ triangle boundaries)",
            "Explains why long Persistence = Death − Birth separates shape from short-lived jitter",
        ],
        "model_answer": "Expanding ε-balls connect points into a Vietoris–Rips complex. β₀ counts components while β₁ = cycle rank − rank_F2(∂₂) counts unfilled loops. Noise cycles fill almost instantly, while the true ring produces a wide barcode spanning many radius scales.",
    },
]

TOPOLOGY_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "Euler's Polyhedral Formula (1752) — Königsberg & V − E + F = 2",
        "finding": "Replaced rigid coordinate lengths with discrete incidence graphs, proving V − E + F = 2 across all convex polyhedra.",
        "lesson": "Topological invariants care only how pieces glue together—not distances or angles.",
    },
    {
        "title": "Gauss's Theorema Egregium (1827)",
        "finding": "Proved Gaussian curvature K = κ₁κ₂ depends purely on the internal 2D metric (how ants measure triangles), not 3D embedding.",
        "lesson": "Differential geometry can detect universe curvature from inside without viewing higher dimensions!",
    },
    {
        "title": "Gauss–Bonnet Theorem (1848)",
        "finding": "Equated the smooth surface integral ∫∫ K dA identically to the topological integer multiple 2πχ.",
        "lesson": "Global integer topology constrains total continuous geometric bending globally.",
    },
    {
        "title": "Reidemeister Theorem (1927)",
        "finding": "Proved any two 2D projections of the same 3D knot connect via finite sequences of just three local diagram moves R1, R2, R3.",
        "lesson": "3D entanglement equivalence reduces cleanly to checking 3 local combinatorial rules!",
    },
    {
        "title": "Jones Polynomial Discovery (1984)",
        "finding": "Vaughan Jones uncovered a Laurent polynomial invariant via von Neumann algebras that distinguishes mirror-image knots cleanly.",
        "lesson": "Unexpected bridges between quantum operator algebras, physics, and 3D knots revolutionized geometry.",
    },
    {
        "title": "Perelman's Poincaré Conjecture Proof (2003) & Persistent Homology (2002)",
        "finding": "Ricci flow with surgery classified every simply-connected closed 3-manifold as S³, while Zomorodian & Carlsson turned algebraic topology into data science.",
        "lesson": "Homology and curvature flow scale from pure 3-manifold theory straight to high-dimensional shapes.",
    },
]

TOPOLOGY_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Visual Differential Geometry and Forms",
        "author": "Tristan Needham",
        "category": "Intuition & Geometry",
        "why": "Crystal-clear physical geometric proofs of Gauss–Bonnet, parallel transport, and curvature without symbol drowning.",
    },
    {
        "title": "The Knot Book",
        "author": "Colin C. Adams",
        "category": "Knot Theory",
        "why": "Approachable tour from DNA supercoiling and Fox 3-coloring all the way to the Jones polynomial.",
    },
    {
        "title": "Euler's Gem: The Polyhedron Formula and the Birth of Topology",
        "author": "David S. Richeson",
        "category": "History & Invariants",
        "why": "Engaging narrative tracing V − E + F = 2 into Gauss–Bonnet, Poincaré–Hopf, and modern manifolds.",
    },
    {
        "title": "Topology (2nd Edition)",
        "author": "James R. Munkres",
        "category": "Point-Set & Algebraic Foundation",
        "why": "Gold-standard rigorous reference for quotient spaces, compactness, and the fundamental group π₁.",
    },
]

TOPOLOGY_GLOSSARY: list[dict[str, str]] = [
    {"term": "Homeomorphism", "definition": "Continuous bijection with a continuous inverse — rubber-sheet equivalence without tearing or gluing."},
    {"term": "Euler Characteristic (χ)", "definition": "Discrete topological invariant V − E + F equal to 2 − 2g for closed orientable surfaces of genus g."},
    {"term": "Genus (g)", "definition": "Number of torus handles (donut holes) on a closed orientable surface."},
    {"term": "Orientability", "definition": "Whether a consistent normal vector / handedness can extend globally without flipping (fails on Möbius strips & Klein bottles)."},
    {"term": "Gaussian Curvature (K)", "definition": "Product of principal curvatures K = κ₁κ₂ (dome K>0, flat/cylinder K=0, saddle K<0)."},
    {"term": "Theorema Egregium", "definition": "Gauss's theorem proving K is purely intrinsic and invariant under bending without stretching."},
    {"term": "Gauss–Bonnet Theorem", "definition": "Fundamental bridge proving total Gaussian curvature ∫∫ K dA across any closed surface equals 2πχ."},
    {"term": "Geodesic", "definition": "Locally shortest zero-acceleration path along a curved manifold (great circles on spheres, semicircles on Poincaré disks)."},
    {"term": "Parallel Transport & Holonomy", "definition": "Sliding a tangent vector cleanly around a closed loop causes net rotation θ = ∫∫ K dA on curved spaces."},
    {"term": "Poincaré Disk", "definition": "Unit disk conformal model of constant K = −1 hyperbolic geometry where boundary circles lie at infinite distance."},
    {"term": "Reidemeister Moves (R1–R3)", "definition": "Three local 2D crossing moves (twist, poke, slide) generating all continuous 3D knot isotopies."},
    {"term": "Fox 3-Coloring", "definition": "Simple mod-3 knot invariant assigning all-same or all-different colors at every crossing strand."},
    {"term": "Jones Polynomial V_K(t)", "definition": "Laurent polynomial knot invariant computed via Kauffman bracket that detects mirror chirality when V(t) ≠ V(t⁻¹)."},
    {"term": "Amphichiral Knot", "definition": "Knot ambiently isotopic to its own mirror reflection (like Figure-Eight 4₁, with palindromic V(t))."},
    {"term": "Poincaré–Hopf Index", "definition": "The sum of vector-field zero indices on any closed surface equals its Euler characteristic χ (Hairy Ball Theorem)."},
    {"term": "Borsuk–Ulam Theorem", "definition": "Every continuous map f: Sⁿ → ℝⁿ sends at least one pair of opposite antipodal points to the same value."},
    {"term": "Vietoris–Rips Complex", "definition": "Simplicial complex connecting vertices into edges and triangles whenever all pairwise distances fall below filtration threshold ε."},
    {"term": "Betti Numbers (β₀, β₁)", "definition": "Rank of topological features: β₀ counts connected islands and β₁ counts unfilled 1D cycles mod triangle boundaries."},
]

TOPOLOGY_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "IQqtsm-bBRU",
        "title": "This open problem taught me what topology is",
        "channel": "3Blue1Brown",
        "focus": "Möbius strips, quotient gluings & inscribed square topology",
    },
    {
        "youtube_id": "8DBhTXM_Br4",
        "title": "The Insane Math Of Knot Theory",
        "channel": "Veritasium",
        "focus": "Reidemeister moves, invariants, Jones polynomial & DNA knots",
    },
    {
        "youtube_id": "yuVqxCSsE7c",
        "title": "Using topology for discrete problems | The Borsuk-Ulam theorem and stolen necklaces",
        "channel": "3Blue1Brown",
        "focus": "Antipodal topology & fair necklace splitting proofs",
    },
    {
        "youtube_id": "b7FxPsqfkOY",
        "title": "Winding numbers and domain coloring",
        "channel": "3Blue1Brown",
        "focus": "Visual loop winding numbers & topological degree",
    },
]

TOPOLOGY_SRS_CARDS: list[dict[str, Any]] = [
    # Unit 1
    {"id": "top-c1", "unit_id": "top1-invariants", "topic": "Homeomorphism", "difficulty": "medium", "card_type": "concept", "front": "What transformations are legal under topological homeomorphism?", "back": "Continuous stretching, bending, and twisting — NEVER cutting open or gluing disjoint pieces together.", "hint": "Coffee mug and torus both have 1 hole.", "formula_or_smiles": "f: X -> Y continuous bijection"},
    {"id": "top-c2", "unit_id": "top1-invariants", "topic": "Euler Characteristic", "difficulty": "easy", "card_type": "formula", "front": "Give Euler's polyhedral invariant χ and its formula for a closed orientable genus-g surface.", "back": "χ = V − E + F = 2 − 2g (Sphere g=0 → 2, Torus g=1 → 0, Double Torus g=2 → −2).", "hint": "Subdividing faces never alters V − E + F.", "formula_or_smiles": "chi = V - E + F = 2 - 2g"},
    {"id": "top-c3", "unit_id": "top1-invariants", "topic": "Möbius Boundary", "difficulty": "medium", "card_type": "concept", "front": "How many faces and how many boundary edges does a Möbius strip have?", "back": "Exactly 1 continuous non-orientable face and 1 single continuous boundary edge loop (Euler χ = 0).", "hint": "Trace along the edge continuously.", "formula_or_smiles": "chi(Mobius) = 0, b = 1"},
    {"id": "top-c4", "unit_id": "top1-invariants", "topic": "Subdivision Invariance", "difficulty": "medium", "card_type": "intuition", "front": "Why doesn't splitting every triangle on a surface mesh change V − E + F?", "back": "Adding 1 edge inside a face increases E by +1 and F by +1; subdividing an edge adds ΔV=+1, ΔE=+1 — canceling cleanly.", "hint": "Compute ΔV − ΔE + ΔF.", "formula_or_smiles": "Delta V - Delta E + Delta F = 0"},
    {"id": "top-c5", "unit_id": "top1-invariants", "topic": "Klein Bottle", "difficulty": "hard", "card_type": "concept", "front": "Contrast a Klein bottle against a torus topologically.", "back": "Both have χ = 0 and zero boundary edges, yet the Klein bottle is non-orientable and cannot embed in 3D without self-intersection.", "hint": "Two Möbius strips glued along their boundaries!", "formula_or_smiles": "chi(Klein) = 0, non-orientable"},
    {"id": "top-c6", "unit_id": "top1-invariants", "topic": "Surface Classification", "difficulty": "medium", "card_type": "concept", "front": "Which two invariants completely classify every closed compact connected surface?", "back": "Euler characteristic χ (or genus) and whether the surface is orientable.", "hint": "Every orientable closed surface is a g-handled sphere.", "formula_or_smiles": "g = (2 - chi) / 2"},
    # Unit 2
    {"id": "top-c7", "unit_id": "top2-curvature", "topic": "Gaussian Curvature", "difficulty": "easy", "card_type": "formula", "front": "Define Gaussian curvature K from principal curvatures κ₁ and κ₂, and classify K > 0, K = 0, K < 0.", "back": "K = κ₁ · κ₂. K > 0 is dome-like, K = 0 is flat/cylindrical/conical, and K < 0 is a hyperbolic saddle.", "hint": "Product, not average!", "formula_or_smiles": "K = kappa1 * kappa2"},
    {"id": "top-c8", "unit_id": "top2-curvature", "topic": "Theorema Egregium", "difficulty": "medium", "card_type": "intuition", "front": "Why does Gaussian curvature K = 0 hold on a rolled cylinder, proving flat paper cannot wrap smoothly onto a sphere?", "back": "By Gauss's Theorema Egregium, K depends ONLY on internal surface distances; bending a K=0 sheet preserves K=0, never K=+1/R².", "hint": "Every map of Earth must distort distances or areas!", "formula_or_smiles": "Isometric bend => K invariant"},
    {"id": "top-c9", "unit_id": "top2-curvature", "topic": "Gauss–Bonnet Theorem", "difficulty": "medium", "card_type": "formula", "front": "State the global Gauss–Bonnet equation linking curvature K over closed surface M to χ(M).", "back": "∬_M K dA = 2π χ(M) — denting a surface locally can never change its global curvature integral!", "hint": "For a sphere χ=2, total curvature is always 4π.", "formula_or_smiles": "int int K dA = 2*pi * chi"},
    {"id": "top-c10", "unit_id": "top2-curvature", "topic": "Torus Curvature Cancel", "difficulty": "medium", "card_type": "intuition", "front": "Where is Gaussian curvature K positive, negative, and zero on a standard donut torus?", "back": "Positive K > 0 on the outer convex rim, negative K < 0 inside the inner hole saddle, and zero along top & bottom circles — summing to 0!", "hint": "Gauss–Bonnet guarantees ∬ K dA = 2π(0) = 0.", "formula_or_smiles": "K_outer > 0, K_inner < 0"},
    {"id": "top-c11", "unit_id": "top2-curvature", "topic": "Pizza Fold Trick", "difficulty": "easy", "card_type": "intuition", "front": "Why does curving a pizza slice U-shaped crosswise prevent the tip from bending downward?", "back": "Unstretchable dough keeps K = κ₁κ₂ ≈ 0; forcing transverse κ₁ > 0 forces longitudinal κ₂ ≈ 0 stiffness!", "hint": "Corrugated roofing uses the exact same geometry.", "formula_or_smiles": "kappa1 != 0, K=0 => kappa2=0"},
    {"id": "top-c12", "unit_id": "top2-curvature", "topic": "Negative Genus Surfaces", "difficulty": "hard", "card_type": "formula", "front": "What is the exact total integrated curvature ∬ K dA of a smooth double torus (g = 2)?", "back": "2π χ = 2π(2 − 4) = −4π, proving higher-genus surfaces must be predominantly hyperbolic saddles.", "hint": "χ = −2 for g = 2.", "formula_or_smiles": "2*pi * (-2) = -4*pi"},
    # Unit 3
    {"id": "top-c13", "unit_id": "top3-geodesics", "topic": "Geodesics", "difficulty": "easy", "card_type": "concept", "front": "What are geodesics on a sphere, a Euclidean plane, and a Poincaré disk?", "back": "Great circles on a sphere, straight lines on a flat plane, and diameter lines or orthogonal boundary circle arcs on the Poincaré disk.", "hint": "Path of zero intrinsic geodesic curvature k_g = 0.", "formula_or_smiles": "k_g = 0"},
    {"id": "top-c14", "unit_id": "top3-geodesics", "topic": "Spherical Holonomy", "difficulty": "medium", "card_type": "formula", "front": "Around a spherical triangle with interior angles α, β, γ on unit sphere R=1, what is the parallel-transport holonomy rotation θ?", "back": "θ = (α + β + γ) − π = ∬ K dA — for a 3×90° octant triangle, θ = +90° (π/2 radians).", "hint": "Triangle excess = enclosed surface curvature.", "formula_or_smiles": "theta = (alpha+beta+gamma) - pi"},
    {"id": "top-c15", "unit_id": "top3-geodesics", "topic": "Hyperbolic Triangles", "difficulty": "medium", "card_type": "concept", "front": "What bounds hold on triangle interior angle sums in Constant Hyperbolic Space (K = −1)?", "back": "Strictly α + β + γ < 180°, with area equal to angular defect π − (α + β + γ) > 0!", "hint": "As triangle size grows to infinity, angles pinch toward 0°.", "formula_or_smiles": "Area = pi - (alpha+beta+gamma)"},
    {"id": "top-c16", "unit_id": "top3-geodesics", "topic": "Path Dependence", "difficulty": "medium", "card_type": "intuition", "front": "Why does carrying a vector along two different routes from Equator to Pole produce different final directions?", "back": "Positive curvature produces path-dependent holonomy equal to ∬ K dA over the region enclosed between both routes.", "hint": "Only K ≡ 0 flat space makes transport path-independent.", "formula_or_smiles": "Delta theta = int int K dA"},
    {"id": "top-c17", "unit_id": "top3-geodesics", "topic": "Metric Intrinsic Check", "difficulty": "hard", "card_type": "intuition", "front": "How can two-dimensional astronauts measure universe curvature without ever looking outside into 3D space?", "back": "Draw huge triangles and measure (α + β + γ) − 180° (or carry gyroscopes around large closed geodesic loops).", "hint": "NASA/Planck CMB acoustic spots tested cosmic flatness this way!", "formula_or_smiles": "K_cosmic -> sum angles vs 180"},
    {"id": "top-c18", "unit_id": "top3-geodesics", "topic": "Hemisphere Flip", "difficulty": "medium", "card_type": "formula", "front": "If you parallel-transport a vector around an entire spherical hemisphere (area 2π), what happens to its direction?", "back": "Holonomy rotation equals 2π radians? Wait — geodesic 2-gon/triangle enclosing area 2π (two 90° jumps = 180° excess!) flips it 180° opposite!", "hint": "Area = π gives +180° flip (2π = 360°? Check K=1: Sphere area 4π -> half = 2π rad excess = 360°; wait: quarter-sphere area π gives 180°!).", "formula_or_smiles": "Area(loop) = pi => +180 deg"},
    # Unit 4
    {"id": "top-c19", "unit_id": "top4-knots", "topic": "Reidemeister Theorem", "difficulty": "easy", "card_type": "concept", "front": "Name the three local planar diagram moves that generate all 3D ambient knot isotopies.", "back": "R1: Twist/untwist one loop; R2: Slide one strand cleanly across another; R3: Slide a strand past an existing crossing.", "hint": "Any invariant preserved by R1, R2, R3 is a valid 3D knot invariant!", "formula_or_smiles": "R1 (twist), R2 (poke), R3 (slide)"},
    {"id": "top-c20", "unit_id": "top4-knots", "topic": "Fox 3-Coloring Rules", "difficulty": "medium", "card_type": "concept", "front": "State both rules required for a valid Fox 3-coloring of a knot diagram.", "back": "1) At every crossing, the 3 incident arcs have either ALL the same color or ALL 3 distinct colors; 2) At least 2 colors appear overall.", "hint": "Trefoil 3₁ is 3-colorable; Unknot and Figure-Eight 4₁ are not.", "formula_or_smiles": "a + b + c == 0 (mod 3)"},
    {"id": "top-c21", "unit_id": "top4-knots", "topic": "Jones Polynomial Mirror", "difficulty": "medium", "card_type": "formula", "front": "What happens to a knot's normalized Jones polynomial V_K(t) under mirror reflection?", "back": "Every exponent flips sign (t ↔ t⁻¹). If V_K(t) ≠ V_K(t⁻¹), the knot is provably chiral (distinct from its mirror)!", "hint": "Compare Trefoil t+t³−t⁴ vs Figure-Eight.", "formula_or_smiles": "V_{K*}(t) = V_K(t^{-1})"},
    {"id": "top-c22", "unit_id": "top4-knots", "topic": "Amphichiral Figure-Eight", "difficulty": "medium", "card_type": "concept", "front": "Give the Jones polynomial of the Figure-Eight knot 4₁ and state what its symmetry proves.", "back": "V_{4₁}(t) = t⁻² − t⁻¹ + 1 − t + t². Because it is palindromic under t ↔ t⁻¹, 4₁ can be isotoped into its own mirror image!", "hint": "Simplest non-trivial amphichiral knot.", "formula_or_smiles": "t^-2 - t^-1 + 1 - t + t^2"},
    {"id": "top-c23", "unit_id": "top4-knots", "topic": "Writhe vs Invariant", "difficulty": "medium", "card_type": "intuition", "front": "Why is diagram writhe w = Σ signs(crossings) NOT a true topological knot invariant?", "back": "A single R1 curl changes writhe by ±1 without altering the underlying 3D knot!", "hint": "Skein brackets cancel writhe using (−A³)^{-w} normalization.", "formula_or_smiles": "R1 curl => Delta w = +/- 1"},
    {"id": "top-c24", "unit_id": "top4-knots", "topic": "Hopf Link", "difficulty": "hard", "card_type": "concept", "front": "What is the Jones polynomial of two simplest interlocked rings (Hopf Link)?", "back": "V_{Hopf}(t) = −t^{5/2} − t^{1/2} (half-integer powers mark multi-component links!).", "hint": "2 minimal crossings, linking number ±1.", "formula_or_smiles": "-t^{5/2} - t^{1/2}"},
    # Unit 5
    {"id": "top-c25", "unit_id": "top5-homotopy", "topic": "Fundamental Group π₁", "difficulty": "medium", "card_type": "concept", "front": "What algebraic group describes loops up to continuous homotopy on a circle S¹ vs a figure-eight S¹ ∨ S¹?", "back": "π₁(S¹) = ℤ (abelian winding integers), whereas π₁(S¹ ∨ S¹) = ℤ * ℤ (non-abelian free group on two loop generators a, b)!", "hint": "Order of looping around left vs right hole matters!", "formula_or_smiles": "pi_1(S^1) = Z"},
    {"id": "top-c26", "unit_id": "top5-homotopy", "topic": "Hairy Ball Theorem", "difficulty": "easy", "card_type": "concept", "front": "Explain why you cannot comb a spherical ball of hair flat everywhere without at least one cowlick.", "back": "By Poincaré–Hopf, the sum of zero indices of any smooth tangent field on S² equals χ(S²) = +2 ≠ 0, forbidding everywhere-nonzero flows.", "hint": "Applies equally to global wind currents on Earth!", "formula_or_smiles": "sum ind(zeros) = chi = +2"},
    {"id": "top-c27", "unit_id": "top5-homotopy", "topic": "Combable Torus", "difficulty": "easy", "card_type": "intuition", "front": "Why CAN you comb tangent vectors cleanly everywhere on a torus without any bald spots or vortices?", "back": "Because a torus has Euler characteristic χ(T²) = 0, allowing continuous parallel wind flowing steadily around the loop!", "hint": "Check χ = 2 − 2g for g = 1.", "formula_or_smiles": "chi(T^2) = 0 => nonzero flow exists"},
    {"id": "top-c28", "unit_id": "top5-homotopy", "topic": "Borsuk–Ulam Theorem", "difficulty": "medium", "card_type": "concept", "front": "State the Borsuk–Ulam theorem for a sphere Sⁿ mapped into ℝⁿ.", "back": "Every continuous map f: Sⁿ → ℝⁿ satisfies f(x) = f(−x) for at least one pair of antipodal points.", "hint": "Used to prove Stolen Necklace fair-splitting & Ham Sandwich theorems!", "formula_or_smiles": "Exists x: f(x) = f(-x)"},
    {"id": "top-c29", "unit_id": "top5-homotopy", "topic": "Winding Number", "difficulty": "medium", "card_type": "formula", "front": "What does the winding number of a closed complex curve f(γ) around 0 count by the Argument Principle?", "back": "Net signed algebraic turns 2πn around the origin, equal to Zeros − Poles enclosed inside γ!", "hint": "Explains why every polynomial of degree d has a root (FTA).", "formula_or_smiles": "W = (1 / 2*pi*i) int f'/f dz"},
    {"id": "top-c30", "unit_id": "top5-homotopy", "topic": "Euler Number Obstruction", "difficulty": "hard", "card_type": "concept", "front": "Can a flat 2D square mesh wrap seamlessly onto a closed cylinder without tears vs onto a sphere?", "back": "Square → Cylinder succeeds cleanly (both K=0, just identify edges); Cylinder → Sphere fails unless stretched by Gauss–Bonnet & π₁!", "hint": "Gaussian curvature distinguishes K=0 vs K=+1.", "formula_or_smiles": "K(cyl) = 0 != K(S^2) = 1"},
    # Unit 6
    {"id": "top-c31", "unit_id": "top6-tda", "topic": "Vietoris–Rips Simplices", "difficulty": "easy", "card_type": "concept", "front": "In a Vietoris–Rips complex at threshold ε, when do 3 points form a filled 2-simplex (triangle)?", "back": "Whenever ALL THREE pairwise distances d(u,v), d(v,w), d(u,w) are at most ε!", "hint": "Flag complex determined solely by pairwise edge matrix.", "formula_or_smiles": "max(d_ij) <= epsilon"},
    {"id": "top-c32", "unit_id": "top6-tda", "topic": "Betti Numbers β₀ & β₁", "difficulty": "easy", "card_type": "concept", "front": "What intuitive geometric features do Betti numbers β₀ and β₁ count?", "back": "β₀ counts connected components (islands); β₁ counts independent non-bounding 1-dimensional loops (tunnels/rings).", "hint": "For a hollow circle, β₀ = 1 and β₁ = 1.", "formula_or_smiles": "beta_0 = comp, beta_1 = loops"},
    {"id": "top-c33", "unit_id": "top6-tda", "topic": "GF(2) Boundary Matrix", "difficulty": "hard", "card_type": "formula", "front": "Give the exact linear-algebraic formula for β₁(ε) using vertices V, edges E, components β₀, and triangle boundary matrix ∂₂ over F₂.", "back": "β₁ = (|E| − |V| + β₀) − rank_{F₂}(∂₂): raw graph cycle nullspace minus loops already filled in by triangles!", "hint": "Cycle space dim = E − V + β₀; boundary space dim = rank(∂₂).", "formula_or_smiles": "beta_1 = (E - V + beta_0) - rank_F2(d_2)"},
    {"id": "top-c34", "unit_id": "top6-tda", "topic": "Persistence Filtration", "difficulty": "medium", "card_type": "intuition", "front": "In a Persistence Barcode, what separates real geometric rings from random Gaussian sampling jitter?", "back": "Jitter creates tiny spurious loops that die almost immediately (tiny Death − Birth length), whereas macro rings yield wide persistent bars.", "hint": "Persistence measures stability against perturbations.", "formula_or_smiles": "Persistence = d_death - d_birth"},
    {"id": "top-c35", "unit_id": "top6-tda", "topic": "Euler Betti Equality", "difficulty": "hard", "card_type": "formula", "front": "Relate alternating Betti numbers to alternating simplex counts in any finite 2D simplicial complex.", "back": "χ = |V| − |E| + |T| = β₀ − β₁ + β₂ identically by the Euler–Poincaré Formula!", "hint": "Homology ranks refine Euler characteristic per dimension.", "formula_or_smiles": "V - E + T = beta_0 - beta_1 + beta_2"},
    {"id": "top-c36", "unit_id": "top6-tda", "topic": "When Loops Die", "difficulty": "medium", "card_type": "intuition", "front": "Why does raising ε large enough eventually kill every β₁ loop on any bounded finite point cloud?", "back": "Once ε exceeds the point cloud's diameter, every triple forms a triangle (full simplex), filling every cycle into contractible space (β₀=1, β₁=0).", "hint": "Complete simplices are contractible!", "formula_or_smiles": "eps >= diam(X) => beta_0=1, beta_1=0"},
]


def get_full_topology_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "topology",
        "title": "Topology, Differential Geometry & Knot Theory",
        "subtitle": "Euler Characteristic, Gauss–Bonnet Curvature, Geodesic Holonomy, Jones Knot Polynomials & Persistent Homology",
        "units": TOPOLOGY_UNITS,
        "labs": TOPOLOGY_LABS,
        "euler_presets": EULER_PRESETS,
        "holonomy_presets": HOLONOMY_PRESETS,
        "knot_presets": KNOT_PRESETS,
        "tda_presets": TDA_PRESETS,
        "quiz_questions": TOPOLOGY_QUIZ_QUESTIONS,
        "rubric_challenges": TOPOLOGY_RUBRIC_CHALLENGES,
        "srs_cards": TOPOLOGY_SRS_CARDS,
        "landmarks": TOPOLOGY_LANDMARKS,
        "library": TOPOLOGY_LIBRARY,
        "glossary": TOPOLOGY_GLOSSARY,
        "related_videos": TOPOLOGY_RELATED_VIDEOS,
    }
