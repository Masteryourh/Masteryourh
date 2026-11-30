import { TABLES } from "./spec.ts";

/**
 * Golirea bazei înaintea circuitului-pilot (decizia fondatorului, 30.11.2026): toate datele sunt fictive.
 * Rămân configurația și reperele: prețurile și setările (calculele reale), zonele de livrare (canalul de comandă are
 * nevoie de ele), sursele legislative. Conturile de administrator și jurnalul de audit (append-only) rămân și ele.
 */
export const KEEP: string[] = ["settings", "livrare", "preturi", "zones", "legal", "rate-limits"];

/** Ordinea de ștergere: întâi tabelele care trimit (prin chei străine) spre altele, apoi cele spre care se trimite. */
export function wipeOrder(keep: string[] = KEEP): string[] {
  const specs = TABLES.filter((s) => !keep.includes(s.collection) && s.collection !== "users");
  const refsOf = (s: (typeof TABLES)[number]) => new Set([s.idRef, ...s.cols.map((c) => c.ref)].filter(Boolean) as string[]);
  const left = [...specs];
  const order: string[] = [];
  while (left.length) {
    // Un tabel poate fi șters când niciun alt tabel rămas nu trimite spre el.
    const i = left.findIndex((s) => !left.some((o) => o !== s && refsOf(o).has(s.table)));
    const [next] = left.splice(i === -1 ? 0 : i, 1);
    order.push(next.collection);
  }
  return order;
}

