import { test } from "node:test";
import assert from "node:assert/strict";
import { territorySignals, type LotDay } from "./signals.ts";

const tasks = [
  { key: "hrana-dimineata", title: "Hrană și apă, dimineața" },
  { key: "stare", title: "Verifică starea puilor" },
];
const day = (date: string, done: string[], lot = "VA-01"): LotDay => ({ farmSlug: "f1", lotCode: lot, date, tasks, done });

test("o zi fără niciun pas confirmat: urgent", () => {
  const s = territorySignals([day("2026-11-28", []), day("2026-11-27", ["stare", "hrana-dimineata"])]);
  assert.equal(s.length, 1);
  assert.equal(s[0].severity, "urgent");
  assert.match(s[0].text, /niciun pas confirmat pe 2026-11-28/);
});

test("un pas lipsă 3 zile la rând: atenție; 2 zile: nimic", () => {
  const three = territorySignals([day("2026-11-28", ["hrana-dimineata"]), day("2026-11-27", ["hrana-dimineata"]), day("2026-11-26", ["hrana-dimineata"])]);
  assert.deepEqual(three.map((x) => [x.severity, x.id]), [["atentie", "rata-VA-01-stare"]]);
  assert.match(three[0].text, /„Verifică starea puilor” lipsește 3 zile la rând/);
  const two = territorySignals([day("2026-11-28", ["hrana-dimineata"]), day("2026-11-27", ["hrana-dimineata"]), day("2026-11-26", ["stare", "hrana-dimineata"])]);
  assert.equal(two.length, 0);
});

test("loturile separate, urgentele primele; fără date personale în ieșire", () => {
  const s = territorySignals([day("2026-11-28", [], "VA-02"), day("2026-11-28", ["hrana-dimineata"], "VA-01"), day("2026-11-27", ["hrana-dimineata"], "VA-01"), day("2026-11-26", ["hrana-dimineata"], "VA-01")]);
  assert.deepEqual(s.map((x) => x.lotCode), ["VA-02", "VA-01"]);
  for (const x of s) assert.deepEqual(Object.keys(x).sort(), ["farmSlug", "id", "lotCode", "severity", "text"]);
});

test("fără program (lot neînceput): nimic", () => {
  assert.deepEqual(territorySignals([{ farmSlug: "f1", lotCode: "X", date: "2026-11-28", tasks: [], done: [] }]), []);
});
