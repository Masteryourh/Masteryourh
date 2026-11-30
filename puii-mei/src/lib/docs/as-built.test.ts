import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AS_BUILT_FILES } from "./as-built.ts";

test("documentația AS-BUILT e la zi cu codul (altfel: npm run docs:as-built)", () => {
  for (const [rel, gen] of Object.entries(AS_BUILT_FILES)) {
    const disk = readFileSync(join(process.cwd(), "docs/documentation-center", rel), "utf8");
    assert.equal(disk, gen(), `${rel} e învechit: rulează npm run docs:as-built`);
  }
});
