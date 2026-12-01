"use client";

import { useMemo, useState } from "react";
import { CATEGORY_LABEL, STATUS_LABEL, a07Kpis, formatLei, type A07Data, type TxCategory } from "@/lib/master/a07";
import { REPAYMENT_MAX, REPAYMENT_MIN, TARIFFS_V2 } from "@/lib/economy-v2";
import { BalanceEngine } from "./BalanceEngine";

/** MASTER/A07 — Financiar (DATE DEMO): KPI, cash flow, unit economics lei/kg, decontări loturi, tranzacții. */
const CAT_CLASS: Record<TxCategory, string> = {
  incasare: "border-emerald-400/60 text-emerald-300", cost: "border-amber-400/60 text-amber-300",
  rambursare: "border-sky-400/60 text-sky-300", "venit-companie": "border-cyan-400/60 text-cyan-300", "manager-local": "border-violet-400/60 text-violet-300",
};

export function A07Console({ data }: { data: A07Data }) {
  const k = useMemo(() => a07Kpis(data), [data]);
  const [cat, setCat] = useState<TxCategory | "toate">("toate");
  const [q, setQ] = useState("");
  const tx = data.tx.filter((t) => (cat === "toate" || t.category === cat) && (!q || `${t.id} ${t.text}`.toLowerCase().includes(q.toLowerCase())));
  const max = Math.max(...data.months.flatMap((m) => [m.inBani, m.outBani]));
  const company = TARIFFS_V2.leiPerKg.companie, manager = TARIFFS_V2.leiPerKg["manager-local"];
  const exportCsv = () => {
    const rows = [["Data", "ID", "Descriere", "Categorie", "Intrare (lei)", "Ieșire (lei)", "Sold (lei)"], ...tx.map((t) => [t.date, t.id, t.text, CATEGORY_LABEL[t.category], (t.inBani / 100).toFixed(2), (t.outBani / 100).toFixed(2), (t.balanceBani / 100).toFixed(2)])];
    const blob = new Blob(["﻿" + rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(";")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "tranzactii-demo.csv"; a.click();
  };

  return (
    <div className="space-y-3" data-master-page="A07">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Financiar</h1>
        <span className="m-chip border-amber-400/60 font-bold text-amber-300" data-demo-badge>DATE DEMO</span>
        <span className="m-muted ml-auto text-xs">Tarife {data.tariffVersion}</span>
      </div>

      <section className="grid grid-cols-2 gap-2 xl:grid-cols-4" aria-label="Indicatori">
        {([["Valoare comercializată", k.valoareBani], ["Venit companie", k.venitCompanieBani], ["Costuri", k.costuriBani], ["Sold investiții", k.soldInvestitiiBani]] as const).map(([l, v]) => (
          <div key={l} className="m-panel px-3 py-2" data-kpi={l}><div className="m-muted text-[11px] uppercase tracking-wide">{l}</div><div className="font-display text-xl font-bold text-[var(--m-text-strong)] sm:text-2xl">{formatLei(v)}</div></div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-3 [&>*]:min-w-0 xl:grid-cols-[1fr_440px]">
        <section className="m-panel p-3" aria-label="Cash flow">
          <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Cash flow (încasări / plăți), ultimele 12 luni</h2>
          <svg viewBox="0 0 600 220" className="h-auto w-full" role="img" aria-label="Încasări și plăți pe luni">
            <line x1="0" x2="600" y1="110" y2="110" stroke="var(--m-border)" />
            {data.months.map((m, i) => { const x = 14 + i * 49, hi = (m.inBani / max) * 95, ho = (m.outBani / max) * 95; return (
              <g key={m.label}>
                <rect x={x} y={110 - hi} width="26" height={hi} rx="3" style={{ fill: "var(--m-accent)" }}><title>{`${m.label}: încasări ${formatLei(m.inBani)}`}</title></rect>
                <rect x={x} y={110} width="26" height={ho} rx="3" fill="#fbbf24"><title>{`${m.label}: plăți ${formatLei(m.outBani)}`}</title></rect>
                <text x={x + 13} y="218" fontSize="11" fill="var(--m-muted)" textAnchor="middle">{m.label}</text>
              </g>); })}
          </svg>
          <div className="m-muted flex gap-4 text-xs"><span><i className="mr-1 inline-block h-2 w-3 rounded bg-cyan-400" />Încasări</span><span><i className="mr-1 inline-block h-2 w-3 rounded bg-amber-400" />Plăți</span></div>
        </section>

        <section className="m-panel overflow-x-auto p-3" aria-label="Decontări loturi">
          <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Decontări loturi</h2>
          <table className="w-full text-left text-sm" data-a07-lots>
            <thead className="m-muted text-xs"><tr><th className="py-1 pr-2">Lot</th><th className="pr-2 text-right">Kg livrate</th><th className="pr-2 text-right">Lei/kg</th><th className="pr-2 text-right">Sumă</th><th>Stare</th></tr></thead>
            <tbody>{data.lots.map((l) => (
              <tr key={l.code} className="border-t border-[var(--m-border)]">
                <td className="py-1 pr-2">{l.code}<div className="m-muted text-[11px]">{l.season === "vara" ? "vară" : "iarnă"}</div></td>
                <td className="pr-2 text-right">{l.kg.toLocaleString("ro-RO", { minimumFractionDigits: 1 })}</td>
                <td className="pr-2 text-right">{l.priceLeiPerKg.toFixed(2)}</td>
                <td className="pr-2 text-right">{formatLei(l.lines.grossBani)}</td>
                <td><span className={`m-chip ${l.status === "decontat" ? "border-emerald-400/60 text-emerald-300" : l.status === "in-curs" ? "border-amber-400/60 text-amber-300" : ""}`}>{STATUS_LABEL[l.status]}</span></td>
              </tr>))}</tbody>
          </table>
        </section>
      </div>

      <section className="m-panel p-3" aria-label="Structura pe kilogram" data-a07-unit>
        <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Structura pe kilogram livrat (preț fix pe sezon)</h2>
        <div className="flex flex-wrap items-stretch gap-2 text-center text-sm">
          <div className="rounded-xl border-2 border-amber-400 px-4 py-2"><div className="font-display text-2xl font-bold text-amber-300">30 lei/kg</div><div className="m-muted text-xs">preț de vânzare (exemplu, vară)</div></div>
          <div className="self-center text-xl">→</div>
          <div className="rounded-xl bg-cyan-500/20 px-3 py-2"><div className="font-bold text-[var(--m-text-strong)]">{company} lei/kg</div><div className="m-muted text-xs">companie</div></div>
          <div className="rounded-xl bg-sky-500/20 px-3 py-2"><div className="font-bold text-[var(--m-text-strong)]">{manager} leu/kg</div><div className="m-muted text-xs">manager local</div></div>
          <div className="rounded-xl bg-blue-500/20 px-3 py-2"><div className="font-bold text-[var(--m-text-strong)]">{REPAYMENT_MIN}–{REPAYMENT_MAX} lei/kg</div><div className="m-muted text-xs">rambursare investiție</div></div>
          <div className="rounded-xl bg-orange-500/20 px-3 py-2"><div className="font-bold text-[var(--m-text-strong)]">costuri reale</div><div className="m-muted text-xs">pe kg de carcasă, la cântărire</div></div>
          <div className="rounded-xl bg-amber-500/25 px-3 py-2"><div className="font-bold text-[var(--m-text-strong)]">disponibil gospodar</div><div className="m-muted text-xs">soldul după costuri</div></div>
        </div>
        <p className="m-muted mt-2 text-xs">Fără comision procentual. Disponibilul înainte de costuri nu e profit.</p>
      </section>

      <BalanceEngine />

      <section className="m-panel p-3" aria-label="Tranzacții">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--m-text-strong)]">Tranzacții</h2>
          <label className="ml-auto flex items-center gap-1 text-sm"><span className="m-muted">Categorie</span>
            <select aria-label="Categorie" value={cat} onChange={(e) => setCat(e.target.value as TxCategory | "toate")} className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1">
              <option value="toate">Toate</option>{(Object.keys(CATEGORY_LABEL) as TxCategory[]).map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-1 text-sm"><span className="sr-only">Caută</span>
            <input type="search" aria-label="Caută" placeholder="Caută după descriere / ID" value={q} onChange={(e) => setQ(e.target.value)} className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" />
          </label>
          <button type="button" className="m-chip" onClick={exportCsv}>Exportă CSV</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" data-a07-tx>
            <thead className="m-muted text-xs"><tr><th className="py-1 pr-2">Data</th><th className="pr-2">ID</th><th className="pr-2">Descriere</th><th className="pr-2">Categorie</th><th className="pr-2 text-right">Intrare</th><th className="pr-2 text-right">Ieșire</th><th className="text-right">Sold</th></tr></thead>
            <tbody>{tx.map((t) => (
              <tr key={t.id} className="border-t border-[var(--m-border)]">
                <td className="whitespace-nowrap py-1 pr-2">{t.date.split("-").reverse().join(".")}</td><td className="pr-2 font-mono text-xs">{t.id}</td><td className="pr-2">{t.text}</td>
                <td className="pr-2"><span className={`m-chip ${CAT_CLASS[t.category]}`}>{CATEGORY_LABEL[t.category]}</span></td>
                <td className="whitespace-nowrap pr-2 text-right">{t.inBani ? formatLei(t.inBani) : "–"}</td><td className="whitespace-nowrap pr-2 text-right">{t.outBani ? formatLei(t.outBani) : "–"}</td>
                <td className="whitespace-nowrap text-right">{formatLei(t.balanceBani)}</td>
              </tr>))}
              {tx.length === 0 && <tr><td colSpan={7} className="m-muted py-3 text-center">Nicio tranzacție pentru filtrul ales. <button type="button" className="underline" onClick={() => { setCat("toate"); setQ(""); }}>Șterge filtrele</button></td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
