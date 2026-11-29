"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth";
import { auditedAction } from "@/server/audit";
import { setCompanyAccount } from "@/server/iban";
import { normalizeIban } from "@/server/iban-core";
import { farmRepository } from "@/server/repositories/catalog";

/**
 * Contul entității „Producător Local Gospodăria …” (în care clienții plătesc avansul) și prețurile de achiziție (puiul de
 * o zi și furajul, de la furnizor), setate de companie. Decizia fondatorului, 29.11.2026.
 */
async function saveCompanyAccountAction__impl(formData: FormData) {
  const admin = await requireAdmin();
  const slug = String(formData.get("farmSlug") ?? "");
  const back = `/admin/gospodarii/${encodeURIComponent(slug)}`;
  if (!(await farmRepository.bySlug(slug, { includeInactive: true }))) redirect(`${back}?eroare=${encodeURIComponent("Gospodăria nu există.")}`);
  const holder = String(formData.get("holder") ?? "").trim();
  const bank = String(formData.get("bank") ?? "").trim();
  const iban = normalizeIban(String(formData.get("iban") ?? ""));
  const feed = Number(String(formData.get("feedPricePerKg") ?? "").replace(",", "."));
  const chick = Number(String(formData.get("chickPricePerBird") ?? "").replace(",", "."));
  let error = "";
  if (holder.length < 3) error = "Completează titularul contului (entitatea Producător Local).";
  else if (!iban) error = "IBAN invalid. Exemplu: RO49 AAAA 1B31 0075 9384 0000.";
  else if (!(feed > 0 && feed < 50)) error = "Prețul furajului trebuie să fie între 0 și 50 lei / kg.";
  else if (!(chick > 0 && chick < 100)) error = "Prețul puiului de o zi trebuie să fie între 0 și 100 lei.";
  if (error) redirect(`${back}?eroareCont=${encodeURIComponent(error)}#cont`);
  await setCompanyAccount(admin, slug, { holder, iban: iban!, bank }, { feedPricePerKg: Math.round(feed * 100) / 100, chickPricePerBird: Math.round(chick * 100) / 100 });
  revalidatePath("/admin");
  revalidatePath("/cont/gospodar");
  redirect(`${back}?contSalvat=1#cont`);
}

/* AUD-001: fiecare acțiune lasă un eveniment de audit, în aceeași tranzacție cu modificarea. */
export const saveCompanyAccountAction = auditedAction(
  { action: "admin.gospodarii.saveCompanyAccount", workspace: "admin", resourceType: "gospodarii", fields: ["farmSlug", "holder", "bank", "feedPricePerKg", "chickPricePerBird"] },
  saveCompanyAccountAction__impl,
);
