import { test } from "node:test";
import assert from "node:assert/strict";
import { TABLES } from "./spec.ts";
import { KEEP, wipeOrder } from "./wipe-order.ts";

test("golirea păstrează configurația și conturile (se tratează separat) și ia restul colecțiilor", () => {
  const order = wipeOrder();
  for (const k of [...KEEP, "users"]) assert.ok(!order.includes(k), k);
  const all = TABLES.map((t) => t.collection).filter((c) => !KEEP.includes(c) && c !== "users");
  assert.deepEqual([...order].sort(), [...all].sort());
});

test("ordinea respectă cheile străine: copiii înaintea părinților", () => {
  const order = wipeOrder();
  const pos = new Map(order.map((c, i) => [c, i]));
  const byTable = new Map(TABLES.map((t) => [t.table, t.collection]));
  for (const s of TABLES) {
    if (!pos.has(s.collection)) continue;
    for (const ref of [s.idRef, ...s.cols.map((c) => c.ref)]) {
      const parent = ref && byTable.get(ref);
      if (parent && pos.has(parent) && parent !== s.collection) assert.ok(pos.get(s.collection)! < pos.get(parent)!, `${s.collection} → ${parent}`);
    }
  }
});
