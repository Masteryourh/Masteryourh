import Link from "next/link";
import { notFound } from "next/navigation";
import { DocView } from "@/components/docs/DocView";
import { docTree, readDoc } from "@/server/docs/center";

export const metadata = { title: "Documentation Center" };
export const dynamic = "force-dynamic";

/**
 * MASTER / Documentation Center (D01–D17, #135): toate dosarele și manualele, citite din repo (sursa unică, versionată
 * în Git). Regula fondatorului: nicio modificare funcțională fără actualizarea documentației aferente.
 */
export default async function DocsPage({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const rel = path.length ? path.map(decodeURIComponent).join("/") : "README.md";
  const md = await readDoc(rel);
  if (!md) notFound();
  const tree = await docTree();
  const dir = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : "";
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[260px_1fr] [&>*]:min-w-0" data-master-page="DOCS">
      <nav className="m-panel max-h-[80dvh] overflow-y-auto p-3 text-sm" aria-label="Dosare">
        <Link href="/master/docs" className="mb-2 block font-semibold text-[var(--m-text-strong)]">Documentation Center</Link>
        <ul className="space-y-2">
          {tree.map((t) => (
            <li key={t.folder}>
              <span className="m-muted text-xs font-semibold">{t.folder.replace(/_/g, " ")}</span>
              <ul className="mt-0.5 space-y-0.5 pl-2">{t.files.map((f) => {
                const href = `/master/docs/${t.folder}/${f}`;
                return <li key={f}><Link href={href} aria-current={rel === `${t.folder}/${f}` ? "page" : undefined} className={rel === `${t.folder}/${f}` ? "text-[var(--m-accent)]" : "hover:underline"}>{f.replace(/\.md$/, "").replace(/_/g, " ")}</Link></li>;
              })}</ul>
            </li>
          ))}
        </ul>
      </nav>
      <section className="m-panel p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="m-chip border-amber-400/60 text-amber-300" data-demo-badge>Specificație de lucru v0.1 + as-built</span>
          <span className="m-muted font-mono">docs/documentation-center/{rel}</span>
        </div>
        <DocView md={md} base="/master/docs" dir={dir} />
      </section>
    </div>
  );
}
