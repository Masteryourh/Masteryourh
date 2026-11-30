/**
 * Motorul economic configurabil (checkpoint E01–E10, decizie fondator 30.11.2026). Funcții pure, sume în BANI (întregi).
 * Toate tarifele participanților sunt în lei/kg livrat și configurabile: 3 / 1 / 3–10 lei/kg sunt SCENARII de referință,
 * nu tarife universale; contractul versionat fixează condițiile aplicabile, iar simularea nu modifică contracte.
 * „Disponibil” = încasat − tarife − principal − costuri cunoscute, înainte de alte costuri și taxe: NU e profit.
 */
export interface Scenario { id: string; label: string; companyLeiKg: number; managerLeiKg: number; logisticsLeiKg: number; principalLeiKg: number }

export const SCENARIOS: readonly Scenario[] = [
  { id: "economic", label: "Economic", companyLeiKg: 1.5, managerLeiKg: 0.5, logisticsLeiKg: 1.5, principalLeiKg: 3 },
  { id: "echilibrat", label: "Echilibrat", companyLeiKg: 2, managerLeiKg: 0.75, logisticsLeiKg: 2, principalLeiKg: 3 },
  { id: "referinta", label: "Referință", companyLeiKg: 3, managerLeiKg: 1, logisticsLeiKg: 2, principalLeiKg: 3 },
];

/** Referința istorică E01: 120 introduși, 108 comercializabili, 399,6 kg carcasă, ciclu orientativ 70 zile. */
export const REFERENCE_CYCLE = { introduced: 120, sellable: 108, carcassKg: 399.6, cycleDays: 70, priceLeiKg: 30 } as const;
/** Costuri cunoscute în referință (lei); restul sunt NECUNOSCUTE și se afișează ca atare. */
export const REFERENCE_COSTS = { pui: 600, furajPanaLaZiua65: 2940, ambalajEticheta: 93.64 } as const;
export const UNKNOWN_COSTS = ["furaj după ziua 65", "apă", "așternut", "energie", "veterinar", "procesare autorizată", "contabilitate", "amortizare", "remunerații suplimentare", "fiscalitate"] as const;

const bani = (lei: number) => Math.round(lei * 100);
/** Suma pentru `grams` la `leiPerKg`, în bani, rotunjită o singură dată (fără erori de virgulă mobilă). */
export function perKg(grams: number, leiPerKg: number) {
  return Math.round((grams * Math.round(leiPerKg * 100)) / 1000);
}

export interface UnitInput { carcassKg: number; priceLeiKg: number; scenario: Scenario; knownCostsLei: Record<string, number> }
export function unitEconomics({ carcassKg, priceLeiKg, scenario, knownCostsLei }: UnitInput) {
  const g = Math.round(carcassKg * 1000);
  const gross = perKg(g, priceLeiKg);
  const lines = {
    companie: perKg(g, scenario.companyLeiKg),
    manager: perKg(g, scenario.managerLeiKg),
    logistica: perKg(g, scenario.logisticsLeiKg),
  };
  const costs = Object.values(knownCostsLei).reduce((s, v) => s + bani(v), 0);
  const subtotal = costs + lines.companie + lines.manager + lines.logistica;
  const principal = perKg(g, scenario.principalLeiKg);
  return { gross, lines, costs, subtotal, principal, available: gross - subtotal - principal, unknown: [...UNKNOWN_COSTS] };
}

/** Pragul de rentabilitate (E09): kg = F / (tarif net − cost variabil), doar dacă marja e pozitivă; altfel null. */
export function breakEvenKg(fixedLei: number, netLeiPerKg: number, variableLeiPerKg = 0): number | null {
  const margin = netLeiPerKg - variableLeiPerKg;
  return margin > 0 ? Math.round((fixedLei / margin) * 100) / 100 : null;
}

/** Convenția anuală unică E10: 365 / ciclu cicluri teoretice, fără pauză. */
export const kgPerYear = (kgPerCycle: number = REFERENCE_CYCLE.carcassKg, cycleDays: number = REFERENCE_CYCLE.cycleDays) => Math.round((kgPerCycle * 365 / cycleDays) * 100) / 100;

/** Logistica pe kg pentru o zi de transport: (închiriere + combustibil + șofer + altele) / kg, dacă sarcina permite. */
export const logisticsLeiPerKg = (dayCostLei: number, kg: number) => (kg > 0 ? Math.round((dayCostLei / kg) * 100) / 100 : null);
