import { test } from "node:test";
import assert from "node:assert/strict";
import { parse } from "./markdown.ts";

test("markdown: titluri, liste, tabele, linkuri; HTML-ul rămâne text", () => {
  const b = parse("# Titlu\n\nText **gras** și [link](a/b.md).\n\n- unu\n- doi\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n<script>x</script>");
  assert.equal(b[0].k, "h");
  assert.equal(b[2].k, "ul");
  assert.equal(b[3].k, "table");
  const last = b[4];
  assert.ok(last.k === "p" && last.text[0].v === "<script>x</script>");
});
