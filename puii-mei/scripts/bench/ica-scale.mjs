/**
 * ICA-B1: înmulțește simularea dintr-o bază LOCALĂ de `k` ori (gospodării, loturi, precomenzi, jurnal), cu id-uri noi,
 * în aceleași comune. Doar pentru benchmark; refuză orice URL care nu e localhost / socket local.
 *
 *   BENCH_DATABASE_URL=… node scripts/bench/ica-scale.mjs 10
 */
import pg from "pg";
import { randomUUID, randomBytes } from "node:crypto";

const url = process.env.BENCH_DATABASE_URL ?? "";
if (!/localhost|127\.0\.0\.1|host=\/tmp/.test(url)) throw new Error("Doar pe o bază locală.");
const k = Number(process.argv[2] ?? 10);
const db = new pg.Client({ connectionString: url });
await db.connect();
const all = async (c) => (await db.query(`select data from documents where collection = $1 and data->>'_temp' is not null`, [c])).rows.map((r) => r.data);
const put = (c, d) => db.query(`insert into documents (collection, id, data) values ($1, $2, $3)`, [c, d.id, JSON.stringify(d)]);

const [farms, lots, orders, logs] = [await all("farms"), await all("lots"), await all("preorders"), await all("growth-log")];
let n = 0;
for (let i = 2; i <= k; i++) {
  const slugMap = new Map(farms.map((f) => [f.slug, `${f.slug}-x${i}`]));
  const codeMap = new Map(lots.map((l) => [l.code, `${l.code}X${i}`]));
  for (const f of farms) await put("farms", { ...f, id: slugMap.get(f.slug), slug: slugMap.get(f.slug), name: `${f.name} ${i}` });
  for (const l of lots) await put("lots", { ...l, id: codeMap.get(l.code), code: codeMap.get(l.code), farmSlug: slugMap.get(l.farmSlug) });
  for (const o of orders)
    await put("preorders", { ...o, id: randomUUID(), number: `${o.number}${i}`, trackingToken: randomBytes(24).toString("base64url"), lotCode: o.lotCode ? codeMap.get(o.lotCode) ?? o.lotCode : null });
  for (const g of logs) await put("growth-log", { ...g, id: randomUUID(), lotCode: codeMap.get(g.lotCode) ?? g.lotCode, farmSlug: slugMap.get(g.farmSlug) ?? g.farmSlug });
  n += farms.length + lots.length + orders.length + logs.length;
}
console.log(`× ${k}: ${n} înregistrări noi (${farms.length * k} gospodării, ${lots.length * k} loturi, ${orders.length * k} precomenzi, ${logs.length * k} notări)`);
await db.end();
