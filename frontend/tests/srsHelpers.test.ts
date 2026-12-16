import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getCardFormulaLabel, splitInlineCode } from "../src/core/srsHelpers.ts";

describe("getCardFormulaLabel", () => {
  it("labels valid chemistry SMILES strings as SMILES", () => {
    assert.equal(getCardFormulaLabel("orgo", "CC(=O)O"), "SMILES");
    assert.equal(getCardFormulaLabel("orgo", "FC(F)(F)C(=O)O"), "SMILES");
    assert.equal(getCardFormulaLabel("biochem", "C1=CC=CC=C1"), "SMILES");
    assert.equal(getCardFormulaLabel("culinary", "COC1=CC(C=O)=CC=C1O"), "SMILES");
  });

  it("labels formulas, inequalities, and non-chem takeaways as Key Formula / Takeaway", () => {
    assert.equal(
      getCardFormulaLabel("algorithms", "1 < logN < N < NlogN < N^2 < 2^N"),
      "Key Formula / Takeaway"
    );
    assert.equal(
      getCardFormulaLabel("agents", "RRF(d) = sum 1 / (60 + rank_r(d))"),
      "Key Formula / Takeaway"
    );
    assert.equal(
      getCardFormulaLabel("orgo", "SN2: concerted backside -> inversion"),
      "Key Formula / Takeaway"
    );
    assert.equal(
      getCardFormulaLabel("orgo", "pKa_1<pKa_2"),
      "Key Formula / Takeaway"
    );
    assert.equal(getCardFormulaLabel("physics", ""), "Key Formula / Takeaway");
  });
});

describe("splitInlineCode", () => {
  it("splits backtick-wrapped spans cleanly into text and code segments", () => {
    const res = splitInlineCode("Order `N²`, `log N`, and `2^n` cleanly.");
    assert.deepEqual(res, [
      { type: "text", value: "Order " },
      { type: "code", value: "N²" },
      { type: "text", value: ", " },
      { type: "code", value: "log N" },
      { type: "text", value: ", and " },
      { type: "code", value: "2^n" },
      { type: "text", value: " cleanly." },
    ]);
  });

  it("handles plain text, empty strings, and unmatched backticks safely", () => {
    assert.deepEqual(splitInlineCode(""), []);
    assert.deepEqual(splitInlineCode("Plain question text"), [
      { type: "text", value: "Plain question text" },
    ]);
    assert.deepEqual(splitInlineCode("Unmatched `backtick stays text"), [
      { type: "text", value: "Unmatched `backtick stays text" },
    ]);
  });
});
