import type { DeliveryZone, Farm, FarmRecord, Lot } from "@/lib/domain";
import { farms as demoFarms } from "@/data/farms";
import { deliveryZones } from "@/data/zones";
import { isApproved, isOpenForPreorder, lotCodeFor, normalizeLotCode } from "@/lib/lots";
import { slugify } from "@/lib/slug";
import { storageKind, store } from "@/server/db/store";

/**
 * Catalogul (gospodării, loturi, zone), **doar din baza de date** (turnul ICA, 29.11.2026). Gospodăriile și zonele
 * din src/data au intrat în bază la trecerea pe turn, marcate `demo` / `catalog`; fără bază (dezvoltare locală), se
 * populează o singură dată în stocarea din fișiere.
 */
const FARMS = "farms";

type StoredFarm = Omit<FarmRecord, "source">;
type StoredFarmRow = StoredFarm & { demo?: boolean };

/** Fără bază PostgreSQL (dezvoltare locală): catalogul demo se scrie o singură dată în stocarea din fișiere. */
let seeded: Promise<void> | null = null;
function ensureCatalog() {
  if (storageKind === "postgres") return Promise.resolve();
  return (seeded ??= (async () => {
    if (!(await store.list(FARMS)).length) for (const f of demoFarms) await store.append<StoredFarmRow>(FARMS, { ...f, id: f.slug, active: true, demo: true });
    if (!(await store.list(ZONES)).length) for (const z of deliveryZones) await store.append<StoredZone>(ZONES, { ...z, catalog: true });
  })());
}

async function allFarms(): Promise<FarmRecord[]> {
  await ensureCatalog();
  return (await store.list<StoredFarmRow>(FARMS)).map(({ demo, ...f }) => ({ ...f, active: f.active ?? true, source: demo ? ("demo" as const) : ("admin" as const) }));
}

export const farmRepository = {
  /** Gospodăriile active, afișate public. */
  async list(): Promise<FarmRecord[]> {
    return (await allFarms()).filter((f) => f.active);
  },
  /** Toate gospodăriile, inclusiv cele ascunse (pentru admin). */
  async listAll(): Promise<FarmRecord[]> {
    return allFarms();
  },
  async bySlug(slug: string, { includeInactive = false } = {}): Promise<FarmRecord | null> {
    const farm = (await allFarms()).find((f) => f.slug === slug) ?? null;
    return farm && (farm.active || includeInactive) ? farm : null;
  },
  async create(data: Omit<Farm, "slug" | "photos" | "since"> & { applicationId?: string }): Promise<FarmRecord> {
    const existing = new Set((await allFarms()).map((f) => f.slug));
    const base = slugify(data.name) || "gospodarie";
    let slug = base;
    for (let i = 2; existing.has(slug); i++) slug = `${base}-${i}`;
    const farm: StoredFarm = {
      ...data,
      slug,
      id: slug,
      active: true,
      since: new Date().getFullYear(),
      createdAt: new Date().toISOString(),
      photos: [1, 2, 3].map((n) => ({
        src: `/images/gospodarii/${slug}-${n}.jpg`,
        alt: `Fotografie ${n} – ${data.name}`,
      })),
    };
    await store.append(FARMS, farm);
    return { ...farm, source: "admin" };
  },
  async update(slug: string, patch: Partial<Omit<Farm, "slug" | "photos" | "since">>) {
    return store.update<StoredFarm>(FARMS, slug, { ...patch, updatedAt: new Date().toISOString() } as Partial<StoredFarm>);
  },
  async setActive(farm: FarmRecord, active: boolean) {
    return store.update<StoredFarm>(FARMS, farm.id, { active });
  },
};

async function activeFarmSlugs() {
  return new Set((await farmRepository.list()).map((f) => f.slug));
}

const LOTS = "lots";
type StoredLot = Lot & { id: string };

/**
 * Loturile: cele demonstrative (src/data/lots.ts) + cele create din panou (baza de date).
 * Locurile rezervate = rezervările inițiale ale lotului + puii din precomenzile active alocate pe el.
 */
async function allLots(): Promise<Lot[]> {
  const [stored, perLot] = await Promise.all([
    store.list<StoredLot>(LOTS),
    // Puii comandați pe fiecare lot, adunați în baza de date (fără citirea tuturor comenzilor).
    store.aggregate("preorders", { sum: ["birds"], groupBy: "lotCode", exclude: { field: "status", values: ["anulata"] } }),
  ]);
  const booked = new Map<string, number>();
  for (const g of perLot) if (g.key) booked.set(g.key, g.sums.birds);
  return stored.map((l) => ({
    ...l,
    reservedBirds: Math.min(l.totalBirds, l.reservedBirds + (booked.get(l.code) ?? 0)),
  }));
}

/** Capacitatea de bază a lotului pentru registrul de locuri (src/server/seats.ts): totalul minus rezervările inițiale. */
export async function lotSeatCapacity(code: string, totalBirds?: number) {
  const lot = await store.get<StoredLot>(LOTS, code);
  if (!lot) return null;
  return { capacity: Math.max(0, (totalBirds ?? lot.totalBirds) - lot.reservedBirds), baseReserved: lot.reservedBirds };
}

/** `lotSeatCapacity` pentru mai multe loturi, dintr-o singură citire (verificarea globală a locurilor, Admin). */
export async function lotSeatCapacities(codes: string[]) {
  const wanted = new Set(codes);
  const stored = new Map((await store.list<StoredLot>(LOTS)).filter((l) => wanted.has(l.code)).map((l) => [l.code, l]));
  const out = new Map<string, { capacity: number; baseReserved: number }>();
  for (const code of codes) {
    const lot = stored.get(code);
    if (lot) out.set(code, { capacity: Math.max(0, lot.totalBirds - lot.reservedBirds), baseReserved: lot.reservedBirds });
  }
  return out;
}

export type NewLot = Pick<Lot, "farmSlug" | "species" | "breed" | "startDate" | "growthDays" | "totalBirds" | "feed" | "processor" | "notes" | "pens" | "season">;

/** Implicit doar loturile aprobate (publice); `{ all: true }` în panouri. */
type LotScope = { all?: boolean };
const scoped = async ({ all = false }: LotScope = {}) => (await allLots()).filter((l) => all || isApproved(l));

export const lotRepository = {
  async list(scope?: LotScope): Promise<Lot[]> {
    return (await scoped(scope)).sort((a, b) => b.startDate.localeCompare(a.startDate));
  },
  async byCode(code: string, scope?: LotScope): Promise<Lot | null> {
    const c = normalizeLotCode(code);
    return (await scoped(scope)).find((l) => l.code === c) ?? null;
  },
  /** Loturile mai multor gospodării, dintr-o singură citire (proiecțiile de teritoriu, ICA pas 1). */
  async byFarms(slugs: string[], scope?: LotScope): Promise<Lot[]> {
    const set = new Set(slugs);
    return (await scoped(scope)).filter((l) => set.has(l.farmSlug)).sort((a, b) => b.startDate.localeCompare(a.startDate));
  },
  async byFarm(slug: string, scope?: LotScope): Promise<Lot[]> {
    return (await scoped(scope)).filter((l) => l.farmSlug === slug).sort((a, b) => b.startDate.localeCompare(a.startDate));
  },
  /** Loturi deschise pentru precomenzi – doar din gospodăriile active, nesuspendate. */
  async openForPreorder(now = new Date()): Promise<Lot[]> {
    const active = await activeFarmSlugs();
    for (const g of await store.list<{ id: string; standing: string }>("farm-governance")) {
      if (g.standing === "suspendata" || g.standing === "exclusa") active.delete(g.id);
    }
    return (await allLots())
      .filter((l) => active.has(l.farmSlug) && isOpenForPreorder(l, now))
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  },
  /** `needsApproval`: lot propus de gospodar, devine public după aprobarea adminului. */
  async create(data: NewLot, createdBy: string, needsApproval = false): Promise<Lot> {
    const existing = new Set((await allLots()).map((l) => l.code));
    const farm = (await allFarms()).find((f) => f.slug === data.farmSlug);
    const code = lotCodeFor(farm?.village ?? data.farmSlug, data.startDate, existing);
    const lot: StoredLot = {
      ...data,
      id: code,
      code,
      reservedBirds: 0,
      createdAt: new Date().toISOString(),
      createdBy,
      ...(needsApproval ? { approval: { status: "asteapta" as const } } : {}),
    };
    await store.append(LOTS, lot);
    return lot;
  },
  async update(code: string, patch: Partial<Pick<Lot, "totalBirds" | "startDate" | "growthDays" | "breed" | "season" | "feed" | "processor" | "notes" | "closed" | "approval" | "pens" | "penStarts">>) {
    return store.update<StoredLot>(LOTS, code, patch);
  },
};

const ZONES = "zones";
type StoredZone = DeliveryZone & { updatedAt?: string; updatedBy?: string; catalog?: boolean };

/** Zonele, din baza de date; `catalog`: venite din catalogul inițial (src/data/zones.ts). */
async function allZones(): Promise<(StoredZone & { source: "cod" | "admin" })[]> {
  await ensureCatalog();
  return (await store.list<StoredZone>(ZONES)).map(({ catalog, ...z }) => ({ ...z, source: catalog ? ("cod" as const) : ("admin" as const) }));
}

export const zoneRepository = {
  async listActive(): Promise<DeliveryZone[]> {
    return (await allZones()).filter((z) => z.active);
  },
  /** Toate zonele, inclusiv cele dezactivate (pentru admin). */
  listAll: allZones,
  /** Implicit doar zonele active (precomenzi); `includeInactive` pentru afișarea comenzilor vechi. */
  async byId(id: string, { includeInactive = false } = {}): Promise<DeliveryZone | null> {
    return (await allZones()).find((z) => z.id === id && (z.active || includeInactive)) ?? null;
  },
  async save(zone: StoredZone) {
    const existing = await store.get<StoredZone>(ZONES, zone.id);
    if (existing) return store.update<StoredZone>(ZONES, zone.id, zone);
    return store.append<StoredZone>(ZONES, zone);
  },
};

