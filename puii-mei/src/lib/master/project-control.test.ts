import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGES } from "../ica/vama/pages.ts";
import { TESTS, gates, moduleMatrix, totals } from "./project-control.ts";

test("Project Control: cifrele vin din registru, fără progres inventat", () => {
  const t = totals();
  assert.equal(t.pages, PAGES.length);
  assert.equal(t.built + t.partial + t.missing, t.pages);
  assert.equal(moduleMatrix().reduce((s, m) => s + m.pages, 0), PAGES.length);
  assert.equal(TESTS.length, 14);
  const g = gates();
  assert.equal(g.length, 8);
  assert.ok(g.slice(2).every(([, , s]) => s === "nedefinit"), "L03–L08 nu au dovezi: rămân nedefinite");
  assert.ok(!g.some(([, , s]) => s === "validat"));
});
