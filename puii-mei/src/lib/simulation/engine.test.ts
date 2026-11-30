import { test } from "node:test";
import assert from "node:assert/strict";
import { SIM_DAYS, fixture, runExceptions, runSimulation } from "./engine.ts";
import { checkDistance } from "../distance-rule.ts";

test("T01: fixture determinist, 10 × 3 × 40 = 1.200 pui", () => {
  const f = fixture(7);
  assert.equal(f.households.length, 10);
  assert.equal(f.households.reduce((s, h) => s + h.birds, 0), 1200);
  assert.deepEqual(fixture(7), f);
});

test("T03: circuitul complet rulează; T012 rămâne blocat (reguli fiscale nevalidate)", () => {
  const r = runSimulation(2026, SIM_DAYS + 1);
  const by = Object.fromEntries(r.results.map((x) => [x.id, x.status]));
  for (const id of ["T001", "T002", "T003", "T004", "T005", "T006", "T007", "T008", "T009", "T010", "T011", "T013", "T014"]) assert.equal(by[id], "trecut", `${id}: ${r.results.find((x) => x.id === id)!.observed}`);
  assert.equal(by.T012, "blocat");
  assert.ok(r.reconciliation?.reconciled);
});

test("T02: ceasul virtual — înainte de ziua 70 nu există cântărire / decont", () => {
  const r = runSimulation(2026, 10);
  const by = Object.fromEntries(r.results.map((x) => [x.id, x.status]));
  assert.equal(by.T009, "neexecutat");
  assert.equal(by.T011, "neexecutat");
  assert.equal(r.reconciliation, null);
});

test("T04: excepțiile trec; regula de 80 km", () => {
  for (const x of runExceptions(2026)) assert.equal(x.status, "trecut", `${x.id} ${x.name}: ${x.observed}`);
  assert.equal(checkDistance(80), "eligibil");
  assert.equal(checkDistance(80.1), "peste-limita");
  assert.equal(checkDistance(undefined), "fara-ruta");
});
