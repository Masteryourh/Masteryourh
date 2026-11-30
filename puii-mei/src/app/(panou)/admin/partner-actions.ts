"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FarmApplicationStatus } from "@/lib/domain";
import { farmEditSchema } from "@/lib/validation/partner";
import { requireAdmin } from "@/server/auth";
import { applicationRepository, investorRepository } from "@/server/repositories/applications";
import { farmRepository } from "@/server/repositories/catalog";
import { localityPoint } from "@/server/geo";
import { auditNote, auditedAction } from "@/server/audit";

const statuses: FarmApplicationStatus[] = ["noua", "in-evaluare", "vizita-programata", "aprobata", "respinsa"];

async function updateApplication__impl(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as FarmApplicationStatus;
  const internalNote = String(formData.get("internalNote") ?? "").slice(0, 2000);
  if (!id || !statuses.includes(status)) throw new Error("Date invalide");
  await applicationRepository.update(id, { status, internalNote });
  revalidatePath("/admin", "layout");
}

/** Creează profilul public al gospodăriei dintr-o solicitare aprobată. */
async function createFarmFromApplication__impl(formData: FormData) {
  await requireAdmin();
  const app = await applicationRepository.byId(String(formData.get("id") ?? ""));
  if (!app) throw new Error("Solicitarea nu există");
  if (app.farmSlug) redirect(`/admin/gospodarii/${app.farmSlug}`);
  const name = app.farmName || `Gospodăria ${app.name.split(" ").at(-1)}`;
  // Coordonatele localității, pentru hărți (căutare OpenStreetMap cu cache; aproximările pe județ nu se salvează).
  const point = await localityPoint(app.village, app.county);
  const farm = await farmRepository.create({
    name,
    owner: app.name,
    village: app.village,
    // Teritoriul managerului local: comuna = localitatea din cerere (adminul o poate corecta în fișa gospodăriei).
    commune: app.village,
    county: app.county,
    ...(point && !point.approx ? { coordinates: { lat: point.lat, lng: point.lng } } : {}),
    capacityPerLot: app.capacity,
    shortDescription: `Gospodărie parteneră din ${app.village}, județul ${app.county}.`,
    description: app.message || `${name} crește pui la comandă în parteneriat cu Puii mei.`,
    practices: [
      ...(app.hasShelter ? ["Adăpost amenajat pentru păsări"] : []),
      ...(app.hasOutdoorArea ? ["Acces la padoc în aer liber"] : []),
      "Jurnal de creștere pentru fiecare lot",
    ],
    veterinaryRegistration:
      app.dsvStatus === "inregistrat" ? "Înregistrată la DSV" : "Înregistrare sanitar-veterinară: în curs",
    applicationId: app.id,
  });
  await applicationRepository.update(app.id, { status: "aprobata", farmSlug: farm.slug });
  auditNote({ resourceId: farm.slug, changes: { cerere: app.id, aprobare: "gospodărie creată din cererea aprobată" } });
  revalidatePath("/", "layout");
  redirect(`/admin/gospodarii/${farm.slug}?nou=1`);
}

async function saveFarm__impl(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  const farm = await farmRepository.bySlug(slug, { includeInactive: true });
  if (!farm) throw new Error("Gospodăria nu există");
  const parsed = farmEditSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Date invalide";
    redirect(`/admin/gospodarii/${slug}?eroare=${encodeURIComponent(msg)}`);
  }
  await farmRepository.update(slug, parsed.data);
  revalidatePath("/", "layout");
  redirect(`/admin/gospodarii/${slug}?salvat=1`);
}

async function toggleFarmActive__impl(formData: FormData) {
  await requireAdmin();
  const farm = await farmRepository.bySlug(String(formData.get("slug") ?? ""), { includeInactive: true });
  if (!farm) throw new Error("Gospodăria nu există");
  await farmRepository.setActive(farm, !farm.active);
  revalidatePath("/", "layout");
}

async function updateInvestorApplication__impl(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as FarmApplicationStatus;
  const internalNote = String(formData.get("internalNote") ?? "").slice(0, 2000);
  if (!id || !statuses.includes(status)) throw new Error("Date invalide");
  await investorRepository.update(id, { status, internalNote });
  revalidatePath("/admin", "layout");
}

/* AUD-001: fiecare acțiune lasă un eveniment de audit, în aceeași tranzacție cu modificarea. */
export const updateApplication = auditedAction({ action: "admin.partner.updateApplication", workspace: "admin", resourceType: "partner", fields: ["status", "lotCode", "reason", "decision", "category", "title", "amount", "date", "mode", "received", "choice", "declaredM2", "totalBirds", "startDate", "role", "standing", "kind", "pen", "type", "hours", "how"] }, updateApplication__impl);
export const createFarmFromApplication = auditedAction({ action: "admin.partner.createFarmFromApplication", workspace: "admin", resourceType: "partner", fields: ["status", "lotCode", "reason", "decision", "category", "title", "amount", "date", "mode", "received", "choice", "declaredM2", "totalBirds", "startDate", "role", "standing", "kind", "pen", "type", "hours", "how"] }, createFarmFromApplication__impl);
export const saveFarm = auditedAction({ action: "admin.partner.saveFarm", workspace: "admin", resourceType: "partner", fields: ["status", "lotCode", "reason", "decision", "category", "title", "amount", "date", "mode", "received", "choice", "declaredM2", "totalBirds", "startDate", "role", "standing", "kind", "pen", "type", "hours", "how"] }, saveFarm__impl);
export const toggleFarmActive = auditedAction({ action: "admin.partner.toggleFarmActive", workspace: "admin", resourceType: "partner", fields: ["status", "lotCode", "reason", "decision", "category", "title", "amount", "date", "mode", "received", "choice", "declaredM2", "totalBirds", "startDate", "role", "standing", "kind", "pen", "type", "hours", "how"] }, toggleFarmActive__impl);
export const updateInvestorApplication = auditedAction({ action: "admin.partner.updateInvestorApplication", workspace: "admin", resourceType: "partner", fields: ["status", "lotCode", "reason", "decision", "category", "title", "amount", "date", "mode", "received", "choice", "declaredM2", "totalBirds", "startDate", "role", "standing", "kind", "pen", "type", "hours", "how"] }, updateInvestorApplication__impl);
