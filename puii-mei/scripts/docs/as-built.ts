/** Regenerează documentele AS-BUILT din cod: `npm run docs:as-built`. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { AS_BUILT_FILES } from "../../src/lib/docs/as-built.ts";

for (const [rel, gen] of Object.entries(AS_BUILT_FILES)) {
  writeFileSync(join(process.cwd(), "docs/documentation-center", rel), gen());
  console.log("scris:", rel);
}
