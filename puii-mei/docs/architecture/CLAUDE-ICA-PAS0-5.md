# ICA, pașii 0 + 5: inventar as-built, izolare, benchmark de payload

Mandat #62 (comentariul 7243018669, 28.11.2026). Fondatorul a aprobat ICA logică (ADR-ICA-001) cu invariantele
ICA-R1 / ICA-R2 și folosirea simulării ca laborator.

Acest document conține doar citire și măsurare:
- nu implementează nimic;
- nu atinge schema sau producția;
- nu propune costuri noi.

Toate testele mutante au rulat pe baze locale (PostgreSQL 16), nu pe live.

**Etichete:**
- **CONFIRMAT-COD**: citit în cod, cu fișier:linie;
- **MĂSURAT**: rulat local;
- **INFERAT**: dedus, nemăsurat.

## Rezumat

| # | Constatare | Severitate | Stare |
|---|---|---|---|
| 1 | Alocarea automată nu deosebea simularea de datele reale. O precomandă reală ar fi intrat într-un lot demo, vizibilă conturilor cu parolă publică. | **P0** | Corectat în **#103** (fără merge) |
| 2 | Scope-ul managerului demo e pe **comună**, nu pe simulare. O gospodărie reală din Vama sau Fundu Moldovei ar fi vizibilă contului demo. | P1 | Deschis |
| 3 | Managerul face **≈ 11 interogări pe gospodărie** (N+1). Contul zonal: 134 de interogări acum, **1.304 la volum × 10**. | P1 (performanță) | Deschis |
| 4 | Adminul citește integral colecțiile (`/admin/loturi`: 248 KB RSC acum, **2,3 MB la × 10**). | P1 | Deschis (vezi #100) |
| 5 | Desktop și mobil primesc **exact același payload**. Proiecția compactă pentru mobil, din ICA, nu există încă. | Constatare | Țintă ICA |
| 6 | 18 pagini Admin se bazează doar pe garda din layout. Testat: fără sesiune nu scapă date, dar recomand gardă și în pagină (defense in depth). | P2 | Deschis |
| 7 | Acțiunile de server: 81 în total; 62 cu gardă de rol, 19 publice sau cu token. **Niciuna fără control.** Gospodarul nu poate atinge altă gospodărie (IDOR). | – | OK |

## 1. Inventar as-built (pasul 0)

### 1.1 Actori și autoritate

| Actor | Cum se identifică | Unde se verifică | Revocare |
|---|---|---|---|
| admin (env) | `ADMIN_USER` / `ADMIN_PASSWORD` | `session.ts:11–23`, `:29` | doar prin schimbarea variabilelor (P2) |
| admin, gospodar, investitor, manager-local, manager-zonal, client | cookie semnat `{uid, role, v}` | `getCurrentUser` recitește contul **la fiecare cerere** (`session.ts:26–34`) | imediată: `status ≠ activ` sau `sessionVersion` schimbat |
| client fără cont | număr comandă + PIN, sesiune scurtă | `order-access.ts` | expirare |
| curier | token tură + PIN, per tură | `courier-session.ts`, `livrare/actions.ts:73–76` | resetare de gospodar |
| confirmare / evaluare | token de colet / evaluare + stare | `confirmare/[token]/actions.ts:27–30`, `evaluare/[token]/actions.ts:18–22` | o singură utilizare / expirare |

ICA-R2 e respectat: autoritatea vine din contul din bază, recitit la fiecare cerere, nu din cookie sau din configurații
editabile. CONFIRMAT-COD.

### 1.2 Spații (workspaces) și pagini

| Spațiu | Pagini | Gardă |
|---|---|---|
| public `(site)` | 18 (+ `/in-constructie`) | – (publice); `/cont/*` cu propriile verificări |
| client `(client)` | 5 | token în URL / sesiune de comandă |
| admin `(panou)/admin` | 26 | `requireUser(["admin"])` în `admin/layout.tsx:13`; doar 8 pagini au și gardă proprie |
| gospodar | 9 | layout + 7 pagini cu gardă proprie; `ture/[id]` verifică și `canManageFarm` |
| investitor | 2 | layout + pagină; `[id]` verifică `investorId` (`investitor/[id]/page.tsx:23`) |
| manager (local / zonal) | 2 | layout + pagină; scope din `communesFor` (`territory.ts:9–17`) |
| client cu cont | 1 | layout + pagină; `byCustomerUser(user.id)` (`client/page.tsx:18`) |

Rute de date: `/fisiere/[id]` (`canViewDocument`), `/foto/[id]` (gospodărie / token client / curier),
`/api/loturi/[cod]` (public, doar câmpuri de catalog), `/api/cron/*` (secret), `/api/admin/alerte` (admin).

### 1.3 Comenzi (acțiuni de server)

81 de acțiuni exportate din 29 de fișiere `"use server"`. Inventarul s-a făcut automat: pentru fiecare acțiune s-a
căutat prima gardă din implementare, apoi cele neclasificate au fost citite manual.

| Spațiu | Acțiuni | Control |
|---|---|---|
| admin | 33 | `requireAdmin` / `requireRole(["admin"])` |
| gospodar | 24 | `requireRole(["gospodar"])` + `canManageFarm(user, lot/tură/colet.farmSlug)`, verificat în serviciu (`delivery.ts:34–36`, `orders.ts` `setFeedReceived`); aprobările (lot, prelungire) cer admin |
| curier | 10 | `authorizedTour` / `parcelForCourier` |
| client cu token | 7 | „Comanda mea” (număr + PIN / sesiune de comandă), confirmare, evaluare: token + stare |
| cont | 2 | autentificare (parolă), activare (token) |
| public | 5 | formulare (precomandă, contact, interes, parteneri, investitori) cu capcană anti-bot |

Toate comenzile trec prin `auditedAction` (AUD-001). Wrapper-ul **nu** verifică rolul (`audit.ts:145–147`), deci garda
trebuie pusă în fiecare implementare. Asta e un argument pentru Librarian ca punct unic de politică (pasul 2).

### 1.4 Matrice roluri × interogări (citiri)

| Rol | Ce citește | Scope | Formă |
|---|---|---|---|
| admin | tot | – | liste integrale (`store.list`, 24 de apeluri în repositories) |
| manager-zonal / local | gospodăriile din comune, loturile, „De făcut azi”, oamenii, comenzile (nume + telefon mascat) | `user.communes` | **N+1: per gospodărie** `lotRepository.byFarm`, `farmerDayItems` (7 citiri), `userRepository.byFarm` (`manager/page.tsx:28`) |
| gospodar | gospodăria lui: loturi, jurnal, documente, cheltuieli, colete, comenzi (nume pe țarc, adresă pe etichetă) | `user.farmSlug` | citiri pe gospodărie, constante la volum |
| investitor | investițiile proprii + transparența gospodăriei susținute | `investorId` | pe investiție |
| client cu cont | comenzile proprii | `customerUserId` | pe utilizator (+ `farmRepository.listAll`) |
| public | catalog, `/cifre` (read-model #99), loturi deschise | – | constant la volum |

## 2. Izolarea conturilor demo și accesul la date reale

### 2.1 P0: alocarea în simulare (corectat în #103)

- **Problema.** `allocation.ts:19` lua primul lot din `openForPreorder()`. Simularea are loturi aprobate, din
  gospodării active, cu precomenzi deschise. Codul aplicației nu cunoștea `_temp` (0 apariții în `src/`).
- **Consecința.** Un vizitator real ar fi fost alocat într-un lot demo. Numele lui ar fi apărut la gospodarul demo
  (`LotForms.tsx:205`), iar numele și adresa pe etichetă (`LabelSheet.tsx:40–41`). Conturile demo au parolă publică, iar
  `--purge` ar fi șters și comanda reală.
- **Corectura.** `src/lib/sandbox.ts` + `openLots(p)`: lumea reală și simularea nu se amestecă, în niciun sens.
  E2E `simulare-izolare.spec.ts`, 3/3 local și în CI.

### 2.2 P1: scope pe comună (deschis)

`farmsInScope` (`territory.ts:19–22`) alege gospodăriile active din comunele managerului, fără să țină cont de `_temp`.
Dacă o gospodărie reală e adăugată în Vama sau Fundu Moldovei cât timp simularea e activă, `andrei` și `mihai` (parolă
publică) văd comenzile ei: nume și telefon mascat.

**Propunere:** managerul demo vede doar înregistrări `_temp`, cel real doar înregistrări fără `_temp`. E aceeași
regulă ca în #103, aplicată în `farmsInScope`. Estimare 0,5 zile cu test.

### 2.3 Restul verificărilor

- **Gospodar → altă gospodărie:** toate comenzile cu ID (lot, tură, colet, comandă, document, cheltuială) compară
  `farmSlug` cu `user.farmSlug`. Acoperit și de `e2e/idor.spec.ts` (verde). CONFIRMAT-COD.
- **Fișiere și fotografii:** `canViewDocument` refuză managerii și clienții. Fotografiile cer gospodăria, tokenul
  coletului sau sesiunea de curier. CONFIRMAT-COD.
- **Pagini Admin cu gardă doar în layout:** cerere RSC fără sesiune, cu antetul de router care declară layout-urile
  deja randate (`/admin/utilizatori`, `/admin/loturi`, `/admin/investitii`, `/cont/gospodar/documente`,
  `/cont/manager/comenzi`). Rezultatul e pagina de autentificare, fără date. MĂSURAT.
  Recomand totuși garda și în pagină (P2, 0,5 zile), ca în spațiile gospodarului și managerului.
- **Revocare:** `sessionVersion` și `status` se citesc la fiecare cerere. Dezactivarea unui cont demo taie accesul la
  cererea următoare. CONFIRMAT-COD. Adminul din env nu se poate revoca din aplicație (P2).
- **Operațiuni sensibile din conturile demo:**
  - un gospodar demo poate cere schimbarea IBAN-ului gospodăriei demo, dar confirmarea e a adminului (`confirmIbanAction`);
  - poate activa MFA și bloca astfel contul demo pentru ceilalți (P2, de reparat cu `--purge` sau din admin);
  - nu poate atinge date reale.

## 3. Benchmark de payload ICA-B1 (pasul 5)

### 3.1 Metodă

- Bază PostgreSQL 16 locală, încărcată cu `scripts/demo/simulare.mjs --apply`: 12 gospodării, 10 loturi,
  196 de precomenzi, 1.625 de notări în jurnal.
- Apoi aceeași bază × 10 (`scripts/bench/ica-scale.mjs 10`): 120 de gospodării, 1.960 de precomenzi, 16.250 de notări.
- Serverul: `next start` (build de producție).
- Măsurătoarea: `scripts/bench/ica-payload.mjs`, 20 de cereri secvențiale pe pagină, după 2 de încălzire.
  - **HTML** = încărcarea completă; **RSC** = navigarea în aplicație;
  - **interogări** = instrucțiunile SQL din jurnalul PostgreSQL (`log_statement = all`), pe o cerere.

**Limită:** latența rețelei către bază e ≈ 0 local. Pe producție (Vercel fra1 ↔ Neon, RTT 2,3 ms după #90),
fiecare interogare secvențială adaugă ≈ 2,3 ms. INFERAT.

### 3.2 Rezultate (desktop; mobilul e identic la octet)

| Rol | Pagina | RSC KB (gz) | Interogări | p50 / p95 ms | La × 10: RSC KB · interogări · p50 |
|---|---|---|---|---|---|
| public | `/` | 67,7 (11,2) | 0 | 6 / 14 | 67,7 · 0 · 6 |
| public | `/cifre` | 34,6 (6,5) | 0 | 5 / 10 | 34,6 · 0 · 5 |
| public | `/precomanda` | 26,5 (6,1) | 8 | 15 / 46 | 26,5 · 8 · 20 |
| admin | `/admin` | 263 (17,7) | 60 | 74 / 110 | **956 · 348 · 363** |
| admin | `/admin/azi` | 32,6 (6,7) | 63 | 47 / 60 | 43 · **243 · 350** |
| admin | `/admin/loturi` | 248 (18,0) | 19 | 40 / 61 | **2.281** · 19 · 371 |
| admin | `/admin/gospodarii` | 53,8 (7,3) | 17 | 26 / 110 | 279 · 17 · 164 |
| admin | `/admin/monitorizare` | 26,9 (6,2) | 17 | 28 / 42 | 84 · 17 · 324 |
| manager-zonal | `/cont/manager` | 38,7 (6,3) | **134** | 50 / 69 | 227 · **1.304 · 895** |
| manager-zonal | `/cont/manager/comenzi` | 150 (15,3) | 29 | 34 / 62 | **1.352** · 245 · 490 |
| manager-local | `/cont/manager` | 27,9 (5,8) | 68 | 29 / 41 | 112 · 644 · 466 |
| manager-local | `/cont/manager/comenzi` | 71,1 (9,3) | 17 | 21 / 36 | 555 · 125 · 241 |
| gospodar | `/cont/gospodar` | 111 (16,1) | 25 | 30 / 53 | 111 · 25 · 39 |
| gospodar | `/cont/gospodar/jurnal` | 67,7 (8,6) | 7 | 16 / 21 | 67,7 · 7 · 20 |
| client | `/cont/client` | 18,8 (5,1) | 9 | 10 / 14 | 38,5 · 45 · 56 ¹ |

¹ Comenzile clonate la × 10 își păstrează proprietarul, deci clientul are de 10 ori mai multe comenzi. Creșterea e reală pe
comenzi proprii, nu o scurgere.

HTML-ul complet are cam de două ori volumul RSC (ex. `/admin` 536 KB, 31,9 KB gz). Tabelul complet, pe ambele
dispozitive, iese din script.

### 3.3 Ce arată

1. **Gospodarul și paginile publice scalează bine.** Payload-ul și interogările rămân constante la volum × 10. Acesta
   e deja modelul ICA: proiecții pe scope și read-model (#99).
2. **Managerul e N+1.** ≈ 11 interogări pe gospodărie, secvențial pe gospodărie (`manager/page.tsx:28`). Pe
   producție, la 120 de gospodării, asta înseamnă ≈ 1.304 × 2,3 ms ≈ **3 s doar din RTT** (INFERAT). Prima corectură
   cu efect mare: o proiecție `territoryToday(communes)` cu 3–4 interogări agregate.
3. **Adminul trimite liste integrale.** `/admin/loturi` crește liniar: 2,3 MB RSC la × 10, deci la volum național
   devine inutilizabil pe telefon. Aici e nevoie de paginare sau de proiecție compactă + detaliu la cerere (ICA:
   „mobile remote, query detaliat la cerere”).
4. **Mobilul nu are o proiecție proprie.** Serverul nu deosebește dispozitivul (nicio ramură după user-agent în
   `src/`). Telefonul primește aceleași 263 KB RSC pe `/admin`. Economia de payload promisă de ICA pe mobil e de
   construit. Plafonul se vede din rândul gospodarului: o pagină pe scope rămâne la ~5–16 KB gz.

## 4. Plan etapizat și estimări recalculate după #102

#102 a livrat deja o parte din pașii 3–4:
- rolurile `manager-local` / `manager-zonal` / `client`;
- teritoriul pe comune din IAM;
- autentificarea cu nume de utilizator.

| Pas | Conținut | Estimare (#101) | **Recalculat** |
|---|---|---|---|
| 0 | Inventar (acest document) | 0,5–1 zi | ✅ făcut |
| 5 | Benchmark ICA-B1 (acest document, scripturi reutilizabile) | 1 zi | ✅ făcut |
| 0b | **Izolarea simulării:** #103 (alocare) + scope manager pe `_temp` (§2.2) | – | 0,5 zile rămase |
| 1 | Proiecții tipizate + teste de allowlist. **Primele două:** `territoryToday` (elimină N+1, §3.3.2) și `adminLotsPage` (paginare, §3.3.3) | 2–3 zile | 2–3 zile |
| 2 | Librarian: punct unic de politică (`can(actor, action, resource)`), cu gărzile din §1.3 mutate acolo, fără schimbare de comportament; garda în paginile Admin (§2.3) | 3–5 zile | 2–4 zile (inventarul e gata) |
| 3 | Apartenențe (`membership`) + context activ pe sesiune | 3–4 zile | 3–4 zile (#102 are încă `farmSlug` / `communes` direct pe cont) |
| 4 | Manager local / zonal: sarcini, justificări, rezolvări (decizia fondatorului din 26.11) | 5–8 zile | 3–5 zile (vizualizarea e gata) |
| 6 | Proiecție compactă pentru mobil + detaliu la cerere, măsurată cu același script (ținta: ≤ 20 KB gz pe ecranul de start al fiecărui rol) | – | 2–3 zile, după 1 |

Fazele 0–2 nu aduc niciun cost de infrastructură nou.

**Ordine propusă:** 0b → 1 (N+1 manager, paginare admin) → 2 → 6 → 3 → 4.

## 5. Reproducere

```bash
# bază locală + simulare
SIMULARE_DATABASE_URL=postgres://…local… node scripts/demo/simulare.mjs --apply
# server de producție pe aceeași bază (DATABASE_URL, SESSION_SECRET), apoi:
BENCH_DATABASE_URL=… BENCH_PG_LOG=/cale/postgres.log SESSION_SECRET=… \
  node --experimental-strip-types scripts/bench/ica-payload.mjs 20
node scripts/bench/ica-scale.mjs 10   # refuză orice bază care nu e locală
```

---
_Claude Code, 28.11.2026_

---

## 6. Analiza pe niveluri (planul aprobat de fondator pe 29.11, 03:18)

Pentru fiecare nivel: ce informații îi trebuie, permisiunile, comenzile, volumul de date și eficiența interfeței.

**Cum s-a măsurat:**
- local, pe simulare × 10 (120 de gospodării, 1.960 de precomenzi), cu `scripts/bench/ica-payload.mjs`;
- curierul, cu `scripts/bench/ica-curier.mjs`: ture de benchmark cu câte 20 de colete, șterse la final;
- „după” = cu PR-urile deschise (#106, #108, #110, #112, #113).

Nimic nu a rulat pe producție. Testele care modifică date au rulat doar pe baze locale.

**Notă despre „Interogări”:** pentru curier, cifrele se referă la 20 de colete, nu la volumul × 10.

| Nivel | Informații de care are nevoie | Permisiuni (IAM, server) | Comenzi | Volum ecran de start: RSC (gz) | Interogări: înainte → după | Eficiența interfeței |
|---|---|---|---|---|---|---|
| **Gospodar** | lotul în lucru, pașii de azi, comenzile pe țarcuri, ture, documente, cheltuieli, venituri | doar gospodăria lui (`canManageFarm`) | 24 (lot, jurnal, ture, colete, documente, plăți, IBAN, MFA) + „Făcut” (#108) | 111 → 113 KB (16,6 KB gz), **constant la volum** | 25 → 25 | Bun. „Îngrijirea de azi” e acum primul bloc, cu butoane mari; textul se scrie doar la nevoie. |
| **Manager local** | gospodăriile din comună: lot, ziua, pașii făcuți, urgențe, observațiile gospodarilor | comunele lui, doar citire, lumea lui (real / simulare) | 0 (vizualizare); sarcinile și justificările sunt în pasul 4 ICA | 111,8 → **74 KB** (7,2 KB gz) | 644 → **15** | Ecran compact sortat după atenție; detaliul la cerere (#110) |
| **Manager zonal** | aceleași, pe mai multe comune | comunele lui, doar citire | 0 | 226,5 → **135,7 KB** (9,8 KB gz) | 1.304 → **15** | Ca la local; comenzile din teritoriu: 1.352 → 52 KB, pe pagini (#106) |
| **Curier** | opririle turei, adresele, PIN-ul de preluare, confirmările | sesiune per tură (token + PIN, `sessionVersion`), fără cont | 10 (preluare, start, livrare, prelungire, încheiere…) | 23,3 KB (5 KB gz) | 45 → **7** (#113) | Bun pe telefon; pagina coletului: 3 interogări |
| **Admin** | tot: cozi de decizie, comenzi, loturi, alerte, bani | tot (env + cont admin) | 33 | `/admin/azi` 225 KB; `/admin` **960 KB**; `/admin/loturi` 2,3 MB → 568 KB | `/admin` 348 → **26**; `/admin/azi` 243 → **26** (#112) | Vezi mai jos (A1–A2) |
| **AI** | (nu există în aplicație) | – | – | – | – | Propunere mai jos (AI-1) |

### Ce rămâne de îmbunătățit

- **A1. `/admin` (lista de comenzi) crește cu numărul de loturi.** Fiecare dintre cele 50 de rânduri are un `<select>` cu
  **toate** loturile (`admin/page.tsx:222`), deci volumul e rânduri × loturi. Propunere:
  - în select apar doar loturile deschise cu locuri, plus lotul curent al comenzii;
  - sau mutarea pe lot se face din detaliul comenzii.

  Câștigul estimat e de ~90% din payload la volum mare (INFERAT). Mutarea pe un lot închis se face azi tot din acest
  select, deci schimbarea cere **decizia fondatorului**.
- **A2. Admin › Loturi:** 568 KB pentru 20 de loturi, pentru că fiecare rând randează comenzile pe țarcuri, ascunse în
  `<details>`. Propunere: comenzile se încarcă la deschiderea lotului, ca detaliu la cerere, la fel ca la manager.
- **M1. Managerii nu au încă sarcini și justificări** (decizia din 26.11). E pasul 4 ICA. Observațiile din #108 sunt
  primul canal gospodar → manager.
- **C1. Curierul:** pagina turei se reîncarcă după fiecare acțiune. După #113 costă 7 interogări, constant.

### AI-1. Nivelul AI: propunere, nu implementare

AI-ul ar fi un **actor cu Corridor propriu** (#109), nu un utilizator cu toate drepturile:
- **Doar citire** din proiecții agregate:
  - pașii făcuți și ratați pe gospodărie / zi;
  - abaterile din jurnal;
  - documentele care expiră;
  - întârzierile de livrare.

  **Fără date personale ale clienților** (nume, telefon, adresă), după aceeași regulă ca la manager
  (`order.read.personal` refuzat).
- **Ieșiri:** propuneri care trec printr-un om. De exemplu: „gospodăria X a ratat 3 zile la rând pasul «stare»”, transmis
  managerului local. Fără comenzi directe în registre.
- **Măsurare:** același script, pe proiecția AI. Ținta e un rezumat zilnic sub 20 KB pentru 120 de gospodării.
- **Cost:** niciun cost nou până la decizia fondatorului privind furnizorul și bugetul.

### Ce cere decizia fondatorului

1. A1: opțiunile din selectul de lot din lista de comenzi.
2. Ordinea merge-urilor: #105 → #106 → #108 → #110; #111 → #112; independente: #113, #109, #107, #104.
3. AI-1: dacă și când intră în plan.
