import { test } from "node:test";
import assert from "node:assert/strict";
import { canManageFarmVia, corridorFor, farmsVisibleTo } from "./corridor.ts";
import type { UserRole } from "../domain.ts";

/**
 * ICA pas 2: regulile mutate în Librarian dau EXACT aceleași decizii ca implementările as-built (înainte de mutare),
 * pe toate combinațiile de rol, gospodărie, comune și lume (real / simulare).
 */
const ROLES: UserRole[] = ["admin", "gospodar", "investitor", "manager-local", "manager-zonal", "client"];
const TEMPS = [undefined, "simulare-2026-11"];
const users = ROLES.flatMap((role) =>
  [undefined, "f1"].flatMap((farmSlug) =>
    [undefined, ["Vama"], ["Vama", "Fundu Moldovei"]].flatMap((communes) => TEMPS.map((_temp) => ({ id: "u", role, farmSlug, communes, _temp }))),
  ),
);

// As-built (delivery.ts, înainte de ICA pas 2).
const canManageFarmAsBuilt = (u: { role: UserRole; farmSlug?: string }, slug: string) => u.role === "admin" || (u.role === "gospodar" && u.farmSlug === slug);

test("canManageFarm prin Librarian ≡ as-built, pe toate combinațiile", () => {
  let n = 0;
  for (const u of users)
    for (const slug of ["f1", "f2"]) {
      assert.equal(canManageFarmVia(u, slug), canManageFarmAsBuilt(u, slug), JSON.stringify({ u, slug }));
      n++;
    }
  assert.ok(n >= 140);
});

// As-built (territory.ts după #105): comunele din cont (adminul: toate), apoi lumea pentru non-admin.
const farms = [
  { slug: "va-real", commune: "Vama" },
  { slug: "va-demo", commune: "Vama", _temp: "simulare-2026-11" },
  { slug: "fm-real", commune: "Fundu Moldovei" },
  { slug: "fm-demo", commune: "Fundu Moldovei", _temp: "simulare-2026-11" },
  { slug: "fara-comuna", commune: undefined },
];
function farmsInScopeAsBuilt(u: (typeof users)[number]) {
  const communes = new Set(u.role === "admin" ? ["Vama", "Fundu Moldovei"] : u.role.startsWith("manager") ? (u.communes ?? []) : []);
  const inCommunes = farms.filter((f) => f.commune && communes.has(f.commune));
  return u.role === "admin" ? inCommunes : inCommunes.filter((f) => Boolean(f._temp) === Boolean(u._temp));
}

test("farmsInScope prin Librarian ≡ as-built (comune + lume), pe toate combinațiile", () => {
  for (const u of users) {
    const communes = new Set(u.role === "admin" ? ["Vama", "Fundu Moldovei"] : u.role.startsWith("manager") ? (u.communes ?? []) : []);
    const prefilter = farms.filter((f) => f.commune && communes.has(f.commune));
    assert.deepEqual(farmsVisibleTo(u, prefilter).map((f) => f.slug), farmsInScopeAsBuilt(u).map((f) => f.slug), JSON.stringify(u));
  }
});

test("corridorFor: lumea și scope-ul din cont", () => {
  assert.deepEqual(corridorFor({ id: "m", role: "manager-local", communes: ["Vama"], _temp: "simulare-2026-11" }), { actorId: "m", role: "manager-local", world: "simulare", communes: ["Vama"] });
  assert.deepEqual(corridorFor({ id: "g", role: "gospodar", farmSlug: "f1" }), { actorId: "g", role: "gospodar", world: "real", farmSlug: "f1" });
});
