import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateBraessTraffic,
  evaluatePassiveSolar,
  evaluateSeismicDamper,
  evaluateWarrenTruss,
} from "../src/factories/architecture/architectureMath";

describe("architecture simulation kernels", () => {
  it("Warren truss statics scales chord stress inversely with depth H and activates center diagonals on asymmetric load", () => {
    const safe = evaluateWarrenTruss({ loadKn: 120, trussHeightM: 3.5, loadPos: "center", capacityKn: 160 });
    assert.equal(safe.overloadedCount, 0);
    assert.ok(safe.maxAbsForceKn < 70, `expected <70 kN, got ${safe.maxAbsForceKn}`);

    const shallow = evaluateWarrenTruss({ loadKn: 180, trussHeightM: 1.5, loadPos: "center", capacityKn: 160 });
    assert.ok(shallow.overloadedCount >= 2, `expected overloads, got ${shallow.overloadedCount}`);
    assert.equal(shallow.maxAbsForceKn, 240);

    const asym = evaluateWarrenTruss({ loadKn: 150, trussHeightM: 3.5, loadPos: "left", capacityKn: 160 });
    const m7 = asym.members.find((m) => m.id === "M7");
    assert.ok(m7 && Math.abs(m7.force_kn) > 50, "expected center diagonal M7 to engage on left load");
  });

  it("Braess traffic demonstrates paradox at peak demand, closed-road speedup, toll cure, and off-peak gain", () => {
    const open = evaluateBraessTraffic({ shortcutOpen: true, shortcutDelay: 0, demandScale: 1.0 });
    assert.equal(open.paradoxActive, true);
    assert.equal(open.eqCommuteMin, 90.0);

    const closed = evaluateBraessTraffic({ shortcutOpen: false, shortcutDelay: 0, demandScale: 1.0 });
    assert.equal(closed.paradoxActive, false);
    assert.equal(closed.eqCommuteMin, 67.5);

    const tolled = evaluateBraessTraffic({ shortcutOpen: true, shortcutDelay: 24, demandScale: 1.0 });
    assert.equal(tolled.paradoxActive, false);
    assert.equal(tolled.eqCommuteMin, 67.5);

    const offpeak = evaluateBraessTraffic({ shortcutOpen: true, shortcutDelay: 0, demandScale: 0.6 });
    assert.ok(offpeak.deltaMin < 0, `expected off-peak improvement, got ${offpeak.deltaMin}`);
  });

  it("Passive Solar achieves 24h comfort across both winter and summer eaves while unshaded glass overheats", () => {
    const win = evaluatePassiveSolar({ season: "winter", overhangM: 1.0, thermalMass: 3.0, rValue: 32.0 });
    assert.equal(win.sunlitPct, 74.5);
    assert.equal(win.comfortHours, 24);

    const sum = evaluatePassiveSolar({ season: "summer", overhangM: 1.0, thermalMass: 3.0, rValue: 32.0 });
    assert.equal(sum.sunlitPct, 0.0);
    assert.equal(sum.comfortHours, 24);

    const overheat = evaluatePassiveSolar({ season: "summer", overhangM: 0.0, thermalMass: 0.6, rValue: 10.0 });
    assert.ok(overheat.maxIndoorC > 40, `expected overheat > 40C, got ${overheat.maxIndoorC}`);
  });

  it("Seismic Tuned Mass Damper and Base Isolation suppress bare 25x resonant collapse cleanly", () => {
    const bare = evaluateSeismicDamper({ tmdMassRatio: 0.0, tmdTuning: 0.95, tmdDamping: 0.14, quakeFreqHz: 0.25, baseIsolated: false });
    assert.equal(bare.collapseRisk, true);
    assert.equal(bare.quakeAmp, 25.0);

    const tmd = evaluateSeismicDamper({ tmdMassRatio: 0.05, tmdTuning: 0.95, tmdDamping: 0.14, quakeFreqHz: 0.25, baseIsolated: false });
    assert.equal(tmd.collapseRisk, false);
    assert.ok(tmd.swayReductionPct > 75, `expected >75% reduction, got ${tmd.swayReductionPct}`);

    const iso = evaluateSeismicDamper({ tmdMassRatio: 0.0, tmdTuning: 0.95, tmdDamping: 0.14, quakeFreqHz: 0.25, baseIsolated: true });
    assert.ok(iso.swayReductionPct > 98, `expected >98% base-isolation reduction, got ${iso.swayReductionPct}`);
  });
});
