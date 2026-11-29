import { test } from "node:test";
import assert from "node:assert/strict";
import { documentVisibleTo } from "./document-access.ts";

const farmDoc = { farmSlug: "a" };
const invDoc = { farmSlug: "a", investmentId: "inv-1" };

test("gospodarul vede documentele gospodăriei lui, nu și actele investițiilor", () => {
  const g = { role: "gospodar" as const, farmSlug: "a" };
  assert.equal(documentVisibleTo(g, farmDoc), true);
  assert.equal(documentVisibleTo(g, invDoc), false);
  assert.equal(documentVisibleTo(g, { farmSlug: "b" }), false);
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
