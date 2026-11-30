import "server-only";
import type { FarmGovernance } from "@/lib/governance";
import type { Funding, Result } from "@/lib/funding";
import { governanceRepository } from "@/server/repositories/governance";

/**
 * Finanțarea modernizării, persistată pe regimul gospodăriei (`farm-governance`, câmpul `funding`). Tranzițiile sunt
 * cele pure din `src/lib/funding.ts`; aici doar se salvează rezultatul și se scrie în istoricul gospodăriei.
 */
async function current(slug: string): Promise<FarmGovernance> {
  return (await governanceRepository.bySlug(slug)) ?? { id: slug, standing: "activa", events: [] };
}

export async function fundingOf(slug: string): Promise<Funding | undefined> {
  return (await governanceRepository.bySlug(slug))?.funding;
}

/** Aplică o tranziție; întoarce eroarea (text pentru ecran) sau null. */
export async function applyFunding(slug: string, by: string, action: string, step: (f: Funding | undefined) => Result | Funding, reason = ""): Promise<string | null> {
  const g = await current(slug);
  const r = step(g.funding);
  const res: Result = "ok" in r ? r : { ok: true, f: r };
  if (!res.ok) return res.error;
  await governanceRepository.save({ ...g, funding: res.f, events: [...g.events, { at: new Date().toISOString(), by, action, reason }] });
  return null;
}
