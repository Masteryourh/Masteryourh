import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { formatDate, formatLei, formatNumber } from "@/lib/format";
import { MIN_GROUP } from "@/lib/impact";
import { impactNow } from "@/server/impact";
import { demoMode } from "@/server/demo-env";
import { FarmsLine, MoneyBars, RegionTiles } from "@/components/impact/ImpactCharts";
import { FarmsMap } from "@/components/maps/FarmsMap";

export const revalidate = 300;
export const metadata: Metadata = pageMetadata({
  title: "Impactul nostru",
  description: "Gospodăriile integrate, modernizările finanțate și banii care ajung efectiv în gospodării: doar cifre reale, agregate.",
  path: "/impact",
});

const BELOW = "sub prag";

/** Pictograme simple (linie), în stilul machetei 21. */
const ICON = {
  casa: "M3 11l9-7 9 7M5 10v10h14V10M9 20v-6h6v6",
  bani: "M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7m-16 5v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5",
  mana: "M12 14c3-1 5-4 5-8-3 0-6 2-7 5m2 3c-3-1-5-4-5-8 3 0 6 2 7 5M3 18h4l4 2h6l4-3",
  stat: "M3 21h18M4 10h16L12 4 4 10zm2 0v8m4-8v8m4-8v8m4-8v8",
  planta: "M12 20v-8m0 0c0-4 3-6 7-6 0 4-3 6-7 6zm0 0c0-3-2-5-6-5 0 3 2 5 6 5",
  grafic: "M4 20V10m6 10V6m6 14v-8m4 8H2",
  cutie: "M3 8l9-5 9 5v8l-9 5-9-5V8zm0 0l9 5 9-5M12 13v8",
};

function Icon({ d, tone = "gold" }: { d: string; tone?: "gold" | "green" }) {
  return (
    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${tone === "gold" ? "bg-grain-300/50 text-wood-700" : "bg-forest-100 text-forest-800"}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
    </span>
  );
}

function Demo({ on }: { on: boolean }) {
  return on ? <span className="ml-2 rounded-full bg-grain-400 px-2 py-0.5 align-middle text-[11px] font-bold text-wood-700">DEMO</span> : null;
}

function Kpi({ id, icon, title, value, note, demo, accent = "green", small = false }: { id: string; icon: string; title: string; value: string; note: string; demo: boolean; accent?: "green" | "gold"; small?: boolean }) {
  return (
    <div data-impact={id} className={`flex items-center gap-4 rounded-2xl border-b-4 bg-cream-50/95 p-4 shadow-sm ring-1 ring-forest-900/10 ${accent === "green" ? "border-forest-700" : "border-grain-500"}`}>
      <Icon d={icon} tone={accent === "green" ? "green" : "gold"} />
      <div className="min-w-0">
        <p className={`font-semibold text-forest-900 ${small ? "text-sm" : "text-base"}`}>{title}</p>
        <p className={`font-semibold tracking-tight text-forest-900 tabular-nums ${small ? "text-2xl" : "text-3xl"}`}>
          {value}
          <Demo on={demo} />
        </p>
        <p className="text-xs text-muted">{note}</p>
      </div>
    </div>
  );
}

function Panel({ title, icon, children, caption }: { title: string; icon: string; children: React.ReactNode; caption: string }) {
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl bg-cream-50 ring-1 ring-forest-900/10" aria-label={title}>
      <h2 className="flex items-center gap-2 bg-forest-800 px-4 py-2.5 text-base font-semibold text-white">
        <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={icon} /></svg>
        {title}
      </h2>
      <div className="flex-1 p-4">{children}</div>
      <p className="mx-4 mb-4 rounded-lg bg-grain-300/30 px-3 py-1.5 text-center text-[11px] text-wood-700">{caption}</p>
    </section>
  );
}

/**
 * UI15 · „Impactul nostru” (B06.6, macheta 21): indicatori agregați reali ai proiectului, nu contabilitatea internă.
 * Fără estimări și fără date personale; sumele sub pragul de publicare nu apar; cu DEMO pornit, totul e marcat DEMO.
 */
export default async function ImpactPage() {
  const [{ metrics: m, farms, computedAt }, demo] = await Promise.all([impactNow(), demoMode()]);
  const money = (v: number | null) => (v === null ? BELOW : formatLei(v));
  const note = (v: number | null, text: string) => (v === null ? `sub pragul de publicare (${MIN_GROUP} gospodării)` : text);
  return (
    <div className="bg-cream-100">
      <section className="relative isolate overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/poveste/hero.webp" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(251,243,227,0.55),rgba(251,243,227,0.92)_70%,var(--color-cream-100))]" />
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 text-center sm:px-6">
          {demo && (
            <p role="note" data-impact-demo className="mx-auto mb-4 w-fit rounded-full border-4 border-grain-400 bg-forest-800 px-5 py-2 text-sm font-semibold text-white shadow sm:absolute sm:top-6 sm:right-6 sm:mb-0">
              DATE DEMO — nu sunt rezultate
            </p>
          )}
          <h1 className="font-display text-4xl font-semibold text-forest-900 sm:text-5xl">
            Impactul nostru <span className="text-wood-700">în gospodăriile românești</span>
          </h1>
          <svg aria-hidden viewBox="0 0 220 12" className="mx-auto mt-3 h-3 w-56 text-grain-500"><path d="M0 6h95m30 0h95M110 1l5 5-5 5-5-5z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" /></svg>
          <p className="mx-auto mt-3 max-w-3xl text-base text-ink">
            O privire de ansamblu asupra efectului programului PUII MEI în gospodăriile din România: activitate gospodărească susținută,
            valoare economică locală și contribuții corecte la bugetul public. Doar ce s-a întâmplat efectiv.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-5 px-4 pb-10 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi id="gospodarii" icon={ICON.casa} title="Gospodării active" value={formatNumber(m.farmsActive)} note={`din ${formatNumber(m.farmsIntegrated)} integrate · ${formatNumber(m.communes)} comune`} demo={demo} />
          <Kpi id="incasari" icon={ICON.bani} accent="gold" title="Încasări gospodării" value={money(m.revenueLei)} note={note(m.revenueLei, "valoarea livrărilor acceptate de clienți")} demo={demo} />
          <Kpi id="gospodari" icon={ICON.mana} title="Sume nete către gospodari" value={money(m.toFarmsLei)} note={note(m.toFarmsLei, "disponibil net, după tarifele programului")} demo={demo} />
          <Kpi id="contributii" icon={ICON.stat} accent="gold" title="Contribuții achitate statului" value={money(m.taxesPaidLei)} note={note(m.taxesPaidLei, "taxe plătite, cu document fiscal")} demo={demo} />
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_1.15fr]">
          <Kpi small id="investitii" icon={ICON.planta} title="Capital investit" value={money(m.investedLei)} note={note(m.investedLei, "investiții semnate sau active")} demo={demo} />
          <Kpi small id="profit" icon={ICON.grafic} accent="gold" title="Profit net contabil (validat)" value="în validare" note="se publică după validarea contabilă anuală" demo={demo} />
          <Kpi small id="kg" icon={ICON.cutie} title="Kg comercializate" value={m.kgSold === null ? BELOW : `${formatNumber(m.kgSold)} kg`} note={`${formatNumber(m.parcelsSettled)} colete decontate · ${formatNumber(m.modernizationsActive)} modernizări activate`} demo={demo} />
          <aside className="rounded-2xl border-l-4 border-grain-500 bg-cream-50 p-4 text-sm ring-1 ring-forest-900/10" aria-label="Clarificare importantă">
            <p className="font-semibold text-wood-700 italic">ⓘ Clarificare importantă</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-ink">
              <li><strong>Sumele nete către gospodari</strong> sunt banii ajunși efectiv la ei, din activitatea gospodăriei.</li>
              <li><strong>Profitul net contabil</strong> e rezultatul programului după toate cheltuielile; nu se confundă cu transferurile sau cu taxele.</li>
            </ul>
          </aside>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Evoluția gospodăriilor" icon={ICON.grafic} caption="Gospodării integrate cumulat, pe luni.">
            <FarmsLine months={m.months} />
          </Panel>
          <Panel title="Încasări / transferuri nete / contribuții" icon={ICON.bani} caption="Pe luni, din decontări și taxele plătite.">
            <MoneyBars months={m.months} hidden={m.revenueLei === null} />
          </Panel>
          <Panel title="Impact regional în România" icon={ICON.casa} caption="Harta reală a gospodăriilor active și totalul pe regiuni de dezvoltare.">
            <FarmsMap farms={farms} height="h-56" label="Gospodăriile active pe harta României" hrefOf={(slug) => `/gospodarii/${slug}`} />
            <div className="mt-3"><RegionTiles regions={m.regions} total={m.farmsIntegrated} /></div>
          </Panel>
        </div>

        <section aria-label="Metodologie" className="grid gap-3 rounded-2xl bg-cream-50 p-4 text-xs ring-1 ring-forest-900/10 sm:grid-cols-2 lg:grid-cols-4">
          <p><strong>Date agregate:</strong> la nivel de program, fără informații despre persoane sau adrese. Prag de publicare: o sumă care ar descrie mai puțin de {MIN_GROUP} gospodării nu se afișează.</p>
          <p><strong>Perioadă:</strong> {m.from && m.to ? `${formatDate(m.from)} – ${formatDate(m.to)}` : "încă nicio livrare decontată"}.</p>
          <p><strong>Ultima actualizare:</strong> {formatDate(computedAt)} (cel mult 5 minute în urmă){demo ? " · DEMO" : ""}.</p>
          <p><strong>Metodologie:</strong> liniile de decont (una per colet acceptat), investițiile semnate, taxele cu document fiscal; fără estimări. Detalii în <Link className="underline" href="/cifre">Cifrele noastre</Link>.</p>
        </section>
      </div>
    </div>
  );
}
