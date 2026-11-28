import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/session";
import { farmsInScope } from "@/server/territory";
import { farmerDayBatch } from "@/server/farmer-day";
import { careToday, todayRo } from "@/server/care";
import { lotRepository } from "@/server/repositories/catalog";
import { userRepository } from "@/server/repositories/users";
import { careCheckRepository } from "@/server/repositories/care-checks";
import { lotStatus } from "@/lib/lots";
import { ManagerFarmDetail } from "@/components/panel/ManagerFarm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gospodăria", robots: { index: false, follow: false } };

/**
 * ICA Mobile Remote, detaliul la cerere: o singură gospodărie din teritoriul managerului. Scope-ul se verifică pe server
 * (`farmsInScope`, din IAM); o gospodărie din afara teritoriului întoarce 404, fără să spună dacă există.
 */
export default async function ManagerFarmPage({ params }: PageProps<"/cont/manager/gospodarii/[slug]">) {
  const { slug } = await params;
  const user = await requireUser(["manager-local", "manager-zonal"], `/cont/manager/gospodarii/${slug}`);
  const farm = (await farmsInScope(user)).find((f) => f.slug === slug);
  if (!farm) notFound();
  const [lots, items, people, care, checks] = await Promise.all([
    lotRepository.byFarms([slug], { all: true }),
    farmerDayBatch([slug]),
    userRepository.byFarm(slug),
    careToday([slug]),
    careCheckRepository.forDay(slug, todayRo()),
  ]);
  const row = {
    farm,
    lot: lots.find((l) => lotStatus(l) !== "livrat") ?? null,
    items: items.get(slug) ?? [],
    farmer: people.find((u) => u.role === "gospodar") ?? null,
    care: care.get(slug) ?? [],
    notes: checks.filter((c) => c.note),
  };
  return (
    <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6 sm:pt-6">
      <Link href="/cont/manager" className="text-sm text-slate-600 hover:underline">← Înapoi la Astăzi în teritoriu</Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{farm.name}</h1>
      <p className="text-sm text-slate-500">Comuna {farm.commune} · doar vizualizare</p>
      <div className="mt-4">
        <ManagerFarmDetail {...row} />
      </div>
    </div>
  );
}
