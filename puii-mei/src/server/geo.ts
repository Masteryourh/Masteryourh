import "server-only";
import { countySeat, inRomania, localityKey } from "@/lib/geo-ro";
import { store } from "@/server/db/store";

/**
 * Coordonatele unei localități pentru hărți (previzualizarea zonei). Ordinea: memoria cache din `settings`
 * (o singură căutare per localitate, pentru totdeauna) → căutarea OpenStreetMap Nominatim (1 cerere, 4 s, cu
 * identificare, conform politicii lor) → reședința județului (marcată aproximativă). Nu trimite date personale.
 */
export interface LocalityPoint {
  lat: number;
  lng: number;
  approx: boolean;
}

type Cached = { id: string; lat: number; lng: number; approx: boolean; at: string };
const memo = new Map<string, LocalityPoint | null>();

async function nominatim(village: string, county?: string): Promise<{ lat: number; lng: number } | null> {
  if (process.env.GEOCODER === "off") return null; // CI / teste: fără rețea externă
  const q = new URLSearchParams({ q: [village, county, "România"].filter(Boolean).join(", "), format: "json", limit: "1", countrycodes: "ro" });
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, {
      headers: { "User-Agent": "PuiiMei/1.0 (https://www.puiimei.ro; contact@puiimei.ro)", "Accept-Language": "ro" },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const [hit] = (await res.json()) as { lat: string; lon: string }[];
    const p = hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null;
    return p && inRomania(p) ? p : null;
  } catch {
    return null;
  }
}

export async function localityPoint(village: string | undefined, county?: string): Promise<LocalityPoint | null> {
  if (!village?.trim()) {
    const seat = countySeat(county);
    return seat ? { ...seat, approx: true } : null;
  }
  const key = localityKey(village, county);
  if (memo.has(key)) return memo.get(key)!;
  const cached = await store.get<Cached>("settings", key).catch(() => null);
  if (cached && !cached.approx) return memo.set(key, cached).get(key)!;
  const found = await nominatim(village, county);
  if (found) {
    const row: Cached = { id: key, ...found, approx: false, at: new Date().toISOString() };
    await store.transact<Cached, void>("settings", key, () => ({ patch: row, result: undefined }), row).catch(() => undefined);
    return memo.set(key, { ...found, approx: false }).get(key)!;
  }
  // Ratare: județul, ținut doar în memoria procesului (o oră), ca o pagină cu multe localități să nu aștepte de fiecare dată.
  const seat = countySeat(county);
  const miss = seat ? { ...seat, approx: true } : null;
  memo.set(key, miss);
  setTimeout(() => memo.delete(key), 3_600_000).unref?.();
  return miss;
}

/** Punctul unei gospodării: coordonatele ei, apoi localitatea, apoi județul. */
export async function farmPoint(f: { coordinates?: { lat: number; lng: number }; village?: string; commune?: string; county?: string }): Promise<LocalityPoint | null> {
  if (f.coordinates && inRomania(f.coordinates)) return { ...f.coordinates, approx: false };
  return localityPoint(f.commune || f.village, f.county);
}
