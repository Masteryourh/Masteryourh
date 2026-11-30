import "server-only";
import type { SettlementRecord } from "@/lib/domain";
import { impactMetrics } from "@/lib/impact";
import { store } from "@/server/db/store";
import { farmRepository } from "@/server/repositories/catalog";
import { governanceRepository } from "@/server/repositories/governance";
import { investmentRepository } from "@/server/repositories/documents";

/** „Impactul nostru”: citește sursele reale (decontări, investiții, regim) în paralel; pagina e în cache 5 minute. */
export async function impactNow() {
  const [farms, governance, settlements, investments] = await Promise.all([
    farmRepository.listAll(),
    governanceRepository.list(),
    store.list<SettlementRecord>("settlements"),
    investmentRepository.list(),
  ]);
  return { metrics: impactMetrics({ farms, governance, settlements, investments }), computedAt: new Date().toISOString() };
}
