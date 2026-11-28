/**
 * ICA-B1 (mandat #62, 7243018669): payload, număr de interogări și latență pe rol, desktop vs mobil.
 * Doar citire, pe o bază LOCALĂ încărcată cu simularea (scripts/demo/simulare.mjs --apply). Niciodată pe live.
 *
 *   BENCH_DATABASE_URL=… BENCH_PG_LOG=/cale/postgres.log SESSION_SECRET=… \
 *   node --experimental-strip-types scripts/bench/ica-payload.mjs [N=20]
 *
 * Serverul (`next start`) rulează pe BASE_URL cu același DATABASE_URL și SESSION_SECRET.
 * Interogările se numără din jurnalul PostgreSQL (`log_statement = 'all'`), cu cererile trimise una câte una.
 */
import pg from "pg";
import { gzipSync } from "node:zlib";
import { readFileSync, statSync } from "node:fs";
import { encodeSession } from "../../src/server/session-token.ts";

const BASE = process.env.BASE_URL ?? "http://localhost:3005";
const N = Number(process.argv[2] ?? 20);
const LOG = process.env.BENCH_PG_LOG;
const db = new pg.Client({ connectionString: process.env.BENCH_DATABASE_URL });
await db.connect();

const UA = {
  desktop: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  mobil: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
};

async function cookieFor(username) {
  if (username === "admin") return session({ id: "env-admin", role: "admin", sessionVersion: 1 });
  const r = await db.query(`select data from documents where collection = 'users' and data->>'username' = $1`, [username]);
  if (!r.rows[0]) throw new Error(`Lipsește utilizatorul ${username}`);
  return session(r.rows[0].data);
}
const session = (u) => `puii_sesiune=${encodeSession({ uid: u.id, role: u.role, v: u.sessionVersion, exp: Math.floor(Date.now() / 1000) + 3600 })}`;

const logSize = () => (LOG ? statSync(LOG).size : 0);
function statementsSince(offset) {
  if (!LOG) return null;
  const text = readFileSync(LOG).subarray(offset).toString("utf8");
  return (text.match(/LOG: {2}(statement|execute [^:]*):/g) ?? []).length;
}

async function get(path, cookie, ua, rsc) {
  const t0 = performance.now();
  const res = await fetch(BASE + path, { headers: { cookie: cookie ?? "", "user-agent": ua, ...(rsc ? { RSC: "1" } : {}) }, redirect: rsc ? "follow" : "manual" }); // RSC: Next redirecționează o dată spre ?_rsc
  const body = Buffer.from(await res.arrayBuffer());
  return { ms: performance.now() - t0, status: res.status, bytes: body.length, gz: gzipSync(body).length };
}
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor((p / 100) * a.length))];

const PLAN = [
  ["public", null, ["/", "/cifre", "/gospodarii", "/precomanda"]],
  ["admin", "admin", ["/admin", "/admin/azi", "/admin/loturi", "/admin/gospodarii", "/admin/monitorizare"]],
  ["manager-zonal", "mihai", ["/cont/manager", "/cont/manager/comenzi"]],
  ["manager-local", "andrei", ["/cont/manager", "/cont/manager/comenzi"]],
  ["gospodar", "vasile", ["/cont/gospodar", "/cont/gospodar/jurnal", "/cont/gospodar/documente"]],
  ["client", "ionut", ["/cont/client"]],
];

const rows = [];
for (const [role, user, paths] of PLAN) {
  const cookie = user ? await cookieFor(user) : null;
  for (const path of paths) {
    for (const [device, ua] of Object.entries(UA)) {
      for (let i = 0; i < 2; i++) await get(path, cookie, ua, false); // încălzire
      const off = logSize();
      const one = await get(path, cookie, ua, false);
      await new Promise((r) => setTimeout(r, 150));
      const queries = statementsSince(off);
      const rsc = await get(path, cookie, ua, true);
      const ms = [];
      for (let i = 0; i < N; i++) ms.push((await get(path, cookie, ua, false)).ms);
      rows.push({ role, path, device, status: one.status, htmlKB: +(one.bytes / 1024).toFixed(1), htmlGzKB: +(one.gz / 1024).toFixed(1), rscKB: +(rsc.bytes / 1024).toFixed(1), rscGzKB: +(rsc.gz / 1024).toFixed(1), queries, p50: +pct(ms, 50).toFixed(1), p95: +pct(ms, 95).toFixed(1) });
    }
  }
}
await db.end();
console.table(rows);
console.log(JSON.stringify(rows));
