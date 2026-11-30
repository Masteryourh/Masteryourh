/**
 * UI06 · Notification Center: cutia de notificări din aplicație a unui utilizator (pe lângă e-mail / SMS). Proiecție a
 * evenimentelor (aceleași mesaje ca în outbox), ținută ca un singur document pe utilizator (`read-models/inbox:<id>`),
 * plafonată la INBOX_CAP: citirea e O(1), fără tabel nou. Fără date personale ale altor persoane în titluri.
 */
export const INBOX_CAP = 200;

export type InboxPriority = "normala" | "ridicata";

export interface InboxItem {
  id: string;
  at: string;
  title: string;
  body?: string;
  /** Legătura contextuală (cale internă, ex. /admin/parteneri). */
  href?: string;
  priority: InboxPriority;
  readAt?: string;
}

export interface Inbox {
  id: string;
  items: InboxItem[];
}

const URGENT = /excepți|refuz|blocat|suspend|eroare|problem|întârzi|expir/i;

/** Prioritatea, din titlu, când apelantul nu o dă: excepțiile și refuzurile sunt „ridicată”. */
export function priorityOf(title: string, explicit?: InboxPriority): InboxPriority {
  return explicit ?? (URGENT.test(title) ? "ridicata" : "normala");
}

/** Prima cale internă dintr-un text (linkurile din mesaje sunt absolute, cu domeniul site-ului). */
export function hrefFrom(text: string, siteUrl: string): string | undefined {
  const m = text.match(/https?:\/\/[^\s)]+/);
  if (!m) return undefined;
  try {
    const u = new URL(m[0]);
    const base = new URL(siteUrl);
    return u.host === base.host ? `${u.pathname}${u.search}${u.hash}` : undefined;
  } catch {
    return undefined;
  }
}

export function pushItem(items: InboxItem[], item: InboxItem, cap = INBOX_CAP): InboxItem[] {
  return [item, ...items.filter((i) => i.id !== item.id)].slice(0, cap);
}

export function markRead(items: InboxItem[], at: string, ids?: string[]): InboxItem[] {
  return items.map((i) => (!i.readAt && (!ids || ids.includes(i.id)) ? { ...i, readAt: at } : i));
}

export const unreadCount = (items: InboxItem[]) => items.filter((i) => !i.readAt).length;
