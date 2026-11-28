import "server-only";
import type { User } from "@/lib/domain";
import type { Corridor } from "@/lib/ica/contracts";
import { worldOf } from "@/lib/ica/librarian";

/**
 * Corridor (ICA-R2): contextul actorului, construit din contul recitit din bază la fiecare cerere (`getCurrentUser`).
 * Nu se stochează, nu vine din cookie și nu din setări editabile.
 */
export function corridorFor(user: User): Corridor {
  return {
    actorId: user.id,
    role: user.role,
    world: worldOf(user),
    ...(user.farmSlug ? { farmSlug: user.farmSlug } : {}),
    ...(user.communes?.length ? { communes: [...user.communes] } : {}),
  };
}
