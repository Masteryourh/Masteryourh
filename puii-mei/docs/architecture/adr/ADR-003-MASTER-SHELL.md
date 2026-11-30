# ADR-003 — Consola MASTER: shell, navigare, registru de pagini, design tokens

- **Stare:** propus (PR MASTER/A01), 29.11.2026
- **Context:** mandatul fondatorului transmis de ChatGPT în #62 / #131: MASTER/ICA–VAMA, ordinea A01 → A07 → A19 →
  Interface Builder → M03/M04 → M05/M06 → M07–M09 → rest. Machetele din #131 sunt referințe vizuale, nu date reale.

## Decizie

1. **Rută separată `/master`** (în afara grupurilor `(site)` și `(panou)`), doar pentru admin (`requireUser(["admin"])`
   în layout). Fiecare pagină și acțiune își face în continuare propria verificare pe server; shell-ul nu dă acces.
2. **Navigarea se generează din registrul VAMA** (`src/lib/ica/vama/pages.ts`): 16 module M01–M16, 150 de pagini,
   plus VAMA și Interface Builder. Nu există o a doua listă de pagini de ținut sincronizată.
   - Breadcrumbs permanente: `MASTER / modul / pagină`.
   - Ruta paginii: `/master/<modul>/<pagina>`; A01 este `/master`.
   - Pagină neconstruită = fișa ei din registru (rute as-built, mufe, sursă lipsă, „de decis”), fără date inventate.
3. **Design tokens scoped** în `src/app/master/master.css` sub clasa `.master` (tema „dark blue glass” a machetelor):
   nu ating site-ul public sau panourile de rol. Focus vizibil, `prefers-reduced-motion`, progresul arcurilor are și
   etichetă text (zile rămase), nu doar culoare.
4. **Date demo marcate**: paginile pe date demo afișează insigna „DATE DEMO”; datele sunt deterministe
   (`demoA01(seed)`), fără citiri din producție până la aprobarea mufelor VAMA.
5. **Mobil:** bara laterală devine selector de modul; paginile modulului sunt bandă orizontală derulabilă; fără
   depășire orizontală la 390 px (test E2E).

## A01 — Harta operațională

- Straturi (12): gospodării, loturi, destinații, arce comandă–lot, manageri locali/regionali, curieri, furnizori, zone,
  alerte, heatmap cerere/capacitate. Straturile fără sursă (curieri, furnizori, heatmap-uri) sunt vizibile dar
  dezactivate, cu explicația „fără sursă (VAMA: mufă lipsă)”.
- Arce: culoare după progresul ciclului în 5 trepte (verde → roșu = termen apropiat, nu alertă) + eticheta zilelor.
- Fără centre de procesare: operațiunile au loc în gospodărie.
- Filtre sezon / județ; panou lateral la selecție; sarcini, următoarele livrări, alerte, linie de timp.

## Consecințe

- Panoul admin clasic (`/admin`) rămâne neschimbat; MASTER îl înlocuiește treptat, modul cu modul.
- Trecerea A01 pe date reale cere: mufele V01/V02/V05 aprobate și sursele pentru straturile dezactivate.
- Interface Builder va compune pagini doar din componente înregistrate, legate la mufe VAMA aprobate.

## A07 Financiar și A19 VAMA (adăugate în același PR)

- **A07** (`/master/m02/a07`), date demo: fiecare decont trece prin motorul real `settleDelivery` (economia v2):
  companie 3 lei/kg, manager local 1 leu/kg, rambursare 3–10 lei/kg plafonată la sold. Fără comision procentual.
  Costul real pe kg se ia pe carcasa comercializabilă, la cântărire. KPI, cash flow pe 12 luni, decontări pe lot,
  tranzacții cu filtru, căutare și export CSV.
- **A19** (`/master/m02/a19`): panoul de conectare V01–V18 → elementele paginii, din registrul VAMA. Linia punctată
  marchează o priză fără sursă. Matricea de operațiuni se editează doar ca ciornă locală. Operațiile incompatibile
  cu tipul prizei sunt blocate. „Publică versiunea” rămâne inactiv până la aprobarea publicării versionate.

## Modulele M03–M16 și Interface Builder (30.11.2026)

- **Biblioteca de widgeturi** (`src/components/master/widgets.tsx`): KPI, sarcini cu „Făcut” (și puncte de bifat),
  tabel cu file și selecție, bare, linie, donut, pipeline, calendar lunar, Gantt, hartă România, coadă de aprobări,
  acțiuni rapide, progres, ramă de telefon. Interacțiunile sunt locale: nu scriu pe server.
- **Paginile Home M03–M16** după machetele #131, pe date demo:
  - pe ramă de telefon: Manager local, Gospodar, Client, Curier, Asistent;
  - pe desktop: Investitor, Aprovizionare, Contabilitate, Calitate, Agenți AI, Manager regional;
  - temă luminoasă: Client, Customer Care, Marketing, Juridic.
- **Corecțiile din README-ul machetelor:**
  - cost pe kg pe carcasa comercializabilă;
  - calendarul regional arată loturi de pui (60 zile + 14 refacere), nu culturi;
  - vară / iarnă, fără lot mixt;
  - investitorul are un echipament de gospodărie, nu o linie de procesare;
  - acțiunile sensibile din Customer Care se execută doar cu mandat;
  - prețurile furnizorilor sunt orientative.
- **Interface Builder** (`/master/builder`):
  - bibliotecă de 10 widgeturi, adăugare prin tragere sau apăsare;
  - grilă de 12 coloane, previzualizare desktop / mobil;
  - proprietăți: titlu, dimensiuni, priză VAMA, operațiune, domeniu;
  - validare: priza are sursă, e compatibilă cu widgetul și cu operațiunea, iar o priză ne-publică nu ajunge pe domeniul public;
  - anulare / refacere; ciorna se salvează în browser;
  - „Publică după validare” rămâne inactiv până la aprobarea fondatorului.

## Design unitar pe toate paginile (30.11.2026, cerere fondator 00:31)

- **Toate cele 150 de pagini din registru** au același design:
  - antet cu cod, titlu, DATE DEMO și stare;
  - indicatori;
  - un widget pentru fiecare mufă: tabel cu file, fișă, documente, acțiuni, cronologie, grafic;
  - sub fiecare widget, priza VAMA folosită.
  Datele demo sunt deterministe (`src/lib/master/demo-data.ts`).
- **Documentele demo** sunt actele fictive din `docs/demo-acte` (marcate DEMO), copiate în `public/master/acte`. Se deschid
  din paginile ale căror prize sunt potrivite (financiar, investiții, calitate, logistică, documente etc.).
- **Comutatorul PC / Telefon** din antetul MASTER e salvat în browser:
  - pe PC, modulele mobile au layout de PC (file sus, două coloane);
  - pe Telefon, orice pagină intră într-o ramă de telefon, iar modulele mobile au bară de navigare jos.
- **Machetele de referință** (`public/master/machete`, inclusiv 20–22 din #135) se văd cu butonul „Machetă”, pe
  fiecare modul și pagină (de ex. Q02/Q03 → controale, A07 → financiar). Sunt ilustrative.
- **Audit General** (`/master/audit`, macheta 22) e acces transversal, doar citire:
  - filtre și categorii;
  - detalii înainte / după, cu datele personale redactate;
  - flux corelat;
  - export inactiv.
  Datele sunt demo; în producție sursa este `public.audit_events`.
- **Panourile reale** (admin, gospodar, manager, investitor, client):
  - tema întunecată a panourilor folosește paleta MASTER (navy, sticlă, accent cian);
  - panourile pornesc implicit în această temă, iar alegerea salvată a utilizatorului (soare / lună) se respectă;
  - site-ul public nu se schimbă.

## Panourile reale după machete și Project Control (30.11.2026, cerere fondator 01:00)

- **Componente comune „Mobile Remote”** (`src/components/panel/Remote.tsx`): antet de rol („PUII MEI · Administrator de gospodării · rol”), indicatori, ciclul lotului (vară / iarnă, ziua din ciclu, zile rămase, bară verde → roșu), acțiuni rapide (legături reale), etapele comenzii.
- **Aplicate pe date reale:**
  - Gospodar (`/cont/gospodar`, macheta 06): antet, ciclul lotului curent, acțiuni rapide spre jurnal / documente / etichete / livrări / legislație;
  - Manager local / zonal (`/cont/manager`, macheta 05): antet „Astăzi”, 4 indicatori (gospodării, loturi, sarcini, alerte), sarcinile prioritare cu „Deschide”, acțiuni rapide;
  - Investitor (`/cont/investitor`, macheta 09): portofoliu (capital, principal recuperat, sold, remunerație conform contract), progresul recuperării, „Estimare, nu garanție”;
  - Client (`/comanda/[token]`, macheta 07): rezumatul comenzii (tipul, pui, ziua din ciclu, 5 etape) — valoarea finală după cântărire;
  - Curier (`/livrare/[token]`, macheta 08): încărcate / livrate / kg și următoarea oprire;
  - Admin și „Comenzile mele” (client): antetul de brand; legătura spre consola MASTER.
- **Project Control** (`/master/control`, T07, macheta 24) e calculat doar din inventarul verificabil (registrul VAMA) și din deciziile aprobate:
  - porțile L01–L08 rămân „nedefinit” fără dovadă;
  - T001–T014 sunt neexecutate;
  - nimic nu e marcat „validat”.
- **Simulation Center** (`/master/simulare`, T01–T05): doar planul aprobat; implementarea vine într-un PR separat, pe o bază izolată.

## Checkpoint E01–E10 și Simulation Center (30.11.2026, „Consultă și continuă”, 02:01)

- **Motor economic configurabil** (`src/lib/economics.ts`):
  - scenariile Economic / Echilibrat / Referință, plus personalizat; toate tarifele sunt în lei/kg și se pot edita;
  - economia unui ciclu pe referința istorică (11.988 lei brut, subtotal 6.031,24, principal 1.198,80, disponibil 4.757,96 — NU profit), cu lista costurilor necunoscute;
  - pragul de rentabilitate, convenția anuală (2.083,63 kg / gospodărie / an), logistica pe kg;
  - sume în bani, cu teste.
- **Piața de finanțare E06 Rev.02** (`src/lib/funding.ts`):
  - suma reală (deviz − aport) și rezervări cu expirare, idempotente;
  - fără suprafinanțare; delistare la 100% confirmat;
  - finanțat → implementare → verificare → activat (activarea cere verificarea);
  - principal distribuit proporțional, plafonat la sold (999 / 599,40 / 399,60).
  Colectarea reală de fonduri rămâne blocată.
- **Limita de 80 km rutieri** (`src/lib/distance-rule.ts`): eligibil / peste limită / fără rută; fără rută nu se confirmă automat.
- **În MASTER:**
  - Financial Balance Engine în A07;
  - piața de finanțare în M07;
  - Simulation Center (macheta 23): fixture determinist (10 × 3 × 40), ceas virtual (+1 / +7 / salt / reset doar DEMO cu confirmare), circuitul T001–T014 cu rezultat așteptat și observat calculat la execuție, reconciliere, cronologie, excepții X01–X09;
  - T012 (fiscal) rămâne blocat până la reguli validate profesional;
  - simularea rulează în browser, izolată, fără bază de date, plăți sau notificări.
- **Project Control:** L02 și F03 trec la „testare”; restul porților rămân „nedefinit” fără dovadă.
