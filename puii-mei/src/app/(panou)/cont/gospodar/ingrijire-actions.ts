"use server";

import { revalidatePath } from "next/cache";
import { careCheckId, isCareTaskKey } from "@/lib/care-program";
import { lotDay } from "@/lib/lots";
import { requireRole } from "@/server/auth";
import { canManageFarm } from "@/server/delivery";
import { careTasksFor, todayRo } from "@/server/care";
import { lotRepository } from "@/server/repositories/catalog";
import { careCheckRepository } from "@/server/repositories/care-checks";
import { auditedAction } from "@/server/audit";

export type CareFormState = { status: "idle" } | { status: "ok"; task: string } | { status: "error"; error: string };

const NOTE_MAX = 500;

/**
 * „Făcut” pe un pas din îngrijirea de azi (mandat #62 7244222987). Observația e opțională și ajunge la managerul local.
 * O confirmare pe lot, zi și pas; nu se modifică ulterior (ca jurnalul). Pașii cu loc în jurnal (mutarea cu GPS, poza)
 * nu se confirmă aici.
 */
async function confirmCareAction__impl(_p: CareFormState, formData: FormData): Promise<CareFormState> {
  const user = await requireRole(["gospodar"]);
  const lot = await lotRepository.byCode(String(formData.get("lotCode") ?? ""), { all: true });
  if (!lot || !canManageFarm(user, lot.farmSlug)) return { status: "error", error: "Neautorizat." };
  const key = String(formData.get("task") ?? "");
  const now = new Date();
  const task = isCareTaskKey(key) ? careTasksFor(lot, Math.max(0, lotDay(lot, now))).find((t) => t.key === key) : undefined;
  if (!task) return { status: "error", error: "Pasul nu e în programul de azi al lotului." };
  if (task.where === "jurnal") return { status: "error", error: "Acest pas se notează în jurnal." };
  const note = String(formData.get("note") ?? "").trim().slice(0, NOTE_MAX);
  const date = todayRo(now);
  await careCheckRepository.confirm({
    id: careCheckId(lot.code, date, task.key),
    lotCode: lot.code,
    farmSlug: lot.farmSlug,
    date,
    task: task.key,
    ...(note ? { note } : {}),
    by: `${user.name} (${user.role})`,
    at: now.toISOString(),
  });
  revalidatePath("/cont/gospodar");
  revalidatePath("/cont/manager");
  return { status: "ok", task: task.key };
}

/* AUD-001: fiecare acțiune lasă un eveniment de audit, în aceeași tranzacție cu modificarea. */
export const confirmCareAction = auditedAction({ action: "household.ingrijire.confirm", workspace: "household", resourceType: "ingrijire", fields: ["lotCode", "task", "note"] }, confirmCareAction__impl);
