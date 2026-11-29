import { test } from "node:test";
import assert from "node:assert/strict";
import { freshnessLabel } from "./freshness.ts";

const now = new Date("2026-11-29T12:00:00Z");
const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

test("prospețimea se spune omenește", () => {
  assert.equal(freshnessLabel(ago(20_000), now), "actualizat acum");
  assert.equal(freshnessLabel(ago(3 * 60_000), now), "actualizat acum 3 min");
  assert.equal(freshnessLabel(ago(2 * 3_600_000), now), "actualizat acum 2 h");
  assert.equal(freshnessLabel(ago(26 * 3_600_000), now), "actualizat acum 1 zi");
  assert.equal(freshnessLabel(ago(72 * 3_600_000), now), "actualizat acum 3 zile");
});

test("ceas defazat sau dată invalidă nu dau cifre negative / NaN", () => {
  assert.equal(freshnessLabel(new Date(now.getTime() + 60_000).toISOString(), now), "actualizat acum");
  assert.equal(freshnessLabel("nu-e-data", now), "ora actualizării necunoscută");
});
