# ICA: turnul informațional și VAMA (audit as-built + plan de restructurare PostgreSQL)

**Mandatul fondatorului din 29.11.2026** (#62, comentariul 7258301530): restructurăm baza de date după modelul turnului
ICA.
- **Coloanele** sunt gospodăriile / entitățile; **rândurile** sunt tipurile de informație.
- **Cărămizile** sunt înregistrările; **culorile** sunt compartimentele.
- Baza se extinde pe ambele axe.
- Legăturile se proiectează în **VAMA**, iar proiecțiile se actualizează pe ramură.

**Stare: doar proiectare și pregătire reversibilă.** Fără migrare live, fără ștergeri, fără deploy. Planul și dovezile vin
la fondator pentru validare înainte de orice pas pe producție. Repo-ul ICA independent rămâne amânat.

## 1. As-built: ce avem azi (dovezi)

Inventarul se face cu scriptul nou `scripts/inventar/turn-inventar.mjs`: **doar citire** (tranzacție `READ ONLY`), afișează
doar nume de câmpuri și cifre, nu valori. Rulat pe bazele locale:
- `puii_bench`: 18.663 înregistrări, simularea × 10;
- `puii_e2e`: date de test.

| Strat | As-built | Evaluare față de țintă |
|---|---|---|
| Stocare | **un singur tabel** `documents(collection, id, data jsonb, created_at)`, cu **34 de colecții** și indexuri parțiale pe expresii (`indexes.ts`) | exact „tabelul universal” pe care ChatGPT îl evită: fără tipuri în bază, fără FK, fără constrângeri |
| Audit | `audit_events`: tabel **tipizat**, append-only (trigger), lanț de amprente | ✅ rămâne cum e |
| Tranzacții | `store.transact` / `atomic` / `afterCommit` (outbox) | ✅ se păstrează semantica |
| Identități | chei naturale: slug gospodărie, cod lot, număr precomandă, uuid utilizator, tokenuri | ✅ se păstrează identic (URL-uri, etichete, QR) |
| Originale | `files` / `photos`: base64 în bază sau `blobKey` în stocarea externă, cu `sha256` | ✅ metadatele devin tabel; conținutul rămâne în afară |
| Catalog | **gospodăriile, loturile, zonele și legislația demo sunt în cod** (`src/data/*`), iar baza ține doar suprascrieri | ❌ o coloană a turnului nu poate trăi în cod |
| Acces | Librarian `decide()` + gărzi în aplicație; **fără RLS** în bază | VAMA are azi un singur zid |
| Proiecții | calculate la cerere + `read-models/cifre` | ✅ modelul din ICA-PANOURI-PROIECTII.md |

**Legături găsite de inventar** (viitoarele chei străine):
- pe `puii_bench`: **0 orfani** pe 20 de legături de date, cu o singură excepție: `farm-overrides → farms`, 5 orfani;
- pe `puii_e2e`, orfanii sunt toți gospodăriile din cod: `lots.farmSlug` 106/110, `tours`, `documents`, `expenses`,
  `users.farmSlug`;
- **concluzie:** înainte de orice FK, gospodăriile (și loturile, zonele) din cod devin rânduri în bază (§4, E1).

Inventarul complet, ca anexă: `docs/architecture/inventar-as-built-2026-11-29.md`.

## 2. Ținta: turnul în PostgreSQL logic (nu EAV)

```
             coloane = entități (gospodărie, companie, producător local, investitor, client, zonă, comună…)
             ┌───────────────┬───────────────┬───────────────┬──────────
  rânduri =  │ productie     │ ■ lot ■ lot   │ ■ lot         │            ← cărămizi = înregistrări tipizate
  tipuri de  │ comert        │ ■ precomandă  │               │
  informație │ logistica     │ ■ tură ■ colet│               │            culori = compartimente (schemas)
             │ documente     │ ■ act         │ ■ act         │
             │ financiar     │ ■ avans       │ ■ investiție  │
             └───────────────┴───────────────┴───────────────┴──────────
                       ▲ VAMA: Librarian (aplicație) + RLS (bază) la fiecare trecere
```

- **Coloanele** = tabelul `identitate.entities` (`id`, `kind`, `slug`, `name`, `world` real / simulare, `created_at`). Toate
  sunt entități: gospodăria, compania ECORATE, contul Producător Local, investitorul, zona, comuna.
  - **Datele care nu țin de o gospodărie** au coloana lor: compania (prețuri, legislație, setări), zona, clientul.
  - **Relațiile dintre entități** stau în `identitate.entity_links (from_id, to_id, kind, valid_from, valid_to)`:
    apartenență, investiție, acoperirea unei zone, gospodar ↔ gospodărie. Aici intră și pasul 3 ICA (multi-rol).
- **Rândurile** = **tabele tipizate**, unul pe tip de informație. Fiecare are `entity_id` (FK spre coloana lui), cheile
  naturale păstrate (`UNIQUE`), coloane reale pentru câmpurile căutate și constrânse, și `extra jsonb` doar pentru
  câmpurile rare sau descriptive (cu schemă validată în cod).
- **Culorile** = **schemele PostgreSQL** (compartimentele):

  | schema | tipuri |
  |---|---|
  | `productie` | `lots`, `seat_ledgers`, `growth_entries`, `care_checks`, `photos_meta`, `land` |
  | `comert` | `preorders`, `interest_signups`, `contact_messages` |
  | `logistica` | `tours`, `tour_events`, `parcels`, `zones` |
  | `documente` | `documents`, `files_meta`, `doc_reminders` |
  | `financiar` | `company_accounts`, `advances`, `expenses`, `investments`, `prices` |
  | `identitate` | `entities`, `entity_links`, `users`, `applications` |
  | `control` | `audit_events` (neschimbat), `outbox`, `rate_limits`, `settings`, `legal_sources` |
  | `proiectii` | `read_models` (cu `source_version`, `computed_at`) |

- **Extensibilitate pe ambele axe:**
  - o entitate nouă e un rând, fără DDL;
  - un tip nou de informație e o migrare care creează tabelul în compartimentul lui și portul în
    `src/lib/ica/ports.ts`, cu teste. Nu există „câmp liber universal”.
- **VAMA:**
  1. Librarian `decide()` în aplicație: rămâne autoritatea și decide **ce**;
  2. **RLS** în bază, ca al doilea zid: serverul face `SET LOCAL app.corridor = '<json semnat>'` în fiecare tranzacție,
     iar politicile filtrează pe `entity_id` și pe `world`. O interogare scăpată de gardă tot nu iese din coridor;
  3. roluri PostgreSQL separate: `app_rw` (aplicația), `app_ro` (rapoarte), `migrator` (doar DDL; fără acces din aplicație).
- **Proiecțiile** se actualizează pe ramură: `ports.sources` spune ce tabele invalidează ce port; scrierea și proiecția stau
  în aceeași tranzacție sau trec prin outbox.
- **Originalele:** `documente.files_meta` (sha256, mărime, mime, `blob_key`); conținutul rămâne în stocarea de obiecte;
  descărcarea trece separat prin `/fisiere/[id]`.

## 3. Maparea colecțiilor actuale → țintă

| Colecție as-built | Țintă | Entitate (coloană) | FK / unicitate | Note |
|---|---|---|---|---|
| `farms` + `src/data/farms.ts` + `farm-overrides` | `identitate.entities` (kind gospodarie) + `productie.farm_profile` | ea însăși | `slug UNIQUE` | unește codul cu suprascrierile |
| `farm-governance` | `entity_links` + `farm_profile` | gospodărie | → entities | responsabili, regim |
| `farm-land` | `productie.land` | gospodărie | → entities, `proof_document_id` → documents | |
| `farm-payments` | `financiar.company_accounts` | Producător Local (legat de gospodărie) | → entities | IBAN mascat în proiecții |
| `lots` + `src/data/lots.ts` | `productie.lots` | gospodărie | `code UNIQUE`, → entities | |
| `lot-seats` | `productie.seat_ledgers` | lot | `lot_code` PK → lots | registrul de locuri, `transact` |
| `growth-log` | `productie.growth_entries` | gospodărie + lot | → lots | cel mai mare volum (16k la × 10) |
| `care-checks` | `productie.care_checks` | gospodărie + lot | → lots, `UNIQUE(lot, date, task)` | |
| `photos` | `productie.photos_meta` | după proprietar | `sha256`, `blob_key` | conținutul iese din bază |
| `preorders` | `comert.preorders` | client + gospodărie | `number UNIQUE`, `tracking_token UNIQUE`, → lots, → users | avansul ajunge în `financiar.advances` |
| `parcels` | `logistica.parcels` | client + gospodărie | tokenuri `UNIQUE`, → tours, → preorders | `replaced_tokens text[]` |
| `tours`, `tour-events` | `logistica.tours`, `tour_events` | gospodărie | `token UNIQUE`, → tours | |
| `zones` + `src/data/zones.ts`, `livrare` | `logistica.zones` | zonă | | |
| `documents` | `documente.documents` | gospodărie / investiție | → entities, → files_meta, → investments | `public_display` (#121) |
| `files` | `documente.files_meta` | după document | `sha256` | |
| `doc-reminders` | `documente.doc_reminders` | gospodărie | → documents | |
| `expenses` | `financiar.expenses` | gospodărie + lot | → lots, → documents | |
| `investments`, `investor-applications`, `farm-applications` | `financiar.investments`, `identitate.applications` | investitor ↔ gospodărie | → entities | relația investitor ↔ gospodărie în `entity_links` |
| `preturi`, `settings` | `financiar.prices`, `control.settings` | companie | | |
| `legal` + `src/data/legal.ts` | `control.legal_sources` | companie | | |
| `users` | `identitate.users` | persoană | `email UNIQUE`, `username UNIQUE` | `communes` → `entity_links` |
| `interest-signups`, `contact-messages` | `comert.*` | public | | |
| `outbox`, `rate-limits` | `control.*` | sistem | | |
| `read-models` | `proiectii.read_models` | după proiecție | | |
| `audit_events` | neschimbat | | | |

`_temp` devine coloana `world` (`real` / `simulare`) pe toate tabelele, cu RLS. Izolarea simulării ajunge în bază.

## 4. Migrarea, pe etape (expand → backfill → dublă scriere → comutare → contract)

Ce ne ajută: e **aceeași bază PostgreSQL**. Dubla scriere stă în **aceeași tranzacție**, deci rămâne atomică.

| Etapă | Ce | Revenire |
|---|---|---|
| **E0** | inventar (`turn-inventar.mjs`) + backup verificat prin restaurare (`scripts/backup/restore-check.mjs`, existent) | — |
| **E1** | **expand**: schemele și tabelele noi, goale; aplicația nu le folosește. Catalogul din cod (`src/data`) intră în `entities` / `lots` / `zones` | `DROP SCHEMA` (nimic nu le citește) |
| **E2** | **backfill** pe colecție, în tranzacție, cu verificarea de conservare (mai jos) | trunchiere tabele noi |
| **E3** | **dublă scriere**: repository-urile scriu în vechi + nou, în aceeași tranzacție; citirea rămâne din vechi. Comparație umbră zilnică | dezactivare flag |
| **E4** | **comutare** pe compartiment (`STORE_V2=productie,…`): citirea trece pe nou; vechiul se scrie în continuare | flag înapoi, imediat |
| **E5** | **contract**: vechiul `documents` devine read-only (doar SELECT) 30 de zile, apoi export arhivat; RLS activat | 30 de zile: flag înapoi + resincronizare din jurnalul de dublă scriere |

**Verificarea de conservare (fiecare etapă, fiecare colecție):**
- numărul de înregistrări vechi = rânduri noi, pe colecție și pe `world`;
- **amprentă pe înregistrare:** `md5(JSON canonic al documentului vechi)` = `md5(JSON reconstruit din rândul nou + extra)`.
  Zero diferențe, altfel etapa se oprește;
- zero orfani pe FK (constrângerile o garantează după E2);
- lanțul de audit recalculat integral, identic;
- testele E2E rulează pe ambele moduri (`STORE_V2` pornit / oprit).

**Repetiția se face pe o copie izolată:** restaurare locală (sau ramură Neon) a backupului, E1 → E5 complet, rollback
exersat la E4 și E5, cu timpii măsurați. Nimic pe producție până la validarea fondatorului.

> Fondatorul a spus „nu pe copie separată” pentru benchmark-ul de proiecții. Pentru **migrare**, repetiția pe copie e
> plasa de siguranță: dovedește conservarea și revenirea înainte să atingem datele reale. Propun s-o păstrăm aici.
> Costul e 0 lei: o bază locală sau o ramură Neon temporară, ștearsă la final.

## 5. Opțiuni pe tip de cont (fără permisiuni finale)

Accesul se construiește panou cu panou („centrala telefonică”, #123). Pentru fiecare tip de cont, **opțiunile** pe care
fondatorul le poate bifa când îi construim panoul:

| Cont | Minim (as-built) | Opțiuni de discutat |
|---|---|---|
| Gospodar | lotul, îngrijirea, jurnalul, comenzile lui, actele lui, contul Producător Local (citire) | rapoarte comparative anonime cu alte gospodării |
| Manager local / zonal | loturi, îngrijire, jurnal, semnale, comenzi mascate (comunele lui) | actele gospodăriilor? cifre financiare agregate? |
| Client | comenzile, coletul, documentele afișate | istoricul lotului (jurnal rezumat)? |
| Investitor | investițiile, actele lor, cifre agregate ale gospodăriei | ROI persistent (primul panou persistent propus) |
| Curier | tura lui, doar în ziua ei | — (🔒) |
| Zona financiară | — (rol de definit) | conturi, avansuri, plăți, decontare (D2, Q1–Q6) |
| Public | fișa, documentele afișate, cifre | — |

## 6. Estimare și dependențe

| Etapă | Durată | Depinde de |
|---|---|---|
| E0 inventar + backup verificat | 0,5 zile (scriptul e gata) | autorizarea rulării read-only pe producție |
| E1 schemă + catalogul din cod în bază | 1,5 zile | — |
| E2 backfill + verificare conservare | 2 zile | E1 |
| E3 dublă scriere + umbră | 2 zile | E2 |
| E4 comutare pe compartimente | 1 zi + observare | E3 |
| E5 contract + RLS | 1,5 zile | E4, 30 de zile pentru ștergerea vechiului |
| **Total muncă** | **~8,5 zile**, plus perioadele de observare | |

Cost: 0 lei (aceeași bază Neon; schemele noi încap în planul gratuit).

## 7. Decizia fondatorului (29.11.2026, 17:55)

*„Aprob toate 3, dar în modul că modificăm tot proiectul și refacem tot după ultima actualizare de executat.”*
Ținta, E0 pe producție (read-only) și repetiția pe copie sunt **aprobate**. Restructurarea cuprinde **tot proiectul**,
nu doar baza: repository-urile, panourile și accesul se refac pe turn, pe compartimente.

**Făcut în #124:**
- maparea celor 32 de colecții;
- generatorul SQL;
- repetiția E1 + E2;
- workflow-ul care rulează E0 + E1 + E2 pe o **ramură Neon temporară** (copia producției, ștearsă la final).

**Local:** conservare 100%, 40/40 constrângeri, sursa neatinsă.

**Următorii pași:** E3, dubla scriere în repository-uri pe compartimente, apoi comutarea (E4), cu testele E2E în ambele
moduri. Migrarea live (E4 pe producție) și ștergerile (E5) se prezintă cu dovezile înainte de execuție.

## 8. Cererea inițială (istoric)

1. **Validarea țintei** (§2–§3): rânduri = tabele tipizate în compartimente; coloane = entități + legături; VAMA =
   Librarian + RLS.
2. **Autorizarea E0 pe producție:** rularea inventarului **read-only** pe baza reală (afișează doar cifre și nume de câmpuri).
3. **Repetiția pe copie izolată** pentru E1–E5 (§4).
