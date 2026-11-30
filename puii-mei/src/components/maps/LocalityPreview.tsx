import { farmPoint } from "@/server/geo";
import { RealMap } from "./RealMap";

/**
 * Previzualizarea zonei unei localități pe harta reală (server: coordonatele vin din fișa gospodăriei sau din
 * căutarea localității, cu memorie cache). Dacă se știe doar județul, harta arată zona județului și o spune.
 */
export async function LocalityPreview({
  village,
  commune,
  county,
  coordinates,
  label,
  height = "h-56",
  layer = "harta",
}: {
  village?: string;
  commune?: string;
  county?: string;
  coordinates?: { lat: number; lng: number };
  label: string;
  height?: string;
  layer?: "harta" | "satelit";
}) {
  const p = await farmPoint({ village, commune, county, coordinates });
  if (!p) return <p className="rounded-xl bg-cream-100 p-3 text-xs text-muted">Localitatea nu a putut fi găsită pe hartă.</p>;
  const place = [commune || village, county].filter(Boolean).join(", ");
  return (
    <figure data-locality-preview={place}>
      <RealMap markers={[{ lat: p.lat, lng: p.lng, label }]} center={p} zoom={p.approx ? 9 : 13} height={height} label={`Zona: ${place}`} initialLayer={layer} />
      <figcaption className="mt-1 text-[11px] text-muted">
        {place}
        {p.approx ? " · poziție aproximativă (centrul județului)" : ""}
      </figcaption>
    </figure>
  );
}
