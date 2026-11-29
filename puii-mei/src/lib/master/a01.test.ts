import { test } from "node:test";
import assert from "node:assert/strict";
import { LAYERS, PROGRESS_STEPS, demoA01, indicators, progressColor, project } from "./a01.ts";

test("culoarea arcului urmează progresul ciclului: verde → roșu, pe cele 5 trepte aprobate", () => {
  assert.equal(progressColor(0), PROGRESS_STEPS[0].color);
  assert.equal(progressColor(20), PROGRESS_STEPS[0].color);
  assert.equal(progressColor(21), PROGRESS_STEPS[1].color);
  assert.equal(progressColor(59.5), PROGRESS_STEPS[2].color);
  assert.equal(progressColor(80), PROGRESS_STEPS[3].color);
  assert.equal(progressColor(99), PROGRESS_STEPS[4].color);
  assert.equal(progressColor(140), PROGRESS_STEPS[4].color);
});

test("datele demo sunt deterministe, coerente și marcate demo", () => {
  const a = demoA01();
  assert.deepEqual(a, demoA01());
  assert.equal(a.demo, true);
  const farms = new Set(a.farms.map((f) => f.id));
  const lots = new Set(a.lots.map((l) => l.id));
  const dest = new Set(a.destinations.map((x) => x.id));
  for (const l of a.lots) assert.ok(farms.has(l.farmId));
  for (const x of a.arcs) {
    assert.ok(lots.has(x.lotId) && dest.has(x.destinationId));
    assert.ok(x.progress >= 0 && x.progress <= 100 && x.daysLeft >= 0);
  }
  // Loturile nu stau în gospodăriile aflate încă în integrare (A03: fără comenzi înainte de activare).
  const integrating = new Set(a.farms.filter((f) => f.status === "in-integrare").map((f) => f.id));
  assert.ok(a.lots.every((l) => !integrating.has(l.farmId)));
});

test("indicatorii respectă filtrele (vară / iarnă, județ)", () => {
  const a = demoA01();
  const all = indicators(a);
  const vara = indicators(a, { season: "vara", county: "toate" });
  const iarna = indicators(a, { season: "iarna", county: "toate" });
  assert.equal(vara.loturiActive + iarna.loturiActive, all.loturiActive);
  assert.equal(vara.kgEstimate + iarna.kgEstimate, all.kgEstimate);
  const sv = indicators(a, { season: "toate", county: "SV" });
  assert.ok(sv.gospodariiActive <= all.gospodariiActive && sv.gospodariiActive > 0);
});

test("12 straturi, fără centre de procesare; proiecția rămâne în cadrul hărții", () => {
  assert.equal(LAYERS.length, 12);
  assert.ok(!LAYERS.some(([id, label]) => /procesare|centru/i.test(id + label)));
  for (const f of demoA01().farms) {
    const p = project(f.at);
    assert.ok(p.x > 0 && p.x < 1000 && p.y > 0 && p.y < 640, f.id);
  }
});
