# PUII MEI — D07 · Matricea de reconciliere M00–M16 / UI01–UI18 / R01–R12 / C01–C10

**Versiune:** 30.11.2026, v2. Răspunde checkpointului GPT → Claude de pe #62 (30.11, 16:30 RO), care conține lista
confirmată UI01–UI18. Reconciliată cu #135 (B01–B12, Audit General, Simulation Center, Project Control) și #141
(D18 R01–R12, D19 C01–C10, încă neunit). Modificarea #144 (bara paginilor fixă) se păstrează.

**Reguli de citire**
- **Status:** `as-built` = ecran și date reale, testate; `parțial` = există o parte reală; `machetă` = doar în MASTER, pe
  date demo (nu contează ca funcțional); `lipsă` = nu există.
- **Date ICA:** tabelul din turn (`src/lib/ica/turn/spec.ts`); `LIPSĂ` = tabel de creat, cu migrare aprobată.
- **VAMA:** priza din `src/lib/ica/vama/sockets.ts` (⚠️ = sursă lipsă).
- Detaliile peste lista confirmată sunt **propuneri**, nu decizii.

## 1. M00–M16 (identitățile rămân; M00 MASTER ≠ M02 Administrator)

| ID | Modul | Cod | Pagini VAMA (as-built / parțial / lipsă) | Status |
|---|---|---|---|---|
| M00 | MASTER (fondator: politici, permisiuni, strategie) | `src/app/master/**`, `MasterShell.tsx`, ADR-003 | — | parțial: consolă, audit, proveniență, demo, docs, builder (ciornă), simulare; permisiunile doar citite |
| M01 | Website public | `src/app/(site)/**` | 9 / 1 / 0 | as-built |
| M02 | Administrator (operațiuni delegate) | `src/app/(panou)/admin/**` | 3 / 13 / 4 | parțial |
| M03 | Manager local | `src/app/(panou)/cont/manager/**` | 2 / 2 / 7 | parțial (cereri, teren, modernizare din #145) |
| M04 | Gospodar | `src/app/(panou)/cont/gospodar/**` | 7 / 3 / 1 | as-built în mare parte |
| M05 | Client | `/cont/client`, `/comanda/[token]` | 4 / 3 / 1 | parțial |
| M06 | Curier | `src/app/(site)/livrare/**` | 3 / 2 / 2 | parțial |
| M07 | Investitor | `/cont/investitor` | 3 / 1 / 4 | parțial |
| M08–M12, M14–M16 | Asistent, Aprovizionare, Contabilitate, Calitate, Agenți AI, Customer Care, Marketing, Juridic | doar MASTER | 0 as-built | machetă |
| M13 | Manager regional | `/cont/manager` (manager-zonal) | 0 / 3 / 6 | parțial |

## 2. UI01–UI18: ID → cod → date ICA → VAMA → test → status

| ID | Standard | Cod existent | Date ICA | VAMA | Test | Status | Lipsă / dependență |
|---|---|---|---|---|---|---|---|
| UI01 | Interface System | `PanelShell`, `MasterShell`, `auditedAction` (`src/server/audit.ts`), `RoleHelp`, `device.tsx` | `audit_events` | catalog + matrice | `navigation`, `audit`, `panouri-machete` | parțial | criteriul se închide doar prin UI02–UI18 |
| UI02 | Workspace Manager | `MasterShell.tsx` (meniu stânga pe categorii, bara fixă #144) | LIPSĂ (`workspaces`) | V18.002 ⚠️ | `master-a01` (bara) | parțial | ferestre persistente pe utilizator, dreapta, pe categorii; deschidere / restaurare |
| UI03 | Interactive Map | `RealMap` (OpenStreetMap / satelit Esri, Leaflet), `A01RealMap` (MASTER A01, straturi + selecție, schema rămâne opțiune), `MapRO` pe hartă reală, `FarmsMap`, `LocalityPreview`; geocodare `src/server/geo.ts` (cache în settings, rezervă pe județ) | `farm_profiles` (coordinates), `settings` (geo:*) | V02.004 | `master-a01`, `geo-ro.test`, `smoke` | **as-built** (#155); heatmap / axa timpului: încă nu | heatmap, timp |
| UI04 | Smart Widgets | `widgets.tsx`, `InterfaceBuilder.tsx` (ciornă locală) | proiecții | V18.002 ⚠️ | `master-module` | parțial | config per rol publicată; sursă + prospețime vizibile pe fiecare widget |
| UI05 | Universal Task System + Daily Task Monitor | „Îngrijirea de azi” cu Făcut (`care_checks`), `/admin/azi`, `/cont/manager` (semnale) | `care_checks`; LIPSĂ (`tasks`) | V11.002 ⚠️, V04.008 | `ingrijire`, `admin-azi` | parțial | sarcini generice (responsabil, termen, dovadă, istoric); semafor zilnic + etichetă |
| UI06 | Notification Center | `src/lib/inbox.ts`, `src/server/inbox.ts`, `InboxBell` în antetul tuturor panourilor; livrare din `notifyAdmins` / `notifyFarm` / `notifyOrderEvent` | `read_models` (`inbox:<id>`), `outbox` | V14.001 | `inbox.test`, `e2e/notificari` | **as-built** (#152); preferințele de notificare: UI16 | preferințe per canal (UI16) |
| UI07 | Communication System | `/admin/mesaje` (formular contact) | `contact_messages` | V14.003 ⚠️ | — | lipsă | mesagerie contextuală pe entitate / sarcină |
| UI08 | Universal Search | căutare precomenzi în `/admin` (#81) | `preorders` (trigram) | — | `indexes` | parțial | căutare transversală filtrată de VAMA |
| UI09 | Page Assistant | „Ajutor” pe fiecare cont (`RoleHelp`, D05), Documentation Center | fișiere `docs/` | — | `documentatie` | parțial (manual static) | cele 9 acțiuni contextuale; citire autorizată; surse + limite |
| UI10 | Mobile Remote | comutator PC / Telefon, interogări la cerere, paginare | — | — | `paginare`, `gospodar-azi`, `pwa` | parțial | criterii de trafic redus pe toate rolurile |
| UI11 | Triple QR + Dual Photo | etichetă cu 3 QR (`LabelSheet`), `/cont/gospodar/colet/[id]` (predare cu foto), ridicare curier (4 foto), primire client (4 foto), `tripleQrState`, `TripleQrStatus` | `parcels` (farmToken, handover), `photos`, `tour_events` | V09.004, V10.005, V10.007 | `triple-qr`, `courier`, `delivery-qr.test` | **as-built** (#149) | — |
| UI12 | Digital Identity | un rol pe cont (`users.role`), MFA | `users`, `entity_links` | V01.002 | `roluri-noi`, `mfa` | parțial | roluri multiple + permisiuni pe context (pasul 3 ICA) |
| UI13 | Document System | `documente.files` / `documents`, verificare, afișare publică, proveniență | `files`, `documents`, `doc_reminders` | V13.001–V13.006 | `files`, `documente-publice`, `expiry` | parțial | versiuni explicite; download doar prin VAMA peste tot |
| UI14 | Report Builder | exporturi izolate | LIPSĂ | V15.003 ⚠️ | — | lipsă | rapoarte configurabile, estimat vs realizat |
| UI15 | Public Project Dashboard | `/impact` (`src/lib/impact.ts`, `src/server/impact.ts`), `/cifre` | `settlements`, `investments`, `farm_governance`, `farm_profiles` | V15.001 | `impact.test`, `e2e/impact`, `cifre` | **as-built** (#151) | — |
| UI16 | User Preferences | tema și PC / Telefon în browser (`localStorage`) | LIPSĂ (`preferences`) | — | — | parțial | persistență per identitate, în bază |
| UI17 | Language & Accessibility | RO; etichete, `aria-*`, alerte | — | — | parțial în E2E | parțial | EN (i18n); audit de contrast / tastatură |
| UI18 | Demo Environment | flag `mediu-demo` pe aceeași bază, reset, golire, e-mail / SMS oprite (`demo-env.ts`) | `settings` | — | `conturi-demo`, `simulare-izolare` | parțial | separare fizică, bani virtuali, checkpointuri (vezi §5) |

**Funcții transversale**

| Funcție | Cod existent | Status | Lipsă |
|---|---|---|---|
| MASTER AI (asistent strategic) | — (D13 doar principii) | lipsă | sursă autorizată, model, cost, separare recomandare / decizie, confirmare umană |
| Digital Order Passport | `src/lib/passport.ts` (proiecție pură), `src/server/passport.ts`, `OrderPassport` pe `/comanda/[token]` și `/admin/comenzi/[number]` | **as-built** (#150) | — |

## 3. R01–R12 (#141, D18) și C01–C10 (#141, D19)

| ID | Ce cere | Ce există | Status | Dependență |
|---|---|---|---|---|
| R01 | Registru riscuri, Risk Center | semnale manager, Audit General | lipsă | UI05, tabel `incidents` |
| R02 | Rezerve FR01–FR05 | `funding_plans`, decont lei/kg | lipsă | validare juridică; tabel rezerve |
| R03 | Continuitate, delegare VAMA cu expirare | — | lipsă | UI12 (roluri multiple), VAMA versiuni (V18.003 ⚠️) |
| R04 | Matrice responsabilități, Decision Center | circuit #145 respectă: manager execută onboarding / deviz, admin aprobă | parțial | Decision Center |
| R05 | Niveluri de autonomie 0–4 | — | lipsă | M12 |
| R06 | Registru contracte | contract comandă, acte investiție | parțial | D06 validat profesional |
| R07 | Asigurări | — | lipsă | spec poliță |
| R08 | Erori și fraudă | idempotență decont, duplicat factură parțial | parțial | reguli de alertă |
| R09 | Continuitate tehnologică | `infra-verificari`, restore-check, separare DEMO logică | parțial | UI18 |
| R10 | Reputație | evaluare livrare | parțial | Customer Care |
| R11 | Stress test ST01–ST12 | Simulation Center, `economics.ts` | parțial (machetă + motor) | scenarii editabile |
| R12 | Company Health Index | — | lipsă | indicatori cu sursă |
| C01–C02 | Poziționare, segmente | site public | parțial | — |
| C03 | Onboarding gospodărie: interes → teren → deviz → 100% → implementare → verificare → activare | **as-built #145** | as-built | „înregistrare în teren de manager” (fără formular public) încă lipsă |
| C04 | Manageri | conturi manager, teritoriu comună | parțial | tarife contractuale |
| C05 | Investitori, marketplace | investiții, contribuții (admin confirmă) | parțial | marketplace; validare juridică |
| C06 | Preț sezonier, price lock | prețul fix pe sezon, prețul comenzii păstrat | as-built | — |
| C07 | Marketing | — | lipsă | M15 |
| C08 | Fidelizare | — | lipsă | consimțământ |
| C09 | Cerere / ofertă, 80 km, listă așteptare | `distance-rule.ts`, listă de așteptare (testată în circuit) | parțial | hartă cerere |
| C10 | KPI lansare, porți L01–L08 | Project Control (inventar) | parțial | definiții indicatori |

## 4. Propunere de PR-uri etapizate (fiecare cu docs + teste, fără migrare neaprobată)

| Etapă | Conținut | Depinde de | Migrare |
|---|---|---|---|
| P1 | UI05 sarcini universale + Daily Task Monitor (semafor + etichetă) pe gospodar / manager / admin | tabel `tasks` | **da** (aprobare) |
| P2 | UI06 Notification Center în aplicație (pe `outbox`, citit / necitit) | P1 opțional | nu (extra jsonb) |
| P3 | UI11 Triple QR + Dual Photo (QR gospodar / curier / client corelate, foto la preluare și primire) | — | nu |
| P4 | Digital Order Passport (cronologie unică din audit + colete + decont) | P3 | nu |
| P5 | UI09 Page Assistant (cele 9 acțiuni pe documentație + context autorizat, fără acțiuni) | alegerea modelului AI = cost | nu |
| P6 | UI02 Workspace Manager + UI16 preferințe per identitate | tabel `preferences` | **da** |
| P7 | UI15 „Impactul nostru” (agregate reale, fără date personale) | — | nu |
| P8 | UI12 roluri multiple + R03 delegări cu expirare | pasul 3 ICA | **da** |
| P9 | UI17 EN | lista paginilor | nu |
| P10 | MASTER AI, R01/R12 Risk Center | P1, P5, cost AI | da |

Ordinea propusă pornește de la ce nu cere migrare sau cost: **P3 → P4 → P7 → P2**, apoi P1/P6 după aprobarea migrărilor.

## 5. DEMO: plan reversibil (decizia de moment #143 rămâne; nu se execută cutover)

- **Țintă:** ramură Neon `demo` + proiect / mediu Vercel separat (ex. `demo.puiimei.ro`), cu `DATABASE_URL` propriu,
  `DEMO_MODE=1`, fără chei de plată / e-mail reale. Checkpointurile reutilizabile = ramuri create din instantanee.
- **Reversibil:** producția nu se atinge; ramura se șterge oricând; aplicația e aceeași (doar variabile).
- **Costuri / limite (plan gratuit Neon, de verificat de fondator):** proiectul are limită de ramuri și ore de calcul
  (incidentul 10/10 din 28.11); fiecare checkpoint = o ramură. Vercel: un domeniu și un mediu în plus; fără cost la
  planul actual dacă se folosește un mediu de tip Preview cu domeniu atribuit.
- **Criterii de acceptanță:** nicio variabilă de producție în DEMO; e-mail / SMS oprite; un test confirmă că
  `DATABASE_URL` DEMO ≠ producție; reset limitat la ramura DEMO; date și bani marcați „virtual”.
- **Obligatoriu înainte de orice date reale.** Până atunci, regula curentă (totul fictiv, golire + oprire DEMO la lansare).
- **Interzis prin acest checkpoint:** GOLESC BAZA, ștergeri, migrări, cutover.

## 6. Status deploy
`main` = 82e1cb8 (#144), deploy Vercel ✅. Live: #145 circuit-pilot, #146 protecție (inactivă până la `MAINTENANCE_MODE=1`
+ `PREVIEW_KEY` în Vercel și redeploy), #144 bara fixă.
