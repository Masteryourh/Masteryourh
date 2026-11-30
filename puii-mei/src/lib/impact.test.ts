import { test } from "node:test";
import assert from "node:assert/strict";
import { MIN_GROUP, impactMetrics, regionOf } from "./impact.ts";

const s = (farmSlug: string, kg: number, at = "2026-12-01T10:00:00.000Z") => ({ farmSlug, deliveredGrams: kg * 1000, grossBani: kg * 3500, availableBani: kg * 2800, at });

test("sub pragul de publicare (< 3 gospodării): sumele nu se publică, numărătorile da", () => {
  const m = impactMetrics({ farms: [{ slug: "a", active: true, commune: "Vama" }, { slug: "b", active: true, commune: "Vama" }], governance: [], settlements: [s("a", 10), s("b", 5)], investments: [] });
  assert.equal(MIN_GROUP, 3);
  assert.equal(m.kgSold, null);
  assert.equal(m.revenueLei, null);
  assert.equal(m.parcelsSettled, 2);
  assert.equal(m.communes, 1);
});

test("peste prag: sume reale din decontări; simularea (_temp) exclusă; investiții doar semnate", () => {
  const farms = ["a", "b", "c"].map((slug) => ({ slug, active: true, commune: slug === "c" ? "Fundu Moldovei" : "Vama" }));
  const m = impactMetrics({
    farms,
    governance: [{ id: "a", funding: { status: "activat" } as never }, { id: "b", funding: { status: "partial" } as never }, { id: "c", funding: { status: "implementare" } as never }],
    settlements: [s("a", 10, "2026-11-20T10:00:00.000Z"), s("b", 5), s("c", 5, "2026-12-03T10:00:00.000Z"), { ...s("a", 999), _temp: "simulare-2026-11" }],
    investments: [
      { farmSlug: "a", status: "semnata", amount: 1000 },
      { farmSlug: "b", status: "activa", amount: 2000 },
      { farmSlug: "c", status: "propusa", amount: 9999 },
    ],
  });
  assert.equal(m.kgSold, 20);
  assert.equal(m.revenueLei, 700);
  assert.equal(m.toFarmsLei, 560);
  assert.equal(m.investedLei, null, "doar 2 gospodării cu investiții semnate ⇒ sub prag");
  assert.equal(m.modernizationsFunded, 2);
  assert.equal(m.modernizationsActive, 1);
  assert.equal(m.communes, 2);
  assert.deepEqual([m.from, m.to], ["2026-11-20", "2026-12-03"]);
});

test("regiuni, serie lunară și taxe: numărători publice, sumele lunare sub prag = 0", () => {
  const farms = [
    { slug: "a", active: true, commune: "Vama", county: "Suceava", createdAt: "2026-10-03T10:00:00.000Z" },
    { slug: "b", active: true, commune: "Vama", county: "suceava", createdAt: "2026-11-03T10:00:00.000Z" },
    { slug: "c", active: true, commune: "Moara", county: "Cluj", createdAt: "2026-11-20T10:00:00.000Z" },
  ];
  const m = impactMetrics({
    farms, governance: [], investments: [],
    settlements: [s("a", 10, "2026-11-20T10:00:00.000Z"), s("b", 5, "2026-11-21T10:00:00.000Z"), s("c", 5, "2026-12-03T10:00:00.000Z")],
    taxes: [
      { farmSlug: "a", date: "2026-11-25", amount: 100, category: "taxe", invoiceNumber: "OP1" },
      { farmSlug: "b", date: "2026-11-25", amount: 50, category: "taxe" },
    ],
  });
  assert.equal(regionOf("Iași"), "Nord-Est");
  assert.deepEqual(m.regions.filter((r) => r.farms), [{ region: "Nord-Vest", farms: 1 }, { region: "Nord-Est", farms: 2 }]);
  assert.deepEqual(m.months.map((x) => [x.month, x.activeFarms]), [["2026-10", 1], ["2026-11", 3], ["2026-12", 3]]);
  assert.equal(m.months[1].revenueLei, 525);
  assert.equal(m.taxesPaidLei, null, "taxele cu document doar la o gospodărie ⇒ sub prag");
  assert.equal(m.months[1].taxesLei, 0);
});
