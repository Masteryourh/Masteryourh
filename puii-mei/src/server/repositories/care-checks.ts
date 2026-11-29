import "server-only";
import type { CareCheck } from "@/lib/care-program";
import { store } from "@/server/db/store";

const COLLECTION = "care-checks";

/** Confirmările „Făcut” ale pașilor de îngrijire: doar adăugare (ca jurnalul), una pe lot, zi și pas. */
export const careCheckRepository = {
  get: (id: string) => store.get<CareCheck>(COLLECTION, id),
  /** Adaugă confirmarea; dacă există deja (dublu clic, două telefoane), o întoarce pe cea existentă. */
  async confirm(check: CareCheck): Promise<{ check: CareCheck; created: boolean }> {
    const existing = await store.get<CareCheck>(COLLECTION, check.id);
    if (existing) return { check: existing, created: false };
    try {
      return { check: await store.append<CareCheck>(COLLECTION, check), created: true };
    } catch (err) {
      const raced = await store.get<CareCheck>(COLLECTION, check.id);
      if (raced) return { check: raced, created: false };
      throw err;
    }
  },
  /** Confirmările din ziua `date` pentru gospodăriile date (o singură citire, prin indexul pe zi). */
  async forDay(farmSlugs: string | string[], date: string | string[]): Promise<CareCheck[]> {
    const farms = new Set(Array.isArray(farmSlugs) ? farmSlugs : [farmSlugs]);
    return (await store.findBy<CareCheck>(COLLECTION, "date", date)).filter((c) => farms.has(c.farmSlug));
  },
};
