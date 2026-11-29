import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { MODULES, PAGES, type ModuleId } from "@/lib/ica/vama/pages";
import { socketById } from "@/lib/ica/vama/sockets";
import { ModuleHome } from "@/components/master/ModuleHomes";

const HOME_PAGES = new Set(["ML01", "G01", "C01", "CU01", "I01", "AS01", "AP01", "CT01", "Q01", "AI01", "R01", "CC01", "MK01", "J01"]);

/**
 * Pagină MASTER generică din registrul VAMA (ADR-003): arată stadiul, rutele as-built și mufele cerute. Paginile se
 * construiesc pe rând (A01 → A07 → A19 …); până atunci afișăm harta conexiunilor, nu date inventate.
 */
export function generateStaticParams() {
  return PAGES.map((p) => ({ modul: p.module.toLowerCase(), pagina: p.id.toLowerCase() }));
}

export default async function MasterPage({ params }: { params: Promise<{ modul: string; pagina: string }> }) {
  const { modul, pagina } = await params;
  const page = PAGES.find((p) => p.module.toLowerCase() === modul && p.id.toLowerCase() === pagina);
  if (!page) notFound();
  if (page.id === "A01") redirect("/master");
  const mod = MODULES[page.module as ModuleId];
  if (HOME_PAGES.has(page.id)) return <ModuleHome module={page.module as ModuleId} />;
  return (
    <div className="space-y-3" data-master-page={page.id}>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-display text-xl font-bold text-white">{page.id} {page.title}</h1>
        <span className="m-chip">{page.status}</span>
        <span className="m-muted text-sm">{mod.name}</span>
      </div>
      <section className="m-panel p-3 text-sm">
        <p className="m-muted">Pagina e în registrul MASTER; interfața ei vine în ordinea mandatului. Mai jos: ce există azi și ce mufe VAMA cere.</p>
        {page.routes.length > 0 && (
          <p className="mt-2">Rute as-built: {page.routes.map((r) => <Link key={r} href={r} className="mr-2 text-[var(--m-accent)] underline">{r}</Link>)}</p>
        )}
      </section>
      <section className="m-panel overflow-x-auto p-3">
        <h2 className="mb-2 text-sm font-semibold text-white">Mufe ({page.mufe.length})</h2>
        <table className="w-full text-left text-sm">
          <thead className="m-muted text-xs"><tr><th className="py-1 pr-3">Element</th><th className="pr-3">Priză</th><th className="pr-3">Operații</th><th className="pr-3">Domeniu</th><th>Sursă</th></tr></thead>
          <tbody>
            {page.mufe.map((m) => { const s = socketById.get(m.socket); return (
              <tr key={m.element + m.socket} className="border-t border-[var(--m-border)]">
                <td className="py-1 pr-3">{m.element}</td><td className="pr-3 font-mono text-xs">{m.socket}</td>
                <td className="pr-3">{m.ops.join(", ")}</td><td className="pr-3">{m.domain}</td>
                <td className={s?.source ? "" : "text-amber-300"}>{s?.source?.join(", ") ?? "lipsă"}</td>
              </tr>); })}
          </tbody>
        </table>
      </section>
      {page.issues?.length ? (
        <section className="m-panel p-3 text-sm"><h2 className="mb-1 font-semibold text-amber-300">De decis</h2><ul className="list-disc pl-5">{page.issues.map((i) => <li key={i}>{i}</li>)}</ul></section>
      ) : null}
    </div>
  );
}
