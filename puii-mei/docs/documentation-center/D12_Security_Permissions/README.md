# PUII MEI — D12 Security Permissions

Versiune 0.1 | 30.11.2026 | Specificație de lucru. Funcțiile live, rutele și controalele trebuie confirmate prin dovezi as-built. Nu constituie autorizare de lansare.

## Politici de acces
Identități individuale, principiul accesului minim, rol și domeniu, autorizare server-side și audit. MASTER nu ocolește mandate sau separarea mediilor. Conturi DEMO distincte, credențiale unice furnizate securizat, fără parole în repo. Revocare la schimbarea rolului, revizuire periodică, protejarea sesiunilor și documentelor. Teste defensive de acces autorizat/refuzat, fără exploatare.

## MASTER — consola fondatorului, deasupra M01–M16 (decizie confirmată)
Master este suprafața de control transversală, nu un duplicat al modulului Administrator M02. Bara laterală principală enumeră toate cele 16 module M01–M16, în ordine, cu M02 Administrator ca Central Command operațional. Selectarea unui modul schimbă suprafața de lucru și afișează navigarea secundară cu paginile aprobate ale modulului; Master poate consulta fiecare dintre cele 150 de pagini din aceeași sesiune, fără ieșire spre website sau schimbarea identității. M01 deschide administrarea/previzualizarea website-ului, nu o sesiune client anonimă. Home implicit propus: A01 Operational Map. Master are acces transversal la toate domeniile prin autorizare explicită VAMA, inclusiv configurarea conexiunilor, însă nu vede secrete brute și nu ocolește validările, mandatele, aprobările obligatorii, auditul sau separarea mediilor. Previzualizarea rolurilor este marcată distinct, fără impersonare implicită sau executare în numele altui utilizator. Navigare: meniu Master → modul → pagină; revenire la Master și breadcrumbs permanente. Fiecare modul păstrează designul propriu. Master este un shell de navigare și control, nu o pagină în plus pentru fiecare modul; totalul rămâne 150 pagini funcționale.

## MASTER — Audit General (decizie fondator 30.11.2026)
Suprafață transversală permanentă în bara MASTER, distinctă de cele 150 de pagini funcționale M01–M16. Un jurnal central de evenimente auditabile ICA, cu perspective specializate, nu copii ale aceluiași eveniment.
### Design și funcții
- Home audit: indicatori evenimente, aprobări, excepții, incidente, filtre perioadă, actor, rol, modul, entitate, categorie, acțiune, rezultat, severitate și ID corelație.
- Registru cronologic, panou detalii, comparație înainte/după unde este permis, legături către înregistrarea sursă și dovezi autorizate, cronologie corelată a ciclului/comenzii/lotului/decontării.
- Categorii: operațional, financiar/fiscal, veterinar, juridic, personal/utilizatori, agenți AI, VAMA, ICA și sistem. Export redactat conform permisiunii; accesul la audit și exportul sunt la rândul lor auditate.
- Eveniment: ID stabil, UTC și afișare locală, actor uman/agent/serviciu, rol efectiv, modul/pagină, entitate și domeniu, acțiune, rezultat, referință sursă, versiuni înainte/după dacă adecvate, justificare/aprobare, ID corelație și dovezi. Evenimentele sunt append-only prin flux autorizat; corecțiile sunt evenimente distincte, fără rescrierea istoricului.
- Nu înregistra secrete, parole, tokenuri, date bancare complete ori date personale excesive. Retenție și acces conform politicii validate; jurnal și dovezi separate, protejate, verificabile. MASTER nu ocolește restricțiile legale, mandatele sau autorizarea server-side.
### Perspective existente și conectare
A14/M11: controale gospodării, inspecții, rezultate veterinare, măsuri și reverificări; A20: audit tehnic și sistem; A07/M10: tranzacții, decontări, taxe și transferuri; M16: contracte/mandate; M12/A18: sarcini, propuneri, aprobări, execuție AI; A19/VAMA: acordări/revocări și versiuni; Interface Builder: modificări, validări, publicări și reveniri; celelalte module: evenimente relevante propriului domeniu. Public M01 nu expune jurnalul, doar agregări aprobate. V17 Sistem este catalogul de prize pentru audit, cu proiecții autorizate distincte după domeniu. Niciun drept de citire nu conferă drept de modificare a jurnalului.
### Acceptanță
Teste sintetice: corelarea evenimentelor de la onboarding până la livrare/decont; atribuire actor și rol; acces propriu vs altă gospodărie; evenimente corelate fără dublare; înainte/după redactat; export autorizat/refuzat; auditul accesului; integritate și retenție; fără date sensibile în jurnale. Claude verifică mecanismul as-built și reutilizează jurnalul existent dacă adecvat; nu introduce o a doua sursă de adevăr. Fără migrare/deploy neaprobată.



## Checkpoint R/C — 30.11.2026
- Specificație transversală: [D18](../D18_Risk_Management_Continuity/README.md). Integrare conceptuală; implementarea și validarea rămân distincte.

## Protecția temporară a site-ului (30.11.2026)
Server-side, în `src/proxy.ts` + `src/server/site-mode.ts`: cu `MAINTENANCE_MODE=1`, tot site-ul public (inclusiv
`/precomanda` și `/devino-partener`) arată doar pagina cu parolă (`/in-constructie`). Parola = `PREVIEW_KEY`, pusă doar în
Vercel › Environment Variables (niciodată în GitHub sau chat). La parola corectă (POST `/acces`) se setează un cookie
httpOnly cu **amprenta** parolei (nu parola), valabil 30 de zile pe `puiimei.ro` și `www.puiimei.ro`. Schimbarea parolei
invalidează toate accesele. Acțiunile publice verifică și ele accesul pe server (`src/server/site-guard.ts`), ca protecția
să nu fie ocolită prin apeluri directe. `/admin`, conturile, livrarea și confirmările rămân accesibile cu autentificare /
link. Banda „Under construction” e oprită implicit (repornire doar cu `UNDER_CONSTRUCTION=1`). Teste: `site-mode.test.ts`.

## Hărți și geocodare (30.11.2026)
Plăcile hărții vin din `tile.openstreetmap.org` și `server.arcgisonline.com` (deja în CSP `img-src`). Căutarea
localităților se face doar pe server (Nominatim, identificare PuiiMei, 4 s, o dată per localitate), cu numele satului și
județul — fără date personale. Pe hartă apar doar nume publice de gospodării și localități.

## VAMA client — telecomanda (01.12.2026)
- Fiecare pagină din `/cont/client` validează pe server: utilizatorul, comanda selectată (doar a lui; cookie-ul ține
  minte doar numărul, verificat la fiecare cerere), resursa (țarc al comenzii, gospodăria comenzii, actul comenzii) și
  acțiunea. Regula pură: `src/lib/client-remote.ts › clientMayOpen`; aplicarea: `src/server/client-remote.ts ›
  requireClientResource` (404 + eveniment de audit `client.vama.refuz`).
- Documente: `documentVisibleTo` — clientul deschide doar `factura` cu `invoiceKind = avans` și `contract`, cu
  `preorderId` al unei comenzi proprii; descărcarea trece prin `/fisiere/<id>` (`canViewDocument`).
- Fotografiile jurnalului: ca înainte, cu codul comenzii pe lot (`/foto/<id>?o=…`).
