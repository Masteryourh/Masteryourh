"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

/**
 * Harta reală, comună pentru toată platforma: OpenStreetMap (străzi) sau imagine din satelit (Esri World Imagery),
 * cu puncte colorate, cercuri (ex. raza de 80 km) și încadrare automată. Fără chei, fără date personale în etichete.
 * `zoom` fix = previzualizarea zonei unei localități; altfel se încadrează toate punctele.
 */
export interface MapMarker {
  lat: number;
  lng: number;
  label: string;
  color?: string;
  /** Text scurt pe punct (ex. număr de gospodării). */
  badge?: string;
  href?: string;
}

const TILES = {
  harta: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19 },
  satelit: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attribution: "Imagini &copy; Esri, Maxar, Earthstar Geographics", maxZoom: 18 },
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pin = (color: string, badge?: string) =>
  `<div style="background:${color};color:#fff;border:2px solid #fff;border-radius:999px;min-width:22px;height:22px;padding:0 5px;display:flex;align-items:center;justify-content:center;font:700 11px system-ui;box-shadow:0 1px 4px rgba(0,0,0,.45)">${badge ? esc(badge) : ""}</div>`;

export function RealMap({
  markers,
  circles = [],
  center,
  zoom,
  height = "h-72",
  label = "Hartă",
  initialLayer = "harta",
}: {
  markers: MapMarker[];
  circles?: { lat: number; lng: number; km: number; color?: string }[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  label?: string;
  initialLayer?: keyof typeof TILES;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [layer, setLayer] = useState<keyof typeof TILES>(initialLayer);
  const key = JSON.stringify([markers, circles, center, zoom, layer]);
  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !box.current) return;
      map = L.map(box.current, { scrollWheelZoom: false, attributionControl: true });
      const t = TILES[layer];
      L.tileLayer(t.url, { maxZoom: t.maxZoom, attribution: t.attribution }).addTo(map);
      const pts: [number, number][] = [];
      for (const m of markers) {
        const mk = L.marker([m.lat, m.lng], { icon: L.divIcon({ html: pin(m.color ?? "#2c4a30", m.badge), className: "", iconSize: [22, 22], iconAnchor: [11, 11] }), title: m.label, keyboard: true }).addTo(map);
        mk.bindPopup(m.href ? `<a href="${esc(m.href)}" style="font-weight:600">${esc(m.label)}</a>` : `<strong>${esc(m.label)}</strong>`);
        pts.push([m.lat, m.lng]);
      }
      for (const c of circles) {
        L.circle([c.lat, c.lng], { radius: c.km * 1000, color: c.color ?? "#b9801a", weight: 2, fillOpacity: 0.06, dashArray: "6 6" }).addTo(map);
      }
      if (center && zoom) map.setView([center.lat, center.lng], zoom);
      else if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [28, 28], maxZoom: 13 });
      else if (pts.length === 1) map.setView(pts[0], zoom ?? 12);
      else map.setView([45.9, 24.9], 6); // România
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <div className="relative" data-real-map data-markers={markers.length}>
      <div ref={box} className={`relative z-0 ${height} w-full overflow-hidden rounded-2xl ring-1 ring-forest-900/15`} role="region" aria-label={label} />
      <div className="absolute top-2 right-2 z-[400] flex overflow-hidden rounded-lg bg-white/95 text-xs font-semibold text-slate-800 shadow ring-1 ring-black/10">
        {(Object.keys(TILES) as (keyof typeof TILES)[]).map((k) => (
          <button key={k} type="button" aria-pressed={layer === k} onClick={() => setLayer(k)} className={`px-2.5 py-1 ${layer === k ? "bg-forest-800 text-white" : ""}`}>
            {k === "harta" ? "Hartă" : "Satelit"}
          </button>
        ))}
      </div>
    </div>
  );
}
