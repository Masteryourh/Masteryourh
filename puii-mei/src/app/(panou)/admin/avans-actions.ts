"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth";
import { auditedAction } from "@/server/audit";
import { setFeedReceived } from "@/server/orders";

/**
 * Confirmă (sau anulează confirmarea) primirii avansului. Doar compania: contul Producător Local e gestionat de ea
 * (decizia fondatorului, 29.11.2026); gospodarul vede starea, fără să o schimbe.
 */
async function setFeedReceivedAction__impl(formData: FormData) {
  const admin = await requireAdmin();
  await setFeedReceived(String(formData.get("id") ?? ""), admin, formData.get("received") === "1");
  revalidatePath("/admin");
  revalidatePath("/cont/gospodar");
}

/* AUD-001: fiecare acțiune lasă un eveniment de audit, în aceeași tranzacție cu modificarea. */
export const setFeedReceivedAction = auditedAction({ action: "admin.comenzi.setFeedReceived", workspace: "admin", resourceType: "comenzi", fields: ["received"] }, setFeedReceivedAction__impl);
