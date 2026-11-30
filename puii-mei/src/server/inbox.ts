import "server-only";
import { randomUUID } from "node:crypto";
import { type Inbox, type InboxItem, type InboxPriority, hrefFrom, markRead, priorityOf, pushItem } from "@/lib/inbox";
import { site } from "@/lib/site";
import { store } from "@/server/db/store";

/**
 * UI06 · Notification Center, partea de server: livrarea în cutia din aplicație (un document per utilizator, actualizat
 * atomic prin `store.transact`) și destinatarii pe rol. O eroare aici nu oprește operațiunea care a notificat.
 */
const COLLECTION: string = "inbox"; // control.inbox (turn v3); id = id-ul utilizatorului
const key = (userId: string) => userId;
const empty = (userId: string): Inbox => ({ id: key(userId), items: [] });

export async function inboxOf(userId: string): Promise<InboxItem[]> {
  return (await store.get<Inbox>(COLLECTION, key(userId)))?.items ?? [];
}

export async function deliverInApp(userIds: string[], msg: { title: string; body?: string; href?: string; priority?: InboxPriority }) {
  const at = new Date().toISOString();
  const href = msg.href ?? (msg.body ? hrefFrom(msg.body, site.url) : undefined);
  const body = msg.body?.replace(/https?:\/\/\S+/g, "").trim().slice(0, 500) || undefined;
  const item: InboxItem = { id: randomUUID(), at, title: msg.title.slice(0, 200), body, href, priority: priorityOf(msg.title, msg.priority) };
  await Promise.all(
    [...new Set(userIds)].map((uid) =>
      store
        .transact<Inbox, void>(COLLECTION, key(uid), (cur) => ({ patch: { items: pushItem(cur?.items ?? [], item) }, result: undefined }), empty(uid))
        .catch((err) => console.error("[puii-mei] notificarea în aplicație a eșuat", err)),
    ),
  );
}

export async function markInboxRead(userId: string, ids?: string[]) {
  const at = new Date().toISOString();
  await store.transact<Inbox, void>(COLLECTION, key(userId), (cur) => ({ patch: { items: markRead(cur?.items ?? [], at, ids) }, result: undefined }), empty(userId));
}

/** Destinatarii pe rol, fără a extinde drepturile: adminii; gospodarii gospodăriei + managerii comunei ei; clientul comenzii. */
export async function adminIds() {
  const { userRepository } = await import("./repositories/users");
  const { ENV_ADMIN_ID } = await import("./session");
  const db = (await userRepository.list()).filter((u) => u.role === "admin" && u.status === "activ").map((u) => u.id);
  return process.env.ADMIN_USER ? [ENV_ADMIN_ID, ...db] : db;
}

export async function farmIds(farmSlug: string) {
  const [{ userRepository }, { farmRepository }] = await Promise.all([import("./repositories/users"), import("./repositories/catalog")]);
  const [farmUsers, farm, all] = await Promise.all([userRepository.byFarm(farmSlug), farmRepository.bySlug(farmSlug, { includeInactive: true }), userRepository.list()]);
  const commune = farm?.commune?.trim().toLowerCase();
  const managers = commune ? all.filter((u) => u.status === "activ" && u.role.startsWith("manager-") && u.communes?.some((c) => c.trim().toLowerCase() === commune)) : [];
  return [...farmUsers.filter((u) => u.role === "gospodar" && u.status === "activ"), ...managers].map((u) => u.id);
}
