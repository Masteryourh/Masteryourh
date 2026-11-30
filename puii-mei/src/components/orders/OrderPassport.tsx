import type { orderPassport } from "@/lib/passport";
import { TripleQrSteps } from "@/components/delivery/TripleQrStatus";

const when = (iso: string) => new Date(iso).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

const MILESTONES = [
  { key: "confirmata", label: "Comandă confirmată", icon: "M5 12l5 5 9-10" },
  { key: "lot", label: "Lot alocat", icon: "M4 7h16v12H4zM4 7l3-3h10l3 3" },
  { key: "crestere", label: "În creștere", icon: "M12 20v-8m0 0c0-4 3-6 7-6 0 4-3 6-7 6zm0 0c0-3-2-5-6-5 0 3 2 5 6 5" },
  { key: "cantarire", label: "Cântărire", icon: "M12 4v16M6 20h12M4 9l4-5 4 5zm8 0l4-5 4 5zM4 9a4 2 0 0 0 8 0m0 0a4 2 0 0 0 8 0" },
  { key: "livrare", label: "Livrare", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01" },
] as const;

type Passport = ReturnType<typeof orderPassport>;

function milestonesDone(p: Passport) {
  const has = (step: string, real = true) => p.entries.some((e) => e.step === step && (!real || !e.planned));
  return {
    confirmata: has("precomanda"),
    lot: p.entries.some((e) => e.step === "alocare" && e.title.startsWith("Alocată")) || has("lot-pornit", false),
    crestere: has("lot-pornit"),
    cantarire: has("cantarire"),
    livrare: p.delivered,
  } as Record<(typeof MILESTONES)[number]["key"], boolean>;
}

/**
 * Digital Order Passport (macheta 07): etapele mari ale comenzii, ca la client, apoi cronologia completă cu dovezile
 * (număr de fotografii) și starea Triple QR. Culorile vin din tokenii temei, deci merge pe site (deschis) și în panouri.
 */
export function OrderPassport({ passport, number }: { passport: Passport; number?: string }) {
  const done = milestonesDone(passport);
  const current = MILESTONES.find((m) => !done[m.key])?.key;
  return (
    <section data-order-passport className="rounded-3xl bg-cream-50 p-5 shadow-sm ring-1 ring-forest-900/10" aria-label="Pașaportul digital al comenzii">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-forest-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-grain-300/60 text-wood-700">
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4" /></svg>
          </span>
          Pașaportul comenzii
        </h2>
        {number && <span className="font-mono text-sm text-muted">{number}</span>}
        {passport.settled && <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-900">Decontată</span>}
      </div>

      <ol className="mt-4 flex items-start" aria-label="Etapele comenzii" data-passport-milestones>
        {MILESTONES.map((m, i) => {
          const ok = done[m.key];
          const isCurrent = m.key === current;
          return (
            <li key={m.key} data-milestone={m.key} data-done={ok ? "da" : "nu"} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && <span aria-hidden className={`absolute top-5 right-1/2 h-1 w-full rounded-full ${ok ? "bg-forest-700" : "bg-cream-300"}`} />}
              <span className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${ok ? "bg-forest-700 text-white" : isCurrent ? "bg-forest-100 text-forest-800 ring-4 ring-forest-300" : "bg-cream-200 text-muted"}`}>
                <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={ok ? 3 : 1.8}><path d={ok ? "M5 12l5 5 9-10" : m.icon} /></svg>
              </span>
              <span className={`mt-1.5 rounded-full px-1.5 text-[11px] leading-tight ${isCurrent ? "bg-forest-100 font-semibold text-forest-900" : ok ? "text-forest-900" : "text-muted"}`}>{m.label}</span>
            </li>
          );
        })}
      </ol>

      {passport.qr && (
        <div className="mt-5 rounded-2xl bg-cream-100 p-3">
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Coletul: Triple QR + Dual Photo</p>
          <TripleQrSteps state={passport.qr} />
        </div>
      )}

      <details className="mt-4" open>
        <summary className="cursor-pointer text-sm font-semibold text-forest-900">Cronologia completă</summary>
        <ol className="mt-3 border-l-2 border-cream-300 pl-4">
          {passport.entries.map((e, i) => (
            <li key={`${e.step}-${i}`} data-passport-step={e.step} data-planned={e.planned ? "da" : "nu"} className="relative pb-3 text-sm last:pb-0">
              <span aria-hidden className={`absolute top-1.5 -left-[1.4rem] h-3 w-3 rounded-full ring-2 ring-cream-50 ${e.planned ? "bg-cream-300" : "bg-forest-700"}`} />
              <p className={e.planned ? "text-muted italic" : "font-semibold text-forest-900"}>{e.title}</p>
              <p className="text-xs text-muted">
                {when(e.at)}
                {e.detail && ` · ${e.detail}`}
                {e.actor && ` · ${e.actor}`}
                {e.photos ? ` · ${e.photos} foto` : ""}
              </p>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
