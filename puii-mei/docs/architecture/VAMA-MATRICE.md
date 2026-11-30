# VAMA: inventar as-built, catalogul prizelor și matricea celor 150 de pagini

**Versiune:** 2026-11-29.1. **Generat** din `src/lib/ica/vama/{sockets,pages}.ts` cu `scripts/vama/matrice.mjs`; nu se editează de mână.

**Sursa:** specificația MASTER-ICA-VAMA-INTERFACES.md, increment 153 (#131); mandatul ChatGPT pentru Claude.

Mufele de mai jos sunt **șabloane pe rol**: punctul de pornire pentru Interface Builder, nu granturi. Accesul efectiv îl decide serverul (Librarian, gărzi de pagină / rută), cu implicit refuz.

**Operațiuni:** V vizualizare · I introducere · M modificare · D descărcare · E export · A aprobare · X executare.

## 1. Inventar: cât din specificație există azi

| Modul | Rol (as-built) | Pagini | as-built | parțial | lipsă |
|---|---|---:|---:|---:|---:|
| M01 Website public | public (fără cont) | 10 | 9 | 1 | 0 |
| M02 Administrator (Central Command) | admin | 20 | 3 | 13 | 4 |
| M03 Manager local | manager-local | 11 | 2 | 2 | 7 |
| M04 Gospodar | gospodar | 11 | 7 | 3 | 1 |
| M05 Client | client (+ acces cu cod de comandă) | 8 | 4 | 3 | 1 |
| M06 Curier | fără cont: cod de tură + PIN | 7 | 3 | 2 | 2 |
| M07 Investitor | investitor | 8 | 3 | 1 | 4 |
| M08 Asistent operațional local | **lipsă** | 7 | 0 | 0 | 7 |
| M09 Aprovizionare | **lipsă** | 9 | 0 | 0 | 9 |
| M10 Contabilitate | **lipsă** | 10 | 0 | 0 | 10 |
| M11 Calitate și conformitate | **lipsă** | 8 | 0 | 1 | 7 |
| M12 Agenți AI | **lipsă** | 8 | 0 | 0 | 8 |
| M13 Manager regional | manager-zonal (aproximativ) | 9 | 0 | 3 | 6 |
| M14 Customer Care | **lipsă** | 7 | 0 | 1 | 6 |
| M15 Marketing și dezvoltare | **lipsă** | 8 | 0 | 1 | 7 |
| M16 Juridic și contracte | **lipsă** | 9 | 0 | 1 | 8 |
| **Total** | | **150** | **31** | **32** | **87** |

**Prize:** 129 în total; 94 au sursă as-built în turn, iar **35 au SURSĂ LIPSĂ**. Acestea sunt definite de specificație, dar nu au încă date: nu se inventează.

## 2. Catalogul prizelor

### V01 Identitate

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V01.001 | Utilizatori | COLLECTION | `identitate.users` | personal | 1 |
| V01.002 | Roluri și apartenențe _(un rol pe cont as-built; multi-rol = pasul 3 ICA)_ | DATA | `identitate.users`, `identitate.entity_links` | intern | 1 |
| V01.003 | Profilul propriu | DATA | `identitate.users` | personal | 6 |
| V01.004 | Autentificare, sesiune, MFA | ACTION | `identitate.users` | sensibil | 1 |
| V01.005 | Identități agenți AI | COLLECTION | **LIPSĂ** | intern | 1 |

### V02 Teritoriu

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V02.001 | Zone de livrare | COLLECTION | `logistica.zones` | public | 2 |
| V02.002 | Teritoriul managerului (comune) _(as-built: users.communes)_ | DATA | `identitate.users` | intern | 1 |
| V02.003 | Regiuni _(as-built: doar comune; regiunea = de definit)_ | COLLECTION | **LIPSĂ** | intern | 0 |
| V02.004 | Hartă operațională agregată | ANALYSIS | `productie.farm_profiles`, `productie.lots`, `comert.preorders`, `logistica.zones` | intern | 2 |

### V03 Gospodării

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V03.001 | Registrul gospodăriilor | COLLECTION | `productie.farm_profiles`, `identitate.entities` | intern | 3 |
| V03.002 | Fișa gospodăriei | DATA | `productie.farm_profiles` | intern | 2 |
| V03.003 | Stadiul de onboarding (înregistrată → activă) _(as-built: regim (standing) + active; cele 7 stadii din A03 lipsesc)_ | DATA | `productie.farm_governance` | intern | 3 |
| V03.004 | Suprafața și dovada terenului | DATA | `productie.land` | intern | 2 |
| V03.005 | Capacitatea (țarcuri, locuri) | METRIC | `productie.land`, `productie.seat_ledgers` | intern | 0 |
| V03.006 | Contul Producător Local | DATA | `financiar.company_accounts` | financiar | 2 |
| V03.007 | Cereri de parteneriat (gospodari) | COLLECTION | `identitate.farm_applications` | personal | 2 |
| V03.008 | Activare / suspendare comercială | ACTION | `productie.farm_governance`, `productie.farm_profiles` | intern | 1 |
| V03.010 | Proiecția publică a gospodăriilor (fișa de pe site) | COLLECTION | `productie.farm_profiles` | public | 1 |
| V03.009 | Înregistrare gospodărie în teren _(as-built: gospodăria o creează adminul; A03 cere managerul local, din teren)_ | ACTION | **LIPSĂ** | intern | 1 |

### V04 Producție

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V04.001 | Loturi active | COLLECTION | `productie.lots` | intern | 5 |
| V04.002 | Efectiv actual | METRIC | `productie.lots`, `productie.growth_entries` | intern | 1 |
| V04.003 | Zi de creștere | METRIC | `productie.lots` | public | 3 |
| V04.004 | Mortalitate | METRIC | `productie.growth_entries` | intern | 2 |
| V04.005 | Consum furaje _(as-built: din cheltuieli (lei); consumul în kg nu e jurnalizat)_ | METRIC | `financiar.expenses` | intern | 1 |
| V04.006 | Greutate carcasă (cântărirea lotului) | DATA | `productie.weighings` | intern | 2 |
| V04.007 | Jurnal zilnic | COLLECTION | `productie.growth_entries`, `productie.photos` | intern | 3 |
| V04.008 | Îngrijirea de azi (pași bifați) | COLLECTION | `productie.care_checks` | intern | 3 |
| V04.009 | Țarcuri și porniri | DATA | `productie.lots` | intern | 2 |
| V04.010 | Calendar producție | ANALYSIS | `productie.lots` | intern | 1 |
| V04.011 | Semnale (pași lipsă, zile fără bife) | ANALYSIS | `productie.care_checks`, `productie.growth_entries` | intern | 3 |
| V04.012 | Tip lot vară / iarnă | DATA | `productie.lots` | public | 4 |
| V04.013 | Fotografii | DOCUMENT | `productie.photos` | intern | 1 |
| V04.014 | Planifică / deschide lot | ACTION | `productie.lots` | intern | 1 |

### V05 Comercial

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V05.001 | Precomenzi | COLLECTION | `comert.preorders` | personal | 5 |
| V05.002 | Comanda proprie | DATA | `comert.preorders` | personal | 3 |
| V05.003 | Alocare pe lot | ACTION | `comert.preorders`, `productie.seat_ledgers` | intern | 1 |
| V05.004 | Locuri / kg disponibile | METRIC | `productie.seat_ledgers`, `productie.lots` | public | 3 |
| V05.005 | Prețul fix al sezonului | DATA | `control.settings` | public | 4 |
| V05.006 | Clienți (CRM) _(as-built: derivat din comenzi; fără tabel CRM propriu)_ | COLLECTION | `comert.preorders`, `identitate.users` | personal | 1 |
| V05.007 | Recenzii | METRIC | `logistica.parcels` | public | 1 |
| V05.008 | Interes și înscrieri | COLLECTION | `comert.interest_signups` | personal | 1 |
| V05.009 | Mesaje de contact | COLLECTION | `comert.contact_messages` | personal | 2 |
| V05.010 | Checkout (plasează comanda) | ACTION | `comert.preorders` | personal | 1 |
| V05.011 | Campanii | COLLECTION | **LIPSĂ** | intern | 1 |
| V05.012 | Solicitări și reclamații (Customer Care) _(as-built: doar răspunsurile la confirmarea livrării)_ | COLLECTION | **LIPSĂ** | personal | 3 |
| V05.013 | Anulare / modificare comandă | ACTION | `comert.preorders` | personal | 3 |
| V05.014 | Evaluează livrarea (recenzie) | ACTION | `logistica.parcels` | personal | 1 |

### V06 Financiar

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V06.001 | Venit realizat | METRIC | `financiar.settlements` | financiar | 1 |
| V06.002 | Cost real / kg | METRIC | `productie.weighings`, `financiar.expenses` | financiar | 2 |
| V06.003 | Remunerație companie (3 lei/kg) | METRIC | `financiar.settlements` | financiar | 0 |
| V06.004 | Remunerație manager local (1 leu/kg) | METRIC | `financiar.settlements` | financiar | 2 |
| V06.005 | Registrul gospodăriei (cheltuieli / venituri) | COLLECTION | `financiar.expenses` | financiar | 4 |
| V06.006 | Avansul (pui + furaj) | DATA | `comert.preorders` | financiar | 3 |
| V06.007 | Decontări (linii pe colet) | COLLECTION | `financiar.settlements` | financiar | 4 |
| V06.008 | Reconcilierea lotului | ANALYSIS | `financiar.settlements`, `productie.weighings`, `financiar.expenses` | financiar | 2 |
| V06.009 | Tarife versionate lei/kg _(as-built în cod; tabelul financiar.tariffs lipsește)_ | DATA | `cod:economy-v2.TARIFFS_V2` | financiar | 3 |
| V06.010 | Plăți și tranzacții bancare | COLLECTION | **LIPSĂ** | financiar | 2 |
| V06.011 | Facturi | DOCUMENT | `documente.documents` | financiar | 1 |
| V06.012 | Fiscalitate și declarații | COLLECTION | **LIPSĂ** | financiar | 1 |
| V06.013 | Închidere perioadă | ACTION | **LIPSĂ** | financiar | 1 |
| V06.014 | Decontează livrările acceptate | ACTION | `financiar.settlements` | financiar | 2 |
| V06.015 | Remunerații alte roluri (regional, asistent, procesare) _(tarife nestabilite (ADR-002))_ | METRIC | **LIPSĂ** | financiar | 3 |

### V07 Investiții

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V07.001 | Investiții | COLLECTION | `financiar.investments` | financiar | 3 |
| V07.002 | Plan de finanțare și sold | DATA | `financiar.funding_plans` | financiar | 4 |
| V07.003 | Rambursări | METRIC | `financiar.settlements` | financiar | 2 |
| V07.004 | Oportunități de finanțare / cereri investitori | COLLECTION | `identitate.investor_applications` | personal | 1 |
| V07.005 | Deviz și oferte | COLLECTION | **LIPSĂ** | financiar | 1 |
| V07.006 | Simulator economic / investițional | ANALYSIS | `cod:economy-v2` | intern | 2 |

### V08 Aprovizionare

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V08.001 | Necesar 7 / 14 / 30 zile _(derivabil din loturi; nemodelat)_ | ANALYSIS | **LIPSĂ** | intern | 5 |
| V08.002 | Furnizori | COLLECTION | **LIPSĂ** | intern | 2 |
| V08.003 | Catalog articole | COLLECTION | **LIPSĂ** | intern | 1 |
| V08.004 | Oferte și achiziții | COLLECTION | **LIPSĂ** | financiar | 1 |
| V08.005 | Stocuri și distribuție | COLLECTION | **LIPSĂ** | intern | 5 |
| V08.006 | Recepții _(as-built: cheltuiala confirmată cu document)_ | COLLECTION | `financiar.expenses`, `documente.documents` | financiar | 2 |
| V08.007 | Prețuri pui de o zi / furaj (gospodărie) | DATA | `financiar.company_accounts` | financiar | 1 |

### V09 Procesare în gospodărie

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V09.001 | Programare sacrificare | COLLECTION | **LIPSĂ** | intern | 2 |
| V09.002 | Cântărirea lotului | ACTION | `productie.weighings` | intern | 2 |
| V09.003 | Cântărirea coletului | DATA | `logistica.parcels` | intern | 3 |
| V09.004 | Etichetă / QR (după cântărire) | ACTION | `logistica.parcels` | intern | 1 |
| V09.005 | Checklist procesare | COLLECTION | **LIPSĂ** | sensibil | 1 |

### V10 Logistică

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V10.001 | Ture | COLLECTION | `logistica.tours` | intern | 5 |
| V10.002 | Colete | COLLECTION | `logistica.parcels` | personal | 6 |
| V10.003 | Evenimente tură | EVENT | `logistica.tour_events` | intern | 1 |
| V10.004 | Traseu | ANALYSIS | `logistica.tours`, `logistica.parcels` | personal | 2 |
| V10.005 | Confirmare predare / primire | ACTION | `logistica.parcels` | personal | 3 |
| V10.006 | Acces curier (cod tură, PIN) | ACTION | `logistica.tours` | sensibil | 1 |
| V10.007 | Temperatură și dovezi (lanț frigorific) | DATA | `logistica.parcels`, `productie.photos` | intern | 1 |
| V10.008 | Setări livrare | DATA | `control.delivery_settings` | intern | 1 |
| V10.009 | Poziția curierului _(as-built: doar coordonate la încărcare / predare)_ | DATA | **LIPSĂ** | sensibil | 0 |

### V11 Personal

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V11.001 | Manageri și teritorii | COLLECTION | `identitate.users` | personal | 2 |
| V11.002 | Sarcini _(as-built: notificări (outbox), nu sarcini cu „Făcut”)_ | COLLECTION | **LIPSĂ** | intern | 4 |
| V11.003 | Asistenți operaționali | COLLECTION | **LIPSĂ** | personal | 1 |
| V11.004 | Remunerația personalului | METRIC | `financiar.settlements` | financiar | 0 |
| V11.005 | Contracte, instruiri, disponibilitate | COLLECTION | **LIPSĂ** | personal | 2 |

### V12 Calitate

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V12.001 | Inspecții | COLLECTION | **LIPSĂ** | sensibil | 3 |
| V12.002 | Incidente și neconformități _(as-built: răspunsurile clientului la primire)_ | COLLECTION | `logistica.parcels` | sensibil | 5 |
| V12.003 | Restricții lot | ACTION | **LIPSĂ** | sensibil | 1 |
| V12.004 | Regimul gospodăriei (sancțiuni, suspendare) | DATA | `productie.farm_governance` | intern | 2 |
| V12.005 | Legislație și surse | COLLECTION | `control.legal_sources` | public | 4 |

### V13 Documente

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V13.001 | Documentele gospodăriei | DOCUMENT | `documente.documents`, `documente.files` | financiar | 5 |
| V13.002 | Documente afișate public (aviz, DSV) | DOCUMENT | `documente.documents`, `documente.files` | public | 4 |
| V13.003 | Actele investiției | DOCUMENT | `documente.documents`, `documente.files` | financiar | 2 |
| V13.004 | Originalul (descărcare) | DOCUMENT | `documente.files` | sensibil | 0 |
| V13.005 | Expirări și remindere | EVENT | `documente.doc_reminders` | intern | 2 |
| V13.006 | Contractul comenzii | DOCUMENT | `comert.preorders` | personal | 5 |
| V13.007 | Mandate | DOCUMENT | **LIPSĂ** | sensibil | 2 |
| V13.008 | Șabloane contracte | DOCUMENT | **LIPSĂ** | intern | 1 |

### V14 Comunicare

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V14.001 | Notificări | EVENT | `control.outbox` | personal | 3 |
| V14.002 | Rezumatul zilnic al gospodarului | EVENT | `control.digest_log` | intern | 1 |
| V14.003 | Mesagerie internă | COLLECTION | **LIPSĂ** | personal | 1 |
| V14.004 | Trimite e-mail / SMS | ACTION | `control.outbox` | personal | 0 |

### V15 Analiză

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V15.001 | Cifre publice | METRIC | `proiectii.read_models` | public | 2 |
| V15.002 | Indicatori operaționali (KPI) | METRIC | `productie.lots`, `comert.preorders`, `logistica.parcels` | intern | 9 |
| V15.003 | Rapoarte și preseturi salvate | COLLECTION | **LIPSĂ** | intern | 2 |
| V15.004 | Fișa publică a gospodăriei (cifre) | METRIC | `comert.preorders`, `logistica.parcels` | public | 1 |

### V16 AI

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V16.001 | Agenți | COLLECTION | **LIPSĂ** | intern | 3 |
| V16.002 | Sarcini agenți | COLLECTION | **LIPSĂ** | intern | 2 |
| V16.003 | Recomandări și aprobări | COLLECTION | **LIPSĂ** | intern | 2 |
| V16.004 | Jurnal AI și costuri | EVENT | **LIPSĂ** | intern | 2 |

### V17 Sistem

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V17.001 | Audit | EVENT | `public.audit_events` | sensibil | 4 |
| V17.002 | Diagnostic (latență, regiuni) | METRIC | `calcul:diagnostic` | intern | 1 |
| V17.003 | Raportul turnului ICA | DATA | `control.settings` | intern | 1 |
| V17.004 | Limitări de rată | DATA | `control.rate_limits` | intern | 0 |
| V17.005 | Backup și restaurare _(as-built: script restore-check; fără status în aplicație)_ | DATA | **LIPSĂ** | sensibil | 1 |
| V17.006 | Integrări (Neon, Vercel, GitHub) _(as-built: workflow infra-verificari, nu în aplicație)_ | DATA | **LIPSĂ** | sensibil | 1 |

### V18 Interfețe

| ID | Priză | Tip | Sursă ICA | Clasificare | Folosită în |
|---|---|---|---|---|---:|
| V18.001 | Catalogul porturilor (centrala) | DATA | `cod:ica/ports` | intern | 1 |
| V18.002 | Configurația interfețelor publicată (Interface Builder) | DATA | **LIPSĂ** | intern | 0 |
| V18.003 | Versiunile configurației de acces (VAMA) | DATA | **LIPSĂ** | intern | 2 |
| V18.004 | Previzualizare „Vezi ca…” | ACTION | `cod:ica/ports` | intern | 1 |

## 3. Matricea: pagină → element → priză → operațiuni → domeniu

### M01 Website public (rol: public; as-built: public (fără cont))

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **W01** Home | as-built | `/` | prezentare + CTA | V05.004 | V | public |
|  |  |  | cifre | V15.001 | V | public |
| **W02** Produse (pui de vară / iarnă) | parțial | `/precomanda` | tip produs | V04.012 | V | public |
|  |  |  | preț/kg | V05.005 | V | public |
|  |  |  | disponibilitate | V05.004 | V | public |
| **W03** Cum funcționează | as-built | `/cum-functioneaza` | pași și FAQ | V05.005 | V | public |
| **W04** Gospodării și zone | as-built | `/gospodarii` `/gospodarii/[slug]` | hartă / listă | V03.010 | V | public |
|  |  |  | cifrele fișei | V15.004 | V | public |
|  |  |  | documente afișate | V13.002 | VD | public |
|  |  |  | zone | V02.001 | V | public |
| **W05** Configurare comandă | as-built | `/precomanda` | cantitate, zonă, estimare | V05.005 | V | public |
|  |  |  | capacitate (server) | V05.004 | V | public |
| **W06** Checkout | as-built | `/precomanda` | plasează comanda | V05.010 | X | public |
| **W07** Confirmare și urmărire | as-built | `/comanda` `/comanda/[token]` `/trasabilitate` `/trasabilitate/[cod]` | comanda mea (cod secret) | V05.002 | V | propriu |
|  |  |  | trasabilitate lot | V04.003 | V | public |
| **W08** Despre și parteneriat | as-built | `/despre-noi` `/devino-partener` `/in-curand` | formular interes gospodărie | V03.007 | I | public |
| **W09** Ajutor și contact | as-built | `/contact` | formular contact | V05.009 | I | public |
| **W10** Legal și confidențialitate | as-built | `/confidentialitate` `/legislatie` | surse legislative | V12.005 | V | public |

### M02 Administrator (Central Command) (rol: admin; as-built: admin)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **A01** Home / Operational Map | parțial | `/admin` `/admin/azi` `/admin/monitorizare` | hartă + 12 straturi | V02.004 | V | toate |
|  |  |  | indicatori rețea / producție / comercial | V15.002 | VE | toate |
|  |  |  | indicatori financiari | V06.001 | V | toate |
|  |  |  | alerte | V04.011 | V | toate |
| **A02** Producție | parțial | `/admin/loturi` | calendar cicluri | V04.010 | VE | toate |
|  |  |  | efectiv, mortalitate | V04.002 | V | toate |
|  |  |  | mortalitate | V04.004 | V | toate |
|  |  |  | consum furaje | V04.005 | V | toate |
|  |  |  | cost real/kg | V06.002 | V | toate |
| **A03** Gospodării | parțial | `/admin/gospodarii` `/admin/gospodarii/[slug]` `/admin/gospodarii/[slug]/regim` `/admin/parteneri` | registru | V03.001 | VIME | toate |
|  |  |  | fișă | V03.002 | VM | toate |
|  |  |  | stadiu onboarding | V03.003 | VM | toate |
|  |  |  | teren | V04.009 | V | toate |
|  |  |  | suprafață (confirmare) | V03.004 | VM | toate |
|  |  |  | cont Producător Local | V03.006 | VM | toate |
|  |  |  | activare / suspendare | V03.008 | XA | toate |
| **A04** Loturi | as-built | `/admin/loturi` `/admin/loturi/[cod]/decont` | registru loturi | V04.001 | VIME | toate |
|  |  |  | jurnal | V04.007 | V | toate |
|  |  |  | cântărire carcasă | V04.006 | VI | toate |
|  |  |  | decontări | V06.007 | V | toate |
|  |  |  | tip vară/iarnă | V04.012 | VM | toate |
| **A05** Comenzi | parțial | `/admin` `/admin/comenzi/[number]` `/admin/comenzi/[number]/contract` | registru precomenzi | V05.001 | VME | toate |
|  |  |  | alocare | V05.003 | X | toate |
|  |  |  | avans | V06.006 | VA | toate |
|  |  |  | contract | V13.006 | VD | toate |
|  |  |  | anulare | V05.013 | X | toate |
| **A06** Clienți (CRM) | lipsă |  | registru clienți | V05.006 | VE | toate |
|  |  |  | recenzii | V05.007 | V | toate |
| **A07** Financiar | parțial | `/admin/loturi/[cod]/decont` | decontări | V06.007 | VE | toate |
|  |  |  | reconciliere | V06.008 | VE | toate |
|  |  |  | registre gospodării | V06.005 | VE | toate |
|  |  |  | tarife | V06.009 | V | toate |
|  |  |  | decontează | V06.014 | X | toate |
|  |  |  | plăți bancare | V06.010 ⚠️ | V | toate |
| **A08** Investiții | parțial | `/admin/investitii` `/admin/investitii/[id]` | portofoliu | V07.001 | VIME | toate |
|  |  |  | plan și sold | V07.002 | VM | toate |
|  |  |  | rambursări | V07.003 | V | toate |
|  |  |  | deviz și oferte | V07.005 ⚠️ | V | toate |
|  |  |  | acte | V13.003 | VID | toate |
| **A09** Aprovizionare | lipsă |  | necesar | V08.001 ⚠️ | VE | toate |
|  |  |  | furnizori | V08.002 ⚠️ | VIM | toate |
|  |  |  | stocuri | V08.005 ⚠️ | V | toate |
|  |  |  | prețuri pui / furaj | V08.007 | VM | toate |
| **A10** Procesare în gospodărie | parțial | `/admin/loturi/[cod]/decont` | programări | V09.001 ⚠️ | V | toate |
|  |  |  | cântărire lot | V09.002 | X | toate |
|  |  |  | cântărire colete | V09.003 | VM | toate |
| **A11** Logistică | as-built | `/admin/livrari` `/admin/livrari/[id]` `/admin/livrari/etichete` `/admin/zone` | ture | V10.001 | VME | toate |
|  |  |  | colete | V10.002 | V | toate |
|  |  |  | traseu | V10.004 | V | toate |
|  |  |  | zone | V02.001 | VIM | toate |
|  |  |  | setări livrare | V10.008 | VM | toate |
| **A12** Manageri | parțial | `/admin/utilizatori` | manageri și teritorii | V11.001 | VIM | toate |
|  |  |  | teritoriu | V02.002 | VM | toate |
|  |  |  | remunerație | V06.004 | V | toate |
| **A13** Resurse umane | parțial | `/admin/utilizatori` | utilizatori și roluri | V01.001 | VIM | toate |
|  |  |  | roluri | V01.002 | VM | toate |
|  |  |  | contracte / instruiri | V11.005 ⚠️ | V | toate |
| **A14** Calitate | parțial | `/admin/calitate` | incidente la primire | V12.002 | V | toate |
|  |  |  | inspecții | V12.001 ⚠️ | V | toate |
|  |  |  | regim gospodării | V12.004 | VM | toate |
| **A15** Documente | as-built | `/admin/documente` `/admin/gospodarii/[slug]/documente` | arhivă | V13.001 | VIDEA | toate |
|  |  |  | afișare publică | V13.002 | A | toate |
|  |  |  | expirări | V13.005 | V | toate |
| **A16** Analiză | parțial | `/cifre` | indicatori | V15.002 | VE | toate |
|  |  |  | cifre publice | V15.001 | V | toate |
|  |  |  | rapoarte salvate | V15.003 ⚠️ | VIE | toate |
| **A17** Simulator | lipsă |  | simulator lei/kg | V07.006 | VXE | toate |
|  |  |  | tarife | V06.009 | V | toate |
| **A18** Agenți AI | lipsă |  | agenți | V16.001 ⚠️ | VIM | toate |
|  |  |  | recomandări | V16.003 ⚠️ | VA | toate |
| **A19** VAMA | parțial | `/admin/setari/acces` | catalog porturi | V18.001 | V | toate |
|  |  |  | previzualizare | V18.004 | X | toate |
|  |  |  | versiuni configurație | V18.003 ⚠️ | VIA | toate |
| **A20** Setări și diagnostic | parțial | `/admin/diagnostic` `/admin/preturi` `/admin/legislatie` `/admin/mesaje` `/admin/interes` | diagnostic | V17.002 | V | toate |
|  |  |  | raport turn | V17.003 | V | toate |
|  |  |  | audit | V17.001 | VE | toate |
|  |  |  | prețul sezonului | V05.005 | VM | toate |
|  |  |  | tarife | V06.009 | V | toate |
|  |  |  | backup | V17.005 ⚠️ | V | toate |
|  |  |  | integrări | V17.006 ⚠️ | V | toate |

### M03 Manager local (rol: manager-local; as-built: manager-local)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **ML01** Astăzi | as-built | `/cont/manager` | ziua gospodarilor | V04.008 | V | teritoriu |
|  |  |  | semnale | V04.011 | V | teritoriu |
| **ML02** Gospodării și integrare | parțial | `/cont/manager/gospodarii/[slug]` `/cont/manager/cereri` | gospodăriile mele | V03.001 | V | teritoriu |
|  |  |  | înregistrare în teren | V03.009 ⚠️ | X | teritoriu |
|  |  |  | stadiu | V03.003 | VM | teritoriu |
|  |  |  | documente onboarding | V13.001 | I | teritoriu |
| **ML03** Loturi | parțial | `/cont/manager/gospodarii/[slug]` | loturi | V04.001 | V | teritoriu |
|  |  |  | planifică lot | V04.014 | X | teritoriu |
|  |  |  | jurnal | V04.007 | V | teritoriu |
| **ML04** Comenzi | as-built | `/cont/manager/comenzi` | comenzi (telefon mascat) | V05.001 | V | teritoriu |
| **ML05** Aprovizionare | lipsă |  | necesar | V08.001 ⚠️ | V | teritoriu |
|  |  |  | distribuție | V08.005 ⚠️ | VM | teritoriu |
| **ML06** Sacrificare și cântărire | lipsă |  | programare | V09.001 ⚠️ | VIM | teritoriu |
|  |  |  | cântărire lot | V04.006 | V | teritoriu |
| **ML07** Livrări | lipsă |  | ture | V10.001 | V | teritoriu |
|  |  |  | colete | V10.002 | V | teritoriu |
| **ML08** Sarcini și asistenți | lipsă |  | sarcini | V11.002 ⚠️ | VIM | teritoriu |
|  |  |  | asistenți | V11.003 ⚠️ | V | teritoriu |
| **ML09** Financiar și remunerații | lipsă |  | remunerația mea (1 leu/kg) | V06.004 | V | propriu |
| **ML10** Documente și calitate | lipsă |  | documente afișate | V13.002 | VD | teritoriu |
|  |  |  | incidente | V12.002 | V | teritoriu |
| **ML11** Rapoarte și setări | lipsă |  | indicatori | V15.002 | VE | teritoriu |
|  |  |  | profil | V01.003 | VM | propriu |

### M04 Gospodar (rol: gospodar; as-built: gospodar)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **G01** Astăzi / Home | as-built | `/cont/gospodar` | îngrijirea de azi | V04.008 | VI | gospodaria |
|  |  |  | lotul curent | V04.001 | V | gospodaria |
|  |  |  | rezumat zilnic | V14.002 | V | gospodaria |
| **G02** Gospodăria mea | as-built | `/cont/gospodar` | fișa | V03.002 | V | gospodaria |
|  |  |  | teren | V03.004 | VI | gospodaria |
|  |  |  | cont Producător Local | V03.006 | V | gospodaria |
| **G03** Loturi | as-built | `/cont/gospodar` | loturi | V04.001 | VIM | gospodaria |
|  |  |  | țarcuri | V04.009 | VM | gospodaria |
|  |  |  | tip vară/iarnă | V04.012 | VI | gospodaria |
| **G04** Jurnal zilnic | as-built | `/cont/gospodar/jurnal` | jurnal | V04.007 | VI | gospodaria |
|  |  |  | fotografii | V04.013 | VI | gospodaria |
|  |  |  | mortalitate | V04.004 | V | gospodaria |
| **G05** Aprovizionare și stocuri | lipsă |  | recepții | V08.006 | VI | gospodaria |
|  |  |  | stocuri | V08.005 ⚠️ | V | gospodaria |
| **G06** Comenzi | as-built | `/cont/gospodar` | comenzile lotului (cu contact) | V05.001 | V | gospodaria |
|  |  |  | avans | V06.006 | V | gospodaria |
| **G07** Sacrificare și cântărire | parțial | `/cont/gospodar` | cântărire colet + etichetă | V09.004 | X | gospodaria |
|  |  |  | greutate colet | V09.003 | VI | gospodaria |
|  |  |  | cântărire lot | V09.002 | X | gospodaria |
| **G08** Predare și livrări | as-built | `/cont/gospodar` `/cont/gospodar/ture/[id]` `/cont/gospodar/etichete` | ture | V10.001 | VIM | gospodaria |
|  |  |  | colete | V10.002 | V | gospodaria |
|  |  |  | acces curier | V10.006 | X | gospodaria |
| **G09** Financiar și investiții | parțial | `/cont/gospodar/documente` | registru | V06.005 | VIM | gospodaria |
|  |  |  | decontări | V06.007 | V | gospodaria |
|  |  |  | plan de finanțare | V07.002 | V | gospodaria |
| **G10** Documente, calitate și comunicare | as-built | `/cont/gospodar/documente` `/cont/gospodar/legislatie` | documentele mele | V13.001 | VIDE | gospodaria |
|  |  |  | legislație | V12.005 | V | public |
|  |  |  | notificări | V14.001 | V | propriu |
| **G11** Rapoarte și setări | parțial | `/cont/gospodar/securitate` | securitate / MFA | V01.004 | X | propriu |
|  |  |  | profil | V01.003 | VM | propriu |

### M05 Client (rol: client; as-built: client (+ acces cu cod de comandă))

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **C01** Acasă / Comanda mea | as-built | `/cont/client` `/comanda/[token]` | comanda mea | V05.002 | V | propriu |
| **C02** Comenzile mele | as-built | `/cont/client` | comenzi | V05.002 | VE | propriu |
|  |  |  | anulare | V05.013 | X | propriu |
| **C03** Urmărire creștere și trasabilitate | as-built | `/comanda/[token]` `/trasabilitate/[cod]` | ziua lotului | V04.003 | V | propriu |
|  |  |  | documente afișate | V13.002 | VD | propriu |
| **C04** Plăți și documente | parțial | `/comanda/[token]/contract` | avans | V06.006 | V | propriu |
|  |  |  | contract | V13.006 | VD | propriu |
| **C05** Livrare | as-built | `/livrare/[token]` `/confirmare/[token]` | coletul meu | V10.002 | V | propriu |
|  |  |  | confirm primirea | V10.005 | X | propriu |
| **C06** Ajutor și reclamații | parțial | `/contact` `/evaluare/[token]` | reclamație | V05.012 ⚠️ | I | propriu |
|  |  |  | evaluare | V05.014 | X | propriu |
| **C07** Notificări | lipsă |  | notificări | V14.001 | V | propriu |
| **C08** Profil și setări | parțial | `/cont` | profil | V01.003 | VM | propriu |

### M06 Curier (rol: curier; as-built: fără cont: cod de tură + PIN)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **CU01** Astăzi / Home | parțial | `/livrare/c/[token]` | tura de azi | V10.001 | V | tura |
| **CU02** Preluări | as-built | `/livrare/c/[token]` | ridicare colete | V10.005 | X | tura |
|  |  |  | temperatură + dovezi | V10.007 | I | tura |
| **CU03** Traseu și navigare | as-built | `/livrare/c/[token]` | traseu | V10.004 | V | tura |
| **CU04** Livrări | as-built | `/livrare/c/[token]` | predare | V10.005 | X | tura |
|  |  |  | colete (kg) | V10.002 | V | tura |
| **CU05** Incidente și conformitate | parțial | `/livrare/c/[token]` | prelungire / incident | V10.003 | V | tura |
| **CU06** Financiar și istoric | lipsă |  | remunerație (tarif de stabilit) | V06.015 ⚠️ | V | propriu |
| **CU07** Profil și setări | lipsă |  | profil | V01.003 | VM | propriu |

### M07 Investitor (rol: investitor; as-built: investitor)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **I01** Home / Portofoliu | as-built | `/cont/investitor` | investițiile mele | V07.001 | V | investitii |
|  |  |  | monitorizare creștere | V04.003 | V | investitii |
| **I02** Oportunități de finanțare | lipsă |  | oportunități | V07.004 | V | agregat |
| **I03** Investițiile mele | as-built | `/cont/investitor/[id]` | investiția | V07.001 | V | investitii |
|  |  |  | cifre gospodărie | V06.005 | V | investitii |
| **I04** Rambursări și remunerație | lipsă |  | rambursări | V07.003 | V | investitii |
|  |  |  | sold | V07.002 | V | investitii |
| **I05** Simulator investițional | lipsă |  | simulator | V07.006 | VX | propriu |
| **I06** Documente și contracte | as-built | `/cont/investitor/[id]` | actele investiției | V13.003 | VD | investitii |
| **I07** Rapoarte și notificări | lipsă |  | notificări | V14.001 | V | propriu |
| **I08** Profil și setări | parțial | `/cont` | profil | V01.003 | VM | propriu |

### M08 Asistent operațional local (rol: asistent; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **AS01** Astăzi | lipsă |  | sarcini | V11.002 ⚠️ | VM | sarcina |
| **AS02** Calendar și disponibilitate | lipsă |  | disponibilitate | V11.005 ⚠️ | VM | propriu |
| **AS03** Sprijin procesare | lipsă |  | checklist | V09.005 ⚠️ | VI | sarcina |
| **AS04** Cântărire și ambalare | lipsă |  | greutate colet | V09.003 | VI | sarcina |
| **AS05** Predare și sprijin livrare | lipsă |  | colete | V10.002 | V | sarcina |
| **AS06** Remunerație și istoric | lipsă |  | remunerație (tarif de stabilit) | V06.015 ⚠️ | V | propriu |
| **AS07** Profil și suport | lipsă |  | profil | V01.003 | VM | propriu |

### M09 Aprovizionare (rol: aprovizionare; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **AP01** Home | lipsă |  | necesar | V08.001 ⚠️ | V | mandat |
|  |  |  | stocuri | V08.005 ⚠️ | V | mandat |
| **AP02** Necesar | lipsă |  | necesar | V08.001 ⚠️ | VE | mandat |
| **AP03** Furnizori | lipsă |  | furnizori | V08.002 ⚠️ | VIM | mandat |
| **AP04** Catalog | lipsă |  | catalog | V08.003 ⚠️ | VIM | mandat |
| **AP05** Oferte și achiziții | lipsă |  | achiziții | V08.004 ⚠️ | VIA | mandat |
| **AP06** Stocuri și distribuție | lipsă |  | stocuri | V08.005 ⚠️ | VIM | mandat |
| **AP07** Recepții și diferențe | lipsă |  | recepții | V08.006 | VA | mandat |
| **AP08** Analiză și rapoarte | lipsă |  | indicatori | V15.002 | VE | mandat |
| **AP09** Sarcini și setări | lipsă |  | sarcini | V11.002 ⚠️ | VM | propriu |

### M10 Contabilitate (rol: contabil; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **CT01** Home | lipsă |  | excepții | V06.008 | V | mandat |
| **CT02** Entități și mandate | lipsă |  | mandate | V13.007 ⚠️ | V | mandat |
| **CT03** Documente contabile | lipsă |  | facturi | V06.011 | VIDE | mandat |
|  |  |  | registre | V06.005 | VE | mandat |
| **CT04** Tranzacții și reconciliere | lipsă |  | tranzacții | V06.010 ⚠️ | VA | mandat |
| **CT05** Costuri lot | lipsă |  | cost real/kg | V06.002 | VE | mandat |
| **CT06** Decontări | lipsă |  | decontări | V06.007 | VAE | mandat |
|  |  |  | decontează | V06.014 | X | mandat |
| **CT07** Investiții | lipsă |  | plan și sold | V07.002 | VE | mandat |
| **CT08** Fiscalitate și raportare | lipsă |  | fiscalitate | V06.012 ⚠️ | VE | mandat |
| **CT09** Închidere perioadă | lipsă |  | închidere | V06.013 ⚠️ | XA | mandat |
| **CT10** Setări și audit | lipsă |  | audit propriu | V17.001 | V | propriu |

### M11 Calitate și conformitate (rol: calitate; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **Q01** Home | parțial | `/admin/calitate` | incidente | V12.002 | V | mandat |
| **Q02** Calendar inspecții | lipsă |  | inspecții | V12.001 ⚠️ | VIM | mandat |
| **Q03** Verificare în teren | lipsă |  | checklist | V12.001 ⚠️ | VI | mandat |
| **Q04** Registru conformitate | lipsă |  | regim | V12.004 | V | mandat |
| **Q05** Incidente și remediere | lipsă |  | incidente | V12.002 | VM | mandat |
| **Q06** Restricții și trasabilitate | lipsă |  | restricții | V12.003 ⚠️ | XA | mandat |
| **Q07** Documente | lipsă |  | autorizări | V13.001 | VIDA | mandat |
| **Q08** Rapoarte și setări | lipsă |  | indicatori | V15.002 | VE | mandat |

### M12 Agenți AI (rol: agent-ai; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **AI01** Home | lipsă |  | agenți | V16.001 ⚠️ | V | toate |
| **AI02** Catalog agenți | lipsă |  | agenți | V16.001 ⚠️ | VIM | toate |
|  |  |  | identități | V01.005 ⚠️ | VI | toate |
| **AI03** Mufe și politici | lipsă |  | configurație acces | V18.003 ⚠️ | VIA | toate |
| **AI04** Sarcini | lipsă |  | sarcini agenți | V16.002 ⚠️ | VIM | toate |
| **AI05** Recomandări | lipsă |  | recomandări | V16.003 ⚠️ | VA | toate |
| **AI06** Coordonare | lipsă |  | sarcini agenți | V16.002 ⚠️ | VM | toate |
| **AI07** Evaluare și costuri | lipsă |  | jurnal și costuri | V16.004 ⚠️ | VE | toate |
| **AI08** Audit și control | lipsă |  | jurnal | V16.004 ⚠️ | V | toate |
|  |  |  | audit | V17.001 | V | toate |

### M13 Manager regional (rol: manager-regional; as-built: manager-zonal (aproximativ))

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **R01** Home | parțial | `/cont/manager` | ziua regiunii | V04.008 | V | regiune |
|  |  |  | semnale | V04.011 | V | regiune |
| **R02** Manageri locali | lipsă |  | manageri | V11.001 | V | regiune |
| **R03** Gospodării și extindere | parțial | `/cont/manager/gospodarii/[slug]` | gospodării | V03.001 | V | regiune |
|  |  |  | stadiu | V03.003 | V | regiune |
| **R04** Producție și comercial | parțial | `/cont/manager/comenzi` | loturi | V04.001 | V | regiune |
|  |  |  | comenzi (mascat) | V05.001 | V | regiune |
| **R05** Aprovizionare și logistică | lipsă |  | necesar | V08.001 ⚠️ | V | regiune |
|  |  |  | ture | V10.001 | V | regiune |
| **R06** Calitate și incidente | lipsă |  | incidente | V12.002 | V | regiune |
| **R07** Sarcini și echipă | lipsă |  | sarcini | V11.002 ⚠️ | VIM | regiune |
| **R08** Financiar și remunerație | lipsă |  | remunerație (tarif de stabilit) | V06.015 ⚠️ | V | propriu |
| **R09** Rapoarte și setări | lipsă |  | indicatori | V15.002 | VE | regiune |

### M14 Customer Care (rol: customer-care; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **CC01** Home | lipsă |  | solicitări | V05.012 ⚠️ | V | atribuit |
| **CC02** Inbox și conversații | parțial | `/admin/mesaje` | mesaje | V05.009 | VM | atribuit |
|  |  |  | mesagerie | V14.003 ⚠️ | VI | atribuit |
| **CC03** Fișă client / comandă | lipsă |  | comanda | V05.001 | V | atribuit |
| **CC04** Modificări și reclamații | lipsă |  | reclamații | V05.012 ⚠️ | VIM | atribuit |
| **CC05** Anulări și rambursări | lipsă |  | anulare | V05.013 | XA | atribuit |
| **CC06** Bază de cunoștințe | lipsă |  | FAQ / legislație | V12.005 | V | public |
| **CC07** Performanță și setări | lipsă |  | indicatori | V15.002 | VE | agregat |

### M15 Marketing și dezvoltare (rol: marketing; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **MK01** Home | lipsă |  | indicatori | V15.002 | V | agregat |
| **MK02** Hartă cerere / ofertă | lipsă |  | hartă agregată | V02.004 | V | agregat |
| **MK03** Campanii | lipsă |  | campanii | V05.011 ⚠️ | VIMA | toate |
| **MK04** Conținut și produse | lipsă |  | tip vară/iarnă | V04.012 | V | public |
| **MK05** Clienți și recomandări | parțial | `/admin/interes` | înscrieri (consimțământ) | V05.008 | VE | agregat |
| **MK06** Dezvoltare rețea | lipsă |  | cereri parteneriat | V03.007 | V | agregat |
| **MK07** Analiză comercială | lipsă |  | indicatori | V15.002 | VE | agregat |
| **MK08** Bugete și setări | lipsă |  | rapoarte | V15.003 ⚠️ | VI | propriu |

### M16 Juridic și contracte (rol: juridic; **rol lipsă as-built**)

| Pagină | Stare | Rute as-built | Element | Priză | Op. | Domeniu |
|---|---|---|---|---|---|---|
| **J01** Home | lipsă |  | contracte | V13.006 | V | mandat |
| **J02** Registru contracte | lipsă |  | contracte | V13.006 | VD | mandat |
| **J03** Mandate | lipsă |  | mandate | V13.007 ⚠️ | VIA | mandat |
| **J04** Șabloane și documente | lipsă |  | șabloane | V13.008 ⚠️ | VIA | mandat |
| **J05** Flux contractare | lipsă |  | contracte | V13.006 | VA | mandat |
| **J06** Obligații și termene | lipsă |  | expirări | V13.005 | V | mandat |
| **J07** Incidente și litigii | lipsă |  | documente | V13.001 | V | mandat |
| **J08** Conformitate și rapoarte | parțial | `/admin/legislatie` | legislație | V12.005 | VIM | mandat |
| **J09** Setări și audit | lipsă |  | audit propriu | V17.001 | V | propriu |

## 4. Lipsuri și contradicții față de as-built (de decis, nu de presupus)

- **W02** Produse (pui de vară / iarnă): pagină dedicată de produse lipsă; tipul vară/iarnă nu se alege încă la precomandă
- **W08** Despre și parteneriat: A03: cererea de pe site nu înseamnă înregistrare; înregistrarea o face managerul local în teren (lipsă)
- **A01** Home / Operational Map: harta dominantă cu arcuri comandă–lot, straturile și preseturile nu există; azi: tablou + listă
- **A02** Producție: calendarul cu bare și comparațiile vară/iarnă lipsesc
- **A03** Gospodării: cele 7 stadii de onboarding lipsesc (as-built: activ/inactiv + regim)
- **A03** Gospodării: as-built: adminul creează gospodăria; A03: managerul local, în teren
- **A05** Comenzi: modurile Kanban / calendar / hartă lipsesc
- **A06** Clienți (CRM): CRM propriu lipsă; clienții se văd doar prin comenzi
- **A07** Financiar: terminalul financiar (cash flow, panouri) lipsește; plățile bancare nu sunt modelate
- **A08** Investiții: devizul / ofertele lipsesc
- **A10** Procesare în gospodărie: programarea sacrificării și checklistul lipsesc
- **A12** Manageri: pagină dedicată de manageri lipsă (sunt în Utilizatori)
- **A13** Resurse umane: un singur rol pe cont as-built
- **A14** Calitate: inspecțiile și restricțiile lipsesc
- **A16** Analiză: laboratorul analitic lipsește
- **A17** Simulator: motorul există (economy-v2), pagina nu
- **A19** VAMA: publicarea configurației (versiuni, aprobare) lipsește; azi doar citire + prototip
- **A20** Setări și diagnostic: auditul nu are încă pagină de consultare; backup / integrări nu sunt în aplicație
- **ML02** Gospodării și integrare: as-built 30.11 (#145): evaluarea cererilor, măsurarea terenului, pașii modernizării; lipsește înregistrarea gospodăriei direct de manager (cererea vine din formularul public)
- **ML03** Loturi: A04: managerul planifică și deschide lotul (as-built: gospodarul / adminul)
- **ML10** Documente și calitate: centrala: managerii nu văd actele gospodăriei (mufă de pus la decizia fondatorului)
- **G07** Sacrificare și cântărire: cântărirea lotului o face azi doar adminul
- **G09** Financiar și investiții: decontările nu apar încă în panoul gospodarului
- **C06** Ajutor și reclamații: reclamațiile structurate lipsesc
- **CU01** Astăzi / Home: curierul nu are cont: acces pe cod de tură + PIN
- **CU07** Profil și setări: fără cont de curier as-built
- **R01** Home: as-built: manager-zonal pe comune, nu pe regiune

## 5. Criterii de acceptanță (pe pagină, înainte de publicare)

1. **Acces autorizat / refuzat** pe fiecare mufă: rol corect ⇒ datele domeniului; alt rol, alt domeniu sau fără mufă ⇒ refuz, pe server.
2. **Compatibilitate:** operațiunile mufei ⊆ operațiunile tipului de priză (testat: `vama.test.ts`).
3. **Fără scurgeri:** prizele personale / financiare / sensibile nu ajung pe domeniul public (testat).
4. **Date reale ≠ estimate**, lipsurile marcate „necunoscut”, nu zero; stări de încărcare / eroare / gol clare.
5. **Audit** pe fiecare acțiune; segregarea demo / producție (lumea `simulare`); fără regresie E2E.
6. **Priză cu SURSĂ LIPSĂ** ⇒ widgetul nu se publică până nu există sursa (tabel în turn, migrare aprobată).
