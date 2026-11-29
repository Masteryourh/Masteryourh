import type { FarmDocument } from "@/lib/domain";
import { documentCategoryLabels } from "@/lib/documents";
import { formatDate } from "@/lib/format";

/**
 * Panoul documentelor afișate public (aviz, înregistrare DSV…), ca la orice comerciant: imaginea documentului
 * sau, pentru PDF, un link. Primește doar documente deja filtrate cu `isPublicDocument`.
 */
export function PublicDocuments({ docs, compact = false }: { docs: FarmDocument[]; compact?: boolean }) {
  if (!docs.length) return <p className="text-sm text-muted">Gospodăria nu are încă documente afișate.</p>;
  return (
    <ul className={`grid gap-4 ${compact ? "grid-cols-2 sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"}`} data-documente-afisate>
      {docs.map((d) => (
        <li key={d.id} className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
          <a href={`/fisiere/${d.id}?vezi=1`} target="_blank" rel="noopener noreferrer" className="block">
            {d.mime.startsWith("image/") ? (
              // eslint-disable-next-line @next/next/no-img-element -- fișierul vine prin ruta autorizată /fisiere, nu prin optimizatorul de imagini
              <img src={`/fisiere/${d.id}?vezi=1`} alt={d.title} loading="lazy" className={`w-full bg-slate-50 object-contain ${compact ? "aspect-square" : "aspect-[3/4]"}`} />
            ) : (
              <span className={`flex w-full items-center justify-center bg-slate-50 text-sm font-semibold text-forest-700 ${compact ? "aspect-square" : "aspect-[3/4]"}`}>PDF · deschide</span>
            )}
            <span className="block p-3 text-sm">
              <span className="block font-medium text-forest-900">{d.title}</span>
              <span className="block text-xs text-muted">
                {documentCategoryLabels[d.category]}
                {d.number ? ` · nr. ${d.number}` : ""} · {formatDate(d.date)}
                {d.expiresOn ? ` · valabil până la ${formatDate(d.expiresOn)}` : ""}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
