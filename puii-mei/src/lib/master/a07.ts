/**
 * MASTER/A07 — Financiar, pe DATE DEMO deterministe (mandat #131). Decontul fiecărei livrări trece prin motorul real
 * `settleDelivery` (economia v2, lei/kg): companie 3, manager local 1, rambursare 3–10 lei/kg, plafonată la sold.
 * Fără comision procentual. Costul real pe kg se calculează pe carcasa comercializabilă, la cântărire.
 */
import { REPAYMENT_MAX, REPAYMENT_MIN, TARIFFS_V2, settleDelivery, toBani, type DeliveryLines, type FundingPlan, type Season } from "../economy-v2.ts";

export type LotStatus = "decontat" | "in-curs" | "programat";
export interface A07Lot {
  code: string;
  farm: string;
  season: Season;
  kg: number;
  /** Prețul fix al sezonului, lei/kg (piața la începutul sezonului + adaos). */
  priceLeiPerKg: number;
  repaymentLeiPerKg: number;
  status: LotStatus;
  lines: DeliveryLines;
}
export type TxCategory = "incasare" | "cost" | "rambursare" | "venit-companie" | "manager-local";
export interface Tx { id: string; date: string; text: string; category: TxCategory; inBani: number; outBani: number; balanceBani: number }
export interface A07Data {
  demo: true;
  tariffVersion: string;
  lots: A07Lot[];
  months: { label: string; inBani: number; outBani: number }[];
  tx: Tx[];
  principalOpenBani: number;
  costsBani: number;
}

export const CATEGORY_LABEL: Record<TxCategory, string> = {
  incasare: "Încasare", cost: "Cost", rambursare: "Rambursare", "venit-companie": "Venit companie", "manager-local": "Manager local",
};
export const STATUS_LABEL: Record<LotStatus, string> = { decontat: "Decontat", "in-curs": "În curs", programat: "Programat" };
const MONTHS = ["Ian", "Feb", "Mar", "Apr", "Mai", "Iun", "Iul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FARMS = ["Gospodăria Hreniuc", "Gospodăria Ciornei", "Gospodăria Bodnar", "Gospodăria Vasilache", "Gospodăria Ursu", "Gospodăria Moroșan"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export function demoA07(seed = 207): A07Data {
  const r = rng(seed);
  const lots: A07Lot[] = [];
  let principalOpen = 0;
  for (let i = 0; i < 10; i++) {
    const season: Season = i % 3 === 2 ? "iarna" : "vara";
    const kg = Math.round((700 + r() * 900) * 10) / 10;
    const priceLeiPerKg = season === "vara" ? 30 : 33;
    const repaymentLeiPerKg = REPAYMENT_MIN + Math.floor(r() * (REPAYMENT_MAX - REPAYMENT_MIN + 1));
    const plan: FundingPlan = { repaymentLeiPerKg, principalBani: toBani(4000 + Math.round(r() * 8000)), remunerationBani: toBani(600 + Math.round(r() * 900)) };
    const lines = settleDelivery({ id: `L-${i}`, lotCode: `LOT-${String(17 + i).padStart(4, "0")}`, season, deliveredGrams: Math.round(kg * 1000), priceBaniPerKg: toBani(priceLeiPerKg) }, plan);
    principalOpen += plan.principalBani - lines.repayment.principalBani;
    lots.push({ code: `LOT-${String(17 + i).padStart(4, "0")}`, farm: FARMS[i % FARMS.length], season, kg, priceLeiPerKg, repaymentLeiPerKg, status: i < 4 ? "decontat" : i < 7 ? "in-curs" : "programat", lines });
  }
  const months = MONTHS.map((label, m) => {
    const wave = 0.55 + 0.45 * Math.sin(((m - 2) / 12) * Math.PI * 2) ** 2;
    return { label, inBani: toBani(Math.round((20000 + r() * 20000) * wave)), outBani: toBani(Math.round((12000 + r() * 14000) * wave)) };
  });
  const costsBani = months.reduce((s, m) => s + m.outBani, 0);
  // Tranzacții: încasarea, venitul companiei, partea managerului și rambursarea fiecărui lot decontat + câteva costuri.
  const raw: Omit<Tx, "id" | "balanceBani">[] = [];
  let day = 1;
  for (const l of lots.filter((x) => x.status === "decontat")) {
    const d = `2026-11-${String(day).padStart(2, "0")}`;
    raw.push({ date: d, text: `Încasare comercializare – ${l.code}`, category: "incasare", inBani: l.lines.grossBani, outBani: 0 });
    raw.push({ date: d, text: `Venit companie 3 lei/kg – ${l.code}`, category: "venit-companie", inBani: 0, outBani: l.lines.parts.find((p) => p.role === "companie")!.bani });
    raw.push({ date: d, text: `Manager local 1 leu/kg – ${l.code}`, category: "manager-local", inBani: 0, outBani: l.lines.parts.find((p) => p.role === "manager-local")!.bani });
    raw.push({ date: d, text: `Rambursare investiție ${l.repaymentLeiPerKg} lei/kg – ${l.code}`, category: "rambursare", inBani: 0, outBani: l.lines.repayment.principalBani + l.lines.repayment.remunerationBani });
    raw.push({ date: `2026-11-${String(day + 1).padStart(2, "0")}`, text: `Furaje și așternut – ${l.farm}`, category: "cost", inBani: 0, outBani: toBani(Math.round(1500 + r() * 2500)) });
    day += 3;
  }
  let bal = toBani(50000);
  const tx = raw.map((t, i) => { bal += t.inBani - t.outBani; return { ...t, id: `TRX-${String(1450 + i).padStart(5, "0")}`, balanceBani: bal }; }).reverse();
  return { demo: true, tariffVersion: TARIFFS_V2.version, lots, months, tx, principalOpenBani: principalOpen, costsBani };
}

export function a07Kpis(d: A07Data) {
  const settled = d.lots.filter((l) => l.status !== "programat");
  const value = settled.reduce((s, l) => s + l.lines.grossBani, 0);
  const company = settled.reduce((s, l) => s + l.lines.parts.find((p) => p.role === "companie")!.bani, 0);
  return { valoareBani: value, venitCompanieBani: company, costuriBani: d.costsBani, soldInvestitiiBani: d.principalOpenBani };
}

export const formatLei = (bani: number) => `${(bani / 100).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lei`;
