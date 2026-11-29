/**
 * Prospețimea unui panou persistent (ICA-PANOURI-PROIECTII.md §4, regula 2): cât de vechi e instantaneul,
 * spus omenește. Funcție pură; `now` explicit pentru teste.
 */
export function freshnessLabel(computedAt: string, now: Date = new Date()) {
  const min = Math.max(0, Math.floor((now.getTime() - Date.parse(computedAt)) / 60_000));
  if (!Number.isFinite(min)) return "ora actualizării necunoscută";
  if (min < 1) return "actualizat acum";
  if (min < 60) return `actualizat acum ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `actualizat acum ${h} h`;
  const d = Math.floor(h / 24);
  return `actualizat acum ${d} ${d === 1 ? "zi" : "zile"}`;
}
