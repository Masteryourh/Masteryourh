import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/session";
import { clientRemote, requireClientResource } from "@/server/client-remote";
import { documentRepository } from "@/server/repositories/documents";
import { lotRepository } from "@/server/repositories/catalog";
import { parcelRepository } from "@/server/repositories/delivery";
import { PublicDocuments } from "@/components/documents/PublicDocuments";
import { LocalityPreview } from "@/components/maps/LocalityPreview";
import { isPublicDocument } from "@/lib/documents";
import { lotStatus } from "@/lib/lots";
import { isTemp } from "@/lib/sandbox";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gospodăria", robots: { index: false, follow: false } };

/**
 * Gospodăria comenzii: identitatea producătorului și proiecțiile autorizate pentru client (informații legale =
 * documentele afișate, performanță = loturi și note, rapoarte periodice = lotul comenzii). Doar pentru gospodăria
 * comenzii selectate.
 */
export default async function ClientFarmPage({ params }: PageProps<"/cont/client/crestere/gospodarie/[slug]">) {
  const { slug } = await params;
  const user = await requireUser(["client"], `/cont/client/crestere/gospodarie/${slug}`);
  const r = await clientRemote(user);
  await requireClientResource(user, r.order ? r.scope : undefined, { kind: "gospodarie", farmSlug: slug });
  const farm = r.order ? r.farm : null;
  if (!farm) return null;
  const [docs, lots, parcels] = await Promise.all([documentRepository.byFarm(slug), lotRepository.byFarm(slug), parcelRepository.byFarm(slug)]);
  const legal = docs.filter((d) => !d.investmentId && isPublicDocument(d));
  const ratings = parcels.flatMap((p) => (p.ratings && !isTemp(p as { _temp?: string | null }) ? [p.ratings.farm] : []));
  const rating = ratings.length ? ratings.reduce((s, n) => s + n, 0) / ratings.length : null;
  const row = "flex justify-between gap-3 border-b border-slate-100 py-2 last:border-0";
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pt-4 sm:px-6 sm:pt-6" data-client-farm={slug}>
      <Link href="/cont/client/crestere" className="inline-flex min-h-11 items-center text-sm font-semibold">‹ Comanda {r.order?.number}</Link>
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200">
        <p className="text-sm text-slate-500">{farm.village}, jud. {farm.county}</p>
        <h1 className="text-2xl font-semibold">{farm.name}</h1>
        <p className="text-sm">{farm.owner}</p>
        {farm.shortDescription && <p className="mt-3 text-sm text-slate-600">{farm.shortDescription}</p>}
        <div className="mt-4"><LocalityPreview village={farm.village} commune={farm.commune} county={farm.county} coordinates={farm.coordinates} label={farm.name} layer="satelit" /></div>
      </section>
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" aria-label="Informații legale">
        <h2 className="text-lg font-semibold">Informații legale</h2>
        <dl className="mt-2 text-sm">
          <div className={row}><dt className="text-slate-500">Înregistrare sanitar-veterinară</dt><dd className="text-right font-semibold">{farm.veterinaryRegistration || "—"}</dd></div>
          <div className={row}><dt className="text-slate-500">Partener Puii mei din</dt><dd className="font-semibold">{farm.since}</dd></div>
        </dl>
        {legal.length > 0 && <div className="mt-3"><PublicDocuments docs={legal} compact /></div>}
      </section>
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" aria-label="Performanță">
        <h2 className="text-lg font-semibold">Performanță</h2>
        <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Loturi</dt><dd className="text-xl font-semibold">{lots.length}</dd></div>
          <div className="rounded-2xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Livrate</dt><dd className="text-xl font-semibold">{lots.filter((l) => lotStatus(l) === "livrat").length}</dd></div>
          <div className="rounded-2xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">Nota clienților</dt><dd className="text-xl font-semibold">{rating === null ? "—" : rating.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}</dd></div>
        </dl>
      </section>
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" aria-label="Rapoarte periodice">
        <h2 className="text-lg font-semibold">Rapoarte periodice</h2>
        <p className="mt-1 text-sm text-slate-500">Jurnalul zilnic al țarcurilor tale ține loc de raport: mutări, hrănire, verificări veterinare, fotografii.</p>
        <ul className="mt-3 space-y-2">
          {(r.order ? r.cards : []).map((c) => (
            <li key={c.pen}><Link href={`/cont/client/crestere/tarc/${encodeURIComponent(c.lotCode)}/${c.pen}`} className="flex min-h-12 items-center justify-between rounded-2xl border border-slate-200 px-4 text-sm font-semibold"><span>Țarcul {c.pen} · jurnal</span><span aria-hidden>›</span></Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
