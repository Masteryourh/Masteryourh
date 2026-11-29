/**
 * ICA-B1, nivelul curier: creează într-o bază LOCALĂ câte o tură demonstrativă pe gospodăria din simulare (cu coletele
 * comenzilor lotului) și măsoară pagina turei (`/livrare/[token]`, cu sesiunea de curier) și pagina coletului
 * (`/livrare/c/[token]`). Refuză orice bază care nu e locală. Doar pentru benchmark.
 *
 *   BENCH_DATABASE_URL=… BENCH_PG_LOG=… SESSION_SECRET=… node --experimental-strip-types scripts/bench/ica-curier.mjs [N=20]
 */
import pg from "pg";
import { randomBytes, randomUUID } from "node:crypto";
import { gzipSync } from "node:zlib";
import { readFileSync, statSync } from "node:fs";
import { signPayload } from "../../src/server/session-token.ts";

const url = process.env.BENCH_DATABASE_URL ?? "";
if (!/localhost|127\.0\.0\.1|host=\/tmp/.test(url)) throw new Error("Doar pe o bază locală.");
const BASE = process.env.BASE_URL ?? "http://localhost:3005";
const N = Number(process.argv[2] ?? 20);
const LOG = process.env.BENCH_PG_LOG;
const db = new pg.Client({ connectionString: url });
await db.connect();
const tok = () => randomBytes(18).toString("base64url");

// O tură pe lot demonstrativ în creștere sau gata de livrare (cel mult 5 ture), cu toate coletele comenzilor lotului.
const lots = (await db.query(`select data from documents where collection = 'lots' and data->>'_temp' is not null order by data->>'code' limit 5`)).rows.map((r) => r.data);
const tours = [];
for (const lot of lots) {
  const orders = (await db.query(`select data from documents where collection = 'preorders' and data->>'lotCode' = $1 and data->>'status' <> 'anulata'`, [lot.code])).rows.map((r) => r.data);
  const parcels = orders.map((o) => ({
    id: o.id, preorderNumber: o.number, farmSlug: lot.farmSlug, lotCode: lot.code, birds: o.birds, version: 1, clientToken: tok(), courierToken: tok(), replacedTokens: [],
    createdAt: new Date().toISOString(), createdBy: "bench", expiresOn: "2099-01-01", _temp: "bench-curier",
  }));
  const tour = {
    id: randomUUID(), code: `T-BENCH-${lot.code}`, farmSlug: lot.farmSlug, date: new Date().toISOString().slice(0, 10), createdBy: "bench", createdAt: new Date().toISOString(),
    status: "in-curs", parcelIds: parcels.map((p) => p.id), durationHours: 8, token: tok(), pickupPin: "000000", pickupPinUsed: true, failedPins: 0, locked: false, extensions: [],
    courier: { name: "Curier Bench", phone: "0700 000 999", plate: "SV-01-BNC", vehicleType: "duba", atp: "x", pairedAt: new Date().toISOString(), pairedBy: "pin", sessionVersion: 1 },
    _temp: "bench-curier",
  };
  for (const p of parcels) {
    p.tourId = tour.id;
    await db.query(`insert into documents (collection, id, data) values ('parcels', $1, $2) on conflict (collection, id) do update set data = excluded.data`, [p.id, JSON.stringify(p)]);
  }
  await db.query(`insert into documents (collection, id, data) values ('tours', $1, $2)`, [tour.id, JSON.stringify(tour)]);
  tours.push({ tour, parcels });
}

const logSize = () => (LOG ? statSync(LOG).size : 0);
const statementsSince = (o) => (LOG ? (readFileSync(LOG).subarray(o).toString("utf8").match(/LOG: {2}(statement|execute [^:]*):/g) ?? []).length : null);
async function get(path, cookie, rsc) {
  const t0 = performance.now();
  const res = await fetch(BASE + path, { headers: { cookie, ...(rsc ? { RSC: "1" } : {}) }, redirect: rsc ? "follow" : "manual" });
  const body = Buffer.from(await res.arrayBuffer());
  return { ms: performance.now() - t0, status: res.status, bytes: body.length, gz: gzipSync(body).length };
}
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor((p / 100) * a.length))];

const rows = [];
for (const { tour, parcels } of tours) {
  const cookie = `puii_curier=${signPayload({ tid: tour.id, v: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}`;
  for (const [name, path] of [["tura", `/livrare/${tour.token}`], ["colet", `/livrare/c/${parcels[0]?.courierToken}`]]) {
    if (name === "colet" && !parcels.length) continue;
    for (let i = 0; i < 2; i++) await get(path, cookie, false);
    const off = logSize();
    const one = await get(path, cookie, false);
    await new Promise((r) => setTimeout(r, 150));
    const queries = statementsSince(off);
    const rsc = await get(path, cookie, true);
    const ms = [];
    for (let i = 0; i < N; i++) ms.push((await get(path, cookie, false)).ms);
    rows.push({ page: name, tour: tour.code, parcels: parcels.length, status: one.status, htmlKB: +(one.bytes / 1024).toFixed(1), rscKB: +(rsc.bytes / 1024).toFixed(1), rscGzKB: +(rsc.gz / 1024).toFixed(1), queries, p50: +pct(ms, 50).toFixed(1), p95: +pct(ms, 95).toFixed(1) });
  }
}
// Curățenie: turele și coletele de benchmark se șterg.
await db.query(`delete from documents where collection in ('tours', 'parcels') and data->>'_temp' = 'bench-curier'`);
await db.end();
console.table(rows);
console.log(JSON.stringify(rows));
