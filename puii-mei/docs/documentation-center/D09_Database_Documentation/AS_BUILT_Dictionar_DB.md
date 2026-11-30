# D09 — Dicționarul bazei de date (as-built, turnul ICA)

> Generat din cod (`npm run docs:as-built`). Nu se editează manual; un test verifică să fie la zi.

Fiecare colecție e un tabel tipizat într-un compartiment (schemă). Cheile nemapate stau în `extra jsonb`; documentul original se reconstruiește cu `extra || jsonb_strip_nulls(coloane)`. Compatibilitate: VIEW `public.documents` cu triggere INSTEAD OF. Auditul: `public.audit_events` (doar adăugare).

## identitate.users — colecția `users`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| email | email | text (unic) |  |
| username | username | text (unic) |  |
| setupToken | setup_token | text |  |
| farmSlug | farm_slug | text | identitate.entities |
| role | role | text |  |
| status | status | text |  |
| name | name | text |  |
| phone | phone | text |  |
| passwordHash | password_hash | text |  |
| sessionVersion | session_version | num |  |
| createdAt | created_at | ts |  |
| lastLoginAt | last_login_at | ts |  |
| demo | demo | bool |  |

## identitate.farm_applications — colecția `farm-applications`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| status | status | text |  |
| createdAt | created_at | ts |  |

## identitate.investor_applications — colecția `investor-applications`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| status | status | text |  |
| createdAt | created_at | ts |  |

## productie.farm_profiles — colecția `farms`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK identitate.entities |
| slug | slug | text (unic) |  |
| name | name | text |  |
| owner | owner | text |  |
| commune | commune | text |  |
| village | village | text |  |
| county | county | text |  |
| active | active | bool |  |
| capacityPerLot | capacity_per_lot | num |  |
| since | since | num |  |
| veterinaryRegistration | veterinary_registration | text |  |
| createdAt | created_at | ts |  |

## productie.farm_overrides — colecția `farm-overrides`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK identitate.entities |
| active | active | bool |  |
| updatedAt | updated_at | ts |  |

## productie.farm_governance — colecția `farm-governance`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK identitate.entities |
| updatedAt | updated_at | ts |  |

## productie.land — colecția `farm-land`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK identitate.entities |
| declaredM2 | declared_m2 | num |  |
| verifiedM2 | verified_m2 | num |  |
| declaredAt | declared_at | ts |  |
| verifiedAt | verified_at | ts |  |
| declaredBy | declared_by | text |  |
| verifiedBy | verified_by | text |  |
| proofDocumentId | proof_document_id | text | documente.documents |

## productie.lots — colecția `lots`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| code | code | text (unic) |  |
| farmSlug | farm_slug | text | identitate.entities |
| startDate | start_date | date |  |
| growthDays | growth_days | num |  |
| totalBirds | total_birds | num |  |
| reservedBirds | reserved_birds | num |  |
| pens | pens | num |  |
| species | species | text |  |
| breed | breed | text |  |
| closed | closed | bool |  |
| createdAt | created_at | ts |  |
| createdBy | created_by | text |  |

## productie.seat_ledgers — colecția `lot-seats`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK productie.lots |
| capacity | capacity | num |  |
| updatedAt | updated_at | ts |  |

## productie.growth_entries — colecția `growth-log`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| lotCode | lot_code | text | productie.lots |
| farmSlug | farm_slug | text | identitate.entities |
| date | date | date |  |
| at | at | ts |  |
| type | type | text |  |
| count | count | num |  |
| pen | pen | num |  |
| by | by | text |  |
| photoId | photo_id | text |  |
| lat | lat | num |  |
| lng | lng | num |  |

## productie.care_checks — colecția `care-checks`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| lotCode | lot_code | text | productie.lots |
| farmSlug | farm_slug | text | identitate.entities |
| date | date | date |  |
| task | task | text |  |
| at | at | ts |  |
| by | by | text |  |

## productie.weighings — colecția `lot-weighings`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK productie.lots |
| lotCode | lot_code | text | productie.lots |
| farmSlug | farm_slug | text | identitate.entities |
| carcassGrams | carcass_grams | num |  |
| at | at | ts |  |
| by | by | text |  |

## productie.photos — colecția `photos`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| owner | owner | text |  |
| mime | mime | text |  |
| sha256 | sha256 | text |  |
| size | size | num |  |
| at | at | ts |  |
| blobKey | blob_key | text |  |

## comert.preorders — colecția `preorders`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| number | number | text (unic) |  |
| trackingToken | tracking_token | text (unic) |  |
| lotCode | lot_code | text | productie.lots |
| customerUserId | customer_user_id | text | identitate.users |
| zoneId | zone_id | text | logistica.zones |
| status | status | text |  |
| birds | birds | num |  |
| createdAt | created_at | ts |  |
| marketingConsent | marketing_consent | bool |  |
| parentNumber | parent_number | text |  |

## comert.interest_signups — colecția `interest-signups`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| createdAt | created_at | ts |  |

## comert.contact_messages — colecția `contact-messages`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| createdAt | created_at | ts |  |

## logistica.zones — colecția `zones`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK identitate.entities |
| name | name | text |  |

## logistica.tours — colecția `tours`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| token | token | text (unic) |  |
| farmSlug | farm_slug | text | identitate.entities |
| code | code | text |  |
| date | date | date |  |
| status | status | text |  |
| createdAt | created_at | ts |  |
| createdBy | created_by | text |  |
| durationHours | duration_hours | num |  |
| locked | locked | bool |  |
| failedPins | failed_pins | num |  |

## logistica.tour_events — colecția `tour-events`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| tourId | tour_id | text | logistica.tours |
| at | at | ts |  |
| type | type | text |  |
| actor | actor | text |  |

## logistica.parcels — colecția `parcels`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| clientToken | client_token | text (unic) |  |
| courierToken | courier_token | text (unic) |  |
| ratingToken | rating_token | text (unic) |  |
| farmSlug | farm_slug | text | identitate.entities |
| tourId | tour_id | text | logistica.tours |
| weightGrams | weight_grams | num |  |

## documente.files — colecția `files`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| mime | mime | text |  |
| name | name | text |  |
| size | size | num |  |
| sha256 | sha256 | text |  |
| uploadedAt | uploaded_at | ts |  |
| uploadedBy | uploaded_by | text |  |
| blobKey | blob_key | text |  |

## documente.documents — colecția `documents`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| farmSlug | farm_slug | text | identitate.entities |
| fileId | file_id | text | documente.files |
| investmentId | investment_id | text | financiar.investments |
| lotCode | lot_code | text | productie.lots |
| category | category | text |  |
| date | date | date |  |
| expiresOn | expires_on | date |  |
| title | title | text |  |
| number | number | text |  |
| mime | mime | text |  |
| size | size | num |  |
| sha256 | sha256 | text |  |
| uploadedAt | uploaded_at | ts |  |
| uploadedBy | uploaded_by | text |  |
| verifiedAt | verified_at | ts |  |
| verifiedBy | verified_by | text |  |

## documente.doc_reminders — colecția `doc-reminders`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |

## financiar.company_accounts — colecția `farm-payments`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK identitate.entities |
| holder | holder | text |  |
| bank | bank | text |  |
| iban | iban | text |  |
| feedPricePerKg | feed_price_per_kg | num |  |
| chickPricePerBird | chick_price_per_bird | num |  |
| updatedAt | updated_at | ts |  |
| updatedBy | updated_by | text |  |

## financiar.expenses — colecția `expenses`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| farmSlug | farm_slug | text | identitate.entities |
| lotCode | lot_code | text | productie.lots |
| documentId | document_id | text | documente.documents |
| kind | kind | text |  |
| category | category | text |  |
| amount | amount | num |  |
| date | date | date |  |
| supplier | supplier | text |  |
| invoiceNumber | invoice_number | text |  |
| createdAt | created_at | ts |  |
| createdBy | created_by | text |  |
| confirmedAt | confirmed_at | ts |  |
| confirmedBy | confirmed_by | text |  |

## financiar.investments — colecția `investments`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| investorId | investor_id | text | identitate.users |
| farmSlug | farm_slug | text | identitate.entities |
| status | status | text |  |

## financiar.prices — colecția `preturi`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |

## financiar.settlements — colecția `settlements`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK logistica.parcels |
| lotCode | lot_code | text | productie.lots |
| farmSlug | farm_slug | text | identitate.entities |
| preorderNumber | preorder_number | text |  |
| season | season | text |  |
| deliveredGrams | delivered_grams | num |  |
| priceBaniPerKg | price_bani_per_kg | num |  |
| tariffVersion | tariff_version | text |  |
| grossBani | gross_bani | num |  |
| availableBani | available_bani | num |  |
| at | at | ts |  |
| by | by | text |  |

## financiar.funding_plans — colecția `funding-plans`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară, FK identitate.entities |
| repaymentLeiPerKg | repayment_lei_per_kg | num |  |
| principalBani | principal_bani | num |  |
| remunerationBani | remuneration_bani | num |  |
| updatedAt | updated_at | ts |  |
| updatedBy | updated_by | text |  |

## financiar.account_audit — colecția `iban-audit`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| farmSlug | farm_slug | text | identitate.entities |
| at | at | ts |  |
| action | action | text |  |
| by | by | text |  |

## control.legal_sources — colecția `legal`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| kind | kind | text |  |
| title | title | text |  |
| url | url | text |  |
| date | date | date |  |
| verified | verified | bool |  |
| createdAt | created_at | ts |  |
| createdBy | created_by | text |  |

## control.settings — colecția `settings`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |

## control.delivery_settings — colecția `livrare`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |

## control.outbox — colecția `outbox`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| status | status | text |  |
| kind | kind | text |  |
| attempts | attempts | num |  |
| createdAt | created_at | ts |  |
| nextAttemptAt | next_attempt_at | ts |  |
| sentAt | sent_at | ts |  |

## control.rate_limits — colecția `rate-limits`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |

## control.digest_log — colecția `digest-log`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |

## control.inbox — colecția `inbox`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |

## proiectii.read_models — colecția `read-models`

| Cheie JSON | Coloană | Tip | Legătură |
|---|---|---|---|
| id | id | text | cheie primară |
| computedAt | computed_at | ts |  |
