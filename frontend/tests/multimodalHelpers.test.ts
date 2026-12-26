import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeStrokeWidth,
  formatAudioBriefingMarkdown,
  getPythonStarterSnippet,
} from "../src/core/multimodalHelpers.ts";

describe("multimodalHelpers", () => {
  it("scales stroke width for pen pressure and keeps mouse/touch steady", () => {
    assert.equal(computeStrokeWidth(4, 0.9, "mouse"), 4);
    assert.equal(computeStrokeWidth(4, 0.1, "touch"), 4);
    const light = computeStrokeWidth(4, 0.1, "pen");
    const heavy = computeStrokeWidth(4, 0.95, "pen");
    assert.ok(heavy > light);
    assert.ok(light >= 0.8);
  });

  it("returns tailored Python starter snippets and safe default", () => {
    assert.ok(getPythonStarterSnippet("coding").code.includes("copy()"));
    assert.ok(getPythonStarterSnippet("ml").code.includes("grad"));
    assert.ok(getPythonStarterSnippet("unknown_studio").code.includes("print"));
  });

  it("formats 2-voice audio briefing script as clean Markdown", () => {
    const md = formatAudioBriefingMarkdown("SN2 Mechanisms", [
      { speaker: "Host", text: "Why does inversion happen?" },
      { speaker: "Athena", text: "Backside attack avoids electron repulsion." },
    ]);
    assert.ok(md.includes("# Audio Briefing: SN2 Mechanisms"));
    assert.ok(md.includes("**Host:** Why does inversion happen?"));
    assert.ok(md.includes("**Athena:** Backside attack avoids electron repulsion."));
  });
});
