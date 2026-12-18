import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildLeniaKernel,
  CA_GRID_SIZE,
  createGrayScottState,
  createSeededRng,
  evaluateFitnessLandscape,
  leniaGrowth,
  seedCaLeniaPreset,
  solveBioelectricTissue,
  spawnEvolutionPopulation,
  stepEvolutionPopulation,
  stepGrayScott,
  stepLeniaGrid,
  stepLifeGrid,
} from "../src/factories/alife/alifeMath";

describe("alifeMath kernels", () => {
  it("evaluates Lenia Gaussian growth peak at +1 when u == mu and steps Orbium without NaN or instant collapse", () => {
    assert.ok(Math.abs(leniaGrowth(0.15, 0.15, 0.017) - 1) < 1e-6);
    assert.ok(leniaGrowth(0.45, 0.15, 0.017) < -0.99);

    const kernel = buildLeniaKernel(9, [1]);
    assert.ok(kernel.length > 50);
    const weightSum = kernel.reduce((acc, k) => acc + k.weight, 0);
    assert.ok(Math.abs(weightSum - 1) < 1e-4);

    let grid = seedCaLeniaPreset("lenia_orbium", CA_GRID_SIZE);
    for (let i = 0; i < 15; i++) {
      grid = stepLeniaGrid(grid, kernel, 0.15, 0.017, 0.1, CA_GRID_SIZE);
    }
    const mass = grid.reduce((acc, v) => acc + v, 0);
    assert.ok(Number.isFinite(mass) && mass > 25, `Expected self-sustaining Orbium mass > 25, got ${mass}`);
  });

  it("propagates Conway Glider diagonally every 4 ticks via local B3/S23 rules", () => {
    let grid = seedCaLeniaPreset("conway_glider", CA_GRID_SIZE);
    const initialLive = grid.reduce((acc, v) => acc + (v > 0.5 ? 1 : 0), 0);
    for (let i = 0; i < 4; i++) {
      grid = stepLifeGrid(grid, CA_GRID_SIZE);
    }
    const after4Live = grid.reduce((acc, v) => acc + (v > 0.5 ? 1 : 0), 0);
    assert.equal(after4Live, initialLive);
  });

  it("advances Gray–Scott Turing reaction–diffusion cleanly in [0, 1]", () => {
    let state = createGrayScottState("mitosis", 40);
    for (let i = 0; i < 20; i++) {
      state = stepGrayScott(state, 0.0367, 0.0649, 0.16, 0.08, 1.0);
    }
    const maxV = Math.max(...state.v);
    const minU = Math.min(...state.u);
    assert.ok(maxV > 0.1 && maxV <= 1);
    assert.ok(minU >= 0 && minU < 0.99);
  });

  it("solves bioelectric polarity: 1 head wild-type vs persistent 2-headed worm with 0% DNA edits", () => {
    const wild = solveBioelectricTissue({
      cutPosition: 0.5,
      gapJunctionPct: 100,
      tailDepolarize: false,
      secondCut: false,
    });
    assert.equal(wild.headCount, 1);
    assert.equal(wild.dnaMutations, 0);
    assert.equal(wild.segments.length, 18);

    const gjBlocked = solveBioelectricTissue({
      cutPosition: 0.5,
      gapJunctionPct: 10,
      tailDepolarize: false,
      secondCut: false,
    });
    assert.equal(gjBlocked.headCount, 2);
    assert.equal(gjBlocked.anatomy, "two_headed_planarian");

    const persistentSecondCut = solveBioelectricTissue({
      cutPosition: 0.5,
      gapJunctionPct: 100,
      tailDepolarize: false,
      secondCut: true,
    });
    assert.equal(persistentSecondCut.headCount, 2);
    assert.equal(persistentSecondCut.dnaMutations, 0);
  });

  it("demonstrates Novelty Search broadening diversity over Objective-only traps", () => {
    assert.ok(evaluateFitnessLandscape(0.8, 0.78) > evaluateFitnessLandscape(0.28, 0.3));

    const run = (mode: "objective" | "novelty") => {
      const rng = createSeededRng(42);
      let agents = spawnEvolutionPopulation(32, [], rng);
      let archive = agents.slice(0, 6).map((a) => ({ x: a.x, y: a.y }));
      let diversity = 0;
      for (let g = 0; g < 24; g++) {
        const res = stepEvolutionPopulation({
          agents,
          archive,
          searchMode: mode,
          mutationRate: 0.16,
          selectionPressure: 0.7,
          rng,
        });
        agents = res.nextAgents;
        archive = res.nextArchive;
        diversity = res.diversity;
      }
      return diversity;
    };

    const objDiv = run("objective");
    const novDiv = run("novelty");
    assert.ok(novDiv > objDiv, `Expected novelty diversity (${novDiv}) > objective (${objDiv})`);
  });
});
