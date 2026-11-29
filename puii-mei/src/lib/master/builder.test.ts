import { test } from "node:test";
import assert from "node:assert/strict";
import { COMPATIBLE, SOCKETS } from "../ica/vama/sockets.ts";

// Regula de validare a Interface Builder, reprodusă pe catalog: fiecare tip de priză are cel puțin o operațiune,
// iar prizele publice există pentru domeniul public (website).
test("catalogul permite validarea Builder-ului: operațiuni pe tip, prize publice disponibile", () => {
  for (const t of Object.keys(COMPATIBLE)) assert.ok(COMPATIBLE[t as keyof typeof COMPATIBLE].length > 0);
  assert.ok(SOCKETS.some((s) => s.classification === "public" && s.source));
  assert.ok(SOCKETS.some((s) => !s.source), "există prize fără sursă, pe care Builder-ul trebuie să le refuze");
});
