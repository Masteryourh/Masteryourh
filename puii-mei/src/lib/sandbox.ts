/**
 * „Rădăcina temp” a simulării (28.11.2026): înregistrările create de `scripts/demo/simulare.mjs` poartă `_temp`.
 *
 * Invarianta de izolare: o precomandă reală nu ajunge niciodată într-un lot din simulare, iar o precomandă din
 * simulare (trimisă dintr-un cont demonstrativ) nu ocupă locuri într-un lot real. Altfel, datele personale ale unui
 * vizitator real ar fi vizibile conturilor demonstrative (parolă publică) și s-ar șterge la `--purge`.
 */

export type TempMarked = { _temp?: string | null };

/** Înregistrare din simulare? */
export function isTemp(x: TempMarked | null | undefined): boolean {
  return Boolean(x?._temp);
}

/** Loturile în care poate intra precomanda: doar din aceeași lume (reală sau simulare). */
export function lotsForPreorder<L extends object>(lots: L[], preorder: object): L[] {
  const temp = isTemp(preorder as TempMarked);
  return lots.filter((l) => isTemp(l as TempMarked) === temp);
}

/** Marcajul pe care îl primește o precomandă nouă: al contului demonstrativ care o trimite, altfel nimic. */
export function tempMarkFor(user: (TempMarked & { demo?: boolean }) | null | undefined, fallback: string): string | undefined {
  if (!user?.demo) return undefined;
  return user._temp || fallback;
}

/** Înregistrările din aceeași lume cu utilizatorul: contul din simulare vede doar simularea, contul real doar datele reale. */
export function sameWorld<T extends object>(user: object, items: T[]): T[] {
  const temp = isTemp(user as TempMarked);
  return items.filter((x) => isTemp(x as TempMarked) === temp);
}
