import { test } from "node:test";
import assert from "node:assert/strict";
import { documentVisibleTo } from "./document-access.ts";

const farmDoc = { farmSlug: "a", category: "factura" as const };
const invDoc = { farmSlug: "a", investmentId: "inv-1", category: "contract" as const };

test("gospodarul vede documentele gospodăriei lui, nu și actele investițiilor", () => {
  const g = { role: "gospodar" as const, farmSlug: "a" };
  assert.equal(documentVisibleTo(g, farmDoc), true);
  assert.equal(documentVisibleTo(g, invDoc), false);
  assert.equal(documentVisibleTo(g, { farmSlug: "b", category: "factura" }), false);
});

test("investitorul vede doar actele investițiilor lui, nu documentele gospodăriei susținute", () => {
  const i = { role: "investitor" as const };
  assert.equal(documentVisibleTo(i, invDoc, ["inv-1"]), true);
  assert.equal(documentVisibleTo(i, invDoc, ["inv-2"]), false);
  assert.equal(documentVisibleTo(i, farmDoc, ["inv-1"]), false);
});

test("adminul vede tot; managerii, clientul și vizitatorul nimic", () => {
  assert.equal(documentVisibleTo({ role: "admin" }, farmDoc), true);
  for (const role of ["manager-local", "manager-zonal", "client"] as const) {
    assert.equal(documentVisibleTo({ role, farmSlug: "a" }, farmDoc), false, role);
    assert.equal(documentVisibleTo({ role, farmSlug: "a" }, invDoc, ["inv-1"]), false, role);
  }
  assert.equal(documentVisibleTo(null, farmDoc), false);
});

const shown = { at: "2026-11-29T12:00:00Z", by: "Admin (admin)" };

test("avizul / actul DSV bifat de admin îl vede oricine, ca la orice comerciant", () => {
  const aviz = { farmSlug: "a", category: "dsv" as const, publicDisplay: shown };
  for (const u of [null, { role: "client" as const }, { role: "manager-local" as const }, { role: "investitor" as const }]) {
    assert.equal(documentVisibleTo(u, aviz), true);
  }
  assert.equal(documentVisibleTo(null, { ...aviz, publicDisplay: null }), false, "nebifat ⇒ nu e public");
});

test("🔒 facturile, contractele, actele contabile și de proprietate nu devin publice nici bifate", () => {
  for (const category of ["factura", "contabil", "contract", "proprietate"] as const) {
    assert.equal(documentVisibleTo(null, { farmSlug: "a", category, publicDisplay: shown }), false, category);
  }
  assert.equal(documentVisibleTo(null, { farmSlug: "a", investmentId: "inv-1", category: "altele", publicDisplay: shown }), false, "actele investiției nu");
});

test("clientul vede doar factura de avans și contractul comenzilor lui, nu și alte facturi", () => {
  const c = { role: "client" as const };
  const avans = { farmSlug: "a", category: "factura" as const, invoiceKind: "avans" as const, preorderId: "o-1" };
  const contract = { farmSlug: "a", category: "contract" as const, preorderId: "o-1" };
  assert.equal(documentVisibleTo(c, avans, [], ["o-1"]), true);
  assert.equal(documentVisibleTo(c, contract, [], ["o-1"]), true);
  assert.equal(documentVisibleTo(c, avans, [], ["o-2"]), false, "comanda altui client");
  assert.equal(documentVisibleTo(c, { ...avans, invoiceKind: undefined }, [], ["o-1"]), false, "altă factură");
  assert.equal(documentVisibleTo(c, { farmSlug: "a", category: "aviz" as const, preorderId: "o-1" }, [], ["o-1"]), false);
  assert.equal(documentVisibleTo({ role: "gospodar" as const, farmSlug: "b" }, avans), false);
});
