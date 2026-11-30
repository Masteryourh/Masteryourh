import { LocalityPreview } from "@/components/maps/LocalityPreview";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/session";
import { farmsInScope } from "@/server/territory";
import { farmerDayBatch } from "@/server/farmer-day";
import { careToday, todayRo } from "@/server/care";
import { lotRepository } from "@/server/repositories/catalog";
import { userRepository } from "@/server/repositories/users";
import { careCheckRepository } from "@/server/repositories/care-checks";
import { lotStatus } from "@/lib/lots";
import { ManagerFarmDetail } from "@/components/panel/ManagerFarm";
import { landRepository } from "@/server/repositories/land";
import { governanceRepository } from "@/server/repositories/governance";
import { fundingLabels } from "@/lib/funding";
import { advanceFundingAction, measureLandAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gospodăria", robots: { index: false, follow: false } };

/**
 * ICA Mobile Remote, detaliul la cerere: o singură gospodărie din teritoriul managerului. Scope-ul se verifică pe server
 * (`farmsInScope`, din IAM); o gospodărie din afara teritoriului întoarce 404, fără să spună dacă există.
 */
export default async function ManagerFarmPage({ params, searchParams }: PageProps<"/cont/manager/gospodarii/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const user = await requireUser(["manager-local", "manager-zonal"], `/cont/manager/gospodarii/${slug}`);
  const farm = (await farmsInScope(user)).find((f) => f.slug === slug);
  if (!farm) notFound();
  const [lots, items, people, care, checks, land, gov] = await Promise.all([
    lotRepository.byFarms([slug], { all: true }),
    farmerDayBatch([slug]),
    userRepository.byFarm(slug),
    careToday([slug]),
    careCheckRepository.forDay(slug, todayRo()),
    landRepository.bySlug(slug),
    governanceRepository.bySlug(slug),
  ]);
  const funding = gov?.funding;
  const lei = (b: number) => `${(b / 100).toLocaleString("ro-RO")} lei`;
  const row = {
    farm,
    lot: lots.find((l) => lotStatus(l) !== "livrat") ?? null,
    items: items.get(slug) ?? [],
    farmer: people.find((u) => u.role === "gospodar") ?? null,
    care: care.get(slug) ?? [],
    notes: checks.filter((c) => c.note),
  };
  return (
    <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6 sm:pt-6">
      <Link href="/cont/manager" className="text-sm text-slate-600 hover:underline">← Înapoi la Astăzi în teritoriu</Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{farm.name}</h1>
      <p className="text-sm text-slate-500">Comuna {farm.commune} · validări în teren; deciziile finale rămân la admin</p>
      <div className="mt-4">
        <ManagerFarmDetail {...row} />
      </div>
      <section aria-label="Zona gospodăriei" className="dash-glass mt-4 p-4 sm:p-5">
        <p className="mb-2 text-base font-medium">Zona gospodăriei</p>
        <LocalityPreview village={farm.village} commune={farm.commune} county={farm.county} coordinates={farm.coordinates} label={farm.name} layer="satelit" />
      </section>
      {typeof sp.eroare === "string" && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{sp.eroare}</p>}
      {sp.salvat && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-900">Salvat. Adminul a primit notificarea.</p>}
      <section id="teren" data-manager-teren className="dash-glass mt-6 p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Suprafața, măsurată în teren</h2>
        <p className="mt-1 text-sm text-slate-600">
          Declarată de gospodar: <strong>{land?.declaredM2 ? `${land.declaredM2.toLocaleString("ro-RO")} m²` : "—"}</strong> · măsurată:{" "}
          <strong>{land?.fieldM2 ? `${land.fieldM2.toLocaleString("ro-RO")} m² (${land.fieldBy})` : "—"}</strong> · confirmată de admin:{" "}
          <strong>{land?.verifiedM2 ? `${land.verifiedM2.toLocaleString("ro-RO")} m²` : "nu încă"}</strong>
        </p>
        <form action={measureLandAction} className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[180px_1fr_auto]">
          <input type="hidden" name="farmSlug" value={slug} />
          <label className="text-sm font-semibold">Suprafață măsurată (m²)<input name="fieldM2" type="number" min={50} required defaultValue={land?.fieldM2 ?? land?.declaredM2} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></label>
          <label className="text-sm font-semibold">Observații<input name="note" defaultValue={land?.fieldNote} placeholder="Ex. pășune îngrădită, acces auto" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></label>
          <div className="self-end"><button className="w-full rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white">Trimite măsurătoarea</button></div>
        </form>
      </section>
      <section id="finantare" data-manager-finantare className="dash-glass mt-4 p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Modernizare</h2>
        {!funding && <p className="mt-1 text-sm text-slate-600">Fără program de modernizare.</p>}
        {funding && (
          <>
            <p className="mt-1 text-sm text-slate-600">
              Stare: <strong data-funding-status={funding.status}>{fundingLabels[funding.status]}</strong> · finanțat {lei(funding.confirmed)} din {lei(funding.target)}
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--pd-track,#e5e7eb)]" aria-hidden>
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#16a34a,#84cc16)]" style={{ width: `${funding.target ? Math.min(100, Math.round((funding.confirmed / funding.target) * 100)) : 100}%` }} />
            </div>
            {(funding.status === "finantat" || funding.status === "implementare") && (
              <form action={advanceFundingAction} className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
                <input type="hidden" name="farmSlug" value={slug} />
                <label className="text-sm font-semibold">Constatare în teren<input name="note" placeholder="Ex. adăpost montat, țarcuri livrate" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></label>
                <div className="self-end"><button className="w-full rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white">{funding.status === "finantat" ? "Pornește implementarea" : "Lucrări gata: cer activarea"}</button></div>
              </form>
            )}
          </>
        )}
      </section>
    </div>
  );
}
