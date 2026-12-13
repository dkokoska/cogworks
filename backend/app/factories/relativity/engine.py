"""Deterministic engines for Relativity, Spacetime & Particle Physics:
1. Minkowski Spacetime, Lorentz Transforms & Twin Paradox
2. General Relativity (GPS Clock Drift, Schwarzschild Horizon & Einstein Lensing)
3. Nuclear Binding Energy (Fe-56 Curve), Decay & Standard Model Catalog
"""

from __future__ import annotations

import math
from typing import Any

C_MS = 299_792_458.0
GM_EARTH = 3.986004418e14
R_EARTH_M = 6_371_000.0
GM_SUN = 1.3271244e20
R_SUN_M = 696_340_000.0

BINDING_CURVE: list[dict[str, Any]] = [
    {"isotope": "H-1", "a": 1, "mev_per_nucleon": 0.0},
    {"isotope": "H-2 (Deuterium)", "a": 2, "mev_per_nucleon": 1.11},
    {"isotope": "He-4", "a": 4, "mev_per_nucleon": 7.07},
    {"isotope": "Li-7", "a": 7, "mev_per_nucleon": 5.61},
    {"isotope": "C-12", "a": 12, "mev_per_nucleon": 7.68},
    {"isotope": "O-16", "a": 16, "mev_per_nucleon": 7.98},
    {"isotope": "Ne-20", "a": 20, "mev_per_nucleon": 8.03},
    {"isotope": "Si-28", "a": 28, "mev_per_nucleon": 8.45},
    {"isotope": "Ca-40", "a": 40, "mev_per_nucleon": 8.55},
    {"isotope": "Fe-56 (Peak)", "a": 56, "mev_per_nucleon": 8.79},
    {"isotope": "Kr-84", "a": 84, "mev_per_nucleon": 8.69},
    {"isotope": "Sn-120", "a": 120, "mev_per_nucleon": 8.50},
    {"isotope": "Au-197", "a": 197, "mev_per_nucleon": 7.92},
    {"isotope": "U-238", "a": 238, "mev_per_nucleon": 7.57},
]

NUCLEAR_REACTIONS: dict[str, dict[str, Any]] = {
    "dt_fusion": {
        "id": "dt_fusion",
        "name": "Deuterium–Tritium Fusion (ITER / Ignition)",
        "equation": "²H + ³H → ⁴He + n + 17.6 MeV",
        "kind": "Fusion (Light Climb Up Toward Fe-56)",
        "q_mev": 17.6,
        "mass_defect_pct": 0.38,
        "mev_per_kg_equiv": "3.4 × 10¹⁴ J/kg (~4M× coal)",
        "summary": "Climbing from weakly bound H-2 (1.1 MeV/u) to tightly locked He-4 (7.07 MeV/u) sheds 0.38% total mass directly as E = Δmc² kinetic release.",
    },
    "pp_chain": {
        "id": "pp_chain",
        "name": "Solar Proton–Proton Chain",
        "equation": "4 ¹H → ⁴He + 2e⁺ + 2ν_e + 26.7 MeV",
        "kind": "Stellar Core Fusion",
        "q_mev": 26.7,
        "mass_defect_pct": 0.71,
        "mev_per_kg_equiv": "6.4 × 10¹⁴ J/kg",
        "summary": "Four free protons fuse inside the Sun via quantum tunneling and weak beta conversion, radiating 0.71% rest mass over 10 billion years.",
    },
    "u235_fission": {
        "id": "u235_fission",
        "name": "Uranium-235 Thermal Fission",
        "equation": "²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n + 200 MeV",
        "kind": "Fission (Heavy Drop Down Toward Fe-56)",
        "q_mev": 200.0,
        "mass_defect_pct": 0.09,
        "mev_per_kg_equiv": "8.2 × 10¹³ J/kg (~2.5M× coal)",
        "summary": "Heavy U-235 splits from 7.6 MeV/nucleon down closer to 8.5 MeV/nucleon medium nuclei—turning excess Coulomb repulsion into 200 MeV heat.",
    },
    "he4_triple_alpha": {
        "id": "he4_triple_alpha",
        "name": "Triple-Alpha Carbon Forge",
        "equation": "3 ⁴He → ¹²C + γ + 7.27 MeV",
        "kind": "Red Giant Stellar Nucleosynthesis",
        "q_mev": 7.27,
        "mass_defect_pct": 0.065,
        "mev_per_kg_equiv": "5.8 × 10¹³ J/kg",
        "summary": "Fred Hoyle predicted an excited Carbon-12 nuclear resonance purely so red giants could bridge the unstable A=8 bottleneck and make carbon life possible.",
    },
}

STANDARD_MODEL_PARTICLES: list[dict[str, str]] = [
    # 6 Quarks
    {"symbol": "u", "name": "Up Quark", "family": "Quark", "charge": "+2/3", "spin": "1/2", "mass": "2.2 MeV", "role": "Two ups + one down build every proton (+1)."},
    {"symbol": "d", "name": "Down Quark", "family": "Quark", "charge": "-1/3", "spin": "1/2", "mass": "4.7 MeV", "role": "One up + two downs build every neutron (0)."},
    {"symbol": "c", "name": "Charm Quark", "family": "Quark", "charge": "+2/3", "spin": "1/2", "mass": "1.27 GeV", "role": "2nd-generation heavy quark decaying via weak force."},
    {"symbol": "s", "name": "Strange Quark", "family": "Quark", "charge": "-1/3", "spin": "1/2", "mass": "95 MeV", "role": "Stabilizes kaons/hyperons briefly before weak decay."},
    {"symbol": "t", "name": "Top Quark", "family": "Quark", "charge": "+2/3", "spin": "1/2", "mass": "172.7 GeV", "role": "Heaviest known elementary particle (Yukawa ~ 1 to Higgs)."},
    {"symbol": "b", "name": "Bottom Quark", "family": "Quark", "charge": "-1/3", "spin": "1/2", "mass": "4.18 GeV", "role": "Probes matter-antimatter CP asymmetry at LHCb."},
    # 6 Leptons
    {"symbol": "e⁻", "name": "Electron", "family": "Lepton", "charge": "-1", "spin": "1/2", "mass": "0.511 MeV", "role": "Light stable shell carrier anchoring all chemistry & circuits."},
    {"symbol": "ν_e", "name": "Electron Neutrino", "family": "Lepton", "charge": "0", "spin": "1/2", "mass": "< 0.8 eV", "role": "Ghost particle oscillating flavors straight through Earth."},
    {"symbol": "μ⁻", "name": "Muon", "family": "Lepton", "charge": "-1", "spin": "1/2", "mass": "105.7 MeV", "role": "207× heavier electron cousin famous for cosmic-ray time dilation!"},
    {"symbol": "ν_μ", "name": "Muon Neutrino", "family": "Lepton", "charge": "0", "spin": "1/2", "mass": "< 0.8 eV", "role": "Paired with muon weak transitions & atmospheric oscillations."},
    {"symbol": "τ⁻", "name": "Tau", "family": "Lepton", "charge": "-1", "spin": "1/2", "mass": "1.78 GeV", "role": "Ultra-short-lived 3rd-gen lepton heavy enough to decay into hadrons."},
    {"symbol": "ν_τ", "name": "Tau Neutrino", "family": "Lepton", "charge": "0", "spin": "1/2", "mass": "< 0.8 eV", "role": "3rd-generation neutral lepton discovered directly in 2000."},
    # 4 Gauge Bosons + 1 Scalar Boson
    {"symbol": "γ", "name": "Photon", "family": "Gauge Boson", "charge": "0", "spin": "1", "mass": "0", "role": "Massless EM force carrier moving strictly along null light cones at c."},
    {"symbol": "g", "name": "Gluon", "family": "Gauge Boson", "charge": "0", "spin": "1", "mass": "0", "role": "Carries color charge binding quarks inside protons (asymptotic freedom)."},
    {"symbol": "Z⁰", "name": "Z Boson", "family": "Gauge Boson", "charge": "0", "spin": "1", "mass": "91.2 GeV", "role": "Neutral massive carrier of short-range weak interactions."},
    {"symbol": "W±", "name": "W Boson", "family": "Gauge Boson", "charge": "±1", "spin": "1", "mass": "80.4 GeV", "role": "Flips quark/lepton flavors, enabling nuclear beta decay & solar fusion."},
    {"symbol": "H⁰", "name": "Higgs Boson", "family": "Scalar Boson", "charge": "0", "spin": "0", "mass": "125.1 GeV", "role": "Quantum ripple of the Higgs field giving W/Z & fermions inertial mass."},
]


def analyze_minkowski_spacetime(
    beta: float = 0.60,
    proper_length_m: float = 100.0,
    outbound_years: float = 5.0,
) -> dict[str, Any]:
    """Compute Lorentz factor, length contraction, Doppler, Twin Paradox & Minkowski diagram axes."""
    b = max(0.0, min(0.98, float(beta)))
    l0 = max(10.0, min(1000.0, float(proper_length_m)))
    t_out = max(1.0, min(30.0, float(outbound_years)))

    gamma = 1.0 / math.sqrt(max(1e-6, 1.0 - b * b))
    contracted_l = l0 / gamma
    earth_roundtrip_yr = 2.0 * t_out
    traveler_roundtrip_yr = earth_roundtrip_yr / gamma
    age_gap_yr = earth_roundtrip_yr - traveler_roundtrip_yr
    doppler_approach = math.sqrt((1.0 + b) / max(1e-6, 1.0 - b))
    doppler_recede = math.sqrt((1.0 - b) / (1.0 + b))
    tilt_deg = math.degrees(math.atan(b))
    kinetic_ratio_mc2 = gamma - 1.0

    # Normalized Minkowski worldline coordinates in Earth frame (x, ct)
    # Turnaround event occurs at (x = b * t_out, ct = t_out)
    x_turn = round(b * t_out, 2)
    simultaneity_outbound_earth_yr = round(t_out * (1.0 - b * b), 2)
    simultaneity_inbound_earth_yr = round(earth_roundtrip_yr - simultaneity_outbound_earth_yr, 2)

    return {
        "beta": round(b, 3),
        "speed_km_s": round(b * (C_MS / 1000.0), 0),
        "gamma": round(gamma, 4),
        "axes_tilt_deg": round(tilt_deg, 2),
        "proper_length_m": round(l0, 1),
        "contracted_length_m": round(contracted_l, 2),
        "earth_roundtrip_yr": round(earth_roundtrip_yr, 2),
        "traveler_roundtrip_yr": round(traveler_roundtrip_yr, 2),
        "age_gap_yr": round(age_gap_yr, 2),
        "doppler_approach": round(doppler_approach, 3),
        "doppler_recede": round(doppler_recede, 3),
        "kinetic_energy_mc2": round(kinetic_ratio_mc2, 4),
        "momentum_mc": round(gamma * b, 4),
        "turnaround_x_ly": x_turn,
        "simultaneity_outbound_earth_yr": simultaneity_outbound_earth_yr,
        "simultaneity_inbound_earth_yr": simultaneity_inbound_earth_yr,
        "intuition": (
            f"At {b:.2f}c (gamma={gamma:.2f}), your Minkowski ct' & x' axes scissor toward the 45° light cone by {tilt_deg:.1f}°. "
            f"During turnaround at {x_turn:.1f} ly, accelerating flips your plane of 'now' on Earth from yr {simultaneity_outbound_earth_yr:.1f} to yr {simultaneity_inbound_earth_yr:.1f}, breaking Twin symmetry so Earth ages {earth_roundtrip_yr:.1f} yr while you age {traveler_roundtrip_yr:.1f} yr!"
        ),
    }


def analyze_gr_and_gps(
    mass_solar: float = 1.0,
    orbital_altitude_km: float = 20200.0,
    impact_b_rs: float = 10.0,
) -> dict[str, Any]:
    """Simulate Earth GPS satellite SR vs GR clock drift + Solar/BH Schwarzschild lensing."""
    alt_m = max(200.0, min(50000.0, float(orbital_altitude_km))) * 1000.0
    r_orbit = R_EARTH_M + alt_m
    v_orbit = math.sqrt(GM_EARTH / r_orbit)
    v_earth_eq = 465.1  # surface equatorial rotation speed m/s

    sec_per_day = 86400.0
    # SR kinematic slowdown relative to surface observer
    sr_drift_us = -0.5 * ((v_orbit * v_orbit - v_earth_eq * v_earth_eq) / (C_MS * C_MS)) * sec_per_day * 1e6
    # GR gravitational speedup higher out of Earth's well
    gr_drift_us = ((GM_EARTH / (R_EARTH_M * C_MS * C_MS)) - (GM_EARTH / (r_orbit * C_MS * C_MS))) * sec_per_day * 1e6
    net_drift_us = gr_drift_us + sr_drift_us
    nav_error_km_day = abs(net_drift_us) * 1e-6 * C_MS / 1000.0

    m_sol = max(0.2, min(50.0, float(mass_solar)))
    gm_star = GM_SUN * m_sol
    rs_km = (2.0 * gm_star / (C_MS * C_MS)) / 1000.0
    b_rs = max(2.5, min(300000.0, float(impact_b_rs)))
    b_m = b_rs * rs_km * 1000.0
    # Deflection angle alpha = 4GM / (c^2 b) = 2 * R_s / b radians
    alpha_rad = 2.0 / b_rs
    alpha_arcsec = alpha_rad * 206265.0
    # Redshift factor from r = b_rs * R_s -> z = 1/sqrt(1 - 1/b_rs) - 1
    grav_redshift_z = (1.0 / math.sqrt(max(1e-6, 1.0 - (1.0 / b_rs)))) - 1.0

    return {
        "orbital_altitude_km": round(orbital_altitude_km, 0),
        "orbital_speed_km_s": round(v_orbit / 1000.0, 2),
        "sr_clock_drift_us_day": round(sr_drift_us, 2),
        "gr_clock_drift_us_day": round(gr_drift_us, 2),
        "net_clock_drift_us_day": round(net_drift_us, 2),
        "uncorrected_nav_error_km_day": round(nav_error_km_day, 2),
        "mass_solar": round(m_sol, 2),
        "schwarzschild_km": round(rs_km, 2),
        "impact_b_rs": round(b_rs, 1),
        "deflection_deg": round(math.degrees(alpha_rad), 3),
        "deflection_arcsec": round(alpha_arcsec, 1),
        "gravitational_redshift_z": round(grav_redshift_z, 4),
        "intuition": (
            f"GPS clocks at {orbital_altitude_km:,.0f} km tick {sr_drift_us:+.2f} us/day slower from speed (SR) yet {gr_drift_us:+.2f} us/day faster in weaker gravity (GR) — "
            f"a net {net_drift_us:+.2f} us/day gap that would ruin navigation by {nav_error_km_day:.1f} km EVERY DAY without Einstein's equations!"
        ),
    }


def analyze_nuclear_and_particles(
    reaction_id: str = "dt_fusion",
    half_life_s: float = 10.0,
    initial_nuclei: float = 1000.0,
    elapsed_s: float = 25.0,
) -> dict[str, Any]:
    """Return Fe-56 binding energy curve, Q-value mass defect reaction, decay trajectory & Standard Model."""
    rxn = NUCLEAR_REACTIONS.get(reaction_id, NUCLEAR_REACTIONS["dt_fusion"])
    hl = max(1.0, min(120.0, float(half_life_s)))
    n0 = max(100.0, min(10000.0, float(initial_nuclei)))
    t_now = max(0.0, min(120.0, float(elapsed_s)))

    decay_curve = []
    for i in range(21):
        t_step = (max(60.0, hl * 5.0) * i) / 20.0
        n_rem = n0 * (0.5 ** (t_step / hl))
        decay_curve.append({"t_s": round(t_step, 1), "remaining": round(n_rem, 1)})

    n_elapsed = n0 * (0.5 ** (t_now / hl))
    return {
        "reaction": rxn,
        "half_life_s": round(hl, 1),
        "initial_nuclei": round(n0, 0),
        "elapsed_s": round(t_now, 1),
        "remaining_at_elapsed": round(n_elapsed, 1),
        "remaining_pct": round((n_elapsed / n0) * 100.0, 1),
        "decay_curve": decay_curve,
        "binding_curve": BINDING_CURVE,
        "standard_model": STANDARD_MODEL_PARTICLES,
        "intuition": rxn["summary"],
    }
