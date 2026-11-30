import { FarmsMap } from "@/components/maps/FarmsMap";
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
import { KpiTiles, QuickActions, RemoteHeader } from "@/components/panel/Remote";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Astăzi în teritoriu", robots: { index: false, follow: false } };

/** Ordinea pe ecranul compact: întâi gospodăriile cu urgențe, apoi cele cu observații, apoi pașii neterminați. */
const attention = (r: ManagerFarmRow) =>
  r.items.filter((i) => i.severity === "urgent").length * 100 + r.notes.length * 10 + r.care.reduce((s, c) => s + (c.total - c.done), 0);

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
  const openCare = rows.reduce((s, r) => s + r.care.reduce((t, c) => t + (c.total - c.done), 0), 0);
  const priority = rows
    .flatMap((row) => row.items.filter((i) => i.severity !== "info").map((item) => ({ row, item })))
    .sort((a, b) => (a.item.severity === b.item.severity ? 0 : a.item.severity === "urgent" ? -1 : 1))
    .slice(0, 6);
  const date = new Date().toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Bucharest" });

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      {/* Macheta 05 (Manager local · Mobile Remote): antet de rol, 4 indicatori, sarcinile prioritare, acțiuni rapide. */}
      <RemoteHeader
        role={user.role === "manager-zonal" ? "Manager zonal" : "Manager local"}
        title="Astăzi"
        code={user.role === "manager-zonal" ? "R01" : "ML01"}
        sub={<><span className="capitalize">{date}</span> · {communes.join(", ") || "fără comune"} · validări în teren</>}
      />
      <div className="mt-4">
        <KpiTiles
          items={[
            { label: "Gospodării", value: String(rows.length), hint: `${populated.length} cu lot, ${rows.length - populated.length} disponibile` },
            { label: "Loturi", value: String(populated.length), hint: `${birds} pui rezervați` },
            { label: "Sarcini", value: String(openCare), hint: "pași de îngrijire nefăcuți azi" },
            { label: "Alerte", value: String(urgent), hint: "urgente la gospodari", tone: urgent > 0 ? "alert" : undefined },
          ]}
        />
      </div>

      <section aria-label="Harta teritoriului" className="mt-6" data-manager-map>
        <FarmsMap farms={farms} height="h-72" label="Gospodăriile din teritoriul tău" hrefOf={(slug) => `/cont/manager/gospodarii/${slug}`} />
      </section>

      <section aria-labelledby="prioritare" className="mt-6" data-priority-tasks>
        <h2 id="prioritare" className="text-lg font-semibold">Sarcini prioritare pentru astăzi</h2>
        {priority.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">Nicio urgență în teritoriu.</p>
        ) : (
          <ul className="mt-2 grid gap-2 lg:grid-cols-2">
            {priority.map(({ row, item }) => (
              <li key={`${row.farm.slug}-${item.id}`} className={cn("dash-glass flex items-center gap-3 border-l-4 p-3", item.severity === "urgent" ? "border-l-rose-500" : "border-l-amber-400")}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{row.farm.name}</p>
                  <p className="truncate text-sm">{item.title}</p>
                  <p className="text-xs text-slate-500">{row.farm.village} · prioritate {item.severity === "urgent" ? "ridicată" : "medie"}</p>
                </div>
                <Link href={`/cont/manager/gospodarii/${row.farm.slug}`} className="shrink-0 rounded-lg bg-forest-700 px-3 py-1.5 text-sm font-semibold text-white">Deschide</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6">
        <QuickActions
          items={[
            { label: "Comenzi", href: "/cont/manager/comenzi", note: "pe loturile din teritoriu" },
            { label: "Gospodării", href: "#comune", note: `${rows.length} în teritoriu` },
            { label: "Semnale", href: signals.length ? "#semnale" : "#comune", note: `${signals.length} propuneri` },
          ]}
        />
      </div>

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

      <div id="comune" className="scroll-mt-6" />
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
