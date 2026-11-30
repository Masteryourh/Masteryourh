/**
 * Turnul ICA (ICA-TURN-RESTRUCTURARE.md): maparea fiecărei colecții JSONB într-un tabel tipizat, în compartimentul
 * (schema) lui. Doar date pure; SQL-ul îl generează `sql.ts`.
 *
 * Regula de conservare: o cheie trece într-o coloană tipizată **doar** când valoarea are exact forma tipului (ex. o dată
 * ISO validă). Orice altceva (cheile nemapate, valorile care nu se potrivesc, `null`-urile explicite) rămâne în `extra`.
 * Reconstrucția `extra ⊕ coloane` trebuie să fie identică cu documentul vechi; altfel migrarea se oprește.
 */
export type ColType = "text" | "num" | "bool" | "date" | "ts";
export interface Col {
  /** Cheia din JSON. */
  key: string;
  /** Coloana SQL (snake_case). */
  col: string;
  type: ColType;
  /** Cheie străină: tabelul părinte (calificat cu schema); coloana părinte e `id`. */
  ref?: string;
  unique?: boolean;
}
export interface TableSpec {
  collection: string;
  /** schema.tabel */
  table: string;
  cols: Col[];
  /** Cheie străină pe `id` (ex. registrul de locuri are id = codul lotului). */
  idRef?: string;
}

export const SCHEMAS = ["identitate", "productie", "comert", "logistica", "documente", "financiar", "control", "proiectii"] as const;

const t = (key: string, col = snake(key)): Col => ({ key, col, type: "text" });
const n = (key: string, col = snake(key)): Col => ({ key, col, type: "num" });
const b = (key: string, col = snake(key)): Col => ({ key, col, type: "bool" });
const d = (key: string, col = snake(key)): Col => ({ key, col, type: "date" });
const ts = (key: string, col = snake(key)): Col => ({ key, col, type: "ts" });
const fk = (c: Col, ref: string): Col => ({ ...c, ref });
const uq = (c: Col): Col => ({ ...c, unique: true });
export function snake(k: string) {
  return k.replace(/^_/, "").replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

export const ENTITIES = "identitate.entities";
const FARM = (key = "farmSlug") => fk(t(key), ENTITIES);
const LOT = (key = "lotCode") => fk(t(key), "productie.lots");

export const TABLES: TableSpec[] = [
  // identitate
  { collection: "users", table: "identitate.users", cols: [uq(t("email")), uq(t("username")), t("setupToken"), FARM(), t("role"), t("status"), t("name"), t("phone"), t("passwordHash"), n("sessionVersion"), ts("createdAt"), ts("lastLoginAt"), b("demo")] },
  { collection: "farm-applications", table: "identitate.farm_applications", cols: [t("status"), ts("createdAt")] },
  { collection: "investor-applications", table: "identitate.investor_applications", cols: [t("status"), ts("createdAt")] },
  // productie
  { collection: "farms", table: "productie.farm_profiles", idRef: ENTITIES, cols: [uq(t("slug")), t("name"), t("owner"), t("commune"), t("village"), t("county"), b("active"), n("capacityPerLot"), n("since"), t("veterinaryRegistration"), ts("createdAt")] },
  { collection: "farm-overrides", table: "productie.farm_overrides", idRef: ENTITIES, cols: [b("active"), ts("updatedAt")] },
  { collection: "farm-governance", table: "productie.farm_governance", idRef: ENTITIES, cols: [ts("updatedAt")] },
  { collection: "farm-land", table: "productie.land", idRef: ENTITIES, cols: [n("declaredM2"), n("verifiedM2"), ts("declaredAt"), ts("verifiedAt"), t("declaredBy"), t("verifiedBy"), fk(t("proofDocumentId"), "documente.documents")] },
  { collection: "lots", table: "productie.lots", cols: [uq(t("code")), FARM(), d("startDate"), n("growthDays"), n("totalBirds"), n("reservedBirds"), n("pens"), t("species"), t("breed"), b("closed"), ts("createdAt"), t("createdBy")] },
  { collection: "lot-seats", table: "productie.seat_ledgers", idRef: "productie.lots", cols: [n("capacity"), ts("updatedAt")] },
  { collection: "growth-log", table: "productie.growth_entries", cols: [LOT(), FARM(), d("date"), ts("at"), t("type"), n("count"), n("pen"), t("by"), t("photoId"), n("lat"), n("lng")] },
  { collection: "care-checks", table: "productie.care_checks", cols: [LOT(), FARM(), d("date"), t("task"), ts("at"), t("by")] },
  { collection: "lot-weighings", table: "productie.weighings", idRef: "productie.lots", cols: [LOT(), FARM(), n("carcassGrams"), ts("at"), t("by")] },
  { collection: "photos", table: "productie.photos", cols: [t("owner"), t("mime"), t("sha256"), n("size"), ts("at"), t("blobKey")] },
  // comert
  { collection: "preorders", table: "comert.preorders", cols: [uq(t("number")), uq(t("trackingToken")), LOT(), fk(t("customerUserId"), "identitate.users"), fk(t("zoneId"), "logistica.zones"), t("status"), n("birds"), ts("createdAt"), b("marketingConsent"), t("parentNumber")] },
  { collection: "interest-signups", table: "comert.interest_signups", cols: [ts("createdAt")] },
  { collection: "contact-messages", table: "comert.contact_messages", cols: [ts("createdAt")] },
  // logistica
  { collection: "zones", table: "logistica.zones", idRef: ENTITIES, cols: [t("name")] },
  { collection: "tours", table: "logistica.tours", cols: [uq(t("token")), FARM(), t("code"), d("date"), t("status"), ts("createdAt"), t("createdBy"), n("durationHours"), b("locked"), n("failedPins")] },
  { collection: "tour-events", table: "logistica.tour_events", cols: [fk(t("tourId"), "logistica.tours"), ts("at"), t("type"), t("actor")] },
  { collection: "parcels", table: "logistica.parcels", cols: [uq(t("clientToken")), uq(t("courierToken")), uq(t("ratingToken")), FARM(), fk(t("tourId"), "logistica.tours"), n("weightGrams")] },
  // documente
  { collection: "files", table: "documente.files", cols: [t("mime"), t("name"), n("size"), t("sha256"), ts("uploadedAt"), t("uploadedBy"), t("blobKey")] },
  { collection: "documents", table: "documente.documents", cols: [FARM(), fk(t("fileId"), "documente.files"), fk(t("investmentId"), "financiar.investments"), LOT(), t("category"), d("date"), d("expiresOn"), t("title"), t("number"), t("mime"), n("size"), t("sha256"), ts("uploadedAt"), t("uploadedBy"), ts("verifiedAt"), t("verifiedBy")] },
  { collection: "doc-reminders", table: "documente.doc_reminders", cols: [] },
  // financiar
  { collection: "farm-payments", table: "financiar.company_accounts", idRef: ENTITIES, cols: [t("holder"), t("bank"), t("iban"), n("feedPricePerKg"), n("chickPricePerBird"), ts("updatedAt"), t("updatedBy")] },
  { collection: "expenses", table: "financiar.expenses", cols: [FARM(), LOT(), fk(t("documentId"), "documente.documents"), t("kind"), t("category"), n("amount"), d("date"), t("supplier"), t("invoiceNumber"), ts("createdAt"), t("createdBy"), ts("confirmedAt"), t("confirmedBy")] },
  { collection: "investments", table: "financiar.investments", cols: [fk(t("investorId"), "identitate.users"), FARM(), t("status")] },
  { collection: "preturi", table: "financiar.prices", cols: [] },
  { collection: "settlements", table: "financiar.settlements", idRef: "logistica.parcels", cols: [LOT(), FARM(), t("preorderNumber"), t("season"), n("deliveredGrams"), n("priceBaniPerKg"), t("tariffVersion"), n("grossBani"), n("availableBani"), ts("at"), t("by")] },
  { collection: "funding-plans", table: "financiar.funding_plans", idRef: ENTITIES, cols: [n("repaymentLeiPerKg"), n("principalBani"), n("remunerationBani"), ts("updatedAt"), t("updatedBy")] },
  { collection: "iban-audit", table: "financiar.account_audit", cols: [FARM(), ts("at"), t("action"), t("by")] },
  // control
  { collection: "legal", table: "control.legal_sources", cols: [t("kind"), t("title"), t("url"), d("date"), b("verified"), ts("createdAt"), t("createdBy")] },
  { collection: "settings", table: "control.settings", cols: [] },
  { collection: "livrare", table: "control.delivery_settings", cols: [] },
  { collection: "outbox", table: "control.outbox", cols: [t("status"), t("kind"), n("attempts"), ts("createdAt"), ts("nextAttemptAt"), ts("sentAt")] },
  { collection: "rate-limits", table: "control.rate_limits", cols: [] },
  { collection: "digest-log", table: "control.digest_log", cols: [] },
  // UI06 Notification Center (v3): cutia din aplicație a unui utilizator; id = id-ul utilizatorului (sau „env-admin”).
  { collection: "inbox", table: "control.inbox", cols: [] },
  // proiectii
  { collection: "read-models", table: "proiectii.read_models", cols: [ts("computedAt")] },
];

/** Cheia `_temp` (lumea simulării) e pe toate tabelele, ca `temp_tag`; `world` se calculează din ea. */
export const TEMP: Col = { key: "_temp", col: "temp_tag", type: "text" };
export const allCols = (s: TableSpec) => [TEMP, ...s.cols];

/** Colecțiile din catalogul din cod (src/data) care intră în bază ca rânduri, cu entitatea lor. */
export const CODE_CATALOG = ["farms", "lots", "zones", "legal"] as const;
