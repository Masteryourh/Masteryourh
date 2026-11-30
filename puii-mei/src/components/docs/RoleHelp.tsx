import { notFound } from "next/navigation";
import { DocView } from "./DocView";
import { readDoc } from "@/server/docs/center";

/** „Ajutor”: manualul profilului (D05), în spațiul propriu al contului. Documentația e o specificație de lucru v0.1. */
export async function RoleHelp({ file }: { file: string }) {
  const md = await readDoc(file);
  if (!md) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6" data-role-help={file}>
      <p className="mb-3 text-[11px] font-semibold tracking-[0.18em] text-[var(--pd-muted,#64748b)] uppercase">PUII MEI · Ajutor · manualul profilului</p>
      <div className="dash-glass p-5"><DocView md={md} /></div>
      <p className="mt-3 text-xs text-[var(--pd-muted,#64748b)]">Pentru întrebări sau probleme de acces, contactează administratorul; nu folosi contul altcuiva.</p>
    </div>
  );
}
