import Link from "next/link";
import { cn } from "@/lib/cn";
import { growthProgress, lotDay, lotStatus, statusLabels } from "@/lib/lots";
import type { FarmRecord, Lot, User } from "@/lib/domain";
import { careTaskId, type CareCheck } from "@/lib/care-program";
import type { TodayItem } from "@/lib/today";
import type { CareLotToday } from "@/server/care";

const dot: Record<TodayItem["severity"], string> = { urgent: "bg-red-500", atentie: "bg-lime-500", info: "bg-slate-400" };
const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <p className={cn("font-mono text-[10px] font-medium tracking-[0.18em] text-slate-500 uppercase", className)}>{children}</p>
);

export type ManagerFarmRow = {
  farm: FarmRecord;
  lot: Lot | null;
  items: TodayItem[];
  farmer: User | null;
  care: CareLotToday[];
  notes: CareCheck[];
};

/**
 * ICA Mobile Remote: rândul compact al unei gospodării pe ecranul de start al managerului. Doar cifrele care cer
 * atenție; detaliile (gospodarul, telefonul, lista completă, observațiile) se încarcă la cerere, pe pagina gospodăriei.
 */
export function ManagerFarmCompact({ farm, lot, items, care, notes }: ManagerFarmRow) {
  const urgent = items.filter((i) => i.severity === "urgent").length;
  return (
    <li data-gospodarie={farm.slug}>
      <Link href={`/cont/manager/gospodarii/${farm.slug}`} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 hover:bg-slate-50">
        <span aria-hidden className={cn("h-2.5 w-2.5 shrink-0 rounded-full", urgent ? "bg-red-500" : notes.length ? "bg-amber-400" : lot ? "bg-slate-900" : "bg-lime-400")} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{farm.name}</span>
          <span className="block truncate text-xs text-slate-500">
            {lot ? `${lot.code}${lotStatus(lot) === "in-crestere" ? ` · ziua ${Math.max(0, lotDay(lot))}` : ""}` : "Disponibilă"}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-0.5 text-xs">
          {care.map((c) => (
            <span key={c.lot.code} data-care-farm={farm.slug} className={cn("font-semibold tabular-nums", c.done === c.total ? "text-green-700" : "text-slate-900")}>
              {c.done}/{c.total} făcute
            </span>
          ))}
          {urgent > 0 && <span className="font-semibold text-red-700">{urgent} urgente</span>}
          {notes.length > 0 && <span data-care-notes={notes.length} className="text-amber-700">{notes.length === 1 ? "1 observație" : `${notes.length} observații`}</span>}
        </span>
        <span aria-hidden className="text-slate-400">›</span>
      </Link>
    </li>
  );
}

/** Detaliul gospodăriei (la cerere): ce era înainte pe cardul de pe ecranul de start, plus lista completă. */
export function ManagerFarmDetail({ farm, lot, items, farmer, care: farmCare, notes }: ManagerFarmRow) {
  return (
<div data-gospodarie-detaliu={farm.slug} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{farm.name}</p>
                      <p className="text-xs text-slate-500">{farmer ? `${farmer.name} · ${farmer.phone}` : farm.owner} · {farm.village}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", lot ? "bg-slate-900 text-white" : "bg-lime-200 text-slate-900")}>
                      {lot ? statusLabels[lotStatus(lot)] : "Disponibilă"}
                    </span>
                  </div>
                  {lot ? (
                    <div className="mt-3">
                      <div className="flex items-baseline justify-between text-sm">
                        <span className="font-mono font-semibold">{lot.code}</span>
                        <span className="text-slate-500">{lot.reservedBirds}/{lot.totalBirds} pui</span>
                      </div>
                      {lotStatus(lot) === "in-crestere" ? (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <span className="block h-full rounded-full bg-slate-900" style={{ width: `${growthProgress(lot)}%` }} />
                          </span>
                          <span className="font-mono text-[11px] text-slate-500">ziua {Math.max(0, lotDay(lot))}/{lot.growthDays}</span>
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-slate-500">Pornire: {lot.startDate}</p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">Fără lot în lucru. Poate primi un lot nou.</p>
                  )}
                  {farmCare.length > 0 && (
                    <div className="mt-3 border-t border-slate-100 pt-3" data-care-farm={farm.slug}>
                      <Label>Îngrijirea de azi</Label>
                      {farmCare.map((c) => (
                        <div key={c.lot.code} data-manager-care-lot={c.lot.code} className="mt-1 text-sm">
                          <p>
                            <span className="font-mono">{c.lot.code}</span>:{" "}
                            <span className={cn("font-semibold tabular-nums", c.done === c.total ? "text-green-700" : "text-slate-900")}>
                              {c.done}/{c.total} făcute
                            </span>
                          </p>
                          <ul className="mt-1 space-y-1">
                            {c.rows.filter((r) => r.pen !== undefined).map((r) => (
                              <li key={careTaskId(r)} data-manager-care-pen={r.pen}>
                                {r.title}: <span className={r.check ? "text-green-700" : "text-slate-600"}>{r.check ? "Făcut" : "În așteptare"}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {notes.length > 0 && (
                        <ul className="mt-1.5 space-y-1" aria-label="Observațiile gospodarului">
                          {notes.map((n) => (
                            <li key={n.id} data-care-note className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm">
                              „{n.note}” <span className="text-xs text-slate-500">· {n.lotCode}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <Label>De făcut azi la gospodar · {items.length}</Label>
                    {items.length === 0 ? (
                      <p className="mt-1 text-sm text-slate-500">Totul e la zi.</p>
                    ) : (
                      <ul className="mt-1.5 space-y-1">
                        {items.map((i) => (
                          <li key={i.id} className="flex items-start gap-2 text-sm">
                            <span aria-hidden className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", dot[i.severity])} />
                            <span>{i.title}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
</div>
  );
}
