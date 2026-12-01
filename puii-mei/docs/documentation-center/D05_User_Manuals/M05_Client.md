# PUII MEI — D05 User Manuals

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Profil: Client
### Înainte de utilizare
Confirmă mediul și identitatea, rolul atribuit și domeniul. În DEMO folosește doar date fictive. În caz de acces lipsă contactează administratorul, nu folosi contul altcuiva.

## M05 Client — aprobat anticipat prin mandatul explicit al fondatorului
Interfață mobilă și web responsive pentru urmărire, distinctă de website public M01. Comanda se plasează prin website; accesul la urmărire prin număr comandă + cheie secretă individuală, verificată server-side, cu limitare încercări, expirare/revocare și recuperare sigură. Cheia nu apare în rapoarte, URL-uri publice sau jurnale. Cont opțional pentru istoric, fără a impune cont la prima comandă. VAMA oferă exclusiv proiecția propriilor comenzi și informații autorizate/publice ale gospodăriei/lotului; fără date personale ale altor clienți, costuri interne sau acces la jurnalul brut.
### C01 Acasă / Comanda mea
Design cald, luminos, simplu; card principal cu stadiu, tip vară/iarnă, bucăți, termen estimat, ziua ciclului și countdown; sumar avans/sold, acțiune Urmărește, Ajutor, Comandă din nou. Etichete clare între estimări și confirmări; acces doar prin autentificare adecvată.
### C02 Comenzile mele
Listă active/finalizate/anulate, filtre și detalii: ID, data, tip produs, bucăți, kg estimate/reale, preț/kg, valoare estimată/finală, avans, sold, termen și status. Acțiuni consultă, descarcă documentele proprii, solicită modificare/anulare prin Customer Care, comandă din nou prin M01; nicio modificare unilaterală a contractului.
### C03 Urmărire creștere și trasabilitate
Timeline de la confirmare/alocare până la creștere, procesare, livrare; card gospodar și lot cu date aprobate pentru client, zi/interval planificat, progres, fotografii și actualizări selectate, tip vară/iarnă. Countdown bazat pe termenul lotului, nu promisiune garantată; întârzieri comunicate transparent. Hartă doar cu localitate sau locație publică autorizată, fără adrese private; nu sugerează urmărirea unui pui individual dacă trasabilitatea este pe lot.
### C04 Plăți și documente
Valoare estimată înainte de cântărire, greutate netă măsurată după sacrificare, valoare finală contractuală, avans, sold, confirmări și documente proprii. Acțiuni consultă, descarcă, plătește prin canal aprobat dacă disponibil, semnalează diferențe. Plățile urmează mandatul și beneficiarul contractual; nu se afișează date bancare sensibile sau remunerații interne. Rambursări numai conform procesului autorizat.
### C05 Livrare
Data și intervalul estimat/confirmat, status pregătire/preluare/tranzit/livrat, destinație proprie, colete/kg, notificări, contact prin canal autorizat. Acțiuni confirmă recepția, solicită reprogramare sau corecție adresă prin flux aprobat, semnalează lipsuri; curierul înregistrează dovada livrării, clientul nu poate modifica cantitatea livrată direct. Locație curier doar când necesară și autorizată.
### C06 Ajutor și reclamații
FAQ, suport, formular solicitare legat de comandă, categorie, descriere, fotografii opționale, status și răspunsuri; acțiuni trimite, vezi conversație, confirmă soluționare, escaladează. M14 preia solicitările; AI poate răspunde informativ și escaladează cazurile sensibile. Politicile de anulare/retur și termenele rămân de validat juridic.
### C07 Notificări
Inbox cu evenimente de comandă, creștere, cântărire, sold, livrare și răspunsuri suport. Marcaj citit, filtre, acțiune deschide comanda; preferințe canal și consimțământ separat pentru marketing. Notificările nu includ secrete sau date sensibile pe ecran blocat.
### C08 Profil și setări
Date contact proprii, adrese, preferințe produse, setări notificări, acces și confidențialitate. Acțiuni verifică/modifică date autorizate, gestionează consimțământ, recuperează acces, solicită export/rectificare/ștergere conform procesului aplicabil, deconectare. Pentru acces fără cont, doar setările comenzii autentificate. Fără divulgare date ale altor persoane; audit pentru acțiuni relevante.


### Încheiere și suport
Verifică starea salvării, raportează diferențele cu ID și dată (fără secrete), deconectează la terminare pe dispozitive comune. Capturi as-built, rute și procedură de recuperare: restante.


### Pașaportul comenzii (as-built, 30.11.2026)
Pe pagina comenzii vezi tot drumul ei: precomanda, alocarea, avansul, lotul, cântărirea, predarea din gospodărie,
ridicarea, predarea, confirmarea ta și decontul, cu numărul de fotografii-dovadă la fiecare pas. Estimările sunt marcate.

### Telecomanda clientului (as-built, 01.12.2026, PR #62)
În contul de client (`/cont/client`), pe telefon, bara de jos are trei secțiuni: **Comanda mea · Creștere · Ajutor**.
- **Comanda mea** (ecranul de intrare): numărul comenzii, numărul de pui, starea, livrarea estimată sau confirmată și,
  dacă ai mai multe comenzi, selectorul de comenzi. La schimbarea comenzii se reîncarcă tot pentru comanda aleasă
  (aleasă se ține minte pe dispozitiv). Tot aici: **Factura mea** (factura de avans; până o emite gospodăria scrie
  „nu e emisă încă”) și **Contractul cu gospodarul**. Fișierele se deschid doar când apeși pe ele.
- **Creștere**: câte un cartonaș pe fiecare țarc în care stau puii comenzii (fotografia recentă, gospodăria, puii tăi din
  țarc, ziua din ciclu, ultima actualizare). Fără alocare: „Țarcul va apărea după alocare”. Din cartonaș: jurnalul zilnic,
  istoricul și fotografiile țarcului; de acolo, gospodăria (identitatea producătorului, informații legale, performanță,
  rapoartele periodice ale țarcurilor tale).
- **Livrarea** devine butonul principal când coletul pleacă (fluxul QR existent, cu fotografia produsului primit).
- Pe PC: comanda și documentele în stânga, țarcurile în dreapta.
- Vezi doar comenzile tale. Jurnalul unui țarc îl văd toți clienții care au pui în el; facturile și contractele sunt ale
  fiecăruia. O adresă de țarc / gospodărie care nu ține de comanda selectată răspunde „nu există” și se notează în audit.
