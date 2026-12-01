import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/session";
import { clientRemote, requireClientResource } from "@/server/client-remote";
import { penJournal } from "@/lib/client-remote";
import { GrowthTimeline } from "@/components/growth/GrowthTimeline";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Țarcul", robots: { index: false, follow: false } };

/**
 * Țarcul comenzii: jurnalul zilnic, fotografiile, istoricul și gospodăria. VAMA: țarcul trebuie să fie al comenzii
 * selectate (și la acces direct pe adresă). Doi clienți din același țarc văd același jurnal; actele rămân ale fiecăruia.
 */
export default async function ClientPenPage({ params }: PageProps<"/cont/client/crestere/tarc/[lot]/[pen]">) {
  const { lot: lotParam, pen: penParam } = await params;
  const lotCode = decodeURIComponent(lotParam);
  const pen = Number(penParam);
  const user = await requireUser(["client"], `/cont/client/crestere/tarc/${lotParam}/${penParam}`);
  const r = await clientRemote(user);
  await requireClientResource(user, r.order ? r.scope : undefined, { kind: "tarc", lotCode, pen });
  const card = r.order ? r.cards?.find((c) => c.lotCode === lotCode && c.pen === pen) : undefined;
  const entries = penJournal(r.order ? r.journal : [], lotCode, pen);
  const photos = entries.filter((e) => e.photoId).slice(0, 8);
  const token = r.order?.trackingToken;
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pt-4 sm:px-6 sm:pt-6" data-client-pen={pen}>
      <Link href="/cont/client/crestere" className="inline-flex min-h-11 items-center text-sm font-semibold">‹ Comanda {r.order?.number}</Link>
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200">
        <h1 className="text-2xl font-semibold">Țarcul {pen}</h1>
        <p className="mt-1 text-sm text-slate-500">{card ? `${card.birds} pui ai tăi` : ""}{card?.day ? ` · ziua ${card.day} din ${card.cycle}` : ""}</p>
        {r.farm && (
          <Link href={`/cont/client/crestere/gospodarie/${r.farm.slug}`} className="mt-4 flex min-h-12 items-center justify-between rounded-2xl border border-slate-200 px-4 text-sm font-semibold" data-farm-link>
            <span>{r.farm.name} · {r.farm.village}</span><span aria-hidden>›</span>
          </Link>
        )}
      </section>
      {photos.length > 0 && token && (
        <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" aria-label="Fotografii">
          <h2 className="text-lg font-semibold">Fotografii</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {photos.map((e) => (
              <li key={e.id}>
                <a href={`/foto/${e.photoId}?o=${token}`} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/foto/${e.photoId}?o=${token}`} alt={`Fotografie din ${formatDate(e.date)}`} className="aspect-square w-full rounded-xl object-cover" loading="lazy" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" aria-label="Jurnalul zilnic" data-pen-journal>
        <h2 className="text-lg font-semibold">Jurnalul zilnic și istoricul</h2>
        <div className="mt-3"><GrowthTimeline entries={entries} photoQuery={token ? `?o=${token}` : ""} limit={60} /></div>
      </section>
    </div>
  );
}
