import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/session";
import { canManageFarm } from "@/server/delivery";
import { parcelRepository } from "@/server/repositories/delivery";
import { safeEqual } from "@/server/session-token";
import { tripleQrState } from "@/lib/delivery";
import { formatDate } from "@/lib/format";
import { handoverAction } from "../actions";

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
    <div className="mx-auto max-w-xl px-4 pt-4 sm:px-6 sm:pt-6">
      <h1 className="text-2xl font-semibold tracking-tight">Predarea coletului {parcel.preorderNumber}</h1>
      <p className="text-sm text-slate-500">
        Lot {parcel.lotCode ?? "—"} · {parcel.birds} pui{parcel.weightGrams ? ` · ${(parcel.weightGrams / 1000).toLocaleString("ro-RO")} kg` : ""} · consum până la {formatDate(parcel.expiresOn)}
      </p>

      <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-xs" data-triple-qr>
        {state.steps.map((s) => (
          <li key={s.key} data-step={s.key} data-done={s.done ? "da" : "nu"} className={`rounded-lg p-2 ring-1 ${s.done ? "bg-green-50 text-green-900 ring-green-200" : "bg-white text-slate-600 ring-slate-200"}`}>
            <span className="block font-semibold">{s.label}</span>
            {s.done ? `confirmat · ${s.photos} foto` : "în așteptare"}
          </li>
        ))}
      </ol>
      {state.exceptions.length > 0 && <p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Excepție: {state.exceptions.join("; ")}.</p>}

      {typeof sp.eroare === "string" && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{sp.eroare}</p>}
      {!valid && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">Codul QR nu mai este valabil (eticheta a fost regenerată). Scanează eticheta nouă.</p>}

      {valid && parcel.handover && (
        <p data-handover-ok className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-900">
          Predarea a fost confirmată ({parcel.handover.by}). {sp.predat ? "Mulțumim!" : ""}
        </p>
      )}
      {valid && !parcel.handover && parcel.loaded && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm">Curierul a ridicat deja coletul; predarea nu mai poate fi confirmată.</p>}
      {valid && !parcel.handover && !parcel.loaded && (
        <form action={handoverAction} className="mt-4 space-y-3 rounded-xl bg-white p-4 ring-1 ring-slate-200" data-handover-form>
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
          <button className="w-full rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white">Confirm predarea coletului</button>
        </form>
      )}
    </div>
  );
}
