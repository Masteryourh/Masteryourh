"use client";

import { useState } from "react";
import { MODULES, type Page } from "@/lib/ica/vama/pages";
import { socketById } from "@/lib/ica/vama/sockets";
import { demoForPage, type Block } from "@/lib/master/demo-data";
import { Actions, Fields, Kpis, Line, Panel, Table, TONE } from "./widgets";

/**
 * Pagina MASTER generată din registrul VAMA (design unitar pentru toate subpaginile): fiecare mufă devine un widget
 * populat cu date demo. Sub ele, conexiunile VAMA ale paginii (priză, operațiuni, domeniu, sursă).
 */
const STATUS_TONE = { "as-built": TONE.ok, "parțial": TONE.warn, "lipsă": TONE.muted } as const;

function Footer({ b }: { b: Block }) {
  const s = socketById.get(b.socket);
  return <div className="m-muted mt-2 text-[11px]">VAMA {b.socket} · {b.ops.join(", ")} · domeniu {b.domain}{s?.source ? "" : " · sursă lipsă (doar demo)"}</div>;
}

function Docs({ b }: { b: Extract<Block, { kind: "docs" }> }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Panel title={b.title} right={<span className="m-muted text-xs">{b.docs.length} documente demo</span>}>
      <ul className="grid gap-2 sm:grid-cols-2" data-widget="docs">
        {b.docs.map((d) => (
          <li key={d.file} className="flex items-center gap-2 rounded-lg border border-[var(--m-border)] p-2 text-sm">
            <span className={`m-chip ${d.file.endsWith(".pdf") ? TONE.bad : TONE.info}`}>{d.file.endsWith(".pdf") ? "PDF" : "JPG"}</span>
            <span className="min-w-0 flex-1 truncate">{d.title}</span>
            {d.file.endsWith(".jpg") && <button type="button" className="m-chip" onClick={() => setOpen(open === d.file ? null : d.file)}>Vezi</button>}
            <a className="m-chip" href={`/master/acte/${d.file}`} target="_blank" rel="noopener" data-doc-link>Deschide</a>
          </li>
        ))}
      </ul>
      {/* eslint-disable-next-line @next/next/no-img-element -- fotografie demo statică */}
      {open && <img src={`/master/acte/${open}`} alt="Fotografie demo" className="mt-2 max-h-72 rounded-lg" />}
      <p className="m-muted mt-1 text-[11px]">Acte fictive, marcate „DEMO”, fără valoare juridică sau fiscală.</p>
      <Footer b={b} />
    </Panel>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.kind) {
    case "table": return <div className="min-w-0"><Table title={b.title} cols={b.cols} rows={b.rows} tabs={b.tabs} tabCol={b.tabCol} /><Footer b={b} /></div>;
    case "fields": return <Panel title={b.title}><Fields fields={b.fields} /><Footer b={b} /></Panel>;
    case "docs": return <Docs b={b} />;
    case "actions": return (
      <Panel title={b.title}>
        {b.sensitive && <p className={`mb-2 rounded-lg border p-2 text-xs ${TONE.warn}`}>Acțiune sensibilă: se execută doar cu mandat și aprobare. În demo nu are efect.</p>}
        <Actions title="" items={b.items} /><Footer b={b} />
      </Panel>
    );
    case "events": return (
      <Panel title={b.title}>
        <ol className="space-y-1.5 border-l border-[var(--m-border)] pl-3 text-sm" data-widget="events">
          {b.items.map((e, i) => <li key={i} className="relative"><span className="absolute -left-[17px] top-1.5 h-2 w-2 rounded-full" style={{ background: e.tone === "ok" ? "#22c55e" : e.tone === "warn" ? "#facc15" : "#22d3ee" }} /><span className="m-muted mr-2">{e.at}</span>{e.text}</li>)}
        </ol>
        <Footer b={b} />
      </Panel>
    );
    case "line": return <div className="min-w-0"><Line title={b.title} labels={b.labels} series={[{ name: b.title, points: b.points, color: "#22d3ee" }]} /><Footer b={b} /></div>;
  }
}

export function SubPage({ page }: { page: Page }) {
  const d = demoForPage(page);
  const wide = (b: Block) => b.kind === "table" || b.kind === "line";
  return (
    <div className="space-y-3" data-master-page={page.id} data-subpage>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`m-chip font-bold ${TONE.info}`}>{page.id}</span>
        <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">{page.title}</h1>
        <span className="m-chip border-amber-400/60 font-bold text-amber-300" data-demo-badge>DATE DEMO</span>
        <span className={`m-chip ${STATUS_TONE[page.status]}`}>{page.status}</span>
        <span className="m-muted w-full text-sm sm:ml-auto sm:w-auto">{MODULES[page.module].name}</span>
      </div>
      <Kpis items={d.kpis} />
      <div className="grid min-w-0 grid-cols-1 items-start gap-3 xl:grid-cols-2">
        {d.blocks.map((b, i) => <div key={b.socket + i} className={`min-w-0 ${wide(b) ? "xl:col-span-2" : ""}`}><BlockView b={b} /></div>)}
      </div>
      {page.routes.length > 0 && <p className="m-muted text-xs">Ecranele reale de azi: {page.routes.join(" · ")}</p>}
      {page.issues?.length ? <Panel title="De decis"><ul className="list-disc pl-5 text-sm">{page.issues.map((x) => <li key={x}>{x}</li>)}</ul></Panel> : null}
    </div>
  );
}
