import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/session";
import { canManageFarm } from "@/server/delivery";
import { parcelRepository } from "@/server/repositories/delivery";
import { safeEqual } from "@/server/session-token";
import { tripleQrState } from "@/lib/delivery";
import { formatDate } from "@/lib/format";
import { handoverAction } from "../actions";
import { Glass, GlassTitle, Pill } from "@/components/panel/Dash";
import { TripleQrSteps } from "@/components/delivery/TripleQrStatus";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Predarea coletului", robots: { index: false, follow: false } };

/**
 * Pagina deschisă de QR-ul „Gospodar” de pe etichetă (Triple QR, UI11). Doar gospodarul gospodăriei (sau adminul),
 * autentificat, cu codul valabil al etichetei curente. Fără date personale ale clientului: numărul comenzii și lotul.
 */
export default async function ParcelHandoverPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sp = await searchParams;
  const token = typeof sp.t === "string" ? sp.t : "";
  const user = await requireUser(["gospodar"], `/cont/gospodar/colet/${encodeURIComponent(id)}?t=${encodeURIComponent(token)}`);
  const parcel = await parcelRepository.byId(id);
  if (!parcel || !canManageFarm(user, parcel.farmSlug)) notFound();
  const valid = Boolean(parcel.farmToken && token && safeEqual(parcel.farmToken, token));
  const state = tripleQrState(parcel);

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 pt-4 sm:px-6 sm:pt-6">
      <Glass>
        <GlassTitle title={`Predarea coletului ${parcel.preorderNumber}`} hint="QR „Gospodar” · Triple QR + Dual Photo" right={<Pill tone={parcel.handover ? "green" : "gold"}>{parcel.handover ? "Predat" : "De predat"}</Pill>} />
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
          <div><dt className="text-xs text-[var(--pd-muted)]">Lot</dt><dd className="font-semibold">{parcel.lotCode ?? "—"}</dd></div>
          <div><dt className="text-xs text-[var(--pd-muted)]">Pui</dt><dd className="font-semibold">{parcel.birds}{parcel.weightGrams ? ` · ${(parcel.weightGrams / 1000).toLocaleString("ro-RO")} kg` : ""}</dd></div>
          <div><dt className="text-xs text-[var(--pd-muted)]">Consum până la</dt><dd className="font-semibold">{formatDate(parcel.expiresOn)}</dd></div>
        </dl>
        <div className="mt-4" data-triple-qr><TripleQrSteps state={state} /></div>
      </Glass>

      {typeof sp.eroare === "string" && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{sp.eroare}</p>}
      {!valid && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">Codul QR nu mai este valabil (eticheta a fost regenerată). Scanează eticheta nouă.</p>}

      {valid && parcel.handover && (
        <p data-handover-ok className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-900">
          Predarea a fost confirmată ({parcel.handover.by}). {sp.predat ? "Mulțumim!" : ""}
        </p>
      )}
      {valid && !parcel.handover && parcel.loaded && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm">Curierul a ridicat deja coletul; predarea nu mai poate fi confirmată.</p>}
      {valid && !parcel.handover && !parcel.loaded && (
        <form action={handoverAction} className="dash-glass space-y-3 p-4 sm:p-5" data-handover-form>
          <p className="text-base font-medium">Fotografiază coletul și confirmă</p>
          <input type="hidden" name="id" value={parcel.id} />
          <input type="hidden" name="t" value={token} />
          <label className="block text-sm font-semibold">
            Fotografia coletului închis, cu eticheta
            <input name="photo" type="file" accept="image/*" capture="environment" required className="mt-1 block w-full text-sm" />
          </label>
          <label className="block text-sm font-semibold">
            Observații (opțional)
            <input name="note" maxLength={300} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-base font-semibold text-white"><svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5 9-10" /></svg>Confirm predarea coletului</button>
        </form>
      )}
    </div>
  );
}
