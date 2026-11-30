import type { Parcel } from "@/lib/domain";
import { tripleQrState } from "@/lib/delivery";

/** Triple QR + Dual Photo (UI11): cele trei confirmări ale coletului și excepțiile, pe scurt. */
export function TripleQrStatus({ parcel, showHandoverPhoto = false }: { parcel: Parcel; showHandoverPhoto?: boolean }) {
  return (
    <div data-triple-qr={parcel.id} className="text-xs">
      <TripleQrSteps state={tripleQrState(parcel)} />
      {showHandoverPhoto && parcel.handover && (
        <a href={`/foto/${parcel.handover.photoId}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-semibold text-forest-700 underline">
          Fotografia la predarea din gospodărie
        </a>
      )}
    </div>
  );
}

/** Cele trei confirmări + Dual Photo + excepțiile (folosit și în pașaportul comenzii). */
export function TripleQrSteps({ state: s }: { state: ReturnType<typeof tripleQrState> }) {
  return (
    <div className="text-xs">
      <ol className="flex flex-wrap gap-1.5">
        {s.steps.map((step) => (
          <li key={step.key} data-step={step.key} data-done={step.done ? "da" : "nu"} className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${step.done ? "bg-green-50 text-green-900 ring-green-200" : "bg-slate-50 text-slate-500 ring-slate-200"}`}>
            {step.done ? "✓" : "○"} {step.label}
            {step.done && step.photos ? ` · ${step.photos} foto` : ""}
          </li>
        ))}
        <li className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${s.dualPhoto ? "bg-green-50 text-green-900 ring-green-200" : "bg-slate-50 text-slate-500 ring-slate-200"}`}>
          {s.dualPhoto ? "✓" : "○"} Dual Photo
        </li>
      </ol>
      {s.exceptions.length > 0 && <p data-qr-exception className="mt-1 font-semibold text-amber-800">Excepție: {s.exceptions.join("; ")}</p>}
    </div>
  );
}
