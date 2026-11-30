import { farmPoint } from "@/server/geo";
import { RealMap, type MapMarker } from "./RealMap";

/**
 * Harta reală a gospodăriilor (server: punctele vin din coordonate sau din localitate, cu cache). Doar nume publice
 * de gospodării și localități. `circleKm` desenează raza de livrare (regula de 80 km) în jurul fiecărui punct.
 */
export async function FarmsMap({
  farms,
  height = "h-80",
  label = "Harta gospodăriilor",
  hrefOf,
  circleKm,
}: {
  farms: { slug: string; name: string; village?: string; commune?: string; county?: string; coordinates?: { lat: number; lng: number }; active?: boolean }[];
  height?: string;
  label?: string;
  hrefOf?: (slug: string) => string;
  circleKm?: number;
}) {
  const pts = await Promise.all(farms.map(async (f) => ({ f, p: await farmPoint(f) })));
  const markers: MapMarker[] = pts
    .filter((x) => x.p)
    .map(({ f, p }) => ({ lat: p!.lat, lng: p!.lng, label: `${f.name} · ${[f.commune || f.village, f.county].filter(Boolean).join(", ")}`, color: f.active === false ? "#8a6240" : "#2c4a30", href: hrefOf?.(f.slug) }));
  return (
    <RealMap
      markers={markers}
      circles={circleKm ? markers.map((m) => ({ lat: m.lat, lng: m.lng, km: circleKm })) : []}
      height={height}
      label={label}
    />
  );
}
