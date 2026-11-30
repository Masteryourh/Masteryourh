import "server-only";
import type { SettlementRecord } from "@/lib/domain";
import { impactMetrics } from "@/lib/impact";
import { store } from "@/server/db/store";
import { farmRepository } from "@/server/repositories/catalog";
import { governanceRepository } from "@/server/repositories/governance";
import { expenseRepository, investmentRepository } from "@/server/repositories/documents";

/** „Impactul nostru”: citește sursele reale (decontări, investiții, regim) în paralel; pagina e în cache 5 minute. */
export async function impactNow() {
  const [farms, governance, settlements, investments, expenses] = await Promise.all([
    farmRepository.listAll(),
    governanceRepository.list(),
    store.list<SettlementRecord>("settlements"),
    investmentRepository.list(),
    expenseRepository.list(),
  ]);
  const taxes = expenses.filter((e) => e.category === "taxe" && !e.voided);
  const publicFarms = farms.filter((f) => f.active && !(f as { _temp?: string })._temp);
  return { metrics: impactMetrics({ farms, governance, settlements, investments, taxes }), farms: publicFarms, computedAt: new Date().toISOString() };
}
