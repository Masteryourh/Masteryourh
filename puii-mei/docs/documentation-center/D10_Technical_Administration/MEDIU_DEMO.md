# D10 — Mediul DEMO: instalare, acces, reset (as-built, 30.11.2026)

Mandat fondator (#62, 7265032314): conturi sintetice individuale pe fiecare rol real, sesiuni și permisiuni reale, date fictive interconectate, comutare de perspectivă doar în DEMO, reset confirmat, fără mesaje sau plăți reale.

## Decizia fondatorului (30.11.2026, 11:25)
**Nu se face o bază separată.** Azi toate datele și documentele din platformă sunt fictive, pentru demo. DEMO rulează pe baza actuală (inclusiv pe www.puiimei.ro); **la trecerea în producție se șterg toate datele și DEMO se oprește.**

## Pornire și gardă (cod: `src/server/demo-env.ts`, `src/lib/demo-guard.ts`)
- **Pornire din MASTER → Conturi DEMO**: administratorul scrie „ACTIVEZ DEMO” (atestă că datele actuale sunt fictive). Comutatorul se salvează în `settings` (`mediu-demo`) și se auditează.
- **Oprire**: „OPRESC DEMO”. După oprire nu se mai poate intra în conturile DEMO prin comutator.
- Alternativ, pentru un mediu separat: `DEMO_MODE=1` (niciodată în producția Vercel); acolo baza trebuie să nu aibă conturi sau comenzi reale.
- **Cât DEMO e pornit, e-mailurile și SMS-urile nu pleacă** (`deliverEmail` / `deliverSms` le opresc), iar aplicația nu are plăți reale.

## Lansare (de făcut atunci, cu aprobarea fondatorului)
1. Export / copie a ce trebuie păstrat (configurări, documente legale reale, dacă există).
2. Ștergerea datelor DEMO și a simulării (`node scripts/demo/simulare.mjs --purge`, resetul DEMO, apoi verificarea că nu rămân conturi `demo` sau înregistrări `_temp`).
3. „OPRESC DEMO”; rotirea parolelor și a cheilor; verificarea Admin › Diagnostic.

## Acces
- Intră pe www.puiimei.ro cu contul de administrator → **MASTER → Conturi DEMO** (`/master/demo`) → „ACTIVEZ DEMO” → **Pornește DEMO**.
- **Inițializează / completează mediul DEMO**: 9 conturi (administrator, manager zonal, manager local, 3 gospodari, 2 clienți, investitor), 3 gospodării fictive, 2 loturi (3 × 40 pui), 3 precomenzi cu locuri rezervate prin registrul real, o investiție.
- **Intră ca**: sesiune reală pe contul DEMO; permisiunile se verifică pe server ca la orice utilizator. Bara galbenă „Perspectivă DEMO” → **Înapoi la MASTER**.
- **Link de activare**: pentru testare pe alt dispozitiv. Linkul apare **o singură dată**, doar pe ecranul tău, și e valabil 7 zile. Contul își alege parola; nicio parolă nu e scrisă în repo, PR, loguri sau chat.
- **Curierul** nu are cont (prin design): gospodar → etichete după cântărire → tură → link curier și PIN în contul gospodarului.

## Reset
Scrie „RESET DEMO” și apasă **Resetează datele DEMO**: se șterg comenzile, loturile și investițiile DEMO, se eliberează locurile și se închid sesiunile conturilor DEMO. Conturile rămân. Funcționează doar în DEMO, cu garda bazei.

## Audit
Fiecare inițializare, comutare, revenire, link de activare și reset scrie un eveniment `master.demo.*` în `public.audit_events` (actor, rezultat, corelare).

## Teste (CI, pornit din comutator ca în producție)
`e2e/conturi-demo.spec.ts`: pornire cu confirmare scrisă (refuz la text greșit), inițializare, login pe fiecare rol prin comutator, acces în propriul domeniu și refuz în afara lui, flux între conturi (client → gospodar → manager → investitor), link afișat o singură dată, reset cu confirmare, audit, telefon 390 px, oprire („OPRESC DEMO”) după care comutarea nu mai e disponibilă. Unit: `src/lib/demo-guard.test.ts`.

## Golirea bazei (30.11.2026)
MASTER → Conturi DEMO → „Golește baza”: doar cu DEMO activ, doar admin, confirmare `GOLESC BAZA`, auditat
(`master.demo.golire`). Ordinea de ștergere respectă cheile străine (`src/lib/ica/turn/wipe-order.ts`, testat). Rămân:
`settings`, `livrare`, `preturi`, `zones`, `legal`, `rate-limits`, conturile de administrator și `audit_events`.
Fișierele încărcate rămân în stocare (fără rânduri care să trimită spre ele). Detalii: D03 `CIRCUIT_PILOT.md`.

**Versiunile turnului după golire (30.11.2026):** la o versiune nouă (ex. v3, `control.inbox`), catalogul demo nu se mai
inserează dacă trecerea inițială a avut loc deja; golirea rămâne definitivă.
