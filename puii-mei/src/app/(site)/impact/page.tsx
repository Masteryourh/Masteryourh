import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { pageMetadata } from "@/lib/seo";
import { formatDate, formatLei, formatNumber } from "@/lib/format";
import { MIN_GROUP } from "@/lib/impact";
import { impactNow } from "@/server/impact";
import { demoMode } from "@/server/demo-env";

export const revalidate = 300;
export const metadata: Metadata = pageMetadata({
  title: "Impactul nostru",
  description: "Gospodăriile integrate, modernizările finanțate și banii care ajung efectiv în gospodării: doar cifre reale, agregate.",
  path: "/impact",
});

const BELOW = "sub pragul de publicare";

function Stat({ label, value, note, id }: { label: string; value: string; note?: string; id: string }) {
  return (
    <div data-impact={id} className="rounded-2xl bg-white p-5 ring-1 ring-forest-900/10">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight text-forest-900 tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

/**
 * UI15 · „Impactul nostru” (B06.6): indicatori agregați reali ai proiectului, nu contabilitatea internă a companiei.
 * Fără estimări, fără date personale, cu prag de publicare; cu DEMO pornit, pagina spune clar că cifrele nu sunt rezultate.
 */
export default async function ImpactPage() {
  const [{ metrics: m, computedAt }, demo] = await Promise.all([impactNow(), demoMode()]);
  const money = (v: number | null) => (v === null ? BELOW : formatLei(v));
  return (
    <Container className="py-10">
      <PageHeader eyebrow="Proiectul" title="Impactul nostru în gospodăriile românești" intro="Doar ce s-a întâmplat efectiv: gospodării integrate, modernizări, kilograme livrate și bani ajunși în gospodării." />
      {demo && (
        <p role="note" data-impact-demo className="mt-6 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          Mediu DEMO: cifrele de mai jos vin din date de test și nu sunt rezultate ale proiectului.
        </p>
      )}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat id="gospodarii" label="Gospodării integrate" value={formatNumber(m.farmsIntegrated)} note={`${formatNumber(m.farmsActive)} active · ${formatNumber(m.communes)} comune`} />
        <Stat id="modernizari" label="Modernizări finanțate" value={formatNumber(m.modernizationsFunded)} note={`${formatNumber(m.modernizationsActive)} activate după verificarea în teren`} />
        <Stat id="kg" label="Kilograme livrate și decontate" value={m.kgSold === null ? BELOW : `${formatNumber(m.kgSold)} kg`} note={`${formatNumber(m.parcelsSettled)} colete decontate`} />
        <Stat id="incasari" label="Încasări efective" value={money(m.revenueLei)} note="din livrările acceptate de clienți" />
        <Stat id="gospodari" label="Disponibil net pentru gospodării" value={money(m.toFarmsLei)} note="după tarifele platformei și ale managerului" />
        <Stat id="investitii" label="Capital investit în gospodării" value={money(m.investedLei)} note="investiții semnate sau active" />
      </div>
      <section className="mt-10 rounded-3xl bg-cream-100 p-6 text-sm text-muted" aria-label="Metodologie">
        <h2 className="text-lg font-semibold text-forest-900">Cum calculăm</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Sursele: liniile de decont (o linie per colet livrat și acceptat), investițiile semnate și regimul gospodăriilor. Nu folosim estimări.</li>
          <li>Prag de publicare: o sumă care ar descrie mai puțin de {MIN_GROUP} gospodării nu se afișează („{BELOW}”), ca să nu se poată deduce o gospodărie.</li>
          <li>Nu publicăm date personale și nici contabilitatea internă a companiei; pentru detaliile financiare vezi <Link className="underline" href="/cifre">Cifrele noastre</Link>.</li>
          <li>Perioada: {m.from && m.to ? `${formatDate(m.from)} – ${formatDate(m.to)}` : "încă nicio livrare decontată"} · actualizat {formatDate(computedAt)} (cel mult 5 minute în urmă).</li>
        </ul>
      </section>
    </Container>
  );
}
