import test from "node:test";
import assert from "node:assert/strict";
import { getCropPreview } from "../src/lib/heroCropPreview.js";

test("crop controls require an explicit preview URL on test or localhost", () => {
  const preview = (query, host = "test-swirl-girl.jaemcd95.workers.dev") =>
    getCropPreview(new URL(`https://${host}/${query}`));
  for (const query of ["", "?crop=", "?crop=-1", "?crop=101", "?crop=NaN"]) {
    assert.equal(preview(query), null);
  }
  assert.equal(preview("?crop=50", "swirlgirl.sg"), null);
  assert.equal(preview("?crop=50", "www.swirlgirl.sg"), null);
  assert.deepEqual(preview("?crop=50"), { position: 50, overlay: false });
  assert.deepEqual(preview("?crop=0&caption=overlay"), { position: 0, overlay: true });
  assert.deepEqual(preview("?crop=100", "localhost"), { position: 100, overlay: false });
});
