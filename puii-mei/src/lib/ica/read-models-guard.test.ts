import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * ICA-PANOURI-PROIECTII.md §4, regula 5: panourile persistente (`read-models`) sunt doar reflexia sursei.
 * Le scrie numai funcția lor de proiecție, din lista de mai jos; nicio acțiune, pagină sau rută nu le atinge direct.
 * Un panou nou se adaugă aici conștient, odată cu funcția lui de reconstruire.
 */
const ALLOWED = new Set([
  "src/server/metrics-read-model.ts",
  // Maparea turnului ICA (migrarea): numește colecția ca s-o copieze în proiectii.read_models; nu scrie în ea.
  "src/lib/ica/turn/spec.ts",
]);
const ROOT = process.cwd();
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
  });

test("doar funcțiile de proiecție ating colecția read-models", () => {
  const touching = files(join(ROOT, "src"))
    .filter((p) => /["'`]read-models["'`/]/.test(readFileSync(p, "utf8")))
    .map((p) => relative(ROOT, p));
  assert.ok(touching.includes("src/server/metrics-read-model.ts"), "panoul /cifre nu mai e găsit: testul trebuie actualizat");
  assert.deepEqual(touching.filter((p) => !ALLOWED.has(p)), []);
});
