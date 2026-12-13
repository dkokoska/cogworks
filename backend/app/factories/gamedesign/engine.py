"""Physics feel, UE5 CharacterMovement & GAS combat/economy balance simulation engine."""

from __future__ import annotations

import math
import random
from typing import Any


def simulate_feel_profile(params: dict[str, Any]) -> dict[str, Any]:
    """Evaluate platformer jump physics, input forgiveness, juice, and UE5 CharacterMovement equivalents."""
    gravity = max(200.0, float(params.get("gravity", 1600.0)))
    jump_velocity = max(150.0, float(params.get("jump_velocity", 640.0)))
    fall_multiplier = max(0.5, min(3.5, float(params.get("fall_multiplier", 1.85))))
    coyote_ms = max(0.0, min(250.0, float(params.get("coyote_ms", 110.0))))
    buffer_ms = max(0.0, min(250.0, float(params.get("buffer_ms", 120.0))))
    apex_hang = max(0.0, min(0.8, float(params.get("apex_hang", 0.35))))
    hitstop_ms = max(0.0, min(160.0, float(params.get("hitstop_ms", 55.0))))
    shake_trauma = max(0.0, min(1.0, float(params.get("shake_trauma", 0.55))))
    squash_stretch = max(0.0, min(0.5, float(params.get("squash_stretch", 0.25))))

    time_to_apex_s = round(jump_velocity / gravity, 3)
    peak_height_px = round((jump_velocity * jump_velocity) / (2.0 * gravity), 1)
    fall_gravity = gravity * fall_multiplier
    fall_time_s = round(math.sqrt((2.0 * peak_height_px) / fall_gravity), 3)
    total_airtime_s = round(time_to_apex_s + fall_time_s, 3)

    forgiveness_score = min(100.0, (coyote_ms / 110.0) * 50.0 + (buffer_ms / 120.0) * 50.0)
    impact_score = min(
        100.0,
        (hitstop_ms / 60.0) * 40.0 + shake_trauma * 35.0 + (squash_stretch / 0.25) * 25.0,
    )
    snappiness = min(100.0, max(10.0, (fall_multiplier - 0.8) * 55.0 + (1.0 - min(0.8, time_to_apex_s)) * 35.0))
    juice_score = round((forgiveness_score * 0.35 + impact_score * 0.35 + snappiness * 0.30), 1)

    if coyote_ms < 25 and buffer_ms < 25 and fall_multiplier <= 1.1:
        feel_profile = "Rigid / Unforgiving Prototype"
    elif fall_multiplier >= 1.6 and coyote_ms >= 80 and buffer_ms >= 80:
        feel_profile = "Razor-Tight Action Platformer"
    elif fall_multiplier < 1.1 and peak_height_px > 160:
        feel_profile = "Floaty Low-Gravity Drift"
    elif hitstop_ms >= 75 and shake_trauma >= 0.65:
        feel_profile = "Heavy Visceral Brawler"
    else:
        feel_profile = "Balanced Responsive Action"

    # Map px physics (~100 px ≈ 1 meter = 100 Unreal Units/cm) to UE5 CharacterMovementComponent
    ue5_gravity_scale = round(gravity / 980.0, 2)
    ue5_jump_z = round(jump_velocity * 0.95, 0)
    ue5_air_control = round(min(0.95, 0.25 + apex_hang * 0.7), 2)

    return {
        "peak_height_px": peak_height_px,
        "time_to_apex_s": time_to_apex_s,
        "fall_time_s": fall_time_s,
        "total_airtime_s": total_airtime_s,
        "snappiness_score": round(snappiness, 1),
        "forgiveness_score": round(forgiveness_score, 1),
        "impact_score": round(impact_score, 1),
        "juice_score": juice_score,
        "feel_profile": feel_profile,
        "ue5_equivalents": {
            "GravityScale": ue5_gravity_scale,
            "FallGravityScale": round(ue5_gravity_scale * fall_multiplier, 2),
            "JumpZVelocity": ue5_jump_z,
            "AirControl": ue5_air_control,
            "CoyoteGraceSec": round(coyote_ms / 1000.0, 3),
            "HitstopTimeDilation": 0.05 if hitstop_ms > 0 else 1.0,
        },
        "takeaway": (
            f"{feel_profile}: {peak_height_px}px jump reaches apex in {time_to_apex_s}s and drops in {fall_time_s}s "
            f"(UE5 GravityScale={ue5_gravity_scale}, JumpZ={int(ue5_jump_z)})."
        ),
    }


def simulate_combat_economy(params: dict[str, Any]) -> dict[str, Any]:
    """Compute GAS stacking, Armor TTK curves, 500-trial Pity Monte Carlo drops, and XP progression."""
    base_dmg = max(5.0, float(params.get("base_damage", 80.0)))
    attacks_per_sec = max(0.2, min(10.0, float(params.get("attacks_per_sec", 2.0))))
    buff_pct = max(0.0, min(150.0, float(params.get("buff_pct", 35.0))))
    buff_count = max(0, min(8, int(params.get("buff_count", 3))))
    stacking_mode = "multiplicative" if str(params.get("stacking_mode") or "additive").lower() == "multiplicative" else "additive"
    crit_chance = max(0.0, min(1.0, float(params.get("crit_chance_pct", 25.0)) / 100.0))
    crit_mult = max(1.0, min(5.0, float(params.get("crit_multiplier", 2.0))))
    target_hp = max(50.0, float(params.get("target_hp", 2000.0)))
    target_armor = max(0.0, min(600.0, float(params.get("target_armor", 120.0))))

    drop_rate = max(0.005, min(0.5, float(params.get("drop_rate_pct", 5.0)) / 100.0))
    hard_pity = max(5, min(120, int(params.get("hard_pity_pulls", 25))))
    xp_curve = str(params.get("xp_curve") or "quadratic").lower()

    if stacking_mode == "multiplicative":
        buff_mult = (1.0 + buff_pct / 100.0) ** buff_count
    else:
        buff_mult = 1.0 + (buff_pct / 100.0) * buff_count

    expected_crit = 1.0 + crit_chance * (crit_mult - 1.0)
    raw_dps = round(base_dmg * buff_mult * expected_crit * attacks_per_sec, 1)
    mitigation = 100.0 / (100.0 + target_armor)
    effective_dps = round(raw_dps * mitigation, 1)
    effective_hp = round(target_hp * (1.0 + target_armor / 100.0), 1)
    ttk_seconds = round(target_hp / max(0.1, effective_dps), 2)

    armor_curve = []
    for a in range(0, 401, 40):
        mit = 100.0 / (100.0 + a)
        dps_at_a = round(raw_dps * mit, 1)
        armor_curve.append({
            "armor": a,
            "mitigation_pct": round((1.0 - mit) * 100.0, 1),
            "effective_dps": dps_at_a,
            "ttk_s": round(target_hp / max(0.1, dps_at_a), 2),
        })

    # Seeded deterministic 500-trial Monte Carlo comparing Pure RNG vs Soft+Hard Pity
    rng = random.Random(42)
    trials = 500
    pure_pulls: list[int] = []
    pity_pulls: list[int] = []
    soft_start = max(2, int(hard_pity * 0.6))

    for _ in range(trials):
        n = 1
        while rng.random() >= drop_rate and n < 250:
            n += 1
        pure_pulls.append(n)

        p_n = 1
        while True:
            if p_n >= hard_pity:
                break
            eff_p = drop_rate
            if p_n >= soft_start:
                progress = (p_n - soft_start + 1) / max(1, hard_pity - soft_start)
                eff_p = min(0.95, drop_rate + (1.0 - drop_rate) * (progress * 0.65))
            if rng.random() < eff_p:
                break
            p_n += 1
        pity_pulls.append(p_n)

    pure_sorted = sorted(pure_pulls)
    pity_sorted = sorted(pity_pulls)

    # Bucket counts into 5 histogram bands for visual comparison
    bucket_step = max(3, math.ceil(hard_pity / 4))
    loot_histogram = []
    for b in range(5):
        lo = b * bucket_step + 1
        hi = (b + 1) * bucket_step if b < 4 else 999
        label = f"{lo}–{hi}" if b < 4 else f"{lo}+"
        loot_histogram.append({
            "band": label,
            "pure_rng": sum(1 for x in pure_pulls if lo <= x <= hi),
            "with_pity": sum(1 for x in pity_pulls if lo <= x <= hi),
        })

    # XP Progression Curve (Lv 1 to 20)
    xp_levels = []
    for lv in range(1, 21):
        if xp_curve == "linear":
            req = 200 * lv
        elif xp_curve == "exponential":
            req = int(round(100 * (1.32 ** (lv - 1))))
        else:
            req = 100 * (lv * lv)
        xp_levels.append({"level": lv, "xp_required": req})

    return {
        "raw_dps": raw_dps,
        "effective_dps": effective_dps,
        "effective_hp": effective_hp,
        "ttk_seconds": ttk_seconds,
        "buff_multiplier": round(buff_mult, 2),
        "stacking_mode": stacking_mode,
        "armor_mitigation_pct": round((1.0 - mitigation) * 100.0, 1),
        "armor_curve": armor_curve,
        "loot_stats": {
            "pure_mean": round(sum(pure_pulls) / trials, 1),
            "pure_p95": pure_sorted[int(trials * 0.95) - 1],
            "pure_max": pure_sorted[-1],
            "pity_mean": round(sum(pity_pulls) / trials, 1),
            "pity_p95": pity_sorted[int(trials * 0.95) - 1],
            "pity_max": pity_sorted[-1],
            "histogram": loot_histogram,
        },
        "xp_curve": xp_curve,
        "xp_levels": xp_levels,
        "takeaway": (
            f"{stacking_mode.title()} GAS stacking gives {round(buff_mult, 2)}x buff -> {effective_dps} eff. DPS "
            f"(Boss TTK: {ttk_seconds}s). Pity drops p95 tail from {pure_sorted[int(trials * 0.95) - 1]} to {pity_sorted[int(trials * 0.95) - 1]} pulls."
        ),
    }
