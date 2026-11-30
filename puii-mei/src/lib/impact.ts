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
  /** Perioada acoperită de decontări (YYYY-MM-DD). */
  from: string | null;
  to: string | null;
}

type Inputs = {
  farms: { slug: string; active?: boolean; commune?: string; _temp?: string | null }[];
  governance: Pick<FarmGovernance, "id" | "funding">[];
  settlements: (Pick<SettlementRecord, "farmSlug" | "deliveredGrams" | "grossBani" | "availableBani" | "at"> & { _temp?: string | null })[];
  investments: (Pick<Investment, "farmSlug" | "status" | "amount"> & { _temp?: string | null })[];
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function impactMetrics({ farms, governance, settlements, investments }: Inputs): ImpactMetrics {
  const real = farms.filter((f) => !isTemp(f));
  const done = settlements.filter((s) => !isTemp(s));
  const settledFarms = new Set(done.map((s) => s.farmSlug));
  const invested = investments.filter((i) => !isTemp(i) && i.farmSlug && (i.status === "semnata" || i.status === "activa" || i.status === "finalizata"));
  const investedFarms = new Set(invested.map((i) => i.farmSlug));
  const funding = governance.map((g) => g.funding).filter(Boolean);
  const publish = <T,>(group: Set<unknown>, value: T) => (group.size >= MIN_GROUP ? value : null);
  const dates = done.map((s) => s.at.slice(0, 10)).sort();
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
    from: dates[0] ?? null,
    to: dates.at(-1) ?? null,
  };
}
