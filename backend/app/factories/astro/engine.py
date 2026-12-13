"""Keplerian orbit, stellar HR scaling, and cosmological redshift / black hole physics helpers."""

from __future__ import annotations

import math
from typing import Any

V_EARTH_KM_S = 29.78
H0_KM_S_MPC = 70.0
C_KM_S = 299792.458


def analyze_orbit(
    mass_solar: float = 1.0,
    semi_major_au: float = 1.0,
    eccentricity: float = 0.2,
) -> dict[str, Any]:
    """Compute Kepler period, perihelion/aphelion speeds, and escape velocity."""
    m = max(0.1, min(10.0, float(mass_solar)))
    a = max(0.2, min(40.0, float(semi_major_au)))
    e = max(0.0, min(0.88, float(eccentricity)))

    period_yr = math.sqrt((a ** 3) / m)
    r_peri = a * (1.0 - e)
    r_apo = a * (1.0 + e)
    v_circ = V_EARTH_KM_S * math.sqrt(m / a)
    v_peri = V_EARTH_KM_S * math.sqrt(m * ((2.0 / r_peri) - (1.0 / a)))
    v_apo = V_EARTH_KM_S * math.sqrt(m * ((2.0 / r_apo) - (1.0 / a)))
    v_esc = math.sqrt(2.0) * v_circ
    speed_ratio = v_peri / max(1e-6, v_apo)

    return {
        "mass_solar": round(m, 2),
        "semi_major_au": round(a, 2),
        "eccentricity": round(e, 3),
        "period_years": round(period_yr, 3),
        "perihelion_au": round(r_peri, 3),
        "aphelion_au": round(r_apo, 3),
        "v_circ_km_s": round(v_circ, 2),
        "v_peri_km_s": round(v_peri, 2),
        "v_apo_km_s": round(v_apo, 2),
        "v_esc_km_s": round(v_esc, 2),
        "speed_ratio": round(speed_ratio, 2),
    }


def analyze_star_hr(mass_solar: float = 1.0) -> dict[str, Any]:
    """Estimate main-sequence luminosity, temperature, Wien peak, lifetime, and stellar fate."""
    m = max(0.15, min(25.0, float(mass_solar)))
    lum = m ** 3.5
    radius = m ** 0.75 if m <= 1.0 else m ** 0.58
    temp_k = 5778.0 * ((lum / max(1e-4, radius ** 2)) ** 0.25)
    wien_nm = 2.898e6 / max(1500.0, temp_k)
    lifetime_gyr = 10.0 * (m ** -2.5)

    if temp_k >= 28000:
        spec = "O"
    elif temp_k >= 10000:
        spec = "B"
    elif temp_k >= 7500:
        spec = "A"
    elif temp_k >= 6000:
        spec = "F"
    elif temp_k >= 5200:
        spec = "G"
    elif temp_k >= 3700:
        spec = "K"
    else:
        spec = "M"

    if m < 8.0:
        remnant = "Planetary Nebula -> White Dwarf"
    elif m < 20.0:
        remnant = "Core-Collapse Supernova -> Neutron Star"
    else:
        remnant = "Hypernova / Direct Collapse -> Black Hole"

    return {
        "mass_solar": round(m, 2),
        "luminosity_solar": round(lum, 3) if lum < 100 else round(lum, 1),
        "radius_solar": round(radius, 2),
        "temp_k": int(round(temp_k)),
        "wien_peak_nm": int(round(wien_nm)),
        "lifetime_gyr": round(lifetime_gyr, 4) if lifetime_gyr < 0.1 else round(lifetime_gyr, 2),
        "spectral_class": spec,
        "remnant": remnant,
    }


def analyze_redshift_blackhole(
    distance_mpc: float = 120.0,
    bh_mass_solar: float = 10.0,
    radius_ratio: float = 3.0,
) -> dict[str, Any]:
    """Compute Hubble recession redshift + shifted H-alpha alongside Schwarzschild black-hole dilation."""
    d = max(1.0, min(2000.0, float(distance_mpc)))
    v_km_s = H0_KM_S_MPC * d
    z = v_km_s / C_KM_S
    h_alpha_rest_nm = 656.28
    h_alpha_obs_nm = h_alpha_rest_nm * (1.0 + z)

    m_bh = max(1.0, min(1.0e9, float(bh_mass_solar)))
    r_ratio = max(1.05, min(20.0, float(radius_ratio)))
    schwarzschild_km = 2.953 * m_bh
    time_dilation_factor = 1.0 / math.sqrt(1.0 - (1.0 / r_ratio))

    return {
        "distance_mpc": round(d, 1),
        "recession_km_s": round(v_km_s, 1),
        "redshift_z": round(z, 4),
        "h_alpha_rest_nm": h_alpha_rest_nm,
        "h_alpha_obs_nm": round(h_alpha_obs_nm, 2),
        "bh_mass_solar": m_bh,
        "schwarzschild_km": round(schwarzschild_km, 2),
        "radius_ratio": round(r_ratio, 2),
        "time_dilation_factor": round(time_dilation_factor, 3),
        "photon_sphere_rs": 1.5,
        "isco_rs": 3.0,
    }
