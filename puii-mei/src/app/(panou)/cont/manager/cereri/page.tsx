import type { Metadata } from "next";
import { requireUser } from "@/server/session";
import { communesFor } from "@/server/territory";
import { applicationRepository } from "@/server/repositories/applications";
import { formatDate } from "@/lib/format";
import { reviewApplicationAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cereri în teritoriu", robots: { index: false, follow: false } };

const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal";

/**
 * Cererile de gospodărie din comunele managerului (canalul public /devino-partener). Managerul face vizita de evaluare și
 * recomandă; aprobarea (crearea gospodăriei) rămâne la admin. Fără e-mailul solicitantului: doar telefonul, pentru vizită.
 */
export default async function ManagerApplicationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["manager-local", "manager-zonal"], "/cont/manager/cereri");
  const sp = await searchParams;
  const communes = new Set((await communesFor(user)).map((c) => c.toLowerCase()));
  const apps = (await applicationRepository.list()).filter((a) => communes.has(a.village.trim().toLowerCase()));
  const open = apps.filter((a) => !a.farmSlug && a.status !== "aprobata" && a.status !== "respinsa");
  const done = apps.filter((a) => !open.includes(a));

  return (
    <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6 sm:pt-6">
      <h1 className="text-2xl font-semibold tracking-tight">Cereri în teritoriu</h1>
      <p className="text-sm text-slate-500">Gospodării noi din comuna ta. Faci vizita, scrii ce ai constatat și recomanzi; adminul aprobă.</p>
      {typeof sp.eroare === "string" && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">{sp.eroare === "decisa" ? "Cererea a fost deja decisă." : sp.eroare}</p>}
      {sp.salvat && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-900">Evaluarea a fost trimisă adminului.</p>}
      {!open.length && <p className="mt-6 rounded-xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">Nicio cerere deschisă.</p>}
      <ul className="mt-4 space-y-4">
        {open.map((a) => (
          <li key={a.id} data-cerere={a.id} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
            <p className="font-semibold">{a.farmName || a.name} · {a.village}, {a.county}</p>
            <p className="text-sm text-slate-600">
              {a.name} · {a.phone} · ~{a.capacity} pui / lot · {a.experienceYears} ani experiență · primită {formatDate(a.createdAt)}
            </p>
            {a.managerReview && (
              <p className="mt-2 text-sm text-slate-700">
                Evaluarea ta: <strong>{a.managerReview.recommend ? "recomand" : "nu recomand"}</strong> — {a.managerReview.note}
              </p>
            )}
            <form action={reviewApplicationAction} className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[160px_1fr_auto]">
              <input type="hidden" name="id" value={a.id} />
              <label className="text-sm font-semibold">Recomandare
                <select name="decision" defaultValue="recomand" className={input}>
                  <option value="recomand">Recomand</option>
                  <option value="nu-recomand">Nu recomand</option>
                </select>
              </label>
              <label className="text-sm font-semibold">Ce ai constatat la vizită<input name="note" required minLength={3} className={input} placeholder="Ex. pășune îngrădită 900 m², adăpost bun" /></label>
              <div className="self-end"><button className="w-full rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white">Trimite evaluarea</button></div>
            </form>
          </li>
        ))}
      </ul>
      {done.length > 0 && (
        <p className="mt-6 text-sm text-slate-500">Decise: {done.map((a) => `${a.farmName || a.name} (${a.status})`).join(" · ")}</p>
      )}
    </div>
  );
}
