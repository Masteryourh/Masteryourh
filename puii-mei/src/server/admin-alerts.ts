import { todayRo } from "@/lib/today-ro";
import "server-only";
import { cache } from "react";
import { tourRepository } from "./repositories/delivery";
import { farmRepository, lotRepository } from "./repositories/catalog";
import { growthLogRepository } from "./repositories/growth-log";
import { growthAlerts } from "@/lib/growth-log";
import { expiringDocuments, reminderText } from "@/lib/document-expiry";
import { documentRepository } from "./repositories/documents";

export interface AdminAlert {
  id: string;
  kind: "prelungire" | "crestere" | "document";
  at: string;
  title: string;
  text: string;
  href: string;
}

/**
 * Ce cere atenția adminului: cereri de prelungire ale curierilor și abateri de la monitorizarea creșterii.
 * `cache` (React): layout-ul Admin și pagina Astăzi o cer în aceeași cerere; se calculează o singură dată pe cerere.
 */
export const adminAlerts = cache(async function adminAlerts(): Promise<AdminAlert[]> {
  const [tours, lots, farms] = await Promise.all([tourRepository.list(), lotRepository.list({ all: true }), farmRepository.listAll()]);
  // Doar jurnalul loturilor care pot avea alerte (cu țarcuri pornite, încă în creștere), nu tot istoricul.
  const now = new Date();
  const growing = lots.filter((l) => {
    const first = l.penStarts?.[0]?.date;
    if (!first) return false;
    const age = (now.getTime() - Date.parse(`${first}T00:00:00Z`)) / 86400_000;
    return age > -1 && age < l.growthDays + 1;
  });
  const entries = growing.length ? await growthLogRepository.byLot(growing.map((l) => l.code)) : [];
  const farmName = new Map(farms.map((f) => [f.slug, f.name]));
  const growth: AdminAlert[] = growthAlerts(growing, entries, now).map((g) => ({
    id: g.id,
    kind: "crestere",
    at: todayRo(),
    title: `Monitorizare · lotul ${g.lotCode}`,
    text: `${farmName.get(g.farmSlug) ?? g.farmSlug} (lotul ${g.lotCode}): ${g.text}`,
    href: `/admin/gospodarii/${g.farmSlug}/jurnal`,
  }));
  // Documente ale gospodăriilor care expiră în cel mult 30 de zile (sau au expirat): compania anunță gospodarul.
  const docs = expiringDocuments((await documentRepository.list()).filter((d) => d.farmSlug), new Date(), 30).map(({ doc, days }) => ({
    id: `doc-${doc.id}`,
    kind: "document" as const,
    at: doc.expiresOn!,
    title: `Document care expiră · ${farmName.get(doc.farmSlug!) ?? doc.farmSlug}`,
    text: `${farmName.get(doc.farmSlug!) ?? doc.farmSlug}: ${reminderText(doc.title, days)}`,
    href: `/admin/gospodarii/${doc.farmSlug}/documente#documente`,
  }));
  return [...docs, ...growth, ...tours
    .flatMap((t) =>
      t.extensions
        .filter((e) => e.status === "asteapta")
        .map((e) => ({
          id: e.id,
          kind: "prelungire" as const,
          at: e.at,
          title: `Cerere de prelungire · tura ${t.code}`,
          text: `${t.courier?.name ?? "Curierul"}: ${e.reason}${e.description ? ` – ${e.description}` : ""}`,
          href: `/admin/livrari/${t.id}#prelungiri`,
        })),
    )
    .sort((a, b) => b.at.localeCompare(a.at))];
});
