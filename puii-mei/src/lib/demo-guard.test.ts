import { test } from "node:test";
import assert from "node:assert/strict";
import { demoActive } from "./demo-guard.ts";

test("DEMO: activ doar cu DEMO_MODE=1 și niciodată în producție", () => {
  assert.equal(demoActive({ DEMO_MODE: "1" }), true);
  assert.equal(demoActive({ DEMO_MODE: "1", VERCEL_ENV: "preview" }), true);
  assert.equal(demoActive({ DEMO_MODE: "1", VERCEL_ENV: "production" }), false);
  assert.equal(demoActive({}), false);
  assert.equal(demoActive({ DEMO_MODE: "true" }), false);
});
