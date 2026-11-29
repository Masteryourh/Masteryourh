import type { User } from "../domain.ts";
import type { Corridor, Resource } from "./contracts.ts";
import { decide, worldOf } from "./librarian.ts";

/**
 * Corridor (ICA-R2): contextul actorului, din contul recitit din bază la fiecare cerere (`getCurrentUser`).
 * Pur (fără citiri), ca să fie testat; pe server se folosește prin `src/server/corridor.ts`.
 */
export function corridorFor(user: Pick<User, "id" | "role" | "farmSlug" | "communes"> & { _temp?: string | null }): Corridor {
  return {
    actorId: user.id,
    role: user.role,
    world: worldOf(user),
    ...(user.farmSlug ? { farmSlug: user.farmSlug } : {}),
    ...(user.communes?.length ? { communes: [...user.communes] } : {}),
  };
}

type Actor = Parameters<typeof corridorFor>[0];

/**
 * ICA pas 2: „poate gestiona gospodăria?” prin Librarian. Lumea resursei e cea a actorului (as-built: verificarea
 * nu privea lumea; izolarea simulării se face la alocare și la scope-ul managerului).
 */
export function canManageFarmVia(user: Actor, farmSlug: string): boolean {
  const c = corridorFor(user);
  return decide(c, "lot.manage", { kind: "farm", farmSlug, world: c.world }).allow;
}

/** ICA pas 2: gospodăriile pe care actorul le poate citi în teritoriu (manager / admin), prin Librarian. */
export function farmsVisibleTo<F extends { slug: string; commune?: string; _temp?: string | null }>(user: Actor, farms: F[]): F[] {
  const c = corridorFor(user);
  return farms.filter((f) => {
    const r: Resource = { kind: "farm", farmSlug: f.slug, commune: f.commune, world: worldOf(f) };
    return decide(c, "farm.read", r).allow;
  });
}
