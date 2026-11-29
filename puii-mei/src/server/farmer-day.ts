import "server-only";
import type { Lot } from "@/lib/domain";
import { farmerToday } from "@/lib/farmer-today";
import { growthAlerts } from "@/lib/growth-log";
import { expiringDocuments } from "@/lib/document-expiry";
import { lotDay, lotStatus } from "@/lib/lots";
import { lotRepository } from "./repositories/catalog";
import { preorderRepository } from "./repositories/preorders";
import { parcelRepository, tourRepository } from "./repositories/delivery";
import { farmPaymentRepository } from "./repositories/farm-payments";
import { documentRepository } from "./repositories/documents";
import { growthLogRepository } from "./repositories/growth-log";

/** Ziua de azi în calendarul din România (AAAA-LL-ZZ). */
const todayRo = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(now);

type DayOpts = { q?: string; now?: Date; lots?: Lot[] };

/**
 * „De făcut azi” pentru o gospodărie: o singură sursă pentru panoul gospodarului și pentru rezumatul de dimineață.
 * Doar citiri, prin indexuri (lotul, gospodăria); `q` păstrează gospodăria aleasă când adminul previzualizează.
 */
export async function farmerDayItems(farmSlug: string, opts: DayOpts = {}) {
  return (await farmerDayBatch([farmSlug], opts)).get(farmSlug) ?? [];
}

/**
 * „De făcut azi” pentru mai multe gospodării, cu un număr constant de citiri (ICA pas 1: fără N+1 la manager).
 * Fiecare colecție se citește o singură dată, prin index, pentru toate gospodăriile; calculul rămâne per gospodărie.
 */
export async function farmerDayBatch(farmSlugs: string[], { q = "", now = new Date(), lots: known }: DayOpts = {}) {
  const result = new Map<string, ReturnType<typeof farmerToday>>();
  if (!farmSlugs.length) return result;
  // `lots`: loturile deja citite de apelant (toate, inclusiv neaprobate), ca să nu se recitească.
  const wanted = new Set(farmSlugs);
  const allLots = known ? known.filter((l) => wanted.has(l.farmSlug)) : await lotRepository.byFarms(farmSlugs, { all: true });
  const [preorders, parcels, tours, payments, docs, journal] = await Promise.all([
    preorderRepository.byLots(allLots.map((l) => l.code)),
    parcelRepository.byFarm(farmSlugs),
    tourRepository.byFarm(farmSlugs),
    farmPaymentRepository.existing(farmSlugs),
    documentRepository.byFarm(farmSlugs),
    growthLogRepository.byFarm(farmSlugs),
  ]);
  const today = todayRo(now);
  for (const farmSlug of farmSlugs) {
    const lots = allLots.filter((l) => l.farmSlug === farmSlug);
    const lotCodes = new Set(lots.map((l) => l.code));
    const orders = preorders.filter((p) => p.lotCode && lotCodes.has(p.lotCode) && p.status !== "anulata");
    const orderIds = new Set(orders.map((p) => p.id));
    const farmTours = tours.filter((t) => t.farmSlug === farmSlug);
    const activeTourIds = new Set(farmTours.filter((t) => t.status !== "anulata").map((t) => t.id));
    const ready = parcels.filter((x) => x.farmSlug === farmSlug && !x.delivered && (!x.tourId || !activeTourIds.has(x.tourId)) && orderIds.has(x.id));
    const approved = lots.filter((l) => !l.approval || l.approval.status === "aprobat");
    const growing = approved.filter((l) => lotStatus(l) === "in-crestere");
    const feedPaid = orders.filter((p) => p.feedPayment?.status === "primita").length;
    const farmDocs = docs.filter((d) => d.farmSlug === farmSlug);
    const farmJournal = journal.filter((e) => e.farmSlug === farmSlug);

    result.set(
      farmSlug,
      farmerToday({
        base: "/cont/gospodar",
        q,
        today,
        growthAlerts: growthAlerts(lots, farmJournal, now),
        growing: growing.map((l) => ({ code: l.code, day: Math.max(0, lotDay(l)), days: l.growthDays })),
        entries: farmJournal,
        expiring: expiringDocuments(farmDocs, now).map(({ doc, days }) => ({ id: doc.id, title: doc.title, days })),
        pendingLots: lots.filter((l) => l.approval?.status === "asteapta").map((l) => l.code),
        advancesDue: orders.length - feedPaid,
        hasPayment: payments.has(farmSlug),
        orders: orders.length,
        tours: farmTours.map((t) => ({ id: t.id, code: t.code, date: t.date, status: t.status, parcels: t.parcelIds.length })),
        readyParcels: ready.length,
      }),
    );
  }
  return result;
}
