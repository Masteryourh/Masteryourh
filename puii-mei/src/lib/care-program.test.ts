import { test } from "node:test";
import assert from "node:assert/strict";
import { careCheckId, careTaskId, careProgram, careStatus, isCareTaskKey } from "./care-program.ts";

const keys = (day: number) => careProgram(day).map((t) => t.key);

test("în adăpost (0–20): hrană de două ori, starea, adăpostul; fără mutare", () => {
  assert.deepEqual(keys(0), ["hrana-dimineata", "hrana-seara", "stare", "adapost"]);
  assert.deepEqual(keys(20), ["hrana-dimineata", "hrana-seara", "stare", "adapost"]);
});

test("de la ziua 21: mutarea țarcului în locul adăpostului", () => {
  assert.deepEqual(keys(21), ["hrana-dimineata", "hrana-seara", "stare", "mutare", "poza"]);
  assert.deepEqual(keys(22), ["hrana-dimineata", "hrana-seara", "stare", "mutare"]);
});

test("poza la fiecare 7 zile, nu în ziua 0", () => {
  assert.ok(!keys(0).includes("poza"));
  for (const d of [7, 14, 28, 56]) assert.ok(keys(d).includes("poza"), `ziua ${d}`);
  assert.ok(!keys(8).includes("poza"));
});

test("în afara creșterii: nimic", () => {
  assert.deepEqual(careProgram(-1), []);
  assert.deepEqual(careProgram(61), []);
  assert.deepEqual(careProgram(1.5), []);
  assert.equal(careProgram(60).length, 4);
});

test("starea: făcut / total / observații", () => {
  const s = careStatus(careProgram(3), [
    { task: "hrana-dimineata", at: "2026-11-28T06:00:00Z" },
    { task: "stare", note: "Doi pui mai slabi, separați.", at: "2026-11-28T07:00:00Z" },
  ]);
  assert.equal(s.total, 4);
  assert.equal(s.done, 2);
  assert.equal(s.notes, 1);
  assert.equal(s.rows.find((r) => r.key === "hrana-seara")?.check, null);
});

test("cheile și id-ul confirmării", () => {
  assert.ok(isCareTaskKey("mutare"));
  assert.ok(!isCareTaskKey("altceva"));
  assert.equal(careCheckId("VA-2026-01", "2026-11-28", "stare"), "VA-2026-01:2026-11-28:stare");
});

test("mutarea și poza se bifează din jurnal, nu prin „Făcut”", () => {
  const tasks = careProgram(28);
  const s = careStatus(tasks, [{ task: "mutare", at: "x" }], [{ type: "poza", at: "2026-11-28T08:00:00Z" }]);
  assert.equal(s.rows.find((r) => r.key === "mutare")?.check, null, "o confirmare „Făcut” nu înlocuiește mutarea cu GPS");
  assert.equal(s.rows.find((r) => r.key === "poza")?.check?.at, "2026-11-28T08:00:00Z");
});

test("fiecare țarc are propria confirmare, chiar dacă primul are notări duplicate", () => {
  const tasks = careProgram(26, { penWork: [{ key: "mutare", pen: 1 }, { key: "mutare", pen: 2 }] });
  const first = { type: "mutare", pen: 1, at: "08:40" };
  const duplicate = { ...first, at: "08:42" };
  const missingPen = { type: "mutare", at: "08:45" };
  const partial = careStatus(tasks, [], [first, duplicate, missingPen]);
  assert.equal(partial.total, 5);
  assert.equal(partial.done, 1);
  assert.deepEqual(partial.rows.filter((r) => r.check).map(careTaskId), ["mutare:1"]);
  const full = careStatus(tasks, [], [first, { ...first, pen: 2 }]);
  assert.equal(full.done, 2);
});

test("notarea mutării nu ține loc de schimbarea așternutului", () => {
  const tasks = careProgram(26, { penWork: [{ key: "asternut", pen: 2 }] });
  assert.ok(!tasks.some((t) => t.key === "mutare"));
  assert.equal(careStatus(tasks, [], [{ type: "mutare", pen: 2, at: "08:42" }]).done, 0);
  assert.equal(careStatus(tasks, [], [{ type: "asternut", pen: 2, at: "08:42" }]).done, 1);
});

test("fără țarcuri eligibile nu se cere mutarea în programul zilei", () => {
  assert.ok(!careProgram(26, { penWork: [] }).some((t) => t.key === "mutare"));
});
