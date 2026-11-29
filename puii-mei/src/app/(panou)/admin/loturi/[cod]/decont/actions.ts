"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/auth";
import { auditedAction } from "@/server/audit";
import { recordWeighing, saveFundingPlan, setParcelWeight, settleLot } from "@/server/settlement";
import { lotRepository } from "@/server/repositories/catalog";
import { REPAYMENT_MAX, REPAYMENT_MIN } from "@/lib/economy-v2";

const num = (f: FormData, k: string) => Number(String(f.get(k) ?? "").replace(/\s/g, "").replace(",", "."));
const back = (code: string, q: string) => `/admin/loturi/${encodeURIComponent(code)}/decont?${q}`;
const fail = (code: string, msg: string): never => redirect(back(code, `eroare=${encodeURIComponent(msg)}`));

async function weighLotAction__impl(formData: FormData) {
  const admin = await requireAdmin();
  const code = String(formData.get("lotCode") ?? "");
  const kg = num(formData, "carcassKg");
  if (!(kg >= 0 && kg <= 100_000)) fail(code, "Greutatea carcaselor trebuie să fie între 0 și 100.000 kg.");
  await recordWeighing(code, kg, `${admin.name} (admin)`);
  revalidatePath(back(code, ""));
  redirect(back(code, "salvat=cantarire"));
}

async function weighParcelAction__impl(formData: FormData) {
  const admin = await requireAdmin();
  const code = String(formData.get("lotCode") ?? "");
  const kg = num(formData, "kg");
  if (!(kg > 0 && kg <= 5_000)) fail(code, "Greutatea coletului trebuie să fie între 0 și 5.000 kg.");
  try {
    await setParcelWeight(String(formData.get("parcelId") ?? ""), kg, `${admin.name} (admin)`);
  } catch (e) {
    fail(code, (e as Error).message);
  }
  redirect(back(code, "salvat=colet"));
}

async function settleLotAction__impl(formData: FormData) {
  const admin = await requireAdmin();
  const code = String(formData.get("lotCode") ?? "");
  const r = await settleLot(code, `${admin.name} (admin)`);
  redirect(back(code, `decontate=${r.settled.length}&blocate=${r.blocked.length}`));
}

async function savePlanAction__impl(formData: FormData) {
  const admin = await requireAdmin();
  const code = String(formData.get("lotCode") ?? "");
  const lot = await lotRepository.byCode(code, { all: true });
  if (!lot) fail(code, "Lot inexistent");
  const rate = num(formData, "repaymentLeiPerKg");
  const principal = num(formData, "principalLei");
  const remuneration = num(formData, "remunerationLei");
  if (!(rate >= REPAYMENT_MIN && rate <= REPAYMENT_MAX)) fail(code, `Rata de rambursare: între ${REPAYMENT_MIN} și ${REPAYMENT_MAX} lei/kg.`);
  if (!(principal >= 0) || !(remuneration >= 0)) fail(code, "Soldurile nu pot fi negative.");
  await saveFundingPlan(lot!.farmSlug, { repaymentLeiPerKg: rate, principalLei: principal, remunerationLei: remuneration }, `${admin.name} (admin)`);
  redirect(back(code, "salvat=plan"));
}

const meta = (action: string, fields: string[]) => ({ action: `admin.decont.${action}`, workspace: "admin" as const, resourceType: "decont", fields });
export const weighLotAction = auditedAction(meta("weighLot", ["lotCode", "carcassKg"]), weighLotAction__impl);
export const weighParcelAction = auditedAction(meta("weighParcel", ["lotCode", "parcelId", "kg"]), weighParcelAction__impl);
export const settleLotAction = auditedAction(meta("settleLot", ["lotCode"]), settleLotAction__impl);
export const savePlanAction = auditedAction(meta("savePlan", ["lotCode", "repaymentLeiPerKg"]), savePlanAction__impl);
