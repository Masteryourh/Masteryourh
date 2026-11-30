import "server-only";
import type { Lot, Parcel, Preorder, SettlementRecord } from "@/lib/domain";
import { availabilityDate } from "@/lib/lots";
import { orderPassport } from "@/lib/passport";
import { todayRo } from "@/lib/today-ro";
import { store } from "@/server/db/store";

/** Digital Order Passport pentru o comandă: paginile au deja lotul și coletul, deci se citește doar linia de decont. */
export async function passportFrom(preorder: Preorder, lot: Lot | null | undefined, parcel: Parcel | null | undefined) {
  const settlement = await store.get<SettlementRecord>("settlements", preorder.id);
  return orderPassport({ preorder, lot, availableOn: lot ? todayRo(availabilityDate(lot)) : null, parcel, settlement });
}
