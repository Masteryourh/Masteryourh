# PUII MEI — D03 Operational Manual

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Circuit de lucru
Manager înregistrează în teren → evaluare și deviz → finanțare confirmată integral → implementare → verificare → activare → precomandă → lot și jurnale → verificări → cântărire → livrare → decontare. Pentru fiecare pas: responsabil, intrări, ieșiri, dovadă, escaladare. Nu se avansează dacă lipsesc aprobări.

## M03 Manager local — propunere structură
Mobile Remote prioritar, desktop pentru analiză; acces doar la teritoriul și gospodăriile atribuite. Același cont și aceleași date ICA, proiecții VAMA distincte. Pagini propuse: ML01 Astăzi/Home, ML02 Gospodării și onboarding, ML03 Loturi, ML04 Comenzi, ML05 Aprovizionare, ML06 Procesare și cântărire, ML07 Livrări, ML08 Sarcini/asistenți, ML09 Financiar și remunerație, ML10 Documente/calitate, ML11 Rapoarte și setări.
### ML01 Astăzi — aprobat funcțional
Mobile-first: carduri sarcini prioritare cu termen, gospodărie/lot, acțiune și buton Făcut; hartă locală compactă; indicatori gospodării active/în onboarding, loturi, kg estimate/livrate, sacrificări/preluări azi, raportări incomplete, alerte. Acțiuni rapide: înregistrează gospodărie în teren, deschide fișa, adaugă document/fotografie, atribuie sarcină, confirmă verificare autorizată, planifică lot, consultă traseu. Interogare date detaliate la cerere cu verificarea automată a permisiunilor pe server; fără descărcarea întregului dashboard. Desktop: aceeași zonă cu analiză extinsă. Sarcinile necesită dovezi/confirmări când sunt obligatorii; butonul Făcut nu ocolește validarea. Offline doar dacă aprobat și testat, sincronizare cu stare vizibilă și conflicte gestionate.
Butoane rapide aprobate: gospodărie, fotografie, document, hartă, verificare, sarcină, interogare; carduri cu localizare, prioritate, termen, Deschide și Făcut.
### ML02 Gospodării și integrare — aprobat funcțional
Mobile-first: listă și hartă gospodării din teritoriu, filtre status și căutare; buton Înregistrează gospodărie. Formular etapizat în teren: identificare/contact, adresă și coordonate confirmate, acord/mandat și documente necesare, fotografii, capacitate propusă și verificată, infrastructură existentă, necesar investiție și observații. Salvează ciornă, încarcă documente, trimite spre verificare, programează vizită, completează checklist și deviz, urmărește investiția și stadiul activării. Statusuri conform A03; verificarea fizică și investiția finalizată sunt condiții înainte de comenzi, alături de autorizările aplicabile. Managerul nu poate ocoli aprobarea comercială. Fișă gospodărie cu loturi, sarcini și documente autorizate; desktop pentru comparare și planificare. Date sensibile private, audit, validări server-side și prevenire duplicate; actor final aprobare de stabilit.
Aprobat: formular în opt etape (identificare, GPS, documente, infrastructură, capacitate, fotografii, investiție, verificare); fișa activă include comenzi, jurnale, aprovizionare, sarcini, documente, sacrificări și livrări.
### ML03 Loturi — aprobat funcțional
Mobile Remote: carduri loturi pe gospodărie, filtre vară/iarnă și status, progres și zile rămase; fișă cu cod, țarc, efectiv inițial/actual, jurnal, raportări lipsă, kg estimate, comenzi alocate, disponibilitate, necesar aprovizionare, calendar și alerte. Managerul planifică și deschide lotul pentru gospodărie activată, gospodarul confirmă recepția și raportează zilnic; managerul verifică, solicită completări, atribuie sarcini și coordonează calendarul operațional. Acțiuni: planifică lot, deschide lot, consultă jurnal, solicită raport, verifică evidențe, consultă comenzi, programează operațiuni autorizate. Nu modifică măsurători originale fără corecție auditată; acces pe teritoriu, validare server-side, desktop pentru comparații și calendar extins. Estimări distincte de valori reale.
Aprobat: progres verde–roșu și zile rămase, AI Production semnalează abateri, managerul nu completează în mod obișnuit jurnalul în locul gospodarului.
### ML04 Comenzi — aprobat prin mandatul fondatorului
Mobil: carduri comenzi pe gospodărie/lot, filtre după termen și status, hartă destinații autorizate. Date: număr comandă, tip produs, bucăți, kg estimate/măsurate/livrate, lot, termen, status plată și pregătire, excepții. Acțiuni: consultă, verifică alocare, propune realocare, contactează prin canal autorizat, semnalează deficit, confirmă pregătire. Nu modifică prețul/contractul sau plățile fără competență; fără suprarezervare. Desktop: tabel și calendar consolidat.
### ML05 Aprovizionare — aprobat prin mandatul fondatorului
Mobil: necesar pe gospodărie/lot și articol; status solicitare, stoc, rezervare, recepție, cantitate, unitate, termen, cost disponibil și dovezi. Acțiuni: centralizează necesar, trimite solicitare M09, coordonează distribuție, verifică recepția confirmată de gospodar, semnalează diferențe. Achizițiile rămân la aprovizionare/actor autorizat; fără duplicare cost/stoc. Desktop: calendar și comparație necesar.
### ML06 Sacrificare și cântărire — aprobat prin mandatul fondatorului
Mobil: calendar operațional pe gospodării, loturi, responsabil și asistenți; checklist de autorizare și pregătire, efectiv planificat/real, greutăți individuale și totale, kg carcasă comercializabilă, comenzi, ambalare, costuri, dovezi, status predare. Manager coordonează, gospodar execută și înregistrează, asistenții sprijină; verificări autorizate obligatorii. Acțiuni: planifică, atribuie asistent, verifică măsurători, semnalează discrepanțe, confirmă pregătirea/predarea în limitele rolului. La cântărire sistemul calculează costuri reale/kg; la livrare decontări, fără plăți neaprobate. Fără centru de procesare. Desktop: planificare consolidată.
### ML07 Livrări — aprobat prin mandatul fondatorului
Mobil: listă preluări azi, hartă locală cu trasee, comenzi pregătite, kg/colete, gospodărie, curier, fereastră de livrare, status și confirmări. Acțiuni: coordonează preluare, propune grupare/alocare curier, notifică, replanifică conform permisiunii, semnalează incident, consultă dovada livrării. Curierul confirmă livrarea; manager verifică excepții, condiții de transport și cantități. Flux direct gospodărie–client, fără centru intermediar. Desktop: calendar și analiză cost/kg.
### ML08 Sarcini și asistenți — aprobat prin mandatul fondatorului
Mobil: inbox prioritizat, sarcini pe gospodărie/lot, responsabil, termen, locație, status, dovezi și istoric. Acțiuni: creează/atribuie, replanifică, solicită completare, confirmă Făcut cu dovezi obligatorii, escaladează, coordonează asistenți la volum mare. Asistenții au conturi și mufe proprii, acces limitat sarcinii. Desktop: Kanban/calendar și capacitate. Remunerația asistenților lei/kg rămâne de stabilit; sarcinile nu generează automat plată fără verificare.
### ML09 Financiar și remunerații — aprobat prin mandatul fondatorului
Mobil: kg efectiv livrate în aria atribuită, tarif 1 leu/kg contractual, venit estimat/calculat/plătit, diferențe, perioade și decontări; situația operațională a gospodăriilor numai în limite autorizate. Acțiuni: consultă detalii sursă, filtrează, semnalează diferență, solicită reconciliere, descarcă propriul raport. Desktop: grafice, comparații și export. Nu schimbă tarife/conturi sau inițiază plăți neautorizate; previne dublarea la reasignare.
### ML10 Documente și calitate — aprobat prin mandatul fondatorului
Mobil: documente pe gospodărie/lot, expirări, checklisturi, inspecții și neconformități, dovezi foto, responsabil și termen. Acțiuni: încarcă, consultă, completează verificări interne autorizate, solicită completare/remediere, programează reverificare, escaladează către inspector/medic veterinar. Nu validează în locul specialistului și nu ridică restricții automat. Desktop: registru și calendar. Document unic, permisiuni VAMA, audit.
### ML11 Rapoarte și setări — aprobat prin mandatul fondatorului
Mobil: rapoarte rapide la cerere, filtre perioadă/gospodărie/lot/tip, preferințe notificări, profil și status sincronizare. Desktop: raportare comparativă producție, comercial, operațional, calitate, remunerații; export autorizat. Acțiuni: interoghează ICA cu autorizare automată server-side, salvează preseturi, exportă, solicită suport, configurează notificări, consultă jurnal propriu. Fără acces la setări globale, secrete sau date în afara teritoriului; nu descarcă întreg dashboardul mobil. 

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

## M06 Curier — aprobat anticipat prin mandatul explicit al fondatorului
Mobile Remote exclusiv, fără dashboard desktop necesar. Interfață operațională cu butoane mari, navigare simplă și acces numai la livrările atribuite; locație și date client minimizate, acces temporar pe durata sarcinii. Flux direct gospodărie–client, fără centru intermediar. 
### CU01 Astăzi / Home
Carduri trasee și sarcini atribuite, preluări/livrări azi, kg/colete, intervale, alerte, disponibilitate și sincronizare. Acțiuni: începe tură, consultă traseu, deschide sarcină, contactează dispecer/manager, semnalează incident. Fără interacțiuni care distrag atenția în mers.
### CU02 Preluări
Listă gospodării, lot/comenzi, interval, colete și kg planificate, instrucțiuni și verificări aplicabile. Acțiuni: confirmă sosire, verifică identificarea coletelor și cantitățile, consemnează diferențe, atașează dovadă, confirmă preluare numai când verificările necesare sunt îndeplinite. Manager și gospodar confirmă partea lor; trasabilitate fără duplicare.
### CU03 Traseu și navigare
Hartă cu opriri autorizate, secvență, distanțe și durată estimată, status și replanificări. Deschide navigarea, consultă următoarea oprire, semnalează întârzieri, solicită replanificare; optimizarea propusă de logistică/AI, confirmată conform atribuțiilor. Locație transmisă numai în timpul sarcinilor și cu autorizare; fără urmărire permanentă.
### CU04 Livrări
Card comandă cu adresă și contact strict necesare, interval, colete, kg, eventual sold conform mandatului. Acțiuni: confirmă sosire, verifică predare, înregistrează kg acceptate, dovadă și status, semnalează refuz/lipsuri. Confirmarea cantității efectiv livrate declanșează calculul decontării, nu plata neaprobată; livrările parțiale și corecțiile auditate, fără dublă înregistrare. Încasări numai dacă autorizate contractual, cu dovadă; fără modificare prețuri.
### CU05 Incidente și conformitate
Formular rapid de întârziere, imposibilitate predare, diferență cantitate, deteriorare, condiții transport/lanț frigorific neconforme sau alte incidente; fotografie doar dacă justificată, dată, locație, responsabil și status. Escaladează către manager/dispecer/specialist; nu eliberează restricții de calitate sau ia decizii sanitar-veterinare neautorizate.
### CU06 Financiar și istoric
Kg efectiv livrate, livrări confirmate, tarif contractual lei/kg (valoare de stabilit), remunerație estimată/calculată/plătită, diferențe, perioade și documente proprii. Consultă detalii, solicită reconciliere, descarcă raport; fără date financiare ale altor participanți.
### CU07 Profil și setări
Date proprii, vehicul și capacitate/documente, disponibilitate, preferințe notificări, sincronizare, suport și interogare VAMA autorizată. Actualizări supuse verificării unde necesar. Offline doar dacă testat și aprobat; stare vizibilă și prevenire confirmări duplicate. Accesul la livrări revocat după finalizare conform politicii.

## M08 Asistent operațional local — aprobat anticipat
Mobile Remote exclusiv; managerul local atribuie sarcini. VAMA: acces la sarcina, gospodăria și lotul desemnat, nu la întregul teritoriu.
- AS01 Astăzi: carduri sarcini, locație, termen, prioritate, responsabil; deschide, acceptă, Făcut cu dovezi.
- AS02 Calendar și disponibilitate: ture, programări, gospodării; confirmă disponibilitate, solicită modificare.
- AS03 Sprijin procesare: checklist autorizat, lot, efectiv și sarcini; confirmă activități, raportează discrepanțe, atașează dovezi; fără centru de procesare și fără substituirea specialistului.
- AS04 Cântărire și ambalare: câmpuri măsurători, colete, comandă, status; introdu date conform delegării, solicită corecție auditată, confirmă pregătire.
- AS05 Predare și sprijin livrare: colete/kg, curier, termen, dovezi; confirmă partea atribuită, semnalează incident; nu dublează livrarea curierului.
- AS06 Remunerație și istoric: kg eligibile, tarif contractual de stabilit, activitate confirmată, sume calculate/plătite; consultă, solicită reconciliere.
- AS07 Profil și suport: disponibilitate, documente/instruiri, notificări, sincronizare, contact manager; acces temporar după sarcină.


## M09 Aprovizionare — aprobat anticipat
Desktop centru achiziții, mobil pentru recepții și sarcini; VAMA pe zonă, furnizor și mandat.
- AP01 Home: necesar 7/14/30 zile, stocuri, comenzi, întârzieri, alertă deficit; filtre și detalii.
- AP02 Necesar: articol, unitate, lot/gospodărie, cantitate solicitată/rezervată/disponibilă, termen; centralizează, validează, propune distribuție.
- AP03 Furnizori: fișă, contact, produse, documente, condiții, termene, istoric; adaugă, actualizează, compară, suspendă.
- AP04 Catalog: categorii CAPEX/OPEX, variante, unitate, preț istoric/ofertă/cost real, transport, versiune; propune actualizări, compară, păstrează istoric.
- AP05 Oferte și achiziții: solicitări, ofertă, cantitate, preț, beneficiar, deviz, documentație, status; solicită, compară, propune comandă și aprobă numai autorizat.
- AP06 Stocuri și distribuție: mișcări, loturi de materiale, locație, rezervări, cantități; alocă, transferă, planifică distribuția, urmărește recepția.
- AP07 Recepții și diferențe: document, cantitate efectivă, dată, gospodar, diferențe; validează dovezi și reconciliază cu factura; fără dublare stoc/cost.
- AP08 Analiză și rapoarte: costuri, variație preț, economii comparabile, lei/kg, furnizori/zone; export, preset, analiză AI.
- AP09 Sarcini și setări: inbox, alerte, responsabilități, notificări, preferințe și acces propriu; aprobări conform mandatului, fără plăți neautorizate.



## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
