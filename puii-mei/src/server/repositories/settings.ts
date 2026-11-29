import "server-only";
import { store } from "@/server/db/store";
import { clientPricePerKg, pricing } from "@/lib/pricing";

const COLLECTION = "settings";
const PRICE_ID = "preturi";

export interface PriceChange {
  at: string;
  by: string;
  marketPricePerKg: number;
  markupPct: number;
  /** Sezonul pentru care se fixează prețul (ex. „Iarna 2026–2027”). */
  season?: string;
  note?: string;
}

export interface PriceSettings {
  id: string;
  marketPricePerKg: number;
  markupPct: number;
  /**
   * Prețul e FIX pe sezon (fondator, 29.11.2026): la începutul sezonului se ia prețul pieței de atunci și se adaugă
   * adaosul. Piața la 25 lei ⇒ 25 + adaos; la 30 lei ⇒ 30 + adaos. Comenzile își păstrează prețul de la plasare.
   */
  season?: string;
  updatedAt?: string;
  updatedBy?: string;
  history: PriceChange[];
}

const defaults: PriceSettings = {
  id: PRICE_ID,
  marketPricePerKg: pricing.marketPricePerKg,
  markupPct: pricing.markupPct,
  history: [],
};

/** Prețul fix al sezonului (prețul pieței la începutul sezonului + adaos), din admin. Comenzile își păstrează prețul. */
export const priceSettingsRepository = {
  async get(): Promise<PriceSettings & { pricePerKg: number }> {
    const s = (await store.get<PriceSettings>(COLLECTION, PRICE_ID)) ?? defaults;
    return { ...s, pricePerKg: clientPricePerKg(s.marketPricePerKg, s.markupPct) };
  },
  async save(change: PriceChange) {
    const current = await store.get<PriceSettings>(COLLECTION, PRICE_ID);
    const patch = { marketPricePerKg: change.marketPricePerKg, markupPct: change.markupPct, season: change.season, updatedAt: change.at, updatedBy: change.by };
    if (!current) return store.append<PriceSettings>(COLLECTION, { ...defaults, ...patch, history: [change] });
    return store.update<PriceSettings>(COLLECTION, PRICE_ID, { ...patch, history: [change, ...current.history].slice(0, 50) });
  },
};

export const currentPricePerKg = async () => (await priceSettingsRepository.get()).pricePerKg;

const DELIVERY_ID = "livrare";
interface DeliverySettings {
  id: string;
  freeDeliveryFrom: number;
  updatedAt?: string;
  updatedBy?: string;
}

/** Pragul de livrare gratuită (lei, valoarea produselor); 0 = fără livrare gratuită. */
export const deliverySettingsRepository = {
  async get(): Promise<DeliverySettings> {
    return (await store.get<DeliverySettings>(COLLECTION, DELIVERY_ID)) ?? { id: DELIVERY_ID, freeDeliveryFrom: pricing.freeDeliveryFrom };
  },
  async save(freeDeliveryFrom: number, by: string) {
    const patch = { freeDeliveryFrom, updatedAt: new Date().toISOString(), updatedBy: by };
    if (await store.get(COLLECTION, DELIVERY_ID)) return store.update<DeliverySettings>(COLLECTION, DELIVERY_ID, patch);
    return store.append<DeliverySettings>(COLLECTION, { id: DELIVERY_ID, ...patch });
  },
};

/** Ce trebuie pentru calculul prețului unei comenzi noi. */
export async function currentPriceParams() {
  const [p, d] = await Promise.all([priceSettingsRepository.get(), deliverySettingsRepository.get()]);
  return { pricePerKg: p.pricePerKg, freeDeliveryFrom: d.freeDeliveryFrom };
}
