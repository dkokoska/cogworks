"""Curriculum units, presets, atlas, quiz, rubric challenges & 36 SM-2 cards for Control Theory, Cybernetics & Robotics (control)."""

from __future__ import annotations

from typing import Any

CONTROL_UNITS: list[dict[str, Any]] = [
    {
        "id": "ctl1-feedback",
        "code": "Unit 1",
        "title": "Feedback Loops, Sensors & Cybernetics",
        "subtitle": "Open-Loop Fragility vs Closed-Loop Error Correction, Disturbance Rejection & Wiener Homeostasis",
        "duration_min": 20,
        "accent": "#f59e0b",
        "description": (
            "Contrast fragile open-loop timers with feedback loops that continuously measure error e(t) = r(t) − y(t) "
            "to reject wind gusts, payload drift, and nonlinear disturbances—from James Watt's flyball governor to Norbert Wiener's cybernetics."
        ),
        "key_concepts": [
            "Negative Feedback",
            "Steady-State Error",
            "Disturbance Rejection",
            "Sensor Noise Trade-off",
            "Cybernetics",
        ],
    },
    {
        "id": "ctl2-pid",
        "code": "Unit 2",
        "title": "PID Control & Actuator Saturation",
        "subtitle": "Proportional Spring, Integral Windup Eliminator, Derivative Damper & Derivative-Kick Guard",
        "duration_min": 24,
        "accent": "#fb923c",
        "description": (
            "Sculpt transient rise time, overshoot, and zero-droop precision with Kp, Ki, and Kd—and see how actuator saturation causes dangerous integral windup unless clamped."
        ),
        "key_concepts": [
            "PID Controller",
            "Overshoot & Settling",
            "Integral Windup",
            "Derivative Damping",
            "Inverted Pendulum",
        ],
    },
    {
        "id": "ctl3-splane",
        "code": "Unit 3",
        "title": "s-Plane Poles, Root Locus & Stability Margins",
        "subtitle": "Left-Half-Plane Decay, Gain Margin, Phase Margin, RHP Zeros & Transport Delay Collapse",
        "duration_min": 26,
        "accent": "#eab308",
        "description": (
            "Read closed-loop pole trajectories across the complex s-plane as feedback gain K climbs. Discover why time delay τ rotates Nyquist phase relentlessly toward −180° instability."
        ),
        "key_concepts": [
            "Root Locus",
            "Gain Margin",
            "Phase Margin",
            "Non-Minimum Phase",
            "Delay Margin",
        ],
    },
    {
        "id": "ctl4-state-lqr",
        "code": "Unit 4",
        "title": "State Space, Controllability & LQR Optimal Control",
        "subtitle": "Matrices ẋ = Ax + Bu, Observability, Algebraic Riccati Equation & Q vs R Energy Cost",
        "duration_min": 24,
        "accent": "#10b981",
        "description": (
            "Move beyond scalar loops into multi-state vector dynamics. Trade state tracking aggressiveness (Q) against actuator fuel/torque penalties (R) using optimal Linear Quadratic Regulation."
        ),
        "key_concepts": [
            "State-Space Model",
            "Controllability Matrix",
            "LQR Optimal Control",
            "Q vs R Weighting",
            "Bryson's Rule",
        ],
    },
    {
        "id": "ctl5-kalman",
        "code": "Unit 5",
        "title": "Kalman Filter & Optimal Sensor Fusion",
        "subtitle": "Predict–Update Gaussian Beliefs, Process Q vs Measurement R & Covariance Growth Under Dropout",
        "duration_min": 26,
        "accent": "#38bdf8",
        "description": (
            "Fuse fast drifting IMU dynamics with slow noisy GPS fixes into a Bayes-optimal state estimate. Watch the 2σ uncertainty tunnel expand inside GPS tunnels and snap shut on re-lock."
        ),
        "key_concepts": [
            "Kalman Filter",
            "Kalman Gain",
            "Process vs Measurement Noise",
            "Covariance Propagation",
            "Sensor Fusion",
        ],
    },
    {
        "id": "ctl6-robotics",
        "code": "Unit 6",
        "title": "Robot Kinematics, Jacobians & Singularities",
        "subtitle": "Planar 2-Link Inverse Kinematics, Elbow Branches, Jacobian Manipulability & Joint Limits",
        "duration_min": 25,
        "accent": "#a855f7",
        "description": (
            "Map desired (x, y) end-effector coordinates into elbow-up and elbow-down joint angles, and diagnose Jacobian singularities where full arm extension loses Cartesian velocity rank."
        ),
        "key_concepts": [
            "Inverse Kinematics",
            "Jacobian Matrix",
            "Manipulability Ellipsoid",
            "Kinematic Singularity",
            "Workspace Boundary",
        ],
    },
]

PID_PRESETS: list[dict[str, Any]] = [
    {
        "id": "well_damped",
        "label": "Balanced Rocket Hover (Tuned PID)",
        "mode": "hover",
        "kp": 6.0,
        "ki": 2.6,
        "kd": 3.2,
        "anti_windup": True,
        "note": "Strong Kp + Kd damping reaches target quickly while Integral eliminates constant gravity droop cleanly.",
    },
    {
        "id": "p_only_droop",
        "label": "P+D Only (Steady-State Gravity Droop)",
        "mode": "hover",
        "kp": 3.2,
        "ki": 0.0,
        "kd": 1.8,
        "anti_windup": True,
        "note": "With Ki = 0, a constant gravity/load bias forces permanent steady-state droop below the target setpoint.",
    },
    {
        "id": "integral_windup",
        "label": "Saturation & Integral Windup",
        "mode": "hover",
        "kp": 4.0,
        "ki": 4.8,
        "kd": 1.2,
        "anti_windup": False,
        "note": "Disabled anti-windup lets the integrator spool up while thrust hits ceiling limits, causing huge overshoot.",
    },
    {
        "id": "overdamped_sluggish",
        "label": "Heavy Overdamped Crawler",
        "mode": "hover",
        "kp": 1.8,
        "ki": 0.35,
        "kd": 4.6,
        "anti_windup": True,
        "note": "Excessive derivative braking yields zero overshoot at the cost of a slow, sluggish rise time.",
    },
    {
        "id": "pendulum_balance",
        "label": "Inverted Pendulum Upright Balance",
        "mode": "pendulum",
        "kp": 9.5,
        "ki": 1.2,
        "kd": 3.6,
        "anti_windup": True,
        "note": "Open-loop upright pole (+2.5θ) falls exponentially unless feedback spring Kp > 2.5 and damping Kd stabilize it.",
    },
]

LOCUS_PRESETS: list[dict[str, Any]] = [
    {
        "id": "three_pole_breakaway",
        "label": "3-Pole Classic Breakaway (Stable < 48)",
        "plant_id": "three_pole_breakaway",
        "gain_k": 10.0,
        "delay_s": 0.0,
        "note": "1/[s(s+2)(s+4)] poles meet on the real axis, split vertically, and cross jω into RHP instability at K = 48.",
    },
    {
        "id": "second_order_clean",
        "label": "Overdamped 2-Pole Root Locus",
        "plant_id": "second_order_clean",
        "gain_k": 8.0,
        "delay_s": 0.0,
        "note": "1/[(s+1)(s+3)] always stays inside LHP for all K > 0: gain only trades faster response for lower damping ratio ζ.",
    },
    {
        "id": "lead_compensator",
        "label": "Lead-Compensated Locus (Zero Pulls Left)",
        "plant_id": "lead_compensator",
        "gain_k": 18.0,
        "delay_s": 0.0,
        "note": "Adding a finite open-loop zero bends branches leftward away from jω, raising stable bandwidth dramatically.",
    },
    {
        "id": "time_delay_instability",
        "label": "Transport Delay Phase Collapse",
        "plant_id": "time_delay_instability",
        "gain_k": 3.5,
        "delay_s": 0.36,
        "note": "Pure lag τ steals linear phase −ωτ without reducing gain—crushing Phase Margin below 0° until oscillation erupts.",
    },
    {
        "id": "non_minimum_phase",
        "label": "RHP Zero (Non-Minimum Phase Undershoot)",
        "plant_id": "non_minimum_phase",
        "gain_k": 2.2,
        "delay_s": 0.0,
        "note": "Like steering a bicycle initially left to turn right, an RHP zero drags one pole straight into RHP for K ≥ 4.",
    },
]

KALMAN_PRESETS: list[dict[str, Any]] = [
    {
        "id": "balanced_fusion",
        "label": "Balanced GPS + IMU Fusion",
        "q_noise": 0.14,
        "r_noise": 1.4,
        "gps_dropout": False,
        "note": "Kalman blends smooth physics predictions with noisy GPS fixes to beat every individual sensor cleanly.",
    },
    {
        "id": "trust_gps",
        "label": "High Process Q (Trust Measurements More)",
        "q_noise": 2.4,
        "r_noise": 0.6,
        "gps_dropout": False,
        "note": "High process noise Q tells the filter dynamics may jump unpredictably, pushing Kalman Gain K closer to 1.",
    },
    {
        "id": "trust_imu",
        "label": "Tiny Process Q (Trust Physics Model)",
        "q_noise": 0.02,
        "r_noise": 2.8,
        "gps_dropout": False,
        "note": "Strong faith in inertia smooths GPS jitter heavily—but reacts more sluggishly if real trajectory bends sharply.",
    },
    {
        "id": "gps_tunnel_dropout",
        "label": "Highway Tunnel GPS Blackout",
        "q_noise": 0.18,
        "r_noise": 1.2,
        "gps_dropout": True,
        "note": "With GPS offline during steps 14–27, uncertainty σ grows along inertia dead-reckoning until satellite lock returns.",
    },
]

ROBOTICS_PRESETS: list[dict[str, Any]] = [
    {
        "id": "agile_reach",
        "label": "Mid-Workspace Agile Reach",
        "target_x": 1.15,
        "target_y": 0.85,
        "elbow_up": True,
        "q_weight": 12.0,
        "r_weight": 1.0,
        "note": "Bent elbow (~70°) keeps Jacobian manipulability high so small motor torques steer in all Cartesian directions.",
    },
    {
        "id": "singular_stretch",
        "label": "Near-Singularity Full Arm Extension",
        "target_x": 1.835,
        "target_y": 0.05,
        "elbow_up": True,
        "q_weight": 10.0,
        "r_weight": 1.0,
        "note": "Stretching near r ≈ L1 + L2 collapses sin(θ2) → 0, flattening the Jacobian ellipse so radial motion stalls.",
    },
    {
        "id": "energy_saver_lqr",
        "label": "High-R Fuel-Saving LQR Cruise",
        "target_x": 0.9,
        "target_y": 1.1,
        "elbow_up": False,
        "q_weight": 2.0,
        "r_weight": 5.0,
        "note": "Penalizing actuator effort R heavily buys gentle low-torque trajectories with relaxed settling time.",
    },
    {
        "id": "aggressive_lqr",
        "label": "High-Q Precision LQR Snap",
        "target_x": 1.0,
        "target_y": -0.75,
        "elbow_up": False,
        "q_weight": 45.0,
        "r_weight": 0.5,
        "note": "Maximizing error penalty Q/R stiffens state-feedback gains while preserving optimal √2/2 Butterworth damping.",
    },
]

CONTROL_LABS: list[dict[str, Any]] = [
    {
        "id": "ctl-lab-1",
        "unit_id": "ctl1-feedback",
        "title": "Lab 1: Closed-Loop Disturbance Rejection & Bias Droop",
        "target_tab": "pid-lab",
        "goal": "Compare P+D droop under gravity load against Integral-assisted disturbance rejection.",
        "steps": [
            {
                "id": "ctl-1-s1",
                "title": "Expose P+D Steady-State Droop",
                "instruction": "Load 'P+D Only' (Ki = 0) and inspect the gap between actual altitude and the dashed target line.",
                "intuition": "Without an integrator accumulating residual error, any constant load forces a permanent proportional sag e = load / Kp.",
                "takeaway": "Proportional springs oppose error but require nonzero error to hold nonzero steady load.",
                "action": {"tab": "pid-lab", "pidPreset": "p_only_droop"},
            },
            {
                "id": "ctl-1-s2",
                "title": "Zero Out Error With Integral Memory",
                "instruction": "Switch to 'Balanced Rocket Hover' and inject a Wind Gust Poke to watch closed-loop recovery.",
                "intuition": "The I term integrates even tiny persistent sag until thrust rises enough to erase error to zero.",
                "takeaway": "Integral action adds internal memory of steady disturbances without needing manual trim tuning.",
                "action": {"tab": "pid-lab", "pidPreset": "well_damped"},
            },
            {
                "id": "ctl-1-s3",
                "title": "Tame Fast Damping With Derivative Lookahead",
                "instruction": "Flip to 'Heavy Overdamped Crawler' vs increasing Kp while adjusting Kd to arrest ringing.",
                "intuition": "Kd predicts future error from velocity −dy/dt, applying viscous braking before overshoot happens.",
                "takeaway": "Damping adds friction-like phase lead without burning steady-state energy.",
                "action": {"tab": "pid-lab", "pidPreset": "overdamped_sluggish"},
            },
        ],
    },
    {
        "id": "ctl-lab-2",
        "unit_id": "ctl2-pid",
        "title": "Lab 2: Anti-Windup & Balancing Inverted Pendulums",
        "target_tab": "pid-lab",
        "goal": "See why actuator ceilings wreck naive integrators and stabilize an inherently unstable pole.",
        "steps": [
            {
                "id": "ctl-2-s1",
                "title": "Trigger Saturation Integral Windup",
                "instruction": "Load 'Saturation & Integral Windup' (Anti-Windup OFF) and watch the massive overshoot hump.",
                "intuition": "Because actuators clip physically at max thrust, an unclamped integrator keeps winding higher during slews and cannot unwind until error reverses!",
                "takeaway": "Always clamp or back-calculate integrators whenever actuator saturation triggers.",
                "action": {"tab": "pid-lab", "pidPreset": "integral_windup"},
            },
            {
                "id": "ctl-2-s2",
                "title": "Stabilize the Inverted Pendulum",
                "instruction": "Load 'Inverted Pendulum Upright Balance', then try nudging Kp down near 2.0 to watch collapse.",
                "intuition": "Gravity creates an unstable RHP pole (+√g/L); Kp must exceed gravity stiffness before upright equilibrium stabilizes.",
                "takeaway": "Feedback control can manufacture virtual stiffness strong enough to hold unstable equilibria upright.",
                "action": {"tab": "pid-lab", "pidPreset": "pendulum_balance"},
            },
            {
                "id": "ctl-2-s3",
                "title": "Recover From a Impulse Disturbance",
                "instruction": "With Balanced Hover or Pendulum active, click '+ Wind Gust Impulse' and measure settling recovery.",
                "intuition": "Closed-loop poles set exponential disturbance decay speed e^{Re(s)t} automatically.",
                "takeaway": "Pole real parts measure worst-case disturbance recovery speed.",
                "action": {"tab": "pid-lab", "pidPreset": "pendulum_balance"},
            },
        ],
    },
    {
        "id": "ctl-lab-3",
        "unit_id": "ctl3-splane",
        "title": "Lab 3: Complex s-Plane Root Locus & Transport Delays",
        "target_tab": "locus-lab",
        "goal": "Drive closed-loop poles across the imaginary jω boundary and measure Nyquist delay collapse.",
        "steps": [
            {
                "id": "ctl-3-s1",
                "title": "Cross RHP Instability on 3-Pole Breakaway",
                "instruction": "Start with 1/[s(s+2)(s+4)] and slide Gain K from 10 toward 48+ until poles enter red Re(s) ≥ 0 territory.",
                "intuition": "With 3 poles and 0 zeros, two asymptotes lean +60° into the Right-Half Plane—guaranteed instability above K = 48.",
                "takeaway": "Higher loop gain eventually destabilizes any plant with pole–zero excess ≥ 3.",
                "action": {"tab": "locus-lab", "locusPreset": "three_pole_breakaway"},
            },
            {
                "id": "ctl-3-s2",
                "title": "Bend Branches Left With a Lead Zero",
                "instruction": "Switch to 'Lead-Compensated Locus' and watch how one zero anchors the asymptote centroid safely left.",
                "intuition": "Zeros attract root-locus branches cleanly; derivative lead phase pulls poles away from the imaginary axis.",
                "takeaway": "Adding zero phase lead expands stable closed-loop bandwidth without ringing.",
                "action": {"tab": "locus-lab", "locusPreset": "lead_compensator"},
            },
            {
                "id": "ctl-3-s3",
                "title": "Destroy Phase Margin With Pure Delay",
                "instruction": "Load 'Transport Delay Phase Collapse' and increase Delay τ past 0.45s while watching Phase Margin drop below 0°.",
                "intuition": "Time delay τ rotates phase angle linearly −ωτ while leaving gain magnitude untouched—the classic stability killer.",
                "takeaway": "Delay Margin DM = PM / ω_gc caps maximum tolerable sensor/network latency.",
                "action": {"tab": "locus-lab", "locusPreset": "time_delay_instability"},
            },
        ],
    },
    {
        "id": "ctl-lab-4",
        "unit_id": "ctl4-state-lqr",
        "title": "Lab 4: Optimal LQR State Feedback (Q vs R)",
        "target_tab": "robotics-lab",
        "goal": "Contrast energy-saving high-R LQR against precision high-Q actuation via Riccati feedback.",
        "steps": [
            {
                "id": "ctl-4-s1",
                "title": "Cruise Gently With High Actuator Penalty R",
                "instruction": "Select 'High-R Fuel-Saving LQR Cruise' and observe the relaxed step curve and low peak torque.",
                "intuition": "Minimizing ∫(x^T Q x + u^T R u)dt automatically scales gain K smoothly from the dimensionless ratio Q/R.",
                "takeaway": "LQR guarantees at least 60° Phase Margin and optimal √2/2 Butterworth damping in single-input plants.",
                "action": {"tab": "robotics-lab", "roboticsPreset": "energy_saver_lqr"},
            },
            {
                "id": "ctl-4-s2",
                "title": "Snap Fast With High State Penalty Q",
                "instruction": "Select 'High-Q Precision LQR Snap' and notice natural frequency ω_n surges while damping stays near 0.71.",
                "intuition": "Unlike hand-tuned PID gains that oscillate at high stiffness, Riccati optimality scales derivative gain √(2k₁) automatically!",
                "takeaway": "Riccati solutions enforce stability margins by construction across all Q/R ratios.",
                "action": {"tab": "robotics-lab", "roboticsPreset": "aggressive_lqr"},
            },
            {
                "id": "ctl-4-s3",
                "title": "Sweep Q and R Manually",
                "instruction": "Drag Q and R sliders in the Robotics & LQR Workbench while monitoring K = [k1, k2] and Effort Score.",
                "intuition": "Raising Q narrows position error at quadratic cost of peak effort u = −Kx.",
                "takeaway": "Bryson's Rule normalizes Q and R weights by squared maximum tolerable deviation and actuator limit.",
                "action": {"tab": "robotics-lab", "roboticsPreset": "agile_reach"},
            },
        ],
    },
    {
        "id": "ctl-lab-5",
        "unit_id": "ctl5-kalman",
        "title": "Lab 5: Kalman Sensor Fusion & Tunnel Dropout",
        "target_tab": "kalman-lab",
        "goal": "Fuse drifting IMU inertia with jittery GPS and track the Gaussian 2σ uncertainty band through blackouts.",
        "steps": [
            {
                "id": "ctl-5-s1",
                "title": "Beat Both Raw Sensors Together",
                "instruction": "Run 'Balanced GPS + IMU Fusion' and compare Kalman RMSE against raw GPS RMSE and raw IMU RMSE.",
                "intuition": "Optimal Kalman Gain K weights predictions by inverse uncertainty: P H^T / (H P H^T + R).",
                "takeaway": "Fusing independent noisy estimates yields strictly lower variance than either sensor alone.",
                "action": {"tab": "kalman-lab", "kalmanPreset": "balanced_fusion"},
            },
            {
                "id": "ctl-5-s2",
                "title": "Flip Trust Between Process Q & Sensor R",
                "instruction": "Compare 'High Process Q' vs 'Tiny Process Q' to watch how K pivots toward GPS vs smooth physics.",
                "intuition": "When Q ≪ R the filter coasts smoothly through GPS outliers; when Q ≫ R it snaps onto every fresh GPS blip.",
                "takeaway": "Kalman tuning boils down to comparing model unpredictability Q against sensor variance R.",
                "action": {"tab": "kalman-lab", "kalmanPreset": "trust_imu"},
            },
            {
                "id": "ctl-5-s3",
                "title": "Survive a GPS Tunnel Blackout",
                "instruction": "Load 'Highway Tunnel GPS Blackout' and watch the shaded ±2σ corridor balloon during dropout then snap tight at t=28!",
                "intuition": "During measurement absence, Predict accumulates process uncertainty Q step after step; Update collapses P instantaneously once a fix arrives.",
                "takeaway": "Kalman filters track both state mean and its exact calibrated uncertainty covariance.",
                "action": {"tab": "kalman-lab", "kalmanPreset": "gps_tunnel_dropout"},
            },
        ],
    },
    {
        "id": "ctl-lab-6",
        "unit_id": "ctl6-robotics",
        "title": "Lab 6: 2-Link Inverse Kinematics & Singularities",
        "target_tab": "robotics-lab",
        "goal": "Click targets across the robot workspace, flip elbow solutions, and diagnose Jacobian rank loss.",
        "steps": [
            {
                "id": "ctl-6-s1",
                "title": "Switch Elbow-Up vs Elbow-Down Branches",
                "instruction": "Load 'Mid-Workspace Agile Reach' and toggle Elbow-Up vs Elbow-Down without moving (x, y).",
                "intuition": "Law of Cosines yields two symmetric mirror solutions ±θ₂ for every interior reachable target.",
                "takeaway": "Inverse kinematics is generally multi-valued; planners choose branches to dodge obstacles.",
                "action": {"tab": "robotics-lab", "roboticsPreset": "agile_reach"},
            },
            {
                "id": "ctl-6-s2",
                "title": "Drive the Arm Into a Boundary Singularity",
                "instruction": "Load 'Near-Singularity Full Arm Extension' or drag near the outer dotted reach circle while watching Manipulability.",
                "intuition": "At θ₂ → 0° (straight arm), both link joints push orthogonally to the radial line—losing rank along the reach vector.",
                "takeaway": "Jacobian manipulability μ = |L₁L₂ sin θ₂| vanishes at singularities, driving inverse joint speeds toward ∞.",
                "action": {"tab": "robotics-lab", "roboticsPreset": "singular_stretch"},
            },
            {
                "id": "ctl-6-s3",
                "title": "Clamp Beyond Reachable Workspace",
                "instruction": "Click outside the outer circle (r > L1 + L2) and notice Reachable = False clamps cleanly onto the boundary.",
                "intuition": "Annular reach spans |L1 − L2| ≤ r ≤ L1 + L2; damped least-squares / clamping prevents NaN acos failures.",
                "takeaway": "Safe robotics controllers guard arccos bounds strictly against out-of-workspace targets.",
                "action": {"tab": "robotics-lab", "roboticsPreset": "agile_reach"},
            },
        ],
    },
]

CONTROL_QUIZ_QUESTIONS: list[dict[str, Any]] = [
    {
        "id": "ctl-q1",
        "unit_id": "ctl1-feedback",
        "question": "Why does a high-gain closed-loop feedback controller still reject unknown parameter drift (e.g., payload mass doubling) far better than open-loop feed-forward?",
        "options": [
            "Open-loop uses only fixed inverse plant guesses; closed-loop measures actual output error e = r − y continuously and scales correction automatically.",
            "Closed-loop eliminates all sensor measurement noise identically.",
            "Open-loop requires imaginary poles to run.",
            "Feedback slows down actuator bandwidth so mass changes vanish.",
        ],
        "correct_index": 0,
        "explanation": "With loop gain G·C ≫ 1, closed-loop sensitivity S = 1/(1 + G·C) shrinks proportionally, attenuating plant parameter variations and external load disturbances automatically.",
    },
    {
        "id": "ctl-q2",
        "unit_id": "ctl1-feedback",
        "question": "What happens when a proportional-only (P or PD) hover controller fights a constant downward gravity or wind bias without an Integral term?",
        "options": [
            "It settles precisely at zero error after 5 time constants.",
            "It suffers permanent steady-state droop below the target because zero error yields zero steady proportional thrust.",
            "It immediately goes unbounded regardless of Kp.",
            "It converts noise into infinite DC gain.",
        ],
        "correct_index": 1,
        "explanation": "Holding constant non-zero thrust F_eq = Kp · e_ss requires a permanent steady-state error e_ss = F_eq / Kp unless Integral action ramps to supply the bias at e = 0.",
    },
    {
        "id": "ctl-q3",
        "unit_id": "ctl2-pid",
        "question": "What triggers dangerous 'Integral Windup' when slewing a motor or rocket thruster through a large step command?",
        "options": [
            "Derivative gain Kd turns negative.",
            "The physical actuator clips at saturation while an unclamped integrator keeps summing huge positive error, delaying unwind until huge overshoot happens.",
            "The plant loses observability in Kalman filtering.",
            "Sampling faster than Nyquist creates DC offset.",
        ],
        "correct_index": 1,
        "explanation": "When actuators hit hardware limits, extra integrator growth produces zero additional physical force—then keeps forcing maximum output long after the state reaches setpoint unless anti-windup clamping stops accumulation.",
    },
    {
        "id": "ctl-q4",
        "unit_id": "ctl2-pid",
        "question": "Why should a practical PID controller differentiate the measured output (−Kd · dy/dt) rather than raw error Kd · d(r−y)/dt during step changes?",
        "options": [
            "To double steady-state gain.",
            "To prevent 'Derivative Kick': differentiating an instantaneous step jump in setpoint r(t) creates a huge destructive actuator spike.",
            "Because dy/dt removes integral windup automatically.",
            "Because r(t) is complex-valued on the s-plane.",
        ],
        "correct_index": 1,
        "explanation": "Step commands have an infinite slope impulse at t=0. Taking Derivative-on-Measurement (−Kd ẏ) provides full physical damping of plant motion without firing a setpoint spike.",
    },
    {
        "id": "ctl-q5",
        "unit_id": "ctl3-splane",
        "question": "Where must ALL closed-loop poles lie in the continuous complex s-plane (s = σ + jω) for asymptotic exponential stability?",
        "options": [
            "Strictly on the unit circle |s| = 1.",
            "Strictly in the Left-Half Plane (Re(s) = σ < 0).",
            "Strictly in the Right-Half Plane (Re(s) > 0).",
            "On the imaginary axis jω only.",
        ],
        "correct_index": 1,
        "explanation": "Continuous impulse transients behave as e^{σt} cos(ωt). Only strictly negative real parts σ < 0 decay exponentially to zero; Re(s) > 0 blows up.",
    },
    {
        "id": "ctl-q6",
        "unit_id": "ctl3-splane",
        "question": "Why is unmodeled transport delay τ (such as network telemetry lag) so lethal to high-bandwidth feedback loops?",
        "options": [
            "Delay amplifies high-frequency magnitude to +∞ dB.",
            "Delay e^{-sτ} adds phase lag −ωτ that grows linearly with frequency without shrinking gain, consuming Phase Margin down past 0° instability.",
            "Delay creates an integrator at DC.",
            "Delay turns LQR into open-loop feedforward.",
        ],
        "correct_index": 1,
        "explanation": "Gain margin alone ignores pure time lag. At crossover ω_gc, phase margin drops by ω_gc · τ radians—capping maximum tolerable latency at Delay Margin DM = PM / ω_gc.",
    },
    {
        "id": "ctl-q7",
        "unit_id": "ctl4-state-lqr",
        "question": "In LQR optimal control minimizing J = ∫(xᵀQx + uᵀRu)dt, what is the physical effect of increasing penalty matrix R relative to Q?",
        "options": [
            "Actuator torques become much gentler and cheaper, trading off slower state convergence.",
            "Closed-loop poles teleport into the Right-Half Plane.",
            "Steady-state bias error becomes random white noise.",
            "State vector x becomes unobservable.",
        ],
        "correct_index": 0,
        "explanation": "Higher R penalizes control energy uᵀRu more steeply, reducing feedback gain K so actuation stays smooth and conservative while preserving robust LQR stability margins.",
    },
    {
        "id": "ctl-q8",
        "unit_id": "ctl4-state-lqr",
        "question": "What does Kalman's algebraic condition rank([B, AB, …, A^{n−1}B]) = n guarantee?",
        "options": [
            "Zero sensor noise in measurements.",
            "Full State Controllability: bounded control inputs u(t) can steer the entire n-dimensional state vector from any start to any goal.",
            "Zero overshoot for any proportional gain.",
            "The system has no complex eigenvalues.",
        ],
        "correct_index": 1,
        "explanation": "Full row rank of the Controllability matrix confirms actuation spans every internal dynamical mode of A, letting state feedback place eigenvalues arbitrarily.",
    },
    {
        "id": "ctl-q9",
        "unit_id": "ctl5-kalman",
        "question": "Inside a Kalman filter, what happens during a GPS tunnel dropout where measurement updates stop arriving for 15 seconds?",
        "options": [
            "Covariance P freezes identically constant until GPS returns.",
            "The Predict step propagates dynamics via F x̂ while growing uncertainty covariance P = F P Fᵀ + Q every step, widening the ±2σ corridor.",
            "Kalman Gain jumps permanently to K = 1.",
            "IMU velocity readings reverse sign.",
        ],
        "correct_index": 1,
        "explanation": "Without external corrections, process uncertainty Q accumulates monotonically across prediction steps—allowing the filter to accurately quantify its growing dead-reckoning drift.",
    },
    {
        "id": "ctl-q10",
        "unit_id": "ctl5-kalman",
        "question": "If measurement noise covariance R shrinks toward zero while process noise Q stays sizable, how does optimal Kalman Gain K behave?",
        "options": [
            "K → 0, ignoring measurements completely.",
            "K rises toward 1, weighting fresh low-noise measurements much more heavily than the uncertain physics prediction.",
            "K oscillates between −1 and +1.",
            "State variance diverges immediately.",
        ],
        "correct_index": 1,
        "explanation": "In scalar form K = P⁻ / (P⁻ + R): when measurement variance R is tiny relative to predicted variance P⁻, K ≈ 1 trusts the razor-sharp sensor reading.",
    },
    {
        "id": "ctl-q11",
        "unit_id": "ctl6-robotics",
        "question": "What goes physically wrong when a 2-link planar robot arm stretches straight out to r = L₁ + L₂ (θ₂ = 0°)?",
        "options": [
            "Its manipulability determinant peaks globally.",
            "A kinematic singularity occurs: Jacobian rank collapses, removing any ability to generate nonzero radial velocity toward/away from the shoulder.",
            "Both elbow-up and elbow-down angles split 180° apart.",
            "Torque limits drop by half due to gravity.",
        ],
        "correct_index": 1,
        "explanation": "At θ₂ = 0° or 180°, manipulability |L₁L₂ sin θ₂| drops to zero. Incremental joint motions move the tip purely tangentially, causing J⁻¹ to blow up for radial commands.",
    },
    {
        "id": "ctl-q12",
        "unit_id": "ctl6-robotics",
        "question": "If a robot joint target lies inside the open annulus |L₁ − L₂| < r < L₁ + L₂, how many exact geometric Inverse Kinematics poses normally exist?",
        "options": [
            "Zero — out of workspace.",
            "Exactly two symmetric poses: 'elbow-up' and 'elbow-down' (±θ₂).",
            "Infinitely many because it is over-actuated with 2 DOF.",
            "Only one unique solution everywhere.",
        ],
        "correct_index": 1,
        "explanation": "Two planar links reaching a 2D interior point form a triangle with two congruent reflections across the shoulder-to-target ray: elbow-up and elbow-down.",
    },
]

CONTROL_RUBRIC_CHALLENGES: list[dict[str, Any]] = [
    {
        "id": "ctl-rub-1",
        "unit_id": "ctl1-feedback",
        "topic": "Open-Loop Fragility & Sensitivity Reduction",
        "prompt": "Explain mathematically why negative feedback with high loop gain C(s)G(s) makes output robust to sudden doubling of vehicle weight or headwind disturbances, and identify the fundamental trade-off this creates with sensor noise.",
        "rubric_criteria": [
            "Write closed-loop transfer Y/R = CG/(1+CG) and sensitivity S = 1/(1+CG)",
            "Explain how |CG| ≫ 1 forces Y/R → 1 independent of G drift and crushes external disturbances",
            "Identify the waterbed/complement constraint S + T = 1 showing T ≈ 1 passes sensor noise directly",
        ],
        "model_answer": "With sensitivity S = 1/(1 + CG) and complementary sensitivity T = CG/(1 + CG), high loop gain (|CG| ≫ 1) shrinks S ≈ 1/(CG) so parameter changes ΔG and low-frequency load disturbances affect output negligibly (Y ≈ R). However, because S + T = 1 everywhere, driving S → 0 forces T → 1, injecting high-frequency sensor noise directly onto the actuator—forcing loop roll-off above control bandwidth.",
    },
    {
        "id": "ctl-rub-2",
        "unit_id": "ctl2-pid",
        "topic": "Integral Windup & Derivative-on-Measurement",
        "prompt": "Walk through a rocket hover slew where a large step command triggers thruster saturation: explain why naive Integral memory produces catastrophic overshoot and how clamping / anti-windup fixes it.",
        "rubric_criteria": [
            "Show P+D alone exhibits steady-state droop under gravity bias",
            "Explain how actuator saturation decouples physical acceleration from unbounded I buildup",
            "Detail conditional integration / clamping or back-calculation anti-windup plus derivative-on-measurement",
        ],
        "model_answer": "Under gravity bias, an Integral term is needed to trim thrust at zero steady-state error. During a tall step command, physical thrusters clip at u_max, yet error remains positive for seconds. A naive integrator spools upward rapidly (`I ≫ u_max`), trapping the thruster at full power even *past* the target altitude until negative error unwinds the excess memory—causing violent overshoot. Conditional integration freezes I growth whenever `u_raw != u_sat` and error pushes into saturation, while computing −Kd·dy/dt avoids step derivative kick.",
    },
    {
        "id": "ctl-rub-3",
        "unit_id": "ctl3-splane",
        "topic": "s-Plane Root Locus vs. Pure Delay",
        "prompt": "Compare the stabilization challenge of a 3-pole plant G(s) = K / [s(s+2)(s+4)] against a slow network delay e^{-sτ} in the feedback loop.",
        "rubric_criteria": [
            "Analyze pole–zero excess asymptotes (60°, 180°, 300°) crossing jω into Re(s) > 0 at K=48",
            "Explain how adding a Lead zero pulls asymptote centroid left to expand stable K",
            "Show transport delay e^{-sτ} steals phase −ωτ at unit magnitude without attenuating gain",
        ],
        "model_answer": "A 3-pole excess plant has three asymptotes at ±60° and 180°, forcing two conjugate poles into the Right-Half Plane once loop gain K exceeds 48 (measurable directly as finite Gain Margin). Adding a lead compensator zero lowers pole–zero excess to 2 and shifts asymptotes safely left. By contrast, a pure time delay e^{-sτ} keeps |e^{-jωτ}| = 1 across all frequencies while rotating phase −ωτ unboundedly, shrinking Phase Margin until DM = PM/ω_gc fails regardless of gentle low-frequency damping.",
    },
    {
        "id": "ctl-rub-4",
        "unit_id": "ctl4-state-lqr",
        "topic": "LQR Q vs. R Weighting & Riccati Optimality",
        "prompt": "Explain how Bryson's Rule guides picking matrices Q and R in J = ∫(xᵀQx + uᵀRu)dt, and why LQR outperforms ad-hoc PID tuning on coupled multi-input robots.",
        "rubric_criteria": [
            "State J = ∫(xᵀQx + uᵀRu)dt balancing trajectory error vs control effort",
            "Explain Bryson's normalization 1/(max_acceptable_value)^2 for diagonal Q and R",
            "Contrast diagonal multi-state matrix K against coupled PID loop interactions and guaranteed 60° PM",
        ],
        "model_answer": "LQR minimizes quadratic state deviation plus actuator effort over an infinite horizon via the Algebraic Riccati Equation, yielding full-state feedback u = −Kx. Bryson's Rule sets Q_ii = 1/x_{i,max}² and R_jj = 1/u_{j,max}² so normalized penalties compare apples to apples across meters, radians, and Newton-meters. Whereas multi-loop PID struggles against cross-axis coupling in MIMO vehicles, LQR coordinates every actuator simultaneously while mathematically guaranteeing at least 60° Phase Margin and 1/2-to-∞ Gain Margin.",
    },
    {
        "id": "ctl-rub-5",
        "unit_id": "ctl5-kalman",
        "topic": "Kalman Predict–Update & GPS Tunnel Covariance",
        "prompt": "Trace the two stages of a discrete Kalman filter navigating a car through a 15-second GPS tunnel using wheel odometry / IMU acceleration.",
        "rubric_criteria": [
            "Distinguish Time Update (Predict: x̂⁻ = Fx̂, P⁻ = FPFᵀ + Q) from Measurement Update (Gain K, Update x̂ & P)",
            "Analyze how P⁻ grows monotonically inside the tunnel when measurements cease",
            "Explain why Kalman Gain spikes immediately when GPS locks again to snap uncertainty tight",
        ],
        "model_answer": "Every step Predict advances the prior mean x̂⁻ = F x̂ + B u via physics while inflating error covariance P⁻ = F P Fᵀ + Q with process drift noise Q. Normally Update computes Kalman Gain K = P⁻ Hᵀ (H P⁻ Hᵀ + R)⁻¹, blends innovation (z − H x̂⁻), and shrinks posterior P = (I − KH)P⁻. Inside a GPS blackout tunnel, Update skips—letting P⁻ expand monotonically across IMU dead-reckoning drift. The instant GPS returns outdoors, large P⁻ forces K near 1, snapping both mean and ±2σ uncertainty corridor right back onto ground truth.",
    },
    {
        "id": "ctl-rub-6",
        "unit_id": "ctl6-robotics",
        "topic": "Inverse Kinematics Branches & Jacobian Singularities",
        "prompt": "Explain why a 2-link planar arm exhibits two IK configurations almost everywhere inside its workspace yet fails catastrophically along its outer boundary.",
        "rubric_criteria": [
            "Explain annular workspace |L1−L2| ≤ r ≤ L1+L2 and symmetric ±θ2 elbow-up/down solutions",
            "Define velocity kinematics ẋ = J(θ)θ̇ and manipulability |det J| = |L1 L2 sin θ2|",
            "Show sin θ2 → 0 collapses rank at θ2 ∈ {0, π}, stalling radial motion and spiking required joint speeds",
        ],
        "model_answer": "For any point inside |L1−L2| < r < L1+L2, the Law of Cosines determines cos θ₂ uniquely while leaving sin θ₂ = ±√(1−cos²θ₂), yielding symmetric elbow-up and elbow-down poses. Differentiating forward kinematics gives ẋ = J(θ)θ̇ with |det J| = |L1 L2 sin θ2|. Near full stretch (θ2 ≈ 0°) or full foldback (θ2 ≈ 180°), |det J| → 0 collapses both columns of J to become collinear along the tangent ray, leaving zero ability to push radially and driving inverse joint velocities θ̇ = J⁻¹ ẋ toward infinity.",
    },
]

CONTROL_LANDMARKS: list[dict[str, str]] = [
    {
        "title": "James Watt & James Clerk Maxwell — Flyball Governor Stability (1788 / 1868)",
        "finding": "Proportional centrifugal governors regulated steam engine speed, while Maxwell proved linearized differential eigenvalue tests for self-sustained hunting oscillation.",
        "lesson": "Closed-loop poles dictate stability—too much gain or friction lag creates self-reinforcing hunting cycles.",
    },
    {
        "title": "Harry Nyquist & Hendrik Bode — Bell Labs Repeater Feedback (1932–1940)",
        "finding": "Showed how wrapping a contour around the Right-Half Plane predicts closed-loop instability strictly from open-loop frequency response L(jω).",
        "lesson": "Gain Margin and Phase Margin measure safety against unmodeled gain shifts and transport delays without solving high-degree polynomials.",
    },
    {
        "title": "Norbert Wiener — Cybernetics: Control & Communication (1948)",
        "finding": "Unified mechanical governors, radar tracking predictors, and biological nervous homeostasis under circular error feedback.",
        "lesson": "Goal-directed behavior in machines and living organisms shares identical negative-feedback computation.",
    },
    {
        "title": "Rudolf E. Kálmán — State-Space Controllability & Optimal Filtering (1960)",
        "finding": "Replaced scalar Laplace intuition with vector ẋ = Ax + Bu duality and the recursive discrete Kalman Filter built directly into Apollo spacecraft navigation.",
        "lesson": "Recursive Predict + Bayes Update tracks both optimal mean estimates and calibrated Gaussian uncertainty live.",
    },
    {
        "title": "Dynamic Programming & Algebraic Riccati LQR (1960s)",
        "finding": "Closed-form state feedback u = −Kx minimizes exact quadratic error plus fuel costs while guaranteeing 60° Phase Margin robustness.",
        "lesson": "Optimal multi-axis feedback stabilizes inverted pendulums and aircraft smoothly without brittle hand tuning.",
    },
    {
        "title": "Convex Trajectory Optimization & Propulsive Rocket Landing (2010s–Present)",
        "finding": "Lossless convexification, Model Predictive Control (MPC), and Kalman inertial-GNSS fusion land orbital boosters vertically inside meter tolerances.",
        "lesson": "Classical stability, Kalman state estimation, and constrained LQR/MPC synthesize modern autonomous flight.",
    },
]

CONTROL_LIBRARY: list[dict[str, str]] = [
    {
        "title": "Feedback Control for Everyone",
        "author": "Karl Johan Åström & Richard M. Murray",
        "category": "Core Textbook (Free Caltech Edition)",
        "why": "Crystal-clear bridges between PID, loop shaping, state space, and real-world engineering examples.",
    },
    {
        "title": "Cybernetics: Control and Communication in the Animal and the Machine",
        "author": "Norbert Wiener",
        "category": "Foundational Classic",
        "why": "The landmark synthesis connecting feedback engineering, statistical prediction, and biological homeostasis.",
    },
    {
        "title": "Optimal Control and Estimation",
        "author": "Robert F. Stengel",
        "category": "State Space, LQR & Kalman",
        "why": "Rigorous, practical development of Riccati LQR design and stochastic Kalman-Bucy filtering.",
    },
    {
        "title": "Modern Robotics: Mechanics, Planning, and Control",
        "author": "Kevin M. Lynch & Frank C. Park",
        "category": "Kinematics & Manipulators",
        "why": "Clean geometric formulation of forward/inverse kinematics, Jacobians, singularities, and dynamics.",
    },
]

CONTROL_GLOSSARY: list[dict[str, str]] = [
    {"term": "Negative Feedback", "definition": "Computing actuator command from error e(t) = r(t) − y(t) so deviations trigger restoring opposition."},
    {"term": "Steady-State Error", "definition": "Residual tracking offset after all transients die away; driven to zero for step commands by adding an Integral pole at s=0."},
    {"term": "Integral Windup", "definition": "Unwanted integrator buildup while physical actuators stay clipped at saturation, causing delayed recovery and severe overshoot."},
    {"term": "Derivative Kick", "definition": "High-voltage actuator spike caused by differentiating discontinuous step changes in reference r(t) instead of output y(t)."},
    {"term": "s-Plane Pole", "definition": "Root of closed-loop denominator where 1 + G(s)C(s) = 0; Re(s) < 0 dictates exponential decay rate."},
    {"term": "Root Locus", "definition": "Path traced across the complex s-plane by closed-loop poles as loop feedback gain K sweeps from 0 to ∞."},
    {"term": "Gain Margin (GM)", "definition": "Factor (in dB) by which open-loop gain can increase at −180° phase crossover before unstable oscillation begins."},
    {"term": "Phase Margin (PM)", "definition": "Extra phase lag (in degrees above −180°) tolerable at 0 dB gain crossover ω_gc before closed-loop collapse."},
    {"term": "Delay Margin (DM)", "definition": "Maximum pure transport latency τ_max = PM_rad / ω_gc tolerable before phase rotation crosses −180°."},
    {"term": "Non-Minimum Phase", "definition": "System containing Right-Half-Plane zeros that cause initial undershoot opposite to final step direction."},
    {"term": "State-Space (Ax+Bu)", "definition": "First-order matrix ODE representation tracking full multi-variable internal energy states x(t) simultaneously."},
    {"term": "Controllability", "definition": "Full rank of [B AB … A^{n−1}B], ensuring finite inputs can steer all state modes cleanly."},
    {"term": "LQR (Linear Quadratic Regulator)", "definition": "Optimal gain K = R⁻¹BᵀP minimizing quadratic error xᵀQx plus energy uᵀRu via the Algebraic Riccati Equation."},
    {"term": "Kalman Filter", "definition": "Optimal recursive Bayesian estimator for linear Gaussian dynamics uniting Predict physics and Update measurements."},
    {"term": "Kalman Gain (K)", "definition": "Optimal blending weight P⁻Hᵀ(HP⁻Hᵀ+R)⁻¹ pivoting smoothly between inertial prediction and sensor measurements."},
    {"term": "Inverse Kinematics (IK)", "definition": "Solving nonlinear joint angles θ required to place a robot end-effector at target Cartesian coordinates (x, y)."},
    {"term": "Manipulator Jacobian", "definition": "Matrix mapping joint angular speeds θ̇ to Cartesian tip velocity ẋ = J(θ)θ̇."},
    {"term": "Kinematic Singularity", "definition": "Pose where det J = 0 (such as θ₂ = 0° full arm stretch), eliminating Cartesian mobility along one or more directions."},
]

CONTROL_RELATED_VIDEOS: list[dict[str, str]] = [
    {
        "youtube_id": "Pi7l8mMjYVE",
        "title": "Control Bootcamp: Overview (SVD, State Space, LQR & Kalman)",
        "channel": "Steve Brunton",
        "focus": "Intuitive roadmap connecting dynamics ẋ = Ax + Bu, pole placement, optimal LQR & Kalman state estimation.",
    },
    {
        "youtube_id": "_VzHpLjKeZ8",
        "title": "Introduction to PID Control",
        "channel": "Brian Douglas",
        "focus": "Visual breakdown of P, I, and D physical intuition, overshoot vs steady-state error, and real loop tuning.",
    },
    {
        "youtube_id": "whSw42XddsU",
        "title": "PID Control — A Brief Introduction",
        "channel": "Brian Douglas",
        "focus": "Concise conceptual summary of why combining past (I), present (P), and future rate (D) conquers control lag.",
    },
    {
        "youtube_id": "gA-KOk3SAb0",
        "title": "Sketching Root Locus — Part 1",
        "channel": "Brian Douglas",
        "focus": "Visualizing how closed-loop poles migrate from open poles toward zeros and asymptotes as K increases.",
    },
]

CONTROL_SRS_CARDS: list[dict[str, str]] = [
    # Unit 1: Feedback & Cybernetics (6 cards)
    {"id": "ctl-u1-1", "unit_id": "ctl1-feedback", "topic": "Closed-Loop Sensitivity", "difficulty": "core", "card_type": "concept", "front": "Write the sensitivity transfer function S(s) relating external output disturbances d(s) to plant output y(s), and explain why high loop gain shrinks disturbance impact.", "back": "S(s) = 1 / (1 + G(s)C(s)). Making loop gain |GC| ≫ 1 forces |S| ≪ 1, crushing parameter drift and load shocks automatically.", "hint": "Recall the algebraic feedback denominator 1 + GC.", "formula_or_smiles": "S(s) = 1 / (1 + G(s)C(s))"},
    {"id": "ctl-u1-2", "unit_id": "ctl1-feedback", "topic": "Waterbed Identity S + T = 1", "difficulty": "intermediate", "card_type": "concept", "front": "Why can't a feedback controller set S(jω) ≈ 0 and noise transfer T(jω) ≈ 0 at the exact same frequency?", "back": "Because S(s) + T(s) = 1 identically everywhere! Suppressing load disturbances (S → 0) forces T = GC/(1+GC) → 1, passing sensor noise directly at those frequencies.", "hint": "Add 1/(1+L) and L/(1+L).", "formula_or_smiles": "S(s) + T(s) = 1"},
    {"id": "ctl-u1-3", "unit_id": "ctl1-feedback", "topic": "P-Only Gravity Droop", "difficulty": "core", "card_type": "application", "front": "Why does a proportional controller u = Kp·e hover slightly below target when fighting constant gravity load?", "back": "To produce positive steady hover thrust u_eq = mg, error e_ss must remain strictly nonzero: e_ss = mg / Kp.", "hint": "Set ẏ = 0 and plug e = 0 into u = Kp·e.", "formula_or_smiles": "e_ss = load / Kp"},
    {"id": "ctl-u1-4", "unit_id": "ctl1-feedback", "topic": "Open vs Closed Loop", "difficulty": "core", "card_type": "concept", "front": "What fatal assumption breaks calibrated open-loop controllers in physical robotics?", "back": "Open-loop actuation assumes an exact plant model and zero unmodeled disturbances; any headwind, payload shift, or battery sag integrates unchecked.", "hint": "Think without an error sensor.", "formula_or_smiles": "u_OL(t) = G⁻¹(s) r(t)"},
    {"id": "ctl-u1-5", "unit_id": "ctl1-feedback", "topic": "Wiener Cybernetics", "difficulty": "core", "card_type": "concept", "front": "What insight unified steam governors and biological homeostasis in Norbert Wiener's 1948 Cybernetics?", "back": "Circular negative-feedback computation: comparing actual sensory state to a target goal drives adaptive corrective output regardless of substrate.", "hint": "Derived from Greek kybernetes ('steersman').", "formula_or_smiles": "e(t) = r(t) − y(t)"},
    {"id": "ctl-u1-6", "unit_id": "ctl1-feedback", "topic": "Maxwell On Governors", "difficulty": "advanced", "card_type": "concept", "front": "What mathematical criterion did James Clerk Maxwell pioneer in 1868 while studying Watt flyball governor hunting?", "back": "Testing whether all roots of the linearized characteristic differential polynomial have strictly negative real parts (precursor to Routh–Hurwitz).", "hint": "Oscillating steam engines spurred pole stability theory.", "formula_or_smiles": "Re(λ_k) < 0  ∀ k"},

    # Unit 2: PID Control & Windup (6 cards)
    {"id": "ctl-u2-1", "unit_id": "ctl2-pid", "topic": "PID Time-Domain Roles", "difficulty": "core", "card_type": "formula", "front": "Contrast the temporal perspective of P, I, and D terms inside u(t) = Kp e + Ki ∫e dt + Kd ė.", "back": "P responds to present error magnitude, I accumulates past persistent bias to kill steady droop, and D brakes according to predicted future trajectory rate.", "hint": "Present, Past, Future.", "formula_or_smiles": "u(t) = Kp e + Ki ∫e dt + Kd (de/dt)"},
    {"id": "ctl-u2-2", "unit_id": "ctl2-pid", "topic": "Integral Windup Trap", "difficulty": "intermediate", "card_type": "trap", "front": "Why does disabling anti-windup cause violent overshoot whenever thrust or motor voltage saturates?", "back": "Physical saturation caps acceleration while the unclamped integrator accumulates giant phantom effort that keeps slamming u = u_max even after reaching target.", "hint": "What happens to ∫e while actuator is stuck at 100%?", "formula_or_smiles": "u = sat(Kp e + I + Kd ė)"},
    {"id": "ctl-u2-3", "unit_id": "ctl2-pid", "topic": "Derivative Kick", "difficulty": "intermediate", "card_type": "application", "front": "How do engineers implement the Derivative term to avoid firing violent impulse spikes on step setpoint jumps?", "back": "Use Derivative-on-Measurement: −Kd · dy/dt instead of +Kd · d(r−y)/dt, since physical states y(t) vary smoothly across step inputs.", "hint": "Differentiate plant output, not the target step.", "formula_or_smiles": "u_D = −Kd (dy/dt)"},
    {"id": "ctl-u2-4", "unit_id": "ctl2-pid", "topic": "Derivative Low-Pass Filter", "difficulty": "advanced", "card_type": "trap", "front": "Why does pure un-filtered differentiation Kd·s fail badly on noisy encoders or accelerometers?", "back": "Differentiation multiplies high-frequency sensor noise linearly by ω (|jω| = ω), turning subtle high-frequency jitter into wild motor chatter unless low-pass filtered.", "hint": "Check |H(jω)| as ω → ∞.", "formula_or_smiles": "D(s) = Kd s / (1 + Tf s)"},
    {"id": "ctl-u2-5", "unit_id": "ctl2-pid", "topic": "Inverted Pendulum Stiffness", "difficulty": "intermediate", "card_type": "concept", "front": "Why must proportional gain Kp exceed gravity stiffness mgl on a linearized inverted pendulum θ̈ − (g/L)θ = u?", "back": "Without Kp > g/L, net restoring coefficient (Kp − g/L) stays negative, leaving a real positive unstable pole even with large damping Kd.", "hint": "Check closed-loop characteristic polynomial s² + Kd s + (Kp − g/L).", "formula_or_smiles": "Kp > g/L  and  Kd > 0"},
    {"id": "ctl-u2-6", "unit_id": "ctl2-pid", "topic": "Tuning Order Heuristic", "difficulty": "core", "card_type": "application", "front": "What safe qualitative order works well when tuning a second-order physical plant manually?", "back": "Raise Kp for fast stiffness/rise, add Kd to damp out ringing overshoot, then trim small Ki gently to eliminate any remaining steady-state droop.", "hint": "Gain first, brake second, bias eraser last.", "formula_or_smiles": "Kp ↑ → Kd ↑ → Ki trim"},

    # Unit 3: s-Plane, Root Locus & Margins (6 cards)
    {"id": "ctl-u3-1", "unit_id": "ctl3-splane", "topic": "Damping Ratio & Pole Angle", "difficulty": "core", "card_type": "formula", "front": "How do imaginary part ω_d and real decay σ of complex conjugate poles s = −σ ± jω_d encode oscillation frequency and overshoot?", "back": "Oscillation frequency equals ω_d, exponential decay envelope follows e^{−σt}, and damping ratio ζ = cos(θ) = σ / √(σ² + ω_d²).", "hint": "Read radial angle θ from the negative real axis.", "formula_or_smiles": "ζ = −Re(s) / |s|"},
    {"id": "ctl-u3-2", "unit_id": "ctl3-splane", "topic": "Root Locus Start & End", "difficulty": "core", "card_type": "concept", "front": "Where do all n closed-loop branches of a Root Locus originate at K = 0, and where do they terminate as K → ∞?", "back": "Branches start at open-loop poles (K = 0); m branches finish at finite open-loop zeros, while the remaining (n − m) escape toward infinity along symmetric asymptotes.", "hint": "Examine 1 + K N(s)/D(s) = 0.", "formula_or_smiles": "n − m asymptotes"},
    {"id": "ctl-u3-3", "unit_id": "ctl3-splane", "topic": "Asymptote Angles", "difficulty": "intermediate", "card_type": "formula", "front": "Why does an uncompensated 3-pole plant 1/[s(s+2)(s+4)] inevitably go unstable at high gain?", "back": "Because pole–zero excess n − m = 3 yields asymptotes at +60°, −60°, and 180°, pulling two branches across jω into the Right-Half Plane at K = 48.", "hint": "Evaluate (2q+1)·180° / 3.", "formula_or_smiles": "θ_a = ±60°, 180°"},
    {"id": "ctl-u3-4", "unit_id": "ctl3-splane", "topic": "Phase Margin Definition", "difficulty": "core", "card_type": "formula", "front": "How are Gain Crossover ω_gc and Phase Margin PM defined on a Bode plot?", "back": "ω_gc is where |L(jω_gc)| = 0 dB (magnitude 1), and PM = 180° + ∠L(jω_gc) measures degrees of safety above −180° instability.", "hint": "Avoid L(jω) = −1 + j0.", "formula_or_smiles": "PM = 180° + ∠L(jω_gc)"},
    {"id": "ctl-u3-5", "unit_id": "ctl3-splane", "topic": "Time-Delay Phase Collapse", "difficulty": "intermediate", "card_type": "application", "front": "How does a pure loop time delay τ affect Gain Margin vs Phase Margin?", "back": "Gain magnitude |e^{−jωτ}| = 1 is unchanged, while phase angle loses −ω_gc τ radians linearly—crushing PM and triggering ringing above Delay Margin.", "hint": "Convert radians to seconds via ω_gc.", "formula_or_smiles": "DM = PM_rad / ω_gc"},
    {"id": "ctl-u3-6", "unit_id": "ctl3-splane", "topic": "Non-Minimum Phase RHP Zero", "difficulty": "advanced", "card_type": "concept", "front": "What signature time-domain behavior reveals an open-loop zero in the Right-Half Plane (Re(z) > 0)?", "back": "Initial step undershoot: the output kicks briefly in the OPPOSITE direction of the steady-state target (like counter-steering a bicycle).", "hint": "Zero at +z limits achievable bandwidth < z.", "formula_or_smiles": "G(s) ~ (z − s)/D(s)"},

    # Unit 4: State Space & LQR (6 cards)
    {"id": "ctl-u4-1", "unit_id": "ctl4-state-lqr", "topic": "State-Space Representation", "difficulty": "core", "card_type": "formula", "front": "What do the four matrices (A, B, C, D) represent in continuous LTI state space?", "back": "A captures internal state drift, B maps actuator inputs onto states, C extracts sensor outputs y = Cx, and D expresses direct feedthrough.", "hint": "ẋ = Ax + Bu, y = Cx + Du.", "formula_or_smiles": "ẋ = Ax + Bu,  y = Cx + Du"},
    {"id": "ctl-u4-2", "unit_id": "ctl4-state-lqr", "topic": "Controllability Rank Test", "difficulty": "intermediate", "card_type": "formula", "front": "How do you test algebraically whether input matrix B can control every state dimension of A ∈ ℝ^{n×n}?", "back": "Form the controllability matrix 𝒞 = [B, AB, A²B, …, A^{n−1}B] and verify rank(𝒞) = n.", "hint": "Must span ℝⁿ cleanly.", "formula_or_smiles": "rank([B AB … A^{n−1}B]) = n"},
    {"id": "ctl-u4-3", "unit_id": "ctl4-state-lqr", "topic": "LQR Objective Function", "difficulty": "core", "card_type": "formula", "front": "What physical trade-off does the infinite-horizon LQR cost J = ∫₀^∞ (xᵀQx + uᵀRu) dt balance?", "back": "It penalizes integrated state deviation (weighted by Q ≥ 0) against actuator torque/fuel energy expenditure (weighted by R > 0).", "hint": "Performance Q vs Control Fuel R.", "formula_or_smiles": "u* = −K x,  K = R⁻¹BᵀP"},
    {"id": "ctl-u4-4", "unit_id": "ctl4-state-lqr", "topic": "LQR Guaranteed Margins", "difficulty": "advanced", "card_type": "concept", "front": "What remarkable frequency-domain robustness guarantees hold automatically for ANY single-input LQR design?", "back": "Every single-input LQR controller guarantees ≥ 60° Phase Margin, +∞ upward Gain Margin, and 0.5× downward gain reduction margin.", "hint": "Follows from Kalman's return-difference inequality.", "formula_or_smiles": "PM ≥ 60°, GM ∈ [½, ∞)"},
    {"id": "ctl-u4-5", "unit_id": "ctl4-state-lqr", "topic": "Bryson's Normalization Rule", "difficulty": "intermediate", "card_type": "application", "front": "How does Bryson's Rule select initial diagonal LQR entries Q_ii and R_jj across mixed units like meters and radians?", "back": "Set Q_ii = 1 / (max_tolerable_x_i)² and R_jj = 1 / (max_actuator_u_j)², normalizing every penalty to dimensionless unit-variance percentages.", "hint": "Divide 1 by squared physical limits.", "formula_or_smiles": "Q_ii = 1/x_{i,max}²"},
    {"id": "ctl-u4-6", "unit_id": "ctl4-state-lqr", "topic": "Butterworth Optimal Damping", "difficulty": "advanced", "card_type": "formula", "front": "For a 1D double integrator ẍ = u with Q = diag(q, 0) and R = r, what exact damping ratio ζ does CARE LQR produce?", "back": "k₁ = √(q/r) and k₂ = √(2k₁), placing closed-loop poles at 45° Butterworth angles with exact ζ = 1/√2 ≈ 0.707 across all Q/R values!", "hint": "Check s² + √(2k₁) s + k₁.", "formula_or_smiles": "ζ = 1/√2 ≈ 0.707"},

    # Unit 5: Kalman Filter & Sensor Fusion (6 cards)
    {"id": "ctl-u5-1", "unit_id": "ctl5-kalman", "topic": "Two-Step Kalman Cycle", "difficulty": "core", "card_type": "concept", "front": "Name the two alternating stages of every discrete Kalman Filter step.", "back": "1) Time Update (Predict) propagating state x̂⁻ and covariance P⁻ forward via dynamics F and Q; 2) Measurement Update assimilating observation z with Kalman Gain K.", "hint": "Physics prediction then Bayesian measurement update.", "formula_or_smiles": "Predict (F, Q) → Update (H, R)"},
    {"id": "ctl-u5-2", "unit_id": "ctl5-kalman", "topic": "Kalman Gain Formula", "difficulty": "intermediate", "card_type": "formula", "front": "Interpret the Kalman Gain K = P⁻ Hᵀ (H P⁻ Hᵀ + R)⁻¹ intuitively in the scalar case.", "back": "K = σ_pred² / (σ_pred² + σ_meas²): weight given to the new sensor innovation (z − x̂⁻) equals model uncertainty divided by total uncertainty.", "hint": "Fraction of variance coming from prediction drift.", "formula_or_smiles": "K = P⁻Hᵀ / (HP⁻Hᵀ + R)"},
    {"id": "ctl-u5-3", "unit_id": "ctl5-kalman", "topic": "Innovation Residual", "difficulty": "core", "card_type": "concept", "front": "What is the 'innovation' r_k = z_k − H x̂_k⁻ and why does it signal healthy filter tuning?", "back": "It is the surprise difference between actual reading and predicted reading; in an optimally tuned Kalman filter, innovations form zero-mean white noise.", "hint": "Any lingering pattern means unmodeled dynamics.", "formula_or_smiles": "ν_k = z_k − H x̂_k⁻"},
    {"id": "ctl-u5-4", "unit_id": "ctl5-kalman", "topic": "Measurement Blackout Behavior", "difficulty": "intermediate", "card_type": "application", "front": "How do state uncertainty bounds ±2σ behave during GPS dropout inside a tunnel?", "back": "Without Measurement Updates clamping P down, repeated Predict passes P = F P Fᵀ + Q inflate uncertainty σ monotonically until GPS returns.", "hint": "Process noise Q keeps adding every tick.", "formula_or_smiles": "P⁻ = F P Fᵀ + Q"},
    {"id": "ctl-u5-5", "unit_id": "ctl5-kalman", "topic": "Q vs R Tuning Lever", "difficulty": "core", "card_type": "application", "front": "Increasing measurement covariance R (while holding Q fixed) shifts filter behavior in which direction?", "back": "Lowering K makes the filter trust its physics model more heavily—smoothing sensor outliers at the cost of slower response to abrupt true turns.", "hint": "High R = noisier sensor.", "formula_or_smiles": "R ↑ ⇒ K ↓"},
    {"id": "ctl-u5-6", "unit_id": "ctl5-kalman", "topic": "EKF vs Linear Kalman", "difficulty": "advanced", "card_type": "concept", "front": "How does the Extended Kalman Filter (EKF) adapt linear covariance propagation for curved nonlinear motion like orbits or robot steering?", "back": "It propagates means through true nonlinear f(x, u) and h(x) directly while linearizing Jacobians F = ∂f/∂x and H = ∂h/∂x at each step for P.", "hint": "Linearize locally via Jacobian tangents.", "formula_or_smiles": "F_k = ∂f/∂x|_{x̂_k}"},

    # Unit 6: Robotics Kinematics & Singularities (6 cards)
    {"id": "ctl-u6-1", "unit_id": "ctl6-robotics", "topic": "2-Link Annular Workspace", "difficulty": "core", "card_type": "formula", "front": "What radial distance span from the shoulder is physically reachable by a planar arm of lengths L₁ and L₂?", "back": "An annulus bounded between inner radius |L₁ − L₂| (full foldback) and outer radius L₁ + L₂ (full extension).", "hint": "Triangle inequality on sides L₁, L₂, r.", "formula_or_smiles": "|L₁ − L₂| ≤ r ≤ L₁ + L₂"},
    {"id": "ctl-u6-2", "unit_id": "ctl6-robotics", "topic": "Elbow-Up vs Elbow-Down", "difficulty": "core", "card_type": "concept", "front": "Why does Law-of-Cosines IK produce two distinct poses for nearly every reachable point?", "back": "cos θ₂ = (r² − L₁² − L₂²)/(2 L₁ L₂) determines |θ₂|, leaving both +θ₂ (elbow-down) and −θ₂ (elbow-up) reflections symmetric.", "hint": "arccos loses the sign of θ₂.", "formula_or_smiles": "θ₂ = ± arccos(c₂)"},
    {"id": "ctl-u6-3", "unit_id": "ctl6-robotics", "topic": "Velocity Kinematics Jacobian", "difficulty": "intermediate", "card_type": "formula", "front": "What linear mapping connects joint angular velocities θ̇ to Cartesian end-effector velocity [ẋ, ẏ]ᵀ?", "back": "The manipulator Jacobian matrix ẋ = J(θ) θ̇ formed from partial derivatives ∂(x, y)/∂(θ₁, θ₂).", "hint": "Chain rule differentiation of FK.", "formula_or_smiles": "ẋ = J(θ) θ̇"},
    {"id": "ctl-u6-4", "unit_id": "ctl6-robotics", "topic": "Jacobian Determinant", "difficulty": "intermediate", "card_type": "formula", "front": "Write the determinant of a planar 2-link arm's 2×2 Jacobian and read off every singular angle.", "back": "|det J| = |L₁ L₂ sin θ₂|, which drops to zero identically whenever θ₂ = 0° (straight reach) or θ₂ = ±180° (folded back).", "hint": "Independent of shoulder angle θ₁!", "formula_or_smiles": "det J = L₁ L₂ sin θ₂"},
    {"id": "ctl-u6-5", "unit_id": "ctl6-robotics", "topic": "Singularity Velocity Spike", "difficulty": "intermediate", "card_type": "trap", "front": "What danger arises if an IK velocity controller commands radial motion via θ̇ = J⁻¹ ẋ right beside θ₂ ≈ 0°?", "back": "Because det J → 0, inverting J commands astronomical joint speeds θ̇ → ∞ for tiny Cartesian steps—tripping torque limits unless damped!", "hint": "Damped Least Squares adds λ²I before inverting.", "formula_or_smiles": "J# = Jᵀ(JJᵀ + λ²I)⁻¹"},
    {"id": "ctl-u6-6", "unit_id": "ctl6-robotics", "topic": "Torque-Velocity Duality", "difficulty": "advanced", "card_type": "formula", "front": "How does Jacobian transpose map a desired static tip force f applied against a wall back into joint motor torques τ?",
    "back": "By virtual work duality (τᵀδθ = fᵀδx), required motor torques equal τ = J(θ)ᵀ f cleanly!", "hint": "Transpose replaces inverse for static wrenches.", "formula_or_smiles": "τ = J(θ)ᵀ f"},
]


def get_full_control_curriculum() -> dict[str, Any]:
    """Return full curriculum payload for the Control Theory, Cybernetics & Robotics factory."""
    return {
        "factory_id": "control",
        "title": "Control Theory, Cybernetics & Robotics",
        "subtitle": "PID Hover & Pendulum Physics, s-Plane Root Locus, Kalman Sensor Fusion & 2-Link Robotics / LQR",
        "units": CONTROL_UNITS,
        "labs": CONTROL_LABS,
        "pid_presets": PID_PRESETS,
        "locus_presets": LOCUS_PRESETS,
        "kalman_presets": KALMAN_PRESETS,
        "robotics_presets": ROBOTICS_PRESETS,
        "quiz_questions": CONTROL_QUIZ_QUESTIONS,
        "rubric_challenges": CONTROL_RUBRIC_CHALLENGES,
        "srs_cards": CONTROL_SRS_CARDS,
        "landmarks": CONTROL_LANDMARKS,
        "library": CONTROL_LIBRARY,
        "glossary": CONTROL_GLOSSARY,
        "related_videos": CONTROL_RELATED_VIDEOS,
    }
