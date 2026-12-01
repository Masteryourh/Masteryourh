"use client";

import { useMemo, useState } from "react";
import {
  COUNTY_LABELS, LAYERS, LAYERS_WITHOUT_SOURCE, PROGRESS_STEPS, ROMANIA_OUTLINE, indicators, progressColor, project,
  type A01Data, type A01Filters, type LayerId, type Season,
} from "@/lib/master/a01";
import { A01RealMap } from "./A01RealMap";

/**
 * MASTER/A01 — Harta operațională a României (date demo). Straturi comutabile, filtre sezon/județ, panou lateral la
 * selecție, sarcini / livrări / alerte, linie de timp. Arcele: culoare după progresul ciclului, cu eticheta zilelor.
 * Nu există centre de procesare; operațiunile au loc în gospodărie.
 */
const W = 1000, H = 640;
const DEFAULT_ON: LayerId[] = ["gospodarii", "loturi", "destinatii", "arcuri", "manageri-locali", "alerte"];
type Sel = { kind: string; title: string; lines: string[] } | null;

function arcPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(90, len * 0.28);
  return `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${(mx - (dy / len) * bend).toFixed(1)},${(my + (dx / len) * bend).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
}

export function A01Console({ data }: { data: A01Data }) {
  const [on, setOn] = useState<Set<LayerId>>(new Set(DEFAULT_ON));
  const [f, setF] = useState<A01Filters>({ season: "toate", county: "toate" });
  const [sel, setSel] = useState<Sel>(null);
  const [view, setView] = useState<"reala" | "satelit" | "schema">("reala");
  const k = useMemo(() => indicators(data, f), [data, f]);

  const farmById = useMemo(() => new Map(data.farms.map((x) => [x.id, x])), [data]);
  const lots = data.lots.filter((l) => (f.season === "toate" || l.season === f.season) && (f.county === "toate" || farmById.get(l.farmId)?.county === f.county));
  const lotById = new Map(lots.map((l) => [l.id, l]));
  const arcs = data.arcs.filter((a) => lotById.has(a.lotId));
  const destById = new Map(data.destinations.map((d) => [d.id, d]));
  const farms = data.farms.filter((x) => f.county === "toate" || x.county === f.county);
  const outline = ROMANIA_OUTLINE.map(([lng, lat]) => { const p = project({ lat, lng }, W, H); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(" ");
  const counties = [...new Set(data.farms.map((x) => x.county))].sort();
  const toggle = (id: LayerId) => setOn((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const next = [...arcs].sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);

  const KPI: [string, string | number, string?][] = [
    ["Gospodării active", k.gospodariiActive, `${k.gospodariiIntegrare} în integrare`],
    ["Loturi active", k.loturiActive],
    ["Pui în creștere", k.puiInCrestere.toLocaleString("ro-RO")],
    ["Comenzi active", k.comenziActive],
    ["Kg estimate", k.kgEstimate.toLocaleString("ro-RO")],
    ["Maturitate ≤ 7 zile", k.maturitate7Zile],
    ["Alerte critice", k.alerteCritice],
  ];

  return (
    <div className="space-y-3" data-master-page="A01">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Harta operațională a României</h1>
        <span className="m-chip border-amber-400/60 font-bold text-amber-300" data-demo-badge>DATE DEMO</span>
        <div className="ml-auto flex flex-wrap gap-2 text-sm">
          <label className="flex items-center gap-1"><span className="m-muted">Sezon</span>
            <select aria-label="Sezon" className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" value={f.season} onChange={(e) => setF({ ...f, season: e.target.value as Season | "toate" })}>
              <option value="toate">Toate</option><option value="vara">Vară</option><option value="iarna">Iarnă</option>
            </select>
          </label>
          <label className="flex items-center gap-1"><span className="m-muted">Județ</span>
            <select aria-label="Județ" className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" value={f.county} onChange={(e) => setF({ ...f, county: e.target.value })}>
              <option value="toate">Toate</option>{counties.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>
      </div>

      <section aria-label="Indicatori" className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
        {KPI.map(([label, v, sub]) => (
          <div key={label} className="m-panel px-3 py-2" data-kpi={label}>
            <div className="m-muted text-[11px] uppercase tracking-wide">{label}</div>
            <div className="font-display text-2xl font-bold text-[var(--m-text-strong)]">{v}</div>
            {sub && <div className="m-muted text-[11px]">{sub}</div>}
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[1fr_320px]">
        <section className="m-panel relative overflow-hidden p-2" aria-label="Harta">
          <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Vedere hartă">
            {([["reala", "Hartă reală"], ["satelit", "Satelit"], ["schema", "Schemă"]] as const).map(([v, label]) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="m-chip" data-map-view={v}>{label}</button>
            ))}
          </div>
          {view !== "schema" && <A01RealMap data={data} farms={farms} lots={lots} arcs={arcs} on={on} onSelect={setSel} satellite={view === "satelit"} />}
          {view === "schema" && <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Harta României cu gospodării, loturi, destinații și arce" data-master-map>
            <defs>
              <radialGradient id="m-glow"><stop offset="0" style={{ stopColor: "var(--m-accent)" }} stopOpacity="0.18" /><stop offset="1" style={{ stopColor: "var(--m-accent)" }} stopOpacity="0" /></radialGradient>
            </defs>
            <polygon points={outline} fill="rgb(14 52 84 / 0.55)" stroke="var(--m-border-strong)" strokeWidth="1.5" />
            {on.has("zone") && COUNTY_LABELS.map((c) => { const p = project(c.at, W, H); return <circle key={c.county} cx={p.x} cy={p.y} r="34" fill="none" stroke="rgb(56 189 248 / 0.18)" strokeDasharray="3 4" data-layer="zone" />; })}
            {COUNTY_LABELS.map((c) => { const p = project(c.at, W, H); return <text key={c.county} x={p.x} y={p.y} fontSize="11" fill="rgb(159 184 204 / 0.55)" textAnchor="middle">{c.county}</text>; })}
            {on.has("arcuri") && arcs.map((a) => {
              const l = lotById.get(a.lotId)!, d = destById.get(a.destinationId)!;
              const p1 = project(l.at, W, H), p2 = project(d.at, W, H), c = progressColor(a.progress);
              return (
                <g key={a.id} data-layer="arcuri" style={{ color: c }} className="cursor-pointer" onClick={() => setSel({ kind: "Arc comandă–lot", title: `${l.id} → ${d.label}`, lines: [`Progres ciclu: ${a.progress}%`, `Zile rămase: ${a.daysLeft}`, `Comenzi: ${a.orders} · ${a.kg} kg`, `Sezon: ${a.season === "vara" ? "vară" : "iarnă"}`] })}>
                  <path d={arcPath(p1, p2)} stroke={c} className="m-arc" opacity="0.9" />
                  <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 4} fontSize="10" fill={c} textAnchor="middle">{a.daysLeft}z</text>
                </g>
              );
            })}
            {on.has("gospodarii") && farms.map((x) => { const p = project(x.at, W, H); return (
              <g key={x.id} data-layer="gospodarii" className="cursor-pointer" onClick={() => setSel({ kind: "Gospodărie", title: x.name, lines: [`Județ: ${x.county}`, `Stare: ${x.status === "activa" ? "activă" : "în integrare"}`, `Capacitate: ${x.capacity} pui`] })}>
                <circle cx={p.x} cy={p.y} r="16" fill="url(#m-glow)" />
                <rect x={p.x - 5} y={p.y - 5} width="10" height="10" rx="2" fill={x.status === "activa" ? "var(--m-farm)" : "transparent"} stroke="var(--m-farm)" strokeWidth="1.5"><title>{x.name}</title></rect>
              </g>); })}
            {on.has("loturi") && lots.map((l) => { const p = project(l.at, W, H); return <circle key={l.id} data-layer="loturi" cx={p.x + 8} cy={p.y - 8} r="3.5" fill="var(--m-lot)" className="cursor-pointer" onClick={() => setSel({ kind: "Lot", title: l.id, lines: [`Ziua ${l.day} din ${l.growthDays}`, `${l.birds} pui`, `Sezon: ${l.season === "vara" ? "vară" : "iarnă"}`] })}><title>{l.id}</title></circle>; })}
            {on.has("destinatii") && data.destinations.map((d) => { const p = project(d.at, W, H); return (
              <g key={d.id} data-layer="destinatii" className="cursor-pointer" onClick={() => setSel({ kind: "Destinație", title: d.label, lines: [`Județ: ${d.county}`, `Arce active: ${arcs.filter((a) => a.destinationId === d.id).length}`] })}>
                <path d={`M${p.x},${p.y - 7} L${p.x + 6},${p.y + 5} L${p.x - 6},${p.y + 5}Z`} fill="var(--m-dest)"><title>{d.label}</title></path>
              </g>); })}
            {data.managers.filter((m) => on.has(m.kind === "local" ? "manageri-locali" : "manageri-regionali")).map((m) => { const p = project(m.at, W, H); return (
              <circle key={m.id} data-layer={m.kind === "local" ? "manageri-locali" : "manageri-regionali"} cx={p.x - 9} cy={p.y + 9} r={m.kind === "local" ? 4.5 : 7} fill="none" stroke="var(--m-manager)" strokeWidth="2" className="cursor-pointer" onClick={() => setSel({ kind: m.kind === "local" ? "Manager local" : "Manager regional", title: m.name, lines: [`Gospodării: ${m.farms}`] })}><title>{m.name}</title></circle>); })}
            {on.has("alerte") && data.alerts.filter((a) => a.at).map((a) => { const p = project(a.at!, W, H); return <circle key={a.id} data-layer="alerte" cx={p.x} cy={p.y} r="10" fill="none" stroke="var(--m-alert)" strokeWidth="2" className="m-pulse"><title>{a.text}</title></circle>; })}
          </svg>}

          <div className="m-panel relative z-[500] mt-2 px-3 py-2 text-[11px] sm:absolute sm:bottom-2 sm:left-2 sm:mt-0" aria-label="Legendă progres">
            <div className="m-muted mb-1">Progres ciclu (arc)</div>
            <div className="flex gap-2">{PROGRESS_STEPS.map((s) => <span key={s.max} className="flex items-center gap-1"><i className="inline-block h-1.5 w-4 rounded" style={{ background: s.color }} />≤{s.max}%</span>)}</div>
          </div>
        </section>

        <aside className="space-y-3">
          <section className="m-panel p-3" aria-label="Straturi">
            <h2 className="mb-2 flex items-baseline text-sm font-semibold text-[var(--m-text-strong)]">Straturi <span className="m-muted ml-auto text-[11px] font-normal">atinge ca să pornești / oprești</span></h2>
            <div className="flex flex-wrap gap-1.5">
              {LAYERS.map(([id, label]) => {
                const noSrc = LAYERS_WITHOUT_SOURCE.includes(id);
                return (
                  <button key={id} type="button" aria-pressed={on.has(id)} disabled={noSrc} title={noSrc ? "Fără sursă încă (VAMA: mufă lipsă)" : undefined} onClick={() => toggle(id)} className="m-chip min-h-9 disabled:cursor-not-allowed disabled:opacity-40" data-layer-toggle={id}>
                    {label}{noSrc && " ·"}
                  </button>
                );
              })}
            </div>
          </section>
          <section className="m-panel p-3" aria-live="polite" aria-label="Detalii selecție" data-master-side>
            {sel ? (<>
              <div className="m-muted text-[11px] uppercase">{sel.kind}</div>
              <div className="font-semibold text-[var(--m-text-strong)]">{sel.title}</div>
              <ul className="mt-1 space-y-0.5 text-sm">{sel.lines.map((l) => <li key={l}>{l}</li>)}</ul>
              <button type="button" className="m-chip mt-2" onClick={() => setSel(null)}>Închide</button>
            </>) : <p className="m-muted text-sm">Atinge un punct sau un arc de pe hartă pentru detalii.</p>}
          </section>
          <section className="m-panel p-3" aria-label="Sarcini">
            <h2 className="mb-1 text-sm font-semibold text-[var(--m-text-strong)]">Sarcini</h2>
            <ul className="space-y-1 text-sm">{data.tasks.map((t) => <li key={t.id} className="flex gap-2"><span className="flex-1">{t.text}</span><span className={`m-chip ${t.badge === "Urgent" ? "border-rose-400/60 text-rose-300" : ""}`}>{t.badge}</span></li>)}</ul>
          </section>
        </aside>
      </div>

      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 md:grid-cols-2">
        <section className="m-panel p-3" aria-label="Următoarele livrări">
          <h2 className="mb-1 text-sm font-semibold text-[var(--m-text-strong)]">Următoarele livrări</h2>
          <ul className="space-y-1 text-sm" data-master-deliveries>{next.map((a) => <li key={a.id} className="flex gap-2"><span className="flex-1">{a.lotId} → {destById.get(a.destinationId)?.label}</span><span style={{ color: progressColor(a.progress) }}>{a.daysLeft} zile · {a.kg} kg</span></li>)}</ul>
        </section>
        <section className="m-panel p-3" aria-label="Alerte">
          <h2 className="mb-1 text-sm font-semibold text-[var(--m-text-strong)]">Alerte</h2>
          <ul className="space-y-1 text-sm">{data.alerts.map((a) => <li key={a.id} className="flex gap-2"><span className={`m-chip ${a.level === "critic" ? "border-rose-400/60 text-rose-300" : a.level === "atentie" ? "border-amber-400/60 text-amber-300" : ""}`}>{a.level === "critic" ? "Critic" : a.level === "atentie" ? "Atenție" : "Info"}</span><span>{a.text}</span></li>)}</ul>
        </section>
      </div>

      <section className="m-panel flex items-center gap-3 px-3 py-2 text-xs" aria-label="Linie de timp">
        <span className="m-muted">Trecut</span>
        <div className="relative h-1.5 flex-1 rounded bg-gradient-to-r from-slate-600 via-cyan-400 to-slate-600"><span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" aria-hidden /></div>
        <span className="font-semibold text-[var(--m-text-strong)]">Astăzi</span>
        <div className="h-1.5 flex-1 rounded bg-slate-700" />
        <span className="m-muted">Viitor</span>
      </section>
    </div>
  );
}
