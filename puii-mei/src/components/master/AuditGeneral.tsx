"use client";

import { useMemo, useState } from "react";
import { Fields, Kpis, Panel, TONE, type Tone } from "./widgets";

/**
 * MASTER / Audit General (macheta 22): acces transversal, DOAR CITIRE. Date demo: în producție sursa e jurnalul unic
 * append-only (public.audit_events), cu detalii înainte / după redactate. Export doar autorizat (aici inactiv).
 */
type Ev = { id: string; at: string; actor: string; module: string; entity: string; action: string; result: [string, Tone]; corr: string; cat: string; before: string; after: string; reason: string };
const CATS = ["Operațional", "Financiar", "Veterinar", "Juridic", "AI", "VAMA", "ICA", "Sistem"];
const BASE: Omit<Ev, "id" | "at" | "corr">[] = [
  { actor: "Operator (Producție)", module: "Loturi", entity: "Lot L-024", action: "Închidere lot", result: ["Finalizat", "ok"], cat: "Operațional", before: "Lot deschis · 38 pui", after: "Lot închis · 38 pui", reason: "Finalizarea ciclului conform planului" },
  { actor: "Operator (Cântăriri)", module: "Cântăriri", entity: "Cântărire CNT-0857", action: "Înregistrare cântărire", result: ["Finalizat", "ok"], cat: "Operațional", before: "—", after: "112,4 kg carcasă", reason: "Cântărire la gospodărie" },
  { actor: "Medic veterinar", module: "Conformitate", entity: "Control CTL-104", action: "Confirmare stare sănătate", result: ["Aprobat", "ok"], cat: "Veterinar", before: "Programat", after: "Finalizat", reason: "Control veterinar planificat" },
  { actor: "Manager local", module: "Livrări", entity: "Tură T-921", action: "Planificare livrare", result: ["Finalizat", "ok"], cat: "Operațional", before: "—", after: "4 opriri", reason: "Livrări după cântărire" },
  { actor: "Responsabil financiar", module: "Decontări", entity: "Decont DEC-0517", action: "Generare decont lei/kg", result: ["Aprobat", "ok"], cat: "Financiar", before: "Necalculat", after: "3 / 1 lei/kg + rambursare", reason: "Decont după livrare acceptată" },
  { actor: "Sistem (automat)", module: "Sistem", entity: "Regula RUL-087", action: "Verificare conformitate", result: ["Excepție", "warn"], cat: "Sistem", before: "—", after: "Document expiră în 20 zile", reason: "Verificare zilnică" },
  { actor: "Administrator", module: "VAMA", entity: "Configurație A19", action: "Ciornă mufe (nepublicată)", result: ["Finalizat", "ok"], cat: "VAMA", before: "v0.2", after: "v0.3 ciornă", reason: "Previzualizare acces" },
  { actor: "AI Procurement", module: "Agenți AI", entity: "Propunere PRP-31", action: "Propunere aprovizionare", result: ["În așteptare", "info"], cat: "AI", before: "—", after: "Furaje 1.000 kg", reason: "Necesar 7 zile" },
  { actor: "Responsabil juridic", module: "Contracte", entity: "Contract CTR-0142", action: "Atașare document", result: ["Finalizat", "ok"], cat: "Juridic", before: "v1.1", after: "v1.2", reason: "Act adițional" },
  { actor: "Turn ICA", module: "ICA", entity: "Migrare turn v2", action: "Verificare reconstrucție", result: ["Finalizat", "ok"], cat: "ICA", before: "—", after: "0 abateri", reason: "Raport turn-migrare" },
];
const EVENTS: Ev[] = Array.from({ length: 40 }, (_, i) => {
  const b = BASE[i % BASE.length];
  const m = 59 - ((i * 13) % 60), h = 17 - Math.floor(i / 4);
  return { ...b, id: `EVT-00${78432 - i}`, at: `29.11.2026 ${String(Math.max(h, 6)).padStart(2, "0")}:${String(m).padStart(2, "0")}`, corr: `COR-2026-00${1739 - Math.floor(i / 5)}` };
});

export function AuditGeneral() {
  const [cat, setCat] = useState<string | null>(null);
  const [mod, setMod] = useState("toate");
  const [res, setRes] = useState("toate");
  const [sel, setSel] = useState(EVENTS[0].id);
  const [page, setPage] = useState(0);
  const list = useMemo(() => EVENTS.filter((e) => (!cat || e.cat === cat) && (mod === "toate" || e.module === mod) && (res === "toate" || e.result[0] === res)), [cat, mod, res]);
  const pages = Math.max(1, Math.ceil(list.length / 10));
  const shown = list.slice(page * 10, page * 10 + 10);
  const ev = EVENTS.find((e) => e.id === sel)!;
  const flow = EVENTS.filter((e) => e.corr === ev.corr);
  const sel2 = "rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1 text-sm";
  return (
    <div className="space-y-3" data-master-page="AUDIT">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Audit General</h1>
        <span className="m-chip border-amber-400/60 font-bold text-amber-300" data-demo-badge>DATE DEMO</span>
        <span className={`m-chip ${TONE.info}`}>Doar citire</span>
      </div>
      <Kpis items={[{ label: "Evenimente", value: "12.846" }, { label: "Aprobări", value: "2.436", tone: "ok" }, { label: "Excepții", value: "37", tone: "warn" }, { label: "Incidente", value: "6", tone: "bad" }]} />
      <Panel title="Filtre">
        <div className="flex flex-wrap gap-2">
          <label className="text-sm"><span className="m-muted mr-1">Modul</span><select aria-label="Modul audit" className={sel2} value={mod} onChange={(e) => { setMod(e.target.value); setPage(0); }}><option value="toate">Toate</option>{[...new Set(BASE.map((b) => b.module))].map((m) => <option key={m}>{m}</option>)}</select></label>
          <label className="text-sm"><span className="m-muted mr-1">Rezultat</span><select aria-label="Rezultat" className={sel2} value={res} onChange={(e) => { setRes(e.target.value); setPage(0); }}><option value="toate">Toate</option>{["Finalizat", "Aprobat", "Excepție", "În așteptare"].map((m) => <option key={m}>{m}</option>)}</select></label>
          <button type="button" className="m-chip" onClick={() => { setCat(null); setMod("toate"); setRes("toate"); setPage(0); }}>Resetează</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Categorii de audit">
          {CATS.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => { setCat(cat === c ? null : c); setPage(0); }} className="m-chip">{c}</button>)}
        </div>
      </Panel>
      <div className="grid grid-cols-1 items-start gap-3 [&>*]:min-w-0 xl:grid-cols-[2fr_1fr]">
        <Panel title={`Jurnal de audit (${list.length} evenimente)`} right={<span className="m-muted text-xs">cel mai nou primul</span>}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm" data-audit-table>
              <thead className="m-muted text-xs"><tr>{["ID", "Dată / oră", "Actor", "Modul", "Entitate", "Acțiune", "Rezultat"].map((h) => <th key={h} className="whitespace-nowrap py-1 pr-3 font-medium">{h}</th>)}</tr></thead>
              <tbody>{shown.map((e) => (
                <tr key={e.id} onClick={() => setSel(e.id)} className={`cursor-pointer border-t border-[var(--m-border)] hover:bg-white/5 ${sel === e.id ? "bg-[color-mix(in_srgb,var(--m-accent)_10%,transparent)]" : ""}`}>
                  <td className="whitespace-nowrap py-1.5 pr-3 font-mono text-xs">{e.id}</td><td className="whitespace-nowrap pr-3">{e.at}</td><td className="pr-3">{e.actor}</td><td className="pr-3">{e.module}</td><td className="pr-3">{e.entity}</td><td className="pr-3">{e.action}</td>
                  <td><span className={`m-chip ${TONE[e.result[1]]}`}>{e.result[0]}</span></td>
                </tr>))}
                {shown.length === 0 && <tr><td colSpan={7} className="m-muted py-3 text-center">Niciun eveniment pentru filtrele alese.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm"><button type="button" className="m-chip" disabled={page === 0} onClick={() => setPage(page - 1)}>‹</button><span data-audit-page>Pagina {page + 1} din {pages}</span><button type="button" className="m-chip" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>›</button></div>
        </Panel>
        <Panel title="Detalii eveniment" right={<span className={`m-chip ${TONE.ok}`}>doar vizualizare</span>}>
          <Fields fields={[["ID", ev.id], ["Dată", ev.at], ["Actor", ev.actor], ["Modul", ev.module], ["Entitate", ev.entity], ["Acțiune", ev.action], ["Rezultat", { t: ev.result[0], tone: ev.result[1] }], ["Corelare", ev.corr]]} />
          <div className="mt-2 grid gap-2 text-sm">
            <div className={`rounded-lg border p-2 ${TONE.muted}`}><b>Înainte:</b> {ev.before}</div>
            <div className={`rounded-lg border p-2 ${TONE.ok}`}><b>După:</b> {ev.after}</div>
            <div className="m-muted text-xs">Motiv: {ev.reason}. Date personale redactate.</div>
          </div>
          <button type="button" className="m-chip mt-2 opacity-60" disabled title="Exportul cere autorizare">Export autorizat</button>
        </Panel>
      </div>
      <Panel title={`Flux corelat (${ev.corr})`}>
        <ol className="flex flex-wrap items-center gap-2 text-sm" data-audit-flow>
          {flow.map((e, i) => <li key={e.id} className="flex items-center gap-2"><span className="rounded-lg border border-[var(--m-border)] px-2 py-1"><b>{e.module}</b> <span className="m-muted text-xs">{e.at.slice(11)}</span></span>{i < flow.length - 1 && <span aria-hidden>→</span>}</li>)}
        </ol>
      </Panel>
    </div>
  );
}
