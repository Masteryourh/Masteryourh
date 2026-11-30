"use client";

import { useMemo, useState } from "react";
import { REFERENCE_COSTS, REFERENCE_CYCLE, SCENARIOS, breakEvenKg, kgPerYear, unitEconomics, type Scenario } from "@/lib/economics";
import { Panel, TONE } from "./widgets";

/**
 * MASTER Financial Balance Engine (E01–E05, E09): recalculează economia unui ciclu pe scenarii editabile, în lei/kg.
 * Nu modifică niciun contract; valorile pornesc din referința istorică și sunt orientative.
 */
const lei = (b: number) => `${(b / 100).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lei`;

function Num({ label, value, onChange, step = 0.1 }: { label: string; value: number; onChange: (n: number) => void; step?: number }) {
  return (
    <label className="text-xs"><span className="m-muted block">{label}</span>
      <input type="number" step={step} min={0} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))} aria-label={label}
        className="mt-0.5 w-full rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1 text-sm" />
    </label>
  );
}

export function BalanceEngine() {
  const [sc, setSc] = useState<Scenario>(SCENARIOS[2]);
  const [kg, setKg] = useState<number>(REFERENCE_CYCLE.carcassKg);
  const [price, setPrice] = useState<number>(REFERENCE_CYCLE.priceLeiKg);
  const [fixed, setFixed] = useState(3000);
  const u = useMemo(() => unitEconomics({ carcassKg: kg, priceLeiKg: price, scenario: sc, knownCostsLei: { ...REFERENCE_COSTS } }), [kg, price, sc]);
  const be = breakEvenKg(fixed, sc.companyLeiKg);
  const set = (k: keyof Scenario) => (n: number) => setSc({ ...sc, id: "personalizat", label: "Personalizat", [k]: n });
  const rows: [string, number][] = [
    ["Pui de o zi (referință)", REFERENCE_COSTS.pui * 100], ["Furaj până în ziua 65", REFERENCE_COSTS.furajPanaLaZiua65 * 100], ["Ambalaj + etichetă", Math.round(REFERENCE_COSTS.ambalajEticheta * 100)],
    [`Companie ${sc.companyLeiKg} lei/kg`, u.lines.companie], [`Manager local ${sc.managerLeiKg} lei/kg`, u.lines.manager], [`Logistică ${sc.logisticsLeiKg} lei/kg`, u.lines.logistica],
  ];
  return (
    <Panel title="Financial Balance Engine — un ciclu, pe scenarii" right={<span className="m-chip border-amber-400/60 text-amber-300">simulare · nu modifică contracte</span>}>
      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Scenariu">
        {SCENARIOS.map((s) => <button key={s.id} type="button" aria-pressed={sc.id === s.id} onClick={() => setSc(s)} className="m-chip" data-scenario={s.id}>{s.label}</button>)}
        {sc.id === "personalizat" && <span className="m-chip border-cyan-400/60 text-cyan-300">Personalizat</span>}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        <Num label="Kg carcasă / ciclu" value={kg} onChange={setKg} step={1} />
        <Num label="Preț lei/kg" value={price} onChange={setPrice} />
        <Num label="Companie lei/kg" value={sc.companyLeiKg} onChange={set("companyLeiKg")} />
        <Num label="Manager lei/kg" value={sc.managerLeiKg} onChange={set("managerLeiKg")} />
        <Num label="Logistică lei/kg" value={sc.logisticsLeiKg} onChange={set("logisticsLeiKg")} />
        <Num label="Principal lei/kg (3–10)" value={sc.principalLeiKg} onChange={set("principalLeiKg")} />
        <Num label="Cost fix companie lei/lună" value={fixed} onChange={setFixed} step={100} />
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2 [&>*]:min-w-0">
        <table className="w-full text-sm" data-balance-table>
          <tbody>
            <tr className="border-b border-[var(--m-border)]"><td className="py-1 font-semibold">Valoare brută ({kg} kg × {price} lei)</td><td className="text-right font-semibold" data-balance-gross>{lei(u.gross)}</td></tr>
            {rows.map(([l, v]) => <tr key={l} className="border-b border-[var(--m-border)]"><td className="py-1">− {l}</td><td className="text-right">{lei(v)}</td></tr>)}
            <tr className="border-b border-[var(--m-border)]"><td className="py-1">Subtotal</td><td className="text-right">{lei(u.subtotal)}</td></tr>
            <tr className="border-b border-[var(--m-border)]"><td className="py-1">− Principal {sc.principalLeiKg} lei/kg</td><td className="text-right">{lei(u.principal)}</td></tr>
            <tr><td className="py-1 font-semibold">Disponibil înainte de alte costuri și taxe</td><td className={`text-right font-bold ${u.available < 0 ? "text-rose-300" : "text-emerald-300"}`} data-balance-available>{lei(u.available)}</td></tr>
          </tbody>
        </table>
        <div className="space-y-2 text-sm">
          <p className={`rounded-lg border p-2 ${TONE.warn}`}>Disponibilul NU e profit. Costuri încă necunoscute: {u.unknown.join(", ")}.</p>
          <p className="rounded-lg border border-[var(--m-border)] p-2" data-break-even>
            Prag de rentabilitate companie: {be === null ? "marjă ≤ 0, fără prag" : <b>{be.toLocaleString("ro-RO")} kg/lună</b>} la {sc.companyLeiKg} lei/kg și {fixed.toLocaleString("ro-RO")} lei/lună fix (cost variabil propriu 0, ilustrativ).
          </p>
          <p className="m-muted text-xs">Convenție anuală: {kgPerYear(kg).toLocaleString("ro-RO")} kg / gospodărie / an (365 / {REFERENCE_CYCLE.cycleDays} cicluri teoretice, fără pauză). Venitul platformei = kg livrate × tarif, nu valoarea vânzărilor rețelei.</p>
        </div>
      </div>
    </Panel>
  );
}
