/**
 * VAMA: catalogul universal de prize (MASTER-ICA-VAMA-INTERFACES.md, increment 153; #131).
 *
 * O priză = o sursă / proiecție ICA cu ID stabil (Vxx.nnn), tip, operațiuni compatibile, clasificare și sursa as-built
 * (tabelul turnului din src/lib/ica/turn/spec.ts sau o funcție de calcul). `source: null` = SURSĂ LIPSĂ în as-built:
 * priza e definită (specificația o cere), dar nu are încă date; nu se inventează. Fișier pur, fără importuri la rulare.
 */
export type SocketType = "DATA" | "COLLECTION" | "METRIC" | "DOCUMENT" | "ACTION" | "EVENT" | "ANALYSIS";
export type Operation = "vizualizare" | "introducere" | "modificare" | "descarcare" | "export" | "aprobare" | "executare";
export type Classification = "public" | "intern" | "personal" | "financiar" | "sensibil";

export interface Socket {
  id: string;
  name: string;
  type: SocketType;
  /** Tabelele turnului (schema.tabel) sau „calcul:…” / „cod:…”; null = sursă lipsă. */
  source: string[] | null;
  classification: Classification;
  /** Prospețimea: „live” (citire la cerere), „instantaneu” (panou persistent), „static”. */
  freshness?: "live" | "instantaneu" | "static";
  note?: string;
}

export const CATEGORIES = {
  V01: "Identitate", V02: "Teritoriu", V03: "Gospodării", V04: "Producție", V05: "Comercial", V06: "Financiar",
  V07: "Investiții", V08: "Aprovizionare", V09: "Procesare în gospodărie", V10: "Logistică", V11: "Personal",
  V12: "Calitate", V13: "Documente", V14: "Comunicare", V15: "Analiză", V16: "AI", V17: "Sistem", V18: "Interfețe",
} as const;

/** Operațiunile compatibile pe tip de priză (validarea widget / priză înainte de publicare). */
export const COMPATIBLE: Record<SocketType, readonly Operation[]> = {
  DATA: ["vizualizare", "introducere", "modificare", "export", "aprobare"],
  COLLECTION: ["vizualizare", "introducere", "modificare", "export", "aprobare"],
  METRIC: ["vizualizare", "export"],
  DOCUMENT: ["vizualizare", "introducere", "descarcare", "export", "aprobare"],
  ACTION: ["executare", "aprobare"],
  EVENT: ["vizualizare", "export"],
  ANALYSIS: ["vizualizare", "export", "executare"],
};

const s = (id: string, name: string, type: SocketType, source: string[] | null, classification: Classification, note?: string): Socket => ({ id, name, type, source, classification, freshness: source ? (source[0].startsWith("proiectii.") ? "instantaneu" : "live") : undefined, note });
const L = null; // sursă lipsă în as-built

export const SOCKETS: readonly Socket[] = [
  // V01 Identitate
  s("V01.001", "Utilizatori", "COLLECTION", ["identitate.users"], "personal"),
  s("V01.002", "Roluri și apartenențe", "DATA", ["identitate.users", "identitate.entity_links"], "intern", "un rol pe cont as-built; multi-rol = pasul 3 ICA"),
  s("V01.003", "Profilul propriu", "DATA", ["identitate.users"], "personal"),
  s("V01.004", "Autentificare, sesiune, MFA", "ACTION", ["identitate.users"], "sensibil"),
  s("V01.005", "Identități agenți AI", "COLLECTION", L, "intern"),
  // V02 Teritoriu
  s("V02.001", "Zone de livrare", "COLLECTION", ["logistica.zones"], "public"),
  s("V02.002", "Teritoriul managerului (comune)", "DATA", ["identitate.users"], "intern", "as-built: users.communes"),
  s("V02.003", "Regiuni", "COLLECTION", L, "intern", "as-built: doar comune; regiunea = de definit"),
  s("V02.004", "Hartă operațională agregată", "ANALYSIS", ["productie.farm_profiles", "productie.lots", "comert.preorders", "logistica.zones"], "intern"),
  // V03 Gospodării
  s("V03.001", "Registrul gospodăriilor", "COLLECTION", ["productie.farm_profiles", "identitate.entities"], "intern"),
  s("V03.002", "Fișa gospodăriei", "DATA", ["productie.farm_profiles"], "intern"),
  s("V03.003", "Stadiul de onboarding (înregistrată → activă)", "DATA", ["productie.farm_governance"], "intern", "as-built: regim (standing) + active; cele 7 stadii din A03 lipsesc"),
  s("V03.004", "Suprafața și dovada terenului", "DATA", ["productie.land"], "intern"),
  s("V03.005", "Capacitatea (țarcuri, locuri)", "METRIC", ["productie.land", "productie.seat_ledgers"], "intern"),
  s("V03.006", "Contul Producător Local", "DATA", ["financiar.company_accounts"], "financiar"),
  s("V03.007", "Cereri de parteneriat (gospodari)", "COLLECTION", ["identitate.farm_applications"], "personal"),
  s("V03.008", "Activare / suspendare comercială", "ACTION", ["productie.farm_governance", "productie.farm_profiles"], "intern"),
  s("V03.010", "Proiecția publică a gospodăriilor (fișa de pe site)", "COLLECTION", ["productie.farm_profiles"], "public"),
  s("V03.009", "Înregistrare gospodărie în teren", "ACTION", L, "intern", "as-built: gospodăria o creează adminul; A03 cere managerul local, din teren"),
  // V04 Producție
  s("V04.001", "Loturi active", "COLLECTION", ["productie.lots"], "intern"),
  s("V04.002", "Efectiv actual", "METRIC", ["productie.lots", "productie.growth_entries"], "intern"),
  s("V04.003", "Zi de creștere", "METRIC", ["productie.lots"], "public"),
  s("V04.004", "Mortalitate", "METRIC", ["productie.growth_entries"], "intern"),
  s("V04.005", "Consum furaje", "METRIC", ["financiar.expenses"], "intern", "as-built: din cheltuieli (lei); consumul în kg nu e jurnalizat"),
  s("V04.006", "Greutate carcasă (cântărirea lotului)", "DATA", ["productie.weighings"], "intern"),
  s("V04.007", "Jurnal zilnic", "COLLECTION", ["productie.growth_entries", "productie.photos"], "intern"),
  s("V04.008", "Îngrijirea de azi (pași bifați)", "COLLECTION", ["productie.care_checks"], "intern"),
  s("V04.009", "Țarcuri și porniri", "DATA", ["productie.lots"], "intern"),
  s("V04.010", "Calendar producție", "ANALYSIS", ["productie.lots"], "intern"),
  s("V04.011", "Semnale (pași lipsă, zile fără bife)", "ANALYSIS", ["productie.care_checks", "productie.growth_entries"], "intern"),
  s("V04.012", "Tip lot vară / iarnă", "DATA", ["productie.lots"], "public"),
  s("V04.013", "Fotografii", "DOCUMENT", ["productie.photos"], "intern"),
  s("V04.014", "Planifică / deschide lot", "ACTION", ["productie.lots"], "intern"),
  // V05 Comercial
  s("V05.001", "Precomenzi", "COLLECTION", ["comert.preorders"], "personal"),
  s("V05.002", "Comanda proprie", "DATA", ["comert.preorders"], "personal"),
  s("V05.003", "Alocare pe lot", "ACTION", ["comert.preorders", "productie.seat_ledgers"], "intern"),
  s("V05.004", "Locuri / kg disponibile", "METRIC", ["productie.seat_ledgers", "productie.lots"], "public"),
  s("V05.005", "Prețul fix al sezonului", "DATA", ["control.settings"], "public"),
  s("V05.006", "Clienți (CRM)", "COLLECTION", ["comert.preorders", "identitate.users"], "personal", "as-built: derivat din comenzi; fără tabel CRM propriu"),
  s("V05.007", "Recenzii", "METRIC", ["logistica.parcels"], "public"),
  s("V05.008", "Interes și înscrieri", "COLLECTION", ["comert.interest_signups"], "personal"),
  s("V05.009", "Mesaje de contact", "COLLECTION", ["comert.contact_messages"], "personal"),
  s("V05.010", "Checkout (plasează comanda)", "ACTION", ["comert.preorders"], "personal"),
  s("V05.011", "Campanii", "COLLECTION", L, "intern"),
  s("V05.012", "Solicitări și reclamații (Customer Care)", "COLLECTION", L, "personal", "as-built: doar răspunsurile la confirmarea livrării"),
  s("V05.013", "Anulare / modificare comandă", "ACTION", ["comert.preorders"], "personal"),
  s("V05.014", "Evaluează livrarea (recenzie)", "ACTION", ["logistica.parcels"], "personal"),
  // V06 Financiar
  s("V06.001", "Venit realizat", "METRIC", ["financiar.settlements"], "financiar"),
  s("V06.002", "Cost real / kg", "METRIC", ["productie.weighings", "financiar.expenses"], "financiar"),
  s("V06.003", "Remunerație companie (3 lei/kg)", "METRIC", ["financiar.settlements"], "financiar"),
  s("V06.004", "Remunerație manager local (1 leu/kg)", "METRIC", ["financiar.settlements"], "financiar"),
  s("V06.005", "Registrul gospodăriei (cheltuieli / venituri)", "COLLECTION", ["financiar.expenses"], "financiar"),
  s("V06.006", "Avansul (pui + furaj)", "DATA", ["comert.preorders"], "financiar"),
  s("V06.007", "Decontări (linii pe colet)", "COLLECTION", ["financiar.settlements"], "financiar"),
  s("V06.008", "Reconcilierea lotului", "ANALYSIS", ["financiar.settlements", "productie.weighings", "financiar.expenses"], "financiar"),
  s("V06.009", "Tarife versionate lei/kg", "DATA", ["cod:economy-v2.TARIFFS_V2"], "financiar", "as-built în cod; tabelul financiar.tariffs lipsește"),
  s("V06.010", "Plăți și tranzacții bancare", "COLLECTION", L, "financiar"),
  s("V06.011", "Facturi", "DOCUMENT", ["documente.documents"], "financiar"),
  s("V06.012", "Fiscalitate și declarații", "COLLECTION", L, "financiar"),
  s("V06.013", "Închidere perioadă", "ACTION", L, "financiar"),
  s("V06.014", "Decontează livrările acceptate", "ACTION", ["financiar.settlements"], "financiar"),
  s("V06.015", "Remunerații alte roluri (regional, asistent, procesare)", "METRIC", L, "financiar", "tarife nestabilite (ADR-002)"),
  // V07 Investiții
  s("V07.001", "Investiții", "COLLECTION", ["financiar.investments"], "financiar"),
  s("V07.002", "Plan de finanțare și sold", "DATA", ["financiar.funding_plans"], "financiar"),
  s("V07.003", "Rambursări", "METRIC", ["financiar.settlements"], "financiar"),
  s("V07.004", "Oportunități de finanțare / cereri investitori", "COLLECTION", ["identitate.investor_applications"], "personal"),
  s("V07.005", "Deviz și oferte", "COLLECTION", L, "financiar"),
  s("V07.006", "Simulator economic / investițional", "ANALYSIS", ["cod:economy-v2"], "intern"),
  // V08 Aprovizionare
  s("V08.001", "Necesar 7 / 14 / 30 zile", "ANALYSIS", L, "intern", "derivabil din loturi; nemodelat"),
  s("V08.002", "Furnizori", "COLLECTION", L, "intern"),
  s("V08.003", "Catalog articole", "COLLECTION", L, "intern"),
  s("V08.004", "Oferte și achiziții", "COLLECTION", L, "financiar"),
  s("V08.005", "Stocuri și distribuție", "COLLECTION", L, "intern"),
  s("V08.006", "Recepții", "COLLECTION", ["financiar.expenses", "documente.documents"], "financiar", "as-built: cheltuiala confirmată cu document"),
  s("V08.007", "Prețuri pui de o zi / furaj (gospodărie)", "DATA", ["financiar.company_accounts"], "financiar"),
  // V09 Procesare în gospodărie
  s("V09.001", "Programare sacrificare", "COLLECTION", L, "intern"),
  s("V09.002", "Cântărirea lotului", "ACTION", ["productie.weighings"], "intern"),
  s("V09.003", "Cântărirea coletului", "DATA", ["logistica.parcels"], "intern"),
  s("V09.004", "Etichetă / QR (după cântărire)", "ACTION", ["logistica.parcels"], "intern"),
  s("V09.005", "Checklist procesare", "COLLECTION", L, "sensibil"),
  // V10 Logistică
  s("V10.001", "Ture", "COLLECTION", ["logistica.tours"], "intern"),
  s("V10.002", "Colete", "COLLECTION", ["logistica.parcels"], "personal"),
  s("V10.003", "Evenimente tură", "EVENT", ["logistica.tour_events"], "intern"),
  s("V10.004", "Traseu", "ANALYSIS", ["logistica.tours", "logistica.parcels"], "personal"),
  s("V10.005", "Confirmare predare / primire", "ACTION", ["logistica.parcels"], "personal"),
  s("V10.006", "Acces curier (cod tură, PIN)", "ACTION", ["logistica.tours"], "sensibil"),
  s("V10.007", "Temperatură și dovezi (lanț frigorific)", "DATA", ["logistica.parcels", "productie.photos"], "intern"),
  s("V10.008", "Setări livrare", "DATA", ["control.delivery_settings"], "intern"),
  s("V10.009", "Poziția curierului", "DATA", L, "sensibil", "as-built: doar coordonate la încărcare / predare"),
  // V11 Personal
  s("V11.001", "Manageri și teritorii", "COLLECTION", ["identitate.users"], "personal"),
  s("V11.002", "Sarcini", "COLLECTION", L, "intern", "as-built: notificări (outbox), nu sarcini cu „Făcut”"),
  s("V11.003", "Asistenți operaționali", "COLLECTION", L, "personal"),
  s("V11.004", "Remunerația personalului", "METRIC", ["financiar.settlements"], "financiar"),
  s("V11.005", "Contracte, instruiri, disponibilitate", "COLLECTION", L, "personal"),
  // V12 Calitate
  s("V12.001", "Inspecții", "COLLECTION", L, "sensibil"),
  s("V12.002", "Incidente și neconformități", "COLLECTION", ["logistica.parcels"], "sensibil", "as-built: răspunsurile clientului la primire"),
  s("V12.003", "Restricții lot", "ACTION", L, "sensibil"),
  s("V12.004", "Regimul gospodăriei (sancțiuni, suspendare)", "DATA", ["productie.farm_governance"], "intern"),
  s("V12.005", "Legislație și surse", "COLLECTION", ["control.legal_sources"], "public"),
  // V13 Documente
  s("V13.001", "Documentele gospodăriei", "DOCUMENT", ["documente.documents", "documente.files"], "financiar"),
  s("V13.002", "Documente afișate public (aviz, DSV)", "DOCUMENT", ["documente.documents", "documente.files"], "public"),
  s("V13.003", "Actele investiției", "DOCUMENT", ["documente.documents", "documente.files"], "financiar"),
  s("V13.004", "Originalul (descărcare)", "DOCUMENT", ["documente.files"], "sensibil"),
  s("V13.005", "Expirări și remindere", "EVENT", ["documente.doc_reminders"], "intern"),
  s("V13.006", "Contractul comenzii", "DOCUMENT", ["comert.preorders"], "personal"),
  s("V13.007", "Mandate", "DOCUMENT", L, "sensibil"),
  s("V13.008", "Șabloane contracte", "DOCUMENT", L, "intern"),
  // V14 Comunicare
  s("V14.001", "Notificări", "EVENT", ["control.outbox"], "personal"),
  s("V14.002", "Rezumatul zilnic al gospodarului", "EVENT", ["control.digest_log"], "intern"),
  s("V14.003", "Mesagerie internă", "COLLECTION", L, "personal"),
  s("V14.004", "Trimite e-mail / SMS", "ACTION", ["control.outbox"], "personal"),
  // V15 Analiză
  s("V15.001", "Cifre publice", "METRIC", ["proiectii.read_models"], "public"),
  s("V15.002", "Indicatori operaționali (KPI)", "METRIC", ["productie.lots", "comert.preorders", "logistica.parcels"], "intern"),
  s("V15.003", "Rapoarte și preseturi salvate", "COLLECTION", L, "intern"),
  s("V15.004", "Fișa publică a gospodăriei (cifre)", "METRIC", ["comert.preorders", "logistica.parcels"], "public"),
  // V16 AI
  s("V16.001", "Agenți", "COLLECTION", L, "intern"),
  s("V16.002", "Sarcini agenți", "COLLECTION", L, "intern"),
  s("V16.003", "Recomandări și aprobări", "COLLECTION", L, "intern"),
  s("V16.004", "Jurnal AI și costuri", "EVENT", L, "intern"),
  // V17 Sistem
  s("V17.001", "Audit", "EVENT", ["public.audit_events"], "sensibil"),
  s("V17.002", "Diagnostic (latență, regiuni)", "METRIC", ["calcul:diagnostic"], "intern"),
  s("V17.003", "Raportul turnului ICA", "DATA", ["control.settings"], "intern"),
  s("V17.004", "Limitări de rată", "DATA", ["control.rate_limits"], "intern"),
  s("V17.005", "Backup și restaurare", "DATA", L, "sensibil", "as-built: script restore-check; fără status în aplicație"),
  s("V17.006", "Integrări (Neon, Vercel, GitHub)", "DATA", L, "sensibil", "as-built: workflow infra-verificari, nu în aplicație"),
  // V18 Interfețe
  s("V18.001", "Catalogul porturilor (centrala)", "DATA", ["cod:ica/ports"], "intern"),
  s("V18.002", "Configurația interfețelor publicată (Interface Builder)", "DATA", L, "intern"),
  s("V18.003", "Versiunile configurației de acces (VAMA)", "DATA", L, "intern"),
  s("V18.004", "Previzualizare „Vezi ca…”", "ACTION", ["cod:ica/ports"], "intern"),
];

export const socketById = new Map(SOCKETS.map((x) => [x.id, x]));
