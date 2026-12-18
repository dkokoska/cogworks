import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateCarbonThermohaline,
  evaluateCoriolisWeather,
  evaluatePlateTectonics,
  evaluateSeismicWaves,
} from "../src/factories/geoscience/geoscienceMath";

describe("geoscience simulation kernels", () => {
  it("Plate tectonics kernel distinguishes oceanic subduction trenches vs Himalayan mountain uplift", () => {
    const sub = evaluatePlateTectonics({ boundaryType: "convergent_subduction", speedCmYr: 7.5, ageMyr: 20 });
    assert.ok(sub.trench_or_peak_km < 0);
    assert.ok(sub.quake_depth_km > 400);
    assert.equal(sub.displacement_km, 1500);

    const col = evaluatePlateTectonics({ boundaryType: "convergent_collision", speedCmYr: 5, ageMyr: 35 });
    assert.ok(col.trench_or_peak_km > 5);
    assert.equal(col.volcanism_level, "rare_crustal");
  });

  it("Seismic tomography kernel models S-P delay, logarithmic Mw energy & 104° liquid core shadow", () => {
    const reg = evaluateSeismicWaves({ epicenterKm: 1200, magnitudeMw: 7.0, coreAngleDeg: 40 });
    assert.equal(reg.s_wave_blocked, false);
    assert.ok(Math.abs(reg.sp_lag_s - 116.67) < 0.2);

    const shd = evaluateSeismicWaves({ epicenterKm: 8800, magnitudeMw: 7.8, coreAngleDeg: 122 });
    assert.equal(shd.s_wave_blocked, true);
    assert.equal(shd.p_shadow_zone, true);

    const m9 = evaluateSeismicWaves({ epicenterKm: 2400, magnitudeMw: 9.0, coreAngleDeg: 65 });
    assert.ok(m9.energy_vs_m5 > 990000);
  });

  it("Coriolis & orographic weather kernel blocks 0° cyclones & computes warm dry leeward Foehn slopes", () => {
    const cyc = evaluateCoriolisWeather({ latitudeDeg: 18, windSpeedMs: 22, mountainHeightKm: 3.0, seaTempC: 29 });
    assert.equal(cyc.cyclone_viable, true);
    assert.equal(cyc.deflection_side, "right_nh");
    assert.ok(cyc.leeward_foehn_c > 25);

    const eq = evaluateCoriolisWeather({ latitudeDeg: 0, windSpeedMs: 10, mountainHeightKm: 1.0, seaTempC: 30 });
    assert.equal(eq.cyclone_viable, false);
    assert.equal(eq.deflection_side, "none_equator");

    const sh = evaluateCoriolisWeather({ latitudeDeg: -22, windSpeedMs: 16, mountainHeightKm: 2.0, seaTempC: 25 });
    assert.equal(sh.deflection_side, "left_sh");
  });

  it("Climate & AMOC kernel separates Holocene equilibrium, high-albedo ice age & meltwater collapse", () => {
    const hol = evaluateCarbonThermohaline({ co2Ppm: 280, albedo: 0.3, freshwaterMelt: 0.05 });
    assert.equal(hol.climate_regime, "holocene_temperate");
    assert.equal(hol.amoc_state, "strong");

    const ice = evaluateCarbonThermohaline({ co2Ppm: 185, albedo: 0.32, freshwaterMelt: 0.15 });
    assert.equal(ice.climate_regime, "ice_age");

    const col = evaluateCarbonThermohaline({ co2Ppm: 520, albedo: 0.27, freshwaterMelt: 0.9 });
    assert.equal(col.amoc_state, "collapsed");
    assert.ok(col.amoc_sv < 6.5);
  });
});
