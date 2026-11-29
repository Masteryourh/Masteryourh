import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * ICA pas 2 (P2 din CLAUDE-ICA-PAS0-5.md): fiecare pagină din Admin își verifică singură rolul, nu doar prin layout.
 * Testul static împiedică o pagină nouă fără gardă.
 */
const ADMIN = join(process.cwd(), "src/app/(panou)/admin");
const pages = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? pages(p) : n === "page.tsx" ? [p] : [];
  });

test("toate paginile Admin au gardă proprie de rol", () => {
  const all = pages(ADMIN);
  assert.ok(all.length >= 20, `prea puține pagini găsite (${all.length})`);
  const missing = all.filter((p) => !/require(User|Admin|Role)\(\s*\[\s*"admin"/.test(readFileSync(p, "utf8")));
  assert.deepEqual(missing.map((p) => p.slice(ADMIN.length)), []);
});
