# Anexă: inventarul as-built pe bazele locale (29.11.2026)

Generat cu `scripts/inventar/turn-inventar.mjs` (doar citire). Datele sunt sintetice (simularea × 10 și testele E2E), nu de producție.

## puii_bench (simulare × 10)

Generat: 2026-11-29T15:49:24.108Z · bază: localhost · 14 colecții · 18663 înregistrări

| Colecție | Înregistrări | din simulare | KB | prima | ultima |
|---|---:|---:|---:|---|---|
| documents | 92 | 92 | 50 | 2026-09-09 | 2026-11-28 |
| expenses | 49 | 49 | 27 | 2026-09-29 | 2026-11-28 |
| farm-land | 12 | 12 | 4 | 2026-11-28 | 2026-11-28 |
| farm-overrides | 5 | 0 | 0 | 2026-11-28 | 2026-11-28 |
| farm-payments | 12 | 12 | 4 | 2026-11-28 | 2026-11-28 |
| farms | 120 | 120 | 139 | 2026-08-30 | 2026-11-28 |
| files | 11 | 11 | 655 | 2026-11-28 | 2026-11-28 |
| growth-log | 16250 | 16250 | 5457 | 2026-10-01 | 2026-11-28 |
| legal | 8 | 0 | 4 | 2026-11-28 | 2026-11-28 |
| lot-seats | 10 | 10 | 11 | 2026-11-28 | 2026-11-28 |
| lots | 100 | 100 | 145 | 2026-08-17 | 2026-11-28 |
| photos | 14 | 14 | 2654 | 2026-11-28 | 2026-11-28 |
| preorders | 1960 | 1960 | 1809 | 2026-08-28 | 2026-12-05 |
| users | 20 | 20 | 9 | 2026-08-30 | 2026-08-30 |

### Cheile de pe primul nivel

**documents** (92): _temp _string_ · category _string_ · date _string_ · expiresOn 13% _string_ · farmSlug _string_ · fileId _string_ · fileName _string_ · id _string_ · lotCode 61% _string_ · mime _string_ · number _string_ · sha256 _string_ · size _number_ · title _string_ · uploadedAt _string_ · uploadedBy _string_ · verifiedAt 26% _string_ · verifiedBy 26% _string_

**expenses** (49): _temp _string_ · amount _number_ · category _string_ · confirmedAt _string_ · confirmedBy _string_ · createdAt _string_ · createdBy _string_ · date _string_ · description _string_ · documentId _string_ · farmSlug _string_ · id _string_ · invoiceNumber _string_ · kind _string_ · lotCode _string_ · supplier _string_

**farm-land** (12): _temp _string_ · declaredAt _string_ · declaredBy _string_ · declaredM2 _number_ · id _string_ · proofDocumentId _string_ · verifiedAt _string_ · verifiedBy _string_ · verifiedM2 _number_

**farm-overrides** (5): active _boolean_ · id _string_ · updatedAt _string_

**farm-payments** (12): _temp _string_ · bank _string_ · chickPricePerBird _number_ · feedPricePerKg _number_ · holder _string_ · iban _string_ · id _string_ · updatedAt _string_ · updatedBy _string_

**farms** (120): _temp _string_ · active _boolean_ · capacityPerLot _number_ · commune _string_ · coordinates _object_ · county _string_ · createdAt _string_ · description _string_ · id _string_ · name _string_ · owner _string_ · photos _array_ · practices _array_ · shortDescription _string_ · since _number_ · slug _string_ · veterinaryRegistration _string_ · village _string_

**files** (11): _temp _string_ · data _string_ · id _string_ · mime _string_ · name _string_ · sha256 _string_ · size _number_ · uploadedAt _string_ · uploadedBy _string_

**growth-log** (16250): _temp _string_ · at _string_ · by _string_ · count 1% _number_ · date _string_ · farmSlug _string_ · id _string_ · lat 62% _number_ · lng 62% _number_ · lotCode _string_ · note _string_ · pen 62% _number_ · photoId 2% _string_ · type _string_ · vetName 0% _string_

**legal** (8): createdAt _string_ · createdBy _string_ · date 50% _string_ · id _string_ · kind _string_ · summary _string_ · title _string_ · url _string_ · verified _boolean_

**lot-seats** (10): _temp _string_ · allocations _object_ · capacity _number_ · id _string_ · reservedAt _object_ · updatedAt _string_

**lots** (100): _temp _string_ · approval _object_ · breed _string_ · code _string_ · createdAt _string_ · createdBy _string_ · farmSlug _string_ · feed _string_ · growthDays _number_ · id _string_ · notes _string_ · penStarts 80% _array_ · pens _number_ · processor _string_ · reservedBirds _number_ · species _string_ · startDate _string_ · totalBirds _number_

**photos** (14): _temp _string_ · at _string_ · data _string_ · id _string_ · mime _string_ · owner _string_ · sha256 _string_ · size _number_

**preorders** (1960): _temp _string_ · address _string_ · allocation _object_ · birds _number_ · createdAt _string_ · customer _object_ · customerUserId 5% _string_ · estimate _object_ · feedPayment _object_ · id _string_ · lotCode _string_ · marketingConsent _boolean_ · notes _string_ · number _string_ · status _string_ · trackingToken _string_ · zoneId _string_

**users** (20): _temp _string_ · communes 15% _array_ · createdAt _string_ · demo _boolean_ · email _string_ · farmSlug 60% _string_ · id _string_ · name _string_ · passwordHash _string_ · phone _string_ · role _string_ · sessionVersion _number_ · status _string_ · username _string_

### Legăturile (viitoarele chei străine)

| Copil.câmp → părinte | cu valoare | orfani | exemple de chei orfane (max 3) |
|---|---:|---:|---|
| lots.farmSlug → farms | 100 | 0 |  |
| preorders.lotCode → lots | 1960 | 0 |  |
| preorders.customerUserId → users | 100 | 0 |  |
| users.farmSlug → farms | 12 | 0 |  |
| documents.farmSlug → farms | 92 | 0 |  |
| documents.fileId → files | 92 | 0 |  |
| documents.investmentId → investments | 0 | 0 |  |
| expenses.farmSlug → farms | 49 | 0 |  |
| expenses.lotCode → lots | 49 | 0 |  |
| growth-log.lotCode → lots | 16250 | 0 |  |
| growth-log.farmSlug → farms | 16250 | 0 |  |
| lot-seats.id → lots | 10 | 0 |  |
| farm-payments.id → farms | 12 | 0 |  |
| farm-land.id → farms | 12 | 0 |  |
| farm-overrides.id → farms | 5 | 5 | gospodaria-bodnar, gospodaria-ciornei, gospodaria-cojocaru |

### Jurnalul de audit (tabel tipizat, append-only)

0 evenimente · 0 gospodării · — → —

## puii_e2e (teste)

Generat: 2026-11-29T15:49:54.164Z · bază: localhost · 15 colecții · 431 înregistrări

| Colecție | Înregistrări | din simulare | KB | prima | ultima |
|---|---:|---:|---:|---|---|
| care-checks | 4 | 0 | 1 | 2026-11-28 | 2026-11-28 |
| documents | 3 | 0 | 1 | 2026-11-28 | 2026-11-28 |
| expenses | 3 | 0 | 1 | 2026-11-28 | 2026-11-28 |
| farm-land | 1 | 0 | 0 | 2026-11-28 | 2026-11-28 |
| farms | 19 | 1 | 7 | 2026-11-28 | 2026-11-28 |
| files | 3 | 0 | 1 | 2026-11-28 | 2026-11-28 |
| legal | 8 | 0 | 4 | 2026-11-28 | 2026-11-28 |
| lot-seats | 8 | 0 | 4 | 2026-11-28 | 2026-11-28 |
| lots | 110 | 6 | 35 | 2026-11-28 | 2026-11-28 |
| outbox | 121 | 0 | 48 | 2026-11-28 | 2026-11-28 |
| photos | 1 | 0 | 0 | 2026-11-28 | 2026-11-28 |
| preorders | 120 | 2 | 83 | 2026-11-21 | 2026-11-28 |
| tour-events | 1 | 0 | 0 | 2026-11-28 | 2026-11-28 |
| tours | 3 | 0 | 1 | 2026-11-28 | 2026-11-28 |
| users | 26 | 3 | 12 | 2026-11-28 | 2026-11-28 |

### Cheile de pe primul nivel

**care-checks** (4): at _string_ · by _string_ · date _string_ · farmSlug _string_ · id _string_ · lotCode _string_ · note 50% _string_ · task _string_

**documents** (3): category _string_ · date _string_ · farmSlug _string_ · fileId _string_ · fileName _string_ · id _string_ · mime _string_ · sha256 _string_ · size _number_ · title _string_ · uploadedAt _string_ · uploadedBy _string_

**expenses** (3): amount _number_ · category _string_ · createdAt _string_ · createdBy _string_ · date _string_ · description _string_ · farmSlug _string_ · id _string_ · kind _string_ · supplier _string_ · voided 33% _object_

**farm-land** (1): declaredAt _string_ · declaredBy _string_ · declaredM2 _number_ · id _string_ · proofDocumentId _string_

**farms** (19): _temp 5% _string_ · active _boolean_ · capacityPerLot _number_ · commune _string_ · county _string_ · description _string_ · id _string_ · name _string_ · owner _string_ · photos _array_ · practices _array_ · shortDescription _string_ · since _number_ · slug _string_ · veterinaryRegistration _string_ · village _string_

**files** (3): data _string_ · id _string_ · mime _string_ · name _string_ · sha256 _string_ · size _number_ · uploadedAt _string_ · uploadedBy _string_

**legal** (8): createdAt _string_ · createdBy _string_ · date 50% _string_ · id _string_ · kind _string_ · summary _string_ · title _string_ · url _string_ · verified _boolean_

**lot-seats** (8): allocations _object_ · capacity _number_ · id _string_ · reservedAt _object_ · updatedAt _string_

**lots** (110): _temp 5% _string_ · breed _string_ · closed 95% _boolean_ · code _string_ · createdAt _string_ · farmSlug _string_ · feed _string_ · growthDays _number_ · id _string_ · pens _number_ · processor _string_ · reservedBirds _number_ · startDate _string_ · totalBirds _number_

**outbox** (121): attempts _number_ · createdAt _string_ · id _string_ · kind _string_ · lastError _string_ · leaseUntil _null_ · nextAttemptAt _string_ · payload _null_ · sentAt _string_ · status _string_ · summary _string_

**photos** (1): at _string_ · data _string_ · id _string_ · mime _string_ · owner _string_

**preorders** (120): _temp 2% _string_ · address _string_ · allocation 92% _object_ · birds _number_ · createdAt _string_ · customer _object_ · customerUserId 3% _string_ · estimate _object_ · feedPayment 93% _object_ · id _string_ · lotCode _null/string_ · marketingConsent _boolean_ · notes _string_ · number _string_ · status _string_ · trackingToken 49% _string_ · zoneId _string_

**tour-events** (1): actor _string_ · at _string_ · id _string_ · message _string_ · tourId _string_ · type _string_

**tours** (3): code _string_ · createdAt _string_ · createdBy _string_ · date _string_ · durationHours _number_ · extensions _array_ · failedPins _number_ · farmSlug _string_ · id _string_ · locked _boolean_ · parcelIds _array_ · pickupPin _string_ · status _string_ · token _string_

**users** (26): _temp 12% _string_ · communes 35% _array_ · createdAt _string_ · demo 12% _boolean_ · email _string_ · farmSlug 42% _string_ · id _string_ · lastLoginAt 69% _string_ · name _string_ · passwordHash _string_ · phone _string_ · role _string_ · sessionVersion _number_ · status _string_ · username 88% _string_

### Legăturile (viitoarele chei străine)

| Copil.câmp → părinte | cu valoare | orfani | exemple de chei orfane (max 3) |
|---|---:|---:|---|
| lots.farmSlug → farms | 110 | 106 | gospodaria-bodnar, gospodaria-hreniuc |
| preorders.lotCode → lots | 23 | 0 |  |
| preorders.customerUserId → users | 4 | 0 |  |
| users.farmSlug → farms | 11 | 3 | gospodaria-ciornei, gospodaria-cojocaru |
| tours.farmSlug → farms | 3 | 3 | gospodaria-bodnar, gospodaria-ciornei |
| tour-events.tourId → tours | 1 | 0 |  |
| documents.farmSlug → farms | 3 | 3 | gospodaria-bodnar, gospodaria-ciornei |
| documents.fileId → files | 3 | 0 |  |
| documents.investmentId → investments | 0 | 0 |  |
| expenses.farmSlug → farms | 3 | 3 | gospodaria-bodnar, gospodaria-ciornei |
| expenses.lotCode → lots | 0 | 0 |  |
| care-checks.lotCode → lots | 4 | 0 |  |
| care-checks.farmSlug → farms | 4 | 0 |  |
| lot-seats.id → lots | 8 | 0 |  |
| farm-land.id → farms | 1 | 1 | gospodaria-ciornei |

### Jurnalul de audit (tabel tipizat, append-only)

102 evenimente · 2 gospodării · 2026-11-28 → 2026-11-28
