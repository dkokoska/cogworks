import type { CodexChapter } from "../../core/components/LoreCodexTab";
import type { ControlLabAction } from "../../core/types";

export const CONTROL_CODEX_CHAPTERS: CodexChapter<ControlLabAction>[] = [
  {
    id: "control-ch1-feedback",
    unitId: "ctl1-feedback",
    chapterNum: 1,
    code: "Unit 1 · Feedback & Cybernetics",
    title: "Why Negative Feedback Conquers Model Drift & Disturbances",
    subtitle: "Sensitivity S = 1/(1 + CG), Wiener Circular Causality & The Waterbed Identity S + T = 1",
    accent: "#f59e0b",
    readMinutes: 6,
    hook: "No open-loop fuel table can survive sudden crosswinds or doubled payloads—yet measuring output error e = r − y continuously lets simple negative feedback hit millimeter precision automatically.",
    keyTakeaway:
      "High loop gain shrinks sensitivity $S = 1/(1+CG) \\to 0$ so disturbances vanish, but $S + T = 1$ forces high-frequency sensor noise directly through $T \\approx 1$ unless loop gain rolls off cleanly.",
    featuredDemoId: "control-pid",
    featuredDemoLabel: "Expose P-Only Gravity Droop",
    labId: "ctl-lab-1",
    labTitle: "Lab 1: Closed-Loop Disturbance Rejection",
    sections: [
      {
        id: "ctl-1-sensitivity",
        heading: "1. Sensitivity Trade-Off & Gravity Sag",
        body: "Proportional controllers fighting steady bias require non-zero error $e_{ss} = \\text{load}/K_p$ to hold static lift. Adding Integral accumulation remembers sustained bias until steady-state droop converges strictly to zero.",
        links: [
          {
            label: "Compare P+D Droop vs Balanced PID",
            description: "Toggle Ki=0 against Integral memory under rocket hover load",
            kind: "sandbox",
            action: { tab: "pid-lab", pidPreset: "p_only_droop" },
          },
        ],
      },
    ],
  },
  {
    id: "control-ch2-pid",
    unitId: "ctl2-pid",
    chapterNum: 2,
    code: "Unit 2 · PID & Anti-Windup",
    title: "Sculpting Rise, Damping & Saturation Safety in Real Time",
    subtitle: "Present (P), Past Memory (I), Future Braking (D), Windup Clamps & Balancing Unstable Pendulums",
    accent: "#fb923c",
    readMinutes: 7,
    hook: "Even a rocket with perfect PID gains will crash violently past its altitude ceiling if its thruster clips at 100% while an unclamped integrator keeps winding skyward.",
    keyTakeaway:
      "Pair **Derivative-on-Measurement** ($-K_d \\dot{y}$) with **Conditional Anti-Windup** clamping whenever thrust saturates—and push $K_p > g/L$ to stabilize open-loop unstable inverted pendulums.",
    featuredDemoId: "control-pid",
    featuredDemoLabel: "Trigger Integral Windup & Pendulums",
    labId: "ctl-lab-2",
    labTitle: "Lab 2: Anti-Windup & Inverted Pendulums",
    sections: [
      {
        id: "ctl-2-windup",
        heading: "1. Conditional Integration & Upright Poles",
        body: "During hardware saturation $u_{\\text{raw}} \\neq u_{\\text{sat}}$, freezing integral accumulation prevents excess phantom momentum. Pushing $K_p$ past gravity stiffness converts unstable pendulum collapse into clean upright balance.",
        links: [
          {
            label: "Balance an Inverted Pendulum Live",
            description: "Test Wind Gust impulses against closed-loop PID recovery",
            kind: "sandbox",
            action: { tab: "pid-lab", pidPreset: "pendulum_balance" },
          },
        ],
      },
    ],
  },
  {
    id: "control-ch3-splane",
    unitId: "ctl3-splane",
    chapterNum: 3,
    code: "Unit 3 · s-Plane Root Locus",
    title: "Pole Trajectories, Nyquist Phase Collapse & Delay Margins",
    subtitle: "Breakaway Splits, LHP Decay σ < 0, Non-Minimum Phase RHP Zeros & Time-Delay Instability",
    accent: "#eab308",
    readMinutes: 7,
    hook: "Adding pure time delay τ leaves Bode gain magnitude untouched—while rotating phase endlessly past −180° until every gentle loop erupts into oscillation.",
    keyTakeaway:
      "Every pole with $\\operatorname{Re}(s) < 0$ decays exponentially; three or more uncompensated poles bend at $\\pm 60^\\circ$ into instability past critical $K$, and latency $\\tau$ caps stability at $\\text{DM} = \\text{PM}/\\omega_{gc}$.",
    featuredDemoId: "control-locus",
    featuredDemoLabel: "Cross jω on Complex s-Plane",
    labId: "ctl-lab-3",
    labTitle: "Lab 3: Complex Root Locus & Transport Delays",
    sections: [
      {
        id: "ctl-3-margins",
        heading: "1. Asymptotes, Lead Zeros & Pure Delays",
        body: "Open-loop zeros act as sinks attracting root-locus branches leftward toward fast stability. Meanwhile Right-Half-Plane zeros cause signature step undershoot, capping maximum safe loop bandwidth.",
        links: [
          {
            label: "Steer 3-Pole Breakaway Past K = 48",
            description: "Watch conjugate poles cross Re(s) = 0 live",
            kind: "sandbox",
            action: { tab: "locus-lab", locusPreset: "three_pole_breakaway" },
          },
        ],
      },
    ],
  },
  {
    id: "control-ch4-lqr",
    unitId: "ctl4-state-lqr",
    chapterNum: 4,
    code: "Unit 4 · State Space & LQR",
    title: "Optimal Full-State Feedback via Algebraic Riccati Equations",
    subtitle: "ẋ = Ax + Bu, Controllability Rank [B AB …], Q vs R Effort Penalty & Guaranteed 60° Margin",
    accent: "#10b981",
    readMinutes: 6,
    hook: "Stop juggling three conflicting scalar PID knobs—one quadratic cost J = ∫(xᵀQx + uᵀRu)dt computes multi-axis optimal gains with guaranteed 60° Phase Margin forever.",
    keyTakeaway:
      "**LQR** trades trajectory error ($Q$) against actuator torque ($R$) cleanly: for $\\ddot{x} = u$ under $Q=\\operatorname{diag}(q, 0)$, CARE gives $k_1 = \\sqrt{q/r}, k_2 = \\sqrt{2k_1}$ with exact $\\zeta = 1/\\sqrt{2}$ Butterworth damping.",
    featuredDemoId: "control-robotics",
    featuredDemoLabel: "Compare High-R vs High-Q LQR",
    labId: "ctl-lab-4",
    labTitle: "Lab 4: Optimal LQR State Feedback",
    sections: [
      {
        id: "ctl-4-riccati",
        heading: "1. Balancing Tracking Error vs Actuator Fuel",
        body: "Use Bryson's Rule ($Q_{ii} = 1/x_{i,\\max}^2, R_{jj} = 1/u_{j,\\max}^2$) to keep units consistent across position, tilt angle, and motor torque.",
        links: [
          {
            label: "Sweep Q/R Weights in LQR Workbench",
            description: "Compare fuel-saving cruise against high-Q snap response",
            kind: "sandbox",
            action: { tab: "robotics-lab", roboticsPreset: "aggressive_lqr" },
          },
        ],
      },
    ],
  },
  {
    id: "control-ch5-kalman",
    unitId: "ctl5-kalman",
    chapterNum: 5,
    code: "Unit 5 · Kalman Sensor Fusion",
    title: "Bayes-Optimal State Estimation Through Tunnel Blackouts",
    subtitle: "Predict (F, Q) vs Update (H, R), Kalman Gain Weighting & ±2σ Covariance Corridors",
    accent: "#38bdf8",
    readMinutes: 7,
    hook: "Every GPS sample jumps meters at a time while inertial gyroscopes drift steadily—yet multiplying their Gaussian beliefs in a recursive Predict–Update loop beats both sensors cleanly.",
    keyTakeaway:
      "**Kalman Gain** $K = P^- H^\\top (H P^- H^\\top + R)^{-1}$ weighs prediction uncertainty against measurement noise $R$. When measurements drop out inside a tunnel, $\\pm 2\\sigma$ uncertainty grows quantitatively via $F P F^\\top + Q$ and snaps shut on re-lock.",
    featuredDemoId: "control-kalman",
    featuredDemoLabel: "Enter GPS Blackout Tunnel",
    labId: "ctl-lab-5",
    labTitle: "Lab 5: Kalman Fusion & GPS Blackouts",
    sections: [
      {
        id: "ctl-5-fusion",
        heading: "1. Tuning Process Uncertainty Q vs Sensor Noise R",
        body: "Raise Q to follow agile bends quickly via fresh GPS; lower Q when dynamics follow smooth inertia so noisy GPS jitter averages out effortlessly.",
        links: [
          {
            label: "Test Highway Tunnel GPS Dropout",
            description: "Inspect 2σ dead-reckoning expansion during GPS loss",
            kind: "sandbox",
            action: { tab: "kalman-lab", kalmanPreset: "gps_tunnel_dropout" },
          },
        ],
      },
    ],
  },
  {
    id: "control-ch6-robotics",
    unitId: "ctl6-robotics",
    chapterNum: 6,
    code: "Unit 6 · Robotics IK & Singularities",
    title: "Manipulator Workspaces, Elbow Branches & Jacobian Rank Collapse",
    subtitle: "Annular Reach |L₁−L₂| ≤ r ≤ L₁+L₂, Mirror Angles ±θ₂ & det J = L₁L₂ sin θ₂ Singularities",
    accent: "#a855f7",
    readMinutes: 7,
    hook: "Stretch a robot elbow completely straight and motor torques suddenly skyrocket toward infinity if you try pulling straight back along the arm axis—even though nothing blocked the gripper!",
    keyTakeaway:
      "Planar 2-link **Inverse Kinematics** returns two symmetric interior branches (**elbow-up / elbow-down**), while Jacobian manipulability $\\mu = |L_1 L_2 \\sin \\theta_2|$ warns whenever extension approaches singular $\\theta_2 \\in \\{0^\\circ, 180^\\circ\\}$.",
    featuredDemoId: "control-robotics",
    featuredDemoLabel: "Drag Robot Arm Near Singularity",
    labId: "ctl-lab-6",
    labTitle: "Lab 6: 2-Link Inverse Kinematics",
    sections: [
      {
        id: "ctl-6-singularity",
        heading: "1. Workspace Clamping & Damped Least Squares",
        body: "Near full arm extension, radial velocity commands demand diverging angular velocity $\\dot{\\theta} = J^{-1}\\dot{x}$. Real controllers clamp targets onto the annular reach boundary and damp inversions.",
        links: [
          {
            label: "Test Near-Singularity Extension Live",
            description: "Toggle Elbow-Up/Down and inspect manipulability gauge",
            kind: "sandbox",
            action: { tab: "robotics-lab", roboticsPreset: "singular_stretch" },
          },
        ],
      },
    ],
  },
];
