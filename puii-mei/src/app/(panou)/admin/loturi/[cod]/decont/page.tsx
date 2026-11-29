import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/session";
import { Container } from "@/components/ui/Container";
import { lotSettlementView } from "@/server/settlement";
import { lei, seasonLabels } from "@/lib/economy-v2";
import { formatDate, formatLei, formatNumber } from "@/lib/format";
import { savePlanAction, settleLotAction, weighLotAction, weighParcelAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Decontul lotului", robots: { index: false, follow: false } };

const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2";
const kg = (grams: number) => `${formatNumber(grams / 1000)} kg`;
const bani = (b: number) => formatLei(lei(b));

/**
 * Decontul lotului în lei/kg (ADR-002): cântărirea după sacrificare, greutatea coletelor, decontarea livrărilor
 * acceptate (o linie imuabilă pe colet), costul real pe kg și reconcilierea. „Disponibil” nu e profit.
 */
export default async function LotSettlementPage({ params, searchParams }: PageProps<"/admin/loturi/[cod]/decont">) {
  const { cod } = await params;
  await requireUser(["admin"], `/admin/loturi/${encodeURIComponent(cod)}/decont`);
  const sp = await searchParams;
  const v = await lotSettlementView(decodeURIComponent(cod));
  if (!v) notFound();
  const { lot } = v;

  return (
    <Container className="max-w-4xl py-8">
      <p className="text-sm"><Link href={`/admin/loturi?deschis=${encodeURIComponent(lot.code)}#lot-${lot.code}`} className="underline">← Loturi</Link></p>
      <h1 className="mt-2">Decontul lotului {lot.code}</h1>
      <p className="mt-1 text-sm text-slate-600">
        {v.season ? seasonLabels[v.season] : "Tipul lotului (vară / iarnă) lipsește"} · tarife {v.tariffs.version}: companie{" "}
        {v.tariffs.leiPerKg.companie} lei/kg, manager local {v.tariffs.leiPerKg["manager-local"]} leu/kg, pe kg livrat.
      </p>
      {typeof sp.eroare === "string" && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-900">{sp.eroare}</p>}
      {sp.salvat && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-900">Salvat.</p>}
      {sp.decontate !== undefined && (
        <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-900" data-decont-rezultat>
          Decontate acum: {String(sp.decontate)} colete{Number(sp.blocate) ? ` · blocate: ${String(sp.blocate)}` : ""}.
        </p>
      )}

      <section className="mt-6 rounded-xl bg-white p-4 text-sm ring-1 ring-slate-200">
        <h2 className="text-lg">1. Cântărirea după sacrificare</h2>
        <p className="mt-1 text-slate-600">
          {v.weighing ? <>Carcasă comercializabilă: <strong>{kg(v.weighing.carcassGrams)}</strong> · {formatDate(v.weighing.at)} · {v.weighing.by}</> : "Încă necântărit."}
        </p>
        <form action={weighLotAction} className="mt-3 flex flex-wrap items-end gap-3">
          <input type="hidden" name="lotCode" value={lot.code} />
          <label className="font-semibold">Kg carcasă (total lot)<input name="carcassKg" type="number" step="0.001" min="0" required defaultValue={v.weighing ? v.weighing.carcassGrams / 1000 : undefined} className={input} /></label>
          <button className="rounded-lg bg-slate-800 px-4 py-2 font-semibold text-white">Salvează cântărirea</button>
        </form>
      </section>

      <section className="mt-4 rounded-xl bg-white p-4 text-sm ring-1 ring-slate-200">
        <h2 className="text-lg">2. Costul real pe kg</h2>
        {v.costPerKg.perKg ? (
          <ul className="mt-2 space-y-0.5" data-cost-kg>
            {Object.entries(v.costPerKg.perKg).map(([k, b]) => (
              <li key={k} className="flex justify-between"><span>{k}</span><span className="tabular-nums">{bani(b ?? 0)} / kg</span></li>
            ))}
            <li className="flex justify-between border-t border-slate-100 pt-1 font-semibold"><span>Total</span><span className="tabular-nums">{bani(v.costPerKg.perKgTotalBani ?? 0)} / kg</span></li>
          </ul>
        ) : (
          <p className="mt-1 text-slate-600">
            {v.costPerKg.totalBani ? <>Cost confirmat <strong>{bani(v.costPerKg.totalBani)}</strong>, nedistribuit până la cântărire.</> : "Nicio cheltuială confirmată pe acest lot."}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500">Din registrul gospodăriei: cheltuielile confirmate ale lotului (cu document fiscal).</p>
      </section>

      <section className="mt-4 rounded-xl bg-white p-4 text-sm ring-1 ring-slate-200">
        <h2 className="text-lg">3. Planul de finanțare al gospodăriei</h2>
        <p className="mt-1 text-slate-600">
          {v.plan ? <>Rambursare <strong>{formatNumber(v.plan.repaymentLeiPerKg)} lei/kg</strong> · sold principal {bani(v.plan.principalBani)} · sold remunerație {bani(v.plan.remunerationBani)}</> : "Fără investiție: nu se reține rambursare."}
        </p>
        <form action={savePlanAction} className="mt-3 grid gap-3 sm:grid-cols-4">
          <input type="hidden" name="lotCode" value={lot.code} />
          <label className="font-semibold">Lei/kg (3–10)<input name="repaymentLeiPerKg" type="number" step="0.5" min="3" max="10" required defaultValue={v.plan?.repaymentLeiPerKg} className={input} /></label>
          <label className="font-semibold">Sold principal (lei)<input name="principalLei" type="number" step="0.01" min="0" required defaultValue={v.plan ? lei(v.plan.principalBani) : undefined} className={input} /></label>
          <label className="font-semibold">Sold remunerație (lei)<input name="remunerationLei" type="number" step="0.01" min="0" required defaultValue={v.plan ? lei(v.plan.remunerationBani) : 0} className={input} /></label>
          <div className="flex items-end"><button className="rounded-lg bg-slate-800 px-4 py-2 font-semibold text-white">Salvează planul</button></div>
        </form>
      </section>

      <section className="mt-4 rounded-xl bg-white p-4 text-sm ring-1 ring-slate-200">
        <h2 className="text-lg">4. Coletele și decontul livrărilor</h2>
        {!v.parcels.length ? (
          <p className="mt-1 text-slate-600">Lotul nu are încă colete.</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="text-xs text-slate-500"><tr><th className="py-1">Comanda</th><th>Stare</th><th>Greutate (cântărită de gospodar la etichetă; corectabilă până la decont)</th><th>Decont</th></tr></thead>
              <tbody>
                {v.parcels.map(({ parcel, accepted, settled }) => (
                  <tr key={parcel.id} className="border-t border-slate-100" data-colet={parcel.preorderNumber}>
                    <td className="py-1.5 font-mono">{parcel.preorderNumber}</td>
                    <td>{accepted ? "acceptat" : parcel.delivered ? "predat, neconfirmat" : "nelivrat"}</td>
                    <td>
                      {settled ? kg(settled.deliveredGrams) : (
                        <form action={weighParcelAction} className="flex items-center gap-1">
                          <input type="hidden" name="lotCode" value={lot.code} />
                          <input type="hidden" name="parcelId" value={parcel.id} />
                          <input name="kg" type="number" step="0.001" min="0.001" required defaultValue={parcel.weightGrams ? parcel.weightGrams / 1000 : undefined} aria-label={`Kg coletul ${parcel.preorderNumber}`} className="w-24 rounded border border-slate-300 px-2 py-1" />
                          <button className="rounded bg-slate-200 px-2 py-1 text-xs font-semibold">kg</button>
                        </form>
                      )}
                    </td>
                    <td className="tabular-nums">{settled ? <>{bani(settled.grossBani)} · disponibil {bani(settled.availableBani)}</> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <form action={settleLotAction} className="mt-3">
          <input type="hidden" name="lotCode" value={lot.code} />
          <button className="rounded-lg bg-forest-700 px-4 py-2 font-semibold text-white">Decontează livrările acceptate și cântărite</button>
          <span className="ml-2 text-xs text-slate-500">Fiecare colet o singură dată; liniile decontate nu se mai modifică.</span>
        </form>
      </section>

      <section className="mt-4 rounded-xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200" data-reconciliere>
        <h2 className="text-lg">5. Reconcilierea lotului</h2>
        <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
          <div><dt className="text-slate-500">Kg livrate (decontate)</dt><dd className="font-semibold">{kg(v.totals.deliveredGrams)}</dd></div>
          <div><dt className="text-slate-500">Încasat</dt><dd className="font-semibold">{bani(v.totals.grossBani)}</dd></div>
          <div><dt className="text-slate-500">Disponibil (după tarife și rambursare)</dt><dd className="font-semibold" data-disponibil={v.totals.availableBani}>{bani(v.totals.availableBani)}</dd></div>
          <div><dt className="text-slate-500">Costuri confirmate</dt><dd className="font-semibold">{bani(v.totals.finalCostsBani)}</dd></div>
          <div><dt className="text-slate-500">Rezultatul lotului</dt><dd className="font-semibold" data-rezultat={v.totals.resultBani}>{bani(v.totals.resultBani)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-slate-500">„Disponibil” nu e profit: rezultatul se stabilește cu toate costurile finale ale lotului.</p>
      </section>
    </Container>
  );
}
