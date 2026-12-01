import { test } from "node:test";
import assert from "node:assert/strict";
import { clientMayOpen, penCards, pickOrder } from "./client-remote.ts";
import type { Lot, Preorder } from "./domain";

const order = (id: string, number: string, birds: number, createdAt: string, extra: Partial<Preorder> = {}) =>
  ({ id, number, birds, createdAt, status: "alocata-lot", lotCode: "L-1", customerUserId: "u1", customer: { name: "Ana Pop", phone: "", email: "" }, ...extra }) as Preorder;
const lot = { code: "L-1", farmSlug: "g-1", startDate: "2026-11-01", totalBirds: 120 } as Lot;

test("VAMA client: doar comanda proprie, țarcurile ei, gospodăria ei și actele ei", () => {
  const scope = { order: order("o1", "PM-1", 50, "2026-10-01"), lot, pens: [1, 2] };
  assert.equal(clientMayOpen("u1", scope, { kind: "comanda" }), true);
  assert.equal(clientMayOpen("u2", scope, { kind: "comanda" }), false, "alt utilizator");
  assert.equal(clientMayOpen("u1", scope, { kind: "tarc", lotCode: "L-1", pen: 2 }), true);
  assert.equal(clientMayOpen("u1", scope, { kind: "tarc", lotCode: "L-1", pen: 3 }), false, "țarc străin");
  assert.equal(clientMayOpen("u1", scope, { kind: "tarc", lotCode: "L-9", pen: 1 }), false, "alt lot");
  assert.equal(clientMayOpen("u1", scope, { kind: "gospodarie", farmSlug: "g-1" }), true);
  assert.equal(clientMayOpen("u1", scope, { kind: "gospodarie", farmSlug: "g-2" }), false);
  assert.equal(clientMayOpen("u1", scope, { kind: "document", doc: { preorderId: "o1", category: "factura", invoiceKind: "avans" } }), true);
  assert.equal(clientMayOpen("u1", scope, { kind: "document", doc: { preorderId: "o1", category: "factura" } }), false, "altă factură");
  assert.equal(clientMayOpen("u1", scope, { kind: "document", doc: { preorderId: "o2", category: "contract" } }), false, "actul altei comenzi");
  const unallocated = { order: order("o3", "PM-3", 10, "2026-10-01", { lotCode: null }), lot: null, pens: [] };
  assert.equal(clientMayOpen("u1", unallocated, { kind: "tarc", lotCode: "L-1", pen: 1 }), false);
});

test("comanda selectată: cea cerută, apoi cea ținută minte, apoi cea mai nouă activă", () => {
  const list = [order("a", "PM-A", 10, "2026-09-01", { status: "livrata" }), order("b", "PM-B", 10, "2026-10-01"), order("c", "PM-C", 10, "2026-08-01")];
  assert.equal(pickOrder(list, "pm-c")?.number, "PM-C");
  assert.equal(pickOrder(list, "PM-STRAINA", "PM-A")?.number, "PM-A", "comanda altcuiva se ignoră");
  assert.equal(pickOrder(list)?.number, "PM-B");
  assert.equal(pickOrder([]), null);
});

test("comanda alocată în două țarcuri: două cartonașe, cu puii din fiecare și ultima actualizare", () => {
  const first = order("o0", "PM-0", 30, "2026-09-01", { customerUserId: "u9" });
  const mine = order("o1", "PM-1", 30, "2026-09-02");
  const journal = [
    { lotCode: "L-1", pen: 2, at: "2026-11-20T08:00:00Z", date: "2026-11-20", note: "mutat pe iarbă", photoId: "f2" },
    { lotCode: "L-1", pen: 3, at: "2026-11-21T08:00:00Z", date: "2026-11-21", note: "alt țarc", photoId: "f3" },
    { lotCode: "L-1", at: "2026-11-19T08:00:00Z", date: "2026-11-19", note: "tot lotul" },
  ];
  const cards = penCards(mine, lot, [first, mine], journal, 60, new Date("2026-11-21T10:00:00Z"));
  assert.deepEqual(cards.map((c) => [c.pen, c.birds]), [[1, 10], [2, 20]]);
  assert.equal(cards[1].photoId, "f2");
  assert.equal(cards[1].lastUpdate?.note, "mutat pe iarbă");
  assert.equal(cards[0].lastUpdate?.note, "tot lotul", "țarcul 1 vede intrările pentru tot lotul");
  assert.equal(cards[0].day, 21);
});
