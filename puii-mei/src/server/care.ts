import "server-only";
import { careProgram, careStatus } from "@/lib/care-program";
import { GROWTH } from "@/lib/growth";
import { isApproved, lotDay, lotStatus } from "@/lib/lots";
import type { Lot } from "@/lib/domain";
import { lotRepository } from "./repositories/catalog";
import { careCheckRepository } from "./repositories/care-checks";
import { growthLogRepository } from "./repositories/growth-log";

/** Ziua de azi în calendarul din România (AAAA-LL-ZZ). */
export const todayRo = (now: Date = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(now);

export type CareLotToday = { lot: Lot; day: number } & ReturnType<typeof careStatus>;

/** Pașii programului pentru ziua `day` a lotului, cu parametrii modelului de creștere. */
export const careTasksFor = (lot: Lot, day: number) => careProgram(day, { growthDays: lot.growthDays, indoorDays: GROWTH.indoorDays });

/**
 * Îngrijirea de azi pentru gospodăriile date: loturile aprobate în creștere, pașii zilei și ce s-a confirmat.
 * Număr constant de citiri, oricâte gospodării (loturi, confirmările zilei, jurnalul).
 */
export async function careToday(farmSlugs: string[], now: Date = new Date()): Promise<Map<string, CareLotToday[]>> {
  const result = new Map<string, CareLotToday[]>(farmSlugs.map((s) => [s, []]));
  if (!farmSlugs.length) return result;
  const date = todayRo(now);
  const lots = (await lotRepository.byFarms(farmSlugs, { all: true })).filter((l) => isApproved(l) && lotStatus(l, now) === "in-crestere");
  if (!lots.length) return result;
  const [checks, journal] = await Promise.all([careCheckRepository.forDay(farmSlugs, date), growthLogRepository.byFarm(farmSlugs)]);
  for (const lot of lots) {
    const day = Math.max(0, lotDay(lot, now));
    const status = careStatus(
      careTasksFor(lot, day),
      checks.filter((c) => c.lotCode === lot.code),
      journal.filter((e) => e.lotCode === lot.code && e.date === date),
    );
    result.get(lot.farmSlug)?.push({ lot, day, ...status });
  }
  return result;
}
