import { headers } from "next/headers";
import { DEMO_ACCOUNTS, demoDbCheck, demoFlag, demoMode, demoUsers } from "@/server/demo-env";
import { disableDemo, enableDemo, initDemo, resetDemoAction, switchPerspective, wipeAction } from "./actions";
import { ActivationButton } from "./ActivationButton";

export const metadata = { title: "Conturi DEMO" };
export const dynamic = "force-dynamic";

/**
 * MASTER / Conturi DEMO: perspectivele fiecărui rol real, pe date fictive interconectate. Pornit din comutator (pe
 * baza actuală, decizia fondatorului 30.11.2026) sau cu DEMO_MODE într-un mediu separat. Nicio parolă nu e afișată sau păstrată aici: se intră prin comutator (sesiune reală pe
 * contul DEMO) sau cu un link de activare unic, arătat o singură dată administratorului.
 */
const ROLE_LABEL: Record<string, string> = { admin: "Administrator", "manager-zonal": "Manager zonal", "manager-local": "Manager local", gospodar: "Gospodar", client: "Client", investitor: "Investitor" };
const NO_ROLE = ["Asistent operațional (M08)", "Financiar / contabil (M10)", "Inspector intern (M11)", "Medic veterinar (M11)", "Operator AI (M12)", "Customer care (M14)", "Marketing (M15)", "Juridic (M16)"];

export default async function DemoPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const on = await demoMode();
  const flag = await demoFlag();
  const check = on ? await demoDbCheck() : { ok: false, reason: "mediul DEMO e oprit" };
  const users = check.ok ? await demoUsers() : [];
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host") ?? ""}`;
  return (
    <div className="space-y-3" data-master-page="DEMO">
      <div className={`rounded-xl border-2 px-3 py-2 text-sm font-semibold ${check.ok ? "border-amber-400 bg-amber-400/10 text-amber-300" : "border-rose-400 bg-rose-500/10 text-rose-300"}`} data-demo-badge data-demo-state={check.ok ? "activ" : "inactiv"}>
        {check.ok ? `MEDIU DEMO${flag?.active ? " pe baza actuală (pornit din MASTER)" : ""} — identități și date fictive; e-mailurile și SMS-urile nu pleacă.` : `Conturile DEMO sunt oprite: ${check.reason}.`}
      </div>
      <h1 className="font-display text-xl font-bold text-[var(--m-text-strong)]">Conturi DEMO — perspective</h1>
      {sp.activat && <p role="status" className="m-panel p-2 text-sm text-emerald-300">DEMO pornit pe baza actuală.</p>}
      {sp.oprit && <p role="status" className="m-panel p-2 text-sm text-emerald-300">DEMO oprit.</p>}
      {(sp.eroare === "activare" || sp.eroare === "oprire") && <p role="alert" className="m-panel p-2 text-sm text-rose-300">Scrie exact textul de confirmare.</p>}
      {!on && (
        <form action={enableDemo} className="m-panel flex flex-wrap items-center gap-2 p-3 text-sm" data-demo-enable>
          <p className="w-full">Pornește DEMO pe baza actuală. Confirmi că <b>toate datele de acum sunt fictive</b> (decizia ta din 30.11.2026); la lansare datele se șterg și DEMO se oprește. E-mailurile și SMS-urile nu vor pleca cât DEMO e pornit.</p>
          <label><span className="sr-only">Confirmare pornire</span><input name="confirm" placeholder="scrie ACTIVEZ DEMO" className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" /></label>
          <button className="m-chip border-amber-400/60 text-amber-300">Pornește DEMO</button>
        </form>
      )}
      {sp.init && <p role="status" className="m-panel p-2 text-sm text-emerald-300">Mediul DEMO a fost inițializat.</p>}
      {sp.reset && <p role="status" className="m-panel p-2 text-sm text-emerald-300">Datele DEMO au fost resetate; sesiunile conturilor DEMO au fost închise.</p>}
      {sp.eroare === "confirmare" && <p role="alert" className="m-panel p-2 text-sm text-rose-300">Scrie exact „RESET DEMO” pentru confirmare.</p>}
      {sp.eroare === "golire" && <p role="alert" className="m-panel p-2 text-sm text-rose-300">Scrie exact „GOLESC BAZA” pentru confirmare.</p>}
      {typeof sp.golit === "string" && <p className="m-panel p-2 text-sm text-emerald-300" data-demo-golit>Baza a fost golită ({sp.golit} înregistrări șterse). Au rămas prețurile, setările, zonele, administratorii și jurnalul de audit.</p>}
      {check.ok && (
        <>
          <section className="m-panel overflow-x-auto p-3" aria-label="Perspective DEMO">
            <table className="w-full text-left text-sm" data-demo-accounts>
              <thead className="m-muted text-xs"><tr><th className="py-1 pr-3">Rol (real, as-built)</th><th className="pr-3">Utilizator</th><th className="pr-3">Adresa</th><th className="pr-3">Stare</th><th>Acțiuni</th></tr></thead>
              <tbody>
                {DEMO_ACCOUNTS.map((a) => {
                  const u = users.find((x) => x.username === a.username);
                  return (
                    <tr key={a.username} className="border-t border-[var(--m-border)]" data-demo-account={a.username}>
                      <td className="py-1.5 pr-3">{ROLE_LABEL[a.role]}</td><td className="pr-3 font-mono text-xs">{a.username}</td>
                      <td className="pr-3 font-mono text-xs">{origin}{a.home}</td><td className="pr-3">{u ? u.status : "necreat"}</td>
                      <td className="flex flex-wrap gap-1.5 py-1">
                        {u && <form action={switchPerspective}><input type="hidden" name="userId" value={u.id} /><button className="m-chip" aria-label={`Intră ca ${a.username}`}>Intră ca</button></form>}
                        {u && <ActivationButton userId={u.id} username={a.username} origin={origin} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="m-muted mt-2 text-xs">Curierul nu are cont (prin design): primește acces pe tură, cu link și PIN, din contul gospodarului (Livrări → tura). Testează fluxul: gospodar → etichete după cântărire → tură → link curier.</p>
          </section>
          <section className="m-panel p-3 text-sm" aria-label="Roluri fără cont">
            <h2 className="mb-1 font-semibold text-[var(--m-text-strong)]">Roluri din machete fără rol real încă</h2>
            <p className="m-muted text-xs">Nu le confundăm cu modulele: aplicația are azi un singur rol pe cont, dintre cele de mai sus. Acestea se văd ca pagini MASTER (date demo), până la ICA pasul 3 (multi-rol):</p>
            <p className="mt-1">{NO_ROLE.join(" · ")}</p>
          </section>
          <div className="flex flex-wrap items-start gap-3">
            <form action={initDemo}><button className="m-chip border-cyan-400/60 text-cyan-300" data-demo-init>Inițializează / completează mediul DEMO</button></form>
            {flag?.active && (
              <form action={disableDemo} className="flex flex-wrap items-center gap-2" data-demo-disable>
                <label className="text-xs"><span className="sr-only">Confirmare oprire</span><input name="confirm" placeholder="scrie OPRESC DEMO" className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" /></label>
                <button className="m-chip">Oprește DEMO</button>
              </form>
            )}
            <form action={resetDemoAction} className="flex flex-wrap items-center gap-2">
              <label className="text-xs"><span className="sr-only">Confirmare reset</span><input name="confirm" placeholder="scrie RESET DEMO" className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" /></label>
              <button className="m-chip border-rose-400/60 text-rose-300">Resetează datele DEMO</button>
            </form>
            <form action={wipeAction} className="flex flex-wrap items-center gap-2" data-demo-wipe>
              <label className="text-xs"><span className="sr-only">Confirmare golire</span><input name="confirm" placeholder="scrie GOLESC BAZA" className="rounded-md border border-[var(--m-border)] bg-[var(--m-panel-strong)] px-2 py-1" /></label>
              <button className="m-chip border-rose-500 text-rose-200">Golește baza (toate conturile și înregistrările)</button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
