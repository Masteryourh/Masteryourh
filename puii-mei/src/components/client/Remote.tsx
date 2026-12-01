import Link from "next/link";
import type { Farm, FarmDocument, Lot, Parcel, Preorder, Tour } from "@/lib/domain";
import type { PenCard } from "@/lib/client-remote";
import { availabilityDate } from "@/lib/lots";
import { formatDate, formatNumber } from "@/lib/format";
import { OrderPicker } from "./OrderPicker";

/** Cartonașele telecomenzii clientului (mobile-first). Fără etichete de machetă, metadate VAMA sau tabele de admin. */

export const orderStatusRo: Record<Preorder["status"], string> = {
  noua: "Primită",
  confirmata: "Confirmată",
  "alocata-lot": "Alocată în gospodărie",
  "in-livrare": "În livrare",
  livrata: "Livrată",
  anulata: "Anulată",
};

const card = "rounded-3xl bg-white p-5 ring-1 ring-slate-200";

export function RemoteHeader({ orders, order }: { orders: Preorder[]; order: Preorder }) {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Comanda mea</h1>
      <OrderPicker current={order.number} orders={orders.map((o) => ({ number: o.number, label: `${o.number} · ${o.birds} pui` }))} />
    </div>
  );
}

/** Livrarea: „când coletul pleacă” devine acțiunea principală (fluxul QR existent, cu fotografia la primire). */
export function deliveryState(order: Preorder, lot: Lot | null, parcel: Parcel | null, tour: Tour | null) {
  if (order.status === "anulata") return { label: "—", confirmed: false, action: null as null | { href: string; text: string } };
  if (parcel?.delivered) {
    return { label: formatDate(parcel.delivered.at), confirmed: true, done: true, action: parcel.submittedAt ? null : { href: `/confirmare/${parcel.clientToken}`, text: "Confirmă primirea și pune o fotografie" } };
  }
  if (parcel?.loaded) return { label: tour ? formatDate(tour.date) : "azi", confirmed: true, action: { href: `/confirmare/${parcel.clientToken}`, text: "Coletul a plecat · Urmărește și preia" } };
  if (tour && tour.status !== "anulata") return { label: formatDate(tour.date), confirmed: true, action: null };
  if (lot) return { label: formatDate(availabilityDate(lot)), confirmed: false, action: null };
  return { label: "după alocare", confirmed: false, action: null };
}

export function OrderCard({ order, farm, lot, parcel, tour }: { order: Preorder; farm: Farm | null; lot: Lot | null; parcel: Parcel | null; tour: Tour | null }) {
  const d = deliveryState(order, lot, parcel, tour);
  return (
    <section className={card} aria-label="Comanda selectată" data-comanda={order.number}>
      {d.action && (
        <Link href={d.action.href} className="mb-4 flex min-h-12 items-center justify-center rounded-2xl bg-emerald-600 px-4 text-center font-semibold text-white" data-delivery-action>
          {d.action.text}
        </Link>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-lg font-semibold">{order.number}</p>
          <p className="text-sm text-slate-500">{farm ? farm.name : "Gospodăria se alege la alocare"}</p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white" data-order-status>{orderStatusRo[order.status]}</span>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 p-3">
          <dt className="text-xs text-slate-500">Pui</dt>
          <dd className="text-2xl font-semibold">{formatNumber(order.birds)}</dd>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3" data-delivery={d.confirmed ? "confirmata" : "estimata"}>
          <dt className="text-xs text-slate-500">{d.confirmed ? "Livrare confirmată" : "Livrare estimată"}</dt>
          <dd className="text-lg font-semibold leading-tight">{d.label}</dd>
        </div>
      </dl>
      {order.trackingToken && (
        <Link href={`/comanda/${order.trackingToken}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline">Detalii și urmărire</Link>
      )}
    </section>
  );
}

/** „Factura mea” și „Contractul cu gospodarul”: fișierele se încarcă doar la apăsare (link, nu previzualizare). */
export function OrderDocuments({ order, docs, contractHref }: { order: Preorder; docs: FarmDocument[]; contractHref: string | null }) {
  const invoice = docs.filter((d) => d.category === "factura").sort((a, b) => b.date.localeCompare(a.date))[0];
  const signed = docs.filter((d) => d.category === "contract").sort((a, b) => b.date.localeCompare(a.date))[0];
  const row = "flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3";
  return (
    <section className={card} aria-label="Documentele comenzii" data-order-docs={order.number}>
      <h2 className="text-lg font-semibold">Documente</h2>
      <ul className="mt-3 space-y-2 text-sm">
        <li>
          {invoice ? (
            <a href={`/fisiere/${invoice.id}?vezi=1`} target="_blank" rel="noopener noreferrer" className={row} data-invoice="emisa">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800" aria-hidden>€</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Factura mea</span><span className="block text-slate-500">Avans{invoice.number ? ` · nr. ${invoice.number}` : ""} · {formatDate(invoice.date)}</span></span>
              <span aria-hidden>›</span>
            </a>
          ) : (
            <div className={`${row} border-dashed`} data-invoice="neemisa">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500" aria-hidden>€</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Factura mea</span><span className="block text-slate-500">Factura de avans nu e emisă încă. Apare aici când o emite gospodăria.</span></span>
            </div>
          )}
        </li>
        <li>
          {signed ? (
            <a href={`/fisiere/${signed.id}?vezi=1`} target="_blank" rel="noopener noreferrer" className={row} data-contract="semnat">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800" aria-hidden>✎</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Contractul cu gospodarul</span><span className="block text-slate-500">Semnat · {formatDate(signed.date)}</span></span>
              <span aria-hidden>›</span>
            </a>
          ) : contractHref ? (
            <Link href={contractHref} className={row} data-contract="text">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600" aria-hidden>✎</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Contractul cu gospodarul</span><span className="block text-slate-500">Textul contractului comenzii</span></span>
              <span aria-hidden>›</span>
            </Link>
          ) : (
            <div className={`${row} border-dashed`} data-contract="lipsa">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500" aria-hidden>✎</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Contractul cu gospodarul</span><span className="block text-slate-500">Apare după alocarea într-o gospodărie.</span></span>
            </div>
          )}
        </li>
      </ul>
    </section>
  );
}

/** „Unde cresc puii”: un cartonaș pe țarc. Fără alocare: mesajul de așteptare. */
export function PenCards({ cards, farm, token }: { cards: PenCard[]; farm: Farm | null; token?: string }) {
  return (
    <section aria-label="Unde cresc puii" data-pen-cards>
      <h2 className="mb-3 text-lg font-semibold">Unde cresc puii</h2>
      {cards.length === 0 ? (
        <p className={`${card} text-sm text-slate-500`} data-pen-empty>Țarcul va apărea după alocare.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {cards.map((c) => (
            <li key={`${c.lotCode}-${c.pen}`}>
              <Link href={`/cont/client/crestere/tarc/${encodeURIComponent(c.lotCode)}/${c.pen}`} className="block overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200 transition hover:ring-slate-400" data-pen={c.pen}>
                <div className="relative h-36 bg-gradient-to-br from-emerald-900 to-emerald-600">
                  {c.photoId && token ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/foto/${c.photoId}?o=${token}`} alt={`Țarcul ${c.pen}`} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-sm text-white/80">Fotografia vine cu primul jurnal</span>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">Țarcul {c.pen}</span>
                </div>
                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold">{c.birds} pui ai tăi</span>
                    <span className="text-xs text-slate-500">{farm?.name}</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.round(((c.day ?? 0) / c.cycle) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{c.day ? `Ziua ${c.day} din ${c.cycle}` : "Pornește în curând"}</p>
                  <p className="mt-2 line-clamp-2 text-sm">{c.lastUpdate ? <><span className="text-slate-500">{formatDate(c.lastUpdate.date)}:</span> {c.lastUpdate.note}</> : <span className="text-slate-500">Încă nicio actualizare.</span>}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function EmptyRemote() {
  return (
    <div className={`${card} text-center`}>
      <h1 className="text-2xl font-semibold">Comanda mea</h1>
      <p className="mt-2 text-sm text-slate-500">Nicio comandă încă.</p>
      <Link href="/precomanda" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-slate-900 px-5 font-semibold text-white">Fă o precomandă</Link>
    </div>
  );
}

