# PUII MEI — D07 · Matricea de gap M00–M16 / UI01–UI18 (30.11.2026)

Răspuns la checkpointul fondatorului din 30.11, 14:46 (conversație paralelă). Contextul a fost recuperat parțial:
**UI01–UI18 nu există în repo**, iar M00–M16 sunt mapate pe modulele VAMA (M01–M16) plus MASTER (M00). Unde lipsește
specificația, starea este „spec lipsă”, nu „lipsă de cod”. Nimic de mai jos nu a fost implementat pe baza unei presupuneri.

Surse: registrul VAMA `src/lib/ica/vama/pages.ts` (150 de pagini), `docs/architecture/VAMA-MATRICE.md` (generat),
D05 (manuale), D08 `AS_BUILT_Rute_si_pagini.md` (generat).

## 1. Module M00–M16 (din registrul VAMA, după #145)

| Modul | Rol as-built | Pagini | as-built | parțial | lipsă | Cod (intrare) |
|---|---|---:|---:|---:|---:|---|
| M00 MASTER | admin (`/master`) | — | consolă, audit, proveniență, demo, docs, builder, simulare | — | strategie/permisiuni ca modul separat | `src/app/master/**`, ADR-003 |
| M01 Website public | public | 10 | 9 | 1 | 0 | `src/app/(site)/**` |
| M02 Administrator | admin | 20 | 3 | 13 | 4 | `src/app/(panou)/admin/**` |
| M03 Manager local | manager-local | 11 | 2 | 2 | 7 | `src/app/(panou)/cont/manager/**` |
| M04 Gospodar | gospodar | 11 | 7 | 3 | 1 | `src/app/(panou)/cont/gospodar/**` |
| M05 Client | client | 8 | 4 | 3 | 1 | `src/app/(panou)/cont/client`, `/comanda/[token]` |
| M06 Curier | cod tură + PIN | 7 | 3 | 2 | 2 | `src/app/(site)/livrare/**` |
| M07 Investitor | investitor | 8 | 3 | 1 | 4 | `src/app/(panou)/cont/investitor` |
| M08 Asistent | — | 7 | 0 | 0 | 7 | doar MASTER (date demo) |
| M09 Aprovizionare | — | 9 | 0 | 0 | 9 | doar MASTER |
| M10 Contabilitate | — | 10 | 0 | 0 | 10 | doar MASTER |
| M11 Calitate | — | 8 | 0 | 1 | 7 | `/admin/calitate` (parțial) |
| M12 Agenți AI | — | 8 | 0 | 0 | 8 | doar MASTER |
| M13 Manager regional | manager-zonal (aprox.) | 9 | 0 | 3 | 6 | `/cont/manager` |
| M14 Customer Care | — | 7 | 0 | 1 | 6 | `/evaluare/[token]` (parțial) |
| M15 Marketing | — | 8 | 0 | 1 | 7 | doar MASTER |
| M16 Juridic | — | 9 | 0 | 1 | 8 | `/legislatie` (parțial) |

Totaluri M01–M16: 150 pagini, 31 as-built, 32 parțial, 87 lipsă. Prize fără sursă în baza de date: 35.

## 2. Cerințele noi din checkpoint

| Cerință | Stare | Referință cod / observație |
|---|---|---|
| MASTER distinct de Administrator (strategie / permisiuni / reguli vs operațiuni) | **parțial** | `/master` separat de `/admin` (ADR-003, `MasterShell.tsx`); permisiunile se citesc în VAMA, dar nu se editează încă din MASTER. |
| Meniu MASTER pe categorii, în stânga | **as-built** | `src/components/master/MasterShell.tsx` |
| Ferestre deschise vertical, în dreapta | **lipsă** | spec lipsă (comportament, câte ferestre, persistență) |
| Page Assistant per pagină | **lipsă** | spec lipsă; D13 descrie agenții doar la nivel de principiu |
| MASTER AI permanent | **lipsă** | spec lipsă (model, date accesibile, aprobări, cost) |
| Workspace Manager | **lipsă** | spec lipsă |
| Daily Task Monitor | **parțial** | `/admin/azi`, „Azi” gospodar (`/cont/gospodar`), `/cont/manager`; fără sarcini cu „Făcut” (priză V11.002 fără sursă) |
| Triple QR + Dual Photo Confirmation | **parțial** | QR pe colet după cântărire (`src/server/delivery.ts`, `LabelSheet.tsx`), fotografii la predare (`/livrare`); „triple” și „dual” nedefinite → spec lipsă |
| Digital Order Passport | **parțial** | `/comanda/[token]`, `/trasabilitate/[cod]`, contract (`/comanda/[token]/contract`); formatul „passport” nedefinit |
| Public Project Dashboard (metricile proiectului, nu contabilitatea) | **parțial** | `/cifre` (cifre publice, V15.001); dashboard-ul complet al proiectului lipsește |
| RO / EN exclusiv | **lipsă** | site doar RO; fără i18n |
| DEMO cu bani virtuali și checkpointuri reutilizabile | **parțial** | DEMO = flag pe aceeași bază (`src/server/demo-env.ts`), reset, golire; fără bani virtuali separați și fără instantanee reutilizabile |
| UI01–UI18 (standarde) | **spec lipsă** | nu există în repo; standardele aplicate azi: `docs/architecture/design-references`, D09 |

## 3. Reconciliere ICA / VAMA
- ICA (turnul de date, `src/lib/ica/turn/spec.ts`) e sursa unică pentru tabele; VAMA (`src/lib/ica/vama`) mapează paginile
  pe prize. Cele 35 de prize fără sursă înseamnă tabele de creat, cu migrare aprobată.
- Cerințele noi (§2) nu au încă prize VAMA. După ce vine specificația, se adaugă întâi prizele (cu sursă sau marcate
  LIPSĂ), apoi paginile. Nu se publică widgeturi fără sursă.

## 4. Conflictul DEMO: aceeași bază vs separare strictă (#143)
**Azi (as-built):** DEMO e un flag (`settings` › `mediu-demo`) pe **aceeași bază Neon** cu producția. Conturile DEMO sunt
marcate. Cât timp e activ, nu pleacă e-mailuri sau SMS-uri (`deliverEmail` / `deliverSms`). Toate datele sunt fictive
(decizia fondatorului, 30.11, 11:25). Izolarea e deci **logică, nu fizică**: aceleași tabele, aceleași chei.

**Propunere, fără ștergeri și fără migrare a producției:**
1. **Ramură Neon pentru DEMO** (copy-on-write, instantanee gratuite) + un deployment Vercel separat (ex. `demo.puiimei.ro`)
   cu propriul `DATABASE_URL`. Producția nu se atinge. Checkpointurile reutilizabile = ramuri / instantanee Neon.
2. **Bani virtuali**: în ramura DEMO nu există integrări de plată reale; sumele sunt marcate `virtual` în interfață.
3. Până la decizie, rămâne regula actuală: totul e fictiv, la lansare se golește și se oprește DEMO.

**Decizie necesară de la fondator:** ramura separată acum, sau la lansare? Cine o creează: fondatorul, în Neon și Vercel
(credențialele nu trec prin chat)?

## 5. Ce cer înainte de implementare
Textul exact pentru UI01–UI18; specificația pentru: ferestrele verticale, Page Assistant, MASTER AI, Workspace Manager,
Daily Task Monitor (ce e o sarcină), Triple QR / Dual Photo (care sunt cele 3 coduri și cele 2 fotografii),
Digital Order Passport (câmpuri), Public Project Dashboard (ce metrici sunt publice), RO/EN (ce pagini).
