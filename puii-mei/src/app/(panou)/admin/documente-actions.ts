"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth";
import { canDisplayPublicly } from "@/lib/documents";
import { documentRepository } from "@/server/repositories/documents";
import { auditedAction } from "@/server/audit";

/**
 * Adminul afișează public un document (aviz, act DSV…) sau îl retrage. Doar pentru categoriile permise și doar
 * pentru documentele gospodăriei (nu actele investițiilor). Fișa publică a gospodăriei se reface imediat.
 */
async function setPublicDisplayAction__impl(formData: FormData) {
  const admin = await requireAdmin();
  const doc = await documentRepository.get(String(formData.get("id") ?? ""));
  const show = formData.get("afiseaza") === "1";
  if (doc && !doc.investmentId && (!show || canDisplayPublicly(doc.category))) {
    await documentRepository.setPublicDisplay(doc.id, show ? { at: new Date().toISOString(), by: `${admin.name} (admin)` } : null);
    if (doc.farmSlug) revalidatePath(`/gospodarii/${doc.farmSlug}`);
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/cont", "layout");
  const back = String(formData.get("inapoi") ?? "");
  redirect(back.startsWith("/") && !back.startsWith("//") ? back : "/admin/documente");
}

export const setPublicDisplayAction = auditedAction({ action: "admin.documente.setPublicDisplay", workspace: "admin", resourceType: "documente", fields: ["afiseaza"] }, setPublicDisplayAction__impl);
