"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MODULES, PAGES, type ModuleId } from "@/lib/ica/vama/pages";
import { CATEGORIES, COMPATIBLE, socketById, type Operation } from "@/lib/ica/vama/sockets";

/**
 * MASTER/A19 — VAMA: panoul de conectare. Stânga: compartimentele ICA (V01–V18); dreapta: elementele paginii alese;
 * cablurile = mufele din registru. Matricea de operațiuni se editează doar ca CIORNĂ locală (nepublicată): publicarea
 * versionată cere aprobare și nu acordă granturi; serverul refuză implicit.
 */
const OPS: [Operation, string][] = [["vizualizare", "Vizualizare"], ["introducere", "Introducere"], ["modificare", "Modificare"], ["descarcare", "Descărcare"], ["export", "Export"], ["aprobare", "Aprobare"], ["executare", "Executare"]];
const COLORS = ["#38bdf8", "#facc15", "#4ade80", "#f472b6", "#a78bfa", "#fb923c", "#2dd4bf", "#f87171"];
const CATS = Object.entries(CATEGORIES) as [keyof typeof CATEGORIES, string][];

export function VamaBoard() {
  const [pageId, setPageId] = useState("A05");
  const page = PAGES.find((p) => p.id === pageId)!;
  const base = useMemo(() => Object.fromEntries(page.mufe.map((m) => [m.element + "|" + m.socket, new Set(m.ops)])), [page]);
  const [draft, setDraft] = useState<Record<string, Set<Operation>>>({});
  const ops = (key: string) => draft[key] ?? base[key];
  const dirty = Object.keys(draft).some((k) => base[k] && (draft[k].size !== base[k].size || [...draft[k]].some((o) => !base[k].has(o))));
  const toggle = (key: string, op: Operation) => setDraft((d) => { const cur = new Set(d[key] ?? base[key]); if (cur.has(op)) cur.delete(op); else cur.add(op); return { ...d, [key]: cur }; });
  const rowH = 30, top = 18, H = Math.max(CATS.length, page.mufe.length) * rowH + top * 2;

  return (
    <div className="space-y-3" data-master-page="A19">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">VAMA — panoul de conectare</h1>
        <span className="m-chip border-amber-400/60 font-bold text-amber-300" data-demo-badge>CONFIGURAȚIE DEMO</span>
        <span className={`m-chip ${dirty ? "border-amber-400/60 text-amber-300" : ""}`} data-vama-mode>{dirty ? "Mod: ciornă (nepublicată)" : "Mod: as-built"}</span>
        <label className="ml-auto flex items-center gap-1 text-sm"><span className="m-muted">Pagina</span>
          <select aria-label="Pagina" value={pageId} onChange={(e) => { setPageId(e.target.value); setDraft({}); }} className="max-w-[16rem] rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1">
            {(Object.keys(MODULES) as ModuleId[]).map((mod) => (
              <optgroup key={mod} label={`${mod} ${MODULES[mod].name}`}>
                {PAGES.filter((p) => p.module === mod && p.mufe.length).map((p) => <option key={p.id} value={p.id}>{p.id} {p.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      <section className="m-panel overflow-x-auto p-3" aria-label="Panoul de mufe">
        <svg viewBox={`0 0 760 ${H}`} className="h-auto w-full min-w-[560px]" role="img" aria-label={`Cablurile paginii ${page.id}`} data-vama-board>
          {CATS.map(([id, name], i) => { const y = top + i * rowH; const used = page.mufe.some((m) => m.socket.startsWith(id)); return (
            <g key={id}><rect x="4" y={y - 11} width="190" height="22" rx="6" fill={used ? "rgb(34 211 238 / 0.15)" : "rgb(255 255 255 / 0.03)"} stroke="var(--m-border)" />
              <text x="14" y={y + 4} fontSize="11" fill={used ? "#fff" : "var(--m-muted)"}>{id} {name}</text>
              <circle cx="206" cy={y} r="5" style={{ fill: used ? "var(--m-accent)" : "var(--m-bg-2)" }} stroke="var(--m-border-strong)" /></g>); })}
          {page.mufe.map((m, i) => {
            const y = top + i * rowH, ci = CATS.findIndex(([id]) => m.socket.startsWith(id)), y0 = top + ci * rowH, c = COLORS[i % COLORS.length];
            const s = socketById.get(m.socket);
            return (
              <g key={m.element + m.socket} data-cable={m.socket}>
                <path d={`M206,${y0} C380,${y0} 380,${y} 554,${y}`} fill="none" stroke={c} strokeWidth="2.4" strokeDasharray={s?.source ? undefined : "5 4"} className="m-arc" style={{ color: c }} />
                <circle cx="554" cy={y} r="5" fill={c} />
                <rect x="566" y={y - 11} width="190" height="22" rx="6" fill="rgb(255 255 255 / 0.04)" stroke="var(--m-border)" />
                <text x="576" y={y + 4} fontSize="11" fill="#fff">{m.element}{s?.source ? "" : " (sursă lipsă)"}</text>
              </g>);
          })}
        </svg>
        <p className="m-muted mt-1 text-xs">Linie punctată = priza nu are încă sursă în turnul ICA. Pagina: {page.id} {page.title} · {MODULES[page.module].name} · stare {page.status}.</p>
      </section>

      <section className="m-panel overflow-x-auto p-3" aria-label="Matricea de operațiuni">
        <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Matricea de operațiuni — {page.id} {page.title}</h2>
        <table className="w-full min-w-[640px] text-sm" data-vama-matrix>
          <thead className="m-muted text-xs"><tr><th className="py-1 pr-2 text-left">Element · priză · domeniu</th>{OPS.map(([, l]) => <th key={l} className="px-1">{l}</th>)}</tr></thead>
          <tbody>{page.mufe.map((m) => { const key = m.element + "|" + m.socket; const s = socketById.get(m.socket); const cur = ops(key); return (
            <tr key={key} className="border-t border-[var(--m-border)]">
              <td className="py-1 pr-2">{m.element}<div className="m-muted text-[11px]">{m.socket} · {s?.type} · {m.domain}</div></td>
              {OPS.map(([op, l]) => { const ok = s ? COMPATIBLE[s.type].includes(op) : false; return (
                <td key={op} className="px-1 text-center"><input type="checkbox" aria-label={`${l} ${m.element}`} disabled={!ok} checked={cur.has(op)} onChange={() => toggle(key, op)} className="h-4 w-4 accent-cyan-400 disabled:opacity-25" /></td>); })}
            </tr>); })}</tbody>
        </table>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <button type="button" className="m-chip" disabled={!dirty} onClick={() => setDraft({})}>Revino la as-built</button>
          <button type="button" className="m-chip opacity-50" disabled title="Publicarea versionată a configurației cere aprobarea fondatorului (pasul următor)">Publică versiunea</button>
          <Link href="/master/vama" className="m-chip">Matricea celor 150 de pagini</Link>
          <span className="m-muted text-xs">Ciorna nu se salvează și nu schimbă accesul nimănui. Operațiile incompatibile cu tipul prizei sunt blocate.</span>
        </div>
      </section>
    </div>
  );
}
