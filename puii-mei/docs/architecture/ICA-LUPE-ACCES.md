# ICA: „lupele” de acces, ce vede fiecare cont (propunere Claude, pentru dezbaterea cu ChatGPT)

Cererea fondatorului (29.11.2026, 13:20): pentru fiecare cont, o listă cu „lupe” (cât de aproape vede fiecare
informație), dezbătută de Claude și ChatGPT. Lista se va putea schimba din **Admin › Setări › Acces**, iar regulile
marcate 🔒 rămân fixe în cod.

Metafora fondatorului: fiecare fereastră (un ecran cu date) are o fibră proprie. Fibrele unui om se unesc într-un
trunchi, culoarul lui. Managerul se leagă la trunchiul gospodarului **printr-un splitter**: o listă explicită de
ramificații, doar pentru citire, nu tot trunchiul.

## Lupele

| Lupă | Ce înseamnă |
|---|---|
| — | nu vede |
| 🔍 | **cifre agregate**: totaluri, procente, fără identități (ex. „3 loturi, 92% pași făcuți”) |
| 🔍🔍 | **rezumat**: pe lot / gospodărie, cu datele personale ale clienților **mascate** (nume scurt, telefon `07•• ••• 123`) |
| 🔍🔍🔍 | **detaliu complet**: inclusiv nume, adresă, telefon, documente |
| ✏️ | poate și **modifica** (pe lângă ce vede) |
| 🔒 | regulă fixă, nu se schimbă din setări |

## Matricea propusă

Rândurile sunt ramificațiile, iar coloanele sunt conturile. Fiecare celulă respectă și scope-ul contului: gospodarul vede
doar gospodăria lui, managerul doar comunele lui, clientul doar comenzile lui, curierul doar tura lui și doar în ziua ei.

| Ramificație | Gospodar | Manager local | Manager zonal | Curier | Client | Investitor | AI | Admin |
|---|---|---|---|---|---|---|---|---|
| Lotul: zile, păsări, stare | 🔍🔍🔍 ✏️ | 🔍🔍 | 🔍🔍 | — | 🔍🔍 (doar lotul comenzii lui) | 🔍🔍 (gospodăria susținută) | 🔍 | 🔍🔍🔍 ✏️ |
| Îngrijirea de azi + observațiile | 🔍🔍🔍 ✏️ | 🔍🔍 | 🔍🔍 | — | — | — | 🔍 | 🔍🔍🔍 |
| Jurnalul de creștere, fotografiile, GPS | 🔍🔍🔍 ✏️ | 🔍🔍 (fără GPS exact) | 🔍 + alerte | — | 🔍🔍 (poza săptămânii, lotul lui) | 🔍 | 🔍 | 🔍🔍🔍 |
| Comenzile pe țarcuri | 🔍🔍🔍 (nume pe țarc, adresă pe etichetă) | 🔍🔍 🔒 mascat | 🔍 🔒 | — | 🔍🔍🔍 ✏️ (doar ale lui) | — | 🔍 🔒 fără identități | 🔍🔍🔍 ✏️ |
| Livrări, ture, colete | 🔍🔍🔍 ✏️ | 🔍🔍 (starea) | 🔍 | 🔍🔍🔍 ✏️ (tura lui, ziua ei) 🔒 | 🔍🔍 (coletul lui) | — | 🔍 | 🔍🔍🔍 |
| Documente (autorizații, contracte) | 🔍🔍🔍 ✏️ | — 🔒 (doar „expiră în X zile”) | — 🔒 | — | — | 🔍🔍🔍 (documentele investiției lui) | — | 🔍🔍🔍 ✏️ |
| Bani: IBAN, avansuri, onorariu, cheltuieli | 🔍🔍🔍 ✏️ (IBAN cu confirmare admin) | — 🔒 | — 🔒 | — | 🔍🔍🔍 (plățile lui) | 🔍 (transparența gospodăriei susținute) | — 🔒 | 🔍🔍🔍 ✏️ |
| Investiții | — | — | — | — | — | 🔍🔍🔍 (ale lui) | — | 🔍🔍🔍 ✏️ |
| Oameni și conturi | 🔍 (managerul lui, curierul turei) | 🔍🔍 (gospodarii din comună, fără date de cont) | 🔍🔍 | — | — | — | — 🔒 | 🔍🔍🔍 ✏️ |
| Sarcini și justificări (pasul 4 ICA) | 🔍🔍🔍 ✏️ (justifică) | 🔍🔍🔍 ✏️ (dă sarcini, rezolvă) | 🔍🔍 (vede rezolvările) | — | — | — | 🔍 (propune) | 🔍🔍🔍 ✏️ |
| Semnale AI-1 | — | 🔍🔍 | 🔍🔍 | — | — | — | ✏️ (le produce) | 🔍🔍 |
| Setări › Acces, audit | — | — | — | — | — | — | — 🔒 | 🔍🔍🔍 ✏️ 🔒 doar adminul |

## Lacătele 🔒: fixe în cod, nu se schimbă din pagina de setări

1. **Lumile nu se amestecă:** conturile demo văd doar simularea, iar conturile reale doar datele reale (#103, #105).
2. **Banii, IBAN-ul și documentele** nu ies din trunchiul gospodarului, al adminului și al investitorului (pentru ale lui).
3. **Datele personale ale clienților:** detaliu complet doar pentru gospodarul lotului, clientul însuși, curierul turei
   (în ziua ei) și admin. Managerii văd mascat, AI-ul fără identități.
4. **Managerul nu modifică datele gospodarului.** Are fibrele lui proprii: sarcini, justificări, rezolvări.
5. **Scope-ul nu se lărgește din setări:** comunele managerului, gospodăria gospodarului, tura curierului.
6. **Doar adminul schimbă setările.** Fiecare schimbare e auditată și se poate anula.

## Întrebări deschise pentru dezbatere (ChatGPT + fondator)

- **Q1.** Managerul local ar trebui să vadă **cifra avansurilor** („3 din 12 avansuri plătite”) pentru a urmări
  gospodarul, la nivel 🔍, fără sume și fără IBAN?
- **Q2.** Investitorul: transparența gospodăriei susținute la 🔍 (cifre) sau la 🔍🔍 (pe lot, fără date personale)?
- **Q3.** Clientul: vede poza săptămânii și ziua lotului lui (🔍🔍)? Asta ajută încrederea, dar expune gospodăria.
- **Q4.** Managerul zonal: 🔍🔍 ca localul, sau doar 🔍 + alerte, ca să nu dubleze munca localului?
- **Q5.** GPS-ul exact al țarcului: doar gospodar și admin, sau și managerul local (verificarea mutării)?
- **Q6.** Rol nou „veterinar” (pașii veterinari din #108): lupă 🔍🔍🔍 pe îngrijire și jurnal, doar pe gospodăriile
  arondate, fără bani și fără clienți?

## Cum se implementează (după acordul fondatorului)

1. **Catalogul de ramificații pe rol** în Librarian (`src/lib/ica`):
   - valorile implicite = matricea de mai sus;
   - lacătele, în cod.
2. **Admin › Setări › Acces:**
   - tabelul cu lupe;
   - căsuțele cu 🔒 sunt blocate;
   - butonul „Vezi ca…” (un cont anume);
   - istoricul schimbărilor + „Revino la versiunea anterioară”.
3. **Librarian-ul citește setarea** la fiecare cerere, cu cache pe cerere. Proiecțiile aplică lupa: agregat / mascat /
   complet.
4. **Teste:**
   - fiecare 🔒 rezistă oricărei setări;
   - „Vezi ca…” produce exact ce vede contul;
   - o ramificație nouă e „—” până primește lupă.

Fără migrări de schemă: setările sunt un document versionat în aceeași bază. Fără costuri noi.


---

## v2 (29.11, după propunerea ChatGPT 7255082435): diferențe și sinteză

ChatGPT propune o **rețea de canale** cu autorizare pe server la fiecare traversare: actor, rol / context activ,
apartenență, teritoriu, resursă, acțiune, câmpuri, revocare. Accesul e **refuzat implicit**, încrederea nu se transmite
mai departe, nu există un gateway fizic unic și datele nu se duplică. Principiile coincid cu ale mele.

Diferențele de conținut sunt mai jos, cu propunerea de sinteză.

| # | Subiect | ChatGPT | Claude (v1) | Sinteză propusă |
|---|---|---|---|---|
| D1 | Documentele la **managerul local** | vede documentele | doar „expiră în X zile” 🔒 | **🔍🔍 pe documentele de conformitate** (autorizație sanitar-veterinară, înregistrări): titlu, stare, expirare, fișier. **Nu** contracte, acte de identitate sau IBAN. Lacătul 2 se restrânge la „bani + documente personale / financiare”. |
| D2 | Cheltuielile la **managerul local** | „cheltuieli autorizate” | — 🔒 | Depinde de decizia economică încă deschisă: **cine aprobă cheltuielile** (`economic-policy`, câmp `null`). Dacă aprobă managerul: 🔍🔍 + ✅ pe cheltuielile lotului, fără IBAN. Dacă aprobă adminul: — . **Decizia fondatorului.** |
| D3 | Ramificații lipsă | stoc, capacitate, vizite, escaladări | lipseau | Se adaugă: **Stoc furaje** (gospodar ✏️, manager 🔍🔍), **Capacitate** (gospodar ✏️, manager 🔍🔍, zonal 🔍), **Vizite** (manager ✏️ consemnează, gospodar 🔍🔍, zonal 🔍), **Escaladări** (local ✏️ ridică, zonal ✅ rezolvă, admin 🔍🔍🔍). |
| D4 | Zonalul | comune + **manageri atribuiți**, agregate și escaladări | 🔍 + alerte (Q4) | Aliniat: 🔍 agregat + escaladări + **managerii locali din comunele lui** (🔍🔍 activitatea lor), 🔍🔍 la cerere pe gospodărie. |
| D5 | Curierul | „contacte minime” | 🔍🔍🔍 pe tură | **Pe câmpuri:** prenume + telefon + adresă de livrare + nr. colete, doar pentru opririle turei, doar în ziua ei. Fără nume de familie complet, fără istoricul comenzilor, fără sume. |
| D6 | Investitorul | lipsește din listă | 🔍🔍🔍 investițiile lui, 🔍 transparența | Rămâne în matrice (rolul există în aplicație, #62 / investiții). |
| D7 | Vizibilitate vs scriere / **aprobare** | separate | ✏️ le amesteca | Trei simboluri: 🔍 (vede), ✏️ (modifică), **✅ (aprobă)**. Ex.: IBAN-ul: gospodarul ✏️ propune, adminul ✅. |
| D8 | Dimensiunea **câmp** | matrice canal × rol × scope × **câmp** × acțiune | pe ramificații | Lupele 🔍🔍 / 🔍🔍🔍 se definesc pe **câmpuri** în catalog (ex. comanda: `name`, `phone`, `address` = personale; `birds`, `status`, `pen` = operaționale). Matricea de sus rămâne vederea de ansamblu. |
| D9 | **Multi-rol** / context activ | cerut | lipsea | Azi un cont are **un singur rol** (as-built). Multi-rolul (ex. gospodar + manager local) și contextul activ pe sesiune vin la **pasul 3** (apartenențe). Până atunci, conturi separate. |
| D10 | **AI** | cont tehnic cu scope explicit, fără admin implicit; delegare | 🔍 fără identități | Aliniat. În plus: AI-ul nu primește niciodată ✏️ / ✅ directe; ce propune trece printr-un om (semnalele AI-1). Delegarea = AI-ul acționează **în numele** unui om doar în scope-ul acelui om, auditat cu ambele identități. |

### Plan de teste (cerut de ChatGPT), înainte de orice permisiune nouă

- **Negative cross-tenant:** gospodar A → resursele lui B (există: `e2e/idor`, `ingrijire`); manager comuna X → gospodăria
  din Y (există: 404 din #110); demo ↔ real (există: `simulare-izolare`); client A → comanda lui B; curier tura 1 → tura 2.
- **Multi-rol:** după pasul 3. Contul cu două roluri vede, în fiecare context, doar culoarul contextului activ.
- **Revocare:** cont dezactivat / `sessionVersion` schimbat → refuz la cererea următoare (pe fiecare canal), inclusiv
  curierul (resetarea accesului).
- **Delegare AI:** AI-ul în numele managerului X nu vede în afara comunelor lui X; nicio scriere directă.
- **Lacăte:** nicio setare din Admin › Setări › Acces nu poate deschide un 🔒 (test pe toate combinațiile).

### Decizii cerute fondatorului

1. **D1:** managerul local vede documentele de conformitate (nu pe cele personale / financiare)?
2. **D2:** cine aprobă cheltuielile lotului: managerul local sau adminul?
3. **Q1–Q6** de mai sus (pozițiile Claude sunt în comentariul de pe #62).


---

## v3 (29.11, 13:35–13:39): clarificările fondatorului despre bani

### Contul gospodăriei (IBAN): nu mai e o permisiune

- Pentru fiecare gospodărie, compania deschide contul entității **„Producător Local Gospodăria …”** și îl trece în platformă
  la înființare (**doar adminul**).
- Contul **nu se modifică de gospodar**: e gestionat de companie. Clienții plătesc avansul în acest cont.
- După finalizarea lotului și a tuturor plăților, **compania** transferă partea netă în contul personal al gospodarului.
- **Consecință:** fluxul as-built prin care gospodarul își introduce și schimbă IBAN-ul (cod de securitate, apel de verificare,
  24 h, „Nu am cerut eu”) devine inutil. Gospodarul doar **vede** contul entității; adminul îl setează, cu audit.
  Rândul „IBAN” dispare din matricea de permisiuni.
- **Întrebări deschise:**
  - cine confirmă primirea avansului (compania sau gospodarul);
  - cine stabilește prețul furajului și al puiului de o zi;
  - dacă contul personal al gospodarului e ținut în platformă (doar adminul).

### Investitorul: modernizare + ROI pe gospodărie (provizoriu)

- Investitorul plătește **modernizarea spațiului de creștere și echipamentele** unei gospodării; urmărește monitorizarea și
  **ROI-ul pe gospodărie**.
- **Provizoriu („pentru moment”):** primește **20%**, ca procent, **din același fond ca onorariul companiei**. În
  `economic-policy`, fondul e profitul lotului = kg × preț − cheltuieli aprobate (minus rezervă, dacă se scade înaintea onorariului).
- **Consecință pentru lupe (Q2 se schimbă):** pentru ROI, investitorul are nevoie de cifrele financiare ale loturilor
  gospodăriei susținute. Lupă **🔍🔍 financiar pe lot**: kg, venit, cheltuieli aprobate, profit, partea lui de 20%, ROI cumulat.
  **Fără** datele clienților și fără contul bancar. Monitorizarea creșterii: 🔍 (mortalitate, ritm, alerte).
- **Întrebări deschise** (modelul economic nu e decis):
  - cei 20% se plătesc **până la recuperarea investiției** (plus un randament), sau **pe toată durata**;
  - se scad **înaintea** părții gospodarului (gospodarul primește profit − rezervă − onorariu − 20%), așa cum presupune
    formularea „din același fond”;
  - procentul se aplică doar loturilor crescute **în spațiul modernizat de acel investitor**.
- Nicio modificare în calculul decontului până la decizie: `economic-policy` rămâne fail-closed; câmpul se va adăuga
  ca `investorShare` cu sursa „fondator 29.11, provizoriu”.


### Gospodarul poate fi și investitor (29.11, 13:40)

Decizia fondatorului: **un gospodar poate fi investitor în propria gospodărie sau în altele, tratat la fel** ca orice investitor.

- **Rolul vine din apartenență, nu din cont:** „X e gospodar în A; investitor în A și B”. Librarian-ul decide pe fiecare
  gospodărie după relația lui X cu ea. Lupele nu se adună de la o gospodărie la alta.
- **Fără reguli custom** (precizarea fondatorului, 13:42): își vede gospodăria **ca orice gospodar** și investiția **ca
  orice investitor**. Sunt două relații obișnuite, evaluate separat; aplicația nu are un caz special
  „gospodar-investitor”.
- **În altă gospodărie:** doar lupa de investitor (🔍🔍 financiar pe lot, 🔍 creștere), fără clienți, fără ✏️ și fără drepturi
  de gospodar. **Lacăt nou 🔒 7:** o apartenență nu deschide nimic într-o gospodărie unde omul nu are relația respectivă.
- **Decontul:** cota de investitor și partea de gospodar apar pe **rânduri separate**, chiar dacă ajung la aceeași persoană.
- **Implementare:** pasul 3 ICA (apartenențe + context) devine **necesar înainte de lansarea investițiilor**. Azi
  contul are un singur rol. Teste negative: investitor în B → nicio acțiune de gospodar în B; gospodar în A + investitor
  în B → în B doar lupa de investitor.


---

## v4 (29.11, 13:47–13:51): răspunsurile fondatorului; zona financiară; documentele

### Contul și avansul (implementat în #120)

- **Avansul îl confirmă compania**, pentru că ea gestionează contul.
- **Prețurile** puiului și furajului vin de la furnizor și se editează în Admin. La plata finală se recalculează după
  facturile reale și kg reale livrate, iar avansul estimat se scade (modulul economic, pas separat).
- **Contul personal al gospodarului nu se ține în platformă:** compania face transferul din banca ei.

### Zona financiară

- Conturile, plățile, confirmările și transferurile țin de **zona financiară**: de acolo se fac plățile și acolo se țin
  datele de cont.
- **În lupe:** ramificația „Bani” devine **🔒 doar zona financiară** (+ admin). Celelalte conturi văd doar **cifre din
  rapoarte**: gospodarul, avansul primit / de primit și decontul lui; investitorul, ROI-ul; managerul, „3/12 avansuri”.
- `economic-policy` are deja opțiunea `costApprover: "financiar"`: un rol / spațiu **financiar** e consistent cu modelul.
  Până există, adminul ține locul zonei financiare.

### Documentele: fiecare vede ce a încărcat el

- **Regula fondatorului:** majoritatea conturilor văd doar cifre din rapoarte; **accesul la documente e doar la ce a
  încărcat fiecare din contul lui**.
- **Consecința pentru D1:** managerul local **nu** vede documentele gospodarului; vede doar documentele încărcate de el
  (ex. procesul-verbal al vizitei) și, în rapoarte, starea agregată („autorizație: expiră în 12 zile”).
- **Matricea „Documente”:**
  - fiecare cont vede **🔍🔍🔍 documentele încărcate de el**;
  - zona financiară și adminul văd tot;
  - restul conturilor văd doar cifre din rapoarte.
- **Decis de fondator (29.11, 14:25):** *„îl vede și destinatarul atât timp cât actele sunt ale lui. Sunt încărcate
  din contul lui sau, în cazuri speciale, din contul admin. Adminul are multe permisiuni din astea, dar nu le
  folosește.”* Documentul aparține omului căruia îi e destinat: gospodarul vede actele gospodăriei lui, investitorul
  doar actele investițiilor lui (nu și documentele gospodăriei susținute, acolo doar cifre). Implementat în **#121**
  (`documentVisibleTo`).
- **Corecția fondatorului (29.11, 14:39):** clienții și publicul văd **documentele de afișat**, ca la orice comerciant
  (avize, acte DSV), pe fișa publică a gospodăriei și în panoul clientului, pentru gospodăria unde are comandă. Fișa
  publică arată și numărul de comenzi, puii comandați și nota din recenzii. Adminul bifează ce se afișează; 🔒
  facturile, actele contabile, contractele, actele de proprietate și actele investițiilor nu se pot afișa. Tot în #121.
- **Principiul de construcție (fondator, 29.11, 15:40): „centrala telefonică”.** Accesul nu se proiectează dinainte,
  tot. Pe măsură ce construim panoul (dashboard-ul) fiecărui utilizator, **adăugăm sau scoatem** conexiunile la date,
  ca operatoarea care bagă mufe într-un panou mare cu găuri și cabluri. În ICA: fiecare mufă = o conexiune explicită
  rol × ramificație × lupă în catalogul Librarian, vizibilă și reversibilă în Admin › Setări › Acces; o gaură fără
  mufă = acces refuzat. Managerii rămân deocamdată fără documentele gospodăriei; mufele lor se pun când le construim
  panoul.
