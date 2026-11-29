"use client";

import { useEffect, useMemo, useState } from "react";
import { MODULES, PAGES, type ModuleId } from "@/lib/ica/vama/pages";
import { COMPATIBLE, SOCKETS, socketById, type Operation, type SocketType } from "@/lib/ica/vama/sockets";

/**
 * MASTER / Interface Builder (macheta 04). Compune o pagină din widgeturi înregistrate, fiecare legat la o priză VAMA
 * cu o operațiune compatibilă. Ciorna se ține în browser (localStorage); istoric cu anulare / refacere.
 * Configurația UI e separată de drepturi: nu acordă granturi. „Publică” cere validare + aprobarea fondatorului.
 */
export type WidgetKind = "indicator" | "tabel" | "grafic" | "harta" | "calendar" | "formular" | "card" | "progres" | "documente" | "kanban";
const LIB: { kind: WidgetKind; label: string; types: SocketType[] }[] = [
  { kind: "indicator", label: "Indicator", types: ["METRIC"] },
  { kind: "tabel", label: "Tabel", types: ["COLLECTION", "DATA"] },
  { kind: "grafic", label: "Grafic", types: ["METRIC", "ANALYSIS"] },
  { kind: "harta", label: "Hartă", types: ["COLLECTION", "DATA"] },
  { kind: "calendar", label: "Calendar", types: ["COLLECTION", "EVENT"] },
  { kind: "formular", label: "Formular", types: ["DATA", "COLLECTION", "ACTION"] },
  { kind: "card", label: "Card", types: ["DATA", "METRIC"] },
  { kind: "progres", label: "Progres", types: ["METRIC"] },
  { kind: "documente", label: "Documente", types: ["DOCUMENT"] },
  { kind: "kanban", label: "Kanban", types: ["COLLECTION"] },
];
export interface Placed { id: string; kind: WidgetKind; title: string; w: number; h: number; socket: string; op: Operation; domain: string }
const DOMAINS = ["propriu", "gospodaria", "teritoriu", "regiune", "toate", "atribuit", "public"];

/** Validarea unui widget (exportată pentru teste): priză existentă, cu sursă, compatibilă cu tipul widgetului și cu operațiunea. */
export function validateWidget(w: Placed): string[] {
  const errs: string[] = [];
  const s = socketById.get(w.socket);
  const lib = LIB.find((l) => l.kind === w.kind)!;
  if (!s) return ["priza nu există în catalog"];
  if (!s.source) errs.push(`priza ${s.id} nu are încă sursă în turnul ICA`);
  if (!lib.types.includes(s.type)) errs.push(`widgetul ${lib.label} nu acceptă prize de tip ${s.type}`);
  if (!COMPATIBLE[s.type].includes(w.op)) errs.push(`operațiunea „${w.op}” nu e compatibilă cu tipul ${s.type}`);
  if (w.domain === "public" && s.classification !== "public") errs.push("o priză ne-publică nu se poate expune pe domeniul public");
  if (w.w < 2 || w.w > 12 || w.h < 1 || w.h > 6) errs.push("dimensiuni în afara grilei (lățime 2–12, înălțime 1–6)");
  return errs;
}

const START: Placed[] = [
  { id: "w1", kind: "harta", title: "Hartă România – Gospodării", w: 8, h: 4, socket: "V03.001", op: "vizualizare", domain: "toate" },
  { id: "w2", kind: "indicator", title: "Efectiv actual", w: 4, h: 2, socket: "V04.002", op: "vizualizare", domain: "toate" },
];

function firstSocketFor(kind: WidgetKind) {
  const lib = LIB.find((l) => l.kind === kind)!;
  return SOCKETS.find((s) => s.source && lib.types.includes(s.type)) ?? SOCKETS[0];
}

export function InterfaceBuilder() {
  const [pageId, setPageId] = useState("A01");
  const key = `master-builder:${pageId}`;
  const [hist, setHist] = useState<{ past: Placed[][]; now: Placed[]; future: Placed[][] }>({ past: [], now: START, future: [] });
  const [sel, setSel] = useState<string | null>("w1");
  const [device, setDevice] = useState<"desktop" | "mobil">("desktop");
  const [saved, setSaved] = useState<string | null>(null);
  const [dragKind, setDragKind] = useState<WidgetKind | null>(null);

  // Încarcă ciorna paginii din browser (dacă există).
  useEffect(() => {
    let draft: Placed[] | null = null;
    try { const raw = localStorage.getItem(key); draft = raw ? (JSON.parse(raw) as Placed[]) : null; } catch { draft = null; }
    const t = setTimeout(() => { setHist({ past: [], now: draft ?? (pageId === "A01" ? START : []), future: [] }); setSel(null); setSaved(draft ? "ciornă încărcată din browser" : null); }, 0);
    return () => clearTimeout(t);
  }, [key, pageId]);

  const commit = (next: Placed[]) => setHist((h) => ({ past: [...h.past.slice(-30), h.now], now: next, future: [] }));
  const undo = () => setHist((h) => (h.past.length ? { past: h.past.slice(0, -1), now: h.past[h.past.length - 1], future: [h.now, ...h.future] } : h));
  const redo = () => setHist((h) => (h.future.length ? { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1) } : h));
  const add = (kind: WidgetKind) => {
    const s = firstSocketFor(kind);
    const w: Placed = { id: `w${crypto.randomUUID().slice(0, 8)}`, kind, title: LIB.find((l) => l.kind === kind)!.label, w: 4, h: 2, socket: s.id, op: COMPATIBLE[s.type][0], domain: "toate" };
    commit([...hist.now, w]); setSel(w.id);
  };
  const update = (patch: Partial<Placed>) => commit(hist.now.map((w) => (w.id === sel ? { ...w, ...patch } : w)));
  const remove = () => { commit(hist.now.filter((w) => w.id !== sel)); setSel(null); };
  const move = (dir: -1 | 1) => { const i = hist.now.findIndex((w) => w.id === sel); const j = i + dir; if (i < 0 || j < 0 || j >= hist.now.length) return; const n = [...hist.now]; [n[i], n[j]] = [n[j], n[i]]; commit(n); };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(hist.now)); setSaved(`ciornă salvată în browser la ${new Date().toLocaleTimeString("ro-RO")}`); } catch { setSaved("browserul nu permite salvarea ciornei"); } };

  const current = hist.now.find((w) => w.id === sel) ?? null;
  const errors = useMemo(() => Object.fromEntries(hist.now.map((w) => [w.id, validateWidget(w)])), [hist.now]);
  const valid = hist.now.length > 0 && Object.values(errors).every((e) => e.length === 0);
  const lib = current ? LIB.find((l) => l.kind === current.kind)! : null;
  const socketsFor = lib ? SOCKETS.filter((s) => lib.types.includes(s.type)) : [];
  const curSocket = current ? socketById.get(current.socket) : undefined;
  const page = PAGES.find((p) => p.id === pageId)!;

  return (
    <div className="space-y-3" data-master-page="BUILDER">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Interface Builder</h1>
        <span className="m-chip border-amber-400/60 text-amber-300" data-builder-mode>Ciornă (nepublicată)</span>
        <label className="flex items-center gap-1 text-sm"><span className="m-muted">Pagina</span>
          <select aria-label="Pagina editată" value={pageId} onChange={(e) => setPageId(e.target.value)} className="max-w-[14rem] rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1">
            {(Object.keys(MODULES) as ModuleId[]).map((m) => <optgroup key={m} label={`${m} ${MODULES[m].name}`}>{PAGES.filter((p) => p.module === m).map((p) => <option key={p.id} value={p.id}>{p.id} {p.title}</option>)}</optgroup>)}
          </select>
        </label>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <button type="button" className="m-chip" onClick={undo} disabled={!hist.past.length}>Anulează</button>
          <button type="button" className="m-chip" onClick={redo} disabled={!hist.future.length}>Refă</button>
          <button type="button" className="m-chip" onClick={save}>Salvează ciorna</button>
          <button type="button" className="m-chip opacity-60" disabled title={valid ? "Validare OK — publicarea cere aprobarea fondatorului" : "Corectează erorile de validare"}>Publică după validare</button>
        </div>
      </div>
      <p role="status" className="m-muted text-xs" data-builder-status>{saved ?? "Ciorna nu acordă drepturi; serverul refuză implicit orice priză neaprobată."} · Validare: {valid ? <b className="text-emerald-300">OK</b> : <b className="text-amber-300">de corectat</b>}</p>

      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[180px_1fr_300px]">
        <section className="m-panel p-3" aria-label="Bibliotecă widgeturi">
          <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Bibliotecă</h2>
          <p className="m-muted mb-2 text-[11px]">Trage pe pânză sau apasă.</p>
          <div className="grid grid-cols-2 gap-1.5" data-builder-library>
            {LIB.map((l) => <button key={l.kind} type="button" draggable onDragStart={() => setDragKind(l.kind)} onClick={() => add(l.kind)} className="rounded-lg border border-[var(--m-border)] bg-white/5 px-2 py-2 text-xs font-semibold hover:bg-white/10" aria-label={`Adaugă ${l.label}`}>{l.label}</button>)}
          </div>
        </section>

        <section className="m-panel p-3" aria-label="Editor pagină">
          <div className="mb-2 flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[var(--m-text-strong)]">Editor: {page.id} {page.title}</h2>
            <div className="ml-auto flex gap-1">{(["desktop", "mobil"] as const).map((d) => <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} className="m-chip">{d === "desktop" ? "Desktop" : "Mobil"}</button>)}</div>
          </div>
          <div
            className={`mx-auto grid min-h-[320px] gap-2 rounded-xl border-2 border-dashed border-[var(--m-border)] p-2 ${device === "mobil" ? "max-w-[380px] grid-cols-1" : "grid-cols-12"}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (dragKind) add(dragKind); setDragKind(null); }}
            data-builder-canvas
          >
            {hist.now.map((w) => {
              const errs = errors[w.id];
              return (
                <button key={w.id} type="button" onClick={() => setSel(w.id)} data-placed={w.kind}
                  className={`rounded-lg border p-2 text-left ${sel === w.id ? "border-[var(--m-accent)] ring-2 ring-[var(--m-accent)]" : "border-[var(--m-border)]"} ${errs.length ? "bg-rose-500/10" : "bg-white/5"}`}
                  style={device === "desktop" ? { gridColumn: `span ${w.w}`, minHeight: `${w.h * 48}px` } : { minHeight: `${Math.min(w.h, 3) * 44}px` }}>
                  <div className="text-sm font-semibold text-[var(--m-text-strong)]">{w.title}</div>
                  <div className="m-muted text-[11px]">{LIB.find((l) => l.kind === w.kind)!.label} · {w.socket} · {w.op}</div>
                  <span className="m-chip mt-1 inline-block border-amber-400/60 text-[10px] text-amber-300">DATE DEMO</span>
                  {errs.length > 0 && <div className="mt-1 text-[11px] text-rose-300">{errs[0]}</div>}
                </button>
              );
            })}
            {hist.now.length === 0 && <div className="m-muted col-span-12 self-center text-center text-sm">Pagină goală. Trage aici un widget din bibliotecă.</div>}
          </div>
        </section>

        <section className="m-panel space-y-2 p-3 text-sm" aria-label="Proprietăți widget">
          <h2 className="text-sm font-semibold text-[var(--m-text-strong)]">Proprietăți</h2>
          {!current ? <p className="m-muted">Selectează un widget de pe pânză.</p> : <>
            <label className="block"><span className="m-muted text-xs">Titlu</span><input aria-label="Titlu" value={current.title} onChange={(e) => update({ title: e.target.value })} className="mt-0.5 w-full rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" /></label>
            <div className="grid grid-cols-2 gap-2">
              <label><span className="m-muted text-xs">Lățime (2–12)</span><input aria-label="Lățime" type="number" min={2} max={12} value={current.w} onChange={(e) => update({ w: Number(e.target.value) })} className="mt-0.5 w-full rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" /></label>
              <label><span className="m-muted text-xs">Înălțime (1–6)</span><input aria-label="Înălțime" type="number" min={1} max={6} value={current.h} onChange={(e) => update({ h: Number(e.target.value) })} className="mt-0.5 w-full rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" /></label>
            </div>
            <label className="block"><span className="m-muted text-xs">Sursă date (priză VAMA)</span>
              <select aria-label="Priză VAMA" value={current.socket} onChange={(e) => { const s = socketById.get(e.target.value)!; update({ socket: s.id, op: COMPATIBLE[s.type].includes(current.op) ? current.op : COMPATIBLE[s.type][0] }); }} className="mt-0.5 w-full rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1">
                {socketsFor.map((s) => <option key={s.id} value={s.id}>{s.id} {s.name}{s.source ? "" : " (sursă lipsă)"}</option>)}
              </select>
            </label>
            <label className="block"><span className="m-muted text-xs">Operațiune</span>
              <select aria-label="Operațiune" value={current.op} onChange={(e) => update({ op: e.target.value as Operation })} className="mt-0.5 w-full rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1">
                {(["vizualizare", "introducere", "modificare", "descarcare", "export", "aprobare", "executare"] as Operation[]).map((o) => <option key={o} value={o} disabled={!curSocket || !COMPATIBLE[curSocket.type].includes(o)}>{o}</option>)}
              </select>
            </label>
            <label className="block"><span className="m-muted text-xs">Domeniu</span>
              <select aria-label="Domeniu" value={current.domain} onChange={(e) => update({ domain: e.target.value })} className="mt-0.5 w-full rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1">
                {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <div className="rounded-lg border border-[var(--m-border)] p-2 text-xs" data-builder-validation>
              {errors[current.id].length === 0 ? <span className="text-emerald-300">✓ Valid: priză cu sursă, operațiune compatibilă.</span> : <ul className="list-disc pl-4 text-rose-300">{errors[current.id].map((e) => <li key={e}>{e}</li>)}</ul>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className="m-chip" onClick={() => move(-1)}>↑ Mută</button>
              <button type="button" className="m-chip" onClick={() => move(1)}>↓ Mută</button>
              <button type="button" className="m-chip border-rose-400/60 text-rose-300" onClick={remove}>Șterge widgetul „{current.title}”</button>
            </div>
          </>}
        </section>
      </div>
    </div>
  );
}
