# Infrastructură: inventarul integrărilor și lista unică de autorizări

Mandat #62 (comentariul 7244222987, 28.11.2026). Decizia fondatorului: păstrăm Vercel și Neon; prioritatea e
**stabilitatea autorizărilor**, nu migrarea.

Reguli:
- documentul nu conține nicio valoare secretă;
- cheile se pun doar în depozitele de secrete (Vercel, GitHub Actions), niciodată în cod, loguri, PR-uri, Notion sau
  conversații.

**Etichete:**
- **CONFIRMAT-COD**: citit în repository;
- **DOC-FURNIZOR**: din documentația furnizorului (citită pe 26.11, `NEON-BRANCH-LIFECYCLE.md`);
- **DE VERIFICAT**: nu se vede din repository; îl confirmă fondatorul în consola furnizorului.

## 1. Inventar

| Integrare | Ce face | Cum se autentifică azi | Unde | Sursa |
|---|---|---|---|---|
| **GitHub → Vercel** | deploy la fiecare push în `main`, previzualizare pe PR | aplicația GitHub „Vercel” (instalare pe repository) | Vercel → Project → Settings → Git | CONFIRMAT-COD (statusul „Vercel” pe commit-uri) |
| **Vercel → Neon** | `DATABASE_URL` / `POSTGRES_URL` pentru producție; branch `preview/<git>` pe fiecare previzualizare | integrarea Neon gestionată de Vercel (organizația „Vercel: DaRe”) | Vercel → Storage / Integrations | `NEON-BRANCH-LIFECYCLE.md` |
| **GitHub Actions → Neon** | șterge `preview/<branch>` la închiderea PR-ului | secretul `NEON_API_KEY` + variabila `NEON_PROJECT_ID` | GitHub → Settings → Secrets and variables → Actions | CONFIRMAT-COD (`neon-preview-cleanup.yml`). **Lipsește cheia**, deci jobul nu face nimic |
| **GitHub Actions (CI)** | lint, tipuri, build, E2E pe PostgreSQL efemer | `GITHUB_TOKEN` implicit, doar citire | – | CONFIRMAT-COD (`ci.yml`, `permissions: contents: read`) |
| **Aplicație → e-mail (Resend)** | notificări, outbox | `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | Vercel → Environment Variables | CONFIRMAT-COD (`email.ts`). DE VERIFICAT dacă e setat |
| **Aplicație → SMS (Twilio)** | PIN, rezumatul de dimineață (dezactivat) | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | Vercel → Environment Variables | CONFIRMAT-COD (`sms.ts`). DE VERIFICAT |
| **Aplicație → fișiere (S3 compatibil)** | documente și fotografii; fără configurare rămân în baza de date | `FILES_S3_ENDPOINT/BUCKET/REGION/ACCESS_KEY_ID/SECRET_ACCESS_KEY` | Vercel → Environment Variables | CONFIRMAT-COD (`files/config`). Azi: în baza de date |
| **Vercel Cron** | `/api/cron/alerte-documente` zilnic la 06:00 UTC | `CRON_SECRET` | Vercel → Environment Variables | CONFIRMAT-COD (`vercel.json`) |
| **Aplicație: sesiuni / admin** | semnarea sesiunilor; adminul de urgență | `SESSION_SECRET`, `ADMIN_USER`, `ADMIN_PASSWORD`, `PREVIEW_KEY` | Vercel → Environment Variables | CONFIRMAT-COD |
| **Notion** | jurnalul proiectului (Project Journal & Checkpoints), scris de asistenți | conectorul Notion din claude.ai / ChatGPT (OAuth al contului fondatorului) | setările conectorilor din fiecare asistent | DE VERIFICAT; aplicația nu folosește Notion |
| **Claude Code → GitHub** | citire, branch-uri, PR-uri, comentarii pe #62 | conectorul GitHub din claude.ai; accesul la repository se cere **per sesiune** | claude.ai → Settings → Connectors | observat în sesiunea din 28.11 |

## 2. De ce apar expirări și reautorizări

1. **Claude Code cere acces la repository în fiecare sesiune nouă.** Prima cerere din 28.11 a fost refuzată automat, iar
   a doua a fost aprobată de fondator. Nu e o cheie care expiră: e o aprobare per sesiune.
   - **Remediere:** lista de repository-uri permise în conectorul GitHub din claude.ai și lansarea sesiunilor din
     Proiectul „PUII MEI”, cu repository-ul atașat.
   - DE VERIFICAT ce opțiuni oferă contul.
2. **Conectorii OAuth (Notion, GitHub) din asistenți** expiră sau cer reconectare când furnizorul revocă token-ul (schimbare
   de parolă, permisiuni modificate, inactivitate). Nu se pot face „permanenți” din cod; se reconectează din setările
   asistentului. Notion nu e pe drumul critic al aplicației.
3. **Lipsa `NEON_API_KEY`** în GitHub face ca branch-urile de previzualizare să nu se mai șteargă. Neon ajunge la 10/10,
   deci previzualizările Vercel pică. Nu e o expirare, e o configurare lipsă.
4. **Cheile personale** (Neon personal API key, token Vercel personal) sunt legate de un om. Dispar când acel cont pierde
   accesul sau își schimbă cheile. De aceea propun identități dedicate (§3).

## 3. Principii

- **Câte o identitate dedicată pentru fiecare integrare,** cu numele integrării (`github-actions-neon`, `vercel-prod`), nu
  cheia personală a fondatorului.
- **Permisiuni minime:**
  - cheia Neon din GitHub doar pentru proiectul `tiny-term-79368655`;
  - `GITHUB_TOKEN` cu `contents: read`, scris doar unde e nevoie.
- **Integrări native în loc de chei,** unde există: Vercel ↔ GitHub și Vercel ↔ Neon sunt deja integrări care nu cer
  rotație manuală.
- **Valabilitate:**
  - cheile fără dată de expirare se rotesc la **90 de zile**, cu o a doua cheie creată înainte de a o revoca pe prima
    (fără întrerupere);
  - unde furnizorul permite dată de expirare, maximum 90 de zile.
- **Niciun token Vercel** în GitHub cât timp nu avem un job care să-l folosească. Deploy-ul merge prin integrarea Git;
  un token în plus ar fi doar un risc.

## 4. Lista unică de autorizări pentru fondator

Bifează pe rând. Nicio valoare nu se trimite în conversație: se lipește direct în câmpul furnizorului.

| # | Autorizare | Unde se configurează | Scop | Valabilitate și rotație | Urgență |
|---|---|---|---|---|---|
| A1 | **`NEON_API_KEY`** (secret) | Neon: cheie nouă, numită `github-actions` (de organizație și limitată la proiect, dacă opțiunea există; altfel personală). GitHub → Settings → Secrets and variables → Actions → **Secrets** → `NEON_API_KEY` | ștergerea automată a branch-urilor de previzualizare; rezolvă limita 10/10 | rotație la 90 de zile: cheie nouă → actualizezi secretul → ștergi cheia veche în Neon | **mare**: fără ea, previzualizările rămân blocate |
| A2 | **`NEON_PROJECT_ID`** (variabilă, nu e secret) | GitHub → Settings → Secrets and variables → Actions → **Variables** → `NEON_PROJECT_ID` = `tiny-term-79368655` | identifică proiectul pentru A1 | fără expirare | mare (împreună cu A1) |
| A3 | Opțiunea „Automatically delete obsolete Neon branches” | Vercel → Integrations → Neon → Settings | a doua plasă de siguranță pentru branch-uri | fără expirare | medie |
| A4 | Curățenia de acum (o singură dată) | Neon → Branches: ștergi `preview/…` ale PR-urilor deja închise (lista din `NEON-BRANCH-LIFECYCLE.md`, sau `npm run neon:branches` după A1) | eliberează locuri înainte de rularea automată | – | mare |
| A5 | `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | Resend: cheie „Sending access” doar pentru domeniul `puiimei.ro`. Vercel → Settings → Environment Variables (Production) | e-mailurile aplicației | 90 de zile, aceeași procedură ca la A1 | medie (înainte de lansare) |
| A6 | `CRON_SECRET` | Vercel → Environment Variables (Production); un șir aleator lung, generat în Vercel sau cu un generator de parole | protejează joburile zilnice | 180 de zile | medie |
| A7 | `SESSION_SECRET` | Vercel → Environment Variables (Production), minimum 32 de caractere aleatoare | semnează sesiunile | la nevoie (rotația deloghează pe toată lumea) | DE VERIFICAT că e setat |
| A8 | `ADMIN_USER` / `ADMIN_PASSWORD` | Vercel → Environment Variables | adminul de urgență (nu se poate revoca din aplicație) | parolă lungă; schimbată la 90 de zile sau la orice suspiciune | medie |
| A9 | Conectorul GitHub pentru Claude | claude.ai → Settings → Connectors → GitHub: acces la `Masteryourh/Masteryourh` | mai puține cereri de acces la fiecare sesiune | OAuth; se reconectează la nevoie | medie |
| A10 | Conectorul Notion (jurnal) | setările fiecărui asistent care scrie în jurnal | jurnalul proiectului | OAuth; se reconectează la nevoie | mică |
| – | Token Vercel | **nu se creează** acum (§3) | – | – | – |
| – | Twilio, stocare S3 | doar când se decide SMS-ul sau mutarea fișierelor | – | 90 de zile | amânat |

## 5. Verificări neintruzive și alertare înainte de expirare

Workflow propus: `.github/workflows/infra-verificari.yml`.
- **Când rulează:** zilnic la 05:17 UTC, plus manual.
- **Ce face:** doar citiri, fără să modifice ceva.

| Verificare | Cum | Alertă |
|---|---|---|
| Site-ul răspunde | `GET https://www.puiimei.ro/` → 200 | jobul eșuează; GitHub trimite e-mail proprietarului |
| Cheia Neon e valabilă | `GET /api/v2/projects/{id}` cu `NEON_API_KEY` → 200 (doar dacă secretul există) | eșuează la 401 / 403 |
| Branch-uri Neon | numărul de branch-uri ≤ 8 | eșuează la > 8 (înainte de limita 10) |
| Vârsta cheii Neon | variabila `NEON_API_KEY_CREATED` (data creării, AAAA-LL-ZZ, nu e secret) | eșuează cu 14 zile înainte de 90 de zile |

Pentru celelalte chei (Resend, Twilio, S3), aceeași regulă de vârstă se poate adăuga cu câte o variabilă `<NUME>_CREATED`,
când se configurează. Sănătatea lor se vede deja în aplicație (`/admin/diagnostic`, outbox-ul cu mesaje „dead”).

## 6. Limita Neon 10/10: strategia

1. **Acum:** A4 (curățenia manuală) + A1 / A2. Previzualizările pornesc din nou.
2. **Permanent:**
   - jobul de la închiderea PR-ului șterge branch-ul;
   - `npm run neon:branches` (dry-run implicit) pune TTL de 72 h pe branch-urile temporare;
   - verificarea zilnică alertează la peste 8.
3. **PR-urile de documentație** (fără cod de aplicație) nu au nevoie de baza de previzualizare. Se poate exclude
   previzualizarea Vercel pentru ele (Vercel → Settings → Git → Ignored Build Step, regula „doar `docs/`”). E o decizie
   de configurare pentru fondator, fără cost.
4. **Planul plătit** rămâne o variantă doar la decizia fondatorului (cost nou, nepropus).
