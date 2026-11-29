import { test } from "node:test";
import assert from "node:assert/strict";
import { todayRo } from "./today-ro.ts";

test("după miezul nopții în România, ziua e deja cea nouă (UTC e încă ieri)", () => {
  // 29.11, 01:30 ora României (iarna, UTC+2) = 28.11, 23:30 UTC.
  assert.equal(todayRo(new Date("2026-11-28T23:30:00Z")), "2026-11-29");
  assert.equal(new Date("2026-11-28T23:30:00Z").toISOString().slice(0, 10), "2026-11-28");
});

test("vara (UTC+3)", () => {
  assert.equal(todayRo(new Date("2026-07-14T21:30:00Z")), "2026-07-15");
  assert.equal(todayRo(new Date("2026-07-14T20:59:00Z")), "2026-07-14");
});

test("format AAAA-LL-ZZ", () => {
  assert.match(todayRo(new Date("2026-01-05T10:00:00Z")), /^2026-01-05$/);
});
