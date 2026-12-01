import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/session";
import { clientRemote } from "@/server/client-remote";
import { EmptyRemote, OrderCard, OrderDocuments, PenCards, RemoteHeader } from "@/components/client/Remote";
import { PublicDocuments } from "@/components/documents/PublicDocuments";
import { isPublicDocument } from "@/lib/documents";
import { documentRepository } from "@/server/repositories/documents";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Comanda mea", robots: { index: false, follow: false } };

/**
 * Telecomanda clientului (PR #62): „Comanda mea” e ecranul de intrare. Pe telefon: comanda și documentele, apoi
 * țarcurile; pe PC: comanda și documentele în stânga, țarcurile și actualizările în dreapta.
 */
export default async function ClientRemotePage({ searchParams }: PageProps<"/cont/client">) {
  const user = await requireUser(["client"], "/cont/client");
  const sp = await searchParams;
  const r = await clientRemote(user, typeof sp.c === "string" ? sp.c : null);
  if (!r.order) return <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6"><EmptyRemote /></div>;
  const shown = r.lot ? (await documentRepository.byFarm(r.lot.farmSlug)).filter((d) => !d.investmentId && isPublicDocument(d)) : [];
  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6" data-client-remote>
      <RemoteHeader orders={r.orders} order={r.order} />
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="space-y-4">
          <OrderCard order={r.order} farm={r.farm} lot={r.lot} parcel={r.parcel} tour={r.tour} />
          <Link href="/cont/client/crestere" className="flex min-h-14 items-center justify-between rounded-3xl bg-emerald-700 px-5 font-semibold text-white lg:hidden" data-go-growth>
            <span>{r.cards.length ? `Unde cresc puii · ${r.cards.length} ${r.cards.length === 1 ? "țarc" : "țarcuri"}` : "Unde cresc puii"}</span><span aria-hidden>›</span>
          </Link>
          <OrderDocuments order={r.order} docs={r.orderDocs} contractHref={r.lot ? "/cont/client/contract" : null} />
          {r.farm && shown.length > 0 && (
            <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200" data-documente-gospodarie={r.farm.slug}>
              <h2 className="text-lg font-semibold">Avizele gospodăriei</h2>
              <div className="mt-3"><PublicDocuments docs={shown} compact /></div>
            </section>
          )}
        </div>
        {/* Pe telefon țarcurile sunt în „Creștere”; aici doar de la PC în sus. */}
        <div className="hidden lg:block">
          <PenCards cards={r.cards} farm={r.farm} token={r.order.trackingToken} />
        </div>
      </div>
    </div>
  );
}
