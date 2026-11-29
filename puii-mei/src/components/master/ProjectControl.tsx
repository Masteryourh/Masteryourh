import { BUSINESS, PROCEDURES, ROADMAP, STATUS_COLOR, TESTS, gates, moduleMatrix, totals, type Status } from "@/lib/master/project-control";

/** MASTER / Project Control (macheta 24): construcția proiectului, doar din inventar verificabil; fără progres inventat. */
function S({ s }: { s: Status }) {
  return <span className="m-chip whitespace-nowrap" style={{ borderColor: STATUS_COLOR[s], color: STATUS_COLOR[s] }} data-status={s}>● {s}</span>;
}
const th = "whitespace-nowrap py-1 pr-3 font-medium";

export function ProjectControl() {
  const t = totals(), mm = moduleMatrix(), g = gates();
  return (
    <div className="space-y-3" data-master-page="CONTROL">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Project Control</h1>
        <span className="m-chip border-cyan-400/60 font-bold text-cyan-300" data-demo-badge>INVENTAR REAL · fără progres inventat</span>
        <span className="m-muted ml-auto text-xs">Sursa: registrul VAMA din cod (ICA/VAMA), deciziile aprobate din #135. Sincronizarea GitHub / Notion: la cerere, doar citire (neconectată în interfață).</span>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
        {([["Module definite", String(t.modules)], ["Pagini proiectate", String(t.pages)], ["Pagini as-built", `${t.built} (+${t.partial} parțial)`], ["Prize VAMA fără sursă", `${t.socketsNoSource}/${t.sockets}`], ["Lansare", "în așteptare (porți L01–L08)"]] as const).map(([l, v]) => (
          <div key={l} className="m-panel px-3 py-2" data-kpi={l}><div className="m-muted text-[11px] uppercase">{l}</div><div className="font-display text-xl font-bold text-[var(--m-text-strong)]">{v}</div></div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 text-xs">{(Object.keys(STATUS_COLOR) as Status[]).map((s) => <S key={s} s={s} />)}</div>
      <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[3fr_2fr] [&>*]:min-w-0">
        <section className="m-panel overflow-x-auto p-3" aria-label="Matricea modulelor">
          <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Module × pagini (din registru)</h2>
          <table className="w-full text-left text-sm" data-widget="table">
            <thead className="m-muted text-xs"><tr><th className={th}>Modul</th><th className={th}>Pagini</th><th className={th}>As-built</th><th className={th}>Parțial</th><th className={th}>Lipsă</th><th className={th}>Implementare</th><th className={th}>Status</th></tr></thead>
            <tbody>{mm.map((m) => (
              <tr key={m.id} className="border-t border-[var(--m-border)]">
                <td className="py-1 pr-3">{m.id} {m.name.replace(/ \(.*\)$/, "")}</td><td className="pr-3">{m.pages}</td><td className="pr-3">{m.built}</td><td className="pr-3">{m.partial}</td><td className="pr-3">{m.missing}</td>
                <td className="pr-3"><div className="h-2 w-24 rounded bg-white/10"><div className="h-full rounded bg-cyan-400" style={{ width: `${m.pct}%` }} /></div><span className="m-muted text-[11px]">{m.pct}% as-built</span></td>
                <td><S s={m.status} /></td>
              </tr>))}</tbody>
          </table>
          <p className="m-muted mt-1 text-[11px]">Paginile MASTER pe date demo nu se numără ca as-built: as-built = ecran real în aplicație.</p>
        </section>
        <section className="m-panel overflow-x-auto p-3" aria-label="Porți de lansare">
          <h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Porți de lansare L01–L08</h2>
          <table className="w-full text-left text-sm" data-gates>
            <tbody>{g.map(([id, name, s, ev]) => <tr key={id} className="border-t border-[var(--m-border)]"><td className="py-1 pr-2 font-mono text-xs">{id}</td><td className="pr-2">{name}<div className="m-muted text-[11px]">{ev}</div></td><td><S s={s} /></td></tr>)}</tbody>
          </table>
          <p className="mt-2 rounded-lg border border-rose-400/60 p-2 text-xs text-rose-300">Lansarea rămâne blocată cât timp o poartă nu e îndeplinită cu dovadă.</p>
        </section>
      </div>
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-3 [&>*]:min-w-0">
        <section className="m-panel p-3" aria-label="Business B01–B12"><h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Business Architecture B01–B12</h2>
          <ul className="space-y-1 text-sm">{BUSINESS.map(([id, n, s]) => <li key={id} className="flex items-center gap-2"><span className="font-mono text-xs">{id}</span><span className="flex-1">{n}</span><S s={s} /></li>)}</ul></section>
        <section className="m-panel p-3" aria-label="Proceduri OP01–OP18"><h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Proceduri OP01–OP18 (aprobate, de implementat în Procedure Builder)</h2>
          <ul className="space-y-1 text-sm">{PROCEDURES.map(([id, n, r]) => <li key={id} className="flex items-center gap-2"><span className="font-mono text-xs">{id}</span><span className="flex-1">{n} <span className="m-muted text-xs">· {r}</span></span><S s="aprobat" /></li>)}</ul></section>
        <section className="m-panel p-3" aria-label="Testare T001–T014"><h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Scenarii de acceptanță T001–T014</h2>
          <ul className="space-y-1 text-sm">{TESTS.map(([id, n]) => <li key={id} className="flex items-center gap-2"><span className="font-mono text-xs">{id}</span><span className="flex-1">{n}</span><S s="nedefinit" /></li>)}</ul>
          <p className="m-muted mt-2 text-[11px]">Neexecutate: un test trece doar după execuție verificabilă în Simulation Center.</p></section>
      </div>
      <section className="m-panel p-3" aria-label="Roadmap F01–F10"><h2 className="mb-2 text-sm font-semibold text-[var(--m-text-strong)]">Roadmap F01–F10 (fără date inventate)</h2>
        <ol className="flex flex-wrap gap-2 text-sm">{ROADMAP.map(([id, n, s]) => <li key={id} className="rounded-lg border border-[var(--m-border)] px-2 py-1"><span className="font-mono text-xs">{id}</span> {n} <S s={s} /></li>)}</ol>
      </section>
    </div>
  );
}
