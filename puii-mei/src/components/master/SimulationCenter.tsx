"use client";

import { useMemo, useState } from "react";
import { SIM_DAYS, runExceptions, runSimulation, type TestResult } from "@/lib/simulation/engine";
import { Kpis, Panel, TONE, type Tone } from "./widgets";

/**
 * MASTER / Simulation Center (macheta 23): pilot virtual izolat. Totul rulează în browser, pe logica de domeniu, cu seed
 * și ceas virtual; nimic nu se scrie pe server, nu se trimit notificări sau plăți. Rezultatele sunt calculate la execuție.
 */
const ST: Record<TestResult["status"], Tone> = { trecut: "ok", eșuat: "bad", blocat: "warn", neexecutat: "muted" };
const lei = (b: number) => `${(b / 100).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lei`;

function Results({ rows, title }: { rows: TestResult[]; title: string }) {
  return (
    <Panel title={title}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" data-sim-results={title}>
          <thead className="m-muted text-xs"><tr>{["ID", "Scenariu", "Ziua", "Așteptat", "Observat", "Rezultat"].map((h) => <th key={h} className="whitespace-nowrap py-1 pr-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} className="border-t border-[var(--m-border)]" data-sim-test={r.id} data-sim-status={r.status}>
              <td className="whitespace-nowrap py-1.5 pr-3 font-mono text-xs">{r.id}</td><td className="pr-3">{r.name}</td><td className="pr-3">{r.day}</td>
              <td className="pr-3 text-xs">{r.expected}</td><td className="pr-3 text-xs">{r.observed}</td>
              <td><span className={`m-chip ${TONE[ST[r.status]]}`}>{r.status}</span></td>
            </tr>))}</tbody>
        </table>
      </div>
    </Panel>
  );
}

export function SimulationCenter() {
  const [seed, setSeed] = useState(2026);
  const [day, setDay] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [exc, setExc] = useState<TestResult[] | null>(null);
  const sim = useMemo(() => runSimulation(seed, day), [seed, day]);
  const go = (d: number) => setDay(Math.min(SIM_DAYS + 1, Math.max(0, d)));
  const passed = sim.results.filter((r) => r.status === "trecut").length;
  return (
    <div className="space-y-3" data-master-page="SIMULARE">
      <div className="rounded-xl border-2 border-amber-400 bg-amber-400/10 px-3 py-2 text-sm font-semibold text-amber-300" data-demo-badge>
        DEMO IZOLAT — identități, sume și documente fictive; rulează doar în browser, fără bază de date, plăți sau notificări reale.
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Simulation Center</h1>
        <span className="m-chip font-mono" data-run-id>Rulare SIM-{seed}-Z{day}</span>
        <label className="ml-auto flex items-center gap-1 text-sm"><span className="m-muted">Seed</span>
          <input type="number" aria-label="Seed" value={seed} onChange={(e) => { setSeed(Number(e.target.value) || 0); setExc(null); }} className="w-24 rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" />
        </label>
      </div>
      <Panel title="Ceas virtual">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-display text-2xl font-bold text-[var(--m-text-strong)]" data-sim-day>Ziua {Math.min(day, SIM_DAYS + 1)}</span>
          <span className="m-muted">din ciclul orientativ de {SIM_DAYS} zile (+1 decont)</span>
          <div className="ml-auto flex flex-wrap gap-1.5">
            <button type="button" className="m-chip" onClick={() => go(day + 1)}>+1 zi</button>
            <button type="button" className="m-chip" onClick={() => go(day + 7)}>+7 zile</button>
            <button type="button" className="m-chip" onClick={() => go(SIM_DAYS + 1)}>Salt la decont</button>
            {!confirmReset ? <button type="button" className="m-chip border-rose-400/60 text-rose-300" onClick={() => setConfirmReset(true)}>Resetează demo</button>
              : <button type="button" className="m-chip border-rose-400 bg-rose-500/20 text-rose-200" onClick={() => { setDay(0); setExc(null); setConfirmReset(false); }}>Confirmă resetarea (doar DEMO)</button>}
          </div>
        </div>
        <div className="mt-2 h-2 rounded bg-white/10"><div className="h-full rounded bg-cyan-400" style={{ width: `${(Math.min(day, SIM_DAYS + 1) / (SIM_DAYS + 1)) * 100}%` }} /></div>
      </Panel>
      <Kpis items={[
        { label: "Gospodării", value: String(sim.kpis.households) }, { label: "Pui (efectiv ilustrativ)", value: sim.kpis.birds.toLocaleString("ro-RO") },
        { label: "Precomenzi confirmate", value: String(sim.kpis.accepted) }, { label: "Așteptare / fără rută", value: String(sim.kpis.waitlist), tone: "warn" },
        { label: "Scenarii trecute", value: `${passed}/${sim.results.length}`, tone: passed === sim.results.length ? "ok" : undefined },
      ]} />
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[2fr_1fr] [&>*]:min-w-0">
        <Results title="Circuitul T001–T014" rows={sim.results} />
        <div className="space-y-3">
          <Panel title="Reconciliere (după decont)">
            {sim.reconciliation ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm" data-sim-reconciliation>
                <dt className="m-muted">Brut</dt><dd>{lei(sim.reconciliation.gross)}</dd>
                <dt className="m-muted">Companie</dt><dd>{lei(sim.reconciliation.company)}</dd>
                <dt className="m-muted">Manager local</dt><dd>{lei(sim.reconciliation.manager)}</dd>
                <dt className="m-muted">Principal</dt><dd>{lei(sim.reconciliation.principal)}</dd>
                <dt className="m-muted">Disponibil</dt><dd>{lei(sim.reconciliation.available)}</dd>
                <dt className="m-muted">Diferență</dt><dd className={sim.reconciliation.reconciled ? "text-emerald-300" : "text-rose-300"}>{sim.reconciliation.reconciled ? "0 bani" : "neexplicată"}</dd>
              </dl>
            ) : <p className="m-muted text-sm">Disponibilă după ziua {SIM_DAYS + 1}.</p>}
          </Panel>
          <Panel title="Cronologie">
            <ol className="max-h-72 space-y-1 overflow-y-auto text-xs" data-sim-events>{[...sim.events].reverse().slice(0, 40).map((e, i) => <li key={i}><span className="m-muted mr-1">Z{e.day}</span>{e.text}</li>)}</ol>
          </Panel>
        </div>
      </div>
      <div className="flex items-center gap-2"><button type="button" className="m-chip" onClick={() => setExc(runExceptions(seed))}>Rulează excepțiile (T04)</button><span className="m-muted text-xs">Rezultatele vin din execuția logicii de domeniu; macheta nu dovedește teste.</span></div>
      {exc && <Results title="Excepții T04" rows={exc} />}
    </div>
  );
}
