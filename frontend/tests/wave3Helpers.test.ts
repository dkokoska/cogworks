import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  enqueueOfflineSrsReview,
  flushOfflineReviewQueue,
  getPinnedOfflineStudios,
  getQueuedOfflineReviews,
  pinStudioOffline,
  unpinStudioOffline,
} from "../src/core/offlineTravel.ts";
import {
  decodeLabStateParams,
  encodeLabStateUrl,
  parseWikiLinks,
  resolveWikiTargetFactoryId,
} from "../src/core/wave3Helpers.ts";

describe("wave3Helpers", () => {
  it("encodes and decodes shareable lab state URL hashes", () => {
    const hash = encodeLabStateUrl("mathlab", "workbench", { expr: "x^2", zoom: 2 });
    assert.ok(hash.startsWith("#/factory/mathlab?"));
    const params = decodeLabStateParams(hash);
    assert.equal(params.tab, "workbench");
    assert.equal(params.expr, "x^2");
    assert.equal(params.zoom, "2");
  });

  it("parses [[wikilinks]] with and without display labels", () => {
    const segs = parseWikiLinks("See [[orgo]] and [[quantum|Quantum Lab]] for more.");
    assert.deepEqual(segs, [
      { type: "text", value: "See " },
      { type: "wikilink", value: "[[orgo]]", target: "orgo", label: "orgo" },
      { type: "text", value: " and " },
      { type: "wikilink", value: "[[quantum|Quantum Lab]]", target: "quantum", label: "Quantum Lab" },
      { type: "text", value: " for more." },
    ]);
  });

  it("resolves wikilink targets by exact id or studio name", () => {
    const studios = [
      { id: "orgo", name: "Organic Chemistry" },
      { id: "ml", name: "Machine Learning" },
    ];
    assert.equal(resolveWikiTargetFactoryId("orgo", studios), "orgo");
    assert.equal(resolveWikiTargetFactoryId("Machine Learning", studios), "ml");
    assert.equal(resolveWikiTargetFactoryId("Organic", studios), "orgo");
    assert.equal(resolveWikiTargetFactoryId("nonexistent", studios), null);
  });

  it("pins offline studios and flushes queued offline reviews", async () => {
    pinStudioOffline("orgo", { cards: [{ id: "c1" }] });
    assert.ok(getPinnedOfflineStudios().includes("orgo"));
    unpinStudioOffline("orgo");
    assert.ok(!getPinnedOfflineStudios().includes("orgo"));

    const count = enqueueOfflineSrsReview("card-1", 3);
    assert.ok(count >= 1);
    assert.ok(getQueuedOfflineReviews().length >= 1);

    const seen: string[] = [];
    const res = await flushOfflineReviewQueue(async (id) => {
      seen.push(id);
    });
    assert.ok(res.flushed >= 1);
    assert.equal(res.remaining, 0);
    assert.ok(seen.includes("card-1"));
  });
});
