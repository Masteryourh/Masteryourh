import { test } from "node:test";
import assert from "node:assert/strict";
import { CAPABILITIES, PORTS, SOCKETS, catalogProblems, lockViolation, panelFor, portsAffectedBy, splitterViolation, type Lens } from "./ports.ts";

test("catalogul as-built nu are probleme (lacăte, splittere, surse, Master)", () => {
  assert.deepEqual(catalogProblems(), []);
});

test("🔒 niciun lacăt nu se poate deschide: orice lupă și orice sub-bife peste limită sunt refuzate", () => {
  for (const p of PORTS) {
    for (const l of p.locks ?? []) {
      assert.ok(lockViolation(p, l.socket, { lens: 3, caps: CAPABILITIES }), `${p.id}/${l.socket} trebuia refuzat`);
      if (l.maxLens < 3) assert.ok(lockViolation(p, l.socket, { lens: (l.maxLens + 1) as Lens, caps: ["citire"] }), `${p.id}/${l.socket} lupă peste limită`);
    }
  }
});

test("splitter-ul nu amplifică: managerul nu primește mai mult decât gospodarul", () => {
  const lot = PORTS.find((p) => p.id === "lot.overview")!;
  assert.equal(splitterViolation(lot, "manager-local", { lens: 2, caps: ["citire"], splitFrom: "gospodar" }), null);
  assert.match(splitterViolation(lot, "manager-local", { lens: 3, caps: ["citire", "aprobare"], splitFrom: "gospodar" }) ?? "", /aprobare|aproape/);
  const signals = PORTS.find((p) => p.id === "signals")!;
  assert.match(splitterViolation(signals, "manager-local", { lens: 1, caps: ["citire"], splitFrom: "gospodar" }) ?? "", /nu are mufă/);
});

test("managerii nu au scriere nicăieri; banii și actele gospodăriei nu ajung la ei", () => {
  for (const m of ["manager-local", "manager-zonal"] as const) {
    for (const { port, plug } of panelFor(m)) assert.deepEqual([...plug.caps], ["citire", ...(port.id === "documents.public" ? ["descarcare"] : [])], port.id);
    const ids = panelFor(m).map((x) => x.port.id);
    for (const forbidden of ["documents.farm", "money.account", "money.advance", "expenses", "investments", "access.audit"]) assert.ok(!ids.includes(forbidden), forbidden);
  }
});

test("reîmprospătarea e pe ramură: o modificare pe colecție atinge doar porturile ei", () => {
  assert.deepEqual(portsAffectedBy("care-checks"), ["care.today", "signals"]);
  assert.deepEqual(portsAffectedBy("farm-payments"), ["money.account"]);
  assert.deepEqual(portsAffectedBy("colectie-necunoscuta"), []);
});

test("Master are mufă pe fiecare port; fiecare tip de cont are cel puțin un widget, în afară de nimeni", () => {
  for (const p of PORTS) assert.ok(p.plugs.admin, p.id);
  for (const s of SOCKETS) assert.ok(panelFor(s).length > 0, s);
});
