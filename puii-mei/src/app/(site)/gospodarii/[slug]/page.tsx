import { LocalityPreview } from "@/components/maps/LocalityPreview";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/nav/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Photo } from "@/components/ui/Photo";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { LotCard } from "@/components/lots/LotCard";
import { farmRepository, lotRepository } from "@/server/repositories/catalog";
import { documentRepository } from "@/server/repositories/documents";
import { preorderRepository } from "@/server/repositories/preorders";
import { parcelRepository } from "@/server/repositories/delivery";
import { PublicDocuments } from "@/components/documents/PublicDocuments";
import { isPublicDocument } from "@/lib/documents";
import { isTemp } from "@/lib/sandbox";
import { formatNumber } from "@/lib/format";
import { isOpenForPreorder, lotStatus } from "@/lib/lots";
import { JsonLd, pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  const farms = await farmRepository.list();
  return farms.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/gospodarii/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const farm = await farmRepository.bySlug(slug);
  if (!farm) return {};
  return pageMetadata({
    title: `${farm.name}, ${farm.village} – gospodărie parteneră`,
    description: farm.shortDescription,
    path: `/gospodarii/${farm.slug}`,
  });
}

export default async function FarmPage({ params }: PageProps<"/gospodarii/[slug]">) {
  const { slug } = await params;
  const farm = await farmRepository.bySlug(slug);
  if (!farm) notFound();
  const [lots, docs, parcels] = await Promise.all([lotRepository.byFarm(farm.slug), documentRepository.byFarm(farm.slug), parcelRepository.byFarm(farm.slug)]);
  const shown = docs.filter((d) => !d.investmentId && isPublicDocument(d));
  // Cifrele publice ale gospodăriei: comenzile reale (fără simulare, fără anulate) și puii comandați.
  const orders = lots.length ? (await preorderRepository.byLots(lots.map((l) => l.code))).filter((p) => p.status !== "anulata" && !isTemp(p)) : [];
  const birds = orders.reduce((s, p) => s + (p.birds ?? 0), 0);
  // Recenziile clienților pentru gospodărie: doar nota (comentariile nu se publică fără moderare).
  const farmRatings = parcels.flatMap((p) => (p.ratings && !isTemp(p as { _temp?: string | null }) ? [p.ratings.farm] : []));
  const rating = farmRatings.length ? farmRatings.reduce((s, n) => s + n, 0) / farmRatings.length : null;
  const openLot = lots.filter((l) => isOpenForPreorder(l)).at(-1);

  return (
    <>
      <section className="bg-cream-100">
        <Container className="py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Gospodării partenere", href: "/gospodarii" }, { label: farm.name }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="animate-fade-up">
              <p className="flex items-center gap-1.5 text-sm font-medium text-grain-600">
                <Icon name="pin" className="h-4 w-4" /> {farm.village}, jud. {farm.county}
              </p>
              <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{farm.name}</h1>
              <p className="mt-2 text-lg text-forest-700">{farm.owner}</p>
              <p className="mt-5 text-lg leading-relaxed text-muted">{farm.description}</p>
              {openLot && (
                <div className="mt-8">
                  <ButtonLink href="/precomanda" size="lg">
                    Fă o precomandă
                  </ButtonLink>
                </div>
              )}
            </div>
            <Photo src={farm.photos?.[0]?.src ?? "/images/gospodarii/fara-fotografie.jpg"} alt={farm.photos?.[0]?.alt ?? farm.name} priority className="aspect-[4/3] rounded-[2rem]" />
          </div>
        </Container>
      </section>

      <Container className="py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="text-3xl font-semibold">Cum cresc puii aici</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {farm.practices.map((p) => (
                <li key={p} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-forest-900/8">
                  <Icon name="check" className="h-5 w-5 shrink-0 text-forest-500" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside className="rounded-3xl bg-forest-50 p-7">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-forest-700">Informații despre producție</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <Info label="Localizare" value={`${farm.village}, județul ${farm.county}`} />
              <Info label="Partener Puii mei din" value={String(farm.since)} />
              <Info label="Capacitate pe lot" value={`până la ${farm.capacityPerLot} pui`} />
              <Info label="Autorizare" value={farm.veterinaryRegistration} />
              <Info label="Loturi" value={`${lots.length} (${lots.filter((l) => lotStatus(l) !== "livrat").length} active)`} />
              <Info label="Comenzi" value={formatNumber(orders.length)} />
              <Info label="Pui comandați" value={formatNumber(birds)} />
              <Info label="Recenzii" value={rating === null ? "încă nu are" : `${rating.toLocaleString("ro-RO", { maximumFractionDigits: 1 })} / 5 (${farmRatings.length})`} />
            </dl>
            <div className="mt-6">
              <LocalityPreview village={farm.village} commune={farm.commune} county={farm.county} coordinates={farm.coordinates} label={farm.name} layer="satelit" />
            </div>
          </aside>
        </div>

        <h2 className="mt-16 text-3xl font-semibold">Fotografii</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {(farm.photos ?? []).map((ph) => (
            <Photo key={ph.src} src={ph.src} alt={ph.alt} className="aspect-[4/3] rounded-3xl" sizes="(min-width: 640px) 33vw, 100vw" />
          ))}
        </div>

        <h2 id="documente" className="mt-16 text-3xl font-semibold">Documente afișate</h2>
        <p className="mt-2 max-w-2xl text-muted">Avizele și actele pe care orice comerciant le afișează, verificate de Puii mei.</p>
        <div className="mt-6"><PublicDocuments docs={shown} /></div>

        <h2 className="mt-16 text-3xl font-semibold">Loturile gospodăriei</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {lots.map((lot) => (
            <LotCard key={lot.code} lot={lot} />
          ))}
        </div>
      </Container>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: farm.name,
          description: farm.shortDescription,
          address: { "@type": "PostalAddress", addressLocality: farm.village, addressRegion: farm.county, addressCountry: "RO" },
          ...(farm.coordinates && {
            geo: { "@type": "GeoCoordinates", latitude: farm.coordinates.lat, longitude: farm.coordinates.lng },
          }),
        }}
      />
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-0.5 font-medium text-forest-900">{value}</dd>
    </div>
  );
}
