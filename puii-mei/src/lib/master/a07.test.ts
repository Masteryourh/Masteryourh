import { test } from "node:test";
import assert from "node:assert/strict";
import { a07Kpis, demoA07 } from "./a07.ts";

test("A07 demo: determinist, tarife lei/kg din economia v2, fără procente", () => {
  const a = demoA07(), b = demoA07();
  assert.deepEqual(a, b);
  for (const l of a.lots) {
    const grams = Math.round(l.kg * 1000);
    assert.equal(l.lines.parts.find((p) => p.role === "companie")!.bani, Math.round(grams * 300 / 1000));
    assert.equal(l.lines.parts.find((p) => p.role === "manager-local")!.bani, Math.round(grams * 100 / 1000));
    assert.ok(l.repaymentLeiPerKg >= 3 && l.repaymentLeiPerKg <= 10);
    assert.equal(l.lines.blockedBy.length, 0);
  }
});

test("A07: sold tranzacții coerent, KPI pozitivi, 12 luni", () => {
  const d = demoA07();
  assert.equal(d.months.length, 12);
  const asc = [...d.tx].reverse();
  for (let i = 1; i < asc.length; i++) assert.equal(asc[i].balanceBani, asc[i - 1].balanceBani + asc[i].inBani - asc[i].outBani);
  const k = a07Kpis(d);
  assert.ok(k.valoareBani > k.venitCompanieBani && k.venitCompanieBani > 0 && k.soldInvestitiiBani > 0);
});
