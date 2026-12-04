# PUII MEI — D05 User Manuals

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Profil: Gospodar
### Înainte de utilizare
Confirmă mediul și identitatea, rolul atribuit și domeniul. În DEMO folosește doar date fictive. În caz de acces lipsă contactează administratorul, nu folosi contul altcuiva.

## M04 Gospodar — aprobat prin mandatul explicit al fondatorului
Mobile Remote prioritar, desktop opțional pentru analiză. Contul gospodăriei este integrat de managerul local, nu autoactivat comercial. Acces limitat propriei gospodării și atribuțiilor; datele ICA sunt unice, mufe VAMA pe pagină. Butoane mari, limbaj simplu, stare sincronizare vizibilă; interogări detaliate la cerere. 
### G01 Astăzi/Home
Carduri cu sarcini zilnice, loturi, zi de creștere, notificări, următoarea aprovizionare și operațiuni programate. Butoane rapide: jurnal, fotografie, recepție, incident, sarcină Făcut, interogare și contact manager. Confirmarea cere date/dovezi obligatorii; fără completare fictivă.
### G02 Gospodăria mea
Fișă cu date proprii, infrastructură, cuști/țarcuri, capacitate confirmată, echipamente și status activare. Consultă documente, solicită modificări sau extindere, raportează defecte; nu modifică unilateral capacitatea autorizată. Desktop: inventar și istoric. 
### G03 Loturi
Carduri loturi cu cod, tip vară/iarnă, efectiv inițial/actual, zi, progres, zile rămase, comenzi agregate și calendar. Confirmă recepția puilor, deschide jurnalul aferent, consultă sarcini, semnalează discrepanțe; managerul planifică/deschide lotul. Date reale distincte de estimări.
### G04 Jurnal zilnic
Formular simplu pe lot: dată, efectiv, consumuri, greutăți măsurate dacă disponibile, observații, fotografii, incidente și confirmarea activităților specifice vară/iarnă (mutare țarc pe iarbă nouă sau schimbare așternut). Salvează ciornă, trimite raport, solicită corecție auditată, notifică managerul; nu înregistrează date în numele altuia. Checklisturi configurabile și validate de personal autorizat.
### G05 Aprovizionare și stocuri
Necesar, solicitări, articole, unități, cantități, stocuri, recepții, consumuri și documente proprii. Cere aprovizionare, confirmă cantitate recepționată, raportează diferențe, consultă istoric; achizițiile și distribuția sunt coordonate de M09/manager. CAPEX/OPEX distincte; fără dublare cost.
### G06 Comenzi
Comenzi alocate loturilor proprii, cantitate, tip produs, kg estimate/reale, termen, status pregătire și livrare; date client minimizate la necesarul operațional. Consultă, semnalează diferențe, confirmă pregătire; nu realocă sau modifică unilateral contractul/prețul. Desktop: calendar și tabel.
### G07 Sacrificare și cântărire
Calendar, lot, sarcini, asistenți, verificări obligatorii și documente autorizate. Înregistrează efectivul procesat, cântăriri individuale și total kg carcasă comercializabilă, ambalare și pregătirea comenzilor; manager coordonează/verifică. Costuri reale pe categorie convertite la cântărire în lei/kg, decontare după livrare. Acțiuni: completează măsurători, atașează dovezi, solicită corecție, confirmă pregătire; fără centru intermediar și fără finalizare când lipsesc condițiile obligatorii.
### G08 Predare și livrări
Listă comenzi pregătite, curier, interval, colete, kg și status; confirmă predarea din gospodărie, consultă dovada livrării, semnalează diferențe sau întârzieri. Curierul confirmă livrarea efectivă, fără dublă decontare; condițiile de transport aplicabile verificate.
### G09 Financiar și investiții
Mobil: venit estimat/realizat, cheltuieli, cost/kg, remunerații, avansuri/sold, capital și plan 3–10 lei/kg ales contractual, principal și beneficiu investitor distincte, rambursări și disponibil. Desktop: rapoarte, flux numerar, comparații loturi și simulări proprii. Consultă documente, înregistrează cheltuieli autorizate cu dovezi, solicită reconciliere, exportă. Companie 3 și manager 1 leu/kg livrat; alte tarife de stabilit; sold plafonat, profit distinct de cash flow; nu inițiază plăți neautorizate.
### G10 Documente, calitate și comunicare
Documente proprii, status/expirări, verificări, măsuri corective, mesaje interne și sarcini. Încarcă, consultă, răspunde, solicită suport/reverificare, atașează dovezi; nu validează în locul specialistului. Documente private implicit; vizibilitate publică doar aprobată. 
### G11 Rapoarte și setări
Interogări rapide VAMA, rapoarte pe lot/perioadă/tip, preferințe notificări, profil, sincronizare și suport. Desktop: istoric, comparații, costuri/kg, randament, export autorizat. Date lipsă marcate, fără acces global sau la alte gospodării. Offline doar dacă testat și aprobat; conflicte și erori vizibile.


### Încheiere și suport
Verifică starea salvării, raportează diferențele cu ID și dată (fără secrete), deconectează la terminare pe dispozitive comune. Capturi as-built, rute și procedură de recuperare: restante.


### Triple QR — predarea coletului (as-built, 30.11.2026)
Eticheta are 3 coduri: GOSPODAR, CURIER, CLIENT. La predare scanezi QR-ul „Gospodar” (deschide `/cont/gospodar/colet/…`,
cu contul tău), fotografiezi coletul închis și confirmi. Dacă eticheta se regenerează, codul vechi nu mai merge.

### Îngrijirea pe sezon și pe țarc
În **Azi → Îngrijirea de azi**, deschide jurnalul din dreptul țarcului. Vara, butonul **Am mutat țarcul** apare după
ce acel țarc ajunge la ziua 21. Iarna, din ziua pornirii țarcului, folosește **Am schimbat așternutul**; nu se
cere GPS pentru această operațiune. Jurnalul afișează confirmarea și ora notării. Fiecare țarc se confirmă separat.
Confirmarea unei lucrări nu trimite un raport zilnic complet.
