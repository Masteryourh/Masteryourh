# PUII MEI — D05 User Manuals

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Profil: Manager_local
### Înainte de utilizare
Confirmă mediul și identitatea, rolul atribuit și domeniul. În DEMO folosește doar date fictive. În caz de acces lipsă contactează administratorul, nu folosi contul altcuiva.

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


### As-built — 30.11.2026
Ce poate face azi managerul local (doar în comuna lui, verificat pe server):
- **Cereri în teritoriu** (`/cont/manager/cereri`): vizita de evaluare pentru cererile noi de gospodărie, recomand / nu recomand, cu constatarea. Adminul aprobă.
- **Fișa gospodăriei** (`/cont/manager/gospodarii/<slug>`): măsurătoarea suprafeței în teren (adminul o confirmă) și pașii modernizării: „Pornește implementarea” (după 100% finanțat) și „Lucrări gata: cer activarea” (adminul activează).
- Toate acțiunile sunt auditate și apar în MASTER → Proveniență. Circuitul complet: D03 `CIRCUIT_PILOT.md`.

### Încheiere și suport
Verifică starea salvării, raportează diferențele cu ID și dată (fără secrete), deconectează la terminare pe dispozitive comune. Capturi as-built, rute și procedură de recuperare: restante.


### Îngrijirea de azi pe țarc
Din **Astăzi în teritoriu**, deschide gospodăria. Rezumatul arată totalul lucrărilor confirmate; în fișa gospodăriei
vezi, pe fiecare lot, care țarc are lucrarea sezonieră **Făcut** sau **În așteptare**. Confirmarea vine din jurnalul
Gospodarului; nu confirmă automat celelalte țarcuri.
