"""Deterministic Plate Tectonics, Seismic Shadow/P-S Waves, Coriolis/Rain-Shadow Weather & Carbon/AMOC engines (geoscience)."""

from __future__ import annotations

import math
from typing import Any


def _clamp(val: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, float(val)))


def evaluate_plate_tectonics(
    boundary_type: str = "convergent_subduction",
    speed_cm_yr: float = 6.0,
    age_myr: float = 20.0,
) -> dict[str, Any]:
    bt = (
        boundary_type
        if boundary_type
        in ("convergent_subduction", "convergent_collision", "divergent_ridge", "transform_fault")
        else "convergent_subduction"
    )
    spd = _clamp(speed_cm_yr, 1.0, 15.0)
    age = _clamp(age_myr, 1.0, 80.0)
    # 1 cm/yr * 1 Myr = 10 km
    disp_km = round(spd * age * 10.0, 1)

    if bt == "convergent_subduction":
        relief = round(-min(11.0, 2.5 + 0.008 * disp_km), 2)
        qdepth = round(min(680.0, 60.0 + 0.45 * disp_km), 1)
        volc = "explosive_arc"
    elif bt == "convergent_collision":
        relief = round(min(8.8, 1.5 + 0.006 * disp_km), 2)
        qdepth = round(min(180.0, 25.0 + 0.10 * disp_km), 1)
        volc = "rare_crustal"
    elif bt == "divergent_ridge":
        relief = round(min(2.6, 0.8 + 0.0015 * disp_km), 2)
        qdepth = 15.0
        volc = "basalt_rift"
    else:
        relief = 0.0
        qdepth = 20.0
        volc = "none"

    crust_profile: list[dict[str, float]] = []
    for i in range(13):
        x = round(-6.0 + i * 1.0, 1)
        if bt == "convergent_subduction":
            y_l = -1.5 - (max(0.0, x + 1.0) * 0.65)
            y_r = 0.8 + (1.2 if 0.5 <= x <= 2.5 else 0.0)
        elif bt == "convergent_collision":
            bump = max(0.0, 1.0 - abs(x) / 3.5) * (relief * 0.35)
            y_l = 0.5 + (bump if x <= 0 else 0.0)
            y_r = 0.5 + (bump if x >= 0 else 0.0)
        elif bt == "divergent_ridge":
            ridge = max(0.0, 1.0 - abs(x) / 2.2) * 1.3
            y_l = -1.2 + (ridge if x <= 0 else 0.0)
            y_r = -1.2 + (ridge if x >= 0 else 0.0)
        else:
            y_l = -0.3 if x <= 0 else 0.0
            y_r = 0.3 if x >= 0 else 0.0
        crust_profile.append({"x": x, "y_left": round(y_l, 2), "y_right": round(y_r, 2)})

    return {
        "boundary_type": bt,
        "speed_cm_yr": round(spd, 2),
        "age_myr": round(age, 1),
        "displacement_km": disp_km,
        "trench_or_peak_km": relief,
        "quake_depth_km": qdepth,
        "volcanism_level": volc,
        "crust_profile": crust_profile,
        "summary": (
            f"Plates '{bt}' ({spd:.1f} cm/yr over {age:.0f} Myr = {disp_km} km): "
            f"relief={relief:+.2f} km, max quake={qdepth:.0f} km ({volc})."
        ),
    }


def evaluate_seismic_waves(
    epicenter_km: float = 1200.0,
    magnitude_mw: float = 7.0,
    core_angle_deg: float = 115.0,
) -> dict[str, Any]:
    dist = _clamp(epicenter_km, 50.0, 10000.0)
    mw = _clamp(magnitude_mw, 3.0, 9.2)
    ang = _clamp(core_angle_deg, 0.0, 180.0)

    p_arr = round(dist / 8.0, 2)
    s_arr = round(dist / 4.5, 2)
    lag = round(s_arr - p_arr, 2)
    energy_vs_m5 = round(31.6 ** (mw - 5.0), 2)

    s_blocked = ang >= 104.0
    p_shadow = 104.0 <= ang <= 140.0

    t_max = max(60.0, s_arr + 40.0)
    seismogram: list[dict[str, float]] = []
    for k in range(41):
        t = round((k / 40.0) * t_max, 1)
        amp = 0.04 * math.sin(k * 1.9)
        if not p_shadow and abs(t - p_arr) < max(4.0, t_max * 0.07):
            amp += 0.45 * math.exp(-((t - p_arr) / 5.0) ** 2) * math.cos((t - p_arr) * 2.5)
        if not s_blocked and abs(t - s_arr) < max(6.0, t_max * 0.1):
            amp += 0.95 * math.exp(-((t - s_arr) / 7.0) ** 2) * math.sin((t - s_arr) * 1.8)
        seismogram.append({"t_s": t, "amp": round(amp, 3)})

    return {
        "epicenter_km": round(dist, 1),
        "magnitude_mw": round(mw, 1),
        "core_angle_deg": round(ang, 1),
        "p_arrival_s": p_arr,
        "s_arrival_s": s_arr,
        "sp_lag_s": lag,
        "energy_vs_m5": energy_vs_m5,
        "s_wave_blocked": s_blocked,
        "p_shadow_zone": p_shadow,
        "seismogram": seismogram,
        "summary": (
            f"Seismic Mw {mw:.1f} @ {dist:.0f} km (θ={ang:.0f}°): P={p_arr:.1f}s, S={s_arr:.1f}s "
            f"(Δ={lag:.1f}s, {energy_vs_m5}x M5); S-core={'BLOCKED' if s_blocked else 'clear'}."
        ),
    }


def evaluate_coriolis_weather(
    latitude_deg: float = 35.0,
    wind_speed_ms: float = 15.0,
    mountain_height_km: float = 3.0,
    sea_temp_c: float = 28.0,
) -> dict[str, Any]:
    lat = _clamp(latitude_deg, -85.0, 85.0)
    wind = _clamp(wind_speed_ms, 2.0, 45.0)
    mtn = _clamp(mountain_height_km, 0.0, 6.0)
    sst = _clamp(sea_temp_c, 10.0, 33.0)

    omega = 7.2921e-5
    cor_f = round(2.0 * omega * math.sin(math.radians(lat)) * 1e4, 4)  # scaled 1e-4 s^-1
    abs_lat = abs(lat)

    if abs_lat < 2.0:
        defl = "none_equator"
    elif lat > 0:
        defl = "right_nh"
    else:
        defl = "left_sh"

    if abs_lat < 30.0:
        band = "trade_winds"
    elif abs_lat < 60.0:
        band = "westerlies"
    else:
        band = "polar_easterlies"

    base_temp = max(2.0, 29.0 - 0.32 * abs_lat)
    summit_temp = base_temp - 6.5 * mtn
    lee_temp = summit_temp + 9.8 * mtn
    rain_shadow_ratio = round(max(0.08, 1.0 - 0.21 * mtn), 2)
    cyclone_viable = sst >= 26.5 and abs_lat >= 5.0 and abs_lat <= 35.0

    profile: list[dict[str, float]] = []
    for i in range(9):
        dist = round(i * 25.0, 1)
        elev = round(mtn * math.exp(-((dist - 100.0) / 42.0) ** 2), 2)
        if dist <= 100.0:
            t_loc = base_temp - 6.5 * elev
            rain = max(0.0, 4.0 + elev * 18.0 * (wind / 15.0))
        else:
            t_loc = summit_temp + 9.8 * (mtn - elev)
            rain = max(0.0, (4.0 * rain_shadow_ratio) * (1.0 - 0.4 * ((dist - 100.0) / 100.0)))
        profile.append({"dist_km": dist, "elev_km": elev, "temp_c": round(t_loc, 1), "rain_mm": round(rain, 1)})

    return {
        "latitude_deg": round(lat, 1),
        "wind_speed_ms": round(wind, 1),
        "mountain_height_km": round(mtn, 2),
        "sea_temp_c": round(sst, 1),
        "coriolis_f_1e4": cor_f,
        "deflection_side": defl,
        "hadley_band": band,
        "windward_summit_c": round(summit_temp, 1),
        "leeward_foehn_c": round(lee_temp, 1),
        "rain_shadow_ratio": rain_shadow_ratio,
        "cyclone_viable": cyclone_viable,
        "profile": profile,
        "summary": (
            f"Weather ({lat:+.0f}° {band}, defl={defl}): windward summit={summit_temp:.1f}°C -> "
            f"leeward Chinook={lee_temp:.1f}°C, rain_shadow={rain_shadow_ratio:.2f}, "
            f"cyclone={'VIABLE' if cyclone_viable else 'blocked'}."
        ),
    }


def evaluate_carbon_thermohaline(
    co2_ppm: float = 420.0,
    albedo: float = 0.30,
    freshwater_melt: float = 0.25,
) -> dict[str, Any]:
    co2 = _clamp(co2_ppm, 140.0, 1200.0)
    alb = _clamp(albedo, 0.15, 0.70)
    melt = _clamp(freshwater_melt, 0.0, 1.0)

    rf = 5.35 * math.log(co2 / 280.0)
    # Albedo shift relative to 0.30 baseline (-110 W/m^2 per 0.32 albedo jump)
    alb_rf = -340.0 * (alb - 0.30)
    total_rf = rf + alb_rf
    # 0.8 K per W/m^2 feedback climate sensitivity -> baseline 14.0°C at 280 ppm & albedo 0.30
    delta_t = 0.8 * total_rf
    surface_t = 14.0 + delta_t

    amoc_sv = round(max(1.5, 18.0 * (1.0 - 0.72 * (melt ** 1.15)) - max(0.0, delta_t) * 0.45), 2)
    if amoc_sv >= 12.0:
        amoc_state = "strong"
    elif amoc_sv >= 6.5:
        amoc_state = "weakened"
    else:
        amoc_state = "collapsed"

    if surface_t < 0.0:
        regime = "snowball"
    elif surface_t < 11.5:
        regime = "ice_age"
    elif surface_t <= 17.5:
        regime = "holocene_temperate"
    else:
        regime = "hothouse"

    timeline: list[dict[str, float]] = []
    for i in range(11):
        yr = float(i * 10)
        frac = 1.0 - math.exp(-yr / 32.0)
        t_cur = 14.0 + delta_t * frac
        a_cur = 18.0 + (amoc_sv - 18.0) * frac
        timeline.append({"yr": yr, "temp_c": round(t_cur, 2), "amoc_sv": round(a_cur, 2)})

    return {
        "co2_ppm": round(co2, 1),
        "albedo": round(alb, 3),
        "freshwater_melt": round(melt, 2),
        "radiative_forcing_wm2": round(total_rf, 2),
        "delta_t_c": round(delta_t, 2),
        "surface_temp_c": round(surface_t, 2),
        "amoc_sv": amoc_sv,
        "amoc_state": amoc_state,
        "climate_regime": regime,
        "timeline": timeline,
        "summary": (
            f"Earth Climate (CO2={co2:.0f} ppm, α={alb:.2f}, melt={melt:.2f}): "
            f"T={surface_t:.1f}°C ({delta_t:+.1f}°C, {regime}), AMOC={amoc_sv} Sv ({amoc_state})."
        ),
    }
