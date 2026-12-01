# Sugestii uitate

Listă de sugestii și pași rămași, adunați din discuții. La expresia **„sugestii uitate”** se citește lista și se
actualizează (se bifează ce s-a făcut, se adaugă ce apare nou).

_Ultima actualizare: 28 noiembrie 2026_

## De construit (etapele următoare)

- [ ] (29.11.2026) MASTER: cont demo de **investitor** în simulare (azi simularea are manageri, gospodari, clienți; curierul intră cu PIN pe tură, fără cont).
- [ ] (29.11.2026) MASTER: A01/A07 pe date reale după aprobarea mufelor VAMA (V01–V06) și a surselor pentru curieri, furnizori, heatmap-uri.
- [ ] (29.11.2026) MASTER/A19: publicarea versionată a configurației VAMA (aprobare, rollback) — cere decizia fondatorului.

- [x] **Modelul „un lot pe rând + țarcuri de 40”** (PR #27) (vezi `plan-platforma.md` §1b): capacitate din numărul de țarcuri,
      subloturi pe țarcuri pornite la 40 de precomenzi, etapele 0–21–60 zile, greutate 4,8 kg (22 nov. 2026).
      Include **alocarea automată** (fără alegerea lotului de către client) și alegerea clientului „împărțire în
      gospodării” / „aștept o gospodărie pentru toată comanda” când nu încape într-una singură.
- [x] **Monitorizarea creșterii** (PR #28): jurnalul gospodarului (mutarea zilnică a țarcului cu GPS, intervenții,
      mortalitate, verificări veterinare), poza la 7 zile, alerte în admin („Monitorizare creștere”), traseul țarcurilor
      pe hartă și jurnalul vizibil clientului în „Comanda mea”.
- [x] **Pagina publică cu cifrele companiei** (PR #29, `/cifre`, link în footer): bani intrați în gospodării,
      venituri, cheltuieli, profit, taxe, investiții, gospodării, pui buc./kg, furaj; doar înregistrări confirmate.
- [ ] **Greutatea reală la livrare** (cântărită) pentru cifrele publice – acum kg sunt estimate (4,8 kg / pui).
- [ ] **Poziția live a țarcului** pentru client: acum se vede ultima mutare notată (cu GPS); live real ar cere un
      senzor GPS pe țarc – de discutat.
- [ ] **Harta suprafeței măsurate** (conturul pășunii desenat la verificarea în teren) – de adăugat peste traseul țarcurilor.
- [x] **Investiții cu rambursare** de către gospodar, la fiecare lot vândut (PR #35): rata pe pui livrat se setează pe
      fiecare investiție; ratele se înregistrează pe lot; progresul îl văd adminul, investitorul și gospodarul.
- [ ] **Suma reținută pe pui** la rambursare: **de stabilit** (22 nov. 2026).
- [ ] **Anularea comenzii după plata avansului** – de gândit (22 nov. 2026): dacă alt client preia comanda anulată
      (integral sau parțial, aceiași pui din același țarc), avansul se poate rambursa integral sau proporțional cu puii
      preluați; dacă nu o preia nimeni, de stabilit ce se întâmplă cu avansul (puii și furajul sunt deja cumpărați).
      De gândit: lista de așteptare care preia automat locurile, termenul până la care se poate anula, cine returnează
      banii (gospodăria, direct clientului) și cum apare în registru și în contract.
- [ ] **Căutare în Admin → Precomenzi** după număr, nume sau telefon (propus pe 22 nov. 2026, fără răspuns).
- [ ] **Comenzi pentru congelator** (cantități mari) pe lângă cele pentru consum imediat – anunțate pe „În curând” (PR #36).
- [ ] **Alte produse din gospodărie** la precomandă: borcane, afumături, păstrăvi – anunțate pe „În curând”, cu înscriere
      de interes (PR #36); precomanda lor e de construit.

- [x] **Etapa 3 – gospodar:** registrul de cheltuieli pe lot + documente (SHA-256, verificare admin). Fișierele stau
      deocamdată în baza de date (max. 3,5 MB); pentru volum mare → Vercel Blob.
- [x] **Etapa 4 – investitor:** investiții, cronologie, contracte descărcabile, transparența gospodăriei susținute.
- [x] **Loturi din panou**: gospodarul propune, adminul aprobă (sau respinge cu motiv); locuri calculate din precomenzi;
      anularea precomenzii de către client.
- [x] **Notificări pe email** (client, gospodar, admin) – pleacă doar după configurarea Resend.
- [ ] **WhatsApp Business API** pentru mesaje automate (acum: linkuri WhatsApp manuale).
- [x] **Mesaj pe pagina de precomandă** cât timp site-ul e în construcție: „Comenzile se confirmă după lansare” (PR #35;
      dispare cu `UNDER_CONSTRUCTION=0`).
- [x] **Dashboard închis (stil „aerial + sticlă”) pentru gospodar și investitor**; adminul rămâne simplu.
- [x] **„Comanda mea” în același stil de dashboard** (PR #30): gospodăria de sus cu țarcurile („Puii tăi · țarcul N”),
      cadranul creșterii, avans / rest la livrare, drumul comenzii în 7 pași, poza săptămânii.
- [ ] **Imaginea aeriană reală a fiecărei gospodării** în dashboard (acum una comună, generată) + pozițiile reale ale
      țarcurilor din măsurătoarea în teren.
- [ ] **Designul site-ului** – de reluat (utilizatorul nu e mulțumit de varianta actuală; lucrăm împreună).
- [x] **Zonele de livrare și prețurile** editabile din admin (PR #33 prețuri, PR #34 Admin → Zone de livrare: zone noi,
      taxe, zile, localități, activare/dezactivare, pragul de livrare gratuită).
- [x] **Editarea gospodăriilor demonstrative** din admin (PR #36): Admin → Gospodării → Editează (salvat peste datele din cod).
- [ ] **Modele de documente**: contract de consultanță pentru gospodari, contract de investiție, chitanță pentru avansul
      de hrană – de redactat cu juristul și încărcat în platformă.
- [ ] **Backup** periodic al bazei de date (Neon are istoric; de verificat planul).
- [ ] **Pozele de la livrări** mutate pe Vercel Blob când crește volumul (acum stau în baza de date).
- [ ] **Google Maps** (opțional): geocodare și distanțe reale pe drum pentru trasee (acum OpenStreetMap + calcul propriu).
- [ ] **Bază de date relațională completă** (schema Prisma) când crește volumul de date.

- [ ] **Clip animat real în hero** (Higgsfield, image-to-video): necesită plan plătit Higgsfield. Acum scena e animată
      în cod (nori, iarbă în vânt, semințe). Clipul se pune în `public/images/poveste/` și înlocuiește animația din cod.
- [ ] **Imagini Higgsfield pentru gospodării** (profilurile au încă imagini de rezervă) și pentru paginile interioare.

- [x] **Navigare clară** (PR #32): traseul „Acasă › …” pe site, „Panou admin › …” în panouri, iar pe telefon
      „← Înapoi la <pagina părinte>”.
- [ ] **Limitele pe IP pentru PIN** (SEC-007, 23 nov. 2026): 30 verificări/oră și 30 cereri/zi pe aceeași adresă IP.
      Clienții din aceeași rețea mobilă pot avea același IP (NAT) – de reevaluat după lansare, din jurnale.
- [x] **Admin › Astăzi + navigare de telefon ca într-o aplicație** (27 nov. 2026): bara de jos cu 4 taburi + „Meniu”,
      tabelele late devin carduri pe telefon.
- [x] **Același stil „Astăzi” pentru gospodar și investitor** (27 nov. 2026): gospodarul are „De făcut azi” (alerte
      de creștere, livrarea de azi, documente care expiră, jurnalul zilei, avansuri, colete, loturi de aprobat) și bara
      de jos cu cele 5 secțiuni; investitorul are aceeași navigare.
- [ ] **Notificare zilnică pentru gospodar din „De făcut azi”** (27 nov. 2026): aceeași listă, trimisă dimineața
      (SMS / e-mail prin outbox), cu legătura spre panou – pasul spre sarcinile zilnice din planul de scalare.
- [x] **Instalare ca aplicație (PWA)** (27 nov. 2026, unit în #97 pe 28 nov.): manifest + iconiță, ca panoul să se
      deschidă din ecranul telefonului fără bara browserului.
- [x] **Sarcinile zilnice de îngrijire în aplicație** (cerința fondatorului, 28 nov. 2026; mandat #62 7244222987):
      „Îngrijirea de azi” în panoul gospodarului: pașii programului lotului (hrană și apă de două ori, starea puilor,
      adăpostul în zilele 0–20, mutarea țarcului de la ziua 21, poza la 7 zile), fiecare cu „Făcut”; observația e
      opțională și o vede managerul local; mutarea și poza se bifează din jurnal (PR `claude/sarcini-ingrijire`).
- [ ] **Notificare push dimineața** pentru îngrijirea de azi (28 nov. 2026): service worker + Web Push peste PWA (#97);
      cere chei VAPID (secret nou, în lista de autorizări) și acordul gospodarului pe telefon. Pas separat.
- [ ] **Pașii veterinari în program** (vaccinări, tratamente): doar după ce îi stabilește medicul veterinar.
- [ ] **Neon: curățarea automată a branch-urilor** (amânat de fondator, 28 nov. 2026): secretul GitHub
      `NEON_API_KEY` (+ `NEON_PROJECT_ID`); pașii se dau fondatorului când reluăm.
- [x] **Izolarea simulării** (P0, 28 nov. 2026): precomenzile reale nu mai intră în loturile din „rădăcina temp” (#103,
      unit); managerii demo văd doar gospodăriile simulării, cei reali doar pe cele reale (`claude/simulare-scope-manager`).
      De făcut de fondator: închiderea precomenzilor la loturile demonstrative deschise din Admin → Loturi.
- [ ] **Direcție de design: bara laterală „glassy”** (27 nov. 2026, cerută de fondator – de ținut cont la toate
      modificările următoare de panou). Model: „Glassy Sidebar V5” (code.xr). Ce păstrăm din el:
      - panou flotant cu colțuri foarte rotunjite, fundal translucid (blur) peste imagine / culoare caldă;
      - stare **extinsă** (logo + nume spațiu, căutare „Caută pagini” cu ⌘K, grupuri „Principal / Lucru” cu titluri mici,
        element activ ca „pastilă” cu contur, contoare rotunde, puncte de stare, sub-elemente cu linie de arbore,
        comutator mod de noapte, utilizatorul jos) și **restrânsă** (doar iconițe, aceleași contoare ca bulină,
        numele în etichetă la trecere/atingere), cu butonul ‹ › pe margine;
      - aplicat la: bara din dreapta (desktop) din Admin / gospodar și foaia „Meniu” de pe telefon.
- [ ] **Dashboard admin mai atractiv pentru verificări și teste** (27 nov. 2026, cerut de fondator): de lucrat pe
      design împreună cu bara „glassy” (vezi mai sus). Pas 1 făcut (01.12.2026): MASTER pe telefon refăcut
      (antet compact, foaie de meniu, sarcini atingibile, hartă A01 pe România). Rămâne bara „glassy” pe PC.
- [ ] **Română / engleză** – amânat de utilizator (22 nov. 2026); întâi site-ul public, apoi panourile.
- [ ] **Comentariile din recenzii pe fișa publică** (29 nov. 2026): amânat de fondator („nu necesită discuție acum”);
      azi se publică doar nota medie.

- [ ] (30.11.2026) Comuna gospodăriei editabilă din fișa gospodăriei (acum se ia din localitatea cererii; contează pentru teritoriul managerului).
- [ ] (30.11.2026) Investitorul își rezervă singur contribuția din panou (acum adminul confirmă banii primiți în Regim › Finanțare).
- [ ] (30.11.2026) Canal propriu de cont pentru client la precomandă („vreau cont”), pe lângă invitația din Admin.

- [x] **Paletele temporare pe roluri** (handoff #62, 01.12.2026; făcut în PR-ul „palete pe roluri”): PR separat după telecomanda Client; registru central
      de teme, tokenuri semantice, numele rolului în antet. MASTER = Amethyst, Admin = Royal Sapphire (decizie fondator).
- [ ] **Telecomanda Client — rest**: desktop rafinat după primul feedback; legarea contractului semnat (încărcat de
      gospodar cu numărul comenzii) e gata, dar gospodarii trebuie anunțați să atașeze factura de avans la comandă.

## De configurat (Vercel / servicii)

- [ ] **SMS pentru PIN-ul clientului** (Twilio): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` în Vercel. Până atunci
      PIN-ul pleacă pe email (dacă e configurat Resend) sau apare în Admin → Precomenzi, cu buton „Trimite pe WhatsApp”.

- [ ] **SESSION_SECRET** în Vercel → Environment Variables (minimum 32 de caractere aleatorii), apoi Redeploy.
      **Obligatoriu înainte de merge la PR-ul de securitate (SEC-001)**: fără el, autentificarea și PIN-urile se opresc.
- [ ] **Resend** (`RESEND_API_KEY`, `EMAIL_FROM`, ex. „Puii mei <comenzi@puiimei.ro>”): emailul cu linkul
      „Comanda mea” și celelalte emailuri pleacă doar după configurare.
- [ ] **Vercel Blob** pentru fișiere mari (opțional; documentele merg și fără, până la 3,5 MB).
- [ ] **`ADMIN_NOTIFY_EMAIL`** în Vercel: adresa care primește alertele (precomenzi, solicitări, mesaje).
- [x] **Conectorul Higgsfield** conectat (plan gratuit: doar modelul de imagini `z_image`, fără video).

## De completat pe site

- [ ] **Datele de plată ale fiecărei gospodării** (titular, IBAN, bancă, preț furaj): Contul meu → Vedere gospodar →
      „Contul pentru avansul de hrană”. Fără ele, clienții nu pot plăti avansul.
- [x] **Prețul pieței editabil din admin** (PR #33): Admin → Prețuri (piață + adaos, cu istoric). Implicit 30 lei/kg + 20%
      = 36 lei/kg; de actualizat periodic (surse: industrial ~35 lei/kg, pui de țară ~55–60 lei/kg în București, 2026).
- [x] **Fără livrare gratuită** (decizie 22 nov. 2026); pragul se poate pune oricând din Admin → Zone de livrare.
- [ ] **Prețurile implicite din avans:** furaj 3,50 lei/kg și pui de o zi 7 lei/pui sunt orientative
      (`src/lib/pricing.ts`); fiecare gospodărie își setează prețurile reale în panou.

- [ ] **Fotografii reale** ale gospodăriilor în `public/images/gospodarii/` (acum se afișează imagini de rezervă).
- [ ] **Datele gospodăriilor** sunt demonstrative: 5 gospodării în Moldova-Sulița, Fundu Moldovei, Vatra Moldoviței,
      Ciocănești, Breaza (22 nov. 2026); nu mai există loturi demo. De înlocuit cu cele reale.
- [ ] **După merge la #30**: Admin → Utilizatori → „Șterge datele de test” (scrii STERG) pe site-ul live, ca să plece
      precomenzile, loturile, pozele și documentele de test.
- [ ] **Conturile de test**: Admin → Utilizatori → „Creează conturile de test” (parolele apar o singură dată).
- [ ] **Conturile reale** ale gospodarilor și investitorilor, create din Admin → Utilizatori și trimise pe WhatsApp.

## La înființarea firmei (amânat de utilizator)

- [x] **Denumirea**: ECORATE S.R.L. (logo în `public/brand/`, frunza = „D” → ECORATED).
- [ ] **Datele companiei** în `src/lib/site.ts`: CUI, nr. Reg. Com., adresă, telefon (acum `+40 700 000 000`).
- [ ] **Modelele de contract** și chitanța pentru avansul de hrană, cu datele firmei.

## De verificat juridic

- [x] **Onorariul procentual** (ADR-001): înlocuit de economia în lei/kg (ADR-002, 29 nov. 2026).

- [ ] **Contractul de creștere** tripartit (client – gospodărie – ECORATE consultant), model în `/comanda/<cod>/contract`:
      clauza pentru pierderile de pui, semnarea electronică, datele firmei (22 nov. 2026).

- [ ] **Mai multe loturi simultane** în aceeași gospodărie (sau un singur lot pe rând, cu țarcuri pornite eșalonat) –
      ce permite legea pentru sacrificarea în gospodărie și vânzarea directă (22 nov. 2026).

- [ ] **Limita de păsări** pentru sacrificarea în gospodărie și vânzarea directă: am pus 10.000 / an (Ordinul ANSVSA
      6/2024, de verificat textul final) și 300 / lot (recomandare practică). De confirmat la DSVSA Suceava, plus
      zona în care e permisă vânzarea (județ / județe limitrofe).

- [ ] Rolul de consultant vs. intermediar; vânzarea directă și sacrificarea în gospodărie.
- [ ] Plata avansului pentru hrană direct gospodăriei (contract, chitanță/factură).
- [ ] Confirmarea primirii la livrare (să nu limiteze drepturile consumatorului).
- [ ] Formularea pentru investitori.
- [ ] GDPR: poziții GPS, fotografii, semnături, documente.

## La lansare

- [ ] **Grafica finală aprobată** (handoff #62): se aplică din aceeași configurație de teme înainte de lansare; până
      atunci paletele temporare rămân în preview.
- [ ] **Paletele pentru Curier, Reprezentant operațional, Financiar, Suport**: sunt în registru, se aplică când aceste
      roluri primesc panou propriu.

- [ ] Scoaterea ramei „UNDER CONSTRUCTION” (bandă negru-galben + text transparent): în Vercel `UNDER_CONSTRUCTION=0`,
      apoi Redeploy. Site-ul e live între timp („under construction live”).
- [ ] `MAINTENANCE_MODE` să rămână șters / `0` (altfel vizitatorii văd doar pagina „Site în construcție”).
