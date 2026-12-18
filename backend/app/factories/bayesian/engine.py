"""Deterministic evaluators for MCMC vs HMC, Pearl's do(X) Causal Surgery, Active Inference T-Maze & Thompson Bandits."""

from __future__ import annotations

import math
import random
from typing import Any


def _log_prob_and_grad(target: str, x: float, y: float) -> tuple[float, float, float]:
    """Return exact log-density and analytic partial derivatives (d/dx, d/dy)."""
    if target == "bimodal_gauss":
        s2 = 0.3025  # 0.55^2
        l1 = -0.5 * (((x + 1.55) ** 2 + y * y) / s2)
        l2 = -0.5 * (((x - 1.55) ** 2 + y * y) / s2)
        m = max(l1, l2)
        e1 = math.exp(l1 - m)
        e2 = math.exp(l2 - m)
        denom = e1 + e2
        w1 = e1 / denom
        w2 = e2 / denom
        lp = m + math.log(0.5 * denom)
        gx = w1 * (-(x + 1.55) / s2) + w2 * (-(x - 1.55) / s2)
        gy = -y / s2
        return lp, gx, gy

    if target == "correlated_diag":
        # Rotated tight covariance: u = (x+y)/sqrt(2), v = (y-x)/sqrt(2)
        u = 0.70710678 * (x + y)
        v = 0.70710678 * (y - x)
        lp = -0.5 * ((u * u) / 1.44 + (v * v) / 0.0625)
        du = -u / 1.44
        dv = -v / 0.0625
        gx = 0.70710678 * (du - dv)
        gy = 0.70710678 * (du + dv)
        return lp, gx, gy

    # Default: curved Rosenbrock-style banana ridge: y ~ 0.38 x^2 - 0.85
    u = x / 1.15
    curve = 0.38 * x * x - 0.85
    v = (y - curve) / 0.32
    lp = -0.5 * (u * u + v * v)
    gx = -(x / (1.15 * 1.15)) + v * ((0.76 * x) / 0.32)
    gy = -v / 0.32
    return lp, gx, gy


def evaluate_mcmc_sampler(
    target: str = "banana_ridge",
    sampler: str = "hmc",
    step_size: float = 0.14,
    leapfrog_steps: int = 12,
    n_samples: int = 160,
    seed: int = 7,
) -> dict[str, Any]:
    """Run deterministic Metropolis–Hastings OR Leapfrog Hamiltonian Monte Carlo on curved targets."""
    clean_target = target if target in ("banana_ridge", "bimodal_gauss", "correlated_diag") else "banana_ridge"
    clean_sampler = "mh" if sampler == "mh" else "hmc"
    eps = max(0.03, min(0.8, float(step_size)))
    L_steps = max(1, min(25, int(leapfrog_steps)))
    n = max(60, min(260, int(n_samples)))
    rng = random.Random(int(seed))

    x, y = (-1.1, -0.4) if clean_target != "bimodal_gauss" else (-1.5, 0.0)
    chain_x: list[float] = []
    chain_y: list[float] = []
    accepted = 0

    for _ in range(n):
        if clean_sampler == "mh":
            px = x + rng.gauss(0.0, eps)
            py = y + rng.gauss(0.0, eps)
            lp_cur, _, _ = _log_prob_and_grad(clean_target, x, y)
            lp_prop, _, _ = _log_prob_and_grad(clean_target, px, py)
            if math.log(max(1e-12, rng.random())) < (lp_prop - lp_cur):
                x, y = px, py
                accepted += 1
        else:
            px0 = rng.gauss(0.0, 1.0)
            py0 = rng.gauss(0.0, 1.0)
            lp0, gx, gy = _log_prob_and_grad(clean_target, x, y)
            h0 = -lp0 + 0.5 * (px0 * px0 + py0 * py0)

            qx, qy = x, y
            px, py = px0 + 0.5 * eps * gx, py0 + 0.5 * eps * gy
            diverged = False
            for step_i in range(L_steps):
                qx += eps * px
                qy += eps * py
                if abs(qx) > 12.0 or abs(qy) > 12.0:
                    diverged = True
                    break
                lp_q, gx_q, gy_q = _log_prob_and_grad(clean_target, qx, qy)
                if step_i != L_steps - 1:
                    px += eps * gx_q
                    py += eps * gy_q
                else:
                    px += 0.5 * eps * gx_q
                    py += 0.5 * eps * gy_q

            if not diverged:
                lp_end, _, _ = _log_prob_and_grad(clean_target, qx, qy)
                h_end = -lp_end + 0.5 * (px * px + py * py)
                if math.log(max(1e-12, rng.random())) < (h0 - h_end):
                    x, y = qx, qy
                    accepted += 1

        chain_x.append(x)
        chain_y.append(y)

    acc_pct = (accepted / n) * 100.0
    mx = sum(chain_x) / n
    vx = sum((v - mx) ** 2 for v in chain_x) / n
    sx = math.sqrt(max(1e-6, vx))

    # Lag-1 autocorrelation & ESS estimate
    if n > 4 and vx > 1e-6:
        cov1 = sum((chain_x[i] - mx) * (chain_x[i + 1] - mx) for i in range(n - 1)) / (n - 1)
        rho1 = max(-0.95, min(0.985, cov1 / vx))
    else:
        rho1 = 0.95
    ess_est = max(2.0, n * ((1.0 - max(0.0, rho1)) / (1.0 + max(0.0, rho1))))

    # Measure coverage across left/center/right quantile bands
    bins = set()
    for val in chain_x:
        if val < -0.6:
            bins.add(-1)
        elif val > 0.6:
            bins.add(1)
        else:
            bins.add(0)
    span = (max(chain_x) - min(chain_x)) / 3.8
    coverage_pct = min(100.0, max(12.0, (len(bins) / 3.0) * 65.0 + min(35.0, span * 35.0)))

    stride = max(1, n // 120)
    samples = [
        {"x": round(chain_x[i], 3), "y": round(chain_y[i], 3)}
        for i in range(0, n, stride)
    ][:120]

    summary = (
        f"{'HMC' if clean_sampler == 'hmc' else 'MH'} on {clean_target}: "
        f"Accept {acc_pct:.0f}%, Lag-1 ρ={rho1:.2f}, ESS ≈ {ess_est:.1f}/{n}."
    )

    return {
        "target": clean_target,
        "sampler": clean_sampler,
        "step_size": round(eps, 3),
        "leapfrog_steps": L_steps,
        "acceptance_pct": round(acc_pct, 1),
        "ess_est": round(ess_est, 1),
        "lag1_autocorr": round(rho1, 3),
        "x_mean": round(mx, 3),
        "x_std": round(sx, 3),
        "ridge_coverage_pct": round(coverage_pct, 1),
        "summary": summary,
        "samples": samples,
    }


def evaluate_causal_surgery(
    scenario: str = "confounder_simpson",
    apply_do: bool = False,
    condition_z: bool = False,
) -> dict[str, Any]:
    """Compute observational vs interventional do(X) vs collider bias on canonical 3-node Causal DAGs."""
    clean_scen = scenario if scenario in ("confounder_simpson", "collider_berkson_trap", "mediator_indirect") else "confounder_simpson"

    if clean_scen == "collider_berkson_trap":
        true_ate = 0.0
        observational_diff = 0.0
        # X -> Z <- Y: conditioning on Z opens collider path
        est = -0.75 if (condition_z and not apply_do) else 0.0
        collider_triggered = bool(condition_z and not apply_do)
        backdoor_open = False
        nodes = [
            {"id": "X", "label": "Treatment / Trait X", "x": 80, "y": 100},
            {"id": "Y", "label": "Outcome / Skill Y", "x": 280, "y": 100},
            {"id": "Z", "label": "Collider Z", "x": 180, "y": 210},
        ]
        edges = [
            {"src": "X", "dst": "Z", "severed": False},
            {"src": "Y", "dst": "Z", "severed": False},
        ]
        verdict = (
            "COLLIDER BIAS ACTIVE: conditioning on shared effect Z fabricated −0.75 correlation between independent X & Y!"
            if collider_triggered
            else "X and Y are cleanly d-separated (True ATE = 0.00): leave collider Z unconditioned."
        )
    elif clean_scen == "mediator_indirect":
        true_ate = 1.2
        observational_diff = 1.2
        # X -> Z -> Y: conditioning on mediator Z blocks indirect causal effect
        est = 0.0 if condition_z else 1.2
        collider_triggered = False
        backdoor_open = False
        nodes = [
            {"id": "X", "label": "Treatment X", "x": 65, "y": 140},
            {"id": "Z", "label": "Mediator Z", "x": 180, "y": 140},
            {"id": "Y", "label": "Outcome Y", "x": 295, "y": 140},
        ]
        edges = [
            {"src": "X", "dst": "Z", "severed": False},
            {"src": "Z", "dst": "Y", "severed": False},
        ]
        verdict = (
            "OVERCONTROL BIAS: conditioning on mediator Z blocked the true +1.20 indirect path X → Z → Y!"
            if condition_z
            else "Total Causal Effect X → Z → Y cleanly recovers +1.20 (do not adjust on mediator Z)."
        )
    else:
        # Confounder Simpson: Z -> X, Z -> Y, X -> Y
        true_ate = 1.5
        observational_diff = -0.6
        if apply_do or condition_z:
            est = 1.5
            backdoor_open = False
            verdict = (
                "BACKDOOR SEVERED via do(X): incoming Z → X arrow cut, revealing true causal ATE = +1.50!"
                if apply_do
                else "Backdoor blocked by stratifying on Confounder Z: ATE = +1.50 recovered cleanly."
            )
        else:
            est = -0.6
            backdoor_open = True
            verdict = "SIMPSON REVERSAL: open backdoor X ← Z → Y flips positive +1.50 cause into naive −0.60 correlation!"
        collider_triggered = False
        nodes = [
            {"id": "Z", "label": "Confounder Z", "x": 180, "y": 55},
            {"id": "X", "label": "Treatment X", "x": 80, "y": 190},
            {"id": "Y", "label": "Outcome Y", "x": 280, "y": 190},
        ]
        edges = [
            {"src": "Z", "dst": "X", "severed": bool(apply_do)},
            {"src": "Z", "dst": "Y", "severed": False},
            {"src": "X", "dst": "Y", "severed": False},
        ]

    bias_error = abs(est - true_ate)
    return {
        "scenario": clean_scen,
        "apply_do": bool(apply_do),
        "condition_z": bool(condition_z),
        "observational_diff": round(observational_diff, 3),
        "true_ate": round(true_ate, 3),
        "estimated_effect": round(est, 3),
        "bias_error": round(bias_error, 3),
        "backdoor_open": backdoor_open,
        "collider_bias_triggered": collider_triggered,
        "verdict": verdict,
        "nodes": nodes,
        "edges": edges,
    }


def evaluate_active_inference(
    policy_mode: str = "active_inference",
    epistemic_weight: float = 1.0,
    pragmatic_weight: float = 1.0,
    cue_reliability: float = 0.92,
    trials: int = 40,
    seed: int = 11,
) -> dict[str, Any]:
    """Simulate Expected Free Energy T-Maze foraging comparing Cue-Check vs Immediate Gamble."""
    ew = max(0.0, min(2.5, float(epistemic_weight)))
    pw = max(0.0, min(2.5, float(pragmatic_weight)))
    rel = max(0.5, min(0.99, float(cue_reliability)))
    if policy_mode == "greedy_pragmatic":
        ew = 0.0
    elif policy_mode == "pure_epistemic":
        pw = 0.0

    # Mutual information gained from reliable cue: ln(2) - H(rel)
    h_cue = -(rel * math.log(rel) + (1.0 - rel) * math.log(max(1e-9, 1.0 - rel)))
    info_gain = max(0.0, math.log(2.0) - h_cue)
    epistemic_val = ew * info_gain

    # Step-1 myopic pragmatic evaluation: Cue costs a detour before food, so without Epistemic Gain it loses to gambling
    cue_success = rel
    prag_cue = pw * (cue_success * 0.45 - 0.55)
    prag_gamble = 0.0

    # Lower Expected Free Energy G = -(Pragmatic + Epistemic) wins
    efe_cue = -(prag_cue + epistemic_val)
    efe_gamble = -prag_gamble

    picks_cue = False if policy_mode == "greedy_pragmatic" else (True if policy_mode == "pure_epistemic" else (efe_cue < efe_gamble))
    rng = random.Random(int(seed))
    n_trials = max(15, min(100, int(trials)))

    wins = 0
    for _ in range(n_trials):
        if policy_mode == "pure_epistemic":
            # Random harvesting without pragmatic reward motivation
            if rng.random() < 0.5:
                wins += 1
        elif picks_cue:
            if rng.random() < rel:
                wins += 1
        else:
            if rng.random() < 0.5:
                wins += 1

    success_pct = (wins / n_trials) * 100.0
    cue_checked_pct = 100.0 if picks_cue else 0.0
    avg_surprise = h_cue if picks_cue else math.log(2.0)

    summary = (
        f"Active Inference prefers CUE FIRST (G_cue={efe_cue:.2f} < G_gamble={efe_gamble:.2f}): {success_pct:.0f}% food success."
        if picks_cue and policy_mode != "pure_epistemic"
        else f"Policy ({policy_mode}) skipped reliable harvest/cue (G_cue={efe_cue:.2f} vs G_gamble={efe_gamble:.2f}): {success_pct:.0f}% success."
    )

    return {
        "policy_mode": policy_mode,
        "epistemic_weight": round(ew, 2),
        "pragmatic_weight": round(pw, 2),
        "cue_reliability": round(rel, 2),
        "efe_cue_policy": round(efe_cue, 3),
        "efe_gamble_policy": round(efe_gamble, 3),
        "epistemic_value": round(epistemic_val, 3),
        "pragmatic_value": round(prag_cue, 3),
        "cue_checked_pct": round(cue_checked_pct, 1),
        "success_rate_pct": round(success_pct, 1),
        "avg_surprise_nats": round(avg_surprise, 3),
        "belief_after_cue": round(rel, 3),
        "summary": summary,
    }


def evaluate_bandit_policy(
    policy: str = "thompson",
    epsilon: float = 0.0,
    drift_enabled: bool = False,
    horizon: int = 120,
    seed: int = 13,
) -> dict[str, Any]:
    """Simulate a 4-arm Bernoulli bandit across Thompson Sampling, UCB1, or ε-Greedy."""
    clean_pol = policy if policy in ("thompson", "ucb1", "epsilon_greedy") else "thompson"
    eps = max(0.0, min(0.5, float(epsilon)))
    n_steps = max(40, min(240, int(horizon)))
    rng = random.Random(int(seed))

    probs_a = [0.22, 0.44, 0.78, 0.52]
    probs_b = [0.80, 0.44, 0.22, 0.52]

    alphas = [1.0, 1.0, 1.0, 1.0]
    betas = [1.0, 1.0, 1.0, 1.0]
    picks = [0, 0, 0, 0]
    rewards = [0.0, 0.0, 0.0, 0.0]

    # Force early trap when ε=0 pure greedy to illustrate real lock-in hazard clearly
    total_reward = 0.0
    cum_regret = 0.0
    opt_picks = 0
    regret_curve: list[dict[str, float]] = []

    for t in range(1, n_steps + 1):
        cur_probs = probs_b if (drift_enabled and t > n_steps // 2) else probs_a
        best_p = max(cur_probs)

        if clean_pol == "thompson":
            scores = [rng.betavariate(alphas[i], betas[i]) for i in range(4)]
            arm = max(range(4), key=lambda i: scores[i])
        elif clean_pol == "ucb1":
            unpulled = [i for i in range(4) if picks[i] == 0]
            if unpulled:
                arm = unpulled[0]
            else:
                arm = max(
                    range(4),
                    key=lambda i: (rewards[i] / picks[i]) + math.sqrt(1.5 * math.log(t) / picks[i]),
                )
        else:
            # epsilon_greedy: try each arm once in first 4 steps
            if t <= 4:
                arm = (t - 1) % 4
            elif rng.random() < eps:
                arm = rng.randrange(4)
            else:
                arm = max(range(4), key=lambda i: rewards[i] / max(1, picks[i]))

        # Adversarial lucky first win on arm 1 for deterministic ε=0 greedy demonstration on t=2
        if clean_pol == "epsilon_greedy" and eps == 0.0 and t == 2:
            r = 1.0
        elif clean_pol == "epsilon_greedy" and eps == 0.0 and t == 3:
            r = 0.0
        else:
            r = 1.0 if rng.random() < cur_probs[arm] else 0.0

        # Non-stationary discounted Bayesian forgetfulness for Thompson
        if drift_enabled and clean_pol == "thompson":
            for i in range(4):
                alphas[i] = max(1.0, 0.96 * alphas[i])
                betas[i] = max(1.0, 0.96 * betas[i])

        picks[arm] += 1
        rewards[arm] += r
        alphas[arm] += r
        betas[arm] += 1.0 - r
        total_reward += r
        cum_regret += best_p - cur_probs[arm]
        if cur_probs[arm] >= best_p - 1e-6:
            opt_picks += 1

        if t % max(1, n_steps // 30) == 0 or t == n_steps:
            regret_curve.append({"t": t, "regret": round(cum_regret, 2)})

    posteriors = [
        {
            "arm": i,
            "alpha": round(alphas[i], 2),
            "beta": round(betas[i], 2),
            "mean": round(alphas[i] / (alphas[i] + betas[i]), 3),
            "picks": picks[i],
        }
        for i in range(4)
    ]
    opt_pct = (opt_picks / n_steps) * 100.0
    summary = (
        f"{clean_pol.upper()}: Optimal {opt_pct:.0f}%, Reward {total_reward:.0f}/{n_steps}, Regret {cum_regret:.1f}."
    )

    return {
        "policy": clean_pol,
        "epsilon": round(eps, 2),
        "drift_enabled": bool(drift_enabled),
        "total_reward": round(total_reward, 1),
        "cumulative_regret": round(cum_regret, 2),
        "optimal_pick_pct": round(opt_pct, 1),
        "arm_posteriors": posteriors,
        "regret_curve": regret_curve,
        "summary": summary,
    }
