import { MODULES, PAGES, type ModuleId } from "@/lib/ica/vama/pages";
import { SOCKETS } from "@/lib/ica/vama/sockets";

export const metadata = { title: "VAMA" };

/** VAMA: matricea pagini × mufe (read-only). Mufele sunt șabloane de rol, nu permisiuni; serverul refuză implicit. */
export default function VamaPage() {
  const by = (s: string) => PAGES.filter((p) => p.status === s).length;
  const noSource = SOCKETS.filter((s) => !s.source).length;
  return (
    <div className="space-y-3" data-master-page="VAMA">
      <h1 className="font-display text-xl font-bold text-white">VAMA — matricea de conexiuni</h1>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {([["Pagini", PAGES.length], ["As-built", by("as-built")], ["Parțial", by("parțial")], ["Lipsă", by("lipsă")], ["Prize fără sursă", `${noSource}/${SOCKETS.length}`]] as const).map(([l, v]) => (
          <div key={l} className="m-panel px-3 py-2"><div className="m-muted text-[11px] uppercase">{l}</div><div className="font-display text-2xl font-bold text-white">{v}</div></div>
        ))}
      </div>
      <section className="m-panel overflow-x-auto p-3">
        <table className="w-full text-left text-sm">
          <thead className="m-muted text-xs"><tr><th className="py-1 pr-3">Modul</th><th className="pr-3">Pagini</th><th className="pr-3">As-built</th><th className="pr-3">Parțial</th><th>Lipsă</th></tr></thead>
          <tbody>{(Object.keys(MODULES) as ModuleId[]).map((m) => { const ps = PAGES.filter((p) => p.module === m); return (
            <tr key={m} className="border-t border-[var(--m-border)]"><td className="py-1 pr-3">{m} {MODULES[m].name}</td><td className="pr-3">{ps.length}</td>
              <td className="pr-3">{ps.filter((p) => p.status === "as-built").length}</td><td className="pr-3">{ps.filter((p) => p.status === "parțial").length}</td><td>{ps.filter((p) => p.status === "lipsă").length}</td></tr>); })}</tbody>
        </table>
      </section>
    </div>
  );
}
