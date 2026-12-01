"use client";

import { Fragment, useState, type ReactNode } from "react";
import { type GeoPoint } from "@/lib/master/a01";
import { useDevice } from "./device";
import { RealMap } from "@/components/maps/RealMap";

/**
 * Biblioteca de widgeturi MASTER (ADR-003). Aceleași componente servesc paginile de modul și Interface Builder.
 * Toate interacțiunile sunt locale (date demo): nu scriu nimic pe server și nu schimbă accesul nimănui.
 */
export type Tone = "ok" | "warn" | "bad" | "info" | "muted" | "violet";
export const TONE: Record<Tone, string> = {
  ok: "border-emerald-400/60 text-emerald-300 bg-emerald-400/10",
  warn: "border-amber-400/60 text-amber-300 bg-amber-400/10",
  bad: "border-rose-400/60 text-rose-300 bg-rose-400/10",
  info: "border-cyan-400/60 text-cyan-300 bg-cyan-400/10",
  muted: "border-slate-400/40 text-[var(--m-muted)]",
  violet: "border-violet-400/60 text-violet-300 bg-violet-400/10",
};
const BAR: Record<Tone, string> = { ok: "#22c55e", warn: "#facc15", bad: "#f43f5e", info: "#22d3ee", muted: "#64748b", violet: "#a78bfa" };

export type Cell = string | { t: string; tone: Tone };
export function Badge({ c }: { c: Cell }) {
  if (typeof c === "string") return <>{c}</>;
  return <span className={`m-chip ${TONE[c.tone]}`}>{c.t}</span>;
}

export function Panel({ title, right, children, className = "" }: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`m-panel min-w-0 p-3 ${className}`} aria-label={title}>
      {(title || right) && <div className="mb-2 flex items-center gap-2"><h2 className="text-sm font-semibold text-[var(--m-text-strong)]">{title}</h2><div className="ml-auto">{right}</div></div>}
      {children}
    </section>
  );
}

export function Kpis({ items }: { items: { label: string; value: string; sub?: string; tone?: Tone }[] }) {
  return (
    <div className={`grid grid-cols-2 gap-2 ${items.length > 4 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`} data-widget="kpis">
      {items.map((k) => (
        <div key={k.label} className={`m-panel px-3 py-2 ${k.tone ? `border-l-4 ${k.tone === "bad" ? "border-l-rose-400" : k.tone === "warn" ? "border-l-amber-400" : k.tone === "ok" ? "border-l-emerald-400" : "border-l-cyan-400"}` : ""}`} data-kpi={k.label}>
          <div className="m-muted text-[11px] uppercase tracking-wide">{k.label}</div>
          <div className="font-display text-2xl font-bold text-[var(--m-text-strong)]">{k.value}</div>
          {k.sub && <div className="m-muted text-[11px]">{k.sub}</div>}
        </div>
      ))}
    </div>
  );
}

export interface TaskItem { id: string; title: string; sub?: string; meta?: string; tone?: Tone; checks?: string[] }
/** Sarcini cu „Făcut” (local) și, opțional, puncte de bifat; „Făcut” cere toate punctele bifate. */
export function Tasks({ title, items, onDone }: { title: string; items: TaskItem[]; onDone?: (id: string) => void }) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState<Record<string, Set<number>>>({});
  const left = items.length - done.size;
  return (
    <Panel title={title} right={<span className={`m-chip font-semibold ${left === 0 ? TONE.ok : TONE.info}`} data-tasks-left>{left === 0 ? "Toate gata" : `${left} rămase`}</span>}>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
        <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(done.size / Math.max(1, items.length)) * 100}%` }} />
      </div>
      <ul className="space-y-2.5" data-widget="tasks">
        {items.map((t) => {
          const c = checked[t.id] ?? new Set<number>();
          const total = t.checks?.length ?? 0;
          const ready = !t.checks || c.size === total;
          const isDone = done.has(t.id);
          const edge = isDone ? "border-l-emerald-400" : t.tone === "bad" ? "border-l-rose-400" : t.tone === "warn" ? "border-l-amber-400" : ready ? "border-l-emerald-400" : "border-l-cyan-400";
          return (
            <li key={t.id} className={`rounded-2xl border border-l-4 border-[var(--m-border)] ${edge} bg-white/[0.03] p-3 ${isDone ? "bg-emerald-500/10" : ""}`} data-task={t.id} data-task-done={isDone || undefined}>
              <div className="flex items-start gap-3">
                {(!t.checks || isDone) && <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-sm font-bold ${isDone ? "border-emerald-400 bg-emerald-400 text-[#04101c]" : "border-[var(--m-border-strong)] text-[var(--m-muted)]"}`} aria-hidden>{isDone ? "✓" : ""}</span>}
                <div className="min-w-0 flex-1">
                  <div className={`text-base font-semibold leading-tight text-[var(--m-text-strong)] ${isDone ? "line-through decoration-emerald-400/70" : ""}`}>{t.title}</div>
                  {t.sub && <div className="m-muted mt-0.5 text-sm">{t.sub}</div>}
                </div>
                {t.meta && <span className={`m-chip ${TONE[t.tone ?? "muted"]}`}>{t.meta}</span>}
                {total > 0 && !isDone && <span className="m-chip shrink-0 font-semibold" data-task-progress>{c.size}/{total}</span>}
              </div>
              {t.checks && !isDone && (
                <div className="mt-2 space-y-1.5">
                  {t.checks.map((ch, i) => (
                    <label key={ch} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm ${c.has(i) ? "border-emerald-400/50 bg-emerald-500/10 text-[var(--m-text-strong)]" : "border-[var(--m-border)]"}`}>
                      <input type="checkbox" checked={c.has(i)} onChange={() => { const n = new Set(c); if (n.has(i)) n.delete(i); else n.add(i); setChecked({ ...checked, [t.id]: n }); }} className="m-check" />
                      {ch}
                    </label>
                  ))}
                </div>
              )}
              {!isDone && (
                <button type="button" disabled={!ready} onClick={() => { setDone(new Set(done).add(t.id)); onDone?.(t.id); }}
                  className={`mt-2.5 min-h-11 w-full rounded-xl text-sm font-semibold transition-colors ${ready ? "bg-emerald-500 text-[#04101c] hover:bg-emerald-400" : "cursor-not-allowed border border-dashed border-[var(--m-border)] text-[var(--m-muted)]"}`}
                  aria-label={`Făcut: ${t.title}`}>
                  {ready ? "✓ Marchează ca făcut" : `Bifează pașii (${c.size} din ${total})`}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/** Tabel cu file de filtrare (tabs) pe o coloană și selecție de rând. */
export function Table({ title, cols, rows, tabs, tabCol, onSelect, selected, right }: {
  title: string; cols: string[]; rows: Cell[][]; tabs?: string[]; tabCol?: number; onSelect?: (i: number) => void; selected?: number; right?: ReactNode;
}) {
  const [tab, setTab] = useState(0);
  const text = (c: Cell) => (typeof c === "string" ? c : c.t);
  const shown = rows.map((r, i) => [r, i] as const).filter(([r]) => !tabs || tab === 0 || tabCol === undefined || text(r[tabCol]) === tabs[tab]);
  return (
    <Panel title={title} right={right}>
      {tabs && (
        <div className="mb-2 flex flex-wrap gap-1" role="tablist">
          {tabs.map((t, i) => <button key={t} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={`m-chip ${tab === i ? "bg-[color-mix(in_srgb,var(--m-accent)_18%,transparent)] text-[var(--m-text-strong)]" : ""}`}>{t} ({i === 0 ? rows.length : rows.filter((r) => tabCol !== undefined && text(r[tabCol]) === t).length})</button>)}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" data-widget="table">
          <thead className="m-muted text-xs"><tr>{cols.map((c) => <th key={c} className="whitespace-nowrap py-1 pr-3 font-medium">{c}</th>)}</tr></thead>
          <tbody>{shown.map(([r, i]) => (
            <tr key={i} onClick={onSelect ? () => onSelect(i) : undefined} className={`border-t border-[var(--m-border)] ${onSelect ? "cursor-pointer hover:bg-white/5" : ""} ${selected === i ? "bg-[color-mix(in_srgb,var(--m-accent)_10%,transparent)]" : ""}`}>
              {r.map((c, j) => <td key={j} className={`py-1.5 pr-3 align-top ${j === 0 ? "whitespace-nowrap" : ""}`}><Badge c={c} /></td>)}
            </tr>))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function Bars({ title, items, unit = "" }: { title: string; items: { label: string; value: number; max?: number; tone?: Tone; text?: string }[]; unit?: string }) {
  const max = Math.max(...items.map((i) => i.max ?? i.value));
  return (
    <Panel title={title}>
      <ul className="space-y-2 text-sm" data-widget="bars">
        {items.map((i) => (
          <li key={i.label} className="grid grid-cols-[7rem_1fr_auto] items-center gap-2">
            <span className="truncate">{i.label}</span>
            <span className="h-2.5 rounded-full bg-white/10"><span className="block h-full rounded-full" style={{ width: `${Math.round((i.value / (i.max ?? max)) * 100)}%`, background: BAR[i.tone ?? "info"] }} /></span>
            <span className="m-muted whitespace-nowrap text-xs">{i.text ?? `${i.value.toLocaleString("ro-RO")}${unit}`}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function Line({ title, labels, series, unit = "" }: { title: string; labels: string[]; series: { name: string; points: (number | null)[]; color: string; dashed?: boolean }[]; unit?: string }) {
  const W = 560, H = 200, P = 34;
  const all = series.flatMap((s) => s.points.filter((p): p is number => p !== null));
  const min = Math.min(0, ...all), max = Math.max(...all) * 1.1 || 1;
  const x = (i: number) => P + (i * (W - P - 8)) / Math.max(1, labels.length - 1);
  const y = (v: number) => H - 22 - ((v - min) / (max - min)) * (H - 40);
  return (
    <Panel title={title}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={title} data-widget="line">
        {[0, 0.5, 1].map((f) => <line key={f} x1={P} x2={W - 8} y1={y(min + f * (max - min))} y2={y(min + f * (max - min))} stroke="var(--m-border)" />)}
        {[0, 1].map((f) => <text key={f} x="2" y={y(min + f * (max - min)) + 4} fontSize="10" fill="var(--m-muted)">{Math.round(min + f * (max - min)).toLocaleString("ro-RO")}{unit}</text>)}
        {series.map((s) => {
          const pts = s.points.map((v, i) => (v === null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`)).filter(Boolean).join(" ");
          return <g key={s.name}><polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.4" strokeDasharray={s.dashed ? "6 5" : undefined} />{s.points.map((v, i) => v === null ? null : <circle key={i} cx={x(i)} cy={y(v)} r="2.8" fill={s.color}><title>{`${s.name}, ${labels[i]}: ${v.toLocaleString("ro-RO")}${unit}`}</title></circle>)}</g>;
        })}
        {labels.map((l, i) => (labels.length <= 12 || i % 2 === 0) && <text key={l + i} x={x(i)} y={H - 4} fontSize="10" fill="var(--m-muted)" textAnchor="middle">{l}</text>)}
      </svg>
      <div className="m-muted flex flex-wrap gap-3 text-xs">{series.map((s) => <span key={s.name}><i className="mr-1 inline-block h-1 w-4 align-middle" style={{ background: s.color }} />{s.name}</span>)}</div>
    </Panel>
  );
}

export function Donut({ title, parts, center }: { title: string; parts: { label: string; value: number; color: string }[]; center: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const ends = parts.map((_, i) => parts.slice(0, i + 1).reduce((s, p) => s + p.value, 0));
  return (
    <Panel title={title}>
      <div className="flex flex-wrap items-center gap-4" data-widget="donut">
        <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={title}>
          {parts.map((p, i) => { const a0 = ((ends[i] - p.value) / total) * Math.PI * 2, a1 = (ends[i] / total) * Math.PI * 2; const big = a1 - a0 > Math.PI ? 1 : 0;
            return <path key={p.label} d={`M${60 + 50 * Math.sin(a0)},${60 - 50 * Math.cos(a0)} A50,50 0 ${big} 1 ${60 + 50 * Math.sin(a1)},${60 - 50 * Math.cos(a1)}`} stroke={p.color} strokeWidth="16" fill="none"><title>{p.label}</title></path>; })}
          <text x="60" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--m-text-strong)">{center}</text>
        </svg>
        <ul className="space-y-1 text-sm">{parts.map((p) => <li key={p.label}><i className="mr-2 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: p.color }} />{p.label} <span className="m-muted">{((p.value / total) * 100).toFixed(1)}%</span></li>)}</ul>
      </div>
    </Panel>
  );
}

export function Pipeline({ title, steps, note }: { title: string; steps: { label: string; sub?: string; value: number }[]; note?: string }) {
  return (
    <Panel title={title}>
      <ol className="grid grid-cols-2 gap-1 sm:grid-cols-4" data-widget="pipeline">
        {steps.map((s, i) => (
          <li key={s.label} className={`rounded-lg px-3 py-2 text-center ${i === steps.length - 1 ? "bg-emerald-500/25" : "bg-cyan-500/10"} border border-[var(--m-border)]`}>
            <div className="text-xs font-semibold">{s.label}</div>{s.sub && <div className="m-muted text-[11px]">{s.sub}</div>}
            <div className="font-display text-2xl font-bold text-[var(--m-text-strong)]">{s.value}</div>
          </li>
        ))}
      </ol>
      {note && <p className="m-muted mt-2 text-xs">{note}</p>}
    </Panel>
  );
}

const MONTHS_RO = ["Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie", "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie"];
/** Calendar lunar cu navigare; `events` pe zi (yyyy-mm-dd → text). */
export function Calendar({ title, start, events }: { title: string; start: string; events: Record<string, string> }) {
  const [ym, setYm] = useState(() => [Number(start.slice(0, 4)), Number(start.slice(5, 7)) - 1] as [number, number]);
  const [pick, setPick] = useState<string | null>(null);
  const first = new Date(Date.UTC(ym[0], ym[1], 1)), days = new Date(Date.UTC(ym[0], ym[1] + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const key = (d: number) => `${ym[0]}-${String(ym[1] + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const move = (n: number) => setYm(([y, m]) => { const t = m + n; return [y + Math.floor(t / 12), ((t % 12) + 12) % 12]; });
  const monthEvents = Object.entries(events).filter(([k]) => k.startsWith(key(1).slice(0, 7))).sort();
  return (
    <Panel title={title} right={<div className="flex items-center gap-1 text-sm"><button type="button" className="m-chip" aria-label="Luna anterioară" onClick={() => move(-1)}>‹</button><span data-cal-month>{MONTHS_RO[ym[1]]} {ym[0]}</span><button type="button" className="m-chip" aria-label="Luna următoare" onClick={() => move(1)}>›</button></div>}>
      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 sm:grid-cols-[auto_1fr]" data-widget="calendar">
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"].map((d) => <div key={d} className="m-muted">{d}</div>)}
          {Array.from({ length: lead }, (_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: days }, (_, i) => { const k = key(i + 1); const ev = events[k]; return (
            <button key={k} type="button" onClick={() => setPick(k)} className={`h-7 w-7 rounded-full ${ev ? "bg-emerald-500/30 font-bold text-[var(--m-text-strong)]" : ""} ${pick === k ? "ring-2 ring-[var(--m-accent)]" : ""}`} aria-label={`${i + 1} ${MONTHS_RO[ym[1]]}${ev ? `: ${ev}` : ""}`}>{i + 1}</button>); })}
        </div>
        <ul className="space-y-1 text-sm">
          {(pick && events[pick] ? [[pick, events[pick]] as const] : monthEvents).map(([k, v]) => <li key={k}><span className="m-muted mr-2">{k.slice(8)}.{k.slice(5, 7)}</span>{v}</li>)}
          {monthEvents.length === 0 && <li className="m-muted">Nimic programat luna aceasta.</li>}
        </ul>
      </div>
    </Panel>
  );
}

/** Calendar de etape (Gantt) pe zile, cu segmente colorate. */
export function Gantt({ title, scale, rows }: { title: string; scale: string[]; rows: { label: string; segs: { from: number; to: number; label: string; tone: Tone }[] }[] }) {
  const n = scale.length;
  return (
    <Panel title={title}>
      <div className="overflow-x-auto" data-widget="gantt">
        <div className="min-w-[520px] text-xs">
          <div className="grid grid-cols-[8rem_1fr]"><div /><div className="grid" style={{ gridTemplateColumns: `repeat(${n},1fr)` }}>{scale.map((s) => <div key={s} className="m-muted text-center">{s}</div>)}</div></div>
          {rows.map((r) => (
            <div key={r.label} className="mt-1 grid grid-cols-[8rem_1fr] items-center">
              <div className="truncate pr-2">{r.label}</div>
              <div className="relative h-6 rounded bg-white/5">
                {r.segs.map((s) => <div key={s.label + s.from} className="absolute top-0.5 flex h-5 items-center justify-center truncate rounded px-1 text-[10px] font-semibold text-slate-900" style={{ left: `${(s.from / n) * 100}%`, width: `${((s.to - s.from) / n) * 100}%`, background: BAR[s.tone] }} title={s.label}>{s.label}</div>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

/** Harta reală a României (OpenStreetMap / satelit) cu puncte colorate și legendă care filtrează. */
export function MapRO({ title, points, legend }: { title: string; points: { at: GeoPoint; tone: Tone; label: string }[]; legend: { tone: Tone; label: string; count?: number }[] }) {
  const [hide, setHide] = useState<Set<Tone>>(new Set());
  const shown = points.filter((p) => !hide.has(p.tone));
  return (
    <Panel title={title}>
      <div data-widget="map">
        <RealMap markers={shown.map((p) => ({ lat: p.at.lat, lng: p.at.lng, label: p.label, color: BAR[p.tone] }))} height="h-80" label={title} />
        {shown.map((p, i) => <span key={i} hidden data-map-point={p.tone} />)}
      </div>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {legend.map((l) => <button key={l.label} type="button" aria-pressed={!hide.has(l.tone)} onClick={() => setHide((h) => { const n = new Set(h); if (n.has(l.tone)) n.delete(l.tone); else n.add(l.tone); return n; })} className="m-chip"><i className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: BAR[l.tone] }} />{l.label}{l.count !== undefined && ` · ${l.count}`}</button>)}
      </div>
    </Panel>
  );
}

/** Coada de aprobări: Aprobă / Respinge, local (decizia umană rămâne a fondatorului). */
export function Queue({ title, items }: { title: string; items: { id: string; title: string; by: string; text: string }[] }) {
  const [state, setState] = useState<Record<string, "aprobat" | "respins">>({});
  const open = items.filter((i) => !state[i.id]).length;
  return (
    <Panel title={`${title} (${open})`}>
      <ul className="space-y-2" data-widget="queue">
        {items.map((i) => (
          <li key={i.id} className="rounded-lg border border-[var(--m-border)] p-2" data-queue-item={i.id}>
            <div className="flex items-center gap-2"><span className="font-semibold text-[var(--m-text-strong)]">{i.title}</span>
              <span className={`m-chip ml-auto ${state[i.id] === "aprobat" ? TONE.ok : state[i.id] === "respins" ? TONE.bad : TONE.warn}`}>{state[i.id] ?? "în așteptare"}</span></div>
            <div className="m-muted text-xs">Propus de: {i.by} · {i.text}</div>
            {!state[i.id] && <div className="mt-1 flex gap-2"><button type="button" className={`m-chip ${TONE.ok}`} onClick={() => setState({ ...state, [i.id]: "aprobat" })}>Aprobă</button><button type="button" className={`m-chip ${TONE.bad}`} onClick={() => setState({ ...state, [i.id]: "respins" })}>Respinge</button></div>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Butoane de acțiune rapidă: în demo confirmă local, fără efect pe server. */
export function Actions({ title, items }: { title: string; items: string[] }) {
  const [last, setLast] = useState<string | null>(null);
  const body = (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-widget="actions">
        {items.map((a) => <button key={a} type="button" onClick={() => setLast(a)} className="rounded-xl border border-[var(--m-border)] bg-white/5 px-3 py-2.5 text-sm font-semibold hover:bg-white/10">{a}</button>)}
      </div>
      <p role="status" className="m-muted mt-2 min-h-4 text-xs">{last ? `„${last}”: deschis în modul demonstrativ (nu se salvează nimic).` : ""}</p>
    </>
  );
  /** Fără titlu: butoanele stau direct în panoul părinte (fără panou în panou). */
  return title ? <Panel title={title}>{body}</Panel> : <div className="mt-2">{body}</div>;
}

export function Progress({ value, max, label, tone = "info" }: { value: number; max: number; label?: string; tone?: Tone }) {
  return (
    <div data-widget="progress">
      <div className="h-3 rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: BAR[tone] }} /></div>
      {label && <div className="m-muted mt-1 text-xs">{label}</div>}
    </div>
  );
}

export function Fields({ fields }: { fields: [string, Cell][] }) {
  return <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">{fields.map(([k, v]) => <Fragment key={k}><dt className="m-muted">{k}</dt><dd className="min-w-0 break-words [&_.m-chip]:whitespace-normal"><Badge c={v} /></dd></Fragment>)}</dl>;
}

/**
 * Navigarea modulelor „Mobile Remote”: pe PC, file sus și conținut pe toată lățimea (ca restul paginilor);
 * pe Telefon (comutatorul din antet), bară de navigare jos, ca în machete. Rama o pune consola.
 */
export function Phone({ tabs, children }: { tabs: string[]; children: (tab: string) => ReactNode }) {
  const [tab, setTab] = useState(tabs[0]);
  const { device, narrow } = useDevice();
  const nav = (bottom: boolean) => (
    <nav
      className={bottom
        ? `${narrow ? "fixed inset-x-0 bottom-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]" : "sticky bottom-0"} z-30 grid gap-1 border-t border-[var(--m-border)] bg-[color-mix(in_srgb,var(--m-bg)_94%,transparent)] px-2 pt-2 backdrop-blur`
        : "grid gap-1 rounded-xl border border-[var(--m-border)] bg-[var(--m-panel-strong)] p-1"}
      style={{ gridTemplateColumns: `repeat(${tabs.length},1fr)` }} aria-label="Navigare aplicație" data-phone-nav>
      {tabs.map((t) => (
        <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => { setTab(t); if (narrow) window.scrollTo({ top: 0 }); }}
          className={`min-h-11 rounded-xl px-1 text-[13px] font-semibold transition-colors ${tab === t ? "bg-[var(--m-accent)] text-[var(--m-bg)]" : "m-muted hover:text-white"}`}>{t}</button>
      ))}
    </nav>
  );
  return device === "telefon"
    ? <div className={`space-y-3 ${narrow ? "pb-24" : ""}`} data-phone="telefon">{children(tab)}{nav(true)}</div>
    : <div className="space-y-3" data-phone="pc">{nav(false)}<div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-2 [&>*]:min-w-0 xl:[&>*:first-child]:col-span-2 xl:[&>[data-widget=kpis]]:col-span-2">{children(tab)}</div></div>;
}
