import { test } from "node:test";
import assert from "node:assert/strict";
import { assertContains, assertIndexed, INDEXED_FIELDS } from "./indexes.ts";
import { SEARCH } from "../../lib/ica/turn/migrate.ts";

test("doar perechile înregistrate pot fi căutate", () => {
  assert.doesNotThrow(() => assertIndexed("preorders", "number"));
  assert.throws(() => assertIndexed("preorders", "customerEmail"), /fără index/);
  assert.throws(() => assertIndexed("necunoscuta", "id"), /fără index/);
});

test("numele care ar putea injecta SQL sunt refuzate", () => {
  assert.throws(() => assertIndexed("preorders", "number' OR '1'='1"));
  assert.throws(() => assertIndexed("preorders'; drop table documents; --", "number"));
});

test("căutarea prin conținere: câmpurile neînregistrate sunt refuzate", () => {
  assert.doesNotThrow(() => assertContains("parcels", "replacedTokens"));
  assert.throws(() => assertContains("parcels", "loaded"));
});

test("fiecare pereche căutabilă are index pe turnul ICA (aceeași listă ca la migrare)", () => {
  const turn = Object.fromEntries(SEARCH.map(([c, keys]) => [c, [...keys].sort()]));
  const app = Object.fromEntries(Object.entries(INDEXED_FIELDS).map(([c, keys]) => [c, [...keys].sort()]));
  assert.deepEqual(turn, app);
});

test("repository-urile nu mai caută un singur obiect citind toată colecția", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const dir = new URL("../repositories/", import.meta.url);
  const bad = readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .flatMap((f) => (readFileSync(new URL(f, dir), "utf8").match(/store\.list<[^>]+>\([A-Z_]+\)\)\.find\(/g) ?? []).map((m) => `${f}: ${m}`));
  assert.deepEqual(bad, [], "folosește store.findBy (cu index) în loc de list().find()");
});

test("agregări: căi simple sau cu un nivel; orice altceva e refuzat (literal în SQL)", async () => {
  const { pathExpr } = await import("./indexes.ts");
  assert.equal(pathExpr("birds"), "(data->>'birds')");
  assert.equal(pathExpr("estimate.total"), "(data->'estimate'->>'total')");
  assert.throws(() => pathExpr("a.b.c"));
  assert.throws(() => pathExpr("birds'); drop table documents; --"));
});

test("cursorul de paginare: dus-întors; valori stricate sau străine → null (prima pagină)", async () => {
  const { decodeCursor, encodeCursor } = await import("./indexes.ts");
  const c = encodeCursor("2026-11-25 10:00:00.123456+00", "abc");
  assert.deepEqual(decodeCursor(c), ["2026-11-25 10:00:00.123456+00", "abc"]);
  assert.deepEqual(decodeCursor(encodeCursor("2026-11-25T10:00:00.000Z", "x")), ["2026-11-25T10:00:00.000Z", "x"]);
  assert.equal(decodeCursor("nu-e-cursor"), null);
  assert.equal(decodeCursor(Buffer.from(JSON.stringify(["nu e data", "x"])).toString("base64url")), null);
  assert.equal(decodeCursor(Buffer.from(JSON.stringify({ a: 1 })).toString("base64url")), null);
  assert.equal(decodeCursor(undefined), null);
});

test("registrul de locuri nu citește toate comenzile (review #82, C1)", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../seats.ts", import.meta.url), "utf8");
  assert.equal(/store\.list<[^>]*>\(\s*"preorders"/.test(src), false, "seats.ts trebuie să citească doar comenzile lotului (findBy lotCode + id-urile din registru)");
});
