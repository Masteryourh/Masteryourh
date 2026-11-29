/**
 * AI-1 (CLAUDE-ICA-PAS0-5.md §6, aprobat de fondator pe 29.11): nivelul de analiză automată ca actor doar-citire.
 * Funcții pure care citesc proiecții agregate (pașii programului și confirmările pe zile) și produc **semnale**,
 * propuneri pentru managerul local. Omul decide; semnalele nu scriu nimic în registre.
 *
 * Fără date personale ale clienților: intrarea are doar coduri de lot, gospodării și chei de pași. Fără model extern și
 * fără cost: regulile sunt deterministe; un model se poate adăuga peste aceeași proiecție doar la decizia fondatorului.
 */

export type SignalSeverity = "urgent" | "atentie";

export interface Signal {
  id: string;
  farmSlug: string;
  lotCode: string;
  severity: SignalSeverity;
  /** Propunerea pentru manager, în cuvinte simple. */
  text: string;
}

/** Ziua `date` a unui lot: pașii programului și pașii confirmați („Făcut” sau din jurnal). */
export interface LotDay {
  farmSlug: string;
  lotCode: string;
  date: string;
  tasks: { key: string; title: string }[];
  done: string[];
}

/** Câte zile consecutive, pornind de la cea mai recentă, lipsește pasul `key` (zilele în care pasul nu e în program întrerup șirul). */
function missedStreak(days: LotDay[], key: string) {
  let n = 0;
  for (const d of days) {
    if (!d.tasks.some((t) => t.key === key)) break;
    if (d.done.includes(key)) break;
    n++;
  }
  return n;
}

/**
 * Semnalele unui teritoriu din zilele încheiate (fără ziua de azi, care e încă în lucru).
 * - o zi întreagă fără niciun pas confirmat → „urgent”;
 * - un pas lipsă `streak` zile la rând (implicit 3) → „atentie”.
 */
export function territorySignals(history: LotDay[], { streak = 3 }: { streak?: number } = {}): Signal[] {
  const byLot = new Map<string, LotDay[]>();
  for (const d of history) byLot.set(d.lotCode, [...(byLot.get(d.lotCode) ?? []), d]);
  const out: Signal[] = [];
  for (const [lotCode, days] of byLot) {
    const sorted = days.slice().sort((a, b) => b.date.localeCompare(a.date));
    const last = sorted[0];
    if (!last || !last.tasks.length) continue;
    if (last.done.length === 0) {
      out.push({ id: `zi-goala-${lotCode}-${last.date}`, farmSlug: last.farmSlug, lotCode, severity: "urgent", text: `Lotul ${lotCode}: niciun pas confirmat pe ${last.date}. Sună gospodarul.` });
      continue;
    }
    for (const t of last.tasks) {
      const n = missedStreak(sorted, t.key);
      if (n >= streak) out.push({ id: `rata-${lotCode}-${t.key}`, farmSlug: last.farmSlug, lotCode, severity: "atentie", text: `Lotul ${lotCode}: „${t.title}” lipsește ${n} zile la rând.` });
    }
  }
  const order = { urgent: 0, atentie: 1 } as const;
  return out.sort((a, b) => order[a.severity] - order[b.severity] || a.lotCode.localeCompare(b.lotCode));
}
