import type { Parcel } from "@/lib/domain";
import { tripleQrState } from "@/lib/delivery";

/** Triple QR + Dual Photo (UI11): cele trei confirmări ale coletului și excepțiile, ca etape (macheta 07 / 08). */
export function TripleQrStatus({ parcel, showHandoverPhoto = false }: { parcel: Parcel; showHandoverPhoto?: boolean }) {
  return (
    <div data-triple-qr={parcel.id} className="text-xs">
      <TripleQrSteps state={tripleQrState(parcel)} />
      {showHandoverPhoto && parcel.handover && (
        <a href={`/foto/${parcel.handover.photoId}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold text-forest-700 underline">
          Fotografia la predarea din gospodărie
        </a>
      )}
    </div>
  );
}

const ICONS = {
  gospodar: "M3 11l9-7 9 7M5 10v10h14V10M9 20v-6h6v6",
  curier: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01",
  client: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9c0-4 3-6 7-6s7 2 7 6",
};

/** Cele trei confirmări + Dual Photo + excepțiile (folosit și în pașaportul comenzii). */
export function TripleQrSteps({ state: s }: { state: ReturnType<typeof tripleQrState> }) {
  return (
    <div>
      <ol className="flex items-start" aria-label="Triple QR: gospodar, curier, client">
        {s.steps.map((step, i) => (
          <li key={step.key} data-step={step.key} data-done={step.done ? "da" : "nu"} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span aria-hidden className={`absolute top-5 right-1/2 h-0.5 w-full ${s.steps[i - 1].done && step.done ? "bg-forest-700" : "bg-cream-300"}`} />}
            <span className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ring-2 ${step.done ? "bg-forest-700 text-white ring-forest-700" : "bg-cream-50 text-muted ring-cream-300"}`}>
              {step.done ? (
                <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5 9-10" /></svg>
              ) : (
                <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={ICONS[step.key]} /></svg>
              )}
            </span>
            <span className={`mt-1.5 text-[11px] leading-tight font-semibold ${step.done ? "text-forest-900" : "text-muted"}`}>{step.label}</span>
            <span className="text-[10px] text-muted">{step.done ? `${step.photos} foto` : "în așteptare"}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${s.dualPhoto ? "bg-forest-100 text-forest-900" : "bg-cream-200 text-muted"}`}>
          {s.dualPhoto ? "✓" : "○"} Dual Photo: preluare + primire
        </span>
        {s.exceptions.length > 0 && <span data-qr-exception className="rounded-full bg-grain-300/60 px-2.5 py-0.5 text-[11px] font-semibold text-wood-700">⚠ Excepție: {s.exceptions.join("; ")}</span>}
      </p>
    </div>
  );
}
