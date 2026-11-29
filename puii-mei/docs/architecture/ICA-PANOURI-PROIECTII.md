# ICA: panourile persistente de proiecții („reflexia originalului”)

Evaluare cerută pe #62 (comentariul 7255683735, 29.11.2026). **Doar analiză:** fără schemă nouă, fără migrare, fără
deploy, fără cost. Implementarea începe numai după validarea fondatorului.

## 1. Ce a cerut fondatorul

Panoul e *„un strat care păstrează informațiile deja organizate și actualizate, pregătite pentru acces”*. La cerere se
poate descărca documentul original. Panoul e o reflexie permanentă a originalului.

Lanțul: **cont → rețea de canale → Librarian (verifică fiecare trecere) → panouri de proiecții → surse canonice**
(PostgreSQL + fișierele originale).

## 2. Ce există deja (as-built)

| Element ICA | As-built | Unde |
|---|---|---|
| Sursa canonică | colecțiile JSONB din `documents` (PG), cu indexuri pe expresii | `src/server/db/*` |
| Originalele | stocare de obiecte separată; panourile țin doar metadate | `src/server/files/*` |
| Acces separat la original | ruta `/fisiere/[id]` verifică `canViewDocument` la fiecare descărcare | `src/app/fisiere/[id]/route.ts` |
| Panou persistent | `read-models/cifre`: un document precalculat, recalculat cel mult o dată la 5 min în fundal, cu lease (un singur calculator) | `src/server/metrics-read-model.ts` |
| Outbox tranzacțional | mesajele se scriu în aceeași tranzacție cu modificarea; se trimit după commit | `src/server/outbox*.ts` |
| Tranzacție pe mai multe documente | `store.atomic()` + `afterCommit()` | `src/server/db/store.ts` |
| Reconciliere | registrul de locuri se reconciliază cu precomenzile la fiecare operație | `src/server/seats-core.ts` |
| Comenzi prin servicii de domeniu | acțiunile de server (`auditedAction`) → repository-uri; UI-ul nu scrie în proiecții | `src/app/**/actions.ts` |
| Proiecții pe cerere | `farmerDayBatch`, `careToday`, `territorySignals`: calculate la fiecare cerere, în loturi (fără N+1) | `src/server/*`, `src/lib/ica/*` |

**Concluzie:** modelul e deja pe jumătate construit. Lipsesc trei lucruri, explicate la §4: semnul de prospețime
afișat, reconstruirea verificată și tombstone-urile.

## 3. Cifrele de azi (benchmark ICA-B1, după #110–#114)

| Pagina | Înainte | Acum | Ce înseamnă |
|---|---|---|---|
| `/cont/manager` (zonal, × 10) | 1.304 interogări | 15 | proiecția pe cerere în loturi ajunge |
| `/admin` (× 10) | 348 interogări, 960 KB | 26 interogări, 278 KB | idem |
| `/admin/loturi` (× 10) | 2,3 MB | 61 KB | paginare + detaliu la cerere |
| `/cifre` | — | 0 interogări de calcul (O(1)) | panou persistent, deja în producție |

La scara actuală (zeci de gospodării), **proiecțiile calculate pe loc sunt rapide**: zeci de ms, interogări constante
la volum. Un panou persistent pe fiecare pagină ar adăuga, deocamdată, mai multă complexitate decât câștig (invalidare,
reconstruire, a doua scriere la fiecare comandă).

## 4. Propunerea: consistența pe tip de informație

| Tip | Exemple | Consistență | Mecanism | Panou persistent? |
|---|---|---|---|---|
| **A. Decizii critice** | locuri pe lot, confirmarea avansului, plăți, transferuri, stoc la mutare | **tare**: citire din sursa canonică, în tranzacție | `store.transact` / `atomic`; **nicio decizie nu se ia pe o proiecție** | nu |
| **B. Acces** | roluri, apartenențe, revocare, cine vede un document | **imediată**, la fiecare cerere | Librarian `decide()` pe server; nu se precalculează pe utilizator | nu (🔒) |
| **C. Panouri operaționale** | ziua gospodarului, îngrijirea de azi, teritoriul managerului, semnale | **la citire** acum; **tranzacțional** când trece pragul (§6) | proiecție **pe gospodărie**, actualizată în aceeași tranzacție cu comanda (`atomic`) | doar la prag |
| **D. Rapoarte și agregate** | cifre publice, KPI admin, ROI investitor, rapoarte zonale | **eventuală**, cu prospețime afișată | instantaneu + recalcul în fundal (modelul `/cifre`) sau outbox → recalcul | da |
| **E. Originale** | facturi, contracte, procese-verbale, poze | — (nu se copiază) | panoul ține doar metadate; descărcarea trece prin `/fisiere/[id]` | doar metadate |

**Regulile care fac reflexia sigură:**

1. **Granularitate pe resursă, filtru la citire.** Panoul se ține pe gospodărie / lot / comună, nu pe utilizator.
   Librarian filtrează rândurile la fiecare cerere. O revocare are efect imediat, fără să atingă proiecția (ICA-R2), și
   nu se dublează date pe fiecare cont (ICA-R1).
2. **Prospețime vizibilă (watermark).** Fiecare panou are `computedAt` și `sourceVersion`, adică cea mai recentă
   modificare a surselor citite. UI-ul arată „actualizat acum 3 min”. Pentru tipul D, peste un prag panoul e marcat
   „în recalculare”.
3. **Reconstruire din sursă.** Proiecția = o funcție pură peste sursa canonică, aceeași folosită la calculul pe loc
   (ca `companyMetrics`). Se poate reface oricând, iar un cron de reconciliere compară proiecția cu recalculul și
   raportează diferențele.
4. **Tombstone-uri.** Ce se anulează sau se șterge lasă în proiecție o marcă `{ id, removedAt }`, ca un recalcul
   întârziat să nu readucă rândul. Mărcile se curăță după reconciliere.
5. **Fără stare de business în reflexie.** Proiecția nu e niciodată sursa unei comenzi. Comenzile trec prin serviciile
   de domeniu, iar test static: nicio acțiune de server nu scrie în `read-models/*` direct, doar prin funcția de
   proiecție.
6. **Originalul se autorizează separat.** Dreptul de a vedea cifra din panou nu dă dreptul de a descărca documentul
   (regula fondatorului din v4: documentul îl vede doar cine l-a încărcat, plus destinatarii expliciți, dacă se aprobă).

## 5. Cost

- **Stocare:** ~2–5 KB pe gospodărie per panou. La 1.000 de gospodării, sub 5 MB. Intră în planul gratuit Neon (0,5 GB).
- **Scrieri:** tipul C tranzacțional adaugă o scriere pe comandă (bifă, mutare, confirmare): neglijabil la volumul
  actual. Tipul D: un recalcul la câteva minute, doar când cineva citește (ca la `/cifre`).
- **Calcul:** reconcilierea zilnică = un recalcul complet pe zi. Rulează în GitHub Actions sau în cronul Vercel existent.
- **Cost estimat acum: 0 lei.** De reverificat în benchmark la scară (× 50), înainte de orice plan plătit.

## 6. Benchmark ICA-B2 (propus, pe copie izolată)

Scopul e să decidem cu cifre **când** un panou operațional (tipul C) trebuie să devină persistent.

- **Pragul propus:** p95 > 300 ms, sau > 30 de interogări pe pagină, sau payload mobil > 30 KB gz.
- **Scenarii:** volum × 10 și × 50 (gospodării, loturi, bife), pe aceeași bază locală ca ICA-B1.
- **Pagini:** `/cont/manager` (zonal), `/admin/azi`, `/cont/gospodar`, raportul investitorului.
- **Variante comparate:** (a) calcul pe loc (as-built); (b) proiecție persistentă pe gospodărie, actualizată în
  tranzacție.
- **Măsurători:** latența la citire, latența la scriere (costul celei de-a doua scrieri), interogări, payload, timpul
  reconstruirii complete.
- **Teste de corectitudine:** revocare în timpul unui panou vechi → acces refuzat imediat; anulare → tombstone, fără
  rând reapărut; reconstruirea = recalculul la octet.

Prototipul (b) stă doar pe ramura de benchmark, fără migrare și fără deploy.

## 7. Recomandare

1. **Acum:** păstrăm proiecțiile pe cerere (A, B, C) și panoul `/cifre` (D). Adăugăm doar ce costă puțin și ajută
   oricum: **watermark-ul afișat** pe panourile D și **testul static** „nimeni nu scrie direct în `read-models`”.
2. **Primul panou persistent nou**, după decizia fondatorului: **raportul investitorului / ROI pe gospodărie** (tipul D),
   pentru că agregă pe toată istoria lotului și crește cu timpul.
3. **Tipul C devine persistent** doar unde ICA-B2 arată depășirea pragului.

**Decizia fondatorului (29.11, 14:25):** *„nu aș zice o copie separată, mergem înainte”*. Pasul (1) e implementat în
**#122**. ICA-B2 pe copie separată **nu se face**; pragul de la §6 se urmărește pe paginile reale, iar un panou de tip C
devine persistent abia când o pagină îl depășește.
