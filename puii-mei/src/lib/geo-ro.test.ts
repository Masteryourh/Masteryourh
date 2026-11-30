import { test } from "node:test";
import assert from "node:assert/strict";
import { COUNTY_SEATS, countySeat, inRomania, localityKey } from "./geo-ro.ts";

test("reședințele de județ: toate cele 42, în România, căutare fără diacritice", () => {
  assert.equal(Object.keys(COUNTY_SEATS).length, 42);
  for (const [k, [lat, lng]] of Object.entries(COUNTY_SEATS)) assert.ok(inRomania({ lat, lng }), k);
  assert.deepEqual(countySeat("suceava"), { lat: 47.65, lng: 26.26 });
  assert.deepEqual(countySeat("Iasi"), countySeat("Iași"));
  assert.equal(countySeat("Atlantida"), null);
});

test("cheia localității și filtrul de țară", () => {
  assert.equal(localityKey("Vama", "Suceava"), localityKey("vama ", "SUCEAVA"));
  assert.equal(localityKey("Fundu Moldovei", "Suceava"), "geo:fundu moldovei|suceava");
  assert.equal(inRomania({ lat: 48.85, lng: 2.35 }), false);
});
