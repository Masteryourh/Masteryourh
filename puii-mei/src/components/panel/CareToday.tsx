import Link from "next/link";
import { careTaskId } from "@/lib/care-program";
import { cn } from "@/lib/cn";
import type { CareLotToday } from "@/server/care";
import { CareTaskForm } from "./CareTaskForm";

const time = (iso: string) => new Date(iso).toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" });

/**
 * „Îngrijirea de azi” din panoul gospodarului: fiecare pas al programului lotului, cu „Făcut” la îndemâna degetului.
 * Pașii din jurnal (mutarea cu GPS, poza) duc în jurnal și se bifează singuri când sunt notați.
 */
export function CareToday({ lots, journalHref, readOnly = false }: { lots: CareLotToday[]; journalHref: string; readOnly?: boolean }) {
  if (!lots.length) return null;
  return (
    <section aria-labelledby="ingrijire" data-care="azi" className="rounded-2xl bg-white p-4 text-slate-900 ring-1 ring-slate-200">
      <h2 id="ingrijire" className="text-lg font-semibold">Îngrijirea de azi</h2>
      {lots.map(({ lot, day, rows, done, total }) => (
        <div key={lot.code} className="mt-3" data-care-lot={lot.code}>
          <p className="flex items-baseline justify-between text-sm">
            <span>
              <span className="font-mono font-semibold">{lot.code}</span> · ziua {day}
            </span>
            <span className={cn("font-semibold tabular-nums", done === total ? "text-green-700" : "text-slate-600")} data-care-progress={`${done}/${total}`}>
              {done}/{total} făcute
            </span>
          </p>
          <ul className="mt-2 space-y-2">
            {rows.map((r) => (
              <li key={careTaskId(r)} data-care-task={r.key} data-care-pen={r.pen} data-done={r.check ? "1" : "0"} className={cn("rounded-xl p-3 ring-1", r.check ? "bg-green-50 ring-green-200" : "bg-slate-50 ring-slate-200")}>
                <p className="font-medium">
                  {r.check ? "✓ " : ""}
                  {r.title}
                </p>
                <p className="text-xs text-slate-500">{r.hint}</p>
                {r.check ? (
                  <p className="mt-1 text-xs text-green-800">
                    Făcut la {time(r.check.at)}
                    {r.check.note ? ` · „${r.check.note}”` : ""}
                  </p>
                ) : r.where === "jurnal" ? (
                  !readOnly && (
                    <Link href={r.pen === undefined ? journalHref : `${journalHref}#tarc-${encodeURIComponent(lot.code)}-${r.pen}`} className="mt-2 inline-block rounded-xl bg-slate-900 px-4 py-3 text-base font-semibold text-white">
                      Deschide jurnalul
                    </Link>
                  )
                ) : (
                  !readOnly && <CareTaskForm lotCode={lot.code} task={r.key} />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
