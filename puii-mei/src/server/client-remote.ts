import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { User } from "@/lib/domain";
import { clientMayOpen, penCards, pickOrder, type ClientResource, type OrderScope } from "@/lib/client-remote";
import { orderPens } from "@/lib/order-pens";
import { GROWTH } from "@/lib/growth";
import { securityEvent } from "./audit";
import { orderFarm } from "./orders";
import { preorderRepository } from "./repositories/preorders";
import { documentRepository } from "./repositories/documents";
import { growthLogRepository } from "./repositories/growth-log";
import { parcelRepository, tourRepository } from "./repositories/delivery";

/** Comanda aleasă în selector, ținută minte pe dispozitiv (doar numărul; VAMA o verifică la fiecare cerere). */
export const CLIENT_ORDER_COOKIE = "puii_client_comanda";

/**
 * Contextul telecomenzii clientului: comenzile lui, comanda selectată și proiecțiile ei (lot, gospodărie, țarcuri,
 * jurnal, livrare, actele comenzii). La schimbarea comenzii totul se reîncarcă pentru noua comandă.
 */
export async function clientRemote(user: User, wanted?: string | null) {
  const orders = user.role === "client" ? await preorderRepository.byCustomerUser(user.id) : [];
  const remembered = (await cookies()).get(CLIENT_ORDER_COOKIE)?.value ?? null;
  const order = pickOrder(orders, wanted, remembered);
  if (!order) return { orders, order: null } as const;
  const [{ lot, farm, payment }, parcel] = await Promise.all([orderFarm(order), parcelRepository.byId(order.id)]);
  const [lotOrders, journal, tour, docs] = await Promise.all([
    lot ? preorderRepository.byLots([lot.code]) : Promise.resolve([]),
    lot ? growthLogRepository.byLot(lot.code) : Promise.resolve([]),
    parcel?.tourId ? tourRepository.byId(parcel.tourId) : Promise.resolve(null),
    lot ? documentRepository.byFarm(lot.farmSlug) : Promise.resolve([]),
  ]);
  const pens = lot ? orderPens(order, lot, lotOrders) : [];
  const scope: OrderScope = { order, lot, pens };
  const cards = lot ? penCards(order, lot, lotOrders, journal, GROWTH.growthDays) : [];
  // Actele comenzii: doar factura de avans și contractul client – gospodărie, trecute prin VAMA.
  const orderDocs = docs.filter((d) => clientMayOpen(user.id, scope, { kind: "document", doc: d }));
  return { orders, order, lot, farm, payment, parcel, tour, journal, pens, cards, scope, orderDocs } as const;
}

/**
 * VAMA la acces direct (adresă tastată, link vechi): resursa trebuie să aparțină comenzii selectate a clientului.
 * Refuzul se scrie în jurnalul de audit și pagina răspunde „nu există” (fără să spună ce există).
 */
export async function requireClientResource(user: User, scope: OrderScope | undefined, res: ClientResource) {
  if (scope && clientMayOpen(user.id, scope, res)) return;
  await securityEvent({ action: "client.vama.refuz", workspace: "customer", resourceType: res.kind }, "refuzat", {}, "resursa nu aparține comenzii selectate");
  notFound();
}
