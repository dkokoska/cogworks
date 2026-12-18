import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateAdaptiveImmunity,
  evaluatePkDosing,
  evaluateReceptorPd,
  evaluateResistanceEvolution,
} from "../src/factories/pharma/pharmaMath";

describe("pharma simulation kernels", () => {
  it("PK dosing models 72h sawtooth steady state, Hour-0 loading, renal toxicity & underdosing", () => {
    const std = evaluatePkDosing({ doseMg: 100, intervalH: 8, halfLifeH: 8, loadingMult: 1, clearanceScale: 1 });
    assert.equal(std.status, "therapeutic");
    assert.ok(std.time_to_mec_h !== null && std.time_to_mec_h > 0, "standard should wait >0h for MEC");

    const load = evaluatePkDosing({ doseMg: 100, intervalH: 8, halfLifeH: 8, loadingMult: 2, clearanceScale: 1 });
    assert.equal(load.time_to_mec_h, 0);
    assert.equal(load.status, "therapeutic");

    const renal = evaluatePkDosing({ doseMg: 100, intervalH: 8, halfLifeH: 8, loadingMult: 1, clearanceScale: 0.4 });
    assert.equal(renal.status, "toxic_accumulation");
    assert.ok(renal.peak_conc > 35, `expected renal toxicity peak >35, got ${renal.peak_conc}`);

    const low = evaluatePkDosing({ doseMg: 40, intervalH: 12, halfLifeH: 8, loadingMult: 1, clearanceScale: 1 });
    assert.equal(low.status, "subtherapeutic");
  });

  it("Receptor PD contrasts competitive right-shift against irreversible noncompetitive Emax drop and partial agonists", () => {
    const comp = evaluateReceptorPd({ mode: "competitive", inhibitorConc: 40, hillN: 1.5 });
    assert.equal(comp.ec50_nm, 50);
    assert.equal(comp.fold_shift, 5);
    assert.equal(comp.emax_pct, 100);
    assert.equal(comp.surmountable, true);

    const noncomp = evaluateReceptorPd({ mode: "noncompetitive", inhibitorConc: 20, hillN: 1.5 });
    assert.equal(noncomp.ec50_nm, 10);
    assert.ok(noncomp.emax_pct < 35, `expected compressed Emax <35%, got ${noncomp.emax_pct}`);
    assert.equal(noncomp.surmountable, false);

    const partial = evaluateReceptorPd({ mode: "partial_agonist", inhibitorConc: 0, hillN: 1.5 });
    assert.equal(partial.emax_pct, 55);
  });

  it("Adaptive immunity demonstrates symptomatic naive surge vs asymptomatic vaccine memory", () => {
    const naive = evaluateAdaptiveImmunity({ memoryPrimed: false, immuneStrength: 1.0, virulenceRate: 0.85 });
    assert.equal(naive.symptomatic, true);
    assert.ok(naive.peak_pathogen > 50, `expected high naive peak >50, got ${naive.peak_pathogen}`);

    const mem = evaluateAdaptiveImmunity({ memoryPrimed: true, immuneStrength: 1.0, virulenceRate: 0.85 });
    assert.equal(mem.symptomatic, false);
    assert.ok(mem.peak_pathogen <= 5.0, `expected silent memory peak <=5, got ${mem.peak_pathogen}`);
    assert.ok(mem.clearance_day !== null && mem.clearance_day < 3, "expected rapid clearance <3d");

    const weak = evaluateAdaptiveImmunity({ memoryPrimed: false, immuneStrength: 0.45, virulenceRate: 0.85 });
    assert.ok(
      weak.clearance_day === null || (naive.clearance_day !== null && weak.clearance_day > naive.clearance_day + 4),
      "expected immunocompromised clearance delay"
    );
  });

  it("AMR dynamics captures MSW superbug takeover, early-stop relapse, full-course cure & Dual Combo MPC drop", () => {
    const msw = evaluateResistanceEvolution({ antibioticConc: 4.5, stopDay: 10, comboTherapy: false });
    assert.equal(msw.outcome, "resistant_takeover");
    assert.equal(msw.in_msw, true);
    assert.ok(msw.resistant_share_pct > 90, `expected >90% resistant share, got ${msw.resistant_share_pct}`);

    const full = evaluateResistanceEvolution({ antibioticConc: 12.0, stopDay: 10, comboTherapy: false });
    assert.equal(full.outcome, "eradicated");
    assert.equal(full.cleared, true);

    const early = evaluateResistanceEvolution({ antibioticConc: 12.0, stopDay: 3, comboTherapy: false });
    assert.equal(early.outcome, "sensitive_relapse");

    const combo = evaluateResistanceEvolution({ antibioticConc: 6.5, stopDay: 10, comboTherapy: true });
    assert.equal(combo.mpc, 3.5);
    assert.equal(combo.outcome, "eradicated");
    assert.equal(combo.cleared, true);
  });
});
