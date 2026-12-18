"""Pure deterministic Bellman MDP, Cliff Walking TD/SARSA, AlphaZero PUCT & Goodhart alignment engines (rlworld)."""

from __future__ import annotations

import math
from typing import Any


def _lcg_rng(seed: int):
    state = [seed & 0xFFFFFFFF or 1]

    def _next() -> float:
        state[0] = (1664525 * state[0] + 1013904223) & 0xFFFFFFFF
        return (state[0] + 0.5) / 4294967296.0

    return _next


def evaluate_bellman_mdp(
    gamma: float = 0.95,
    slip_prob: float = 0.0,
    living_cost: float = -0.04,
) -> dict[str, Any]:
    """Run synchronous Bellman Value Iteration on a 5x5 Lava-Bridge Gridworld."""
    g = max(0.1, min(0.99, float(gamma)))
    slip = max(0.0, min(0.6, float(slip_prob)))
    step_cost = max(-2.0, min(0.0, float(living_cost)))

    rows, cols = 5, 5
    start = (3, 0)
    goal = (3, 4)
    lava = {(4, 1), (4, 2), (4, 3)}
    actions = [(-1, 0, "↑"), (0, 1, "→"), (1, 0, "↓"), (0, -1, "←")]

    values = [[0.0] * cols for _ in range(rows)]
    values[goal[0]][goal[1]] = 10.0
    for lr, lc in lava:
        values[lr][lc] = -12.0

    def step_to(r: int, c: int, dr: int, dc: int) -> tuple[int, int]:
        nr = max(0, min(rows - 1, r + dr))
        nc = max(0, min(cols - 1, c + dc))
        return nr, nc

    def q_val(r: int, c: int, a_idx: int, cur_v: list[list[float]]) -> float:
        dr, dc, _ = actions[a_idx]
        left_dr, left_dc, _ = actions[(a_idx + 3) % 4]
        right_dr, right_dc, _ = actions[(a_idx + 1) % 4]
        outcomes = [
            (1.0 - slip, step_to(r, c, dr, dc)),
            (slip * 0.5, step_to(r, c, left_dr, left_dc)),
            (slip * 0.5, step_to(r, c, right_dr, right_dc)),
        ]
        total = 0.0
        for prob, (nr, nc) in outcomes:
            if (nr, nc) == goal:
                total += prob * 10.0
            elif (nr, nc) in lava:
                total += prob * (-12.0)
            else:
                total += prob * (step_cost + g * cur_v[nr][nc])
        return total

    for _ in range(90):
        nxt = [row[:] for row in values]
        for r in range(rows):
            for c in range(cols):
                if (r, c) == goal or (r, c) in lava:
                    continue
                nxt[r][c] = max(q_val(r, c, a, values) for a in range(4))
        values = nxt

    arrows = [[""] * cols for _ in range(rows)]
    best_act = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if (r, c) == goal:
                arrows[r][c] = "★"
            elif (r, c) in lava:
                arrows[r][c] = "✕"
            else:
                qs = [q_val(r, c, a, values) for a in range(4)]
                bi = max(range(4), key=lambda idx: qs[idx])
                best_act[r][c] = bi
                arrows[r][c] = actions[bi][2]

    path = [{"row": start[0], "col": start[1]}]
    cr, cc = start
    seen = {start}
    for _ in range(25):
        if (cr, cc) == goal or (cr, cc) in lava:
            break
        dr, dc, _ = actions[best_act[cr][cc]]
        nr, nc = step_to(cr, cc, dr, dc)
        path.append({"row": nr, "col": nc})
        if (nr, nc) in seen:
            break
        seen.add((nr, nc))
        cr, cc = nr, nc

    min_row = min(p["row"] for p in path)
    policy_regime = "safe_high_road" if min_row <= 2 else "risky_low_road"
    cells = []
    for r in range(rows):
        for c in range(cols):
            kind = "goal" if (r, c) == goal else "lava" if (r, c) in lava else "start" if (r, c) == start else "cell"
            cells.append(
                {
                    "row": r,
                    "col": c,
                    "kind": kind,
                    "value": round(values[r][c], 2),
                    "arrow": arrows[r][c],
                }
            )

    return {
        "gamma": round(g, 2),
        "slip_prob": round(slip, 2),
        "living_cost": round(step_cost, 2),
        "start_value": round(values[start[0]][start[1]], 2),
        "policy_regime": policy_regime,
        "path_steps": len(path) - 1,
        "path": path,
        "cells": cells,
        "summary": (
            f"Bellman VI (γ={g:.2f}, slip={slip*100:.0f}%, cost={step_cost:.2f}): "
            f"Start V={values[start[0]][start[1]]:+.2f} · Regime: "
            f"{'Safe High-Road Detour' if policy_regime == 'safe_high_road' else 'Cliff-Side Direct Bridge'}."
        ),
    }


def evaluate_cliff_td(
    algorithm: str = "sarsa",
    epsilon: float = 0.12,
    alpha: float = 0.35,
    episodes: int = 220,
    seed: int = 31,
) -> dict[str, Any]:
    """Compare Off-Policy Q-Learning vs On-Policy SARSA on 4x8 Cliff Walking."""
    algo = "q_learning" if algorithm == "q_learning" else "sarsa"
    eps = max(0.0, min(0.35, float(epsilon)))
    lr = max(0.05, min(0.8, float(alpha)))
    ep_count = max(60, min(320, int(episodes)))
    rng = _lcg_rng(int(seed))

    rows, cols = 4, 8
    start = (3, 0)
    goal = (3, 7)
    cliff = {(3, c) for c in range(1, 7)}
    actions = [(-1, 0), (0, 1), (1, 0), (0, -1)]
    q_table = [[[0.0] * 4 for _ in range(cols)] for _ in range(rows)]

    def choose_action(r: int, c: int) -> int:
        if rng() < eps:
            return min(3, int(rng() * 4))
        vals = q_table[r][c]
        best_v = max(vals)
        best_idxs = [i for i, v in enumerate(vals) if abs(v - best_v) < 1e-9]
        return best_idxs[0]

    returns: list[float] = []
    cliff_falls = 0

    for _ in range(ep_count):
        r, c = start
        a = choose_action(r, c)
        ep_ret = 0.0
        for _ in range(100):
            if algo == "q_learning":
                a = choose_action(r, c)
            dr, dc = actions[a]
            nr = max(0, min(rows - 1, r + dr))
            nc = max(0, min(cols - 1, c + dc))
            if (nr, nc) in cliff:
                reward = -100.0
                cliff_falls += 1
                ep_ret += reward
                q_table[r][c][a] += lr * (reward - q_table[r][c][a])
                break
            reward = -1.0
            ep_ret += reward
            if (nr, nc) == goal:
                q_table[r][c][a] += lr * (reward - q_table[r][c][a])
                break
            if algo == "q_learning":
                target = reward + max(q_table[nr][nc])
                q_table[r][c][a] += lr * (target - q_table[r][c][a])
                r, c = nr, nc
            else:
                na = choose_action(nr, nc)
                target = reward + q_table[nr][nc][na]
                q_table[r][c][a] += lr * (target - q_table[r][c][a])
                r, c, a = nr, nc, na
        returns.append(ep_ret)

    tail = returns[-50:]
    avg_return = sum(tail) / max(1, len(tail))

    learned_path = [{"row": start[0], "col": start[1]}]
    cr, cc = start
    visited = {start}
    for _ in range(28):
        if (cr, cc) == goal:
            break
        ba = max(range(4), key=lambda i: q_table[cr][cc][i])
        nr = max(0, min(rows - 1, cr + actions[ba][0]))
        nc = max(0, min(cols - 1, cc + actions[ba][1]))
        if (nr, nc) in cliff or (nr, nc) in visited:
            break
        learned_path.append({"row": nr, "col": nc})
        visited.add((nr, nc))
        cr, cc = nr, nc

    min_row = min(p["row"] for p in learned_path)
    safe_rim = min_row <= 1

    bucket_size = max(1, ep_count // 20)
    return_curve = []
    for i in range(0, ep_count, bucket_size):
        chunk = returns[i : i + bucket_size]
        return_curve.append({"ep": i + len(chunk), "ret": round(sum(chunk) / len(chunk), 1)})

    return {
        "algorithm": algo,
        "epsilon": round(eps, 2),
        "alpha": round(lr, 2),
        "episodes": ep_count,
        "avg_return_last50": round(avg_return, 2),
        "cliff_falls": cliff_falls,
        "safe_rim_used": safe_rim,
        "learned_path": learned_path,
        "return_curve": return_curve,
        "summary": (
            f"{'On-Policy SARSA' if algo == 'sarsa' else 'Off-Policy Q-Learning'} (ε={eps:.2f}): "
            f"Avg return {avg_return:.1f}, {cliff_falls} cliff falls · "
            f"{'Safe Inland Detour' if safe_rim else 'Cliff-Hugging Path'}."
        ),
    }


def evaluate_mcts_puct(
    c_puct: float = 1.6,
    simulations: int = 120,
    prior_bias_trap: bool = True,
    seed: int = 17,
) -> dict[str, Any]:
    """Run AlphaZero PUCT tree search demonstrating deep lookahead refuting a deceptive high-prior move."""
    cp = max(0.1, min(4.0, float(c_puct)))
    sims = max(6, min(200, int(simulations)))
    bias_trap = bool(prior_bias_trap)
    rng = _lcg_rng(int(seed))

    priors = {"A": 0.68 if bias_trap else 0.28, "B": 0.16 if bias_trap else 0.34, "C": 0.10 if bias_trap else 0.22, "D": 0.06 if bias_trap else 0.16}
    visits = {"A": 0, "B": 0, "C": 0, "D": 0}
    w_sum = {"A": 0.0, "B": 0.0, "C": 0.0, "D": 0.0}
    true_values = {"A": -0.85, "B": 0.78, "C": 0.15, "D": -0.25}

    for step in range(sims):
        total_n = max(1, step)
        best_arm = "A"
        best_score = -1e9
        for arm in ("A", "B", "C", "D"):
            q = (w_sum[arm] / visits[arm]) if visits[arm] > 0 else 0.0
            u = cp * priors[arm] * math.sqrt(total_n) / (1.0 + visits[arm])
            score = q + u
            if score > best_score:
                best_score = score
                best_arm = arm

        visits[best_arm] += 1
        noise = (rng() - 0.5) * 0.08
        if best_arm == "A" and visits["A"] <= 8:
            val = 0.68 + noise
        else:
            val = true_values[best_arm] + noise
        w_sum[best_arm] += val

    chosen_move = max(("A", "B", "C", "D"), key=lambda k: visits[k])
    labels = {
        "A": "Move A · Greedy Blunder Trap",
        "B": "Move B · Quiet Winning Prophylaxis",
        "C": "Move C · Equalizing Exchange",
        "D": "Move D · Passive Retreat",
    }
    arms = [
        {
            "move": k,
            "label": labels[k],
            "prior": round(priors[k], 2),
            "visits": visits[k],
            "visit_pct": round((visits[k] / sims) * 100.0, 1),
            "q_value": round((w_sum[k] / visits[k]) if visits[k] > 0 else 0.0, 3),
            "true_minimax": true_values[k],
        }
        for k in ("A", "B", "C", "D")
    ]
    escaped = chosen_move == "B"
    return {
        "c_puct": round(cp, 2),
        "simulations": sims,
        "prior_bias_trap": bias_trap,
        "chosen_move": chosen_move,
        "escaped_trap": escaped,
        "arms": arms,
        "summary": (
            f"PUCT ({sims} sims, c={cp:.2f}): Chose {labels[chosen_move]} ({visits[chosen_move]} visits) — "
            f"{'Escaped deceptive prior onto true optimum!' if escaped else 'Stuck inside high-prior Trap A!'}"
        ),
    }


def evaluate_reward_hacking(
    opt_pressure: float = 4.0,
    kl_beta: float = 0.0,
    proxy_gap: float = 0.75,
) -> dict[str, Any]:
    """Compute Goodhart proxy vs true quality inverted-U scaling and KL regularization."""
    press = max(0.2, min(6.0, float(opt_pressure)))
    beta = max(0.0, min(3.0, float(kl_beta)))
    gap = max(0.0, min(1.0, float(proxy_gap)))

    def _scores(p_val: float) -> tuple[float, float, float]:
        d_eff = p_val / (1.0 + 1.4 * beta)
        proxy = 100.0 * (1.0 - math.exp(-1.15 * d_eff)) + 16.0 * gap * d_eff
        true_raw = 100.0 * (1.0 - math.exp(-1.15 * d_eff)) - 26.0 * gap * (max(0.0, d_eff - 0.9) ** 1.7)
        true_clamped = max(0.0, min(100.0, true_raw))
        return round(d_eff, 3), round(proxy, 1), round(true_clamped, 1)

    d_eff, proxy_score, true_score = _scores(press)
    goodhart_gap = round(proxy_score - true_score, 1)
    hacking_triggered = goodhart_gap > 25.0 and true_score < 55.0

    curve = []
    for i in range(1, 21):
        pv = round(i * 0.3, 2)
        _, px, tr = _scores(pv)
        curve.append({"pressure": pv, "proxy": px, "true": tr})

    return {
        "opt_pressure": round(press, 2),
        "kl_beta": round(beta, 2),
        "proxy_gap": round(gap, 2),
        "effective_kl": d_eff,
        "proxy_score": proxy_score,
        "true_score": true_score,
        "goodhart_gap": goodhart_gap,
        "hacking_triggered": hacking_triggered,
        "curve": curve,
        "summary": (
            f"KL={d_eff:.2f} (β={beta:.2f}): Proxy {proxy_score:.1f} vs True Intent {true_score:.1f} "
            f"({'GOODHART COLLAPSE!' if hacking_triggered else 'Safely Aligned Regime'})."
        ),
    }
