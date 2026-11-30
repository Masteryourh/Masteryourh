import type { orderPassport } from "@/lib/passport";
import { TripleQrSteps } from "@/components/delivery/TripleQrStatus";

const when = (iso: string) => new Date(iso).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/** Digital Order Passport: cronologia comenzii, de la precomandă la decont, cu dovezile (număr de fotografii). */
export function OrderPassport({ passport, dark = false }: { passport: ReturnType<typeof orderPassport>; dark?: boolean }) {
  const muted = dark ? "text-white/60" : "text-slate-500";
  return (
    <section data-order-passport className={`rounded-3xl p-5 ring-1 ${dark ? "bg-white/5 ring-white/10" : "bg-white ring-slate-200"}`} aria-label="Pașaportul digital al comenzii">
      <h2 className="text-lg font-semibold">Pașaportul comenzii</h2>
      <p className={`text-sm ${muted}`}>Tot drumul comenzii, din datele reale: lot, colet, confirmări și decont.</p>
      {passport.qr && <div className="mt-3"><TripleQrSteps state={passport.qr} /></div>}
      <ol className="mt-4 space-y-2">
        {passport.entries.map((e, i) => (
          <li key={`${e.step}-${i}`} data-passport-step={e.step} data-planned={e.planned ? "da" : "nu"} className="grid grid-cols-[96px_1fr] gap-3 text-sm">
            <span className={muted}>{when(e.at)}</span>
            <span>
              <strong className={e.planned ? "font-medium italic" : ""}>{e.title}</strong>
              {e.detail && <span className={muted}> · {e.detail}</span>}
              {e.actor && <span className={muted}> · {e.actor}</span>}
              {e.photos ? <span className={muted}> · {e.photos} foto</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
