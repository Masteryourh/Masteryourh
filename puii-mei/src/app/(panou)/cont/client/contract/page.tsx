import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/session";
import { clientRemote, requireClientResource } from "@/server/client-remote";
import { ContractDocument } from "@/components/orders/ContractDocument";
import { PrintButton } from "@/components/orders/PrintButton";
import { zoneRepository } from "@/server/repositories/catalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contractul cu gospodarul", robots: { index: false, follow: false } };

/** Contractul client – gospodărie al comenzii selectate, în contul clientului (contextul comenzii rămâne). */
export default async function ClientContractPage() {
  const user = await requireUser(["client"], "/cont/client/contract");
  const r = await clientRemote(user);
  if (!r.order || !r.lot || !r.farm) notFound();
  await requireClientResource(user, r.scope, { kind: "gospodarie", farmSlug: r.lot.farmSlug });
  const zone = await zoneRepository.byId(r.order.zoneId, { includeInactive: true });
  return (
    <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6 sm:pt-6">
      <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
        <Link href="/cont/client" className="inline-flex min-h-11 items-center text-sm font-semibold">‹ Comanda {r.order.number}</Link>
        <PrintButton className="min-h-11 rounded-full border border-slate-300 px-4 text-sm font-semibold" />
      </div>
      <ContractDocument order={r.order} lot={r.lot} farm={r.farm} payment={r.payment} zone={zone} />
    </div>
  );
}
