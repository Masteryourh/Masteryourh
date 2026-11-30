import type { Metadata } from "next";
import { LogoMark } from "@/components/layout/Logo";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Acces restricționat temporar",
  description: "Puii mei – pui crescuți la comandă în gospodării partenere. Lansăm în curând.",
  robots: { index: false, follow: false },
};

/**
 * Pagina afișată când site-ul e protejat temporar (MAINTENANCE_MODE=1): formular cu parola de acces (PREVIEW_KEY,
 * verificată pe server în /acces). Fără bandă / text „Under construction” (fondator, 30.11.2026).
 */
export default async function UnderConstructionPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const wrong = (await searchParams).gresit === "1";
  return (
    <main id="continut" className="relative isolate flex min-h-[100svh] flex-1 items-center justify-center overflow-hidden px-4 py-16 text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/poveste/hero.webp" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover object-[55%_62%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(28,58,87,0.55),rgba(28,58,87,0.25)_45%,rgba(20,40,22,0.6))]" />

      <div className="w-full max-w-xl animate-fade-up text-center">
        <LogoMark className="mx-auto h-20 w-20 sm:h-24 sm:w-24" />
        <p className="mt-4 font-display text-5xl font-bold [text-shadow:0_4px_20px_rgba(28,70,120,0.4)]">Puii mei</p>
        <p className="mt-1 text-lg font-medium text-white/90">{site.slogan}</p>

        <h1 className="mt-10 text-title text-white [text-shadow:0_4px_20px_rgba(0,0,0,0.3)]">Pregătim lansarea</h1>
        <p className="mx-auto mt-4 max-w-md text-lead text-white/90">
          Pui crescuți la comandă, fără grabă, în gospodării partenere. Revino curând.
        </p>

        <form method="post" action="/acces" data-acces-form className="mx-auto mt-8 max-w-sm rounded-3xl bg-white/90 p-6 text-left text-sm text-ink backdrop-blur">
          <label htmlFor="parola" className="font-semibold text-forest-900">Ai acces la previzualizare?</label>
          <input id="parola" name="parola" type="password" required autoComplete="current-password" aria-invalid={wrong || undefined} aria-describedby={wrong ? "parola-eroare" : undefined} className="mt-2 w-full rounded-xl border border-forest-900/20 bg-white px-3 py-2.5 text-base" />
          {wrong && <p id="parola-eroare" role="alert" className="mt-2 font-medium text-red-700">Parola nu este corectă. Încearcă din nou.</p>}
          <button className="mt-3 w-full rounded-xl bg-forest-700 px-4 py-2.5 font-semibold text-white">Intră pe site</button>
        </form>

        <div className="mx-auto mt-4 max-w-sm rounded-3xl bg-white/90 p-6 text-sm text-ink backdrop-blur">
          <p className="font-semibold text-forest-900">Ești gospodar, investitor sau vrei să comanzi?</p>
          <p className="mt-1 text-muted">Scrie-ne și te contactăm noi.</p>
          <a href={`mailto:${site.company.email}`} className="mt-3 inline-block font-semibold text-forest-700 underline underline-offset-4">
            {site.company.email}
          </a>
        </div>
      </div>
    </main>
  );
}
