/**
 * Piața de finanțare a gospodăriilor (E06 Rev.02, decizie fondator 30.11.2026). Funcții pure, sume în BANI.
 * O gospodărie apare doar după evaluare + deviz aprobat, cu suma REALĂ rămasă (deviz − aport confirmat). Nu există
 * suprafinanțare: rezervările au expirare, verificarea soldului e atomică în funcția pură (o singură stare de intrare →
 * o stare de ieșire), idempotentă pe ID. La 100% confirmat (nu promis) se delistează și trece în implementare;
 * finanțarea singură NU activează precomenzile. Colectarea reală de fonduri rămâne blocată până la validare juridică.
 */
export type FundingStatus = "evaluare" | "eligibil" | "disponibil" | "partial" | "finantat" | "implementare" | "verificare" | "activat" | "suspendat" | "anulat";
export interface Reservation { id: string; investorId: string; amount: number; expiresAt: number }
export interface Allocation { id: string; investorId: string; amount: number }
export interface Funding { householdId: string; devizVersion: number; target: number; confirmed: number; reservations: Reservation[]; allocations: Allocation[]; status: FundingStatus; events: string[] }

export function newFunding(householdId: string, devizLei: number, ownContributionLei: number, devizVersion = 1): Funding {
  const target = Math.max(0, Math.round(devizLei * 100) - Math.round(ownContributionLei * 100));
  return { householdId, devizVersion, target, confirmed: 0, reservations: [], allocations: [], status: target > 0 ? "disponibil" : "finantat", events: [`deviz v${devizVersion}: de finanțat ${target} bani`] };
}

const active = (f: Funding, now: number) => f.reservations.filter((r) => r.expiresAt > now);
export const reserved = (f: Funding, now: number) => active(f, now).reduce((s, r) => s + r.amount, 0);
export const available = (f: Funding, now: number) => Math.max(0, f.target - f.confirmed - reserved(f, now));
export const listed = (f: Funding) => f.status === "disponibil" || f.status === "partial";

export type Result = { ok: true; f: Funding } | { ok: false; f: Funding; error: string };

/** Rezervă o contribuție. Refuză suma ≤ 0, peste disponibil sau o gospodărie nelistată. Același ID = idempotent. */
export function reserve(f: Funding, r: { id: string; investorId: string; amount: number; now: number; ttlMs?: number }): Result {
  if (f.reservations.some((x) => x.id === r.id) || f.allocations.some((x) => x.id === r.id)) return { ok: true, f };
  if (!listed(f)) return { ok: false, f, error: "gospodăria nu e listată pentru finanțare" };
  if (!Number.isInteger(r.amount) || r.amount <= 0) return { ok: false, f, error: "sumă invalidă" };
  const free = available(f, r.now);
  if (r.amount > free) return { ok: false, f, error: `suprafinanțare refuzată: disponibil ${free} bani` };
  const expiresAt = r.now + (r.ttlMs ?? 48 * 3600_000);
  return { ok: true, f: { ...f, reservations: [...active(f, r.now), { id: r.id, investorId: r.investorId, amount: r.amount, expiresAt }], events: [...f.events, `rezervare ${r.id}: ${r.amount}`] } };
}

/** Confirmă o rezervare (bani primiți și reconciliați). Rezervarea expirată nu se mai poate confirma. */
export function confirm(f: Funding, reservationId: string, now: number): Result {
  if (f.allocations.some((a) => a.id === reservationId)) return { ok: true, f };
  const r = active(f, now).find((x) => x.id === reservationId);
  if (!r) return { ok: false, f, error: "rezervare inexistentă sau expirată" };
  const confirmed = f.confirmed + r.amount;
  if (confirmed > f.target) return { ok: false, f, error: "suprafinanțare refuzată" };
  const status: FundingStatus = confirmed === f.target ? "finantat" : "partial";
  return {
    ok: true,
    f: { ...f, confirmed, status, reservations: active(f, now).filter((x) => x.id !== r.id), allocations: [...f.allocations, { id: r.id, investorId: r.investorId, amount: r.amount }], events: [...f.events, `confirmat ${r.id}: ${r.amount}`, ...(status === "finantat" ? ["100% finanțat: delistat, sarcină pentru managerul local (implementare)"] : [])] },
  };
}

const NEXT: Partial<Record<FundingStatus, FundingStatus>> = { finantat: "implementare", implementare: "verificare", verificare: "activat" };
/** Avansează doar pe drumul aprobat: finanțat → implementare → verificare → activat (activarea cere verificarea finală). */
export function advance(f: Funding): Result {
  const n = NEXT[f.status];
  return n ? { ok: true, f: { ...f, status: n, events: [...f.events, `stare: ${n}`] } } : { ok: false, f, error: `nu se poate avansa din „${f.status}”` };
}

/**
 * Împarte o plată de principal (bani) între investitori proporțional cu alocările, plafonat la soldul fiecăruia;
 * rotunjirea în bani, restul la cele mai mari fracții. Suma distribuită ≤ plata și ≤ totalul soldurilor.
 */
export function distributePrincipal(allocations: Allocation[], outstanding: Record<string, number>, paymentBani: number) {
  const total = allocations.reduce((s, a) => s + a.amount, 0);
  const out: Record<string, number> = {};
  if (total <= 0 || paymentBani <= 0) return out;
  const raw = allocations.map((a) => ({ id: a.investorId, exact: (paymentBani * a.amount) / total }));
  raw.forEach((r) => (out[r.id] = Math.min(Math.floor(r.exact), outstanding[r.id] ?? 0)));
  let rest = Math.min(paymentBani, allocations.reduce((s, a) => s + (outstanding[a.investorId] ?? 0), 0)) - Object.values(out).reduce((s, v) => s + v, 0);
  for (const r of [...raw].sort((a, b) => (b.exact % 1) - (a.exact % 1))) {
    if (rest <= 0) break;
    if (out[r.id] < (outstanding[r.id] ?? 0)) { out[r.id]++; rest--; }
  }
  return out;
}

/** Etichetele stărilor, pentru ecrane (admin, manager, MASTER). */
export const fundingLabels: Record<FundingStatus, string> = {
  evaluare: "În evaluare",
  eligibil: "Eligibilă",
  disponibil: "Disponibilă pentru finanțare",
  partial: "Finanțată parțial",
  finantat: "Finanțată 100%",
  implementare: "Implementare în curs",
  verificare: "În verificare finală",
  activat: "Activată",
  suspendat: "Suspendată",
  anulat: "Anulată",
};

/** Cu program de modernizare, gospodăria primește loturi (și comenzi) doar după activare. */
export function fundingBlocksLots(f: Funding | undefined): string | null {
  if (!f || f.status === "activat") return null;
  return `Modernizarea nu e activată încă (${fundingLabels[f.status]}). Loturile se pot crea după verificarea finală.`;
}
