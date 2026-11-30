import { ENTITIES, TABLES, type TableSpec } from "./spec.ts";
import { addColumnsDdl, compatViewSql, constraintsSql, entitiesDdl, entityTriggersSql, insertFromSql, keyIndexDdl, orphansSql, schemasDdl, tableDdl, verifySql } from "./sql.ts";
import { farms as catalogFarms } from "../../../data/farms.ts";
import { deliveryZones as catalogZones } from "../../../data/zones.ts";

/**
 * Trecerea pe turnul ICA (decizia fondatorului, 29.11.2026, 18:12: „refacem curat totul și final”).
 *
 * Într-o SINGURĂ tranzacție, sub blocare consultativă (mai multe instanțe pornesc deodată):
 *  1. compartimentele, entitățile, tabelele tipizate, indexurile de căutare;
 *  2. dacă există tabelul vechi `documents`: toate documentele + catalogul din cod (gospodăriile și zonele, contopite
 *     cu modificările din admin) → tabelele tipizate; pe o bază nouă, catalogul din cod e populat ca date demo;
 *  3. verificarea de conservare pe fiecare înregistrare: o singură diferență ⇒ eroare ⇒ ROLLBACK, nimic nu se pierde;
 *  4. cheile străine și unicitatea: validate; dacă datele vechi nu le respectă, rămân NOT VALID (aplicate doar
 *     scrierilor noi) și apar în raport;
 *  5. tabelul vechi se șterge (fără copii, fără întoarcere) și locul lui îl ia vederea `documents` peste turn.
 * Raportul se salvează în `control.settings` (id `turn-migrare`).
 */
export interface Queryable {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query(text: string, params?: unknown[]): Promise<{ rows: any[]; rowCount: number | null }>;
}
/**
 * Versiunea turnului. O versiune nouă (tabele noi, ex. 2 = decontul lei/kg) reia pașii idempotenți: tabelele și
 * constrângerile lipsă se creează, cele existente rămân; raportul trecerii inițiale (`turn-migrare`) rămâne neatins.
 */
export const TURN_VERSION = 3;
export type TurnReport = {
  version: number;
  at: string;
  legacy: boolean;
  fromCatalog: number;
  tables: { collection: string; table: string; rows: number }[];
  constraints: { total: number; notValid: { name: string; detail: string }[]; notUnique: string[] };
  legacyDropped: boolean;
};

const LOCK = 4243_2911;

export async function turnReady(c: Queryable) {
  const r = await c.query(
    `SELECT to_regclass('control.settings') IS NOT NULL AS has_turn, (SELECT relkind FROM pg_class WHERE oid = to_regclass('public.documents')) AS legacy_kind`,
  );
  const { has_turn, legacy_kind } = r.rows[0];
  if (!has_turn || legacy_kind === "r") return false;
  const m = await c.query(`SELECT max((extra->>'version')::int) AS v FROM control.settings WHERE id IN ('turn-migrare', 'turn-versiune')`);
  return (m.rows[0]?.v ?? 0) >= TURN_VERSION;
}

/** Rulează în tranzacția apelantului (BEGIN / COMMIT le face apelantul). */
export async function migrateToTurn(c: Queryable, { dropLegacy = true } = {}): Promise<TurnReport | null> {
  await c.query(`SELECT pg_advisory_xact_lock(${LOCK})`);
  if (await turnReady(c)) return null; // altă instanță a terminat între timp

  await c.query(schemasDdl());
  await c.query(entitiesDdl());
  for (const s of TABLES) {
    await c.query(tableDdl(s));
    await c.query(addColumnsDdl(s));
  }
  await c.query(entityTriggersSql());

  const legacy = (await c.query(`SELECT relkind FROM pg_class WHERE oid = to_regclass('public.documents')`)).rows[0]?.relkind === "r";
  await c.query(`CREATE TEMP TABLE turn_src (collection text, id text, data jsonb, created_at timestamptz, source text) ON COMMIT DROP`);
  if (legacy) await c.query(`INSERT INTO turn_src SELECT collection, id, data, created_at, 'documents' FROM public.documents`);

  // Catalogul din cod: gospodăriile (dacă lipsesc din bază) și zonele (contopite cu modificările din admin).
  let fromCatalog = 0;
  // Catalogul demo intră doar la prima trecere: după o golire a bazei (MASTER), o versiune nouă nu-l readuce.
  const firstTurn = (await c.query(`SELECT 1 FROM control.settings WHERE id = 'turn-migrare'`)).rows.length === 0;
  const empty = !legacy && firstTurn && Number((await c.query(`SELECT count(*) AS n FROM productie.farm_profiles`)).rows[0].n) === 0;
  if (legacy || empty) {
    for (const f of catalogFarms) {
      const r = await c.query(
        `INSERT INTO turn_src SELECT 'farms', $1::text, $2::jsonb, now(), 'demo' WHERE NOT EXISTS (SELECT 1 FROM turn_src WHERE collection = 'farms' AND id = $1)`,
        [f.slug, JSON.stringify({ ...f, id: f.slug, active: true, demo: true })],
      );
      fromCatalog += r.rowCount ?? 0;
    }
    for (const z of catalogZones) {
      const zone = JSON.stringify({ ...z, catalog: true });
      const upd = await c.query(`UPDATE turn_src SET data = $2::jsonb || data WHERE collection = 'zones' AND id = $1`, [z.id, zone]);
      if (!upd.rowCount) {
        await c.query(`INSERT INTO turn_src VALUES ('zones', $1, $2::jsonb, now(), 'demo')`, [z.id, zone]);
        fromCatalog++;
      }
    }
  }
  // Modificările din admin peste gospodăriile din catalog intră în profilul gospodăriei (un singur rând, fără suprascrieri).
  await c.query(`UPDATE turn_src f SET data = f.data || (o.data - 'id') FROM turn_src o
    WHERE f.collection = 'farms' AND o.collection = 'farm-overrides' AND o.id = f.id`);
  await c.query(`DELETE FROM turn_src o WHERE o.collection = 'farm-overrides' AND EXISTS (SELECT 1 FROM turn_src f WHERE f.collection = 'farms' AND f.id = o.id)`);
  await c.query(`INSERT INTO ${ENTITIES} (id, kind, name, source) VALUES ('ecorate', 'companie', 'ECORATE S.R.L.', 'turn') ON CONFLICT (id) DO NOTHING`);

  // Gospodăriile și zonele întâi (entitățile), apoi restul.
  const order = [...TABLES].sort((a, b) => rank(a) - rank(b));
  for (const s of order) await c.query(insertFromSql(s, `turn_src src WHERE src.collection = '${s.collection}'`, "update"));

  // Conservarea: fiecare document din sursă = reconstruit din rândul nou.
  const tables: TurnReport["tables"] = [];
  for (const s of TABLES) {
    const r = (await c.query(verifySql(s, "turn_src", "*"))).rows[0];
    if (r.lipsa || r.diferite) throw new Error(`Turn ICA: conservarea a eșuat pe ${s.collection} (${r.lipsa} lipsă, ${r.diferite} diferite). Nimic nu s-a schimbat.`);
    tables.push({ collection: s.collection, table: s.table, rows: r.noi });
  }

  // Cheile străine și unicitatea; datele vechi care nu le respectă nu blochează trecerea, dar apar în raport.
  const notValid: TurnReport["constraints"]["notValid"] = [];
  const notUnique: string[] = [];
  let total = 0;
  for (const s of TABLES) {
    for (const k of constraintsSql(s)) {
      total++;
      // La o versiune nouă, constrângerile existente rămân cum sunt.
      const exists = (await c.query(`SELECT 1 FROM pg_constraint WHERE conname = $1 UNION ALL SELECT 1 FROM pg_indexes WHERE indexname IN ($1, $2)`, [k.name, k.name.replace(/_uq$/, "_nu")])).rows.length > 0;
      if (exists) continue;
      await c.query("SAVEPOINT k");
      try {
        await c.query(k.sql);
        await c.query("RELEASE SAVEPOINT k");
      } catch {
        await c.query("ROLLBACK TO SAVEPOINT k");
        if (k.kind === "fk") {
          await c.query(k.sql.split(";")[0]); // ADD … NOT VALID: se aplică scrierilor noi
          const o = (await c.query(orphansSql(s, k.col, k.ref!))).rows[0];
          notValid.push({ name: k.name, detail: `${o.n} rânduri vechi fără părinte în ${k.ref}` });
        } else {
          await c.query(`CREATE INDEX IF NOT EXISTS ${k.name.replace(/_uq$/, "_nu")} ON ${s.table} (${k.col})`);
          notUnique.push(k.name);
        }
      }
    }
  }
  for (const [s, key] of searchKeys()) await c.query(keyIndexDdl(s, key));
  await c.query(`CREATE INDEX IF NOT EXISTS parcels_replaced_tokens_gin ON logistica.parcels USING gin ((extra->'replacedTokens') jsonb_path_ops)`);
  for (const s of TABLES) await c.query(`CREATE INDEX IF NOT EXISTS ${s.table.split(".")[1]}_stored_idx ON ${s.table} (stored_at DESC, id DESC)`);

  let legacyDropped = false;
  if (legacy && dropLegacy) {
    await c.query(`DROP TABLE public.documents`);
    legacyDropped = true;
  }
  if (!legacy || legacyDropped) await c.query(compatViewSql(TABLES));

  const report: TurnReport = { version: TURN_VERSION, at: new Date().toISOString(), legacy, fromCatalog, tables, constraints: { total, notValid, notUnique }, legacyDropped };
  // Raportul trecerii inițiale rămâne; versiunile următoare își scriu raportul separat.
  const first = (await c.query(`SELECT 1 FROM control.settings WHERE id = 'turn-migrare'`)).rows.length === 0;
  const reportId = first ? "turn-migrare" : "turn-versiune";
  await c.query(
    `INSERT INTO control.settings (id, extra, stored_at, source) VALUES ($1, $2::jsonb, now(), 'turn')
     ON CONFLICT (id) DO UPDATE SET extra = EXCLUDED.extra, stored_at = now()`,
    [reportId, JSON.stringify({ id: reportId, ...report })],
  );
  return report;
}

function rank(s: TableSpec) {
  if (s.collection === "farms" || s.collection === "zones") return 0;
  if (s.collection === "users" || s.collection === "lots" || s.collection === "files") return 1;
  return 2;
}

/** Perechile (tabel, cheie) căutate de aplicație: aceleași ca indexurile de pe vechiul `documents`. */
export function searchKeys(): [TableSpec, string][] {
  return SEARCH.flatMap(([collection, keys]) => {
    const s = TABLES.find((x) => x.collection === collection);
    if (!s) throw new Error(`Turn ICA: colecția ${collection} nu are tabel`);
    return keys.map((k) => [s, k] as [TableSpec, string]);
  });
}
export const SEARCH: [string, string[]][] = [
  ["preorders", ["number", "trackingToken", "lotCode", "parentNumber", "customerUserId"]],
  ["users", ["email", "setupToken", "farmSlug", "username"]],
  ["parcels", ["clientToken", "courierToken", "ratingToken", "farmSlug", "tourId"]],
  ["tours", ["token", "farmSlug"]],
  ["tour-events", ["tourId"]],
  ["documents", ["farmSlug", "fileId", "investmentId"]],
  ["expenses", ["farmSlug"]],
  ["investments", ["investorId", "farmSlug"]],
  ["growth-log", ["lotCode", "farmSlug", "date"]],
  ["outbox", ["status"]],
  ["care-checks", ["date"]],
  ["settlements", ["lotCode"]],
];
