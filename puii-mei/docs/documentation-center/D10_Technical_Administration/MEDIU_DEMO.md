# D10 — Mediul DEMO: instalare, acces, reset (as-built, 30.11.2026)

Mandat fondator (#62, 7265032314): conturi sintetice individuale pe fiecare rol real, sesiuni și permisiuni reale, date fictive interconectate, comutare de perspectivă doar în DEMO, reset confirmat, fără mesaje sau plăți reale.

## Garda (cod: `src/lib/demo-guard.ts`, `src/server/demo-env.ts`)
- DEMO e activ numai cu `DEMO_MODE=1` și **niciodată** când `VERCEL_ENV=production` (oricare ar fi variabilele).
- Baza trebuie să fie a DEMO-ului: dacă vede conturi reale (ne-demo) sau comenzi reale, funcțiile DEMO se opresc (protejează și contra unei copii a producției).
- În DEMO nu pleacă e-mailuri și SMS-uri (`email.ts`, `sms.ts`); aplicația nu are plăți reale.

## Instalare (o singură dată, de către fondator)
1. **Neon** → proiectul puiimei → *Databases* → *New database* `puii_demo` (bază **goală**, nu o ramură a producției). Copiază connection string-ul.
2. **Vercel** → proiectul → *Settings → Environment Variables* → mediul **Preview**, ramura Git `demo`:
   - `DATABASE_URL` = connection string-ul bazei `puii_demo`;
   - `DEMO_MODE` = `1`;
   - `SESSION_SECRET` = o valoare nouă, lungă (generată de Vercel / manager de parole), diferită de producție;
   - `ADMIN_USER` / `ADMIN_PASSWORD` = contul tău de administrator DEMO (doar tu îl știi; nu-l scrie în chat sau în GitHub).
   - **Nu** seta `RESEND_API_KEY`, `TWILIO_*`, `FILES_S3_*` de producție.
3. Spune-i lui Claude „pornește DEMO”: Claude creează ramura `demo` din `main`; Vercel o publică la o adresă de tip `https://puiimei-sfmm-git-demo-<echipa>.vercel.app`.
4. Dacă integrarea Neon–Vercel creează automat o ramură de bază pentru previzualizări, verifică în Vercel că `DATABASE_URL` pentru ramura `demo` e cea setată la pasul 2. Dacă baza conține date reale, pagina **Conturi DEMO** afișează „oprit” și nu face nimic.

## Acces
- Intră pe adresa DEMO → `/cont/autentificare` cu contul de administrator DEMO → **MASTER → Conturi DEMO** (`/master/demo`).
- **Inițializează / completează mediul DEMO**: 9 conturi (administrator, manager zonal, manager local, 3 gospodari, 2 clienți, investitor), 3 gospodării fictive, 2 loturi (3 × 40 pui), 3 precomenzi cu locuri rezervate prin registrul real, o investiție.
- **Intră ca**: sesiune reală pe contul DEMO; permisiunile se verifică pe server ca la orice utilizator. Bara galbenă „Perspectivă DEMO” → **Înapoi la MASTER**.
- **Link de activare**: pentru testare pe alt dispozitiv. Linkul apare **o singură dată**, doar pe ecranul tău, și e valabil 7 zile. Contul își alege parola; nicio parolă nu e scrisă în repo, PR, loguri sau chat.
- **Curierul** nu are cont (prin design): gospodar → etichete după cântărire → tură → link curier și PIN în contul gospodarului.

## Reset
Scrie „RESET DEMO” și apasă **Resetează datele DEMO**: se șterg comenzile, loturile și investițiile DEMO, se eliberează locurile și se închid sesiunile conturilor DEMO. Conturile rămân. Funcționează doar în DEMO, cu garda bazei.

## Audit
Fiecare inițializare, comutare, revenire, link de activare și reset scrie un eveniment `master.demo.*` în `public.audit_events` (actor, rezultat, corelare).

## Teste (CI, `DEMO_MODE=1`)
`e2e/conturi-demo.spec.ts`: inițializare, login pe fiecare rol prin comutator, acces în propriul domeniu și refuz în afara lui, flux între conturi (client → gospodar → manager → investitor), link afișat o singură dată, reset cu confirmare, audit, telefon 390 px. Unit: `src/lib/demo-guard.test.ts`.
