"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";

/**
 * ICA, detaliul la cerere (A2 din CLAUDE-ICA-PAS0-5.md §6): un lot închis vine doar cu rândul de rezumat. La deschidere,
 * pagina se reîncarcă pe server cu lotul deschis (`?deschis=`), deci țarcurile, comenzile și formularele se trimit
 * doar pentru lotul pe care îl deschide adminul, nu pentru toate.
 */
export function LazyLotDetails({ id, href, summary }: { id: string; href: string; summary: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <details
      id={id}
      data-lazy-lot
      className="scroll-mt-24 rounded-xl bg-white ring-1 ring-slate-200"
      onToggle={(e) => {
        if (e.currentTarget.open) start(() => router.push(href, { scroll: false }));
      }}
    >
      {summary}
      <p className="border-t border-slate-200 px-4 py-3 text-sm text-slate-500" aria-live="polite">
        {pending ? "Se încarcă lotul…" : "Se deschide lotul…"}
      </p>
    </details>
  );
}
