import { test } from "node:test";
import assert from "node:assert/strict";
import { SCHEMAS, TABLES, allCols, snake } from "./spec.ts";
import { backfillSql, constraintsSql, reconstructExpr, tableDdl, verifySql } from "./sql.ts";

test("fiecare tabel e într-un compartiment cunoscut, colecțiile și tabelele sunt unice", () => {
  const cols = new Set<string>();
  const tabs = new Set<string>();
  for (const s of TABLES) {
    assert.ok((SCHEMAS as readonly string[]).includes(s.table.split(".")[0]), s.table);
    assert.ok(!cols.has(s.collection), `colecție dublă ${s.collection}`);
    assert.ok(!tabs.has(s.table), `tabel dublu ${s.table}`);
    cols.add(s.collection);
    tabs.add(s.table);
    const names = allCols(s).map((c) => c.col);
    assert.equal(new Set(names).size, names.length, `coloană dublă în ${s.table}`);
    for (const reserved of ["id", "world", "extra", "stored_at", "source"]) assert.ok(!names.includes(reserved), `${s.table}.${reserved} rezervat`);
  }
});

test("cheile străine trimit doar spre tabele care există în turn", () => {
  const tabs = new Set([...TABLES.map((s) => s.table), "identitate.entities"]);
  for (const s of TABLES) for (const c of constraintsSql(s)) if (c.ref) assert.ok(tabs.has(c.ref), `${s.table}.${c.col} → ${c.ref}`);
});

test("SQL-ul generat nu scrie niciodată în documents și reconstruiește fiecare cheie mapată", () => {
  for (const s of TABLES) {
    const all = [tableDdl(s), backfillSql(s), verifySql(s)].join("\n");
    assert.doesNotMatch(all, /(INSERT INTO|UPDATE|DELETE FROM|TRUNCATE|DROP)\s+documents\b/i, s.table);
    const rec = reconstructExpr(s);
    for (const c of allCols(s)) assert.ok(rec.includes(`'${c.key}'`), `${s.table}: ${c.key} lipsește din reconstrucție`);
  }
});

test("numele coloanelor: snake_case", () => {
  assert.equal(snake("farmSlug"), "farm_slug");
  assert.equal(snake("_temp"), "temp");
  assert.equal(snake("sha256"), "sha256");
});
