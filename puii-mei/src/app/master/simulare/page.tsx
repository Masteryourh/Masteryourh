export const metadata = { title: "Simulation Center" };

/**
 * MASTER / Simulation Center (T01–T05, aprobat 30.11.2026): pilot virtual izolat. Se livrează în PR separat (fixture
 * determinist, ceas virtual, circuit, excepții, rapoarte). Aici doar planul aprobat; niciun test nu e declarat trecut.
 */
const PLAN: [string, string][] = [
  ["T01", "Configurație sintetică: 10 gospodării × 3 unități × 40 pui, roluri fictive, seed determinist"],
  ["T02", "Ceas virtual (+1 zi, +7 zile, salt, pauză), reset doar DEMO cu confirmare"],
  ["T03", "Circuit: integrare → investiție → activare → precomandă ≤ 80 km → lot → controale → cântărire → livrare → decont lei/kg → fiscal → audit"],
  ["T04", "Excepții: pierderi, întârzieri, document expirat, anulare, livrare parțială, > 80 km, sincronizare eșuată"],
  ["T05", "Izolare: mediu, bază, stocare și integrări separate; fără plăți sau notificări reale"],
];
export default function SimulationPage() {
  return (
    <div className="space-y-3" data-master-page="SIMULARE">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Simulation Center</h1>
        <span className="m-chip border-amber-400/60 font-bold text-amber-300" data-demo-badge>DEMO IZOLAT · în pregătire</span>
      </div>
      <section className="m-panel p-3" data-widget="plan">
        <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Planul aprobat (MASTER-SIMULATION-CENTER.md)</h2>
        <ul className="space-y-1.5 text-sm">{PLAN.map(([id, t]) => <li key={id}><span className="m-chip mr-2 font-mono">{id}</span>{t}</li>)}</ul>
        <p className="m-muted mt-3 text-xs">Implementarea vine într-un PR separat, pe o bază izolată. Până atunci nu rulează nimic și niciun scenariu nu e marcat „trecut”. Macheta de referință: butonul „Machetă”.</p>
      </section>
    </div>
  );
}
