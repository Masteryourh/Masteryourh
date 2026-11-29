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
