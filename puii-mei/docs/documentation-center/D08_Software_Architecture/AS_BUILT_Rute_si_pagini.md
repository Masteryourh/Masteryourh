# D08 — Rutele aplicației pe module (as-built, registrul VAMA)

> Generat din cod (`npm run docs:as-built`). Nu se editează manual; un test verifică să fie la zi.

Starea fiecărei pagini: **as-built** = ecran real în aplicație; **parțial** = există o parte; **lipsă** = doar în MASTER (date demo). Consola MASTER: `/master` (doar admin), pagina unei mufe: `/master/<modul>/<pagină>`.

## M01 Website public

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| W01 | Home | as-built | `/` | V05.004, V15.001 |
| W02 | Produse (pui de vară / iarnă) | parțial | `/precomanda` | V04.012, V05.005, V05.004 |
| W03 | Cum funcționează | as-built | `/cum-functioneaza` | V05.005 |
| W04 | Gospodării și zone | as-built | `/gospodarii`, `/gospodarii/[slug]` | V03.010, V15.004, V13.002, V02.001 |
| W05 | Configurare comandă | as-built | `/precomanda` | V05.005, V05.004 |
| W06 | Checkout | as-built | `/precomanda` | V05.010 |
| W07 | Confirmare și urmărire | as-built | `/comanda`, `/comanda/[token]`, `/trasabilitate`, `/trasabilitate/[cod]` | V05.002, V04.003 |
| W08 | Despre și parteneriat | as-built | `/despre-noi`, `/devino-partener`, `/in-curand` | V03.007 |
| W09 | Ajutor și contact | as-built | `/contact` | V05.009 |
| W10 | Legal și confidențialitate | as-built | `/confidentialitate`, `/legislatie` | V12.005 |

## M02 Administrator (Central Command)

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| A01 | Home / Operational Map | parțial | `/admin`, `/admin/azi`, `/admin/monitorizare` | V02.004, V15.002, V06.001, V04.011 |
| A02 | Producție | parțial | `/admin/loturi` | V04.010, V04.002, V04.004, V04.005, V06.002 |
| A03 | Gospodării | parțial | `/admin/gospodarii`, `/admin/gospodarii/[slug]`, `/admin/gospodarii/[slug]/regim`, `/admin/parteneri` | V03.001, V03.002, V03.003, V04.009, V03.004, V03.006, V03.008 |
| A04 | Loturi | as-built | `/admin/loturi`, `/admin/loturi/[cod]/decont` | V04.001, V04.007, V04.006, V06.007, V04.012 |
| A05 | Comenzi | parțial | `/admin`, `/admin/comenzi/[number]`, `/admin/comenzi/[number]/contract` | V05.001, V05.003, V06.006, V13.006, V05.013 |
| A06 | Clienți (CRM) | lipsă | — | V05.006, V05.007 |
| A07 | Financiar | parțial | `/admin/loturi/[cod]/decont` | V06.007, V06.008, V06.005, V06.009, V06.014, V06.010 |
| A08 | Investiții | parțial | `/admin/investitii`, `/admin/investitii/[id]` | V07.001, V07.002, V07.003, V07.005, V13.003 |
| A09 | Aprovizionare | lipsă | — | V08.001, V08.002, V08.005, V08.007 |
| A10 | Procesare în gospodărie | parțial | `/admin/loturi/[cod]/decont` | V09.001, V09.002, V09.003 |
| A11 | Logistică | as-built | `/admin/livrari`, `/admin/livrari/[id]`, `/admin/livrari/etichete`, `/admin/zone` | V10.001, V10.002, V10.004, V02.001, V10.008 |
| A12 | Manageri | parțial | `/admin/utilizatori` | V11.001, V02.002, V06.004 |
| A13 | Resurse umane | parțial | `/admin/utilizatori` | V01.001, V01.002, V11.005 |
| A14 | Calitate | parțial | `/admin/calitate` | V12.002, V12.001, V12.004 |
| A15 | Documente | as-built | `/admin/documente`, `/admin/gospodarii/[slug]/documente` | V13.001, V13.002, V13.005 |
| A16 | Analiză | parțial | `/cifre` | V15.002, V15.001, V15.003 |
| A17 | Simulator | lipsă | — | V07.006, V06.009 |
| A18 | Agenți AI | lipsă | — | V16.001, V16.003 |
| A19 | VAMA | parțial | `/admin/setari/acces` | V18.001, V18.004, V18.003 |
| A20 | Setări și diagnostic | parțial | `/admin/diagnostic`, `/admin/preturi`, `/admin/legislatie`, `/admin/mesaje`, `/admin/interes` | V17.002, V17.003, V17.001, V05.005, V06.009, V17.005, V17.006 |

## M03 Manager local

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| ML01 | Astăzi | as-built | `/cont/manager` | V04.008, V04.011 |
| ML02 | Gospodării și integrare | parțial | `/cont/manager/gospodarii/[slug]`, `/cont/manager/cereri` | V03.001, V03.009, V03.003, V13.001 |
| ML03 | Loturi | parțial | `/cont/manager/gospodarii/[slug]` | V04.001, V04.014, V04.007 |
| ML04 | Comenzi | as-built | `/cont/manager/comenzi` | V05.001 |
| ML05 | Aprovizionare | lipsă | — | V08.001, V08.005 |
| ML06 | Sacrificare și cântărire | lipsă | — | V09.001, V04.006 |
| ML07 | Livrări | lipsă | — | V10.001, V10.002 |
| ML08 | Sarcini și asistenți | lipsă | — | V11.002, V11.003 |
| ML09 | Financiar și remunerații | lipsă | — | V06.004 |
| ML10 | Documente și calitate | lipsă | — | V13.002, V12.002 |
| ML11 | Rapoarte și setări | lipsă | — | V15.002, V01.003 |

## M04 Gospodar

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| G01 | Astăzi / Home | as-built | `/cont/gospodar` | V04.008, V04.001, V14.002 |
| G02 | Gospodăria mea | as-built | `/cont/gospodar` | V03.002, V03.004, V03.006 |
| G03 | Loturi | as-built | `/cont/gospodar` | V04.001, V04.009, V04.012 |
| G04 | Jurnal zilnic | as-built | `/cont/gospodar/jurnal` | V04.007, V04.013, V04.004 |
| G05 | Aprovizionare și stocuri | lipsă | — | V08.006, V08.005 |
| G06 | Comenzi | as-built | `/cont/gospodar` | V05.001, V06.006 |
| G07 | Sacrificare și cântărire | parțial | `/cont/gospodar` | V09.004, V09.003, V09.002 |
| G08 | Predare și livrări | as-built | `/cont/gospodar`, `/cont/gospodar/ture/[id]`, `/cont/gospodar/etichete` | V10.001, V10.002, V10.006 |
| G09 | Financiar și investiții | parțial | `/cont/gospodar/documente` | V06.005, V06.007, V07.002 |
| G10 | Documente, calitate și comunicare | as-built | `/cont/gospodar/documente`, `/cont/gospodar/legislatie` | V13.001, V12.005, V14.001 |
| G11 | Rapoarte și setări | parțial | `/cont/gospodar/securitate` | V01.004, V01.003 |

## M05 Client

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| C01 | Acasă / Comanda mea | as-built | `/cont/client`, `/comanda/[token]` | V05.002 |
| C02 | Comenzile mele | as-built | `/cont/client` | V05.002, V05.013 |
| C03 | Urmărire creștere și trasabilitate | as-built | `/cont/client/crestere`, `/cont/client/crestere/tarc/[lot]/[pen]`, `/cont/client/crestere/gospodarie/[slug]`, `/comanda/[token]`, `/trasabilitate/[cod]` | V04.003, V13.002 |
| C04 | Plăți și documente | parțial | `/cont/client/contract`, `/comanda/[token]/contract` | V06.006, V13.006, V13.006 |
| C05 | Livrare | as-built | `/livrare/[token]`, `/confirmare/[token]` | V10.002, V10.005 |
| C06 | Ajutor și reclamații | parțial | `/contact`, `/evaluare/[token]` | V05.012, V05.014 |
| C07 | Notificări | lipsă | — | V14.001 |
| C08 | Profil și setări | parțial | `/cont` | V01.003 |

## M06 Curier

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| CU01 | Astăzi / Home | parțial | `/livrare/c/[token]` | V10.001 |
| CU02 | Preluări | as-built | `/livrare/c/[token]` | V10.005, V10.007 |
| CU03 | Traseu și navigare | as-built | `/livrare/c/[token]` | V10.004 |
| CU04 | Livrări | as-built | `/livrare/c/[token]` | V10.005, V10.002 |
| CU05 | Incidente și conformitate | parțial | `/livrare/c/[token]` | V10.003 |
| CU06 | Financiar și istoric | lipsă | — | V06.015 |
| CU07 | Profil și setări | lipsă | — | V01.003 |

## M07 Investitor

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| I01 | Home / Portofoliu | as-built | `/cont/investitor` | V07.001, V04.003 |
| I02 | Oportunități de finanțare | lipsă | — | V07.004 |
| I03 | Investițiile mele | as-built | `/cont/investitor/[id]` | V07.001, V06.005 |
| I04 | Rambursări și remunerație | lipsă | — | V07.003, V07.002 |
| I05 | Simulator investițional | lipsă | — | V07.006 |
| I06 | Documente și contracte | as-built | `/cont/investitor/[id]` | V13.003 |
| I07 | Rapoarte și notificări | lipsă | — | V14.001 |
| I08 | Profil și setări | parțial | `/cont` | V01.003 |

## M08 Asistent operațional local

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| AS01 | Astăzi | lipsă | — | V11.002 |
| AS02 | Calendar și disponibilitate | lipsă | — | V11.005 |
| AS03 | Sprijin procesare | lipsă | — | V09.005 |
| AS04 | Cântărire și ambalare | lipsă | — | V09.003 |
| AS05 | Predare și sprijin livrare | lipsă | — | V10.002 |
| AS06 | Remunerație și istoric | lipsă | — | V06.015 |
| AS07 | Profil și suport | lipsă | — | V01.003 |

## M09 Aprovizionare

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| AP01 | Home | lipsă | — | V08.001, V08.005 |
| AP02 | Necesar | lipsă | — | V08.001 |
| AP03 | Furnizori | lipsă | — | V08.002 |
| AP04 | Catalog | lipsă | — | V08.003 |
| AP05 | Oferte și achiziții | lipsă | — | V08.004 |
| AP06 | Stocuri și distribuție | lipsă | — | V08.005 |
| AP07 | Recepții și diferențe | lipsă | — | V08.006 |
| AP08 | Analiză și rapoarte | lipsă | — | V15.002 |
| AP09 | Sarcini și setări | lipsă | — | V11.002 |

## M10 Contabilitate

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| CT01 | Home | lipsă | — | V06.008 |
| CT02 | Entități și mandate | lipsă | — | V13.007 |
| CT03 | Documente contabile | lipsă | — | V06.011, V06.005 |
| CT04 | Tranzacții și reconciliere | lipsă | — | V06.010 |
| CT05 | Costuri lot | lipsă | — | V06.002 |
| CT06 | Decontări | lipsă | — | V06.007, V06.014 |
| CT07 | Investiții | lipsă | — | V07.002 |
| CT08 | Fiscalitate și raportare | lipsă | — | V06.012 |
| CT09 | Închidere perioadă | lipsă | — | V06.013 |
| CT10 | Setări și audit | lipsă | — | V17.001 |

## M11 Calitate și conformitate

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| Q01 | Home | parțial | `/admin/calitate` | V12.002 |
| Q02 | Calendar inspecții | lipsă | — | V12.001 |
| Q03 | Verificare în teren | lipsă | — | V12.001 |
| Q04 | Registru conformitate | lipsă | — | V12.004 |
| Q05 | Incidente și remediere | lipsă | — | V12.002 |
| Q06 | Restricții și trasabilitate | lipsă | — | V12.003 |
| Q07 | Documente | lipsă | — | V13.001 |
| Q08 | Rapoarte și setări | lipsă | — | V15.002 |

## M12 Agenți AI

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| AI01 | Home | lipsă | — | V16.001 |
| AI02 | Catalog agenți | lipsă | — | V16.001, V01.005 |
| AI03 | Mufe și politici | lipsă | — | V18.003 |
| AI04 | Sarcini | lipsă | — | V16.002 |
| AI05 | Recomandări | lipsă | — | V16.003 |
| AI06 | Coordonare | lipsă | — | V16.002 |
| AI07 | Evaluare și costuri | lipsă | — | V16.004 |
| AI08 | Audit și control | lipsă | — | V16.004, V17.001 |

## M13 Manager regional

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| R01 | Home | parțial | `/cont/manager` | V04.008, V04.011 |
| R02 | Manageri locali | lipsă | — | V11.001 |
| R03 | Gospodării și extindere | parțial | `/cont/manager/gospodarii/[slug]` | V03.001, V03.003 |
| R04 | Producție și comercial | parțial | `/cont/manager/comenzi` | V04.001, V05.001 |
| R05 | Aprovizionare și logistică | lipsă | — | V08.001, V10.001 |
| R06 | Calitate și incidente | lipsă | — | V12.002 |
| R07 | Sarcini și echipă | lipsă | — | V11.002 |
| R08 | Financiar și remunerație | lipsă | — | V06.015 |
| R09 | Rapoarte și setări | lipsă | — | V15.002 |

## M14 Customer Care

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| CC01 | Home | lipsă | — | V05.012 |
| CC02 | Inbox și conversații | parțial | `/admin/mesaje` | V05.009, V14.003 |
| CC03 | Fișă client / comandă | lipsă | — | V05.001 |
| CC04 | Modificări și reclamații | lipsă | — | V05.012 |
| CC05 | Anulări și rambursări | lipsă | — | V05.013 |
| CC06 | Bază de cunoștințe | lipsă | — | V12.005 |
| CC07 | Performanță și setări | lipsă | — | V15.002 |

## M15 Marketing și dezvoltare

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| MK01 | Home | lipsă | — | V15.002 |
| MK02 | Hartă cerere / ofertă | lipsă | — | V02.004 |
| MK03 | Campanii | lipsă | — | V05.011 |
| MK04 | Conținut și produse | lipsă | — | V04.012 |
| MK05 | Clienți și recomandări | parțial | `/admin/interes` | V05.008 |
| MK06 | Dezvoltare rețea | lipsă | — | V03.007 |
| MK07 | Analiză comercială | lipsă | — | V15.002 |
| MK08 | Bugete și setări | lipsă | — | V15.003 |

## M16 Juridic și contracte

| Pagină | Titlu | Stare | Rute reale | Mufe VAMA |
|---|---|---|---|---|
| J01 | Home | lipsă | — | V13.006 |
| J02 | Registru contracte | lipsă | — | V13.006 |
| J03 | Mandate | lipsă | — | V13.007 |
| J04 | Șabloane și documente | lipsă | — | V13.008 |
| J05 | Flux contractare | lipsă | — | V13.006 |
| J06 | Obligații și termene | lipsă | — | V13.005 |
| J07 | Incidente și litigii | lipsă | — | V13.001 |
| J08 | Conformitate și rapoarte | parțial | `/admin/legislatie` | V12.005 |
| J09 | Setări și audit | lipsă | — | V17.001 |
