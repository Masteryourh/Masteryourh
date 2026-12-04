import "server-only";
import { todayRo } from "@/lib/today-ro";
import type { LotDay } from "@/lib/ica/signals";
import { careProgram, careStatus, careTaskId } from "@/lib/care-program";
import { GROWTH } from "@/lib/growth";
import { dailyPenWork } from "@/lib/growth-log";
import { isApproved, lotDay, lotStatus } from "@/lib/lots";
import type { Lot } from "@/lib/domain";
import { lotRepository } from "./repositories/catalog";
import { careCheckRepository } from "./repositories/care-checks";
import { growthLogRepository } from "./repositories/growth-log";

/** Ziua de azi în calendarul din România (AAAA-LL-ZZ). */
export { todayRo };

export type CareLotToday = { lot: Lot; day: number } & ReturnType<typeof careStatus>;

/** Pașii programului pentru ziua `day` a lotului, cu parametrii modelului de creștere. */
export const careTasksFor = (lot: Lot, day: number, now = new Date()) => careProgram(day, {
  growthDays: lot.growthDays,
  indoorDays: GROWTH.indoorDays,
  penWork: (lot.penStarts ?? []).flatMap((start) => {
    const key = dailyPenWork(lot, start.date, now);
    return key ? [{ key, pen: start.n }] : [];
  }),
});

/**
 * Îngrijirea de azi pentru gospodăriile date: loturile aprobate în creștere, pașii zilei și ce s-a confirmat.
 * Număr constant de citiri, oricâte gospodării (loturi, confirmările zilei, jurnalul).
 */
export async function careToday(
  farmSlugs: string[],
  { now = new Date(), lots: known }: { now?: Date; lots?: Lot[] } = {},
): Promise<Map<string, CareLotToday[]>> {
  const result = new Map<string, CareLotToday[]>(farmSlugs.map((s) => [s, []]));
  if (!farmSlugs.length) return result;
  const date = todayRo(now);
  const farms = new Set(farmSlugs);
  // `lots`: loturile deja citite de apelant (pagina managerului), ca să nu se recitească.
  const all = known ?? (await lotRepository.byFarms(farmSlugs, { all: true }));
  const lots = all.filter((l) => farms.has(l.farmSlug) && isApproved(l) && lotStatus(l, now) === "in-crestere");
  if (!lots.length) return result;
  // Doar ziua de azi, prin indexuri pe zi (nu istoricul jurnalului).
  const [checks, journal] = await Promise.all([careCheckRepository.forDay(farmSlugs, date), growthLogRepository.onDay(date)]);
  for (const lot of lots) {
    const day = Math.max(0, lotDay(lot, now));
    const status = careStatus(
      careTasksFor(lot, day, now),
      checks.filter((c) => c.lotCode === lot.code),
      journal.filter((e) => e.lotCode === lot.code),
    );
    result.get(lot.farmSlug)?.push({ lot, day, ...status });
  }
  return result;
}

/**
 * AI-1: istoricul ultimelor `days` zile încheiate (fără azi), pe lot, pentru semnalele din `src/lib/ica/signals.ts`.
 * Doar coduri de lot, gospodării și chei de pași; fără date personale. Citiri constante: confirmările și jurnalul pe
 * zilele cerute (indexuri pe zi), loturile primite de la apelant.
 */
export async function careHistory(farmSlugs: string[], { now = new Date(), days = 3, lots: known }: { now?: Date; days?: number; lots?: Lot[] } = {}): Promise<LotDay[]> {
  if (!farmSlugs.length) return [];
  const farms = new Set(farmSlugs);
  const dates = Array.from({ length: days }, (_, i) => new Date(now.getTime() - (i + 1) * 86400_000));
  const keys = dates.map((d) => todayRo(d));
  const all = (known ?? (await lotRepository.byFarms(farmSlugs, { all: true }))).filter((l) => farms.has(l.farmSlug) && isApproved(l));
  if (!all.length) return [];
  const [checks, journal] = await Promise.all([careCheckRepository.forDay(farmSlugs, keys), growthLogRepository.onDay(keys)]);
  const out: LotDay[] = [];
  dates.forEach((d, i) => {
    const date = keys[i];
    for (const lot of all) {
      if (lotStatus(lot, d) !== "in-crestere") continue;
      const tasks = careTasksFor(lot, Math.max(0, lotDay(lot, d)), d);
      const { rows } = careStatus(
        tasks,
        checks.filter((c) => c.lotCode === lot.code && c.date === date),
        journal.filter((e) => e.lotCode === lot.code && e.date === date),
      );
      out.push({ farmSlug: lot.farmSlug, lotCode: lot.code, date, tasks: tasks.map((t) => ({ key: careTaskId(t), title: t.title })), done: rows.filter((t) => t.check).map(careTaskId) });
    }
  });
  return out;
}
