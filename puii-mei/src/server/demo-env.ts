import "server-only";
import { demoActive } from "@/lib/demo-guard";
import { randomUUID } from "node:crypto";
import type { User, UserRole } from "@/lib/domain";
import { estimatePrice } from "@/lib/pricing";
import { farmRepository, lotRepository, zoneRepository } from "@/server/repositories/catalog";
import { preorderRepository } from "@/server/repositories/preorders";
import { investmentRepository } from "@/server/repositories/documents";
import { newSetupLink, userRepository } from "@/server/repositories/users";
import { store } from "@/server/db/store";
import { releaseSeats, reserveSeats } from "@/server/seats";
import { TABLES } from "@/lib/ica/turn/spec";

/**
 * Mediul DEMO (mandat fondator 30.11.2026, #62 comentariul 7265032314): conturi sintetice individuale, sesiuni și
 * permisiuni REALE pe server, date fictive interconectate, comutare de perspectivă doar în DEMO, reset confirmat.
 *
 * Pornire: (a) comutatorul din MASTER, pe baza actuală, după confirmarea fondatorului că datele sunt fictive
 *  (decizia din 30.11.2026), oriunde, inclusiv în producție; sau (b) `DEMO_MODE=1` într-un mediu ne-producție,
 *  unde baza trebuie să nu aibă conturi / comenzi reale (`DEMO_ALLOW_NONEMPTY=1` doar în CI).
 * În DEMO, e-mailurile și SMS-urile nu pleacă (email.ts / sms.ts); plăți reale nu există în aplicație.
 */
/**
 * Decizia fondatorului (30.11.2026, 11:25): azi toate datele sunt fictive, deci DEMO rulează pe baza actuală, inclusiv
 * în producție, pornit din MASTER (comutator salvat în `settings`, auditat). La lansare: se șterg datele și se oprește.
 */
const FLAG_ID: string = "mediu-demo"; // id în colecția settings, nu colecție
export interface DemoFlag { id: string; active: boolean; at: string; by: string; note: string }

export async function demoFlag(): Promise<DemoFlag | null> {
  return store.get<DemoFlag>("settings", FLAG_ID).catch(() => null);
}

export async function setDemoFlag(active: boolean, by: string) {
  const rec = { active, at: new Date().toISOString(), by, note: active ? "fondatorul: datele actuale sunt fictive (30.11.2026)" : "DEMO oprit" };
  if (await store.get("settings", FLAG_ID)) await store.update<DemoFlag>("settings", FLAG_ID, rec);
  else await store.append<DemoFlag>("settings", { id: FLAG_ID, ...rec });
}

/** DEMO activ: variabila `DEMO_MODE=1` (în afara producției) SAU comutatorul din MASTER (oriunde). */
export async function demoMode(): Promise<boolean> {
  if (demoActive(process.env)) return true;
  return (await demoFlag())?.active === true;
}

export const DEMO_TAG: string = "mediu-demo"; // marcaj, nu colecție

/** Verifică baza: dacă vede date reale, refuză (nu rulăm DEMO peste producție sau peste o copie a ei). */
export async function demoDbCheck(): Promise<{ ok: boolean; reason?: string }> {
  if (!(await demoMode())) return { ok: false, reason: "mediul DEMO e oprit" };
  // Pornit din MASTER pe baza actuală: fondatorul a confirmat că toate datele sunt fictive (auditat la activare).
  if ((await demoFlag())?.active || process.env.DEMO_ALLOW_NONEMPTY === "1") return { ok: true };
  const users = await userRepository.list();
  const real = users.filter((u) => !u.demo);
  if (real.length) return { ok: false, reason: `baza conține ${real.length} conturi reale: nu e o bază DEMO` };
  const orders = await preorderRepository.list();
  const realOrders = orders.filter((o) => !o._temp);
  if (realOrders.length) return { ok: false, reason: `baza conține ${realOrders.length} comenzi reale: nu e o bază DEMO` };
  return { ok: true };
}

/** Perspectivele DEMO: roluri reale din aplicație (as-built), cu adresa exactă a fiecăruia. */
export const DEMO_ACCOUNTS: { username: string; name: string; role: UserRole; home: string; communes?: string[]; farmIndex?: number }[] = [
  { username: "demo-admin", name: "Administrator DEMO", role: "admin", home: "/admin" },
  { username: "demo-zonal", name: "Manager zonal DEMO", role: "manager-zonal", home: "/cont/manager", communes: ["Demo Nord", "Demo Sud"] },
  { username: "demo-local", name: "Manager local DEMO", role: "manager-local", home: "/cont/manager", communes: ["Demo Nord"] },
  { username: "demo-gospodar-1", name: "Gospodar DEMO 1", role: "gospodar", home: "/cont/gospodar", farmIndex: 0 },
  { username: "demo-gospodar-2", name: "Gospodar DEMO 2", role: "gospodar", home: "/cont/gospodar", farmIndex: 1 },
  { username: "demo-gospodar-3", name: "Gospodar DEMO 3", role: "gospodar", home: "/cont/gospodar", farmIndex: 2 },
  { username: "demo-client-1", name: "Client DEMO 1", role: "client", home: "/cont/client" },
  { username: "demo-client-2", name: "Client DEMO 2", role: "client", home: "/cont/client" },
  { username: "demo-investitor", name: "Investitor DEMO", role: "investitor", home: "/cont/investitor" },
];

export const homeOf = (u: Pick<User, "role">) => (u.role === "admin" ? "/admin" : u.role === "gospodar" ? "/cont/gospodar" : u.role === "investitor" ? "/cont/investitor" : u.role === "client" ? "/cont/client" : "/cont/manager");

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Creează (idempotent) conturile și datele fictive interconectate. Conturile pornesc fără parolă (activare cu link). */
export async function seedDemo(): Promise<{ created: string[]; skipped: string[] }> {
  const check = await demoDbCheck();
  if (!check.ok) throw new Error(`DEMO refuzat: ${check.reason}`);
  const created: string[] = [], skipped: string[] = [];
  // Gospodării DEMO proprii (nu modificăm gospodăriile catalogului): 3, în comunele fictive „Demo Nord” / „Demo Sud”.
  const all = await farmRepository.listAll();
  const farms = [];
  for (const [i, name] of ["Gospodăria DEMO Nord 1", "Gospodăria DEMO Nord 2", "Gospodăria DEMO Sud"].entries()) {
    const found = all.find((f) => f.name === name);
    farms.push(found ?? (await farmRepository.create({
      name, owner: `Familia DEMO ${i + 1}`, village: i < 2 ? "Demo Nord" : "Demo Sud", county: "Suceava", commune: i < 2 ? "Demo Nord" : "Demo Sud",
      capacityPerLot: 120, shortDescription: "Gospodărie fictivă pentru mediul DEMO.", description: "Date fictive, fără legătură cu persoane reale.",
      practices: ["3 unități × 40 pui", "țarc mutat zilnic vara"], veterinaryRegistration: "DEMO-0000",
    })));
  }

  const users = new Map<string, User>();
  for (const a of DEMO_ACCOUNTS) {
    const existing = await userRepository.byUsername(a.username);
    if (existing) { users.set(a.username, existing); skipped.push(a.username); continue; }
    const u = await userRepository.create({ email: `${a.username}@demo.invalid`, name: a.name, phone: "", role: a.role, farmSlug: a.farmIndex !== undefined ? farms[a.farmIndex].slug : undefined });
    const patched = await userRepository.update(u.id, { username: a.username, demo: true, _temp: DEMO_TAG, communes: a.communes, ...newSetupLink(), status: "invitat" } as Partial<User>);
    users.set(a.username, (patched ?? u) as User);
    created.push(a.username);
  }

  // Loturi: unul în creștere (ziua ~32), unul cu precomenzi deschise; câte 3 unități × 40 pui.
  const lots = await lotRepository.byFarms(farms.map((f) => f.slug), { all: true });
  if (!lots.some((l) => l.notes?.includes(DEMO_TAG))) {
    const now = Date.now();
    const growing = await lotRepository.create({ farmSlug: farms[0].slug, breed: "Pui de carne (DEMO)", startDate: iso(new Date(now - 32 * 86400_000)), growthDays: 60, totalBirds: 120, feed: "Furaj DEMO", processor: "Procesare în gospodărie (DEMO)", notes: `${DEMO_TAG}: lot fictiv`, pens: 3, season: "vara" }, "demo", false);
    const open = await lotRepository.create({ farmSlug: farms[1].slug, breed: "Pui de carne (DEMO)", startDate: iso(new Date(now + 10 * 86400_000)), growthDays: 60, totalBirds: 120, feed: "Furaj DEMO", processor: "Procesare în gospodărie (DEMO)", notes: `${DEMO_TAG}: lot fictiv`, pens: 3, season: "iarna" }, "demo", false);
    const zone = (await zoneRepository.listActive())[0];
    const orders: [string, string, number][] = [["demo-client-1", growing.code, 6], ["demo-client-2", growing.code, 10], ["demo-client-1", open.code, 4]];
    for (const [client, lotCode, birds] of orders) {
      const c = users.get(client)!;
      const p = await preorderRepository.create({
        customer: { name: c.name, phone: "0700 000 000", email: c.email }, birds, lotCode, zoneId: zone?.id ?? "ridicare-personala",
        address: "Adresă fictivă DEMO", notes: DEMO_TAG, estimate: estimatePrice(birds, zone), marketingConsent: false, customerUserId: c.id, _temp: DEMO_TAG,
      } as Parameters<typeof preorderRepository.create>[0]);
      // Locurile se rezervă prin registrul real de locuri (fără suprarezervare), ca la o comandă adevărată.
      if (await reserveSeats(lotCode, p.id, birds)) await preorderRepository.update(p.id, { status: lotCode === growing.code ? "alocata-lot" : "confirmata" });
    }
    created.push(`loturi ${growing.code}, ${open.code}`, "3 precomenzi");
  } else skipped.push("loturi / precomenzi");

  const inv = users.get("demo-investitor")!;
  if (!(await investmentRepository.byInvestor(inv.id)).length) {
    const today = iso(new Date());
    await investmentRepository.create({
      investorId: inv.id, title: `Țarcuri mobile și adăpost – ${farms[0].name} (DEMO)`, description: "Investiție fictivă pentru testarea perspectivei investitorului.",
      amount: 10000, date: today, status: "activa", farmSlug: farms[0].slug, terms: "Rambursare 5 lei/kg livrat (scenariu DEMO, nu contract)",
      events: [{ at: new Date().toISOString(), date: today, title: "Contract DEMO semnat", text: "Eveniment fictiv.", by: "DEMO" }],
      repayment: { payments: [] }, createdBy: "DEMO",
    });
    created.push("1 investiție");
  } else skipped.push("investiție");
  return { created, skipped };
}

/** Conturile DEMO existente (fără date sensibile). */
export async function demoUsers() {
  return (await userRepository.list()).filter((u) => u.demo && DEMO_ACCOUNTS.some((a) => a.username === u.username));
}

/** Link de activare nou (o singură dată pe ecran): contul își alege parola; nu se scrie nicăieri altundeva. */
export async function newActivation(userId: string) {
  const u = await userRepository.byId(userId);
  if (!u?.demo) throw new Error("doar conturile DEMO");
  const link = newSetupLink();
  await userRepository.update(u.id, link);
  return link.setupToken;
}

/** Șterge înregistrările care atârnă (prin cheile străine ale turnului ICA) de `ids` din `table`. */
async function removeDependents(table: string, ids: Set<string>) {
  for (const spec of TABLES) {
    if (spec.table === table) continue;
    const byId = spec.idRef === table;
    const col = spec.cols.find((c) => c.ref === table);
    if (!byId && !col) continue;
    const rows = await store.list<Record<string, unknown> & { id: string }>(spec.collection);
    const hit = rows.filter((r) => (byId && ids.has(r.id)) || (col && ids.has(String(r[col.key] ?? "")))).map((r) => r.id);
    if (hit.length) await store.remove(spec.collection, hit);
  }
}

/** Reset DEMO: șterge datele fictive (comenzi, loturi DEMO, investiții) și dezactivează sesiunile; conturile rămân. */
export async function resetDemo() {
  const check = await demoDbCheck();
  if (!check.ok) throw new Error(`DEMO refuzat: ${check.reason}`);
  const orders = (await preorderRepository.list()).filter((o) => o._temp === DEMO_TAG);
  const lots = (await lotRepository.list({ all: true })).filter((l) => l.notes?.includes(DEMO_TAG));
  const users = await demoUsers();
  const invs = (await investmentRepository.list()).filter((i) => users.some((u) => u.id === i.investorId));
  for (const o of orders) if (o.lotCode) await releaseSeats(o.lotCode, o.id);
  if (orders.length) {
    await removeDependents("comert.preorders", new Set(orders.map((o) => o.id)));
    await store.remove("preorders", orders.map((o) => o.id));
  }
  if (lots.length) {
    await removeDependents("productie.lots", new Set(lots.map((l) => l.code)));
    await store.remove("lots", lots.map((l) => l.code));
  }
  if (invs.length) await store.remove("investments", invs.map((i) => i.id));
  for (const u of users) await userRepository.update(u.id, { sessionVersion: (u.sessionVersion ?? 1) + 1 });
  return { orders: orders.length, lots: lots.length, investments: invs.length, id: randomUUID() };
}
