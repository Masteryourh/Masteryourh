# PUII MEI — D03 · Circuitul-pilot (as-built, 30.11.2026)

Decizia fondatorului (30.11.2026, 12:05–12:09): se golește baza (date fictive), apoi circuitul se reface **doar prin
canalele reale**, fiecare pas din **contul responsabil** (nu totul din admin), iar proveniența fiecărei înregistrări se
vede în MASTER → **Proveniență** (`/master/trasabilitate`).

## Golirea bazei
MASTER → Conturi DEMO → „Golește baza” (DEMO activ, confirmare scrisă `GOLESC BAZA`, auditat). Se șterg toate conturile
(în afară de administratori) și toate înregistrările. Rămân: prețurile și setările (calculele reale), zonele de livrare,
sursele legislative, jurnalul de audit (append-only) și machetele (acte, facturi, fotografii teren — fișiere din cod).

## Pașii și cine îi face
| # | Pas | Cont / canal | Rută |
|---|-----|--------------|------|
| 1 | Cerere gospodărie / investitor | public | `/devino-partener` |
| 2 | Cont manager local (comuna = teritoriul) | admin → invitație; managerul își alege parola | `/admin/utilizatori` |
| 3 | Vizită de evaluare, recomandare | **manager local** | `/cont/manager/cereri` |
| 4 | Aprobare: gospodăria din cerere (comuna = localitatea din cerere) | admin | `/admin/parteneri` |
| 5 | Cont gospodar | admin → invitație | `/admin/utilizatori` |
| 6 | Suprafața declarată + actul | **gospodar** | `/cont/gospodar#teren` |
| 7 | Măsurătoarea în teren | **manager local** | `/cont/manager/gospodarii/<slug>#teren` |
| 8 | Confirmarea suprafeței | admin | `/admin/gospodarii/<slug>/regim#teren` |
| 9 | Investitori + investiții semnate | admin | `/admin/utilizatori`, `/admin/investitii` |
| 10 | Deviz + contribuții (fără suprafinanțare) | admin | `…/regim#finantare` |
| 11 | Implementare (după 100%) → lucrări gata | **manager local** | `/cont/manager/gospodarii/<slug>#finantare` |
| 12 | Activarea (după verificare) | admin | `…/regim#finantare` |
| 13 | Lot propus | **gospodar** (refuzat dacă modernizarea nu e activată) | `/cont/gospodar#loturi` |
| 14 | Aprobarea lotului | admin | `/admin/loturi` |
| 15 | Comenzi | public | `/precomanda` |
| 16 | Cont client (comenzile cu același e-mail se leagă) | admin → invitație; clientul se activează | `/admin/utilizatori`, `/cont/client` |

Stările finanțării (`src/lib/funding.ts`): disponibil → parțial → finanțat → implementare → verificare → activat.
Gospodăria cu program de modernizare primește loturi (deci comenzi) **doar după activare**; comenzile peste capacitatea
activă rămân în așteptare și primesc automat locurile eliberate.

## Scenariul de verificare
`e2e/scenarii/circuit-pilot.spec.ts`: 8 gospodării (160–280 pui/lot), G1–G5 activate, G6 în implementare, G7–G8 parțial
finanțate; 1200 de pui comandați (12 × 100) ⇒ listă de așteptare. Rulează în CI (bază de test) și, manual, pe site-ul
live: GitHub → Actions → **Circuit-pilot (live)** (secrete `PROD_ADMIN_USER`, `PROD_ADMIN_PASSWORD`, adăugate de
fondator; opțional golirea, cu `GOLESC BAZA`). Parolele conturilor create se generează aleator, doar în memorie.

## Limite cunoscute
- Comuna gospodăriei se ia din localitatea cererii; nu se editează încă din fișa gospodăriei.
- Investitorul nu rezervă singur contribuția din panou; adminul confirmă banii primiți.
