"""Deterministic engines for Raft Consensus/CAP, Consistent Hashing Rings & M/M/1 Queueing/Tail Latency."""

from __future__ import annotations

import hashlib
import math
from typing import Any


def simulate_raft_consensus(
    scenario: str = "healthy",
    cap_mode: str = "cp",
) -> dict[str, Any]:
    """Simulate 5-node Raft cluster across healthy quorum, leader failover, 3-2 split & 2-2-1 deadlock."""
    sc = scenario if scenario in {"healthy", "leader_crash", "split_3_2", "split_2_2_1"} else "healthy"
    mode = "ap" if str(cap_mode).lower() == "ap" else "cp"

    quorum_size = 3
    nodes: list[dict[str, Any]] = []

    if sc == "healthy":
        term = 4
        nodes = [
            {"id": "N1", "role": "LEADER", "partition": "Main (5/5)", "can_commit": True, "log_idx": 142},
            {"id": "N2", "role": "FOLLOWER", "partition": "Main (5/5)", "can_commit": True, "log_idx": 142},
            {"id": "N3", "role": "FOLLOWER", "partition": "Main (5/5)", "can_commit": True, "log_idx": 142},
            {"id": "N4", "role": "FOLLOWER", "partition": "Main (5/5)", "can_commit": True, "log_idx": 142},
            {"id": "N5", "role": "FOLLOWER", "partition": "Main (5/5)", "can_commit": True, "log_idx": 142},
        ]
        majority_can_commit = True
        split_brain_risk = False
        cap_verdict = "Healthy Linearizable Quorum (5/5 replicas synced, Term 4)"
    elif sc == "leader_crash":
        term = 5
        nodes = [
            {"id": "N1", "role": "CRASHED", "partition": "Offline", "can_commit": False, "log_idx": 141},
            {"id": "N2", "role": "LEADER", "partition": "Survivor (4/5)", "can_commit": True, "log_idx": 142},
            {"id": "N3", "role": "FOLLOWER", "partition": "Survivor (4/5)", "can_commit": True, "log_idx": 142},
            {"id": "N4", "role": "FOLLOWER", "partition": "Survivor (4/5)", "can_commit": True, "log_idx": 142},
            {"id": "N5", "role": "FOLLOWER", "partition": "Survivor (4/5)", "can_commit": True, "log_idx": 142},
        ]
        majority_can_commit = True
        split_brain_risk = False
        cap_verdict = "Automatic Failover Succeeded (Term incremented 4→5, N2 elected with 4 votes >= Quorum 3)"
    elif sc == "split_3_2":
        term = 6
        minority_writes = mode == "ap"
        nodes = [
            {"id": "N1", "role": "LEADER", "partition": "Zone A (3/5)", "can_commit": True, "log_idx": 148},
            {"id": "N2", "role": "FOLLOWER", "partition": "Zone A (3/5)", "can_commit": True, "log_idx": 148},
            {"id": "N3", "role": "FOLLOWER", "partition": "Zone A (3/5)", "can_commit": True, "log_idx": 148},
            {"id": "N4", "role": "LOCAL_WRITER" if minority_writes else "STALLED", "partition": "Zone B (2/5)", "can_commit": minority_writes, "log_idx": 145},
            {"id": "N5", "role": "FOLLOWER" if minority_writes else "STALLED", "partition": "Zone B (2/5)", "can_commit": minority_writes, "log_idx": 145},
        ]
        majority_can_commit = True
        split_brain_risk = minority_writes
        cap_verdict = (
            "AP Split-Brain Conflict! Minority Zone B accepts local writes (Log diverge 148 vs 145)—requiring CRDTs/LWW reconciliation!"
            if minority_writes
            else "CP Consistency Preserved: Zone A (3 nodes >= Quorum) keeps committing cleanly; Zone B (2 nodes) rejects writes!"
        )
    else:  # split_2_2_1
        term = 7
        any_writes = mode == "ap"
        nodes = [
            {"id": "N1", "role": "LOCAL_WRITER" if any_writes else "NO_QUORUM", "partition": "Island 1 (2/5)", "can_commit": any_writes, "log_idx": 142},
            {"id": "N2", "role": "FOLLOWER" if any_writes else "NO_QUORUM", "partition": "Island 1 (2/5)", "can_commit": any_writes, "log_idx": 142},
            {"id": "N3", "role": "LOCAL_WRITER" if any_writes else "NO_QUORUM", "partition": "Island 2 (2/5)", "can_commit": any_writes, "log_idx": 142},
            {"id": "N4", "role": "FOLLOWER" if any_writes else "NO_QUORUM", "partition": "Island 2 (2/5)", "can_commit": any_writes, "log_idx": 142},
            {"id": "N5", "role": "ISOLATED", "partition": "Island 3 (1/5)", "can_commit": False, "log_idx": 140},
        ]
        majority_can_commit = any_writes
        split_brain_risk = any_writes
        cap_verdict = (
            "AP Divergent Islands: Both 2-node partitions accept conflicting writes!"
            if any_writes
            else "CAP CP Tradeoff Proven: ZERO partitions hold 3 votes → cluster halts ALL writes cleanly rather than risk corrupted split-brain!"
        )

    return {
        "scenario": sc,
        "cap_mode": mode.upper(),
        "cluster_size": 5,
        "quorum_size": quorum_size,
        "term": term,
        "majority_can_commit": majority_can_commit,
        "split_brain_risk": split_brain_risk,
        "cap_verdict": cap_verdict,
        "nodes": nodes,
        "insight": f"{cap_verdict} (Raft safety rule: Majority floor(N/2)+1 = {quorum_size} guarantees overlapping elections forever).",
    }


def _hash_u32(val: str) -> int:
    digest = hashlib.md5(val.encode("utf-8")).digest()
    return int.from_bytes(digest[:4], "big")


def simulate_consistent_hashing(
    num_servers: int = 4,
    vnodes_per_server: int = 16,
    num_keys: int = 800,
) -> dict[str, Any]:
    """Measure key migration % during scale-out (N → N+1) and shard load balance across Modulo vs Ring+vnodes."""
    n = max(2, min(12, int(num_servers)))
    vnodes = max(1, min(64, int(vnodes_per_server)))
    k_cnt = max(200, min(2000, int(num_keys)))

    ring_before: list[tuple[int, int]] = []
    ring_after: list[tuple[int, int]] = []
    for s in range(n):
        for v in range(vnodes):
            pos = _hash_u32(f"srv-{s}-v{v}")
            ring_before.append((pos, s))
            ring_after.append((pos, s))
    for v in range(vnodes):
        ring_after.append((_hash_u32(f"srv-{n}-v{v}"), n))
    ring_before.sort()
    ring_after.sort()

    def _lookup(ring: list[tuple[int, int]], h: int) -> int:
        lo, hi = 0, len(ring) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if ring[mid][0] >= h:
                hi = mid - 1
            else:
                lo = mid + 1
        return ring[lo % len(ring)][1]

    naive_moved = 0
    ring_moved = 0
    ring_counts = [0] * (n + 1)
    naive_counts = [0] * (n + 1)

    for i in range(k_cnt):
        kh = _hash_u32(f"user-key-{i}")
        if (kh % n) != (kh % (n + 1)):
            naive_moved += 1
        naive_counts[kh % (n + 1)] += 1

        s_before = _lookup(ring_before, kh)
        s_after = _lookup(ring_after, kh)
        if s_before != s_after:
            ring_moved += 1
        ring_counts[s_after] += 1

    naive_moved_pct = round((naive_moved / k_cnt) * 100.0, 1)
    ring_moved_pct = round((ring_moved / k_cnt) * 100.0, 1)
    ideal_pct = round((1.0 / (n + 1)) * 100.0, 1)

    mean_load = k_cnt / float(n + 1)
    ring_std = math.sqrt(sum((c - mean_load) ** 2 for c in ring_counts) / float(n + 1))
    ring_cv_pct = round((ring_std / max(1.0, mean_load)) * 100.0, 1)

    load_dist = [
        {"server": f"Shard {s}", "ring_keys": ring_counts[s], "naive_keys": naive_counts[s]}
        for s in range(n + 1)
    ]

    insight = (
        f"Scaling {n} → {n+1} servers across {k_cnt} keys: Naive `hash % N` invalidates {naive_moved_pct:.1f}% of cache! "
        f"Consistent Hashing ({vnodes} vnodes/node) moves only {ring_moved_pct:.1f}% (≈ ideal {ideal_pct:.1f}%) with shard load skew CV = {ring_cv_pct:.1f}%."
    )

    return {
        "num_servers": n,
        "vnodes_per_server": vnodes,
        "num_keys": k_cnt,
        "naive_moved_pct": naive_moved_pct,
        "ring_moved_pct": ring_moved_pct,
        "ideal_moved_pct": ideal_pct,
        "ring_cv_pct": ring_cv_pct,
        "load_dist": load_dist,
        "insight": insight,
    }


def simulate_queue_backpressure(
    arrival_rps: float = 80.0,
    service_rps: float = 100.0,
    fanout_k: int = 5,
    p99_single_ms: float = 40.0,
    backpressure_shed: bool = False,
) -> dict[str, Any]:
    """Compute M/M/1 queueing latency hockey-stick, Little's Law queue depth L = λW & fan-out tail amplification."""
    mu = max(20.0, min(500.0, float(service_rps)))
    raw_lam = max(5.0, min(mu * 1.15, float(arrival_rps)))
    shed_rps = 0.0
    eff_lam = raw_lam
    if backpressure_shed and raw_lam > 0.85 * mu:
        eff_lam = 0.85 * mu
        shed_rps = round(raw_lam - eff_lam, 1)

    rho = eff_lam / mu
    saturated = rho >= 0.99
    eff_rho = min(0.98, rho)
    # Mean response W (ms) = 1 / (mu - lam) * 1000
    w_resp_ms = (1.0 / (mu * (1.0 - eff_rho))) * 1000.0
    w_wait_ms = eff_rho * w_resp_ms
    queue_depth_l = eff_lam * (w_resp_ms / 1000.0)

    k = max(1, min(100, int(fanout_k)))
    # Tail latency fanout: probability at least 1 of k microservices hits its 99th percentile slow response (0.01)
    p_hit_slow_pct = (1.0 - (0.99**k)) * 100.0
    # Approximate amplified latency multiplier across k independent exponential/heavy tail draws
    effective_p99_ms = p99_single_ms * (1.0 + 0.42 * math.log(max(1, k)))

    curve: list[dict[str, float]] = []
    for step in range(1, 20):
        r_u = 0.05 * step  # 0.05 .. 0.95
        lat = (1.0 / (mu * (1.0 - r_u))) * 1000.0
        curve.append({"util_pct": round(r_u * 100.0, 1), "latency_ms": round(lat, 1)})

    insight = (
        f"M/M/1 Utilization ρ = {rho*100:.0f}% (λ={eff_lam:.0f}/s vs μ={mu:.0f}/s"
        + (f", SHED {shed_rps:.0f} req/s via Load Shedding!" if shed_rps > 0 else "")
        + f"): Mean Latency = {w_resp_ms:.1f} ms (Little's Law depth = {queue_depth_l:.1f}). "
        + f"Fan-out across k={k} RPCs inflates slow-call odds from 1% to {p_hit_slow_pct:.1f}%!"
    )

    return {
        "raw_arrival_rps": round(raw_lam, 1),
        "effective_arrival_rps": round(eff_lam, 1),
        "service_rps": round(mu, 1),
        "shed_rps": shed_rps,
        "utilization_pct": round(rho * 100.0, 1),
        "saturated": saturated,
        "mean_wait_ms": round(w_wait_ms, 1),
        "mean_response_ms": round(w_resp_ms, 1),
        "queue_depth_l": round(queue_depth_l, 2),
        "fanout_k": k,
        "tail_slow_odds_pct": round(p_hit_slow_pct, 1),
        "effective_p99_ms": round(effective_p99_ms, 1),
        "curve": curve,
        "insight": insight,
    }
