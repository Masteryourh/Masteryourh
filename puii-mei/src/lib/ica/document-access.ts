import type { FarmDocument, User } from "../domain.ts";
import { isPublicDocument } from "../documents.ts";

/**
 * Cine deschide un document (decizia fondatorului, 29.11.2026): **actele sunt ale celui căruia îi aparțin**,
 * încărcate din contul lui sau, în cazuri speciale, de admin pentru el.
 * - gospodarul: documentele gospodăriei lui (nu și actele investițiilor din ea);
 * - investitorul: doar actele investițiilor lui (contracte, rapoarte), nu și documentele gospodăriei susținute —
 *   acolo vede doar cifre din rapoarte;
 * - adminul: tot (are dreptul, dar nu e un acces de rutină);
 * - documentele de afișat (aviz, DSV…), bifate de admin: oricine, ca la orice comerciant (fișa publică a
 *   gospodăriei, panoul clientului);
 * - clientul (fondator, 01.12.2026): doar **factura de avans** și **contractul client – gospodărie** ale comenzilor
 *   lui (`preorderId`); celelalte facturi ale gospodăriei nu;
 * - restul (manageri) celelalte: nimic.
 * Funcție pură; `myInvestmentIds` = investițiile neanulate ale investitorului; `myOrderIds` = comenzile clientului.
 */
export function documentVisibleTo(
  user: Pick<User, "role" | "farmSlug"> | null,
  doc: Pick<FarmDocument, "farmSlug" | "investmentId" | "category" | "publicDisplay"> & Partial<Pick<FarmDocument, "preorderId" | "invoiceKind">>,
  myInvestmentIds: readonly string[] = [],
  myOrderIds: readonly string[] = [],
) {
  if (!doc.investmentId && isPublicDocument(doc)) return true;
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role === "gospodar") return Boolean(doc.farmSlug && doc.farmSlug === user.farmSlug && !doc.investmentId);
  if (user.role === "investitor") return Boolean(doc.investmentId && myInvestmentIds.includes(doc.investmentId));
  if (user.role === "client") return clientOrderDocument(doc) && Boolean(doc.preorderId && myOrderIds.includes(doc.preorderId));
  return false;
}

/** Tipurile de acte pe care clientul le vede la comanda lui: factura de avans și contractul cu gospodăria. */
export function clientOrderDocument(doc: Pick<FarmDocument, "category" | "investmentId"> & Partial<Pick<FarmDocument, "invoiceKind">>) {
  if (doc.investmentId) return false;
  return doc.category === "contract" || (doc.category === "factura" && doc.invoiceKind === "avans");
}
