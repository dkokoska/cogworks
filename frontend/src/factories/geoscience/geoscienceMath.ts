import type {
  GeoscienceAtmosphereResult,
  GeoscienceClimateResult,
  GeosciencePlateResult,
  GeoscienceSeismicResult,
} from "../../core/types";

function clamp(val: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, val));
}

function roundTo(val: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

export function evaluatePlateTectonics({
  boundaryType = "convergent_subduction",
  speedCmYr = 6.0,
  ageMyr = 20.0,
}: {
  boundaryType?: GeosciencePlateResult["boundary_type"];
  speedCmYr?: number;
  ageMyr?: number;
}): GeosciencePlateResult {
  const bt: GeosciencePlateResult["boundary_type"] =
    boundaryType === "convergent_collision" ||
    boundaryType === "divergent_ridge" ||
    boundaryType === "transform_fault"
      ? boundaryType
      : "convergent_subduction";
  const spd = clamp(speedCmYr, 1.0, 15.0);
  const age = clamp(ageMyr, 1.0, 80.0);
  const dispKm = roundTo(spd * age * 10.0, 1);

  let relief = 0.0;
  let qdepth = 20.0;
  let volc = "none";

  if (bt === "convergent_subduction") {
    relief = roundTo(-Math.min(11.0, 2.5 + 0.008 * dispKm), 2);
    qdepth = roundTo(Math.min(680.0, 60.0 + 0.45 * dispKm), 1);
    volc = "explosive_arc";
  } else if (bt === "convergent_collision") {
    relief = roundTo(Math.min(8.8, 1.5 + 0.006 * dispKm), 2);
    qdepth = roundTo(Math.min(180.0, 25.0 + 0.1 * dispKm), 1);
    volc = "rare_crustal";
  } else if (bt === "divergent_ridge") {
    relief = roundTo(Math.min(2.6, 0.8 + 0.0015 * dispKm), 2);
    qdepth = 15.0;
    volc = "basalt_rift";
  }

  const crustProfile: GeosciencePlateResult["crust_profile"] = [];
  for (let i = 0; i < 13; i += 1) {
    const x = roundTo(-6.0 + i * 1.0, 1);
    let yL = -0.3;
    let yR = 0.3;
    if (bt === "convergent_subduction") {
      yL = -1.5 - Math.max(0.0, x + 1.0) * 0.65;
      yR = 0.8 + (x >= 0.5 && x <= 2.5 ? 1.2 : 0.0);
    } else if (bt === "convergent_collision") {
      const bump = Math.max(0.0, 1.0 - Math.abs(x) / 3.5) * (relief * 0.35);
      yL = 0.5 + (x <= 0 ? bump : 0.0);
      yR = 0.5 + (x >= 0 ? bump : 0.0);
    } else if (bt === "divergent_ridge") {
      const ridge = Math.max(0.0, 1.0 - Math.abs(x) / 2.2) * 1.3;
      yL = -1.2 + (x <= 0 ? ridge : 0.0);
      yR = -1.2 + (x >= 0 ? ridge : 0.0);
    } else {
      yL = x <= 0 ? -0.3 : 0.0;
      yR = x >= 0 ? 0.3 : 0.0;
    }
    crustProfile.push({ x, y_left: roundTo(yL, 2), y_right: roundTo(yR, 2) });
  }

  return {
    boundary_type: bt,
    speed_cm_yr: roundTo(spd, 2),
    age_myr: roundTo(age, 1),
    displacement_km: dispKm,
    trench_or_peak_km: relief,
    quake_depth_km: qdepth,
    volcanism_level: volc,
    crust_profile: crustProfile,
    summary: `Plates '${bt}' (${spd.toFixed(1)} cm/yr over ${age.toFixed(0)} Myr = ${dispKm} km): relief=${relief >= 0 ? `+${relief.toFixed(2)}` : relief.toFixed(2)} km, max quake=${qdepth.toFixed(0)} km (${volc}).`,
  };
}

export function evaluateSeismicWaves({
  epicenterKm = 1200.0,
  magnitudeMw = 7.0,
  coreAngleDeg = 115.0,
}: {
  epicenterKm?: number;
  magnitudeMw?: number;
  coreAngleDeg?: number;
}): GeoscienceSeismicResult {
  const dist = clamp(epicenterKm, 50.0, 10000.0);
  const mw = clamp(magnitudeMw, 3.0, 9.2);
  const ang = clamp(coreAngleDeg, 0.0, 180.0);

  const pArr = roundTo(dist / 8.0, 2);
  const sArr = roundTo(dist / 4.5, 2);
  const lag = roundTo(sArr - pArr, 2);
  const energyVsM5 = roundTo(31.6 ** (mw - 5.0), 2);

  const sBlocked = ang >= 104.0;
  const pShadow = ang >= 104.0 && ang <= 140.0;

  const tMax = Math.max(60.0, sArr + 40.0);
  const seismogram: GeoscienceSeismicResult["seismogram"] = [];
  for (let k = 0; k < 41; k += 1) {
    const t = roundTo((k / 40.0) * tMax, 1);
    let amp = 0.04 * Math.sin(k * 1.9);
    if (!pShadow && Math.abs(t - pArr) < Math.max(4.0, tMax * 0.07)) {
      amp += 0.45 * Math.exp(-(((t - pArr) / 5.0) ** 2)) * Math.cos((t - pArr) * 2.5);
    }
    if (!sBlocked && Math.abs(t - sArr) < Math.max(6.0, tMax * 0.1)) {
      amp += 0.95 * Math.exp(-(((t - sArr) / 7.0) ** 2)) * Math.sin((t - sArr) * 1.8);
    }
    seismogram.push({ t_s: t, amp: roundTo(amp, 3) });
  }

  return {
    epicenter_km: roundTo(dist, 1),
    magnitude_mw: roundTo(mw, 1),
    core_angle_deg: roundTo(ang, 1),
    p_arrival_s: pArr,
    s_arrival_s: sArr,
    sp_lag_s: lag,
    energy_vs_m5: energyVsM5,
    s_wave_blocked: sBlocked,
    p_shadow_zone: pShadow,
    seismogram,
    summary: `Seismic Mw ${mw.toFixed(1)} @ ${dist.toFixed(0)} km (θ=${ang.toFixed(0)}°): P=${pArr.toFixed(1)}s, S=${sArr.toFixed(1)}s (Δ=${lag.toFixed(1)}s, ${energyVsM5}x M5); S-core=${sBlocked ? "BLOCKED" : "clear"}.`,
  };
}

export function evaluateCoriolisWeather({
  latitudeDeg = 35.0,
  windSpeedMs = 15.0,
  mountainHeightKm = 3.0,
  seaTempC = 28.0,
}: {
  latitudeDeg?: number;
  windSpeedMs?: number;
  mountainHeightKm?: number;
  seaTempC?: number;
}): GeoscienceAtmosphereResult {
  const lat = clamp(latitudeDeg, -85.0, 85.0);
  const wind = clamp(windSpeedMs, 2.0, 45.0);
  const mtn = clamp(mountainHeightKm, 0.0, 6.0);
  const sst = clamp(seaTempC, 10.0, 33.0);

  const omega = 7.2921e-5;
  const corF = roundTo(2.0 * omega * Math.sin((lat * Math.PI) / 180) * 1e4, 4);
  const absLat = Math.abs(lat);

  let defl: GeoscienceAtmosphereResult["deflection_side"] = "left_sh";
  if (absLat < 2.0) defl = "none_equator";
  else if (lat > 0) defl = "right_nh";

  let band: GeoscienceAtmosphereResult["hadley_band"] = "polar_easterlies";
  if (absLat < 30.0) band = "trade_winds";
  else if (absLat < 60.0) band = "westerlies";

  const baseTemp = Math.max(2.0, 29.0 - 0.32 * absLat);
  const summitTemp = baseTemp - 6.5 * mtn;
  const leeTemp = summitTemp + 9.8 * mtn;
  const rainShadowRatio = roundTo(Math.max(0.08, 1.0 - 0.21 * mtn), 2);
  const cycloneViable = sst >= 26.5 && absLat >= 5.0 && absLat <= 35.0;

  const profile: GeoscienceAtmosphereResult["profile"] = [];
  for (let i = 0; i < 9; i += 1) {
    const dist = roundTo(i * 25.0, 1);
    const elev = roundTo(mtn * Math.exp(-(((dist - 100.0) / 42.0) ** 2)), 2);
    const tLoc = dist <= 100.0 ? baseTemp - 6.5 * elev : summitTemp + 9.8 * (mtn - elev);
    const rain =
      dist <= 100.0
        ? Math.max(0.0, 4.0 + elev * 18.0 * (wind / 15.0))
        : Math.max(0.0, 4.0 * rainShadowRatio * (1.0 - 0.4 * ((dist - 100.0) / 100.0)));
    profile.push({ dist_km: dist, elev_km: elev, temp_c: roundTo(tLoc, 1), rain_mm: roundTo(rain, 1) });
  }

  return {
    latitude_deg: roundTo(lat, 1),
    wind_speed_ms: roundTo(wind, 1),
    mountain_height_km: roundTo(mtn, 2),
    sea_temp_c: roundTo(sst, 1),
    coriolis_f_1e4: corF,
    deflection_side: defl,
    hadley_band: band,
    windward_summit_c: roundTo(summitTemp, 1),
    leeward_foehn_c: roundTo(leeTemp, 1),
    rain_shadow_ratio: rainShadowRatio,
    cyclone_viable: cycloneViable,
    profile,
    summary: `Weather (${lat >= 0 ? `+${lat.toFixed(0)}` : lat.toFixed(0)}° ${band}, defl=${defl}): windward summit=${summitTemp.toFixed(1)}°C -> leeward Chinook=${leeTemp.toFixed(1)}°C, rain_shadow=${rainShadowRatio.toFixed(2)}, cyclone=${cycloneViable ? "VIABLE" : "blocked"}.`,
  };
}

export function evaluateCarbonThermohaline({
  co2Ppm = 420.0,
  albedo = 0.3,
  freshwaterMelt = 0.25,
}: {
  co2Ppm?: number;
  albedo?: number;
  freshwaterMelt?: number;
}): GeoscienceClimateResult {
  const co2 = clamp(co2Ppm, 140.0, 1200.0);
  const alb = clamp(albedo, 0.15, 0.7);
  const melt = clamp(freshwaterMelt, 0.0, 1.0);

  const rf = 5.35 * Math.log(co2 / 280.0);
  const albRf = -340.0 * (alb - 0.3);
  const totalRf = rf + albRf;
  const deltaT = 0.8 * totalRf;
  const surfaceT = 14.0 + deltaT;

  const amocSv = roundTo(
    Math.max(1.5, 18.0 * (1.0 - 0.72 * (melt ** 1.15)) - Math.max(0.0, deltaT) * 0.45),
    2
  );
  let amocState: GeoscienceClimateResult["amoc_state"] = "collapsed";
  if (amocSv >= 12.0) amocState = "strong";
  else if (amocSv >= 6.5) amocState = "weakened";

  let regime: GeoscienceClimateResult["climate_regime"] = "hothouse";
  if (surfaceT < 0.0) regime = "snowball";
  else if (surfaceT < 11.5) regime = "ice_age";
  else if (surfaceT <= 17.5) regime = "holocene_temperate";

  const timeline: GeoscienceClimateResult["timeline"] = [];
  for (let i = 0; i < 11; i += 1) {
    const yr = i * 10;
    const frac = 1.0 - Math.exp(-yr / 32.0);
    timeline.push({
      yr,
      temp_c: roundTo(14.0 + deltaT * frac, 2),
      amoc_sv: roundTo(18.0 + (amocSv - 18.0) * frac, 2),
    });
  }

  return {
    co2_ppm: roundTo(co2, 1),
    albedo: roundTo(alb, 3),
    freshwater_melt: roundTo(melt, 2),
    radiative_forcing_wm2: roundTo(totalRf, 2),
    delta_t_c: roundTo(deltaT, 2),
    surface_temp_c: roundTo(surfaceT, 2),
    amoc_sv: amocSv,
    amoc_state: amocState,
    climate_regime: regime,
    timeline,
    summary: `Earth Climate (CO2=${co2.toFixed(0)} ppm, α=${alb.toFixed(2)}, melt=${melt.toFixed(2)}): T=${surfaceT.toFixed(1)}°C (${deltaT >= 0 ? `+${deltaT.toFixed(1)}` : deltaT.toFixed(1)}°C, ${regime}), AMOC=${amocSv} Sv (${amocState}).`,
  };
}
