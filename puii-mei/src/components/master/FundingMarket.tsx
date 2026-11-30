"use client";

import { useState } from "react";
import { available, confirm, distributePrincipal, listed, newFunding, reserve, type Funding } from "@/lib/funding";
import { Panel, TONE } from "./widgets";

/**
 * Piața de finanțare (E06 Rev.02), pe DATE DEMO: doar gospodării eligibile cu deviz aprobat, cu suma reală rămasă.
 * Rezervare + confirmare prin logica pură (fără suprafinanțare); la 100% gospodăria se delistează. Colectarea reală
 * de fonduri, contractele și plățile sunt BLOCATE până la validarea juridică și fiscală.
 */
const lei = (b: number) => `${(b / 100).toLocaleString("ro-RO", { maximumFractionDigits: 2 })} lei`;
const START = (): Funding[] => [
  newFunding("G-012 Vișani", 14500, 4500), // de finanțat 10.000 lei
  newFunding("G-018 Câmpeni", 9200, 1200),
  newFunding("G-021 Vama", 6000, 0),
];

export function FundingMarket() {
  const [list, setList] = useState<Funding[]>(START);
  const [amount, setAmount] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [seq, setSeq] = useState(1);
  const now = 0; // ceas demo fix: rezervările nu expiră în timpul previzualizării
  const contribute = (i: number) => {
    const f = list[i];
    const b = Math.round(Number((amount[f.householdId] ?? "").replace(",", ".")) * 100);
    const id = `demo-${seq}`;
    const r = reserve(f, { id, investorId: `I${seq}`, amount: b, now });
    if (!r.ok) { setMsg(`${f.householdId}: ${r.error}`); return; }
    const c = confirm(r.f, id, now);
    if (!c.ok) { setMsg(`${f.householdId}: ${c.error}`); return; }
    setList(list.map((x, j) => (j === i ? c.f : x)));
    setSeq(seq + 1);
    setMsg(`${f.householdId}: contribuție de ${lei(b)} simulată${c.f.status === "finantat" ? " · 100% finanțat, delistat" : ""}`);
  };
  const open = list.filter(listed), funded = list.filter((f) => !listed(f));
  return (
    <Panel title="Oportunități de finanțare (eligibile, deviz aprobat)" right={<span className={`m-chip ${TONE.warn}`}>simulare · colectarea reală e blocată</span>}>
      <ul className="space-y-2" data-funding-open>
        {open.map((f) => { const i = list.indexOf(f); const pct = Math.round((f.confirmed / f.target) * 100); return (
          <li key={f.householdId} className="rounded-lg border border-[var(--m-border)] p-2 text-sm" data-funding={f.householdId}>
            <div className="flex flex-wrap items-center gap-2"><b>{f.householdId}</b><span className={`m-chip ${f.status === "partial" ? TONE.info : TONE.ok}`}>{f.status === "partial" ? "parțial finanțat" : "disponibil"}</span>
              <span className="m-muted ml-auto">de finanțat {lei(f.target)} · finanțat {lei(f.confirmed)} · disponibil <b data-available>{lei(available(f, now))}</b></span></div>
            <div className="mt-1 h-2 rounded bg-white/10"><div className="h-full rounded bg-teal-400" style={{ width: `${pct}%` }} /></div>
            <div className="mt-2 flex flex-wrap gap-2">
              <label className="sr-only" htmlFor={`c-${i}`}>Contribuție pentru {f.householdId} (lei)</label>
              <input id={`c-${i}`} inputMode="decimal" placeholder="lei" value={amount[f.householdId] ?? ""} onChange={(e) => setAmount({ ...amount, [f.householdId]: e.target.value })} className="w-28 rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" />
              <button type="button" className="m-chip" onClick={() => contribute(i)}>Simulează contribuția</button>
            </div>
          </li>); })}
        {open.length === 0 && <li className="m-muted text-sm">Nicio gospodărie de finanțat acum.</li>}
      </ul>
      <p role="status" className="m-muted mt-2 min-h-4 text-xs" data-funding-msg>{msg}</p>
      {funded.length > 0 && (
        <div className="mt-2" data-funding-done>
          <h3 className="text-sm font-semibold">Finanțate (delistate) → implementare</h3>
          {funded.map((f) => { const d = distributePrincipal(f.allocations, Object.fromEntries(f.allocations.map((a) => [a.investorId, a.amount])), Math.round(399.6 * 500)); return (
            <p key={f.householdId} className="text-xs"><b>{f.householdId}</b>: {f.allocations.length} investitori · la 5 lei/kg × 399,6 kg principalul unui ciclu se împarte {Object.entries(d).map(([k, v]) => `${k} ${lei(v)}`).join(", ")}. Activarea precomenzilor cere verificarea finală.</p>); })}
        </div>
      )}
      <button type="button" className="m-chip mt-2" onClick={() => { setList(START()); setMsg(null); }}>Resetează simularea</button>
    </Panel>
  );
}
