/**
 * Inventarul as-built pentru restructurarea „turn ICA” (#62 7258301530). **Doar citire.**
 *
 * Pentru fiecare colecție din `documents`: numărul de înregistrări, din simulare (`_temp`), spațiul ocupat și cheile de
 * pe primul nivel (cât la sută din înregistrări le au și ce tip JSON au). Apoi legăturile dintre colecții (viitoarele
 * chei străine): câte trimit spre o înregistrare care nu există (orfani). Plus jurnalul de audit.
 *
 *   INVENTAR_URL=postgres://postgres@localhost/puii_bench node scripts/inventar/turn-inventar.mjs > inventar.md
 *
 * Totul rulează într-o tranzacție READ ONLY. Pe o bază care nu e locală pornește doar cu INVENTAR_ALLOW_REMOTE=1
 * (rularea pe producție e o autorizare separată a fondatorului). Nu afișează valori, doar nume de câmpuri și cifre.
 */
import pg from "pg";

const url = process.env.INVENTAR_URL;
if (!url) throw new Error("Setează INVENTAR_URL.");
const host = new URL(url).hostname;
if (!["localhost", "127.0.0.1", "::1", ""].includes(host) && host !== process.env.TURN_COPY_HOST && process.env.INVENTAR_ALLOW_REMOTE !== "1") {
  throw new Error(`Gazda ${host} nu e locală: pe o bază reală rulează doar cu autorizarea fondatorului (INVENTAR_ALLOW_REMOTE=1).`);
}

/** Legăturile cunoscute: [colecția copil, câmpul, colecția părinte]. Câmpul „id” = aceeași cheie ca a părintelui. */
export const LINKS = [
  ["lots", "farmSlug", "farms"],
  ["preorders", "lotCode", "lots"],
  ["preorders", "customerUserId", "users"],
  ["users", "farmSlug", "farms"],
  ["tours", "farmSlug", "farms"],
  ["tour-events", "tourId", "tours"],
  ["parcels", "tourId", "tours"],
  ["parcels", "farmSlug", "farms"],
  ["documents", "farmSlug", "farms"],
  ["documents", "fileId", "files"],
  ["documents", "investmentId", "investments"],
  ["expenses", "farmSlug", "farms"],
  ["expenses", "lotCode", "lots"],
  ["investments", "farmSlug", "farms"],
  ["investments", "investorId", "users"],
  ["growth-log", "lotCode", "lots"],
  ["growth-log", "farmSlug", "farms"],
  ["care-checks", "lotCode", "lots"],
  ["care-checks", "farmSlug", "farms"],
  ["lot-seats", "id", "lots"],
  ["farm-payments", "id", "farms"],
  ["farm-land", "id", "farms"],
  ["farm-governance", "id", "farms"],
  ["farm-overrides", "id", "farms"],
];

const db = new pg.Client({ connectionString: url });
await db.connect();
await db.query("BEGIN TRANSACTION READ ONLY");
const q = async (sql, args = []) => (await db.query(sql, args)).rows;
const out = [];
const p = (s = "") => out.push(s);

const cols = await q(
  `SELECT collection, count(*)::int AS n, count(*) FILTER (WHERE data ? '_temp')::int AS temp,
          sum(pg_column_size(data))::bigint AS bytes, min(created_at) AS first, max(created_at) AS last
     FROM documents GROUP BY collection ORDER BY collection`,
);
p("# Inventar as-built (turn ICA)");
p();
p(`Generat: ${new Date().toISOString()} · bază: ${host || "socket local"} · ${cols.length} colecții · ${cols.reduce((s, c) => s + c.n, 0)} înregistrări`);
p();
p("| Colecție | Înregistrări | din simulare | KB | prima | ultima |");
p("|---|---:|---:|---:|---|---|");
for (const c of cols) p(`| ${c.collection} | ${c.n} | ${c.temp} | ${Math.round(Number(c.bytes) / 1024)} | ${c.first?.toISOString().slice(0, 10)} | ${c.last?.toISOString().slice(0, 10)} |`);

p();
p("## Cheile de pe primul nivel");
for (const c of cols) {
  const keys = await q(
    `SELECT k, count(*)::int AS n, string_agg(DISTINCT jsonb_typeof(data->k), '/') AS types
       FROM documents, jsonb_object_keys(data) AS k WHERE collection = $1 GROUP BY k ORDER BY k`,
    [c.collection],
  );
  p();
  p(`**${c.collection}** (${c.n}): ` + keys.map((k) => `${k.k}${k.n < c.n ? ` ${Math.round((100 * k.n) / c.n)}%` : ""} _${k.types}_`).join(" · "));
}

p();
p("## Legăturile (viitoarele chei străine)");
p();
p("| Copil.câmp → părinte | cu valoare | orfani | exemple de chei orfane (max 3) |");
p("|---|---:|---:|---|");
const present = new Set(cols.map((c) => c.collection));
for (const [child, field, parent] of LINKS) {
  if (!present.has(child)) continue;
  const expr = field === "id" ? "c.id" : `c.data->>'${field}'`;
  const [r] = await q(
    `SELECT count(*) FILTER (WHERE ${expr} IS NOT NULL AND ${expr} <> '')::int AS withval,
            count(*) FILTER (WHERE ${expr} IS NOT NULL AND ${expr} <> '' AND par.id IS NULL)::int AS orphans,
            (array_agg(DISTINCT ${expr}) FILTER (WHERE ${expr} IS NOT NULL AND ${expr} <> '' AND par.id IS NULL))[1:3] AS sample
       FROM documents c LEFT JOIN documents par ON par.collection = $2 AND par.id = ${expr}
      WHERE c.collection = $1`,
    [child, parent],
  );
  // Cheile orfane sunt coduri tehnice (slug-uri, coduri de lot), nu date personale.
  const sample = field === "customerUserId" || field === "investorId" ? (r.orphans ? "(id-uri de utilizator, ascunse)" : "") : (r.sample ?? []).join(", ");
  p(`| ${child}.${field} → ${parent} | ${r.withval} | ${r.orphans} | ${sample} |`);
}

const [audit] = await q(`SELECT count(*)::int AS n, count(DISTINCT household_id)::int AS households, min(occurred_at) AS first, max(occurred_at) AS last FROM audit_events`).catch(() => [null]);
p();
p("## Jurnalul de audit (tabel tipizat, append-only)");
p();
p(audit ? `${audit.n} evenimente · ${audit.households} gospodării · ${audit.first?.toISOString().slice(0, 10) ?? "—"} → ${audit.last?.toISOString().slice(0, 10) ?? "—"}` : "tabelul audit_events lipsește");

await db.query("ROLLBACK");
await db.end();
console.log(out.join("\n"));
