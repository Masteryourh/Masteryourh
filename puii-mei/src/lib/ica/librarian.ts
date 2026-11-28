import type { Action, Corridor, Decision, Resource } from "./contracts";

/**
 * Librarian (ICA): punctul unic de politică. Pur și determinist: aceeași intrare, aceeași decizie. Codifică regulile
 * as-built (inventarul din CLAUDE-ICA-PAS0-5.md §1), fără să le schimbe:
 *
 * - adminul: tot, în ambele lumi;
 * - lumea: un actor din simulare nu atinge date reale și invers (ICA, #103 / #105);
 * - gospodarul: doar gospodăria lui (`canManageFarm`, delivery.ts), citire și comenzi;
 * - managerul local / zonal: doar citire, în comunele lui (`farmsInScope`, territory.ts); comenzile clientului le vede
 *   fără date personale complete (telefonul mascat, `order.read.personal` refuzat);
 * - clientul cu cont: doar comenzile proprii (`customerUserId`);
 * - investitorul: deciziile lui rămân deocamdată în `canViewDocument` (au nevoie de investiții), refuz aici.
 */

const READS = new Set<Action>(["farm.read", "lot.read", "order.read", "care.read"]);
const OK: Decision = { allow: true };
const no = (reason: Exclude<Decision, { allow: true }>["reason"]): Decision => ({ allow: false, reason });

export function decide(c: Corridor, action: Action, r: Resource): Decision {
  if (c.role === "admin") return OK;
  if (c.world !== r.world) return no("lume");
  switch (c.role) {
    case "gospodar":
      if (action === "order.read.personal" && r.kind === "order") return r.farmSlug && r.farmSlug === c.farmSlug ? OK : no("scope");
      return r.farmSlug && c.farmSlug && r.farmSlug === c.farmSlug ? OK : no("scope");
    case "manager-local":
    case "manager-zonal":
      if (!READS.has(action)) return no("rol");
      return r.commune && c.communes?.includes(r.commune) ? OK : no("scope");
    case "client":
      if (r.kind !== "order" || (action !== "order.read" && action !== "order.read.personal")) return no("rol");
      return r.customerUserId && r.customerUserId === c.actorId ? OK : no("scope");
    default:
      return no("rol");
  }
}

export const allowed = (c: Corridor, action: Action, r: Resource) => decide(c, action, r).allow;

/** Lumea unei înregistrări sau a unui cont, după marcajul „rădăcinii temp” (src/lib/sandbox.ts). */
export const worldOf = (x: { _temp?: string | null } | null | undefined): "real" | "simulare" => (x?._temp ? "simulare" : "real");
