import type { FarmDocument, Lot, Preorder } from "./domain";
import type { GrowthEntry } from "./growth-log";

type GrowthEntryLike = Pick<GrowthEntry, "lotCode" | "pen" | "at" | "date" | "note" | "photoId">;
import { clientOrderDocument } from "./ica/document-access.ts";
import { penOrders } from "./order-pens.ts";

/**
 * Telecomanda clientului (PR #62, 01.12.2026): Bază de date ↔ cartonașe ↔ VAMA ↔ telecomandă.
 * Aici e partea pură: ce comandă e selectată, ce poate deschide clientul pentru ea (VAMA pe server folosește
 * exact aceste reguli, la fiecare cerere, inclusiv la acces direct pe adresă) și cartonașele țarcurilor.
 */

export type ClientResource =
  | { kind: "comanda" }
  | { kind: "tarc"; lotCode: string; pen: number }
  | { kind: "gospodarie"; farmSlug: string }
  | { kind: "document"; doc: Pick<FarmDocument, "preorderId" | "category" | "investmentId" | "invoiceKind"> }
  | { kind: "livrare" };

export interface OrderScope {
  order: Pick<Preorder, "id" | "customerUserId" | "status" | "lotCode">;
  lot: Pick<Lot, "code" | "farmSlug"> | null;
  /** Țarcurile comenzii (din umplerea țarcurilor în ordinea precomenzilor). */
  pens: number[];
}

/** VAMA pentru client: utilizatorul, comanda selectată, resursa. Fără comanda proprie nu se deschide nimic. */
export function clientMayOpen(userId: string, scope: OrderScope, res: ClientResource): boolean {
  const { order, lot, pens } = scope;
  if (!userId || order.customerUserId !== userId) return false;
  switch (res.kind) {
    case "comanda":
      return true;
    case "livrare":
      return order.status !== "anulata";
    case "tarc":
      return Boolean(lot && lot.code === res.lotCode && pens.includes(res.pen));
    case "gospodarie":
      return Boolean(lot && lot.farmSlug === res.farmSlug);
    case "document":
      return res.doc.preorderId === order.id && clientOrderDocument(res.doc);
  }
}

/** Comanda afișată: cea cerută (dacă e a clientului), apoi cea ținută minte, apoi cea mai recentă activă. */
export function pickOrder<T extends Pick<Preorder, "number" | "status" | "createdAt">>(orders: T[], wanted?: string | null, remembered?: string | null): T | null {
  const norm = (s?: string | null) => (s ?? "").trim().toUpperCase();
  const byNr = (n: string) => orders.find((o) => o.number.toUpperCase() === n);
  if (norm(wanted) && byNr(norm(wanted))) return byNr(norm(wanted))!;
  if (norm(remembered) && byNr(norm(remembered))) return byNr(norm(remembered))!;
  const sorted = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return sorted.find((o) => o.status !== "anulata" && o.status !== "livrata") ?? sorted[0] ?? null;
}

export interface PenCard {
  lotCode: string;
  pen: number;
  /** Puii comenzii în acest țarc. */
  birds: number;
  /** Ziua de creștere (de la pornirea țarcului) și ciclul. */
  day: number | null;
  cycle: number;
  /** Ultima fotografie din jurnal (țarcul sau tot lotul). */
  photoId: string | null;
  lastUpdate: { date: string; note: string } | null;
}

const dayMs = 86_400_000;
const isoDay = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(now);
const daysBetween = (from: string, to: string) => Math.floor((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from.slice(0, 10)}T12:00:00Z`)) / dayMs);

/** Intrările de jurnal care privesc un țarc: ale țarcului și cele pentru tot lotul. Cele mai noi primele. */
export function penJournal<E extends GrowthEntryLike>(entries: E[], lotCode: string, pen: number): E[] {
  return entries.filter((e) => e.lotCode === lotCode && (e.pen === undefined || e.pen === null || e.pen === pen)).sort((a, b) => b.at.localeCompare(a.at));
}

/** Cartonașele „Unde cresc puii”: câte unul pe țarcul comenzii. */
export function penCards(order: Preorder, lot: Lot, lotOrders: Preorder[], journal: GrowthEntryLike[], cycleDays = 60, now = new Date()): PenCard[] {
  const map = penOrders(lot, lotOrders);
  const cards: PenCard[] = [];
  for (const [pen, list] of [...map.entries()].sort((a, b) => a[0] - b[0])) {
    const mine = list.find((p) => p.number === order.number);
    if (!mine) continue;
    const start = lot.penStarts?.find((s) => s.n === pen)?.date ?? lot.startDate;
    const entries = penJournal(journal, lot.code, pen);
    const photo = entries.find((e) => e.photoId);
    const last = entries[0];
    const day = start ? Math.max(0, daysBetween(start, isoDay(now))) + 1 : null;
    cards.push({
      lotCode: lot.code,
      pen,
      birds: mine.birds,
      day: start && day !== null && day >= 1 ? Math.min(day, cycleDays) : null,
      cycle: cycleDays,
      photoId: photo?.photoId ?? null,
      lastUpdate: last ? { date: last.date, note: last.note } : null,
    });
  }
  return cards;
}
