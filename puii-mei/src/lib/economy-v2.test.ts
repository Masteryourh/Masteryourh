import { test } from "node:test";
import assert from "node:assert/strict";
import { TARIFFS_V2, amountFor, applyDelivery, planCleared, realCostPerKg, reconcileLot, settleDelivery, toBani, toGrams, type Delivery, type Ledger } from "./economy-v2.ts";

const d = (id: string, kg: number, season: "vara" | "iarna" = "vara", lotCode = "L1"): Delivery => ({ id, lotCode, season, deliveredGrams: toGrams(kg), priceBaniPerKg: toBani(30) });

test("exemplul fondatorului: 399,6 kg × 30 lei; companie 1.198,80; manager 399,60; rambursare 3 lei/kg 1.198,80", () => {
  const l = settleDelivery(d("x", 399.6), { repaymentLeiPerKg: 3, principalBani: toBani(50_000), remunerationBani: toBani(10_000) });
  assert.equal(l.grossBani, 1_198_800);
  assert.deepEqual(l.parts.map((p) => [p.role, p.bani]), [["companie", 119_880], ["manager-local", 39_960]]);
  assert.equal(l.repayment.principalBani, 119_880);
  // Furaj estimat 2.940 lei ⇒ disponibil 6.250,80 lei înainte de alte costuri (nu profit).
  assert.equal(l.availableBani - toBani(2940), 625_080);
  assert.deepEqual(l.blockedBy, []);
  assert.equal(l.tariffVersion, TARIFFS_V2.version);
});

test("rotunjirea e exactă la ban (fără virgulă mobilă), jumătate în sus", () => {
  assert.equal(amountFor(1, 1), 0); // 0,001 bani
  assert.equal(amountFor(500, 1), 1); // 0,5 bani → 1
  assert.equal(amountFor(499, 1), 0);
  assert.equal(amountFor(toGrams(0.1) + toGrams(0.2), toBani(30)), 900); // 0,3 kg × 30 lei = 9 lei exact
  assert.equal(amountFor(9_007_199, 999_999), 9_007_189_993); // 9.007.189.992,801 → valori mari: BigInt
});

test("0 kg carcasă: costul rămâne nedistribuit, nu se împarte la zero", () => {
  const r = realCostPerKg({ furaj: toBani(2940), pui: toBani(1200) }, 0);
  assert.equal(r.perKg, null);
  assert.equal(r.undistributedBani, toBani(4140));
  const ok = realCostPerKg({ furaj: toBani(2940), pui: toBani(1200) }, toGrams(399.6));
  assert.equal(ok.perKg!.furaj, 736); // 7,36 lei/kg
  assert.equal(ok.perKgTotalBani, 1036);
  assert.equal(ok.undistributedBani, 0);
});

test("livrări parțiale + reîncercare: soldul scade o singură dată; rambursarea se oprește la stingere", () => {
  let ledger: Ledger = { plan: { repaymentLeiPerKg: 10, principalBani: toBani(1000), remunerationBani: toBani(150) }, settled: {} };
  const a = applyDelivery(ledger, d("L1-1", 80));
  assert.equal(a.applied, true);
  assert.equal(a.lines.repayment.principalBani, toBani(800));
  ledger = a.ledger;
  const retry = applyDelivery(ledger, d("L1-1", 80));
  assert.equal(retry.applied, false);
  assert.equal(retry.ledger.plan!.principalBani, toBani(200), "reîncercarea nu scade din nou");
  const b = applyDelivery(ledger, d("L1-2", 80)); // datorat 800 lei: 200 principal + 150 remunerație, restul nu
  assert.deepEqual(b.lines.repayment, { principalBani: toBani(200), remunerationBani: toBani(150) });
  assert.ok(planCleared(b.ledger.plan));
  const c = applyDelivery(b.ledger, d("L1-3", 10));
  assert.deepEqual(c.lines.repayment, { principalBani: 0, remunerationBani: 0 }, "după stingere, nicio reținere");
});

test("fail closed: tarif nestabilit, rată în afara 3–10, lot fără tip (vară / iarnă)", () => {
  const blocked = applyDelivery({ plan: null, settled: {} }, d("p", 10), TARIFFS_V2, ["companie", "procesare"]);
  assert.equal(blocked.applied, false);
  assert.match(blocked.lines.blockedBy.join(), /procesare/);
  assert.match(settleDelivery(d("r", 10), { repaymentLeiPerKg: 12, principalBani: 1, remunerationBani: 0 }).blockedBy.join(), /între 3 și 10/);
  assert.match(settleDelivery({ ...d("m", 10), season: "mixt" as never }, null).blockedBy.join(), /mixt/);
});

test("reconcilierea lotului: disponibil − costuri finale = rezultat; vara și iarna rămân evidențe separate", () => {
  let ledger: Ledger = { plan: null, settled: {} };
  const ds = [d("a", 200), d("b", 199.6), d("w", 100, "iarna", "L2")];
  for (const x of ds) ledger = applyDelivery(ledger, x).ledger;
  const r = reconcileLot(ledger, "L1", { furaj: toBani(2940), pui: toBani(1500) }, ds);
  assert.equal(r.deliveries, 2);
  assert.equal(r.deliveredGrams, 399_600);
  assert.equal(r.availableBani, 1_198_800 - 119_880 - 39_960);
  assert.equal(r.resultBani, r.availableBani - toBani(4440));
  assert.equal(r.mixedSeasons, false);
});

test("sezonul lotului: ales la pornire sau, pentru loturile vechi, după luna pornirii", async () => {
  const { seasonOf, mortalityPhase } = await import("./economy-v2.ts");
  assert.equal(seasonOf({ season: "iarna", startDate: "2026-06-01" }), "iarna");
  assert.equal(seasonOf({ startDate: "2026-06-01" }), "vara");
  assert.equal(seasonOf({ startDate: "2026-11-01" }), "iarna");
  assert.equal(seasonOf({}), null);
  assert.equal(mortalityPhase("2026-05-01", "2026-05-22"), "fereastra");
  assert.equal(mortalityPhase("2026-05-01", "2026-05-23"), "dupa-fereastra");
});
