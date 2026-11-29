import "server-only";
import type { Parcel, Tour } from "@/lib/domain";
import type { Stop } from "@/components/delivery/TourTimeline";
import { farmRepository } from "./repositories/catalog";
import { preorderRepository } from "./repositories/preorders";
import { parcelRepository } from "./repositories/delivery";
import { tourStart } from "./delivery";

/** Datele necesare pentru afișarea unei ture (opriri, start, gospodărie). */
export async function loadTourView(tour: Tour) {
  // Coletele turei și comenzile lor, cu citiri constante (înainte: 2 citiri pe colet, comenzile una după alta).
  // Ordinea rămâne cea din `tour.parcelIds`; ce nu se găsește prin index (colet mutat, comandă fără lot) se citește după id.
  const onTour = new Map((await parcelRepository.byTour(tour.id)).map((p) => [p.id, p]));
  const parcels = await Promise.all(tour.parcelIds.map((id) => onTour.get(id) ?? parcelRepository.byId(id)));
  const present = parcels.filter((p): p is Parcel => p !== null);
  const lotCodes = [...new Set(present.flatMap((p) => (p.lotCode ? [p.lotCode] : [])))];
  const byLot = new Map((lotCodes.length ? await preorderRepository.byLots(lotCodes) : []).map((o) => [o.id, o]));
  const stops: Stop[] = await Promise.all(present.map(async (p) => ({ parcel: p, preorder: byLot.get(p.id) ?? (await preorderRepository.byId(p.id)) })));
  const [start, farm] = await Promise.all([
    tourStart(tour.farmSlug),
    farmRepository.bySlug(tour.farmSlug, { includeInactive: true }),
  ]);
  return { stops, start, farm, farmName: farm ? `${farm.name}, ${farm.village}` : tour.farmSlug };
}
