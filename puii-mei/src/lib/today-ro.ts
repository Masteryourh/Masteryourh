/**
 * „Azi” în calendarul din România (AAAA-LL-ZZ), oriunde rulează codul (server în UTC, telefon în alt fus).
 * `new Date().toISOString().slice(0, 10)` dă ziua UTC: între 00:00 și 02:00/03:00 (ora României) ar întoarce ziua de
 * ieri. Recenzia #100 a găsit ~20 de astfel de locuri.
 */
export const RO_TZ = "Europe/Bucharest";

const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: RO_TZ, year: "numeric", month: "2-digit", day: "2-digit" });

export function todayRo(now: Date = new Date()): string {
  return fmt.format(now);
}
