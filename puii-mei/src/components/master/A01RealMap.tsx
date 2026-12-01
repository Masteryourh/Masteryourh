"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { COUNTY_LABELS, progressColor, type A01Data, type LayerId } from "@/lib/master/a01";

type Sel = { kind: string; title: string; lines: string[] };
type Pt = { lat: number; lng: number };

/** Curbă pătratică între două puncte (aceeași formă ca în schemă), ca listă de coordonate pentru polilinie. */
function curve(a: Pt, b: Pt, steps = 24): [number, number][] {
  const mx = (a.lat + b.lat) / 2, my = (a.lng + b.lng) / 2;
  const dx = b.lng - a.lng, dy = b.lat - a.lat, len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(0.9, len * 0.28);
  const c = { lat: mx + (dx / len) * bend, lng: my - (dy / len) * bend };
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = 1 - t;
    return [u * u * a.lat + 2 * u * t * c.lat + t * t * b.lat, u * u * a.lng + 2 * u * t * c.lng + t * t * b.lng];
  });
}

/**
 * MASTER/A01 pe harta reală (OpenStreetMap, întunecată / satelit): aceleași straturi și selecții ca schema operațională.
 * Fiecare element poartă `data-layer` (testat), iar clicul deschide panoul lateral.
 */
export function A01RealMap({ data, farms, lots, arcs, on, onSelect, satellite }: {
  data: A01Data;
  farms: A01Data["farms"];
  lots: A01Data["lots"];
  arcs: A01Data["arcs"];
  on: Set<LayerId>;
  onSelect: (s: Sel) => void;
  satellite: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const sel = useRef(onSelect);
  useEffect(() => {
    sel.current = onSelect;
  }, [onSelect]);
  const key = JSON.stringify([farms.map((x) => x.id), lots.map((l) => l.id), arcs.map((a) => a.id), [...on].sort(), satellite]);
  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !box.current) return;
      const narrow = window.matchMedia("(max-width: 767px)").matches;
      // Harta rămâne pe România (fără Polonia/Ucraina la deschidere pe telefon).
      map = L.map(box.current, { scrollWheelZoom: true, zoomControl: true, minZoom: 6, maxBounds: [[42.6, 18.8], [49.2, 31.2]], maxBoundsViscosity: 0.8 });
      L.tileLayer(
        satellite ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" : "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        { maxZoom: 18, className: satellite ? "" : "m-dark-tiles", attribution: satellite ? "Imagini &copy; Esri" : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
      ).addTo(map);
      const icon = (html: string, size = 18) => L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
      const add = (at: Pt, html: string, s: Sel, size?: number) => L.marker([at.lat, at.lng], { icon: icon(html, size), keyboard: true, title: s.title }).on("click", () => sel.current(s)).addTo(map!);
      const lotById = new Map(lots.map((l) => [l.id, l]));
      const destById = new Map(data.destinations.map((d) => [d.id, d]));
      if (on.has("zone")) for (const c of COUNTY_LABELS) L.circle([c.at.lat, c.at.lng], { radius: 25000, color: "#38bdf8", weight: 1, opacity: 0.4, fillOpacity: 0.03, dashArray: "3 4" }).addTo(map);
      if (on.has("arcuri"))
        for (const a of arcs) {
          const l = lotById.get(a.lotId), d = destById.get(a.destinationId);
          if (!l || !d) continue;
          const c = progressColor(a.progress);
          const s: Sel = { kind: "Arc comandă–lot", title: `${l.id} → ${d.label}`, lines: [`Progres ciclu: ${a.progress}%`, `Zile rămase: ${a.daysLeft}`, `Comenzi: ${a.orders} · ${a.kg} kg`, `Sezon: ${a.season === "vara" ? "vară" : "iarnă"}`] };
          const pts = curve(l.at, d.at);
          L.polyline(pts, { color: c, weight: 2.5, opacity: 0.9, className: "m-arc" }).on("click", () => sel.current(s)).addTo(map);
          const mid = pts[Math.floor(pts.length / 2)];
          add({ lat: mid[0], lng: mid[1] }, `<svg data-layer="arcuri" width="30" height="16" style="cursor:pointer;overflow:visible"><text x="15" y="12" text-anchor="middle" font-size="11" font-weight="700" fill="${c}" stroke="#04101c" stroke-width="3" paint-order="stroke">${a.daysLeft}z</text></svg>`, s, 30);
        }
      if (on.has("gospodarii"))
        for (const x of farms)
          add(x.at, `<span data-layer="gospodarii" style="display:block;width:12px;height:12px;border-radius:3px;border:2px solid #34d399;background:${x.status === "activa" ? "#34d399" : "transparent"};box-shadow:0 0 12px #22d3ee"></span>`, { kind: "Gospodărie", title: x.name, lines: [`Județ: ${x.county}`, `Stare: ${x.status === "activa" ? "activă" : "în integrare"}`, `Capacitate: ${x.capacity} pui`] }, 14);
      if (on.has("loturi"))
        for (const l of lots) add({ lat: l.at.lat + 0.04, lng: l.at.lng + 0.05 }, `<span data-layer="loturi" style="display:block;width:8px;height:8px;border-radius:99px;background:#facc15;border:1px solid #04101c"></span>`, { kind: "Lot", title: l.id, lines: [`Ziua ${l.day} din ${l.growthDays}`, `${l.birds} pui`, `Sezon: ${l.season === "vara" ? "vară" : "iarnă"}`] }, 10);
      if (on.has("destinatii"))
        for (const d of data.destinations) add(d.at, `<svg data-layer="destinatii" width="14" height="14"><path d="M7 0 L14 13 L0 13Z" fill="#60a5fa" stroke="#04101c"/></svg>`, { kind: "Destinație", title: d.label, lines: [`Județ: ${d.county}`, `Arce active: ${arcs.filter((a) => a.destinationId === d.id).length}`] }, 14);
      for (const m of data.managers) {
        const layer = m.kind === "local" ? "manageri-locali" : "manageri-regionali";
        if (!on.has(layer)) continue;
        const r = m.kind === "local" ? 10 : 16;
        add({ lat: m.at.lat - 0.04, lng: m.at.lng - 0.05 }, `<span data-layer="${layer}" style="display:block;width:${r}px;height:${r}px;border-radius:99px;border:2px solid #c084fc"></span>`, { kind: m.kind === "local" ? "Manager local" : "Manager regional", title: m.name, lines: [`Gospodării: ${m.farms}`] }, r);
      }
      if (on.has("alerte"))
        for (const a of data.alerts) if (a.at) add(a.at, `<span data-layer="alerte" class="m-pulse" style="display:block;width:20px;height:20px;border-radius:99px;border:2px solid #f87171"></span>`, { kind: "Alertă", title: a.text, lines: [] }, 20);
      const all = [...farms.map((x) => x.at), ...data.destinations.map((d) => d.at)];
      if (all.length) map.fitBounds(L.latLngBounds(all.map((p) => [p.lat, p.lng] as [number, number])), { padding: narrow ? [8, 8] : [24, 24], maxZoom: 9 });
      else map.setView([45.9, 24.9], 7);
      // Telefon: etichetele de zile ale arcelor („46z”) apar doar de aproape, ca să nu se suprapună.
      if (narrow) {
        const m = map;
        const labels = () => box.current?.classList.toggle("m-hide-arc-labels", m.getZoom() < 8);
        m.on("zoomend", labels);
        labels();
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <div ref={box} data-master-map data-real-map className="relative z-0 h-[380px] w-full overflow-hidden rounded-xl sm:h-[560px]" role="region" aria-label="Harta reală a României cu gospodării, loturi, destinații și arce" />;
}
