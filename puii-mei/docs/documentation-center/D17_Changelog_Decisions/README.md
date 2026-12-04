# PUII MEI — D17 Changelog Decisions

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Decizii și versiuni
- 29–30.11.2026: ICA/VAMA, 16 module, 150 pagini, MASTER.
- E01–E10: tarife lei/kg configurabile, separare principal/beneficiu/cash/profit.
- E06 Rev.02: finanțare individuală parțială/integrală; mutare la 100% confirmat în implementare, activare după verificare.
- 30.11: cerere conturi DEMO pentru toate perspectivele.
- 30.11: Documentation Center D01–D17.

PR-uri de referință: #130, #131–#138, #135 (checkpoint draft), #62 (coordonare). Starea fiecărui PR/deploy se verifică separat.

## Regula de schimbare
Orice PR funcțional actualizează documentele afectate, ID cerință, descriere, versiune, responsabil, teste și dovadă. Păstrează istoricul; diferențe între specificație/cod se înregistrează, nu se ascund.

## Registru deschis
Validări juridice/fiscale/veterinare; rute și conturi DEMO; schema completă as-built; proceduri de backup/restaurare testate; facturi și costuri reale; capturi interfețe live.

## As-built — 30.11.2026 (Claude)
- #139 Economie E01–E10: scenarii lei/kg configurabile, Balance Engine, piața de finanțare fără suprafinanțare, regula de 80 km; Simulation Center funcțional (circuit T001–T014, excepții). D02 / D14.
- Mediul DEMO (mandat 7265032314): gardă, conturi pe roluri reale, comutare de perspectivă auditată, link de activare unic, reset, mesaje oprite. D10 `MEDIU_DEMO.md`.
- Documentation Center în MASTER (`/master/docs`) și **Ajutor** pe fiecare cont (manualul profilului din D05). Documente AS-BUILT generate din cod (D05 roluri, D08 rute, D09 dicționar DB) + test de actualitate: **nicio modificare funcțională fără documentația aferentă**.

## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.
- Specificație transversală: [D19](../D19_Commercial_Architecture/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.

## Decizie fondator — 30.11.2026, 11:25
DEMO rulează pe baza actuală (toate datele de azi sunt fictive), fără bază separată; pornit / oprit din MASTER → Conturi DEMO, auditat. La lansare: se șterg datele și DEMO se oprește (D10 `MEDIU_DEMO.md`).

## Decizie fondator — 30.11.2026, 12:05–12:09 · circuitul-pilot
Golirea bazei din MASTER (`GOLESC BAZA`), apoi circuitul refăcut prin canalele reale, fiecare pas din contul responsabil
(managerul local evaluează cererile, măsoară terenul, pornește și predă implementarea). As-built: manager local cu acțiuni
proprii, finanțarea modernizării persistată pe gospodărie (deviz, contribuții, activare), loturi doar după activare,
conturi de manager / client din Admin › Utilizatori, legarea comenzilor de contul de client, MASTER → Proveniență,
scenariul `e2e/scenarii/circuit-pilot.spec.ts` + workflow manual „Circuit-pilot (live)”. D03 `CIRCUIT_PILOT.md`, D05 M03, D10.

## Checkpoint fondator — 30.11.2026, 14:46 · protecție temporară și matrice de gap
Protecția server-side pe ambele domenii (parolă din secret Vercel, cookie cu amprentă, acțiunile publice verificate pe
server), banda „Under construction” scoasă. Matricea de gap M00–M16 / UI01–UI18 și propunerea de izolare DEMO (ramură Neon,
fără ștergeri): D07 `GAP_M00-M16_UI01-UI18.md`. UI01–UI18 și noile module (Page Assistant, MASTER AI etc.) așteaptă
specificația exactă. Nu s-a pornit circuitul live, nu s-au șters date, nu s-au schimbat permisiuni reale.

## MASTER — bara paginilor fixă (30.11.2026, #144)
Cererea fondatorului: bara cu paginile modulului (A01 … A20) rămâne fixă sus, fără derulare orizontală (se așază pe mai
multe rânduri), iar paginile modulului activ apar și în panoul din stânga, sub ramura lui. Cod: `MasterShell.tsx`;
test: `e2e/master-a01.spec.ts`. Manual: D05 `MASTER.md`.

## Reconciliere UI01–UI18 / R01–R12 / C01–C10 — 30.11.2026, 16:30
Lista UI01–UI18 confirmată (checkpoint GPT pe #62). D07 v2: matrice ID → cod → ICA → VAMA → test → status, dependențe,
PR-uri etapizate P1–P10 și planul DEMO reversibil (ramură Neon, fără cutover). Fără implementare, migrare sau merge.
## UI11 Triple QR + Dual Photo — 30.11.2026 (#149)
Al treilea cod pe etichetă (gospodar) pentru predarea din gospodărie, cu fotografie; corelare cu ridicarea curierului
și primirea clientului; ridicarea fără predare = excepție auditată (nu blochează); stare comună în Admin › Livrări.
Mandat fondator 16:35: Claude completează, revizuiește și gestionează singur implementarea, cu teste pe faze.

## Digital Order Passport — 30.11.2026 (#150)
Proiecție pură din precomandă, lot, colet și decont (fără copii, fără date personale în intrări), afișată clientului și în
Admin › Comenzi; estimările viitoare marcate. Teste: `passport.test` (unit), `e2e/passport`.

## UI15 „Impactul nostru” — 30.11.2026 (#151)
Pagina publică `/impact`, distinctă de `/cifre`: indicatori agregați reali (decontări, investiții semnate, modernizări),
prag de publicare 3 gospodării, simularea exclusă, banner DEMO. Teste: `impact.test`, `e2e/impact`.

## UI06 Notification Center — 30.11.2026 (#152)
Cutia din aplicație per utilizator: tabelul nou `control.inbox` (turnul ICA v3, upgrade idempotent; un rând per
utilizator, plafonat la 200, actualizat atomic), alimentată de aceleași notificări ca e-mailul; clopoțel cu contor în
antet, lista pe `/notificari` (adminul: `/admin/notificari`, în spațiul lui). Excepțiile Triple QR notifică adminii.
Siguranță: catalogul demo se mai inserează doar la prima trecere pe turn, deci o versiune nouă după golirea bazei nu
readuce gospodăriile demo. Teste: `inbox.test`, `e2e/notificari`, upgrade v2 → v3 verificat local.
## Optimizare — 30.11.2026
Admin › Documente: cheltuielile citite o singură dată (nu o interogare pe gospodărie), totul în paralel.

## Grafica după machete pentru fazele noi — 30.11.2026, 20:40
Cererea fondatorului: „pentru fiecare modifică grafica după cum e macheta”. `/impact` după macheta 21 (hero, 4 + 3
indicatori cu pictograme și marcaj DEMO, clarificarea, 3 panouri: evoluția gospodăriilor, încasări / transferuri /
contribuții pe luni, schema pe regiuni de dezvoltare, banda de metodologie); contribuțiile achitate statului (taxe cu
document fiscal) și profitul „în validare” adăugate. Pașaportul comenzii cu etapele clientului (macheta 07); Triple QR ca
etape cu pictograme; predarea coletului, cererile și secțiunile managerului, notificările în stilul panourilor (06/05).

## Hartă reală peste tot — 30.11.2026, 21:31 (#155)
Cererea fondatorului: „integrează o hartă reală peste tot și preview pe zona localităților”. Leaflet + OpenStreetMap /
satelit Esri (fără chei; atribuirea obligatorie afișată). MASTER A01 pe hartă reală (întunecată / satelit / schemă),
widgetul MapRO din toate modulele MASTER, `/gospodarii` (toate gospodăriile), `/gospodarii/[slug]`, `/impact`, manager
(teritoriu, gospodărie, cereri), admin (gospodărie, cereri), gospodar și investitor (în locul imaginii ilustrative),
pagina comenzii clientului. Coordonatele localităților: fișa gospodăriei → căutare OpenStreetMap Nominatim (o dată per
localitate, cache în `settings`) → reședința județului (marcată „aproximativ”). Gospodăriile noi primesc coordonatele la
creare. Fără date personale pe hartă.

## MASTER pe telefon refăcut — 01.12.2026
Observația fondatorului (capturi de pe telefon): „neatractiv și neintuitiv”. Fără ramă „telefon în telefon” pe ecran
îngust, antet compact cu meniu în foaie de jos, taburi pe un rând, sarcini cu pași atingibili și progres, hartă A01
centrată pe România. Detalii în D15.

## Telecomanda Client (mobile-first) — 01.12.2026
Handoff GPT în #62 (19:10), confirmat de fondator (21:10). `/cont/client`: Comanda mea · Creștere · Ajutor; selector de
comenzi; cartonașe pe țarc; țarc → jurnal, fotografii, gospodărie; livrarea ca acțiune principală la plecarea coletului.
Decizia fondatorului (21:15): clientul vede **factura de avans** și **contractul client – gospodărie** ale comenzii lui;
celelalte facturi rămân la alte permisiuni. Acte legate de comandă prin câmpurile opționale `preorderId` /
`invoiceKind` (fără migrare). VAMA client: `clientMayOpen` (pur, testat) + `requireClientResource` (server, audit la refuz).
Paletele temporare pe roluri: PR separat (MASTER = Amethyst, Admin = Royal Sapphire, decizie fondator).

## Jurnalul Gospodarului pe sezon și pe țarc (04.12.2026)
Mutarea în sezonul de vară și așternutul în sezonul de iarnă folosesc sezonul lotului și ziua fiecărui țarc pornit.
Azi și detaliul Managerului citesc aceleași notări pe țarc; iarna nu apar alerte de mutare. Confirmarea schimbării
așternutului nu colectează poziția. Nu se modifică notările existente, durata implicită sau rutele. Probe mobile:
`e2e/ingrijire.spec.ts`. Schema de stocare rămâne aceeași (un tip nou în jurnalul existent).

