import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { COMPATIBLE, SOCKETS, socketById } from "./sockets.ts";
import { MODULES, PAGES, type ModuleId } from "./pages.ts";
import { TABLES } from "../turn/spec.ts";

test("150 de pagini, numărul pe modul din specificație, ID-uri unice", () => {
  assert.equal(PAGES.length, 150);
  for (const [mod, meta] of Object.entries(MODULES)) assert.equal(PAGES.filter((p) => p.module === mod).length, meta.pages, mod);
  assert.equal(new Set(PAGES.map((p) => p.id)).size, PAGES.length);
});

test("prizele: ID stabil Vxx.nnn, unice; sursa există în turn sau e marcată lipsă", () => {
  const tables = new Set([...TABLES.map((t) => t.table), "identitate.entities", "identitate.entity_links", "public.audit_events"]);
  assert.equal(socketById.size, SOCKETS.length);
  for (const s of SOCKETS) {
    assert.match(s.id, /^V(0[1-9]|1[0-8])\.\d{3}$/, s.id);
    for (const src of s.source ?? []) assert.ok(tables.has(src) || /^(cod|calcul):/.test(src), `${s.id}: sursa ${src} nu e în turn`);
  }
});

test("fiecare mufă trimite spre o priză existentă, cu operațiuni compatibile tipului ei", () => {
  for (const p of PAGES) {
    assert.ok(p.mufe.length > 0, `${p.id} fără mufe`);
    for (const m of p.mufe) {
      const s = socketById.get(m.socket);
      assert.ok(s, `${p.id}: priza ${m.socket} lipsește din catalog`);
      for (const op of m.ops) assert.ok(COMPATIBLE[s!.type].includes(op), `${p.id}/${m.element}: ${op} incompatibil cu ${s!.type} (${m.socket})`);
    }
  }
});

test("implicit refuz: datele personale / financiare / sensibile nu ajung niciodată pe domeniul public", () => {
  for (const p of PAGES) for (const m of p.mufe) {
    const c = socketById.get(m.socket)!.classification;
    if (m.domain === "public") assert.ok(c === "public" || m.ops.every((o) => o === "introducere" || o === "executare"), `${p.id}/${m.element}: ${c} pe domeniul public`);
  }
  // Clientul, curierul, investitorul: doar ce e al lor (sau public).
  const own: Record<string, string[]> = { M05: ["propriu", "public"], M06: ["tura", "propriu"], M07: ["investitii", "propriu", "agregat"], M08: ["sarcina", "propriu"] };
  for (const p of PAGES) for (const m of p.mufe) if (own[p.module]) assert.ok(own[p.module].includes(m.domain), `${p.id}: domeniul ${m.domain}`);
});

test("rutele as-built declarate există în aplicație; paginile „lipsă” nu au rute", () => {
  const routes = new Set<string>();
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const f = join(d, n);
      if (statSync(f).isDirectory()) walk(f);
      else if (n === "page.tsx") routes.add(("/" + f.replace(/^.*src\/app\/?/, "").replace(/\/?page\.tsx$/, "")).replace(/\/\([^)]+\)/g, "").replace(/^\/\([^)]+\)/, "") || "/");
    }
  };
  walk(join(process.cwd(), "src/app"));
  routes.add("/");
  for (const p of PAGES) {
    for (const r of p.routes) assert.ok(routes.has(r), `${p.id}: ruta ${r} nu există`);
    if (p.status === "lipsă") assert.equal(p.routes.length, 0, p.id);
    else assert.ok(p.routes.length > 0, p.id);
  }
  assert.ok(existsSync(join(process.cwd(), "src/app")));
});

test("modulele fără rol as-built au toate paginile „lipsă” sau „parțial”, niciuna „as-built”", () => {
  for (const [mod, meta] of Object.entries(MODULES) as [ModuleId, (typeof MODULES)[ModuleId]][]) {
    if (meta.roleAsBuilt) continue;
    assert.ok(PAGES.filter((p) => p.module === mod).every((p) => p.status !== "as-built"), mod);
  }
});
