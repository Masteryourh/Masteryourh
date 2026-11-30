import { test } from "node:test";
import assert from "node:assert/strict";
import { orderPassport } from "./passport.ts";

const base = { number: "PM-1", createdAt: "2026-11-01T08:00:00.000Z", status: "alocata-lot" as const, birds: 2, lotCode: "L1" };

test("pașaportul: doar precomanda + alocarea + estimarea viitoare", () => {
  const p = orderPassport({ preorder: { ...base, allocation: { status: "alocata", at: "2026-11-01T08:00:01.000Z" } }, lot: { code: "L1", startDate: "2099-01-01" }, availableOn: "2099-03-01" });
  assert.deepEqual(p.entries.map((x) => x.step), ["precomanda", "alocare", "lot-pornit", "lot-disponibil"]);
  assert.equal(p.entries.find((x) => x.step === "lot-disponibil")?.planned, true);
  assert.equal(p.delivered, false);
});

test("pașaportul complet, în ordine cronologică, cu dovezi și decont, fără date personale", () => {
  const t = (d: number) => `2026-12-${String(d).padStart(2, "0")}T10:00:00.000Z`;
  const p = orderPassport({
    preorder: { ...base, feedPayment: { status: "primita", amount: 120, declaredAt: t(2), confirmedAt: t(3) } },
    lot: { code: "L1", startDate: "2026-10-01" },
    availableOn: "2026-12-05",
    parcel: {
      weighedAt: t(10), weightGrams: 4200, farmToken: "x", handover: { at: t(11), by: "G", photoId: "f" },
      loaded: { at: t(12), temp: 3, photoIds: ["a", "b", "c", "d"] },
      delivered: { at: t(13), temp: 3, tempPhotoId: "t", signaturePhotoId: "s" },
      submittedAt: t(14), answers: { birdsReceived: 2, packagingOk: true, coldOk: true, appearanceOk: true, conditionOk: true, problem: "", photoIds: ["1", "2", "3", "4"] },
      ratingSubmittedAt: t(15),
    },
    settlement: { at: t(16), deliveredGrams: 4200, priceBaniPerKg: 3500, grossBani: 14700 },
  });
  const steps = p.entries.map((x) => x.step);
  assert.deepEqual(steps, ["lot-pornit", "precomanda", "avans", "avans", "cantarire", "predare-gospodar", "ridicare", "livrare", "confirmare", "evaluare", "decont"]);
  assert.ok(!steps.includes("lot-disponibil"), "după cântărire, estimarea dispare");
  assert.equal(p.entries.find((x) => x.step === "decont")?.detail, "4,2 kg × 35,00 lei/kg = 147,00 lei");
  assert.equal(p.qr?.complete, true);
  assert.equal(p.settled, true);
  const text = JSON.stringify(p.entries);
  assert.ok(!/0722|@|strada/i.test(text));
});

test("comanda anulată: intrare de anulare la final", () => {
  const p = orderPassport({ preorder: { ...base, status: "anulata" } });
  assert.equal(p.entries.at(-1)?.step, "anulare");
});
