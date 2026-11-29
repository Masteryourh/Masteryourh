/**
 * Proba migrării finale pe turn (aceeași funcție pe care o rulează aplicația la pornire), pe o bază LOCALĂ:
 *
 *   PROBA_URL=postgres://postgres@localhost/copie node scripts/turn/proba-migrare.mjs
 *
 * Rulează `migrateToTurn` într-o tranzacție (cu ștergerea tabelului vechi `documents`) și afișează raportul și ce
 * vede vederea `documents` peste turn. Refuză orice bază care nu e locală.
 */
import pg from "pg";
import { migrateToTurn } from "../../src/lib/ica/turn/migrate.ts";

const url = process.env.PROBA_URL;
if (!url || !["localhost", "127.0.0.1", "::1", ""].includes(new URL(url).hostname)) throw new Error("PROBA_URL: doar o bază locală.");
const c = new pg.Client({ connectionString: url });
await c.connect();
const t = Date.now();
await c.query("BEGIN");
try {
  const r = await migrateToTurn(c);
  await c.query("COMMIT");
  console.log(JSON.stringify({ ms: Date.now() - t, legacy: r?.legacy, dropped: r?.legacyDropped, fromCatalog: r?.fromCatalog, rows: r?.tables.reduce((n, x) => n + x.rows, 0), constraints: r?.constraints }, null, 1));
} catch (e) {
  await c.query("ROLLBACK");
  console.log("EROARE (nimic nu s-a schimbat):", e.message);
  process.exitCode = 1;
}
const v = await c.query("SELECT collection, count(*)::int AS n FROM documents GROUP BY 1 ORDER BY 1");
console.log("vederea documents:", v.rows.map((r) => `${r.collection}=${r.n}`).join(" "));
await c.end();
