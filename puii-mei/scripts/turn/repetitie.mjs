/**
 * Repetiția migrării „turn ICA” (ICA-TURN-RESTRUCTURARE.md, etapele E1 + E2) pe o **copie izolată**.
 *
 *   TURN_URL=postgres://postgres@localhost/puii_bench node scripts/turn/repetitie.mjs [--reset] > raport.md
 *
 * - E1: schemele-compartimente, entitățile și tabelele tipizate, alături de `documents` (care NU se atinge).
 * - Catalogul din cod (gospodăriile și zonele din src/data) intră ca rânduri cu source = 'cod'.
 * - E2: backfill, apoi verificarea de conservare pe fiecare înregistrare (documentul vechi = cel reconstruit), abaterile
 *   de tip rămase în `extra`, cheile străine și unicitatea (NOT VALID + VALIDATE), amprenta `documents` înainte / după.
 * - `--reset` șterge doar schemele turnului (nu `documents`), ca repetiția să se poată relua.
 * Refuză orice bază care nu e locală: pe producție, migrarea se face doar după validarea fondatorului.
 */
import pg from "pg";
import { SCHEMAS, TABLES, ENTITIES } from "../../src/lib/ica/turn/spec.ts";
import { backfillSql, constraintsSql, deviationsSql, entitiesDdl, orphansSql, schemasDdl, tableDdl, verifySql } from "../../src/lib/ica/turn/sql.ts";
import { farms as codeFarms } from "../../src/data/farms.ts";
import { deliveryZones as codeZones } from "../../src/data/zones.ts";

const url = process.env.TURN_URL;
if (!url) throw new Error("Setează TURN_URL (o copie izolată, locală).");
const host = new URL(url).hostname;
// Copie izolată = bază locală SAU ramura Neon temporară creată chiar de workflow-ul turn-repetitie.yml (gazda ei exactă
// vine din API-ul Neon în TURN_COPY_HOST). Producția are altă gazdă, deci e refuzată.
const isolatedCopy = ["localhost", "127.0.0.1", "::1", ""].includes(host) || (process.env.TURN_COPY_HOST && host === process.env.TURN_COPY_HOST);
if (!isolatedCopy) throw new Error(`Gazda ${host} nu e o copie izolată: repetiția rulează doar local sau pe ramura temporară.`);

const db = new pg.Client({ connectionString: url });
await db.connect();
const q = async (sql, args) => (await db.query(sql, args)).rows;
const out = [];
const p = (s = "") => out.push(s);
const t0 = Date.now();
const lap = (() => { let last = Date.now(); return () => { const n = Date.now(); const ms = n - last; last = n; return ms; }; })();

const fingerprint = async () => (await q(`SELECT count(*)::int AS n, md5(coalesce(string_agg(collection || '/' || id || '/' || data::text, '|' ORDER BY collection, id), '')) AS h FROM documents`))[0];
const before = await fingerprint();

if (process.argv.includes("--reset")) {
  for (const s of SCHEMAS) await db.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
}

// E1 + E2 într-o singură tranzacție: ori totul, ori nimic.
await db.query("BEGIN");
await db.query(schemasDdl());
await db.query(entitiesDdl());
for (const s of TABLES) await db.query(tableDdl(s));
const e1 = lap();

await db.query(`CREATE TEMP TABLE turn_src ON COMMIT DROP AS SELECT collection, id, data, created_at, 'documents'::text AS source FROM documents`);
const catalog = [
  ...codeFarms.map((f) => ["farms", f.slug, { ...f, id: f.slug }]),
  ...codeZones.map((z) => ["zones", z.id, z]),
];
let fromCode = 0;
for (const [collection, id, data] of catalog) {
  const r = await db.query(`INSERT INTO turn_src SELECT $1, $2, $3::jsonb, now(), 'cod' WHERE NOT EXISTS (SELECT 1 FROM documents WHERE collection = $1 AND id = $2)`, [collection, id, JSON.stringify(data)]);
  fromCode += r.rowCount;
}

// Coloanele turnului: gospodăriile (bază + cod), zonele (bază + cod), compania.
await db.query(`INSERT INTO ${ENTITIES} (id, kind, name, temp_tag, source)
  SELECT id, 'gospodarie', data->>'name', data->>'_temp', source FROM turn_src WHERE collection = 'farms'
  UNION ALL SELECT id, 'zona', data->>'name', data->>'_temp', source FROM turn_src WHERE collection = 'zones'
  UNION ALL SELECT 'ecorate', 'companie', 'ECORATE S.R.L.', NULL, 'turn'
  ON CONFLICT (id) DO NOTHING`);
for (const s of TABLES) await db.query(backfillSql(s));
await db.query("COMMIT");
const e2 = lap();

p("# Repetiția turnului ICA (E1 + E2) pe copie izolată");
p();
p(`${new Date().toISOString()} · ${host && process.env.TURN_COPY_HOST === host ? "ramură Neon temporară (copia producției)" : "bază locală"} · ${TABLES.length} tabele în ${SCHEMAS.length} compartimente · ${fromCode} rânduri din catalogul din cod`);
p(`Timp: E1 (scheme + tabele) ${e1} ms · E2 (backfill) ${e2} ms`);
p();
p("## Conservare (document vechi = reconstruit din rândul nou)");
p();
p("| Colecție → tabel | vechi | noi | lipsă | diferite | rămase în extra (abateri de tip) |");
p("|---|---:|---:|---:|---:|---|");
let bad = 0;
for (const s of TABLES) {
  const [r] = await q(verifySql(s));
  if (!r.vechi && !r.noi) continue;
  const dev = (await q(deviationsSql(s))).map((x) => `${x.col} ${x.n}`).join(", ");
  bad += r.lipsa + r.diferite + (r.vechi !== r.noi ? 1 : 0);
  p(`| ${s.collection} → ${s.table} | ${r.vechi} | ${r.noi} | ${r.lipsa} | ${r.diferite} | ${dev} |`);
}
const [ents] = await q(`SELECT count(*) FILTER (WHERE kind = 'gospodarie')::int AS g, count(*) FILTER (WHERE kind = 'zona')::int AS z, count(*)::int AS n FROM ${ENTITIES}`);
p();
p(`Entități (coloanele turnului): ${ents.n}: ${ents.g} gospodării, ${ents.z} zone, compania.`);

p();
p("## Chei străine și unicitate");
p();
let failed = 0;
const lines = [];
for (const s of TABLES) {
  for (const c of constraintsSql(s)) {
    await db.query("BEGIN");
    try {
      await db.query(c.sql);
      await db.query("COMMIT");
    } catch (e) {
      await db.query("ROLLBACK");
      failed++;
      let detail = e.message.split("\n")[0];
      if (c.kind === "fk") {
        const [o] = await q(orphansSql(s, c.col, c.ref));
        detail = `${o.n} orfani` + (c.col.endsWith("user_id") || c.col === "investor_id" ? "" : ` (ex. ${(o.sample ?? []).join(", ")})`);
      }
      lines.push(`| ${s.table}.${c.col} | ${c.kind === "fk" ? `→ ${c.ref}` : "unic"} | ❌ ${detail} |`);
    }
  }
}
const total = TABLES.reduce((n, s) => n + constraintsSql(s).length, 0);
p(`${total - failed} din ${total} constrângeri validate.`);
if (lines.length) {
  p();
  p("| Coloană | Constrângere | Rezultat |");
  p("|---|---|---|");
  for (const l of lines) p(l);
}
const fk = lap();

const after = await fingerprint();
p();
p("## Sursa neatinsă");
p();
p(`documents înainte: ${before.n} rânduri, amprentă ${before.h.slice(0, 12)} · după: ${after.n}, ${after.h.slice(0, 12)} → ${before.h === after.h ? "✅ identică" : "❌ DIFERITĂ"}`);
p();
p(`Constrângeri: ${fk} ms · total ${Date.now() - t0} ms.`);
p();
p(bad === 0 && before.h === after.h ? "**Rezultat: conservare 100%, sursa neatinsă.**" : `**Rezultat: ${bad} probleme de conservare. Migrarea se oprește aici.**`);
await db.end();
console.log(out.join("\n"));
if (bad || before.h !== after.h) process.exitCode = 1;
