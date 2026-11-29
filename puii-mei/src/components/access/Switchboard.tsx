"use client";

import { useMemo, useState } from "react";
import {
  CAPABILITIES,
  SOCKETS,
  branches,
  capabilityShort,
  lensLabels,
  lensMeaning,
  lockViolation,
  panelFor,
  socketLabels,
  splitterViolation,
  type Capability,
  type Lens,
  type Plug,
  type Port,
  type Socket,
} from "@/lib/ica/ports";

/**
 * Centrala telefonică (Admin › Setări › Acces). `editable=false`: harta mufelor as-built, doar citire.
 * `editable=true`: prototipul cu date sintetice. Mufele se schimbă doar în memoria paginii, nu se salvează nimic,
 * iar serverul nu citește aceste setări. Lacătele și splitterele se verifică la fiecare schimbare.
 */
export function Switchboard({ ports, editable = false }: { ports: readonly Port[]; editable?: boolean }) {
  const [draft, setDraft] = useState<Port[]>(() => ports.map((p) => ({ ...p, plugs: { ...p.plugs } })));
  const [sel, setSel] = useState<{ port: string; socket: Socket } | null>(null);
  const [view, setView] = useState<Socket>("gospodar");
  const [msg, setMsg] = useState<string | null>(null);
  const board = editable ? draft : ports;

  const changes = useMemo(
    () =>
      draft.flatMap((p) => {
        const orig = ports.find((o) => o.id === p.id)!;
        return SOCKETS.filter((s) => JSON.stringify(p.plugs[s] ?? null) !== JSON.stringify(orig.plugs[s] ?? null)).map((s) => `${p.label} · ${socketLabels[s]}`);
      }),
    [draft, ports],
  );

  function apply(portId: string, socket: Socket, next: Pick<Plug, "lens" | "caps"> | null) {
    const port = draft.find((p) => p.id === portId)!;
    const cur = port.plugs[socket];
    if (next && next.lens > 0 && next.caps.length) {
      const candidate: Plug = { scope: cur?.scope ?? "de stabilit", enforcedBy: "prototip", ...cur, ...next };
      const why = lockViolation(port, socket, candidate) ?? splitterViolation(port, socket, candidate);
      if (why) {
        setMsg(`Refuzat: ${why}`);
        return;
      }
      setDraft((d) => d.map((p) => (p.id === portId ? { ...p, plugs: { ...p.plugs, [socket]: candidate } } : p)));
    } else {
      if (socket === "admin") {
        setMsg("Refuzat: Master rămâne conectat la toate porturile");
        return;
      }
      setDraft((d) => d.map((p) => (p.id === portId ? { ...p, plugs: { ...p.plugs, [socket]: undefined } } : p)));
    }
    setMsg(null);
  }

  const selected = sel ? draft.find((p) => p.id === sel.port) : null;
  const selPlug = selected && sel ? selected.plugs[sel.socket] : undefined;

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl bg-stone-900 p-3 text-stone-100 shadow-inner ring-4 ring-amber-900/60 sm:p-4" data-centrala={editable ? "prototip" : "as-built"}>
        <table className="w-full min-w-[860px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr>
              <th className="w-56 text-left font-semibold text-amber-200">Port (gaura)</th>
              {SOCKETS.map((s) => (
                <th key={s} className="rounded-md bg-stone-800 px-1 py-2 text-center font-semibold text-amber-100">
                  {socketLabels[s]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {branches(board).map((b) => (
              <BranchRows key={b} branch={b} ports={board.filter((p) => p.branch === b)} editable={editable} sel={sel} onPick={(port, socket) => { setSel({ port, socket }); setMsg(null); }} />
            ))}
          </tbody>
        </table>
        <Legend />
      </div>

      {editable && (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <h3 className="font-sans text-sm font-semibold">Mufa aleasă</h3>
            {!selected || !sel ? (
              <p className="mt-2 text-sm text-slate-500">Atinge o gaură din panou ca să pui, schimbi sau scoți mufa.</p>
            ) : (
              <PlugEditor key={`${sel.port}/${sel.socket}`} port={selected} socket={sel.socket} plug={selPlug} onApply={(next) => apply(sel.port, sel.socket, next)} />
            )}
            {msg && <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm text-red-800" data-refuz>{msg}</p>}
            <div className="mt-4 border-t border-slate-100 pt-3 text-sm">
              <p className="font-semibold">Modificări față de as-built: {changes.length}</p>
              {changes.length > 0 && (
                <>
                  <ul className="mt-1 list-disc pl-5 text-slate-600">{changes.map((c) => <li key={c}>{c}</li>)}</ul>
                  <button type="button" className="mt-2 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white" onClick={() => { setDraft(ports.map((p) => ({ ...p, plugs: { ...p.plugs } }))); setMsg(null); }}>
                    Revino la as-built
                  </button>
                </>
              )}
              <p className="mt-2 text-xs text-slate-500">Prototip: nu se salvează nimic și nu schimbă accesul nimănui.</p>
            </div>
          </section>
          <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-sm font-semibold">Panoul contului (date sintetice)</h3>
              <select value={view} onChange={(e) => setView(e.target.value as Socket)} className="rounded-lg border border-slate-300 px-2 py-1 text-sm" aria-label="Vezi panoul ca">
                {SOCKETS.map((s) => <option key={s} value={s}>Vezi ca: {socketLabels[s]}</option>)}
              </select>
            </div>
            <PanelPreview ports={draft} socket={view} />
          </section>
        </div>
      )}
    </div>
  );
}

function BranchRows({ branch, ports, editable, sel, onPick }: { branch: string; ports: readonly Port[]; editable: boolean; sel: { port: string; socket: Socket } | null; onPick: (port: string, socket: Socket) => void }) {
  return (
    <>
      <tr>
        <td colSpan={SOCKETS.length + 1} className="pt-3 text-[11px] font-bold uppercase tracking-wider text-amber-400">{branch}</td>
      </tr>
      {ports.map((p) => (
        <tr key={p.id} data-port={p.id}>
          <td className="rounded-md bg-stone-800 px-2 py-1.5">
            <div className="font-medium text-stone-100">{p.label}</div>
            <div className="text-[10px] text-stone-400">{p.kind} · din {p.sources.join(", ")}</div>
          </td>
          {SOCKETS.map((s) => {
            const plug = p.plugs[s];
            const locked = (p.locks ?? []).some((l) => l.socket === s && l.maxLens === 0);
            const active = sel?.port === p.id && sel.socket === s;
            const title = plug ? `${lensMeaning[plug.lens]} · ${plug.scope} · ${plug.enforcedBy}` : locked ? (p.locks ?? []).find((l) => l.socket === s)?.why : "fără mufă (acces refuzat)";
            const inner = (
              <span className="flex flex-col items-center gap-0.5">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full text-[10px] ${plug ? "bg-gradient-to-b from-amber-300 to-amber-600 text-stone-900 shadow-md ring-2 ring-amber-900" : "bg-stone-950 text-stone-500 shadow-inner ring-2 ring-stone-700"} ${active ? "outline outline-2 outline-sky-400" : ""}`}
                >
                  {plug ? lensLabels[plug.lens] : locked ? "🔒" : ""}
                </span>
                {plug && (
                  <span className="flex gap-0.5">
                    {CAPABILITIES.map((c) => (
                      <span key={c} className={`rounded px-0.5 font-mono text-[9px] ${plug.caps.includes(c) ? "bg-amber-200 text-stone-900" : "text-stone-600"}`}>{capabilityShort[c]}</span>
                    ))}
                    {plug.splitFrom && <span className="text-[9px] text-sky-300" title={`splitter din ${socketLabels[plug.splitFrom]}`}>⑂</span>}
                  </span>
                )}
              </span>
            );
            return (
              <td key={s} className="rounded-md bg-stone-800/60 py-1 text-center" title={title} data-mufa={plug ? `${p.id}/${s}` : undefined}>
                {editable ? (
                  <button type="button" className="mx-auto block" onClick={() => onPick(p.id, s)} aria-label={`${p.label}, ${socketLabels[s]}`}>{inner}</button>
                ) : (
                  inner
                )}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

function PlugEditor({ port, socket, plug, onApply }: { port: Port; socket: Socket; plug?: Plug; onApply: (next: Pick<Plug, "lens" | "caps"> | null) => void }) {
  const [lens, setLens] = useState<Lens>(plug?.lens ?? 1);
  const [caps, setCaps] = useState<Capability[]>([...(plug?.caps ?? ["citire"])]);
  return (
    <div className="mt-2 space-y-3 text-sm">
      <p>
        <strong>{port.label}</strong> → <strong>{socketLabels[socket]}</strong>
        {plug && <span className="block text-xs text-slate-500">{plug.scope} · {plug.enforcedBy}</span>}
      </p>
      <label className="block">
        Lupa
        <select value={lens} onChange={(e) => setLens(Number(e.target.value) as Lens)} className="mt-1 block w-full rounded-lg border border-slate-300 px-2 py-1">
          {([1, 2, 3] as Lens[]).map((l) => <option key={l} value={l}>{lensLabels[l]} {lensMeaning[l]}</option>)}
        </select>
      </label>
      <fieldset className="flex flex-wrap gap-3">
        <legend className="mb-1">Sub-bife</legend>
        {CAPABILITIES.map((c) => (
          <label key={c} className="flex items-center gap-1">
            <input type="checkbox" checked={caps.includes(c)} onChange={(e) => setCaps((x) => (e.target.checked ? [...x, c] : x.filter((y) => y !== c)))} />
            {c}
          </label>
        ))}
      </fieldset>
      <div className="flex gap-2">
        <button type="button" className="rounded-lg bg-forest-700 px-3 py-1.5 text-xs font-semibold text-white" onClick={() => onApply({ lens, caps: CAPABILITIES.filter((c) => caps.includes(c)) })}>
          {plug ? "Schimbă mufa" : "Bagă mufa"}
        </button>
        {plug && (
          <button type="button" className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold" onClick={() => onApply(null)}>
            Scoate mufa
          </button>
        )}
      </div>
    </div>
  );
}

/** Date sintetice: niciun nume sau număr real. */
const SAMPLE: Record<Lens, string> = {
  0: "",
  1: "3 loturi · 92% pași făcuți · 41 comenzi",
  2: "Lot DEMO-01 · ziua 23 · Ion P., 07•• ••• 123",
  3: "Lot DEMO-01 · ziua 23 · Ion Popescu, 0700 000 123, str. Exemplu 1",
};
const ACTION: Record<Capability, string> = { citire: "Deschide", descarcare: "Descarcă originalul", scriere: "Modifică", aprobare: "Aprobă" };

function PanelPreview({ ports, socket }: { ports: readonly Port[]; socket: Socket }) {
  const widgets = panelFor(socket, ports);
  if (!widgets.length) return <p className="mt-3 text-sm text-slate-500">Nicio mufă: panoul e gol (acces refuzat implicit).</p>;
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2" data-panou={socket}>
      {widgets.map(({ port, plug }) => (
        <li key={port.id} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200" data-widget={port.id}>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{port.branch} · {lensLabels[plug.lens]}</p>
          <p className="font-semibold">{port.label}</p>
          <p className="mt-1 text-xs text-slate-600">{SAMPLE[plug.lens]}</p>
          <p className="text-[10px] text-slate-400">{plug.scope}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {plug.caps.map((c) => (
              <span key={c} className="rounded bg-white px-2 py-0.5 text-[11px] ring-1 ring-slate-300">{ACTION[c]}</span>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Legend() {
  return (
    <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-300">
      <span>{lensLabels[1]} cifre</span>
      <span>{lensLabels[2]} mascat</span>
      <span>{lensLabels[3]} complet</span>
      <span>C citire · D descărcare · S scriere · A aprobare</span>
      <span>⑂ splitter</span>
      <span>🔒 lacăt (fix în cod)</span>
      <span>gaură goală = acces refuzat</span>
    </p>
  );
}
