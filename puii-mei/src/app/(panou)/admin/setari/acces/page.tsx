import type { Metadata } from "next";
import { requireUser } from "@/server/session";
import { Container } from "@/components/ui/Container";
import { Switchboard } from "@/components/access/Switchboard";
import { PORTS, catalogProblems } from "@/lib/ica/ports";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Setări › Acces", robots: { index: false, follow: false } };

/**
 * Centrala telefonică a accesului (fondator, 29.11.2026). Pasul 1: harta mufelor as-built, doar citire, și un
 * prototip interactiv cu date sintetice. Nimic de aici nu schimbă accesul: autorizarea rămâne pe server, la fiecare
 * cerere (Librarian, gărzile de pagină și de rută). Catalogul: src/lib/ica/ports.ts.
 */
export default async function AccessSettingsPage() {
  await requireUser(["admin"], "/admin/setari/acces");
  const problems = catalogProblems();
  return (
    <Container className="max-w-6xl py-6">
      <h1 className="text-2xl font-semibold">Setări › Acces</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-600">
        Ca o centrală telefonică: fiecare <strong>gaură</strong> e o informație (port), fiecare <strong>mufă</strong> o
        leagă de panoul unui tip de cont, cu lupa și sub-bifele ei. Unde nu e mufă, accesul e refuzat. Lacătele 🔒 sunt
        fixe în cod.
      </p>
      {problems.length > 0 && (
        <ul className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
      )}

      <h2 className="mt-6 text-lg">Harta de acum (doar citire)</h2>
      <p className="text-sm text-slate-500">Ce aplică deja codul. Ține degetul / mouse-ul pe o mufă: vezi scope-ul și unde e verificată.</p>
      <div className="mt-3"><Switchboard ports={PORTS} /></div>

      <h2 className="mt-10 text-lg">Prototip (date sintetice)</h2>
      <p className="text-sm text-slate-500">
        Încearcă mufe noi și vezi cum se schimbă panoul unui cont. Nu se salvează nimic și nu schimbă accesul nimănui.
      </p>
      <div className="mt-3"><Switchboard ports={PORTS} editable /></div>
    </Container>
  );
}
