import { notFound, redirect } from "next/navigation";
import { PAGES, type ModuleId } from "@/lib/ica/vama/pages";
import { ModuleHome } from "@/components/master/ModuleHomes";
import { SubPage } from "@/components/master/SubPage";

const HOME_PAGES = new Set(["ML01", "G01", "C01", "CU01", "I01", "AS01", "AP01", "CT01", "Q01", "AI01", "R01", "CC01", "MK01", "J01"]);

/**
 * Pagina MASTER din registrul VAMA (ADR-003): Home-urile de modul după machete; restul paginilor, generate unitar din
 * mufele lor și populate cu date demo (marcate). Paginile cu ecran dedicat (A07, A19) au rute statice proprii.
 */
export function generateStaticParams() {
  return PAGES.map((p) => ({ modul: p.module.toLowerCase(), pagina: p.id.toLowerCase() }));
}

export default async function MasterPage({ params }: { params: Promise<{ modul: string; pagina: string }> }) {
  const { modul, pagina } = await params;
  const page = PAGES.find((p) => p.module.toLowerCase() === modul && p.id.toLowerCase() === pagina);
  if (!page) notFound();
  if (page.id === "A01") redirect("/master");
  if (HOME_PAGES.has(page.id)) return <ModuleHome module={page.module as ModuleId} />;
  return <SubPage page={page} />;
}
