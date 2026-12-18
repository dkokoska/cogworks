"""Deterministic evaluators for Network Topology, Site Percolation & SIR, Kuramoto Sync, and Ising/PageRank."""

from __future__ import annotations

from collections import deque
import math
import random
from typing import Any


def _bfs_components(active_nodes: list[int], adj: dict[int, set[int]]) -> list[list[int]]:
    visited: set[int] = set()
    comps: list[list[int]] = []
    for start in active_nodes:
        if start in visited:
            continue
        q = deque([start])
        visited.add(start)
        comp: list[int] = []
        while q:
            u = q.popleft()
            comp.append(u)
            for v in adj.get(u, ()):
                if v not in visited:
                    visited.add(v)
                    q.append(v)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    return comps


def _build_graph(model: str, n: int, rewire_p: float, rng: random.Random) -> dict[int, set[int]]:
    adj: dict[int, set[int]] = {i: set() for i in range(n)}
    if model == "barabasi_albert":
        # 4-node seed clique
        m0 = min(4, n)
        for i in range(m0):
            for j in range(i + 1, m0):
                adj[i].add(j)
                adj[j].add(i)
        degree_bag: list[int] = []
        for i in range(m0):
            degree_bag.extend([i] * max(1, len(adj[i])))
        for new_v in range(m0, n):
            targets: set[int] = set()
            tries = 0
            while len(targets) < min(2, new_v) and tries < 60:
                tries += 1
                targets.add(rng.choice(degree_bag))
            if len(targets) < min(2, new_v):
                for cand in range(new_v):
                    if cand not in targets:
                        targets.add(cand)
                    if len(targets) >= min(2, new_v):
                        break
            for t in targets:
                adj[new_v].add(t)
                adj[t].add(new_v)
                degree_bag.append(new_v)
                degree_bag.append(t)
    else:
        # Watts–Strogatz k=4 ring lattice + stochastic shortcut rewiring
        for i in range(n):
            for step in (1, 2):
                j = (i + step) % n
                adj[i].add(j)
                adj[j].add(i)
        for i in range(n):
            for step in (1, 2):
                orig_j = (i + step) % n
                if rng.random() < rewire_p:
                    cands = [c for c in range(n) if c != i and c not in adj[i]]
                    if cands and len(adj[orig_j]) > 1:
                        adj[i].discard(orig_j)
                        adj[orig_j].discard(i)
                        target = rng.choice(cands)
                        adj[i].add(target)
                        adj[target].add(i)
    return adj


def evaluate_network_topology(
    model: str = "watts_strogatz",
    n_nodes: int = 28,
    rewire_p: float = 0.12,
    attack_mode: str = "none",
    remove_count: int = 0,
    seed: int = 7,
) -> dict[str, Any]:
    """Generate Watts–Strogatz or Barabási–Albert network and measure clustering, path length & attack fragility."""
    clean_model = "barabasi_albert" if model == "barabasi_albert" else "watts_strogatz"
    n = max(12, min(48, int(n_nodes)))
    p = max(0.0, min(1.0, float(rewire_p)))
    k_rem = max(0, min(n - 4, int(remove_count)))
    rng = random.Random(int(seed))

    adj = _build_graph(clean_model, n, p, rng)

    removed: set[int] = set()
    if k_rem > 0 and attack_mode in ("random", "targeted"):
        if attack_mode == "targeted":
            ordered = sorted(range(n), key=lambda u: (-len(adj[u]), u))
            removed = set(ordered[:k_rem])
        else:
            removed = set(rng.sample(range(n), k_rem))

    surviving = [i for i in range(n) if i not in removed]
    surv_adj: dict[int, set[int]] = {
        u: {v for v in adj[u] if v not in removed}
        for u in surviving
    }

    comps = _bfs_components(surviving, surv_adj)
    giant = set(comps[0]) if comps else set()
    giant_pct = (len(giant) / max(1, len(surviving))) * 100.0

    # Average clustering across surviving nodes
    clust_sum = 0.0
    for u in surviving:
        nbrs = list(surv_adj[u])
        deg = len(nbrs)
        if deg < 2:
            continue
        links = 0
        for a_i in range(deg):
            na = nbrs[a_i]
            for b_i in range(a_i + 1, deg):
                if nbrs[b_i] in surv_adj[na]:
                    links += 1
        clust_sum += (2.0 * links) / (deg * (deg - 1))
    avg_clustering = clust_sum / max(1, len(surviving))

    # Exact APSP inside giant component
    dist_sum = 0
    dist_pairs = 0
    giant_list = sorted(giant)
    for s in giant_list:
        seen = {s: 0}
        q = deque([s])
        while q:
            u = q.popleft()
            d = seen[u]
            for v in surv_adj[u]:
                if v not in seen:
                    seen[v] = d + 1
                    q.append(v)
        for t in giant_list:
            if t > s and t in seen:
                dist_sum += seen[t]
                dist_pairs += 1
    avg_path = (dist_sum / dist_pairs) if dist_pairs > 0 else 0.0

    degs = [len(surv_adj[u]) for u in surviving]
    max_deg = max(degs) if degs else 0

    # Degree histogram (buckets 0..10+)
    hist = [0] * 11
    for d in degs:
        hist[min(10, d)] += 1

    # Circle/radial coordinates for SVG preview
    nodes_out = []
    for i in range(n):
        angle = (2.0 * math.pi * i) / n - math.pi / 2.0
        deg_full = len(adj[i])
        r = 0.62 if (clean_model == "barabasi_albert" and deg_full >= 6) else 1.0
        nodes_out.append(
            {
                "id": i,
                "x": round(r * math.cos(angle), 3),
                "y": round(r * math.sin(angle), 3),
                "degree": len(surv_adj.get(i, ())),
                "removed": i in removed,
                "in_giant": i in giant,
            }
        )

    edges_out = [
        [u, v]
        for u in surviving
        for v in surv_adj[u]
        if u < v
    ]

    summary = (
        f"{'Scale-Free BA' if clean_model == 'barabasi_albert' else f'Small-World WS (p={p:.2f})'}: "
        f"Giant {giant_pct:.0f}%, C={avg_clustering:.2f}, L={avg_path:.2f}, MaxDeg={max_deg}."
    )

    return {
        "model": clean_model,
        "n_nodes": n,
        "rewire_p": round(p, 3),
        "attack_mode": attack_mode,
        "remove_count": k_rem,
        "avg_clustering": round(avg_clustering, 3),
        "avg_path_length": round(avg_path, 3),
        "giant_component_pct": round(giant_pct, 1),
        "max_degree": max_deg,
        "degree_hist": hist,
        "summary": summary,
        "nodes": nodes_out,
        "edges": edges_out,
    }


def evaluate_percolation_epidemic(
    mode: str = "percolation",
    p_open: float = 0.60,
    grid_size: int = 18,
    vaccination_mode: str = "none",
    vac_pct: int = 20,
    seed: int = 11,
) -> dict[str, Any]:
    """Evaluate 2D site percolation spanning clusters OR scale-free SIR targeted hub immunization."""
    clean_mode = "epidemic" if mode == "epidemic" else "percolation"
    rng = random.Random(int(seed))
    sz = max(10, min(28, int(grid_size)))
    p = max(0.05, min(0.95, float(p_open)))

    if clean_mode == "epidemic":
        # Deterministic 42-node Barabasi-Albert contact graph
        n = 42
        adj = _build_graph("barabasi_albert", n, 0.0, random.Random(42))
        vac_n = int((max(0, min(80, int(vac_pct))) / 100.0) * n)
        immune: set[int] = set()
        if vac_n > 0:
            if vaccination_mode == "hub_targeted":
                ranked = sorted(range(n), key=lambda u: (-len(adj[u]), u))
                immune = set(ranked[:vac_n])
            elif vaccination_mode == "random":
                immune = set(rng.sample(range(n), vac_n))

        susceptible = [i for i in range(n) if i not in immune]
        # Compute degree moments over un-immunized edges cleanly
        rem_degs = [sum(1 for v in adj[u] if v not in immune) for u in susceptible]
        k1 = sum(rem_degs) / max(1, len(rem_degs))
        k2 = sum(d * d for d in rem_degs) / max(1, len(rem_degs))
        transmissibility = 0.34
        r_eff = transmissibility * ((k2 - k1) / max(0.2, k1)) if k1 > 0 else 0.0

        # Run 3 deterministic seeded SIR trials and average attack % cleanly
        tot_infected = 0
        peak_frac = 0.0
        trials = 3
        for t_idx in range(trials):
            sim_rng = random.Random(100 + int(seed) + t_idx)
            cands = [u for u in susceptible if rem_degs[susceptible.index(u)] > 0]
            if not cands:
                continue
            state = {u: 0 for u in susceptible}
            # Seed 2 infections in biggest surviving hub/nodes to avoid accidental dud seeds
            seeds_sorted = sorted(cands, key=lambda u: (-len(adj[u]), u))
            for seed_u in seeds_sorted[:2]:
                state[seed_u] = 1
            for _step in range(18):
                next_state = dict(state)
                active_i = [u for u, st in state.items() if st == 1]
                peak_frac = max(peak_frac, len(active_i) / n)
                if not active_i:
                    break
                for u in active_i:
                    for v in adj[u]:
                        if state.get(v) == 0 and sim_rng.random() < transmissibility:
                            next_state[v] = 1
                    next_state[u] = 2
                state = next_state
            tot_infected += sum(1 for st in state.values() if st in (1, 2))

        attack_pct = (tot_infected / (trials * n)) * 100.0
        herd_blocked = attack_pct < 18.0
        summary = (
            f"Hub Vaccination ({vac_pct}%) crushed attack to {attack_pct:.1f}% (R_eff≈{r_eff:.2f})."
            if vaccination_mode == "hub_targeted"
            else f"{vaccination_mode.title()} SIR ({vac_pct}% vac): {attack_pct:.1f}% infected (R_eff≈{r_eff:.2f})."
        )
        return {
            "mode": "epidemic",
            "p_open": round(p, 3),
            "critical_pc": 0.5927,
            "spanning_cluster": False,
            "giant_fraction": 0.0,
            "cluster_count": 0,
            "phase": "herd_protected" if herd_blocked else "epidemic_spread",
            "vaccination_mode": vaccination_mode,
            "vac_pct": int(vac_pct),
            "r_eff": round(r_eff, 2),
            "infected_peak_pct": round(peak_frac * 100.0, 1),
            "final_attack_pct": round(attack_pct, 1),
            "herd_blocked": herd_blocked,
            "summary": summary,
            "grid": [],
        }

    # 2D Site Percolation
    open_mask = [1 if rng.random() < p else 0 for _ in range(sz * sz)]
    labels = [-1] * (sz * sz)
    comp_sizes: list[int] = []
    spanning = False
    largest_cid = -1
    largest_sz = 0

    cid = 0
    for idx in range(sz * sz):
        if open_mask[idx] == 0 or labels[idx] != -1:
            continue
        q = deque([idx])
        labels[idx] = cid
        cells: list[int] = []
        min_r, max_r = sz, -1
        while q:
            cur = q.popleft()
            cells.append(cur)
            r, c = divmod(cur, sz)
            min_r = min(min_r, r)
            max_r = max(max_r, r)
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < sz and 0 <= nc < sz:
                    nidx = nr * sz + nc
                    if open_mask[nidx] == 1 and labels[nidx] == -1:
                        labels[nidx] = cid
                        q.append(nidx)
        comp_sizes.append(len(cells))
        if min_r == 0 and max_r == sz - 1:
            spanning = True
        if len(cells) > largest_sz:
            largest_sz = len(cells)
            largest_cid = cid
        cid += 1

    # Encode grid: 0=blocked, 1=open non-giant, 2=largest/spanning cluster
    grid_out = [
        0 if open_mask[i] == 0 else (2 if labels[i] == largest_cid else 1)
        for i in range(sz * sz)
    ]
    giant_frac = largest_sz / float(sz * sz)
    phase = "supercritical_spanning" if spanning else ("critical_near_pc" if abs(p - 0.5927) <= 0.04 else "subcritical_islands")
    summary = (
        f"SPANNING cluster bridges lattice (p={p:.2f} > p_c=0.593, giant {giant_frac*100:.1f}%)."
        if spanning
        else f"Subcritical clusters ({cid} islands, max {giant_frac*100:.1f}% lattice, no span)."
    )

    return {
        "mode": "percolation",
        "p_open": round(p, 3),
        "critical_pc": 0.5927,
        "spanning_cluster": spanning,
        "giant_fraction": round(giant_frac, 3),
        "cluster_count": cid,
        "phase": phase,
        "vaccination_mode": vaccination_mode,
        "vac_pct": int(vac_pct),
        "r_eff": 0.0,
        "infected_peak_pct": 0.0,
        "final_attack_pct": 0.0,
        "herd_blocked": False,
        "summary": summary,
        "grid": grid_out,
    }


def evaluate_kuramoto_sync(
    coupling_k: float = 3.2,
    freq_spread: float = 0.85,
    n_osc: int = 32,
    steps: int = 120,
    seed: int = 5,
) -> dict[str, Any]:
    """Integrate coupled Kuramoto oscillators and return complex order parameter r(t)."""
    k_val = max(0.0, min(8.0, float(coupling_k)))
    sigma = max(0.1, min(3.0, float(freq_spread)))
    n = max(12, min(64, int(n_osc)))
    n_steps = max(40, min(200, int(steps)))
    rng = random.Random(int(seed))

    raw_omegas = [rng.gauss(0.0, sigma) for _ in range(n)]
    mean_om = sum(raw_omegas) / n
    omegas = [w - mean_om for w in raw_omegas]
    thetas = [rng.uniform(0.0, 2.0 * math.pi) for _ in range(n)]

    dt = 0.08
    r_history: list[dict[str, float]] = []

    def order_param(phs: list[float]) -> tuple[float, float]:
        cx = sum(math.cos(th) for th in phs) / n
        sx = sum(math.sin(th) for th in phs) / n
        return math.hypot(cx, sx), math.atan2(sx, cx)

    for step in range(n_steps):
        r_now, psi_now = order_param(thetas)
        if step % max(1, n_steps // 30) == 0 or step == n_steps - 1:
            r_history.append({"t": round(step * dt, 2), "r": round(r_now, 4)})
        # Mean-field O(N) identity: (K/N) sum sin(theta_j - theta_i) == K * r * sin(psi - theta_i)
        thetas = [
            (thetas[i] + dt * (omegas[i] + k_val * r_now * math.sin(psi_now - thetas[i]))) % (2.0 * math.pi)
            for i in range(n)
        ]

    final_r, final_psi = order_param(thetas)
    critical_kc = math.sqrt(8.0 / math.pi) * sigma
    is_synced = final_r >= 0.65
    summary = (
        f"Synchronized collective lock (r={final_r:.2f}, K={k_val:.2f} > Kc={critical_kc:.2f})."
        if is_synced
        else f"Incoherent or partial drift (r={final_r:.2f}, Kc≈{critical_kc:.2f})."
    )

    return {
        "coupling_k": round(k_val, 3),
        "freq_spread": round(sigma, 3),
        "critical_kc": round(critical_kc, 3),
        "order_r": round(final_r, 3),
        "mean_psi": round(final_psi, 3),
        "is_synced": is_synced,
        "summary": summary,
        "r_history": r_history,
        "final_phases": [round(th, 3) for th in thetas],
    }


def evaluate_ising_pagerank(
    mode: str = "ising",
    temperature: float = 2.27,
    ext_field: float = 0.0,
    damping: float = 0.85,
    hub_boost: bool = False,
    seed: int = 9,
) -> dict[str, Any]:
    """Simulate 2D Ising Metropolis spin lattice across Tc=2.269 OR spectral PageRank power iteration."""
    clean_mode = "pagerank" if mode == "pagerank" else "ising"
    rng = random.Random(int(seed))

    if clean_mode == "pagerank":
        alpha = max(0.15, min(0.99, float(damping)))
        labels = ["Home Hub", "Physics", "Networks", "Biology", "ML Papers", "Wiki Index", "Blog A", "Leaf Note"]
        n = len(labels)
        # Directed edges (from -> to)
        edges = [
            (0, 1), (0, 2), (0, 5),
            (1, 0), (1, 2),
            (2, 0), (2, 4), (2, 5),
            (3, 2), (3, 5),
            (4, 2), (4, 0),
            (5, 0), (5, 1), (5, 3),
            (6, 0), (6, 4),
            (7, 2),
        ]
        if hub_boost:
            edges.extend([(1, 4), (5, 4), (3, 4)])

        out_links: dict[int, list[int]] = {i: [] for i in range(n)}
        for u, v in edges:
            out_links[u].append(v)

        ranks = [1.0 / n] * n
        for _ in range(32):
            nxt = [(1.0 - alpha) / n] * n
            dangling_mass = sum(ranks[i] for i in range(n) if not out_links[i])
            for i in range(n):
                if out_links[i]:
                    share = alpha * ranks[i] / len(out_links[i])
                    for v in out_links[i]:
                        nxt[v] += share
            if dangling_mass > 0.0:
                d_share = alpha * dangling_mass / n
                for j in range(n):
                    nxt[j] += d_share
            ranks = nxt

        ranked = [
            {"id": i, "label": labels[i], "score": round(ranks[i], 4)}
            for i in range(n)
        ]
        top = max(ranked, key=lambda x: x["score"])
        summary = f"Top PageRank: {top['label']} ({top['score']*100:.1f}%) with α={alpha:.2f} (|λ₂|≤α)."
        return {
            "mode": "pagerank",
            "temperature": float(temperature),
            "critical_tc": 2.269,
            "magnetization": 0.0,
            "energy_per_spin": 0.0,
            "phase": "spectral_stationary",
            "damping": round(alpha, 2),
            "top_node": top["label"],
            "summary": summary,
            "ranks": ranked,
        }

    # 2D 16x16 Ising Metropolis sweep
    t_val = max(0.3, min(5.0, float(temperature)))
    h_val = max(-1.5, min(1.5, float(ext_field)))
    L = 16
    tc = 2.0 / math.log(1.0 + math.sqrt(2.0))
    init_val = 1 if t_val <= tc + 0.15 else None
    spins = [
        [init_val if init_val is not None else rng.choice((-1, 1)) for _ in range(L)]
        for _ in range(L)
    ]

    for _sweep in range(42):
        for r in range(L):
            for c in range(L):
                s = spins[r][c]
                nbr_sum = (
                    spins[(r + 1) % L][c]
                    + spins[(r - 1) % L][c]
                    + spins[r][(c + 1) % L]
                    + spins[r][(c - 1) % L]
                )
                dE = 2.0 * s * (nbr_sum + h_val)
                if dE <= 0.0 or rng.random() < math.exp(-dE / t_val):
                    spins[r][c] = -s

    mag = abs(sum(spins[r][c] for r in range(L) for c in range(L))) / float(L * L)
    energy = 0.0
    for r in range(L):
        for c in range(L):
            energy -= spins[r][c] * (spins[(r + 1) % L][c] + spins[r][(c + 1) % L])
    energy_per_spin = energy / float(L * L)
    phase = "ordered_ferromagnet" if t_val < tc - 0.15 else ("critical_fractal" if abs(t_val - tc) <= 0.15 else "disordered_paramagnet")
    summary = f"Ising T={t_val:.2f} (Tc=2.27): |M|={mag:.2f}, E/N={energy_per_spin:.2f} ({phase})."

    return {
        "mode": "ising",
        "temperature": round(t_val, 3),
        "critical_tc": round(tc, 3),
        "magnetization": round(mag, 3),
        "energy_per_spin": round(energy_per_spin, 3),
        "phase": phase,
        "damping": float(damping),
        "top_node": "",
        "summary": summary,
        "ranks": [],
    }
