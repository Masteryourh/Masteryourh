/**
 * Economia PUII MEI (decizia fondatorului, 29.11.2026; #62 7260494623, specificația din #127; ADR-002):
 * **unitatea universală e lei/kg.** A înlocuit complet formulele procentuale de remunerare (ADR-001, retras).
 * Prețul la client: fix pe sezon = prețul pieței la începutul sezonului + adaos (Admin › Prețuri).
 *
 * - Participanții sunt plătiți cu un tarif × kg efectiv livrate (compania 3 lei/kg, managerul local 1 leu/kg; restul
 *   rolurilor: tarife de stabilit = `null` ⇒ blochează decontul care depinde de ele, fail closed).
 * - Costurile reale devin lei/kg la cântărirea după sacrificare: cost total / kg carcasă comercializabilă, pe categorie;
 *   0 kg ⇒ costul rămâne NEDISTRIBUIT (nu se împarte la zero, nu se inventează).
 * - Rambursarea investiției: gospodarul alege la start 3–10 lei/kg; se oprește la stingerea soldului (plafon).
 *   Principalul și remunerația investitorului sunt solduri distincte; fără randament garantat.
 * - „Disponibil” = încasat − deduceri; NU e profit (profitul cere costurile finale; cash flow ≠ profit).
 * - Două produse, evidențe separate: pui de vară (țarc exterior mutat pe iarbă nouă) și pui de iarnă (interior, așternut
 *   schimbat zilnic). Lotul mixt nu e definit încă ⇒ refuzat.
 *
 * Toți banii sunt în BANI (întregi), kg în GRAME (întregi): fără erori de virgulă mobilă. Funcții pure, testate.
 */

export type Season = "vara" | "iarna";
export const seasonLabels: Record<Season, string> = { vara: "Pui de vară", iarna: "Pui de iarnă" };
export const seasonDescriptions: Record<Season, string> = {
  vara: "Țarc exterior, mutat zilnic pe iarbă nouă, cât permite vremea",
  iarna: "Adăpost interior, așternut schimbat zilnic",
};

/**
 * Sezonul unui lot: cel ales la pornire; pentru loturile vechi (fără câmp), după luna pornirii
 * (aprilie–septembrie = vară, altfel iarnă). Lotul mixt nu e definit.
 */
export function seasonOf(lot: { season?: Season | null; startDate?: string | null }): Season | null {
  if (lot.season === "vara" || lot.season === "iarna") return lot.season;
  const m = lot.startDate ? Number(lot.startDate.slice(5, 7)) : NaN;
  if (!Number.isFinite(m) || m < 1 || m > 12) return null;
  return m >= 4 && m <= 9 ? "vara" : "iarna";
}

/** Decizii confirmate care rămân valabile din politica anterioară (26.11.2026). */
export const LOT_RULES = {
  /** Decontarea pe lot; cheltuielile eligibile: doar ale lotului (fără cele gospodărești, fără investiții). */
  settlementUnit: "lot",
  eligibleCosts: "doar-lot",
  /** Fereastra de mortalitate (zile de la pornirea lotului). */
  mortalityWindowDays: 21,
} as const;

/** Faza unei pierderi față de pornirea lotului: în fereastra de mortalitate sau după. Zilele se numără de la 0. */
export function mortalityPhase(lotStartIso: string, eventIso: string, windowDays: number = LOT_RULES.mortalityWindowDays): "fereastra" | "dupa-fereastra" {
  const day = Math.floor((Date.parse(eventIso.slice(0, 10)) - Date.parse(lotStartIso.slice(0, 10))) / 86_400_000);
  return day <= windowDays ? "fereastra" : "dupa-fereastra";
}
export type Role = "companie" | "manager-local" | "procesare" | "logistica";

/** Tarifele versionate (lei/kg livrat). `null` = de stabilit. */
export type TariffSet = { version: string; effectiveFrom: string; leiPerKg: Record<Role, number | null>; source: string };

export const TARIFFS_V2: TariffSet = {
  version: "2026-11-29.v2",
  effectiveFrom: "2026-11-29",
  leiPerKg: { companie: 3, "manager-local": 1, procesare: null, logistica: null },
  source: "Fondator, 29.11.2026 (#62, comentariul 7260494623; specificație #127)",
};

export const REPAYMENT_MIN = 3;
export const REPAYMENT_MAX = 10;

/** Conversii exacte. */
export const toBani = (lei: number) => {
  if (!Number.isFinite(lei)) throw new Error("sumă invalidă");
  return Math.round(lei * 100);
};
export const toGrams = (kg: number) => {
  if (!Number.isFinite(kg) || kg < 0) throw new Error("greutate invalidă");
  return Math.round(kg * 1000);
};
export const lei = (bani: number) => bani / 100;

/** bani/kg × grame → bani, rotunjit la ban (jumătate în sus), exact (fără float). */
export function amountFor(grams: number, baniPerKg: number): number {
  const v = BigInt(grams) * BigInt(baniPerKg); // bani × g/kg ⇒ împărțim la 1000
  const k = BigInt(1000);
  const q = v / k;
  const r = v % k;
  return Number(r * BigInt(2) >= k ? q + BigInt(1) : q);
}

export type CostCategory = "pui" | "furaj" | "procesare" | "transport" | "veterinar" | "asternut" | "altele";

/**
 * Costul real per kg carcasă, pe categorie, la cântărirea după sacrificare.
 * 0 kg carcasă ⇒ niciun cost pe kg; tot costul e raportat ca nedistribuit.
 */
export function realCostPerKg(costsBani: Partial<Record<CostCategory, number>>, carcassGrams: number) {
  const total = Object.values(costsBani).reduce((s, v) => s + (v ?? 0), 0);
  if (carcassGrams <= 0) return { perKg: null, totalBani: total, undistributedBani: total };
  // bani/kg, rotunjit la ban: cost × 1000 g/kg ÷ grame carcasă
  const perKg = (v: number) => Math.round((v * 1000) / carcassGrams);
  const byCategory = Object.fromEntries(Object.entries(costsBani).map(([k, v]) => [k, perKg(v ?? 0)])) as Partial<Record<CostCategory, number>>;
  return { perKg: byCategory, totalBani: total, undistributedBani: 0, perKgTotalBani: perKg(total) };
}

/** Planul de finanțare al gospodăriei (investiția în spațiu și echipamente). */
export type FundingPlan = {
  /** Rata de rambursare aleasă la start, lei/kg livrat (3–10). */
  repaymentLeiPerKg: number;
  /** Soldul principalului rămas (bani). */
  principalBani: number;
  /** Soldul remunerației investitorului rămas (bani); regula de calcul: contractuală, DESCHISĂ. */
  remunerationBani: number;
};

export function validatePlan(p: FundingPlan): string | null {
  if (!(p.repaymentLeiPerKg >= REPAYMENT_MIN && p.repaymentLeiPerKg <= REPAYMENT_MAX)) return `rata de rambursare trebuie să fie între ${REPAYMENT_MIN} și ${REPAYMENT_MAX} lei/kg`;
  if (p.principalBani < 0 || p.remunerationBani < 0) return "sold negativ";
  return null;
}

export type Delivery = {
  /** Cheia livrării: o reîncercare cu aceeași cheie nu se decontează de două ori. */
  id: string;
  lotCode: string;
  season: Season;
  deliveredGrams: number;
  /** Prețul de vânzare, bani/kg. */
  priceBaniPerKg: number;
};

export type DeliveryLines = {
  deliveryId: string;
  tariffVersion: string;
  grossBani: number;
  parts: { role: Role; baniPerKg: number; bani: number }[];
  /** Rambursare, întâi din principal, apoi din remunerație; plafonată la sold. */
  repayment: { principalBani: number; remunerationBani: number };
  /** Încasat − tarife − rambursare: disponibil înainte de alte costuri. NU e profit. */
  availableBani: number;
  /** Rolurile cu tarif nestabilit (dacă sunt cerute) ⇒ decontul e blocat. */
  blockedBy: string[];
};

/**
 * Decontul unei livrări acceptate (poate fi parțială). `roles`: rolurile care au participat (procesarea / logistica
 * blochează până li se stabilește tariful). Funcție pură; soldul nou îl dă `applyDelivery`.
 */
export function settleDelivery(d: Delivery, plan: FundingPlan | null, tariffs: TariffSet = TARIFFS_V2, roles: Role[] = ["companie", "manager-local"]): DeliveryLines {
  const blockedBy: string[] = [];
  if (d.deliveredGrams < 0 || !Number.isInteger(d.deliveredGrams)) blockedBy.push("greutate livrată invalidă");
  if (d.priceBaniPerKg < 0 || !Number.isInteger(d.priceBaniPerKg)) blockedBy.push("preț invalid");
  if (d.season !== "vara" && d.season !== "iarna") blockedBy.push("tipul lotului (vară / iarnă) lipsește; lotul mixt nu e definit");
  if (plan) {
    const bad = validatePlan(plan);
    if (bad) blockedBy.push(bad);
  }
  const parts = roles.map((role) => {
    const r = tariffs.leiPerKg[role];
    if (r === null) blockedBy.push(`tariful pentru ${role} nu e stabilit`);
    const baniPerKg = r === null ? 0 : toBani(r);
    return { role, baniPerKg, bani: amountFor(d.deliveredGrams, baniPerKg) };
  });
  const grossBani = amountFor(d.deliveredGrams, d.priceBaniPerKg);
  let repayment = { principalBani: 0, remunerationBani: 0 };
  if (plan && !validatePlan(plan)) {
    let due = amountFor(d.deliveredGrams, toBani(plan.repaymentLeiPerKg));
    const p = Math.min(due, plan.principalBani);
    due -= p;
    const m = Math.min(due, plan.remunerationBani);
    repayment = { principalBani: p, remunerationBani: m };
  }
  const deductions = parts.reduce((s, x) => s + x.bani, 0) + repayment.principalBani + repayment.remunerationBani;
  return { deliveryId: d.id, tariffVersion: tariffs.version, grossBani, parts, repayment, availableBani: grossBani - deductions, blockedBy };
}

export type Ledger = { plan: FundingPlan | null; settled: Record<string, DeliveryLines> };

/**
 * Aplică o livrare pe registru: idempotent după `delivery.id` (o reîncercare întoarce același rezultat, fără a scădea
 * soldul de două ori). Livrările blocate nu se aplică.
 */
export function applyDelivery(ledger: Ledger, d: Delivery, tariffs: TariffSet = TARIFFS_V2, roles?: Role[]): { ledger: Ledger; lines: DeliveryLines; applied: boolean } {
  const prev = ledger.settled[d.id];
  if (prev) return { ledger, lines: prev, applied: false };
  const lines = settleDelivery(d, ledger.plan, tariffs, roles);
  if (lines.blockedBy.length) return { ledger, lines, applied: false };
  const plan = ledger.plan && {
    ...ledger.plan,
    principalBani: ledger.plan.principalBani - lines.repayment.principalBani,
    remunerationBani: ledger.plan.remunerationBani - lines.repayment.remunerationBani,
  };
  return { ledger: { plan, settled: { ...ledger.settled, [d.id]: lines } }, lines, applied: true };
}

/** Planul s-a stins (principal și remunerație la zero): rambursarea se oprește. */
export const planCleared = (p: FundingPlan | null) => !p || (p.principalBani === 0 && p.remunerationBani === 0);

/**
 * Reconcilierea după costurile finale ale lotului: totalul disponibil al livrărilor − costurile reale = rezultatul
 * lotului (abia acesta seamănă cu profitul). Corecțiile se fac ca livrări noi (cu cheie proprie), nu prin rescriere.
 */
export function reconcileLot(ledger: Ledger, lotCode: string, finalCostsBani: Partial<Record<CostCategory, number>>, deliveries: Delivery[]) {
  const ids = new Set(deliveries.filter((d) => d.lotCode === lotCode).map((d) => d.id));
  const lines = Object.values(ledger.settled).filter((l) => ids.has(l.deliveryId));
  const available = lines.reduce((s, l) => s + l.availableBani, 0);
  const costs = Object.values(finalCostsBani).reduce((s, v) => s + (v ?? 0), 0);
  const grams = deliveries.filter((d) => ids.has(d.id)).reduce((s, d) => s + d.deliveredGrams, 0);
  const seasons = new Set(deliveries.filter((d) => ids.has(d.id)).map((d) => d.season));
  return {
    lotCode,
    deliveries: lines.length,
    deliveredGrams: grams,
    availableBani: available,
    finalCostsBani: costs,
    resultBani: available - costs,
    mixedSeasons: seasons.size > 1,
  };
}
