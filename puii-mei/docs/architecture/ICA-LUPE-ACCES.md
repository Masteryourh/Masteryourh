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
