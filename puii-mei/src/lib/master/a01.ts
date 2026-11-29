/**
 * MASTER / A01 Home – Operational Map (MASTER-ICA-VAMA-INTERFACES.md §A01, increment 153): modelul tipizat al
 * hărții operaționale și un set de DATE DEMO deterministe. Cifrele sunt demonstrative, nu date reale; proiecția din
 * ICA (aceleași tipuri) vine într-un PR următor, prin prizele VAMA (V02.004, V15.002, V04.011…).
 * Fără centre de procesare: arcurile leagă comanda (destinația) de lotul din gospodărie.
 */
export type Season = "vara" | "iarna";

export interface GeoPoint { lat: number; lng: number }
export interface FarmMarker { id: string; name: string; county: string; at: GeoPoint; status: "activa" | "in-integrare"; capacity: number }
export interface LotMarker { id: string; farmId: string; season: Season; day: number; growthDays: number; birds: number; at: GeoPoint }
export interface Destination { id: string; label: string; county: string; at: GeoPoint }
/** Arc comandă → lot: progresul ciclului (0–100%) și zilele rămase până la termenul planificat. */
export interface Arc { id: string; lotId: string; destinationId: string; orders: number; kg: number; progress: number; daysLeft: number; season: Season }
export interface ManagerMarker { id: string; name: string; kind: "local" | "regional"; at: GeoPoint; farms: number }
export interface Alert { id: string; level: "critic" | "atentie" | "info"; text: string; at?: GeoPoint }
export interface Task { id: string; text: string; badge: "Urgent" | "Astăzi" | "În curs" }

export interface A01Data {
  demo: true;
  farms: FarmMarker[];
  lots: LotMarker[];
  destinations: Destination[];
  arcs: Arc[];
  managers: ManagerMarker[];
  alerts: Alert[];
  tasks: Task[];
}

/** Treptele de culoare ale arcului după progresul ciclului (aprobat A01): verde → roșu = termen apropiat, nu alertă. */
export const PROGRESS_STEPS = [
  { max: 20, color: "#22c55e", label: "0–20%" },
  { max: 40, color: "#a3e635", label: "20–40%" },
  { max: 60, color: "#facc15", label: "40–60%" },
  { max: 80, color: "#fb923c", label: "60–80%" },
  { max: 100, color: "#ef4444", label: "80–100%" },
] as const;
export function progressColor(progress: number) {
  const p = Math.max(0, Math.min(100, progress));
  return (PROGRESS_STEPS.find((s) => p <= s.max) ?? PROGRESS_STEPS[4]).color;
}

/** Cele 12 straturi aprobate (A01.1). Fără centre de procesare. */
export const LAYERS = [
  ["gospodarii", "Gospodării"],
  ["loturi", "Loturi"],
  ["destinatii", "Destinații"],
  ["arcuri", "Arcuri comandă–lot"],
  ["manageri-locali", "Manageri locali"],
  ["manageri-regionali", "Manageri regionali"],
  ["curieri", "Curieri activi"],
  ["furnizori", "Furnizori"],
  ["zone", "Zone operaționale"],
  ["alerte", "Alerte / incidente"],
  ["heatmap-cerere", "Heatmap cerere"],
  ["heatmap-capacitate", "Heatmap capacitate"],
] as const;
export type LayerId = (typeof LAYERS)[number][0];
/** Straturile cu sursă as-built încă lipsă (curieri pe hartă, furnizori, heatmap-uri): afișate, dar marcate fără date. */
export const LAYERS_WITHOUT_SOURCE: readonly LayerId[] = ["curieri", "furnizori", "heatmap-cerere", "heatmap-capacitate"];

/** Proiecție simplă lon/lat → coordonate SVG (bounding box România, orientativ, nu hartă exactă). */
export const BOUNDS = { minLng: 20.1, maxLng: 29.8, minLat: 43.55, maxLat: 48.35 };
export function project(p: GeoPoint, width = 1000, height = 640) {
  const x = ((p.lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * width;
  // corecție aproximativă a latitudinii (cos 46°)
  const y = ((BOUNDS.maxLat - p.lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * height;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

/** Conturul României, simplificat (orientativ). */
export const ROMANIA_OUTLINE: [number, number][] = [
  [20.26, 46.11], [20.7, 46.35], [21.1, 46.75], [21.4, 47.1], [21.75, 47.5], [22.05, 47.85], [22.6, 47.95], [23.2, 48.05],
  [23.9, 47.95], [24.6, 47.92], [25.1, 47.75], [25.6, 47.9], [26.15, 48.0], [26.65, 48.27], [27.2, 47.85], [27.6, 47.45],
  [28.1, 46.95], [28.2, 46.45], [28.1, 45.95], [28.2, 45.47], [28.75, 45.3], [29.3, 45.43], [29.7, 45.2], [29.65, 44.85],
  [29.0, 44.75], [28.9, 44.45], [28.6, 43.75], [27.95, 43.98], [27.3, 44.12], [26.6, 44.05], [26.1, 43.95], [25.6, 43.68],
  [25.0, 43.72], [24.4, 43.72], [23.7, 43.82], [22.95, 43.83], [22.55, 44.15], [22.75, 44.55], [22.45, 44.72], [21.95, 44.65],
  [21.4, 44.85], [21.55, 45.15], [21.05, 45.35], [20.75, 45.55], [20.4, 45.85],
];

export interface A01Filters { season: Season | "toate"; county: string | "toate" }

/** Indicatorii configurabili (A01.2), calculați din proiecție, pe filtre. Estimările rămân estimări. */
export function indicators(d: A01Data, f: A01Filters = { season: "toate", county: "toate" }) {
  const lots = d.lots.filter((l) => (f.season === "toate" || l.season === f.season) && (f.county === "toate" || d.farms.find((x) => x.id === l.farmId)?.county === f.county));
  const lotIds = new Set(lots.map((l) => l.id));
  const arcs = d.arcs.filter((a) => lotIds.has(a.lotId));
  const farms = d.farms.filter((x) => f.county === "toate" || x.county === f.county);
  return {
    gospodariiActive: farms.filter((x) => x.status === "activa").length,
    gospodariiIntegrare: farms.filter((x) => x.status === "in-integrare").length,
    loturiActive: lots.length,
    puiInCrestere: lots.reduce((s, l) => s + l.birds, 0),
    comenziActive: arcs.reduce((s, a) => s + a.orders, 0),
    kgEstimate: arcs.reduce((s, a) => s + a.kg, 0),
    maturitate7Zile: arcs.filter((a) => a.daysLeft <= 7).length,
    alerteCritice: d.alerts.filter((a) => a.level === "critic").length,
  };
}

/** Generator pseudo-aleator determinist (aceleași date demo la fiecare randare). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

const COUNTIES: [string, number, number][] = [
  ["SV", 47.65, 26.1], ["BT", 47.75, 26.65], ["IS", 47.15, 27.6], ["NT", 46.95, 26.35], ["BC", 46.55, 26.9], ["VS", 46.65, 27.7],
  ["MM", 47.65, 23.9], ["SM", 47.75, 22.9], ["BH", 47.05, 21.95], ["CJ", 46.75, 23.6], ["SJ", 47.2, 23.05], ["BN", 47.15, 24.5],
  ["MS", 46.55, 24.55], ["HR", 46.4, 25.5], ["CV", 45.9, 25.85], ["BV", 45.65, 25.6], ["SB", 45.8, 24.15], ["AB", 46.1, 23.55],
  ["AR", 46.2, 21.3], ["TM", 45.75, 21.25], ["HD", 45.85, 22.9], ["CS", 45.3, 21.9], ["MH", 44.65, 22.65], ["GJ", 45.05, 23.3],
  ["VL", 45.1, 24.35], ["AG", 44.85, 24.85], ["DJ", 44.3, 23.8], ["OT", 44.4, 24.4], ["TR", 43.95, 25.3], ["DB", 44.9, 25.45],
  ["PH", 44.95, 26.0], ["BZ", 45.15, 26.8], ["VN", 45.7, 27.15], ["GL", 45.45, 28.0], ["BR", 45.25, 27.95], ["TL", 45.15, 28.8],
  ["CT", 44.2, 28.6], ["IL", 44.6, 27.4], ["CL", 44.2, 27.3], ["GR", 43.95, 25.95], ["IF", 44.55, 26.15], ["B", 44.43, 26.1],
];
export const COUNTY_LABELS = COUNTIES.map(([c, lat, lng]) => ({ county: c, at: { lat, lng } }));

/** Datele demo ale hărții (orientative). */
export function demoA01(seed = 153): A01Data {
  const r = rng(seed);
  const jitter = (p: GeoPoint, k = 0.25) => ({ lat: p.lat + (r() - 0.5) * k, lng: p.lng + (r() - 0.5) * k * 1.4 });
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const farmCounties = ["SV", "SV", "SV", "NT", "IS", "BT", "MM", "BH", "CJ", "BN", "MS", "HR", "BV", "SB", "AB", "TM", "HD", "GJ", "VL", "AG", "DJ", "OT", "PH", "BZ"];
  const farms: FarmMarker[] = farmCounties.map((c, i) => {
    const base = COUNTIES.find((x) => x[0] === c)!;
    return { id: `G${String(i + 1).padStart(2, "0")}`, name: `Gospodăria demo ${i + 1}`, county: c, at: jitter({ lat: base[1], lng: base[2] }), status: i % 7 === 6 ? "in-integrare" : "activa", capacity: 80 + Math.floor(r() * 4) * 40 };
  });
  const lots: LotMarker[] = [];
  farms.filter((f) => f.status === "activa").forEach((f, i) => {
    const n = 1 + (i % 3 === 0 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const growthDays = 65 + Math.floor(r() * 16);
      lots.push({ id: `L${f.id.slice(1)}-${k + 1}`, farmId: f.id, season: r() < 0.55 ? "iarna" : "vara", day: Math.floor(r() * growthDays), growthDays, birds: 40 * (1 + Math.floor(r() * 3)), at: jitter(f.at, 0.06) });
    }
  });
  const destCounties = ["IS", "CJ", "TM", "B", "B", "CT", "BV", "SB", "GL", "CJ", "DJ", "AR", "BC"];
  const destinations: Destination[] = destCounties.map((c, i) => {
    const base = COUNTIES.find((x) => x[0] === c)!;
    return { id: `D${String(i + 1).padStart(2, "0")}`, label: `Destinația ${c}`, county: c, at: jitter({ lat: base[1], lng: base[2] }, 0.15) };
  });
  const arcs: Arc[] = lots.map((l, i) => {
    const progress = Math.round((l.day / l.growthDays) * 100);
    const kg = Math.round(l.birds * 3.7 * (0.5 + r() * 0.5));
    return { id: `A${i + 1}`, lotId: l.id, destinationId: pick(destinations).id, orders: 1 + Math.floor(r() * 9), kg, progress, daysLeft: Math.max(0, l.growthDays - l.day), season: l.season };
  });
  const managers: ManagerMarker[] = [
    { id: "ML1", name: "Manager local SV", kind: "local", at: jitter({ lat: 47.6, lng: 25.9 }, 0.1), farms: 3 },
    { id: "ML2", name: "Manager local CJ", kind: "local", at: jitter({ lat: 46.8, lng: 23.6 }, 0.1), farms: 2 },
    { id: "ML3", name: "Manager local AG", kind: "local", at: jitter({ lat: 44.9, lng: 24.9 }, 0.1), farms: 2 },
    { id: "MR1", name: "Manager regional Nord-Est", kind: "regional", at: { lat: 47.2, lng: 26.9 }, farms: 8 },
  ];
  const lateArc = [...arcs].sort((a, b) => a.daysLeft - b.daysLeft)[0];
  const lateLot = lots.find((l) => l.id === lateArc?.lotId);
  const alerts: Alert[] = [
    { id: "AL1", level: "critic", text: `Lotul ${lateLot?.id ?? "—"} ajunge la termen în ${lateArc?.daysLeft ?? 0} zile`, at: lateLot?.at },
    { id: "AL2", level: "atentie", text: "Stoc de furaje sub prag în 2 zone (demo)" },
    { id: "AL3", level: "info", text: "3 gospodării așteaptă verificarea în teren (demo)" },
  ];
  const tasks: Task[] = [
    { id: "T1", text: "Confirmă loturile pentru livrare (5)", badge: "Urgent" },
    { id: "T2", text: "Verifică stocurile de furaje", badge: "Astăzi" },
    { id: "T3", text: "Aprobă comenzile mari (3)", badge: "Astăzi" },
    { id: "T4", text: "Actualizează starea loturilor", badge: "În curs" },
  ];
  return { demo: true, farms, lots, destinations, arcs, managers, alerts, tasks };
}
