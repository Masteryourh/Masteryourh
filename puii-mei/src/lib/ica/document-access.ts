import type { FarmDocument, User } from "@/lib/domain";

/**
 * Cine deschide un document (decizia fondatorului, 29.11.2026): **actele sunt ale celui căruia îi aparțin**,
 * încărcate din contul lui sau, în cazuri speciale, de admin pentru el.
 * - gospodarul: documentele gospodăriei lui (nu și actele investițiilor din ea);
 * - investitorul: doar actele investițiilor lui (contracte, rapoarte), nu și documentele gospodăriei susținute —
 *   acolo vede doar cifre din rapoarte;
 * - adminul: tot (are dreptul, dar nu e un acces de rutină);
 * - restul (manageri, client, curier): nimic.
 * Funcție pură; `myInvestmentIds` = investițiile neanulate ale investitorului.
 */
export function documentVisibleTo(user: Pick<User, "role" | "farmSlug"> | null, doc: Pick<FarmDocument, "farmSlug" | "investmentId">, myInvestmentIds: readonly string[] = []) {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role === "gospodar") return Boolean(doc.farmSlug && doc.farmSlug === user.farmSlug && !doc.investmentId);
  if (user.role === "investitor") return Boolean(doc.investmentId && myInvestmentIds.includes(doc.investmentId));
  return false;
}
