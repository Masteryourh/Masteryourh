import type { Metadata } from "next";
import { requireUser } from "@/server/session";
import { clientRemote } from "@/server/client-remote";
import { EmptyRemote, PenCards, RemoteHeader } from "@/components/client/Remote";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Creștere", robots: { index: false, follow: false } };

/** „Creștere”: câte un cartonaș pe țarcul comenzii selectate. */
export default async function ClientGrowthPage() {
  const user = await requireUser(["client"], "/cont/client/crestere");
  const r = await clientRemote(user);
  if (!r.order) return <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6"><EmptyRemote /></div>;
  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 pt-4 sm:px-6 sm:pt-6">
      <RemoteHeader orders={r.orders} order={r.order} />
      <PenCards cards={r.cards} farm={r.farm} token={r.order.trackingToken} />
    </div>
  );
}
