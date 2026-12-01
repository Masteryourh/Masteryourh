"use client";

import Link from "next/link";
import { masterTokens } from "@/lib/themes/role-themes";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { DeviceFrame, DeviceProvider, DeviceSwitch } from "./device";
import { mocheta } from "@/lib/master/machete";
import { MODULES, PAGES, type ModuleId } from "@/lib/ica/vama/pages";

/**
 * Consola MASTER (ADR-003): bara laterală cu cele 16 module M01–M16, VAMA și Interface Builder; navigarea secundară
 * cu paginile modulului ales; breadcrumbs permanente. Shell de navigare și control, nu o pagină în plus pe modul.
 * Previzualizarea rolurilor e marcată distinct; fără impersonare.
 */
const ICONS: Record<ModuleId, string> = {
  M01: "M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18", M02: "M4 5h16v10H4zM8 19h8", M03: "M16 11a4 4 0 10-8 0M4 20a8 8 0 0116 0",
  M04: "M3 11l9-7 9 7v9H3z", M05: "M3 4h2l2 12h12l2-8H7", M06: "M3 7h11v9H3zM14 10h4l3 3v3h-7", M07: "M4 18l5-6 4 3 7-9",
  M08: "M12 8v4l3 2M12 3a9 9 0 100 18 9 9 0 000-18", M09: "M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7", M10: "M5 3h14v18H5zM9 7h6M9 11h6M9 15h4",
  M11: "M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z", M12: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4", M13: "M12 3v6M5 21v-6h14v6M12 9v6",
  M14: "M4 12a8 8 0 0116 0v5h-4v-5h4M4 12v5h4v-5", M15: "M4 10v4h3l6 4V6L7 10z", M16: "M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6z",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const pageHref = (p: { module: ModuleId; id: string }) => (p.module === "M02" && p.id === "A01" ? "/master" : `/master/${p.module.toLowerCase()}/${p.id.toLowerCase()}`);
const STATUS_LABEL: Record<string, string> = { "as-built": "gata", "parțial": "parțial", "lipsă": "lipsă" };
const TOOLS: [string, string][] = [
  ["/master/m02/a19", "VAMA"], ["/master/audit", "Audit General"], ["/master/trasabilitate", "Proveniență"], ["/master/control", "Project Control"],
  ["/master/simulare", "Simulation Center"], ["/master/demo", "Conturi DEMO"], ["/master/docs", "Documentation Center"], ["/master/builder", "Interface Builder"], ["/admin", "Admin (clasic)"],
];
const statusDot = (status: string) => (status === "as-built" ? "bg-emerald-400" : status === "parțial" ? "bg-amber-400" : "bg-slate-500");

export function moduleHref(m: ModuleId) {
  const first = PAGES.find((p) => p.module === m)!;
  return m === "M02" && first.id === "A01" ? "/master" : `/master/${m.toLowerCase()}/${first.id.toLowerCase()}`;
}

export function MasterShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const seg = path.split("/").filter(Boolean); // ["master", "m02", "a05"]
  const mod = (seg[1]?.toUpperCase() as ModuleId | undefined) ?? (path === "/master" ? "M02" : undefined);
  const special = seg[1] === "vama" ? "VAMA" : seg[1] === "builder" ? "Interface Builder" : seg[1] === "audit" ? "Audit General" : seg[1] === "control" ? "Project Control" : seg[1] === "simulare" ? "Simulation Center" : seg[1] === "demo" ? "Conturi DEMO" : seg[1] === "docs" ? "Documentation Center" : seg[1] === "trasabilitate" ? "Proveniență" : null;
  const activeModule = special ? null : mod && MODULES[mod] ? mod : null;
  const pageId = path === "/master" ? "A01" : seg[2]?.toUpperCase();
  const page = PAGES.find((p) => p.id === pageId);
  const ref = mocheta(activeModule, special ? null : pageId, seg[1] ?? null);
  const [showRef, setShowRef] = useState(false);
  const [menu, setMenu] = useState(false);

  return (
    <DeviceProvider>
    <div className="master flex min-h-dvh" style={masterTokens() as React.CSSProperties} data-role-theme="master">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto border-r border-[var(--m-border)] bg-[color-mix(in_srgb,var(--m-bg)_85%,transparent)] px-2 py-4 lg:flex" aria-label="Modulele MASTER">
        <Link href="/master" className="px-3 pb-4">
          <span className="block font-display text-2xl font-bold tracking-wide text-white">PUII MEI</span>
          <span className="m-muted block text-[11px] uppercase tracking-[0.18em]">Administrator de gospodării</span>
        </Link>
        <nav className="m-nav space-y-0.5 text-sm" data-master-module-nav>
          {(Object.keys(MODULES) as ModuleId[]).map((m) => (
            <div key={m}>
              <Link href={moduleHref(m)} data-module-link aria-current={activeModule === m && pageId === PAGES.find((p) => p.module === m)?.id ? "page" : undefined} data-active-module={activeModule === m || undefined} className={`flex items-center gap-2.5 rounded-lg px-3 py-1.5 hover:bg-white/5 hover:text-white ${activeModule === m ? "text-white" : "text-[var(--m-muted)]"}`}>
                <Icon d={ICONS[m]} />
                <span className="truncate">{MODULES[m].name.replace(/ \(.*\)$/, "")}</span>
                <span className="ml-auto text-[10px] opacity-60">{m}</span>
              </Link>
              {/* Ramura modulului activ: paginile lui, ca sub-elemente (aceleași ca bara de sus). */}
              {activeModule === m && (
                <ul className="mt-0.5 mb-1 ml-[1.15rem] space-y-0.5 border-l border-[var(--m-border)] pl-2" aria-label={`Paginile modulului ${m}`} data-master-page-tree>
                  {PAGES.filter((p) => p.module === m).map((p) => (
                    <li key={p.id}>
                      <Link href={pageHref(p)} aria-current={pageId === p.id ? "page" : undefined} className={`flex items-center gap-2 rounded-md px-2 py-1 text-xs ${pageId === p.id ? "bg-[color-mix(in_srgb,var(--m-accent)_16%,transparent)] text-white" : "text-[var(--m-muted)] hover:bg-white/5 hover:text-white"}`}>
                        <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${statusDot(p.status)}`} aria-label={p.status} />
                        <span className="truncate">{p.id} {p.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>
        <nav className="m-nav mt-4 space-y-0.5 border-t border-[var(--m-border)] pt-4 text-sm">
          <Link href="/master/m02/a19" aria-current={special === "VAMA" || pageId === "A19" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M6 6a2 2 0 100 4 2 2 0 000-4zm0 8a2 2 0 100 4 2 2 0 000-4zm12-8a2 2 0 100 4 2 2 0 000-4zM8 8c4 0 4 8 8 8M8 16c3 0 4-4 8-8" /> VAMA
          </Link>
          <Link href="/master/audit" aria-current={special === "Audit General" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM9 12l2 2 4-4" /> Audit General
          </Link>
          <Link href="/master/trasabilitate" aria-current={special === "Proveniență" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M5 4v16M5 6h10l-2 3 2 3H5" /> Proveniență
          </Link>
          <Link href="/master/control" aria-current={special === "Project Control" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> Project Control
          </Link>
          <Link href="/master/simulare" aria-current={special === "Simulation Center" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M8 5v14l11-7z" /> Simulation Center
          </Link>
          <Link href="/master/demo" aria-current={special === "Conturi DEMO" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M16 11a4 4 0 10-8 0M4 20a8 8 0 0116 0M19 8v6M22 11h-6" /> Conturi DEMO
          </Link>
          <Link href="/master/docs" aria-current={special === "Documentation Center" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M4 4h10l6 6v10H4zM14 4v6h6M8 14h8M8 17h5" /> Documentation Center
          </Link>
          <Link href="/master/builder" aria-current={special === "Interface Builder" ? "page" : undefined} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" /> Interface Builder
          </Link>
          <Link href="/admin" className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[var(--m-muted)] hover:bg-white/5 hover:text-white">
            <Icon d="M15 18l-6-6 6-6" /> Admin (clasic)
          </Link>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Antetul și bara paginilor stau fixe împreună, la derulare. */}
        <div className="sticky top-0 z-20">
        <header className="flex items-center gap-2 border-b border-[var(--m-border)] bg-[color-mix(in_srgb,var(--m-bg)_92%,transparent)] px-3 py-2 backdrop-blur lg:gap-3 lg:px-4 lg:py-2.5">
          {/* Telefon: meniul modulelor într-o foaie de jos (în loc de lista derulantă). */}
          <button type="button" onClick={() => setMenu(true)} aria-label="Modul" aria-expanded={menu} data-master-menu
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--m-border)] text-white lg:hidden">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <nav aria-label="Breadcrumbs" className="flex min-w-0 flex-1 items-center gap-2 text-sm" data-master-breadcrumbs>
            <Link href="/master" className="hidden font-bold tracking-wide text-[var(--m-accent)] lg:inline">MASTER</Link>
            <span className="m-muted hidden lg:inline">/</span>
            <span className="hidden truncate lg:inline">{special ?? (activeModule ? MODULES[activeModule].name : "—")}</span>
            {page && !special && <><span className="m-muted hidden lg:inline">/</span><span className="hidden truncate text-white lg:inline">{page.id} {page.title}</span></>}
            {/* Telefon: doar unde ești, pe două rânduri scurte. */}
            <span className="min-w-0 lg:hidden">
              <span className="block truncate text-[11px] font-semibold uppercase tracking-wider text-[var(--m-accent)]"><span className="sr-only">MASTER / </span>{special ? "MASTER" : activeModule ? MODULES[activeModule].name.replace(/ \(.*\)$/, "") : "MASTER"}</span>
              <span className="block truncate font-semibold text-white">{special ?? (page ? page.title : "—")}</span>
            </span>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            {ref && <button type="button" className="m-chip" onClick={() => setShowRef(true)} data-show-ref>Machetă</button>}
            <DeviceSwitch />
          </div>
        </header>
        {activeModule && (
          // PC: toate paginile modulului vizibile, pe mai multe rânduri. Telefon: un singur rând, derulat lateral.
          <nav aria-label={`Paginile modulului ${activeModule}`} className="m-scroll-x flex gap-1 overflow-x-auto border-b border-[var(--m-border)] bg-[color-mix(in_srgb,var(--m-bg)_90%,transparent)] px-3 py-1.5 text-[13px] backdrop-blur lg:flex-wrap lg:gap-x-1 lg:gap-y-0.5 lg:overflow-visible lg:text-xs" data-master-page-nav>
            {PAGES.filter((p) => p.module === activeModule).map((p) => (
              <Link key={p.id} href={pageHref(p)} aria-current={pageId === p.id ? "page" : undefined}
                ref={pageId === p.id ? (el) => { if (el && window.matchMedia("(max-width: 1023px)").matches) el.scrollIntoView({ inline: "center", block: "nearest" }); } : undefined}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 lg:rounded-md lg:px-2 lg:py-1 ${pageId === p.id ? "bg-[var(--m-accent)] font-semibold text-[var(--m-bg)] lg:bg-[color-mix(in_srgb,var(--m-accent)_16%,transparent)] lg:font-normal lg:text-white" : "m-muted hover:text-white"}`}>
                <span className="hidden lg:inline">{p.id} </span>{p.title}
                <span className={`ml-1 hidden h-1.5 w-1.5 rounded-full align-middle lg:inline-block ${statusDot(p.status)}`} aria-label={p.status} title={STATUS_LABEL[p.status] ?? p.status} />
              </Link>
            ))}
          </nav>
        )}
        </div>
        {menu && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Meniul MASTER" data-master-sheet>
            <button type="button" className="absolute inset-0 bg-black/60" aria-label="Închide meniul" onClick={() => setMenu(false)} />
            <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-[var(--m-border-strong)] bg-[rgb(6_22_38_/_0.97)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl backdrop-blur">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" aria-hidden />
              <div className="mb-3 flex items-center">
                <span className="font-display text-lg font-bold text-white">Module</span>
                <button type="button" className="m-chip ml-auto" onClick={() => setMenu(false)} autoFocus>Închide</button>
              </div>
              <ul className="grid grid-cols-2 gap-2">
                {(Object.keys(MODULES) as ModuleId[]).map((m) => (
                  <li key={m}>
                    <Link href={moduleHref(m)} onClick={() => setMenu(false)} aria-current={activeModule === m ? "page" : undefined}
                      className={`flex min-h-14 items-center gap-2 rounded-2xl border px-3 py-2 text-sm ${activeModule === m ? "border-[var(--m-accent)] bg-[color-mix(in_srgb,var(--m-accent)_14%,transparent)] text-white" : "border-[var(--m-border)] text-[var(--m-text)]"}`}>
                      <Icon d={ICONS[m]} />
                      <span className="min-w-0 leading-tight">{MODULES[m].name.replace(/ \(.*\)$/, "")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--m-muted)]">Instrumente</div>
              <ul className="grid grid-cols-2 gap-2 text-sm">
                {TOOLS.map(([href, label]) => (
                  <li key={href}><Link href={href} onClick={() => setMenu(false)} className="flex min-h-11 items-center rounded-xl border border-[var(--m-border)] px-3">{label}</Link></li>
                ))}
              </ul>
              <p className="m-muted mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs" data-status-legend>
                <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-emerald-400" />gata</span>
                <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-amber-400" />parțial</span>
                <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-full bg-slate-500" />lipsă</span>
                <span>— stadiul paginilor (pe PC, lângă fiecare pagină)</span>
              </p>
            </div>
          </div>
        )}
        <main className="p-3 sm:p-4"><DeviceFrame>{children}</DeviceFrame></main>
      </div>
      {showRef && ref && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/85 p-3" role="dialog" aria-modal="true" aria-label="Macheta de referință" data-ref-dialog>
          <div className="mb-2 flex items-center gap-2 text-sm text-white">
            <span>Macheta de referință (ilustrativă, nu date reale)</span>
            <button type="button" className="m-chip ml-auto" onClick={() => setShowRef(false)} autoFocus>Închide</button>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- imagine statică de referință, la dimensiunea originală */}
          <img src={ref} alt="Macheta de referință a paginii" className="mx-auto max-h-full max-w-full overflow-auto object-contain" />
        </div>
      )}
    </div>
    </DeviceProvider>
  );
}
