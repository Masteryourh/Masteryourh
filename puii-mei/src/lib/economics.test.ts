import { test } from "node:test";
import assert from "node:assert/strict";
import { REFERENCE_COSTS, REFERENCE_CYCLE, SCENARIOS, breakEvenKg, kgPerYear, logisticsLeiPerKg, unitEconomics } from "./economics.ts";
import { advance, available, confirm, distributePrincipal, listed, newFunding, reserve } from "./funding.ts";

const ref = SCENARIOS.find((s) => s.id === "referinta")!;

test("E01–E05: referința istorică dă exact cifrele din checkpoint", () => {
  const u = unitEconomics({ carcassKg: REFERENCE_CYCLE.carcassKg, priceLeiKg: 30, scenario: ref, knownCostsLei: { ...REFERENCE_COSTS } });
  assert.equal(u.gross, 1198800);
  assert.deepEqual(u.lines, { companie: 119880, manager: 39960, logistica: 79920 });
  assert.equal(u.subtotal, 603124);
  assert.equal(u.principal, 119880);
  assert.equal(u.available, 475796);
  assert.ok(u.unknown.includes("fiscalitate"));
});

test("E09–E10: prag de rentabilitate și convenția anuală", () => {
  assert.deepEqual([0.5, 1, 1.5, 2, 3].map((t) => breakEvenKg(3000, t)), [6000, 3000, 2000, 1500, 1000]);
  assert.equal(breakEvenKg(3000, 1, 1), null);
  assert.equal(kgPerYear(), 2083.63);
  assert.deepEqual([400, 600, 1000].map((kg) => logisticsLeiPerKg(1075, kg)), [2.69, 1.79, 1.08]);
});

test("E06: fără suprafinanțare, idempotent, delistare la 100%, activare doar prin verificare", () => {
  const now = 1_000_000;
  let f = newFunding("G-001", 12000, 2000); // de finanțat 10.000 lei
  assert.equal(f.target, 1000000);
  let r = reserve(f, { id: "a", investorId: "I1", amount: 500000, now }); assert.ok(r.ok); f = r.f;
  r = reserve(f, { id: "a", investorId: "I1", amount: 500000, now }); assert.equal(r.f.reservations.length, 1, "duplicat ignorat");
  r = reserve(f, { id: "b", investorId: "I2", amount: 600000, now }); assert.ok(!r.ok, "peste disponibil");
  r = reserve(f, { id: "b", investorId: "I2", amount: 300000, now }); f = r.f;
  r = reserve(f, { id: "c", investorId: "I3", amount: 200000, now }); f = r.f;
  assert.equal(available(f, now), 0);
  assert.ok(!reserve(f, { id: "d", investorId: "I4", amount: 1, now }).ok);
  for (const id of ["a", "b", "c"]) { r = confirm(f, id, now + 1); assert.ok(r.ok); f = r.f; }
  assert.equal(f.status, "finantat");
  assert.equal(listed(f), false);
  assert.ok(!reserve(f, { id: "e", investorId: "I5", amount: 1, now }).ok, "delistat");
  f = advance(f).f; f = advance(f).f; assert.equal(f.status, "verificare");
  f = advance(f).f; assert.equal(f.status, "activat");
});

test("E06: rezervarea expirată eliberează suma și nu se mai poate confirma", () => {
  let f = newFunding("G-002", 5000, 0);
  f = reserve(f, { id: "x", investorId: "I1", amount: 500000, now: 0, ttlMs: 10 }).f;
  assert.equal(available(f, 5), 0);
  assert.equal(available(f, 11), 500000);
  assert.ok(!confirm(f, "x", 11).ok);
});

test("E06: principalul se împarte 999 / 599,40 / 399,60 și respectă plafonul soldului", () => {
  const alloc = [{ id: "a", investorId: "I1", amount: 500000 }, { id: "b", investorId: "I2", amount: 300000 }, { id: "c", investorId: "I3", amount: 200000 }];
  assert.deepEqual(distributePrincipal(alloc, { I1: 500000, I2: 300000, I3: 200000 }, 199800), { I1: 99900, I2: 59940, I3: 39960 });
  const capped = distributePrincipal(alloc, { I1: 1000, I2: 300000, I3: 200000 }, 199800);
  assert.equal(capped.I1, 1000);
  assert.ok(Object.values(capped).reduce((s, v) => s + v, 0) <= 199800);
});
