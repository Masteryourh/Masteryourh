import "server-only";
import type { FarmDocument, User } from "@/lib/domain";
import { documentVisibleTo } from "@/lib/ica/document-access";
import { investmentRepository } from "./repositories/documents";
import { preorderRepository } from "./repositories/preorders";

/** Cine poate deschide un document: vezi `documentVisibleTo` (actele sunt ale celui căruia îi aparțin). */
export async function canViewDocument(user: User | null, doc: FarmDocument) {
  if (user?.role === "client") {
    if (documentVisibleTo(null, doc)) return true;
    if (!doc.preorderId) return false;
    const mine = (await preorderRepository.byCustomerUser(user.id)).filter((o) => o.status !== "anulata").map((o) => o.id);
    return documentVisibleTo(user, doc, [], mine);
  }
  if (user?.role !== "investitor" || documentVisibleTo(null, doc)) return documentVisibleTo(user, doc);
  if (!doc.investmentId) return false;
  const mine = (await investmentRepository.byInvestor(user.id)).filter((i) => i.status !== "anulata").map((i) => i.id);
  return documentVisibleTo(user, doc, mine);
}
