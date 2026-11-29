import type { DocumentCategory, ExpenseCategory, InvestmentStatus } from "./domain.ts";

export const documentCategoryLabels: Record<DocumentCategory, string> = {
  factura: "Factură",
  aviz: "Aviz de însoțire",
  contabil: "Document contabil",
  dsv: "Înregistrare / act DSV",
  contract: "Contract",
  proprietate: "Act de proprietate / folosință teren",
  altele: "Alt document",
};

export const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  pui: "Pui de o zi",
  furaj: "Furaje",
  sanatate: "Sănătate (vaccinuri, veterinar)",
  energie: "Energie / încălzire",
  asternut: "Așternut",
  ambalaje: "Ambalaje",
  transport: "Transport",
  manopera: "Manoperă",
  taxe: "Taxe și avize",
  altele: "Alte cheltuieli",
  "vanzare-carne": "Vânzare carne",
  "avans-hrana": "Avans încasat (pui + furaj)",
  "alte-venituri": "Alte venituri",
};

/**
 * Categoriile care se pot afișa public (obligațiile de afișare ale unui comerciant). 🔒 Facturile, actele contabile,
 * contractele și actele de proprietate nu se afișează niciodată, orice s-ar bifa.
 */
export const PUBLIC_DISPLAY_CATEGORIES: readonly DocumentCategory[] = ["dsv", "aviz", "altele"];
export const canDisplayPublicly = (category: DocumentCategory) => PUBLIC_DISPLAY_CATEGORIES.includes(category);
/** Documentul e afișat public acum (bifat de admin și dintr-o categorie permisă). */
export const isPublicDocument = (d: { category: DocumentCategory; publicDisplay?: { at: string } | null }) => Boolean(d.publicDisplay) && canDisplayPublicly(d.category);

/** Categoriile de venit; restul sunt cheltuieli. */
export const INCOME_CATEGORIES: ExpenseCategory[] = ["vanzare-carne", "avans-hrana", "alte-venituri"];
export const isIncomeCategory = (c: ExpenseCategory) => INCOME_CATEGORIES.includes(c);

export const investmentStatusLabels: Record<InvestmentStatus, string> = {
  propusa: "Propusă",
  semnata: "Contract semnat",
  activa: "Activă",
  finalizata: "Finalizată",
  anulata: "Anulată",
};

/** Fișierele acceptate: PDF, imagini, documente Office; maximum 3,5 MB. */
export const FILE_LIMITS = {
  maxBytes: 3.5 * 1024 * 1024,
  accept: ".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx,.xls,.xlsx",
  mimes: [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
};

export const formatBytes = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

/** Cât a rambursat gospodarul dintr-o investiție (rate la fiecare lot vândut). */
export function repaymentSummary(inv: import("./domain").Investment) {
  const payments = inv.repayment?.payments ?? [];
  const repaid = Math.round(payments.reduce((s, p) => s + p.amount, 0) * 100) / 100;
  const left = Math.max(0, Math.round((inv.amount - repaid) * 100) / 100);
  return { repaid, left, pct: inv.amount ? Math.min(100, Math.round((repaid / inv.amount) * 100)) : 0, perBird: inv.repayment?.perBird, payments };
}
