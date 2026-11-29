import { test } from "node:test";
import assert from "node:assert/strict";
import { allowed, decide, worldOf } from "./librarian.ts";
import type { Corridor, Resource } from "./contracts.ts";

const lot = (farmSlug: string, commune = "Vama", world: "real" | "simulare" = "real"): Resource => ({ kind: "lot", farmSlug, commune, world });
const admin: Corridor = { actorId: "a", role: "admin", world: "real" };
const gosp: Corridor = { actorId: "g", role: "gospodar", world: "real", farmSlug: "f1" };
const mgr: Corridor = { actorId: "m", role: "manager-local", world: "real", communes: ["Vama"] };
const cli: Corridor = { actorId: "c", role: "client", world: "real" };

test("adminul: tot, în ambele lumi", () => {
  assert.ok(allowed(admin, "lot.manage", lot("f9", "X", "simulare")));
  assert.ok(allowed(admin, "order.read.personal", { kind: "order", farmSlug: null, world: "real" }));
});

test("gospodarul: echivalent cu canManageFarm (as-built), în aceeași lume", () => {
  // canManageFarm(user, slug) = admin || (gospodar && user.farmSlug === slug)
  for (const slug of ["f1", "f2"]) {
    const asBuilt = gosp.farmSlug === slug;
    assert.equal(allowed(gosp, "lot.manage", lot(slug)), asBuilt, slug);
    assert.equal(allowed(gosp, "care.confirm", { kind: "care-check", farmSlug: slug, world: "real" }), asBuilt, slug);
  }
  assert.ok(!allowed({ ...gosp, farmSlug: undefined }, "lot.read", lot("f1")), "gospodar fără gospodărie");
});

test("managerul: doar citire, doar în comunele lui, fără date personale complete", () => {
  assert.ok(allowed(mgr, "lot.read", lot("f1", "Vama")));
  assert.deepEqual(decide(mgr, "lot.read", lot("f1", "Fundu Moldovei")), { allow: false, reason: "scope" });
  assert.deepEqual(decide(mgr, "lot.manage", lot("f1", "Vama")), { allow: false, reason: "rol" });
  assert.deepEqual(decide(mgr, "order.read.personal", { kind: "order", farmSlug: "f1", commune: "Vama", world: "real" }), { allow: false, reason: "rol" });
});

test("clientul: doar comenzile proprii", () => {
  assert.ok(allowed(cli, "order.read", { kind: "order", farmSlug: "f1", customerUserId: "c", world: "real" }));
  assert.ok(!allowed(cli, "order.read", { kind: "order", farmSlug: "f1", customerUserId: "altcineva", world: "real" }));
  assert.ok(!allowed(cli, "order.read", { kind: "order", farmSlug: "f1", world: "real" }));
  assert.ok(!allowed(cli, "lot.read", lot("f1")));
});

test("lumea: simularea și datele reale nu se amestecă (ICA-R1, #103, #105)", () => {
  const demoMgr: Corridor = { ...mgr, world: "simulare" };
  assert.deepEqual(decide(demoMgr, "lot.read", lot("f1", "Vama", "real")), { allow: false, reason: "lume" });
  assert.ok(allowed(demoMgr, "lot.read", lot("f1", "Vama", "simulare")));
  assert.deepEqual(decide(gosp, "lot.read", lot("f1", "Vama", "simulare")), { allow: false, reason: "lume" });
});

test("investitorul: refuzat aici (deciziile lui rămân în canViewDocument)", () => {
  assert.deepEqual(decide({ actorId: "i", role: "investitor", world: "real" }, "lot.read", lot("f1")), { allow: false, reason: "rol" });
});

test("worldOf", () => {
  assert.equal(worldOf({ _temp: "simulare-2026-11" }), "simulare");
  assert.equal(worldOf({}), "real");
  assert.equal(worldOf(null), "real");
});
