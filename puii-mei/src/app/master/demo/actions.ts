"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auditNote, auditedAction } from "@/server/audit";
import { demoDbCheck, demoMode, homeOf, newActivation, resetDemo, seedDemo, setDemoFlag } from "@/server/demo-env";
import { getCurrentUser, startSession, ENV_ADMIN_ID, envAdmin } from "@/server/session";
import { decodeSession, encodeSession } from "@/server/session-token";
import { userRepository } from "@/server/repositories/users";
import { wipeDatabase } from "@/server/wipe";

/**
 * Acțiunile mediului DEMO. Toate cer `demoMode()` (variabila sau comutatorul din MASTER) și un administrator autentificat;
 * comutarea de perspectivă pornește o sesiune REALĂ pe contul DEMO țintă (permisiunile se verifică pe server, ca
 * pentru orice utilizator), iar sesiunea administratorului se păstrează semnată, ca să se poată reveni. Totul se auditează.
 */
const ACTOR_COOKIE = "puii_demo_actor";

async function requireDemoAdmin() {
  if (!(await demoMode())) throw new Error("Neautorizat: mediul DEMO e oprit.");
  const u = await getCurrentUser();
  if (!u || u.role !== "admin") throw new Error("Neautorizat: doar administratorul DEMO.");
  return u;
}

async function initDemo__impl() {
  await requireDemoAdmin();
  const r = await seedDemo();
  auditNote({ changes: { creat: r.created.join(", "), existent: r.skipped.join(", ") } });
  redirect("/master/demo?init=1");
}

async function resetDemo__impl(formData: FormData) {
  await requireDemoAdmin();
  if (formData.get("confirm") !== "RESET DEMO") redirect("/master/demo?eroare=confirmare");
  const r = await resetDemo();
  auditNote({ changes: { comenzi: r.orders, loturi: r.lots, investitii: r.investments } });
  redirect("/master/demo?reset=1");
}

async function switchPerspective__impl(formData: FormData) {
  const admin = await requireDemoAdmin();
  const target = await userRepository.byId(String(formData.get("userId") ?? ""));
  if (!target?.demo) throw new Error("Neautorizat: doar conturile DEMO.");
  if ((await demoDbCheck()).ok !== true) throw new Error("Neautorizat: baza nu e DEMO.");
  const jar = await cookies();
  const exp = Math.floor(Date.now() / 1000) + 8 * 3600;
  jar.set(ACTOR_COOKIE, encodeSession({ uid: admin.id, role: "admin", v: admin.sessionVersion, exp }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 8 * 3600 });
  // Contul DEMO e activat pentru perspectivă (fără parolă: intră doar prin comutator sau prin linkul de activare).
  if (target.status !== "activ") await userRepository.update(target.id, { status: "activ" });
  await startSession({ ...target, status: "activ" });
  auditNote({ resourceId: target.id, changes: { perspectiva: target.role, cont: target.username ?? target.id, actor: admin.id } });
  redirect(homeOf(target));
}

async function backToMaster__impl() {
  if (!(await demoMode())) throw new Error("Neautorizat: mediul DEMO e oprit.");
  const jar = await cookies();
  const p = decodeSession(jar.get(ACTOR_COOKIE)?.value);
  if (!p || p.role !== "admin") throw new Error("Neautorizat: nu există o sesiune de administrator de restaurat.");
  const admin = p.uid === ENV_ADMIN_ID ? envAdmin() : await userRepository.byId(p.uid);
  if (!admin || admin.role !== "admin" || admin.status !== "activ" || admin.sessionVersion !== p.v) throw new Error("Neautorizat: sesiunea administratorului a expirat.");
  await startSession(admin);
  jar.delete(ACTOR_COOKIE);
  auditNote({ changes: { revenire: "MASTER" } });
  redirect("/master/demo");
}

export type ActivationState = { status: "idle" } | { status: "done"; token: string; user: string } | { status: "error"; error: string };

/** Link de activare nou: întors O SINGURĂ DATĂ în răspunsul acțiunii (nu în URL, cookie sau loguri). */
async function activationLink__impl(_prev: ActivationState, formData: FormData): Promise<ActivationState> {
  await requireDemoAdmin();
  const userId = String(formData.get("userId") ?? "");
  const token = await newActivation(userId);
  auditNote({ resourceId: userId, changes: { activare: "link nou (afișat o singură dată)" } });
  return { status: "done", token, user: String(formData.get("username") ?? "") };
}

/** Pornește DEMO pe baza actuală (decizia fondatorului: datele de azi sunt fictive). Doar admin, cu confirmare scrisă. */
async function enableDemo__impl(formData: FormData) {
  const u = await getCurrentUser();
  if (!u || u.role !== "admin") throw new Error("Neautorizat: doar administratorul.");
  if (formData.get("confirm") !== "ACTIVEZ DEMO") redirect("/master/demo?eroare=activare");
  await setDemoFlag(true, u.id);
  auditNote({ changes: { demo: "activat pe baza actuală", atestare: "datele actuale sunt fictive" } });
  redirect("/master/demo?activat=1");
}

/** Oprește DEMO (de ex. la lansare, după ștergerea datelor). Conturile DEMO nu mai pot fi folosite. */
async function disableDemo__impl(formData: FormData) {
  const u = await getCurrentUser();
  if (!u || u.role !== "admin") throw new Error("Neautorizat: doar administratorul.");
  if (formData.get("confirm") !== "OPRESC DEMO") redirect("/master/demo?eroare=oprire");
  await setDemoFlag(false, u.id);
  auditNote({ changes: { demo: "oprit" } });
  redirect("/master/demo?oprit=1");
}

/**
 * Golește baza (decizia fondatorului, 30.11.2026: toate datele sunt fictive), înaintea circuitului-pilot.
 * Doar cu DEMO activ, doar admin, cu confirmare scrisă. Rămân configurația, administratorii și jurnalul de audit.
 */
async function wipe__impl(formData: FormData) {
  await requireDemoAdmin();
  if (formData.get("confirm") !== "GOLESC BAZA") redirect("/master/demo?eroare=golire");
  const removed = await wipeDatabase();
  const total = Object.values(removed).reduce((s, n) => s + n, 0);
  auditNote({ changes: { golire: `${total} înregistrări`, ...removed } });
  redirect(`/master/demo?golit=${total}`);
}

const meta = (action: string) => ({ action: `master.demo.${action}`, workspace: "admin" as const, resourceType: "demo", fields: ["userId"] });
export const initDemo = auditedAction(meta("init"), initDemo__impl);
export const resetDemoAction = auditedAction(meta("reset"), resetDemo__impl);
export const switchPerspective = auditedAction(meta("perspectiva"), switchPerspective__impl);
export const backToMaster = auditedAction(meta("revenire"), backToMaster__impl);
export const activationLink = auditedAction(meta("activare"), activationLink__impl);
export const enableDemo = auditedAction(meta("pornire"), enableDemo__impl);
export const disableDemo = auditedAction(meta("oprire"), disableDemo__impl);
export const wipeAction = auditedAction(meta("golire"), wipe__impl);
