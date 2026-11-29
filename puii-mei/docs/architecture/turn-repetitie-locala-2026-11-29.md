# Repetiția turnului ICA (E1 + E2) pe copie izolată

2026-11-29T16:00:30.765Z · bază locală · 32 tabele în 8 compartimente · 12 rânduri din catalogul din cod
Timp: E1 (scheme + tabele) 167 ms · E2 (backfill) 554 ms

## Conservare (document vechi = reconstruit din rândul nou)

| Colecție → tabel | vechi | noi | lipsă | diferite | rămase în extra (abateri de tip) |
|---|---:|---:|---:|---:|---|
| users → identitate.users | 20 | 20 | 0 | 0 |  |
| farms → productie.farm_profiles | 120 | 120 | 0 | 0 |  |
| farm-overrides → productie.farm_overrides | 5 | 5 | 0 | 0 |  |
| farm-land → productie.land | 12 | 12 | 0 | 0 |  |
| lots → productie.lots | 100 | 100 | 0 | 0 |  |
| lot-seats → productie.seat_ledgers | 10 | 10 | 0 | 0 |  |
| growth-log → productie.growth_entries | 16250 | 16250 | 0 | 0 |  |
| photos → productie.photos | 14 | 14 | 0 | 0 |  |
| preorders → comert.preorders | 1960 | 1960 | 0 | 0 |  |
| files → documente.files | 11 | 11 | 0 | 0 |  |
| documents → documente.documents | 92 | 92 | 0 | 0 |  |
| farm-payments → financiar.company_accounts | 12 | 12 | 0 | 0 |  |
| expenses → financiar.expenses | 49 | 49 | 0 | 0 |  |
| legal → control.legal_sources | 8 | 8 | 0 | 0 |  |

Entități (coloanele turnului): 133: 125 gospodării, 7 zone, compania.

## Chei străine și unicitate

40 din 40 constrângeri validate.

## Sursa neatinsă

documents înainte: 18663 rânduri, amprentă c18e5570cc05 · după: 18663, c18e5570cc05 → ✅ identică

Constrângeri: 279 ms · total 1081 ms.

**Rezultat: conservare 100%, sursa neatinsă.**

---

Aceeași repetiție pe cele 4 baze E2E: conservare 100%, sursa neatinsă. Singura constrângere căzută: `comert.preorders.tracking_token` unic, din cauza unui fixture E2E (`overbooking.spec`) care clona precomenzi cu același token. Fixture-ul e corectat în acest PR.
