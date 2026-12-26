import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getCardFormulaLabel,
  hasClozeSyntax,
  parseClozeSegments,
  splitInlineCode,
} from "../src/core/srsHelpers.ts";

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

describe("cloze deletion helpers", () => {
  it("detects and parses {{c1::answer}} and {{c1::answer::hint}}", () => {
    assert.equal(hasClozeSyntax("Plain card"), false);
    assert.equal(hasClozeSyntax("SN2 causes {{c1::Walden inversion}}."), true);
    assert.deepEqual(
      parseClozeSegments("The {{c1::mitochondria::powerhouse}} generates {{c2::ATP}}."),
      [
        { type: "text", value: "The " },
        { type: "cloze", index: "1", value: "mitochondria", hint: "powerhouse" },
        { type: "text", value: " generates " },
        { type: "cloze", index: "2", value: "ATP", hint: undefined },
        { type: "text", value: "." },
      ]
    );
  });
});
