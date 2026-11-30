import { test } from "node:test";
import assert from "node:assert/strict";
import { hrefFrom, markRead, priorityOf, pushItem, unreadCount, type InboxItem } from "./inbox.ts";

const item = (id: string, title = "Precomandă nouă"): InboxItem => ({ id, at: "2026-11-30T10:00:00.000Z", title, priority: priorityOf(title) });

test("cutia: cele mai noi primele, fără dubluri, plafonată", () => {
  let items: InboxItem[] = [];
  for (let i = 0; i < 5; i++) items = pushItem(items, item(String(i)), 3);
  assert.deepEqual(items.map((i) => i.id), ["4", "3", "2"]);
  items = pushItem(items, item("3"), 3);
  assert.deepEqual(items.map((i) => i.id), ["3", "4", "2"]);
});

test("citite: toate sau doar cele alese; contorul de necitite", () => {
  const items = [item("a"), item("b"), item("c")];
  assert.equal(unreadCount(items), 3);
  assert.equal(unreadCount(markRead(items, "t", ["a"])), 2);
  assert.equal(unreadCount(markRead(items, "t")), 0);
  assert.equal(markRead(markRead(items, "t1", ["a"]), "t2")[0].readAt, "t1", "citirea inițială nu se rescrie");
});

test("prioritatea și legătura contextuală", () => {
  assert.equal(priorityOf("Excepție: colet ridicat fără predare"), "ridicata");
  assert.equal(priorityOf("Precomandă nouă PM-1"), "normala");
  assert.equal(priorityOf("x", "ridicata"), "ridicata");
  assert.equal(hrefFrom("Vezi:\nhttps://www.puiimei.ro/admin/parteneri#nou", "https://www.puiimei.ro"), "/admin/parteneri#nou");
  assert.equal(hrefFrom("https://evil.example.com/x", "https://www.puiimei.ro"), undefined);
  assert.equal(hrefFrom("fără link", "https://www.puiimei.ro"), undefined);
});
