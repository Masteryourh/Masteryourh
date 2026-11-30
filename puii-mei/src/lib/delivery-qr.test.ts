import { test } from "node:test";
import assert from "node:assert/strict";
import { tripleQrState } from "./delivery.ts";

const at = "2026-11-30T10:00:00.000Z";

test("Triple QR: colet nou, nimic confirmat", () => {
  const s = tripleQrState({ farmToken: "x" });
  assert.deepEqual(s.steps.map((x) => x.done), [false, false, false]);
  assert.equal(s.complete, false);
  assert.equal(s.dualPhoto, false);
  assert.deepEqual(s.exceptions, []);
});

test("Triple QR: circuit complet, cu Dual Photo (preluare + primire)", () => {
  const s = tripleQrState({
    farmToken: "x",
    handover: { at, by: "G", photoId: "f1" },
    loaded: { at, temp: 3, photoIds: ["a", "b", "c", "d"] },
    delivered: { at, temp: 3, tempPhotoId: "t", signaturePhotoId: "s" },
    submittedAt: at,
    answers: { birdsReceived: 2, packagingOk: true, coldOk: true, appearanceOk: true, conditionOk: true, problem: "", photoIds: ["1", "2", "3", "4"] },
  });
  assert.equal(s.complete, true);
  assert.equal(s.dualPhoto, true);
  assert.deepEqual(s.steps.map((x) => x.photos), [1, 4, 4]);
});

test("Triple QR: ridicare fără predarea gospodarului = excepție, nu blocaj", () => {
  const s = tripleQrState({ farmToken: "x", loaded: { at, temp: 3, photoIds: ["a"] } });
  assert.deepEqual(s.exceptions, ["ridicat fără predarea confirmată de gospodar"]);
  assert.equal(s.complete, false);
});

test("etichetă veche (fără QR Gospodar): ridicarea nu e excepție", () => {
  const s = tripleQrState({ loaded: { at, temp: 3, photoIds: ["a"] } });
  assert.deepEqual(s.exceptions, []);
});
