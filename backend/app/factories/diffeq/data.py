"""Curriculum units, guided labs, quiz, rubrics, atlas, glossary & 24 SRS cards for Differential Equations & Chaos."""

from __future__ import annotations

from typing import Any

DIFFEQ_UNITS: list[dict[str, Any]] = [
    {
        "id": "diffeq1-flows",
        "code": "Unit 1",
        "title": "Direction Fields, Exponential Laws & 1D Equilibria",
        "subtitle": "Reading Slope Rules Visually Without Closed-Form Guesswork",
        "duration_min": 20,
        "accent": "#f97316",
        "description": "Translate any rate equation dx/dt = f(x) directly into flow arrows along the number line—instantly separating stable sinks, unstable sources, and logistic carrying capacity.",
        "key_concepts": ["Slope Fields", "Equilibrium f(x*) = 0", "Stable Sink vs Unstable Source", "Logistic K Carrying Capacity", "Half-Life & RC Decay"],
    },
    {
        "id": "diffeq2-phase",
        "code": "Unit 2",
        "title": "2D Phase Portraits, Eigenvalues & the Trace-Determinant Plane",
        "subtitle": "Damped Springs, Spiral Attractors, Centers & Saddle Points",
        "duration_min": 24,
        "accent": "#fb923c",
        "description": "See why a single 2×2 matrix signature (τ = Tr A, Δ = Det A, Δ = τ²/4 parabola) classifies every oscillation, exponential snap, and saddle threshold in physics and circuits.",
        "key_concepts": ["Phase Space (x, v)", "Eigenvalue Real vs Complex", "Trace-Determinant Parabola", "Under vs Critically Damped", "Saddle Manifolds"],
    },
    {
        "id": "diffeq3-coupled",
        "code": "Unit 3",
        "title": "Coupled Nonlinear Loops: SIR Epidemics & Lotka-Volterra",
        "subtitle": "Herd Immunity R₀ = β/γ, Nullclines & Predator-Prey Cycles",
        "duration_min": 24,
        "accent": "#10b981",
        "description": "Watch coupled populations surge, peak, and cycle: derive why herd immunity stops transmission at 1 − 1/R₀ and why hunting predators can counterintuitively boost prey averages.",
        "key_concepts": ["SIR Compartments", "R₀ = β/γ & R_eff", "Herd Threshold 1 − 1/R₀", "Lotka-Volterra Cycles", "Volterra Harvesting Paradox"],
    },
    {
        "id": "diffeq4-bifurcations",
        "code": "Unit 4",
        "title": "Tipping Points, Saddle-Nodes, Pitchforks & Hysteresis",
        "subtitle": "When Smooth Parameter Drift Triggers Sudden Catastrophic Jumps",
        "duration_min": 22,
        "accent": "#eab308",
        "description": "Track fixed-point collisions as external parameters cross critical thresholds—explaining lake eutrophication collapses, power-grid blackouts, and biological toggle switches.",
        "key_concepts": ["Saddle-Node Collision", "Transcritical Exchange", "Pitchfork Symmetry Breaking", "Hopf Oscillation Birth", "Hysteresis Memory Loop"],
    },
    {
        "id": "diffeq5-chaos",
        "code": "Unit 5",
        "title": "Period-Doubling Cascades, Feigenbaum & the Lorenz Butterfly",
        "subtitle": "Deterministic Equations That Still Defy Long-Term Weather Forecasts",
        "duration_min": 24,
        "accent": "#ec4899",
        "description": "March from period-1 equilibrium through 2-cycles and 4-cycles into deterministic chaos (r > 3.57)—seeing Feigenbaum's 4.669 constant and Lorenz's two-lobe strange attractor.",
        "key_concepts": ["Logistic Map rx(1−x)", "Period-Doubling Cascade", "Feigenbaum δ ≈ 4.669", "Lyapunov Exponent λ > 0", "Lorenz Strange Attractor"],
    },
    {
        "id": "diffeq6-emergence",
        "code": "Unit 6",
        "title": "Complex Systems, Synchronization & Power-Law Cascades",
        "subtitle": "Kuramoto Oscillators, Self-Organized Criticality & Diffusion-Reaction",
        "duration_min": 22,
        "accent": "#38bdf8",
        "description": "Connect local differential coupling across large networks: heart pacemaker cells locking phase (Kuramoto), forest-fire power laws, and Turing reaction-diffusion zebra stripes.",
        "key_concepts": ["Kuramoto Phase Lock", "Scale-Free Cascades", "Turing Pattern Instability", "Poincaré-Bendixson Bound", "Forecasting Horizon τ_λ"],
    },
]

DIFFEQ_LABS: list[dict[str, Any]] = [
    {
        "id": "diffeqlab-1-phase",
        "unit_id": "diffeq2-phase",
        "title": "Lab 1 · Sweep the Trace-Determinant Parabola (Spiral → Critical → Saddle)",
        "difficulty": "Foundational",
        "duration_min": 10,
        "goal": "See complex eigenvalues create spirals while negative stiffness flips trajectories into an unstable saddle.",
        "steps": [
            {"id": "de1-s1", "title": "Watch Underdamped Spiral Converge", "instruction": "Open Phase Portrait Lab with Underdamped preset (c = 0.4, k = 2.0).", "intuition": "Complex conjugate eigenvalues with negative real part force trajectories to orbit clockwise while spiraling smoothly inward toward rest.", "takeaway": "τ < 0 and τ² − 4Δ < 0 universally produces a decaying spiral.", "action": {"tab": "phase-lab", "preset": "underdamped"}},
            {"id": "de1-s2", "title": "Remove Friction to Create a Neutral Center", "instruction": "Select Neutral Center (c = 0.0, k = 2.0) and inspect Trace = 0.", "intuition": "Pure imaginary eigenvalues (±i√2) neither grow nor decay—conserving total energy around closed concentric ellipses.", "takeaway": "Zero trace sits right on the knife-edge boundary between damping and explosion.", "action": {"tab": "phase-lab", "preset": "center"}},
            {"id": "de1-s3", "title": "Invert Stiffness into an Unstable Saddle", "instruction": "Select Saddle Point (k = −1.6 < 0) so Determinant Δ turns negative.", "intuition": "One positive and one negative real eigenvalue pull states inward along the stable eigenvector before catapulting them away along the unstable axis.", "takeaway": "Whenever Determinant Δ < 0, equilibrium is ALWAYS a saddle point.", "action": {"tab": "phase-lab", "preset": "saddle"}},
        ],
    },
    {
        "id": "diffeqlab-2-sir",
        "unit_id": "diffeq3-coupled",
        "title": "Lab 2 · Flatten the SIR Curve & Find Herd Immunity Thresholds",
        "difficulty": "Core",
        "duration_min": 10,
        "goal": "Compute R₀ = β/γ and raise vaccination past 1 − 1/R₀ to halt exponential spread before outbreak takeoff.",
        "steps": [
            {"id": "de2-s1", "title": "Run Unmitigated R₀ = 3.0 Outbreak", "instruction": "Open Coupled Systems Lab (SIR mode) with β = 0.45, γ = 0.15, Vaccination = 0%.", "intuition": "Notice the epidemic does NOT infect 100% of people—infections peak cleanly the exact day S(t) drops to 1/R₀ = 33.3% (when R_eff crosses 1.0)!", "takeaway": "Peak infection coincides with R_eff = 1, not zero susceptibles.", "action": {"tab": "coupled-lab", "coupledMode": "sir", "beta": 0.45, "gamma": 0.15, "vaccinationPct": 0}},
            {"id": "de2-s2", "title": "Cross Herd Immunity (Vaccination = 70%)", "instruction": "Slide Initial Vaccination to 70% (> 66.7% = 1 − 1/3).", "intuition": "Pre-immunizing past 1 − 1/R₀ pushes starting R_eff below 1.0 so every case replaces itself with <1 new infection immediately.", "takeaway": "Higher R₀ pathogens require dramatically higher vaccine coverage to block transmission.", "action": {"tab": "coupled-lab", "coupledMode": "sir", "beta": 0.45, "gamma": 0.15, "vaccinationPct": 70}},
            {"id": "de2-s3", "title": "Switch to Lotka-Volterra Predator-Prey Cycles", "instruction": "Toggle Coupled Lab to Lotka-Volterra mode and compare prey peak vs predator peak.", "intuition": "Because predators reproduce only after eating prey, predator booms lag prey booms by a quarter cycle around closed orbits.", "takeaway": "Non-linear biological feedbacks oscillate persistently without external seasonal forcing.", "action": {"tab": "coupled-lab", "coupledMode": "lotka"}},
        ],
    },
    {
        "id": "diffeqlab-3-chaos",
        "unit_id": "diffeq5-chaos",
        "title": "Lab 3 · March Into Logistic Period-Doubling & Lorenz Butterfly Divergence",
        "difficulty": "Core",
        "duration_min": 11,
        "goal": "Watch λ flip positive past r = 3.57 and see ε = 0.0001 separate twins completely inside Lorenz chaos.",
        "steps": [
            {"id": "de3-s1", "title": "Inspect Period-2 Cycle (r = 3.25)", "instruction": "Open Chaos Lab in Logistic Map mode at r = 3.25.", "intuition": "Above r = 3.0, the single stable equilibrium turns unstable and splits into a crisp alternating two-point cycle (Lyapunov λ < 0).", "takeaway": "Simple nonlinear difference equations generate endless rhythmic structure.", "action": {"tab": "chaos-lab", "chaosMode": "logistic", "r": 3.25}},
            {"id": "de3-s2", "title": "Cross Into Deterministic Chaos (r = 3.85)", "instruction": "Push r to 3.85 and watch Twin B (offset by 0.0001) tear away inside ~15 iterations!", "intuition": "Even though x_{n+1} = r x_n (1 − x_n) contains ZERO randomness, positive Lyapunov stretching amplifies tiny rounding errors exponentially.", "takeaway": "Chaos means extreme sensitivity to initial state, not true randomness.", "action": {"tab": "chaos-lab", "chaosMode": "logistic", "r": 3.85}},
            {"id": "de3-s3", "title": "Fly the 3D Lorenz Strange Attractor", "instruction": "Switch Chaos Lab to Lorenz Attractor (ρ = 28.0) and inspect twin divergence.", "intuition": "Continuous 3D chaos stretches trajectories apart exponentially along the two butterfly wings while bounding them globally within zero-volume attractors.", "takeaway": "3D phase space is the minimum continuous dimension permitting chaos (Poincaré-Bendixson forbids it in 2D!).", "action": {"tab": "chaos-lab", "chaosMode": "lorenz", "rho": 28.0}},
        ],
    },
    {
        "id": "diffeqlab-4-synthesis",
        "unit_id": "diffeq6-emergence",
        "title": "Lab 4 · Synthesize Attractors, Bifurcations & Complex Networks",
        "difficulty": "Core",
        "duration_min": 8,
        "goal": "Test differential invariants, hysteresis loops, and emergence diagnostics in Proving Grounds.",
        "steps": [
            {"id": "de4-s1", "title": "Complete Dynamical Systems Quiz", "instruction": "Answer Units 1–6 questions inside Proving Grounds.", "intuition": "Connecting local Jacobian signs with global phase constraints turns nonlinear systems legible.", "takeaway": "Always check Equilibrium -> Eigenvalues -> Bifurcations -> Global bounds.", "action": {"tab": "drills", "unitId": "diffeq5-chaos"}},
        ],
    },
]

DIFFEQ_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {"id": "de-q01", "unit_id": "diffeq1-flows", "question": "In the 1D logistic growth model dN/dt = rN(1 − N/K), at what population size N is the absolute growth rate (dN/dt) FASTEST?", "options": ["Near N = 0", "Exactly at half carrying capacity N = K/2 (inflection point)", "At N = K", "At N = 2K"], "correct_index": 1, "explanation": "dN/dt = rN − (r/K)N² is a downward parabola peaking cleanly halfway at N = K/2."},
    {"id": "de-q02", "unit_id": "diffeq1-flows", "question": "For a 1D flow dx/dt = f(x) near an equilibrium f(x*) = 0, what guarantees x* is locally ASYMPTOTICALLY STABLE?", "options": ["f'(x*) > 0", "f'(x*) < 0 (slope crosses zero downward so perturbations push backward)", "f'(x*) = 0", "f(x) -> ∞"], "correct_index": 1, "explanation": "When f'(x*) < 0, displacements right (x > x*) yield dx/dt < 0 pulling back left, and displacements left yield dx/dt > 0 pulling right."},
    {"id": "de-q03", "unit_id": "diffeq2-phase", "question": "On the 2D Trace-Determinant classification plane for linear system x' = Ax, whenever Determinant Δ = det(A) < 0, what type of fixed point MUST occur?", "options": ["Stable Spiral", "Unstable Saddle Point (one positive & one negative real eigenvalue)", "Neutral Center", "Critically Damped Node"], "correct_index": 1, "explanation": "Since Δ = λ₁λ₂ < 0, eigenvalues must be real with opposite signs—forcing attraction along one eigendirection and repulsion along the other."},
    {"id": "de-q04", "unit_id": "diffeq2-phase", "question": "What matrix eigenvalue signature produces an underdamped inward spiral oscillation (e.g., damped pendulum or RLC decay)?", "options": ["Real positive eigenvalues", "Complex conjugate eigenvalues a ± bi with negative real part a < 0 (Trace τ < 0, τ² − 4Δ < 0)", "Pure zero trace τ = 0 with Δ < 0", "Equal positive eigenvalues"], "correct_index": 1, "explanation": "The imaginary ±bi part spins orbits circularly while e^(at) with a < 0 shrinks amplitude exponentially inward."},
    {"id": "de-q05", "unit_id": "diffeq3-coupled", "question": "During an unmitigated SIR epidemic with R₀ = 4.0, what minimum population percentage must be immune (via vaccine or prior recovery) to reach herd immunity so R_eff <= 1?", "options": ["25%", "50%", "75% (1 − 1/R₀ = 1 − 1/4 = 0.75)", "95%"], "correct_index": 2, "explanation": "New infections shrink once R_eff = R₀·S <= 1, meaning susceptible fraction S <= 1/R₀ = 25%, so immune fraction >= 75%."},
    {"id": "de-q06", "unit_id": "diffeq3-coupled", "question": "In the Lotka-Volterra predator-prey model, why does broad indiscriminate pesticide spraying (increasing death rate equally for both prey & predator) counterintuitively INCREASE average pest prey numbers?", "options": ["Prey multiply faster on poison", "At coexistence equilibrium Prey* = γ/δ, raising predator mortality γ lifts the equilibrium prey density needed to sustain predators!", "Predators switch to plants", "Prey become immune immediately"], "correct_index": 1, "explanation": "Volterra's Principle: dY/dt = (δX − γ)Y = 0 pins mean prey X* = γ/δ; hurting predators (↑γ) relaxes top-down control cleanly!"},
    {"id": "de-q07", "unit_id": "diffeq4-bifurcations", "question": "What happens at a Saddle-Node Bifurcation as parameter μ crosses μ_c?", "options": ["A stable spiral becomes a chaotic butterfly", "A stable fixed point and an unstable saddle collide cleanly and annihilate each other ('blue-sky disappearance')", "Period doubles infinitely instantly", "Determinant jumps to zero permanently"], "correct_index": 1, "explanation": "In canonical x' = r + x², two equilibria for r < 0 merge at r = 0 and vanish for r > 0—the signature mechanism behind tipping-point collapses."},
    {"id": "de-q08", "unit_id": "diffeq4-bifurcations", "question": "Why does Hysteresis prevent a collapsed coral reef or eutrophic lake from snapping back immediately even if nutrient pollution drops back to its original pre-crash level?", "options": ["Math breaks down permanently", "Bistable alternative attractors separated by an unstable threshold mean reversing past the collapse cliff requires pushing far lower back to the second fold bifurcation!", "Temperature rises indefinitely", "Conservation of energy forbids return"], "correct_index": 1, "explanation": "Two coexisting stable branches create path-dependent memory: once tipped onto the degraded branch, restoring parameters halfway leaves the system trapped there."},
    {"id": "de-q09", "unit_id": "diffeq5-chaos", "question": "Why does deterministic chaos NEVER occur in any continuous 2D autonomous ODE plane dx/dt = f(x, y), dy/dt = g(x, y)?", "options": ["Computers run out of precision", "No-crossing uniqueness in 2D forces bounded orbits either to converge to fixed points or closed limit cycles (Poincaré-Bendixson Theorem!)", "Two variables always linearize", "Determinants vanish in 2D"], "correct_index": 1, "explanation": "Trajectories cannot cross themselves in phase space; in 2D a closed loop partitions inside/outside permanently, whereas 3D (Lorenz) lets sheets fold and weave!"},
    {"id": "de-q10", "unit_id": "diffeq5-chaos", "question": "What does a positive maximal Lyapunov exponent λ > 0 tell us practically about forecasting a chaotic weather or fluid system?", "options": ["Average climate statistics cannot exist", "Nearby measurement errors ε grow exponentially (~ε e^(λt)), imposing a sharp predictability time horizon ~ (1/λ) ln(Δ/ε)", "Long-term evolution obeys quantum uncertainty", "Fixed points remain globally attracting"], "correct_index": 1, "explanation": "Because error magnifies exponentially, improving sensors 10× only buys one additive constant chunk (ln 10 / λ) of extra reliable forecast lead time!"},
    {"id": "de-q11", "unit_id": "diffeq6-emergence", "question": "Why do discrete-time population maps like x_{n+1} = r x_n (1 − x_n) exhibit chaos in just 1 variable even though continuous 1D ODEs cannot?", "options": ["Discrete steps overshoot equilibria without sliding smoothly through intermediate values, allowing trajectories to fold over themselves!", "Integers are discontinuous", "Continuous ODEs ignore nonlinearity", "Feigenbaum constant requires complex numbers"], "correct_index": 0, "explanation": "Discrete maps leap over fixed points cleanly instead of being pinned by continuous intermediate-value monotonicity."},
    {"id": "de-q12", "unit_id": "diffeq6-emergence", "question": "In the Kuramoto model of coupled biological clocks (fireflies or heart sinoatrial cells), what triggers sudden spontaneous macroscopic synchrony?", "options": ["Zero variation in natural speeds", "Coupling strength K crosses a critical threshold K_c exceeding frequency spread, locking phases onto a collective rhythm!", "Random noise forces alignment", "Only central master-clock wiring works"], "correct_index": 1, "explanation": "Above critical coupling K_c, mutual phase pulling overcomes individual frequency spread via a supercritical phase transition."},
]

DIFFEQ_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {"id": "de-rub-1", "unit_id": "diffeq2-phase", "topic": "Trace-Determinant Signatures Across Physics & Circuits", "prompt": "Explain how Trace τ and Determinant Δ classify a damped mechanical oscillator (or RLC circuit) into Underdamped Spiral, Critically Damped Node, Overdamped Node, and Saddle Point.", "rubric_criteria": ["Identifies Δ = det(A) < 0 as guaranteed opposite-sign real eigenvalues (Saddle Point)", "Shows τ < 0 stabilizes dynamics while discriminant τ² − 4Δ decides complex spirals (< 0) vs real non-oscillating nodes (> 0)", "Explains Critical Damping (τ² = 4Δ) as fastest non-overshooting return to equilibrium"], "model_answer": "For linear 2D systems x' = Ax, Δ = λ₁λ₂ and τ = λ₁ + λ₂ govern all phase geometry. If Δ < 0, opposite-sign real eigenvalues always yield an unstable Saddle Point. For Δ > 0 and τ < 0, trajectories decay toward rest: complex roots (τ² < 4Δ) wind inward as an underdamped spiral, real roots (τ² > 4Δ) decay without ringing (overdamped), and the parabola boundary τ² = 4Δ delivers fastest non-oscillating critically damped settling."},
    {"id": "de-rub-2", "unit_id": "diffeq3-coupled", "topic": "Herd Immunity R₀ Threshold vs Outbreak Peak", "prompt": "Using the SIR differential equations, prove mathematically why an epidemic peaks BEFORE everyone gets sick—and derive the exact Herd Immunity vaccination threshold 1 − 1/R₀.", "rubric_criteria": ["Writes dI/dt = βSI − γI = γI(R₀S − 1)", "Shows dI/dt flips from positive to negative exactly when S drops below 1/R₀", "Concludes pre-immunizing fraction 1 − 1/R₀ guarantees dI/dt < 0 at t = 0 so no wave grows"], "model_answer": "From dI/dt = I(βS − γ) = γI((β/γ)S − 1) = γI(R₀S − 1), infections grow ONLY while R_eff = R₀S > 1. As soon as susceptible fraction S drops below 1/R₀ (either via infection or vaccination), dI/dt turns negative cleanly and the wave peaks and recedes—proving 1 − 1/R₀ immune fraction prevents epidemic growth."},
    {"id": "de-rub-3", "unit_id": "diffeq5-chaos", "topic": "Deterministic Chaos vs Randomness & Forecast Horizons", "prompt": "Why did Edward Lorenz prove weather forecasting hits an unavoidable ~2-week barrier even with deterministic Navier-Stokes equations and supercomputers? Contrast chaos with stochastic noise.", "rubric_criteria": ["Distinguishes deterministic equations (zero random terms, unique trajectory from exact x₀) from stochastic processes", "Explains positive Lyapunov exponent λ > 0 multiplying infinitesimal sensor uncertainty ε exponentially (~ε e^(λt))", "Notes bounded folding inside a strange attractor keeps global climate patterns predictable while ruining exact pointwise forecasts"], "model_answer": "Lorenz's 3-ODE system is 100% deterministic—identical inputs reproduce identical outputs forever. Yet positive Lyapunov stretching (λ > 0) doubles initial sensor uncertainty every few days while dissipation folds stretched sheets back onto a bounded butterfly attractor. Thus shrinking sensor error 1,000× adds only logarithmic lead time before point forecasts lose skill, even while statistical climate averages remain well-defined."},
    {"id": "de-rub-4", "unit_id": "diffeq4-bifurcations", "topic": "Volterra's Paradox & Tipping-Point Hysteresis", "prompt": "Explain why broad-spectrum spraying raises pest equilibrium (Volterra's Principle) and why ecological hysteresis traps degraded ecosystems after crossing a fold bifurcation.", "rubric_criteria": ["Derives predator nullcline X* = γ/δ showing higher mortality γ lifts prey equilibrium density", "Defines bistability between two stable equilibria separated by an unstable saddle ridge", "Explains why reversing stress marginally back past the crash fails to recover the healthy state until reaching the lower recovery fold"], "model_answer": "In Lotka-Volterra, predator growth vanishes at X* = γ/δ, meaning higher general death γ raises the equilibrium prey density predators need to break even—boosting surviving pests. More broadly, nonlinear positive feedbacks create S-shaped hysteresis folds: once pushed over a saddle-node cliff into a degraded attractor, pulling pollution back slightly leaves the system stuck there until stress crosses a far lower recovery threshold."},
]

DIFFEQ_SRS_CARDS: list[dict[str, str]] = [
    {"id": "diffeq-srs-01", "unit_id": "diffeq1-flows", "topic": "Logistic Inflection Peak", "difficulty": "easy", "card_type": "Concept", "front": "In dN/dt = rN(1 − N/K), at what population N does total growth speed dN/dt peak?", "back": "At N = K / 2 (half carrying capacity)—maximizing sustainable fishery/forestry harvest yield!", "hint": "Midway between 0 and K", "formula_or_smiles": "max(dN/dt) at N = K/2"},
    {"id": "diffeq-srs-02", "unit_id": "diffeq1-flows", "topic": "1D Stability Derivative Test", "difficulty": "easy", "card_type": "Rule", "front": "Given dx/dt = f(x) and equilibrium f(x*) = 0, what sign of f'(x*) makes x* linearly stable?", "back": "f'(x*) < 0 (downward crossing: x > x* pushes left, x < x* pushes right toward x*).", "hint": "Negative slope restores back", "formula_or_smiles": "f'(x*) < 0 -> Sink"},
    {"id": "diffeq-srs-03", "unit_id": "diffeq1-flows", "topic": "Exponential Time Constant τ", "difficulty": "easy", "card_type": "Formula", "front": "For dx/dt = −x/τ, what percentage decays in 1τ vs how does half-life t₁/₂ relate to τ?", "back": "In 1τ it drops to 1/e ≈ 36.8% (63.2% decayed). Half-life t₁/₂ = τ ln(2) ≈ 0.693 τ.", "hint": "1/e ≈ 0.368", "formula_or_smiles": "t_1/2 = τ ln(2)"},
    {"id": "diffeq-srs-04", "unit_id": "diffeq1-flows", "topic": "Separation of Variables Guard", "difficulty": "medium", "card_type": "Rule", "front": "When solving dy/dx = g(x)h(y) by dividing by h(y), what solutions can you accidentally lose?", "back": "Constant equilibrium solutions where h(y*) = 0! Always check zeros of h(y) separately.", "hint": "Don't divide by zero silently", "formula_or_smiles": "Check h(y*) = 0 roots"},
    {"id": "diffeq-srs-05", "unit_id": "diffeq2-phase", "topic": "Saddle Condition Δ < 0", "difficulty": "easy", "card_type": "Formula", "front": "On the 2D Trace-Determinant diagram, what instant matrix invariant guarantees an equilibrium is a Saddle Point?", "back": "Determinant Δ = det(A) < 0 (guarantees one positive and one negative real eigenvalue regardless of Trace τ!).", "hint": "Product λ₁λ₂ < 0", "formula_or_smiles": "det(A) < 0 => Saddle"},
    {"id": "diffeq-srs-06", "unit_id": "diffeq2-phase", "topic": "Spiral vs Node Boundary", "difficulty": "medium", "card_type": "Formula", "front": "Write the parabola separating Oscillating Spirals from Pure Exponential Nodes in Trace-Determinant space.", "back": "Discriminant τ² − 4Δ = 0 (i.e. Δ = τ² / 4): above the parabola trajectories spiral (complex eigenvalues); below they move along real eigen-axes.", "hint": "Under the square root", "formula_or_smiles": "τ² - 4Δ < 0 => Spiral"},
    {"id": "diffeq-srs-07", "unit_id": "diffeq2-phase", "topic": "Critical Damping Advantage", "difficulty": "easy", "card_type": "Concept", "front": "Why do vehicle shocks & screen doors target Critical Damping (τ² = 4Δ) over Overdamping or Underdamping?", "back": "Critical damping returns the system to rest in the MINIMUM possible time without bouncing/ringing past equilibrium.", "hint": "Fastest return, zero bounce", "formula_or_smiles": "c = 2√(mk) (Critical)"},
    {"id": "diffeq-srs-08", "unit_id": "diffeq2-phase", "topic": "Linearization via Jacobian", "difficulty": "medium", "card_type": "Concept", "front": "How do you classify fixed points of a NONLINEAR 2D system (dx/dt = f, dy/dt = g) near (x*, y*)?", "back": "Compute the Jacobian matrix of partial derivatives J(x*, y*) — Hartman-Grobman guarantees linear phase equivalence whenever no eigenvalue has Re(λ) = 0.", "hint": "Partial derivative matrix at rest point", "formula_or_smiles": "J = [[∂f/∂x, ∂f/∂y], [∂g/∂x, ∂g/∂y]]"},
    {"id": "diffeq-srs-09", "unit_id": "diffeq3-coupled", "topic": "SIR Herd Immunity Formula", "difficulty": "easy", "card_type": "Formula", "front": "For an SIR pathogen with basic reproduction number R₀ = β/γ > 1, state the Herd Immunity fraction needed to hold R_eff <= 1.", "back": "Herd Immunity Threshold = 1 − 1 / R₀ (e.g., R₀ = 4 -> 75% immune; R₀ = 15 measles -> 93.3%).", "hint": "Susceptible <= 1 / R₀", "formula_or_smiles": "HIT = 1 - 1 / R₀"},
    {"id": "diffeq-srs-10", "unit_id": "diffeq3-coupled", "topic": "Why SIR Waves Peak Early", "difficulty": "medium", "card_type": "Concept", "front": "In an unmitigated SIR outbreak, why does infection prevalence I(t) peak cleanly BEFORE S(t) drops to zero?", "back": "dI/dt = I(βS − γ) flips negative the exact instant susceptible fraction falls below S = 1 / R₀ (when each case averages <1 secondary spread).", "hint": "R_eff crosses 1.0", "formula_or_smiles": "Peak when S(t) = γ / β = 1 / R₀"},
    {"id": "diffeq-srs-11", "unit_id": "diffeq3-coupled", "topic": "Lotka-Volterra Equilibria", "difficulty": "medium", "card_type": "Formula", "front": "In Prey' = αX − βXY and Pred' = δXY − γY, what controls the average Prey density X* vs Predator density Y*?", "back": "Prey equilibrium X* = γ / δ (predator death/efficiency ratio); Predator equilibrium Y* = α / β! Prey birth α feeds PREDATORS, not long-run prey!", "hint": "Swap which rates control whom", "formula_or_smiles": "X* = γ/δ,  Y* = α/β"},
    {"id": "diffeq-srs-12", "unit_id": "diffeq3-coupled", "topic": "Nullcline Geometry", "difficulty": "easy", "card_type": "Concept", "front": "What happens whenever a 2D trajectory crosses the x-nullcline (dx/dt = 0) vs y-nullcline (dy/dt = 0)?", "back": "Crossing the x-nullcline moves strictly VERTICALLY (dx/dt = 0); crossing the y-nullcline moves strictly HORIZONTALLY. Nullcline intersections are equilibria!", "hint": "Vertical vs Horizontal tangents", "formula_or_smiles": "f=0 (Vert) ∩ g=0 (Horiz) = Fixed Pt"},
    {"id": "diffeq-srs-13", "unit_id": "diffeq4-bifurcations", "topic": "Saddle-Node Collision", "difficulty": "medium", "card_type": "Concept", "front": "What classic mechanism creates and destroys equilibria in pairs inside x' = r + x²?", "back": "A Saddle-Node (Fold) Bifurcation: at r = 0 a stable sink and unstable source collide and vanish completely for r > 0.", "hint": "Out of the blue / crash", "formula_or_smiles": "x' = r + x²"},
    {"id": "diffeq-srs-14", "unit_id": "diffeq4-bifurcations", "topic": "Pitchfork Symmetry Break", "difficulty": "medium", "card_type": "Concept", "front": "Describe a Supercritical Pitchfork Bifurcation (x' = rx − x³) seen in cooling ferromagnets or toggle switches.", "back": "As r crosses 0, the symmetric center x* = 0 loses stability and splits cleanly into TWO mirrored stable branches x* = ±√r.", "hint": "One prong forks into two", "formula_or_smiles": "x' = r x - x³"},
    {"id": "diffeq-srs-15", "unit_id": "diffeq4-bifurcations", "topic": "Hopf Oscillation Birth", "difficulty": "medium", "card_type": "Concept", "front": "What eigenvalue transition triggers a Hopf Bifurcation (spontaneous self-sustained limit cycles like heartbeats or Belousov reactions)?", "back": "A complex conjugate pair λ = a(μ) ± ib crosses the imaginary axis from left (a < 0 decaying spiral) to right (a > 0 growing spiral onto a stable closed loop).", "hint": "Spiral flips stability", "formula_or_smiles": "Re(λ): - -> + => Limit Cycle"},
    {"id": "diffeq-srs-16", "unit_id": "diffeq4-bifurcations", "topic": "Hysteresis Memory Loop", "difficulty": "easy", "card_type": "Concept", "front": "Why does hysteresis mean two identical parameter settings can yield completely different system states?", "back": "Because past history determines which basin of attraction (upper healthy vs lower collapsed branch) the system currently sits inside!", "hint": "Path-dependent memory", "formula_or_smiles": "Bistable Fold Loop"},
    {"id": "diffeq-srs-17", "unit_id": "diffeq5-chaos", "topic": "Poincaré-Bendixson 3D Rule", "difficulty": "medium", "card_type": "Rule", "front": "What is the minimum dimension N required for a continuous smooth autonomous ODE system to display Chaos, and why?", "back": "N = 3! By Poincaré-Bendixson, unique non-crossing trajectories on a 2D plane can only approach fixed points or closed cycles—never folded strange attractors.", "hint": "Lorenz needed X, Y, Z", "formula_or_smiles": "Min Continuous Chaos Dim = 3"},
    {"id": "diffeq-srs-18", "unit_id": "diffeq5-chaos", "topic": "Lyapunov Divergence Law", "difficulty": "medium", "card_type": "Formula", "front": "How do two nearby states separated by δ₀ evolve inside a chaotic attractor with largest Lyapunov exponent λ > 0?", "back": "|δ(t)| ≈ δ₀ · e^(λt) initially—making forecast horizon scale only logarithmically τ ~ (1/λ) ln(tol / δ₀) when measurements improve.", "hint": "Exponential early error growth", "formula_or_smiles": "δ(t) ≈ δ₀ e^(λt)"},
    {"id": "diffeq-srs-19", "unit_id": "diffeq5-chaos", "topic": "Feigenbaum Universality δ", "difficulty": "hard", "card_type": "Constant", "front": "What is Mitchell Feigenbaum's universal constant δ ≈ 4.669201... across unimodal period-doubling systems?", "back": "The limiting geometric shrinkage ratio between successive period-doubling parameter intervals (r_n − r_{n-1})/(r_{n+1} − r_n) — identical across biology, electronics & fluid taps!", "hint": "Universal route-to-chaos scaling", "formula_or_smiles": "δ = lim Δr_n / Δr_{n+1} ≈ 4.669"},
    {"id": "diffeq-srs-20", "unit_id": "diffeq5-chaos", "topic": "Chaos vs Randomness", "difficulty": "easy", "card_type": "Distinction", "front": "Contrast 'Deterministic Chaos' from true stochastic randomness.", "back": "Chaos obeys exact deterministic rules (no noise terms) with short-term trajectory predictability and structured strange attractors, yet blows up tiny measurement errors.", "hint": "Zero dice rolls inside x_{n+1}", "formula_or_smiles": "Deterministic Rule + λ > 0"},
    {"id": "diffeq-srs-21", "unit_id": "diffeq6-emergence", "topic": "Kuramoto Synchronization", "difficulty": "medium", "card_type": "Complex Systems", "front": "What governs whether heterogeneous oscillators (fireflies, pacemaker heart cells, power turbines) lock phase in Kuramoto's model?", "back": "Competition between spread of natural frequencies ω_i and mutual sine coupling K: once K exceeds K_c, an order parameter r jumps nonzero symmetrically!", "hint": "Coupling K beats diversity spread", "formula_or_smiles": "θ̇_i = ω_i + (K/N) Σ sin(θ_j − θ_i)"},
    {"id": "diffeq-srs-22", "unit_id": "diffeq6-emergence", "topic": "Turing Reaction-Diffusion", "difficulty": "hard", "card_type": "Morphogenesis", "front": "How did Alan Turing prove uniform chemical soup spontaneously patterns into leopard spots and zebra stripes?", "back": "Short-range local autocatalysis (slow-diffusing Activator) paired with fast-diffusing long-range Inhibitor destabilizes spatial uniformity at a fixed Turing wavelength!", "hint": "Diffusion destabilizes, not smooths", "formula_or_smiles": "D_inhibitor >> D_activator"},
    {"id": "diffeq-srs-23", "unit_id": "diffeq6-emergence", "topic": "Strange Attractor Geometry", "difficulty": "medium", "card_type": "Concept", "front": "How can Lorenz trajectories never intersect, stretch apart forever, YET remain confined in finite volume forever?", "back": "Dissipation shrinks 3D phase volume cleanly to ZERO (fractal dimension ~2.06), letting trajectories stretch along unstable axes and fold endlessly onto infinite fractal sheets!", "hint": "Stretch + Fold inside zero volume", "formula_or_smiles": "D_Lorenz ≈ 2.06 (Fractal)"},
    {"id": "diffeq-srs-24", "unit_id": "diffeq6-emergence", "topic": "Self-Organized Criticality", "difficulty": "medium", "card_type": "Complex Systems", "front": "Why do sandpile avalanches, earthquakes (Gutenberg-Richter), and power blackouts follow power-law event sizes instead of Gaussian bell curves?", "back": "Slow stress buildup + fast local threshold relaxation drives systems naturally to a critical self-similar state with no characteristic avalanche scale ('fat tails').", "hint": "Cascades span all scales", "formula_or_smiles": "P(size > s) ∝ s^(-α)"},
]

DIFFEQ_ODE_SYSTEMS: list[dict[str, str]] = [
    {"name": "Damped Harmonic Oscillator", "equation": "m x'' + c x' + k x = 0", "domain": "Physics & RLC Circuits", "signature": "Trace −c/m, Det k/m -> spirals (underdamped), critical node, or overdamped sink."},
    {"name": "SIR Epidemic Compartments", "equation": "S' = −βSI,  I' = βSI − γI,  R' = γI", "domain": "Epidemiology", "signature": "Wave grows iff R_eff = (β/γ)S > 1; Herd immunity = 1 − 1/R₀."},
    {"name": "Lotka–Volterra Predator–Prey", "equation": "X' = αX − βXY,  Y' = δXY − γY", "domain": "Ecology", "signature": "Neutrally closed lagged cycles around (γ/δ, α/β); yields Volterra's pesticide paradox."},
    {"name": "Logistic Discrete Map", "equation": "x_{n+1} = r x_n (1 − x_n)", "domain": "Population & Chaos", "signature": "Fixed point -> Period 2/4/8 cascade (Feigenbaum δ ≈ 4.669) -> Chaos past r ≈ 3.57."},
    {"name": "Lorenz Convective Butterfly", "equation": "x' = σ(y−x), y' = x(ρ−z)−y, z' = xy−βz", "domain": "Fluid / Atmosphere", "signature": "Canonical 3D chaotic strange attractor (D ≈ 2.06) imposing ~2-week weather horizons."},
    {"name": "Kuramoto Coupled Oscillators", "equation": "θ̇_i = ω_i + (K/N) Σ sin(θ_j − θ_i)", "domain": "Heart, Fireflies, Religion 0.1 Hz", "signature": "Sharp synchronization phase transition once coupling K crosses critical K_c."},
]

DIFFEQ_PARADOXES: list[dict[str, str]] = [
    {"title": "Volterra's Predator-Prey Spraying Paradox", "paradox": "Broad pesticide kills pests and predators at equal % rate—so WHY do pest numbers rebound HIGHER on average?", "resolution": "In dY/dt = (δX − γ)Y, predator equilibrium pins Prey* = γ/δ. Boosting predator death rate γ raises the minimum prey abundance required to feed surviving predators!"},
    {"title": "SIR Peak Before Herd Depletion", "paradox": "If R₀ = 3 means each person spreads to 3 others, why doesn't an outbreak stop only when S = 0?", "resolution": "Daily infections stop climbing when R_eff = R₀·S drops to 1 (S = 33.3%)—after that recovery γI beats new cases βSI cleanly."},
    {"title": "Turing Diffusion Creates Structure Instead of Smearing", "paradox": "Diffusion normally flattens dye drops into uniform gray—how can adding diffusion sculpt crisp zebra stripes?", "resolution": "When a fast-diffusing Inhibitor escapes faster than a slow local Activator, local peaks amplify safely inside dark inhibited moats!"},
    {"title": "Better Weather Sensors Buy Barely Weeks", "paradox": "Why doesn't making atmospheric thermometers 1,000× more accurate extend point weather forecasts 1,000× longer?", "resolution": "Chaotic Lyapunov error grows as ε e^(λt): cutting ε by 1,000× extends forecast time t only by (ln 1000)/λ (~a few extra days)!"},
]

DIFFEQ_THINKERS: list[dict[str, str]] = [
    {"id": "poincare", "name": "Henri Poincaré", "era": "1854–1912", "tradition": "Qualitative Phase Geometry", "core_idea": "Realized solving orbits analytically breaks on 3-body gravity—invented phase portraits, limit cycles, and spotted homoclinic chaos tangles."},
    {"id": "lyapunov", "name": "Aleksandr Lyapunov", "era": "1857–1918", "tradition": "Stability & Divergence Exponents", "core_idea": "Built energy-like Lyapunov functions proving stability globally and exponents λ measuring exponential chaos separation."},
    {"id": "volterra", "name": "Vito Volterra", "era": "1860–1940", "tradition": "Mathematical Ecology", "core_idea": "Derived Lotka-Volterra fish cycles to explain why halted WWI Adriatic fishing ironically raised sharks over food fish."},
    {"id": "turing", "name": "Alan Turing", "era": "1912–1954", "tradition": "Morphogenesis PDEs", "core_idea": "Showed reaction-diffusion PDEs break spatial symmetry cleanly to grow spots, stripes, and embryo gradients."},
    {"id": "lorenz", "name": "Edward Lorenz", "era": "1917–2008", "tradition": "Atmospheric Chaos", "core_idea": "Truncated fluid equations into 3 ODEs, discovering sensitive dependence ('Butterfly Effect') and strange attractors when rounding 0.506127 -> 0.506."},
    {"id": "strogatz", "name": "Steven Strogatz", "era": "1959–present", "tradition": "Nonlinear Dynamics & Sync", "core_idea": "Synthesized phase planes, bifurcations, Kuramoto oscillators, and complex-network synchronization for modern science."},
]

DIFFEQ_GLOSSARY: list[dict[str, str]] = [
    {"term": "Phase Portrait", "category": "Dynamical Systems", "intuition": "Geometric map plotting velocity vs position where flow arrows reveal every possible future trajectory at once."},
    {"term": "Trace-Determinant Plane", "category": "Linear Systems", "intuition": "2D lookup chart classifying nodes, saddles (Δ < 0), centers, and spirals (τ² < 4Δ) purely from Tr(A) and Det(A)."},
    {"term": "Herd Immunity (1 − 1/R₀)", "category": "Epidemiology", "intuition": "Immune fraction stopping exponential epidemic growth by knocking effective reproduction number R_eff below 1.0."},
    {"term": "Bifurcation", "category": "Nonlinear Dynamics", "intuition": "Qualitative topological change—fixed points colliding, splitting, or bursting into oscillations—when a parameter crosses a threshold."},
    {"term": "Hysteresis", "category": "Tipping Points", "intuition": "Path-dependent memory where reversing stress fails to restore an ecosystem until crossing a much lower recovery cliff."},
    {"term": "Lyapunov Exponent (λ)", "category": "Chaos Theory", "intuition": "Exponential divergence rate of infinitesimal perturbations; λ > 0 defines true dynamical chaos and forecast horizons."},
    {"term": "Strange Attractor", "category": "Chaos Theory", "intuition": "Zero-volume fractal surface (like Lorenz's two-wing butterfly) trapping chaotic orbits inside endless stretch-and-fold motion."},
    {"term": "Poincaré-Bendixson Theorem", "category": "Topology", "intuition": "Proves smooth 2D planes cannot harbor chaos—forcing continuous chaotic flows to require at least 3 state dimensions."},
]

DIFFEQ_LIBRARY: list[dict[str, str]] = [
    {"title": "Nonlinear Dynamics and Chaos", "author": "Steven H. Strogatz", "category": "Masterpiece Textbook", "why": "The single clearest visual bridge from 1D flows and phase planes up through bifurcations, Lorenz butterflies & sync."},
    {"title": "Differential Equations, Dynamical Systems, and an Introduction to Chaos", "author": "Morris Hirsch, Stephen Smale & Robert Devaney", "category": "Rigorous Core", "why": "Geometric linear algebra + eigenvalues unifying physics, biology & phase topology."},
    {"title": "Chaos: Making a New Science", "author": "James Gleick", "category": "Intellectual History", "why": "Captures Lorenz, Feigenbaum, Mandelbrot & Smale uncovering hidden geometric order inside turbulence."},
    {"title": "Sync: How Order Emerges from Chaos", "author": "Steven H. Strogatz", "category": "Complex Systems", "why": "Follows Kuramoto phase coupling across fireflies, heart pacemakers, Millennium Bridge & superconducting Josephson junctions."},
]


def get_full_diffeq_curriculum() -> dict[str, Any]:
    return {
        "factory_id": "diffeq",
        "title": "Differential Equations, Chaos & Complex Systems",
        "subtitle": "Phase Portraits, Trace-Determinant Bifurcations, SIR / Lotka-Volterra & Lorenz Chaos",
        "units": DIFFEQ_UNITS,
        "labs": DIFFEQ_LABS,
        "quiz_questions": DIFFEQ_QUIZ_QUESTIONS,
        "rubric_challenges": DIFFEQ_RUBRIC_CHALLENGES,
        "srs_cards": DIFFEQ_SRS_CARDS,
        "glossary": DIFFEQ_GLOSSARY,
        "ode_systems": DIFFEQ_ODE_SYSTEMS,
        "paradoxes": DIFFEQ_PARADOXES,
        "thinkers": DIFFEQ_THINKERS,
        "library": DIFFEQ_LIBRARY,
    }
