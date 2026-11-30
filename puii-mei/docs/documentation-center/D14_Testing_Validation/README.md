# PUII MEI — D14 Testing Validation

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## MASTER Simulation Center — Virtual Pilot (decizie fondator 30.11.2026)
Suprafață transversală separată de cele 150 pagini, acces MASTER. Scop: verificare integrată a fluxurilor și deciziilor de business într-un mediu DEMO izolat, fără date/persoane/plăți reale. Nu este simulator biologic și nu certifică bunăstarea, conformitatea sau profitabilitatea reală.
### T01 Configurație sintetică
1 MASTER, 1 admin, 1 manager regional, 1 manager local, 10 gospodării × 3 unități × 40 pui = 1200 efectiv ilustrativ, 2 asistenți, 2 curieri, 3 investitori, 1 contabil, 1 inspector intern, 1 medic veterinar (toate identități fictive); roluri suplimentare sintetice dacă necesare. Referințe economice versionate, fără presupuneri sezoniere neconfirmate. Fixture determinist cu seed, coduri DEMO și fără date reale.
### T02 Ceas și scenarii
Ceas virtual injectat în fluxurile demo, distinct de ceasul real și audit timestamp; +1 zi, +7 zile, salt înainte la dată, pauză, reset exclusiv demo cu confirmare și revizuire domeniu. Înapoi prin snapshot/replay autorizat, nu rescriere istoric producție. Durata creșterii orientativ 70 zile, onboarding/finanțare înainte de ciclu; nu comprima biologic timpul în calendarul real. Evenimente sintetice și interacțiuni prin aceleași contracte de domeniu, fără efecte externe. Reproductibilitate, ID rulare și seed, rezultate așteptate/observate separate.
### T03 Circuit
Integrare → investiție → verificare/activare → precomandă în limită 80 km → lot/jurnal → controale → cântărire carcasă → livrare acceptată → decontare lei/kg → fiscalitate și transfer net simulate → audit. Reconciliază principal, remunerații, costuri, taxe, disponibil și transfer, fără dublare; facturi, documente și rezultate fictive clar etichetate.
### T04 Excepții
Teste de business sintetice: pierderi peste estimare, întârziere aprovizionare, suspendare, document expirat, anulare, greutate diferită, livrare parțială, rambursare întreruptă, distanță peste 80 km, sincronizare eșuată. Verifică refuzul accesului în afara rolului/domeniului prin teste de autorizare defensive, fără exploatare. Verifică lipsa rută, kg zero, duplicare eveniment, plafon sold, corecții auditate. Rezultate trecute/eșuate doar după execuție verificabilă; demo mockup nu dovedește test trecut.
### T05 Design și gărzi
Machetă 23-simulation-center.jpg: banner DEMO IZOLAT, ceas, selector scenarii, cronologie, indicatori, tabel rezultate, reconciliere. Meniul real păstrează cele 16 module și accesurile transversale MASTER; macheta nu schimbă numerotarea. Separare prin mediu/DB, credențiale, storage, cozi și integrări externe dezactivate sau simulate; nu copia producția sau PII în demo. Reset nu poate viza producția; validare server-side, autorizare explicită, audit și confirmare. Nu conecta plăți, notificări reale sau furnizori reali. Claude livrează în PR separat: inventar as-built, design/test plan, fixture, ceas virtual, fluxuri, rapoarte și capturi. Fără migrare/deploy neaprobată.


## T06 Scenarii de testare și acceptanță — aprobat 30.11.2026
Mediu sintetic izolat. T001 înregistrare teren; T002 verificare/investiție; T003 activare condiționată; T004 precomandă rezervă capacitate; T005 limită 80 km rutieri; T006 aprovizionare/recepție/cost; T007 jurnal zilnic; T008 programare/control/rezultat/documente; T009 cântărire carcasă; T010 kg efectiv livrate; T011 decont lei/kg; T012 obligații fiscale pe reguli validate și date simulate; T013 transfer net simulat reconciliat; T014 audit corelat integral. Pentru fiecare: ID cerință, fixture/seed, precondiții, rezultat așteptat, rezultat observat, dovadă și status. Scenariile negative de business și testarea autorizării defensive conform T04.
Financiar: costuri/kg, tarife, principal/remunerație, încasări/plăți, taxe, profit contabil și disponibil net distincte; nicio diferență neexplicată. Interfețe: toate 150 pagini, date, butoane, filtre, navigare, mufe, roluri, responsive, actualizare și audit. Infrastructură: integritate ICA, autorizare VAMA, Builder versionare, proceduri, audit, izolare DEMO, backup/restaurare izolată, performanță progresivă. Nu declara test trecut fără execuție și dovadă.
Porți de lansare: L01 funcții implementate/verificate; L02 circuit virtual validat; L03 reconciliere financiară; L04 verificare securitate/protecție date; L05 validare juridică/fiscală/veterinară profesională; L06 pilot fizic autorizat; L07 evaluare economică pilot; L08 aprobare extindere. Nu confunda procentul de redactare cu maturitatea sau aprobarea lansării.

## Conturi DEMO
Cerere transmisă PR62; identități sintetice separate, login pe rol, fluxuri comune, reset izolat. Verifică rută, rol, acces, interacțiuni, audit și responsive. Nu considera conturile create până la confirmare. Rezultat test: ID, versiune, precondiție, rezultat așteptat/real, dovadă, status.

## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
- Specificație transversală: [D19](../D19_Commercial_Architecture/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.

## Circuitul-pilot (30.11.2026)
`e2e/scenarii/circuit-pilot.spec.ts` — circuitul complet prin canalele reale, din conturile responsabile (D03
`CIRCUIT_PILOT.md`). Rulează separat (`SCENARII=1`), la finalul CI, și manual pe site-ul live (workflow „Circuit-pilot
(live)”). Local: 1 test, ~2,5 min, trecut (cu și fără golirea bazei).
