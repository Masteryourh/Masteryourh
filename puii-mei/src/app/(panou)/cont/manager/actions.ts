"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth";
import { farmsInScope } from "@/server/territory";
import { landRepository } from "@/server/repositories/land";
import { notifyAdmins } from "@/server/notifications";
import { applyFunding } from "@/server/funding-state";
import { advance, fundingLabels, newFunding } from "@/lib/funding";
import { site } from "@/lib/site";
import { communesFor } from "@/server/territory";
import { applicationRepository } from "@/server/repositories/applications";
import { auditNote, auditedAction } from "@/server/audit";

/**
 * Validările managerului local, în teren, doar pentru gospodăriile din teritoriul lui (scope verificat pe server).
 * Managerul propune / constată; confirmările finale (suprafața, activarea) rămân la admin.
 */
const t = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const page = (slug: string, q: string) => `/cont/manager/gospodarii/${encodeURIComponent(slug)}?${q}`;

async function inScope(slug: string) {
  const user = await requireRole(["manager-local", "manager-zonal"]);
  if (!(await farmsInScope(user)).some((f) => f.slug === slug)) throw new Error("Neautorizat");
  return user;
}

/** Măsurătoarea din teren a suprafeței declarate de gospodar; adminul o confirmă apoi în Regim. */
async function measureLandAction__impl(formData: FormData) {
  const slug = t(formData, "farmSlug");
  const user = await inScope(slug);
  const m2 = Math.round(Number(t(formData, "fieldM2").replace(",", ".")));
  if (!(m2 >= 50 && m2 <= 1_000_000)) redirect(page(slug, `eroare=${encodeURIComponent("Scrie suprafața măsurată în m² (ex. 900).")}`));
  const land = (await landRepository.bySlug(slug)) ?? { id: slug };
  const by = `${user.name} (${user.role})`;
  await landRepository.save({ ...land, id: slug, fieldM2: m2, fieldAt: new Date().toISOString(), fieldBy: by, fieldNote: t(formData, "note") || undefined });
  auditNote({ resourceId: slug, householdId: slug, changes: { canal: "panoul managerului local (vizită în teren)", masuratM2: m2, declaratM2: land.declaredM2 ?? null } });
  await notifyAdmins(`Suprafață măsurată în teren: ${slug}`, `${by} a măsurat ${m2} m² (declarat: ${land.declaredM2 ?? "—"} m²). De confirmat:\n${site.url}/admin/gospodarii/${slug}/regim#teren`);
  revalidatePath("/cont/manager", "layout");
  revalidatePath("/admin", "layout");
  redirect(page(slug, "salvat=teren"));
}

/** Implementarea modernizării: managerul local o pornește (după 100% finanțat) și o predă la verificare finală. */
async function advanceFundingAction__impl(formData: FormData) {
  const slug = t(formData, "farmSlug");
  const user = await inScope(slug);
  const by = `${user.name} (${user.role})`;
  let next = "";
  const error = await applyFunding(slug, by, "Modernizare: pas în teren", (f) => {
    if (!f) return { ok: false, f: newFunding(slug, 0, 0), error: "Gospodăria nu are program de modernizare." };
    if (f.status !== "finantat" && f.status !== "implementare") return { ok: false, f, error: `Din „${fundingLabels[f.status]}” nu se avansează din teren.` };
    const r = advance(f);
    if (r.ok) next = fundingLabels[r.f.status];
    return r;
  }, t(formData, "note"));
  if (error) redirect(page(slug, `eroare=${encodeURIComponent(error)}`));
  auditNote({ resourceId: slug, householdId: slug, changes: { canal: "panoul managerului local", finantare: next } });
  if (next === fundingLabels.verificare) await notifyAdmins(`Modernizare gata de activare: ${slug}`, `${by} a verificat lucrările în teren.\n${site.url}/admin/gospodarii/${slug}/regim#finantare`);
  revalidatePath("/cont/manager", "layout");
  revalidatePath("/admin", "layout");
  redirect(page(slug, "salvat=finantare"));
}

/** Cererile noi de gospodărie din comuna managerului: vizită de evaluare și recomandare către admin. */
async function reviewApplicationAction__impl(formData: FormData) {
  const user = await requireRole(["manager-local", "manager-zonal"]);
  const app = await applicationRepository.byId(t(formData, "id"));
  const communes = new Set((await communesFor(user)).map((c) => c.toLowerCase()));
  if (!app || !communes.has(app.village.trim().toLowerCase())) throw new Error("Neautorizat");
  if (app.farmSlug || app.status === "aprobata" || app.status === "respinsa") redirect("/cont/manager/cereri?eroare=decisa");
  const recommend = t(formData, "decision") === "recomand";
  const note = t(formData, "note").slice(0, 1000);
  if (note.length < 3) redirect(`/cont/manager/cereri?eroare=${encodeURIComponent("Scrie ce ai constatat la vizită.")}`);
  const by = `${user.name} (${user.role})`;
  await applicationRepository.update(app.id, { status: "in-evaluare", managerReview: { recommend, note, by, at: new Date().toISOString() } });
  auditNote({ resourceId: app.id, changes: { canal: "panoul managerului local (vizită de evaluare)", recomandare: recommend ? "recomand aprobarea" : "nu recomand" } });
  await notifyAdmins(`Cerere evaluată în teren: ${app.farmName || app.name}`, `${by}: ${recommend ? "recomandă aprobarea" : "nu recomandă"}. ${note}\n${site.url}/admin/parteneri`);
  revalidatePath("/cont/manager", "layout");
  revalidatePath("/admin", "layout");
  redirect("/cont/manager/cereri?salvat=1");
}

export const reviewApplicationAction = auditedAction({ action: "manager.cereri.review", workspace: "manager", resourceType: "cerere-gospodarie", fields: ["decision"] }, reviewApplicationAction__impl);
export const measureLandAction = auditedAction({ action: "manager.teren.measure", workspace: "manager", resourceType: "teren", fields: ["fieldM2"] }, measureLandAction__impl);
export const advanceFundingAction = auditedAction({ action: "manager.finantare.advance", workspace: "manager", resourceType: "finantare", fields: [] }, advanceFundingAction__impl);
