import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Componentele „Mobile Remote” comune panourilor reale, după machetele #131 (05 manager local, 06 gospodar,
 * 07 client, 08 curier, 09 investitor): antet de rol, indicatori, ciclul lotului, acțiuni rapide, etapele comenzii.
 * Componente de server, fără stare; folosesc variabilele temei (--pd-*), deci merg în modul luminos și în tema MASTER.
 */
export function RemoteHeader({ role, title, sub, code, right }: { role: string; title: string; sub?: ReactNode; code?: string; right?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end gap-3" data-remote-header>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[var(--pd-muted,#5b6a5e)] uppercase">
          PUII MEI · Administrator de gospodării · <span className="text-[var(--pd-gold,#b9801a)]">{role}</span>
        </p>
        <h1 className="mt-1 flex flex-wrap items-center gap-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
          {code && <span className="rounded-full border border-[var(--pd-line,rgba(15,23,42,0.15))] px-2.5 py-0.5 text-xs font-bold tracking-normal">{code}</span>}
        </h1>
        {sub && <div className="mt-1 text-sm text-[var(--pd-muted,#5b6a5e)]">{sub}</div>}
      </div>
      {right}
    </header>
  );
}

export function KpiTiles({ items }: { items: { label: string; value: string; hint?: string; tone?: "alert" | "ok" }[] }) {
  return (
    <section aria-label="Indicatori" className={`grid grid-cols-2 gap-3 ${items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`} data-kpi-tiles>
      {items.map((k) => (
        <div key={k.label} className={`dash-glass p-4 ${k.tone === "alert" ? "ring-2 ring-rose-400/60" : k.tone === "ok" ? "ring-2 ring-emerald-400/50" : ""}`}>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--pd-muted,#5b6a5e)] uppercase">{k.label}</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">{k.value}</p>
          {k.hint && <p className="mt-0.5 truncate text-xs text-[var(--pd-muted,#5b6a5e)]">{k.hint}</p>}
        </div>
      ))}
    </section>
  );
}

/** Ciclul lotului (macheta 06/07): tipul (vară / iarnă), ziua din ciclu, zile rămase, pui; bară verde → roșu. */
export function CycleHero({ seasonLabel, seasonNote, lotCode, day, total, birds, extra }: {
  seasonLabel: string | null; seasonNote?: string | null; lotCode: string; day: number; total: number; birds: number; extra?: ReactNode;
}) {
  const d = Math.max(0, Math.min(total, day));
  const pct = total > 0 ? (d / total) * 100 : 0;
  return (
    <section className="dash-glass p-4 sm:p-5" aria-label="Ciclul lotului" data-cycle-hero>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-2xl font-semibold">{seasonLabel ?? "Lot"}</h2>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-sm font-semibold text-[var(--pd-green,#15803d)]">Lot {lotCode}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <span><b data-cycle-day>Ziua {d}</b> din {total}</span>
        <span><b>{Math.max(0, total - d)}</b> zile rămase</span>
        <span><b>{birds}</b> pui</span>
      </div>
      <div className="relative mt-3 h-3 rounded-full" style={{ background: "linear-gradient(90deg,#22c55e,#a3e635,#facc15,#fb923c,#ef4444)" }} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={d} aria-label="Ziua din ciclu">
        <span className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-emerald-600 shadow" style={{ left: `${pct}%` }} aria-hidden />
      </div>
      <div className="mt-1 flex justify-between text-xs text-[var(--pd-muted,#5b6a5e)]"><span>Ziua 1</span><span>Ziua {total}</span></div>
      {seasonNote && <p className="mt-2 text-xs text-[var(--pd-muted,#5b6a5e)]">{seasonNote}.</p>}
      {extra}
    </section>
  );
}

export function QuickActions({ title = "Acțiuni rapide", items }: { title?: string; items: { label: string; href: string; note?: string }[] }) {
  return (
    <section aria-label={title} data-quick-actions>
      <h2 className="mb-2 text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((a) => (
          <Link key={a.label} href={a.href} className="dash-glass flex min-h-14 flex-col justify-center px-4 py-3 font-semibold hover:ring-2 hover:ring-cyan-400/50">
            {a.label}
            {a.note && <span className="text-xs font-normal text-[var(--pd-muted,#5b6a5e)]">{a.note}</span>}
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Etapele comenzii (macheta 07): bifate până la etapa curentă. */
export function StepTrack({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="grid gap-1 text-center text-xs" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0,1fr))` }} aria-label="Etapele comenzii" data-step-track>
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined} className={i <= current ? "font-semibold" : "text-[var(--pd-muted,#5b6a5e)]"}>
          <span className={`mx-auto mb-1 flex h-8 w-8 items-center justify-center rounded-full text-sm ${i < current ? "bg-emerald-600 text-white" : i === current ? "bg-emerald-600/25 ring-2 ring-emerald-600" : "bg-[var(--pd-line,rgba(15,23,42,0.1))]"}`}>
            {i < current ? "✓" : i + 1}
          </span>
          {s}
        </li>
      ))}
    </ol>
  );
}
