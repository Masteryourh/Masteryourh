"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth";
import { handoverParcel } from "@/server/delivery";
import { parcelRepository, photoRepository } from "@/server/repositories/delivery";
import { auditNote, auditedAction } from "@/server/audit";

const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;

/** Triple QR · predarea din gospodărie: fotografia coletului închis + confirmarea gospodarului (UI11). */
async function handoverAction__impl(formData: FormData) {
  const user = await requireRole(["gospodar"]);
  const id = String(formData.get("id") ?? "");
  const token = String(formData.get("t") ?? "");
  const back = (q: string) => `/cont/gospodar/colet/${encodeURIComponent(id)}?t=${encodeURIComponent(token)}&${q}`;
  const parcel = await parcelRepository.byId(id);
  if (!parcel) redirect("/cont/gospodar?eroareEticheta=Coletul%20nu%20exist%C4%83#livrari");
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) redirect(back(`eroare=${encodeURIComponent("Fotografiază coletul închis.")}`));
  if (!file.type.startsWith("image/") || file.size > MAX_PHOTO_BYTES) redirect(back(`eroare=${encodeURIComponent("Fotografia trebuie să fie o imagine de cel mult 1,5 MB.")}`));
  try {
    const photoId = await photoRepository.save(file, `parcel:${parcel.id}`);
    await handoverParcel(parcel, token, user, { photoId, note: String(formData.get("note") ?? "").trim().slice(0, 300) || undefined });
  } catch (e) {
    redirect(back(`eroare=${encodeURIComponent((e as Error).message)}`));
  }
  auditNote({ resourceId: parcel.id, householdId: parcel.farmSlug, changes: { canal: "QR Gospodar (etichetă)", colet: parcel.preorderNumber, fotografie: "da" } });
  revalidatePath("/cont/gospodar", "layout");
  revalidatePath("/admin", "layout");
  redirect(back("predat=1"));
}

export const handoverAction = auditedAction({ action: "household.livrari.handover", workspace: "household", resourceType: "colet", fields: [] }, handoverAction__impl);
