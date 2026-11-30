import "server-only";
import { wipeOrder } from "@/lib/ica/turn/wipe-order";
import { store } from "@/server/db/store";
import { userRepository } from "@/server/repositories/users";

/**
 * Golirea bazei înaintea circuitului-pilot (decizia fondatorului, 30.11.2026): toate datele sunt fictive.
 * Rămân doar configurația și reperele: prețurile și setările (calculele reale), zonele de livrare (canalul de comandă
 * are nevoie de ele), sursele legislative, conturile de administrator și jurnalul de audit (append-only, nu e în listă).
 * Machetele (acte, facturi, fotografii teren) sunt fișiere din cod și nu sunt atinse.
 */
export async function wipeDatabase() {
  const removed: Record<string, number> = {};
  // Conturile la final, după comenzile și investițiile care trimit spre ele; administratorii rămân.
  const order = [...wipeOrder(), "users"];
  for (const c of order) {
    if (c === "users") {
      const gone = (await userRepository.list()).filter((u) => u.role !== "admin").map((u) => u.id);
      removed.users = gone.length ? await store.remove("users", gone) : 0;
      continue;
    }
    removed[c] = await store.remove(c);
  }
  return removed;
}
