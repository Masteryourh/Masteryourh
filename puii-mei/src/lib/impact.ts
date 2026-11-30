import type { Investment, SettlementRecord } from "./domain";
import type { FarmGovernance } from "./governance";
import { isTemp } from "./sandbox.ts";

/**
 * UI15 · Public Project Dashboard — „Impactul nostru” (B06.6): indicatori agregați **reali** ai proiectului și ai
 * impactului rural, nu contabilitatea internă a companiei. Doar fapte înregistrate (decontări, investiții semnate,
 * modernizări activate), fără estimări și fără date personale. Pragul de publicare: o cifră care ar descrie mai puțin
 * de MIN_GROUP gospodării nu se publică (`null` = „sub pragul de publicare”), ca să nu se poată deduce o gospodărie.
 */
export const MIN_GROUP = 3;

/** Regiunile de dezvoltare ale României (NUTS 2), după județ — pentru distribuția publică pe regiuni. */
export const REGIONS: Record<string, string[]> = {
  "Nord-Vest": ["Bihor", "Bistrița-Năsăud", "Cluj", "Maramureș", "Satu Mare", "Sălaj"],
  Centru: ["Alba", "Brașov", "Covasna", "Harghita", "Mureș", "Sibiu"],
  "Nord-Est": ["Bacău", "Botoșani", "Iași", "Neamț", "Suceava", "Vaslui"],
  Vest: ["Arad", "Caraș-Severin", "Hunedoara", "Timiș"],
  "Sud-Est": ["Brăila", "Buzău", "Constanța", "Galați", "Tulcea", "Vrancea"],
  "Sud-Vest Oltenia": ["Dolj", "Gorj", "Mehedinți", "Olt", "Vâlcea"],
  "Sud-Muntenia": ["Argeș", "Călărași", "Dâmbovița", "Giurgiu", "Ialomița", "Prahova", "Teleorman"],
  "București-Ilfov": ["București", "Ilfov"],
};
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const COUNTY_REGION = new Map(Object.entries(REGIONS).flatMap(([r, cs]) => cs.map((c) => [fold(c), r] as const)));
export const regionOf = (county: string | undefined) => (county ? COUNTY_REGION.get(fold(county)) : undefined);

export interface ImpactMonth {
  month: string; // YYYY-MM
  activeFarms: number; // cumulat: gospodării integrate până la finalul lunii
  revenueLei: number;
  toFarmsLei: number;
  taxesLei: number;
}

export interface ImpactMetrics {
  farmsIntegrated: number;
  farmsActive: number;
  communes: number;
  modernizationsFunded: number;
  modernizationsActive: number;
  /** null = sub pragul de publicare. */
  kgSold: number | null;
  revenueLei: number | null;
  toFarmsLei: number | null;
  investedLei: number | null;
  parcelsSettled: number;
  /** Contribuții achitate statului: cheltuielile „taxe” înregistrate cu document fiscal (null = sub prag). */
  taxesPaidLei: number | null;
  /** Serie lunară (ultimele 12 luni cu activitate); sumele lunare urmează același prag de publicare. */
  months: ImpactMonth[];
  /** Gospodării integrate pe regiuni de dezvoltare (numărători, nu sume). */
  regions: { region: string; farms: number }[];
  /** Perioada acoperită de decontări (YYYY-MM-DD). */
  from: string | null;
  to: string | null;
}

type Inputs = {
  farms: { slug: string; active?: boolean; commune?: string; county?: string; createdAt?: string; _temp?: string | null }[];
  taxes?: { farmSlug: string; date: string; amount: number; category: string; kind?: string; invoiceNumber?: string; _temp?: string | null }[];
  governance: Pick<FarmGovernance, "id" | "funding">[];
  settlements: (Pick<SettlementRecord, "farmSlug" | "deliveredGrams" | "grossBani" | "availableBani" | "at"> & { _temp?: string | null })[];
  investments: (Pick<Investment, "farmSlug" | "status" | "amount"> & { _temp?: string | null })[];
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function impactMetrics({ farms, governance, settlements, investments, taxes = [] }: Inputs): ImpactMetrics {
  const real = farms.filter((f) => !isTemp(f));
  const done = settlements.filter((s) => !isTemp(s));
  const settledFarms = new Set(done.map((s) => s.farmSlug));
  const invested = investments.filter((i) => !isTemp(i) && i.farmSlug && (i.status === "semnata" || i.status === "activa" || i.status === "finalizata"));
  const investedFarms = new Set(invested.map((i) => i.farmSlug));
  const funding = governance.map((g) => g.funding).filter(Boolean);
  const publish = <T,>(group: Set<unknown>, value: T) => (group.size >= MIN_GROUP ? value : null);
  const dates = done.map((s) => s.at.slice(0, 10)).sort();
  const paid = taxes.filter((t) => !isTemp(t) && t.category === "taxe" && t.kind !== "venit" && t.invoiceNumber);
  const taxFarms = new Set(paid.map((t) => t.farmSlug));
  // Seria lunară: lunile cu activitate (gospodării noi, decontări, taxe), ultimele 12.
  const monthKeys = new Set<string>([...real.map((f) => f.createdAt?.slice(0, 7)), ...done.map((x) => x.at.slice(0, 7)), ...paid.map((t) => t.date.slice(0, 7))].filter(Boolean) as string[]);
  const sorted = [...monthKeys].sort().slice(-12);
  const showMoney = settledFarms.size >= MIN_GROUP;
  const months: ImpactMonth[] = sorted.map((m) => ({
    month: m,
    activeFarms: real.filter((f) => (f.createdAt?.slice(0, 7) ?? "0000-00") <= m).length,
    revenueLei: showMoney ? round2(done.filter((x) => x.at.startsWith(m)).reduce((a, x) => a + x.grossBani, 0) / 100) : 0,
    toFarmsLei: showMoney ? round2(done.filter((x) => x.at.startsWith(m)).reduce((a, x) => a + x.availableBani, 0) / 100) : 0,
    taxesLei: taxFarms.size >= MIN_GROUP ? round2(paid.filter((t) => t.date.startsWith(m)).reduce((a, t) => a + t.amount, 0)) : 0,
  }));
  const byRegion = new Map<string, number>();
  for (const f of real) {
    const r = regionOf(f.county);
    if (r) byRegion.set(r, (byRegion.get(r) ?? 0) + 1);
  }
  return {
    farmsIntegrated: real.length,
    farmsActive: real.filter((f) => f.active !== false).length,
    communes: new Set(real.map((f) => f.commune?.trim().toLowerCase()).filter(Boolean)).size,
    modernizationsFunded: funding.filter((f) => ["finantat", "implementare", "verificare", "activat"].includes(f!.status)).length,
    modernizationsActive: funding.filter((f) => f!.status === "activat").length,
    kgSold: publish(settledFarms, round2(done.reduce((s, x) => s + x.deliveredGrams, 0) / 1000)),
    revenueLei: publish(settledFarms, round2(done.reduce((s, x) => s + x.grossBani, 0) / 100)),
    toFarmsLei: publish(settledFarms, round2(done.reduce((s, x) => s + x.availableBani, 0) / 100)),
    investedLei: publish(investedFarms, round2(invested.reduce((s, x) => s + x.amount, 0))),
    parcelsSettled: done.length,
    taxesPaidLei: publish(taxFarms, round2(paid.reduce((a, t) => a + t.amount, 0))),
    months,
    regions: Object.keys(REGIONS).map((region) => ({ region, farms: byRegion.get(region) ?? 0 })),
    from: dates[0] ?? null,
    to: dates.at(-1) ?? null,
  };
}
