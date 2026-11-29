import "server-only";
import type { ExpenseCategory, FundingPlanRecord, LotWeighing, Parcel, Preorder, SettlementRecord } from "@/lib/domain";
import { TARIFFS_V2, applyDelivery, realCostPerKg, seasonOf, toBani, toGrams, type CostCategory, type Delivery, type Ledger } from "@/lib/economy-v2";
import { store } from "@/server/db/store";
import { lotRepository } from "@/server/repositories/catalog";
import { parcelRepository } from "@/server/repositories/delivery";
import { expenseRepository } from "@/server/repositories/documents";
import { preorderRepository } from "@/server/repositories/preorders";

/**
 * Decontul în lei/kg (ADR-002), legat de date: cântărirea lotului, greutatea coletelor, decontarea livrărilor
 * acceptate (idempotent: o linie pe colet) și reconcilierea lotului. Calculul e în `src/lib/economy-v2.ts`.
 */
const WEIGHINGS = "lot-weighings";
const SETTLEMENTS = "settlements";
const PLANS = "funding-plans";

/** Categoriile registrului gospodăriei → categoriile de cost ale decontului. Veniturile nu sunt costuri. */
const COST_OF: Partial<Record<ExpenseCategory, CostCategory>> = {
  pui: "pui",
  furaj: "furaj",
  sanatate: "veterinar",
  asternut: "asternut",
  transport: "transport",
  energie: "altele",
  ambalaje: "altele",
  manopera: "altele",
  taxe: "altele",
  altele: "altele",
};

/** Livrarea acceptată: predată și confirmată de client. */
export const accepted = (p: Parcel) => Boolean(p.delivered && p.submittedAt);

export async function recordWeighing(lotCode: string, carcassKg: number, by: string) {
  const lot = await lotRepository.byCode(lotCode, { all: true });
  if (!lot) throw new Error("Lot inexistent");
  const grams = toGrams(carcassKg);
  const at = new Date().toISOString();
  const cur = await store.get<LotWeighing>(WEIGHINGS, lotCode);
  if (!cur) return store.append<LotWeighing>(WEIGHINGS, { id: lotCode, lotCode, farmSlug: lot.farmSlug, carcassGrams: grams, at, by, history: [] });
  return store.update<LotWeighing>(WEIGHINGS, lotCode, {
    carcassGrams: grams,
    at,
    by,
    history: [{ carcassGrams: cur.carcassGrams, at: cur.at, by: cur.by }, ...(cur.history ?? [])].slice(0, 20),
  });
}

export async function setParcelWeight(parcelId: string, kg: number, by: string) {
  // Un colet deja decontat nu se mai recântărește: corecția se face ca linie nouă, nu prin rescriere.
  if (await store.get<SettlementRecord>(SETTLEMENTS, parcelId)) throw new Error("Coletul e deja decontat");
  return parcelRepository.update(parcelId, { weightGrams: toGrams(kg), weighedAt: new Date().toISOString(), weighedBy: by });
}

export async function fundingPlan(farmSlug: string) {
  return store.get<FundingPlanRecord>(PLANS, farmSlug);
}

export async function saveFundingPlan(farmSlug: string, plan: { repaymentLeiPerKg: number; principalLei: number; remunerationLei: number }, by: string) {
  const data = { repaymentLeiPerKg: plan.repaymentLeiPerKg, principalBani: toBani(plan.principalLei), remunerationBani: toBani(plan.remunerationLei), updatedAt: new Date().toISOString(), updatedBy: by };
  if (await store.get(PLANS, farmSlug)) return store.update<FundingPlanRecord>(PLANS, farmSlug, data);
  return store.append<FundingPlanRecord>(PLANS, { id: farmSlug, ...data });
}

/**
 * Decontează livrările acceptate și cântărite ale lotului, care nu au încă linie. Fiecare colet: o tranzacție
 * (linia de decont + soldul planului de finanțare). Reîncercarea nu dublează nimic.
 */
export async function settleLot(lotCode: string, by: string) {
  const lot = await lotRepository.byCode(lotCode, { all: true });
  if (!lot) throw new Error("Lot inexistent");
  const season = seasonOf(lot);
  const parcels = (await parcelRepository.byFarm(lot.farmSlug)).filter((p) => p.lotCode === lotCode && accepted(p) && p.weightGrams);
  const done = new Set((await store.findBy<SettlementRecord>(SETTLEMENTS, "lotCode", lotCode)).map((s) => s.id));
  const preorders = new Map((await preorderRepository.byLots([lotCode])).map((p) => [p.number, p] as [string, Preorder]));
  const settled: SettlementRecord[] = [];
  const blocked: { parcel: string; why: string[] }[] = [];
  for (const p of parcels) {
    if (done.has(p.id)) continue;
    const po = preorders.get(p.preorderNumber);
    if (!po || !season) {
      blocked.push({ parcel: p.id, why: [!po ? "precomanda lipsește" : "tipul lotului (vară / iarnă) lipsește"] });
      continue;
    }
    const delivery: Delivery = { id: p.id, lotCode, season, deliveredGrams: p.weightGrams!, priceBaniPerKg: toBani(po.estimate.pricePerKg) };
    const rec = await store.atomic(async () => {
      if (await store.get(SETTLEMENTS, p.id)) return null; // alt proces a decontat între timp
      const plan = await store.get<FundingPlanRecord>(PLANS, lot.farmSlug);
      const ledger: Ledger = { plan: plan && { repaymentLeiPerKg: plan.repaymentLeiPerKg, principalBani: plan.principalBani, remunerationBani: plan.remunerationBani }, settled: {} };
      const r = applyDelivery(ledger, delivery);
      if (!r.applied) return { blocked: r.lines.blockedBy, line: undefined };
      const line: SettlementRecord = {
        id: p.id,
        lotCode,
        farmSlug: lot.farmSlug,
        preorderNumber: p.preorderNumber,
        season,
        deliveredGrams: delivery.deliveredGrams,
        priceBaniPerKg: delivery.priceBaniPerKg,
        tariffVersion: r.lines.tariffVersion,
        grossBani: r.lines.grossBani,
        parts: r.lines.parts,
        repayment: r.lines.repayment,
        availableBani: r.lines.availableBani,
        at: new Date().toISOString(),
        by,
      };
      await store.append<SettlementRecord>(SETTLEMENTS, line);
      if (plan && r.ledger.plan) {
        await store.update<FundingPlanRecord>(PLANS, lot.farmSlug, { principalBani: r.ledger.plan.principalBani, remunerationBani: r.ledger.plan.remunerationBani, updatedAt: line.at, updatedBy: `decont ${p.preorderNumber}` });
      }
      return { line, blocked: [] as string[] };
    });
    if (rec?.line) settled.push(rec.line);
    else if (rec?.blocked.length) blocked.push({ parcel: p.id, why: rec.blocked });
  }
  return { settled, blocked };
}

/** Tot ce trebuie pentru pagina de decont a lotului. */
export async function lotSettlementView(lotCode: string) {
  const lot = await lotRepository.byCode(lotCode, { all: true });
  if (!lot) return null;
  const [weighing, lines, parcels, expenses, plan] = await Promise.all([
    store.get<LotWeighing>(WEIGHINGS, lotCode),
    store.findBy<SettlementRecord>(SETTLEMENTS, "lotCode", lotCode),
    parcelRepository.byFarm(lot.farmSlug),
    expenseRepository.byFarm(lot.farmSlug),
    fundingPlan(lot.farmSlug),
  ]);
  const costs: Partial<Record<CostCategory, number>> = {};
  for (const e of expenses) {
    if (e.lotCode !== lotCode || e.kind === "venit" || !e.confirmedAt) continue;
    const c = COST_OF[e.category];
    if (c) costs[c] = (costs[c] ?? 0) + toBani(e.amount);
  }
  const costPerKg = realCostPerKg(costs, weighing?.carcassGrams ?? 0);
  const available = lines.reduce((s, l) => s + l.availableBani, 0);
  const lotParcels = parcels.filter((p) => p.lotCode === lotCode);
  return {
    lot,
    season: seasonOf(lot),
    weighing,
    plan,
    parcels: lotParcels.map((p) => ({ parcel: p, accepted: accepted(p), settled: lines.find((l) => l.id === p.id) ?? null })),
    lines,
    costs,
    costPerKg,
    totals: {
      deliveredGrams: lines.reduce((s, l) => s + l.deliveredGrams, 0),
      grossBani: lines.reduce((s, l) => s + l.grossBani, 0),
      availableBani: available,
      finalCostsBani: costPerKg.totalBani,
      resultBani: available - costPerKg.totalBani,
    },
    tariffs: TARIFFS_V2,
  };
}
