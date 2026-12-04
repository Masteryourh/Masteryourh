import { test } from "node:test";
import assert from "node:assert/strict";
import type { Lot } from "./domain";
import { dailyPenWork, growthAlerts } from "./growth-log.ts";

const lot = { code: "TEST", farmSlug: "TEST", season: "vara", startDate: "2026-11-01", growthDays: 70, penStarts: [{ n: 1, date: "2026-11-01", by: "test", at: "" }] } as const;
const fixture = { ...lot, penStarts: [...lot.penStarts] } as Lot;
const now = new Date("2026-11-24T11:00:00Z");

test("sezonul ales prevalează, țarcurile tinere nu se mută înainte de termen", () => {
  assert.equal(dailyPenWork(fixture, "2026-11-01", now), "mutare");
  assert.equal(dailyPenWork(fixture, "2026-11-07", now), null);
  assert.equal(dailyPenWork({ ...fixture, season: "iarna" }, "2026-11-07", now), "asternut");
  assert.equal(dailyPenWork({ ...fixture, season: undefined }, "2026-11-01", now), "asternut");
});

test("iarna nu generează alerte false de mutare", () => {
  assert.ok(growthAlerts([fixture], [], now).some((a) => a.kind === "mutare"));
  assert.ok(!growthAlerts([{ ...fixture, season: "iarna" }], [], now).some((a) => a.kind === "mutare"));
});
