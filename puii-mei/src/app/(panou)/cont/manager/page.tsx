import type { Metadata } from "next";
import { requireUser } from "@/server/session";
import { communesFor, farmsInScope } from "@/server/territory";
import { farmerDayBatch } from "@/server/farmer-day";
import { careHistory, careToday, todayRo } from "@/server/care";
import { territorySignals } from "@/lib/ica/signals";
import Link from "next/link";
import { careCheckRepository } from "@/server/repositories/care-checks";
import { lotRepository } from "@/server/repositories/catalog";
import { lotStatus } from "@/lib/lots";
import { cn } from "@/lib/cn";
import { ManagerFarmCompact, type ManagerFarmRow } from "@/components/panel/ManagerFarm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Astăzi în teritoriu", robots: { index: false, follow: false } };

/** Ordinea pe ecranul compact: întâi gospodăriile cu urgențe, apoi cele cu observații, apoi pașii neterminați. */
const attention = (r: ManagerFarmRow) =>
  r.items.filter((i) => i.severity === "urgent").length * 100 + r.notes.length * 10 + r.care.reduce((s, c) => s + (c.total - c.done), 0);
const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <p className={cn("font-mono text-[10px] font-medium tracking-[0.18em] text-slate-500 uppercase", className)}>{children}</p>
);

/**
 * Managerul local (o comună) / zonal (mai multe comune): gospodăriile din teritoriu, lotul fiecăreia și ce are de
 * făcut azi gospodarul. Doar vizualizare: deciziile rămân la gospodar și la admin.
 */
export default async function ManagerTodayPage() {
  const user = await requireUser(["manager-local", "manager-zonal"], "/cont/manager");
  const [communes, farms] = await Promise.all([communesFor(user), farmsInScope(user)]);
  // ICA pas 1: o singură citire pe colecție pentru tot teritoriul (înainte: ≈ 11 citiri pe gospodărie).
  const slugs = farms.map((f) => f.slug);
  // ICA Mobile Remote: ecranul de start nu citește oamenii (nume, telefon); îi arată detaliul, la cerere.
  const lots = await lotRepository.byFarms(slugs, { all: true });
  const [items, care, checks, history] = await Promise.all([
    farmerDayBatch(slugs, { lots }),
    careToday(slugs, { lots }),
    careCheckRepository.forDay(slugs, todayRo()),
    careHistory(slugs, { lots }),
  ]);
  // AI-1: semnale din zilele încheiate (doar citire, fără date personale); propuneri, decizia e a managerului.
  const signals = territorySignals(history);
  const farmLabel = new Map(farms.map((f) => [f.slug, f.name]));
  const rows: ManagerFarmRow[] = farms.map((f) => ({
    farm: f,
    lot: lots.find((l) => l.farmSlug === f.slug && lotStatus(l) !== "livrat") ?? null,
    items: items.get(f.slug) ?? [],
    farmer: null,
    care: care.get(f.slug) ?? [],
    notes: checks.filter((c) => c.farmSlug === f.slug && c.note),
  }));
  const populated = rows.filter((r) => r.lot);
  const birds = populated.reduce((s, r) => s + (r.lot?.reservedBirds ?? 0), 0);
  const urgent = rows.reduce((s, r) => s + r.items.filter((i) => i.severity === "urgent").length, 0);
  const date = new Date().toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Bucharest" });

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <Label>{user.role === "manager-zonal" ? "Manager zonal" : "Manager local"} · {communes.join(", ") || "fără comune"}</Label>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Astăzi în teritoriu</h1>
      <p className="mt-1 text-sm text-slate-500"><span className="capitalize">{date}</span> · doar vizualizare</p>

      <section aria-label="Cifrele teritoriului" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Gospodării" value={String(rows.length)} hint={`${populated.length} cu lot, ${rows.length - populated.length} disponibile`} />
        <Kpi label="Pui în loturi" value={String(birds)} hint="rezervați prin precomenzi" />
        <Kpi label="Comune" value={String(communes.length)} hint={communes.join(", ")} />
        <Kpi label="Urgente azi" value={String(urgent)} hint="la gospodari" accent={urgent > 0} />
      </section>

      {signals.length > 0 && (
        <section aria-labelledby="semnale" data-signals={signals.length} className="mt-6 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
          <h2 id="semnale" className="text-lg font-semibold">Semnale</h2>
          <p className="text-xs text-slate-600">Calculate automat din zilele trecute. Sunt propuneri: tu decizi ce faci.</p>
          <ul className="mt-2 space-y-1.5">
            {signals.slice(0, 12).map((g) => (
              <li key={g.id} data-signal={g.severity} className="text-sm">
                <span className={cn("mr-1.5 inline-block h-2 w-2 rounded-full", g.severity === "urgent" ? "bg-red-500" : "bg-amber-500")} aria-hidden />
                <Link href={`/cont/manager/gospodarii/${g.farmSlug}`} className="font-semibold underline-offset-2 hover:underline">{farmLabel.get(g.farmSlug) ?? g.farmSlug}</Link>
                {": "}
                {g.text}
              </li>
            ))}
            {signals.length > 12 && <li className="text-xs text-slate-500">și încă {signals.length - 12}</li>}
          </ul>
        </section>
      )}

      {communes.map((c) => (
        <section key={c} aria-label={`Comuna ${c}`} data-comuna={c} className="mt-8">
          <h2 className="text-lg font-semibold">Comuna {c}</h2>
          <ul className="mt-3 grid gap-2 lg:grid-cols-2">
            {rows
              .filter((r) => r.farm.commune === c)
              .sort((a, b) => attention(b) - attention(a))
              .map((row) => (
                <ManagerFarmCompact key={row.farm.slug} {...row} />
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Kpi({ label, value, hint, accent }: { label: string; value: string; hint: string; accent?: boolean }) {
  return (
    <div className={cn("rounded-2xl p-4 ring-1", accent ? "bg-lime-200 ring-lime-300" : "bg-white ring-slate-200")}>
      <Label className={accent ? "text-slate-700" : undefined}>{label}</Label>
      <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-slate-900">{value}</p>
      <p className={cn("mt-1 truncate text-xs", accent ? "text-slate-700" : "text-slate-500")}>{hint}</p>
    </div>
  );
}
