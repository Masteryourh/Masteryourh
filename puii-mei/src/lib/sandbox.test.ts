import { test } from "node:test";
import assert from "node:assert/strict";
import { isTemp, lotsForPreorder, sameWorld, tempMarkFor } from "./sandbox.ts";

const real = { code: "VA-2026-01" };
const demo = { code: "VA-2026-02", _temp: "simulare-2026-11" };

test("precomanda reală nu vede loturile din simulare", () => {
  assert.deepEqual(lotsForPreorder([demo, real], {}), [real]);
  assert.deepEqual(lotsForPreorder([demo], {}), []);
});

test("precomanda din simulare nu ocupă loturi reale", () => {
  assert.deepEqual(lotsForPreorder([demo, real], { _temp: "simulare-2026-11" }), [demo]);
});

test("marcajul vine doar din contul demonstrativ", () => {
  assert.equal(tempMarkFor(null, "simulare-2026-11"), undefined);
  assert.equal(tempMarkFor({ demo: false, _temp: "x" }, "simulare-2026-11"), undefined);
  assert.equal(tempMarkFor({ demo: true, _temp: "simulare-2026-11" }, "y"), "simulare-2026-11");
  assert.equal(tempMarkFor({ demo: true }, "simulare-2026-11"), "simulare-2026-11");
});

test("isTemp ignoră valorile goale", () => {
  assert.equal(isTemp({ _temp: "" }), false);
  assert.equal(isTemp({ _temp: null }), false);
  assert.equal(isTemp(undefined), false);
});

test("managerul din simulare vede doar gospodăriile simulării, cel real doar pe cele reale", () => {
  const farms = [{ slug: "reala" }, { slug: "demo", _temp: "simulare-2026-11" }];
  assert.deepEqual(sameWorld({ _temp: "simulare-2026-11" }, farms).map((f) => f.slug), ["demo"]);
  assert.deepEqual(sameWorld({}, farms).map((f) => f.slug), ["reala"]);
});
