import type { Lot, Parcel, Preorder, SettlementRecord } from "./domain";
import { tripleQrState } from "./delivery.ts";

/**
 * Digital Order Passport (UI checkpoint 30.11): dosarul digital al comenzii, ca proiecție (fără copii de date) din
 * precomandă, lot, colet și decont. Cronologie de la precomandă la livrare / decont, cu dovezile ca număr de fotografii;
 * fără date personale (nume, telefon, adresă) în intrări, ca să poată fi arătat și clientului, și în panouri.
 */
export type PassportStep =
  | "precomanda" | "alocare" | "avans" | "lot-pornit" | "lot-disponibil" | "cantarire" | "predare-gospodar"
  | "ridicare" | "livrare" | "confirmare" | "evaluare" | "decont" | "anulare";

export interface PassportEntry {
  step: PassportStep;
  at: string;
  title: string;
  detail?: string;
  /** Cine a confirmat (rol), fără date personale ale clientului. */
  actor?: string;
  photos?: number;
  /** true = pasul e o așteptare viitoare (data estimată), nu un fapt. */
  planned?: boolean;
}

export interface PassportInput {
  preorder: Pick<Preorder, "number" | "createdAt" | "status" | "birds" | "lotCode" | "allocation" | "feedPayment" | "deliveredAt">;
  lot?: Pick<Lot, "code" | "startDate"> | null;
  availableOn?: string | null;
  parcel?: Pick<Parcel, "weighedAt" | "weightGrams" | "farmToken" | "handover" | "loaded" | "delivered" | "submittedAt" | "answers" | "ratingSubmittedAt"> | null;
  settlement?: Pick<SettlementRecord, "at" | "deliveredGrams" | "priceBaniPerKg" | "grossBani"> | null;
}

const kg = (grams: number) => `${(grams / 1000).toLocaleString("ro-RO", { maximumFractionDigits: 3 })} kg`;
const lei = (bani: number) => `${(bani / 100).toLocaleString("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lei`;

export function orderPassport({ preorder: o, lot, availableOn, parcel: p, settlement: s }: PassportInput) {
  const e: PassportEntry[] = [{ step: "precomanda", at: o.createdAt, title: "Precomandă înregistrată", detail: `${o.number} · ${o.birds} pui`, actor: "client" }];
  if (o.allocation) {
    const label = { alocata: "Alocată pe lot", asteapta: "În așteptare (listă)", alegere: "Clientul alege cum continuă", impartita: "Împărțită în părți" }[o.allocation.status];
    e.push({ step: "alocare", at: o.allocation.at, title: label, detail: o.lotCode ? `lot ${o.lotCode}` : undefined, actor: "platformă" });
  }
  if (o.feedPayment?.declaredAt) e.push({ step: "avans", at: o.feedPayment.declaredAt, title: "Avans declarat de client", detail: o.feedPayment.amount ? lei(Math.round(o.feedPayment.amount * 100)) : undefined, actor: "client" });
  if (o.feedPayment?.confirmedAt) e.push({ step: "avans", at: o.feedPayment.confirmedAt, title: "Avans confirmat", actor: "gospodărie" });
  if (lot) e.push({ step: "lot-pornit", at: `${lot.startDate}T06:00:00.000Z`, title: "Lotul a pornit", detail: `lot ${lot.code}`, actor: "gospodar", planned: Date.parse(`${lot.startDate}T06:00:00.000Z`) > Date.now() });
  if (availableOn && !p?.weighedAt) e.push({ step: "lot-disponibil", at: `${availableOn}T06:00:00.000Z`, title: "Disponibil pentru livrare (estimat)", actor: "platformă", planned: true });
  if (p?.weighedAt) e.push({ step: "cantarire", at: p.weighedAt, title: "Colet cântărit și etichetat", detail: p.weightGrams ? kg(p.weightGrams) : undefined, actor: "gospodar" });
  if (p?.handover) e.push({ step: "predare-gospodar", at: p.handover.at, title: "Predat din gospodărie (QR Gospodar)", actor: "gospodar", photos: 1 });
  if (p?.loaded) e.push({ step: "ridicare", at: p.loaded.at, title: "Ridicat de curier (QR Curier)", detail: `${p.loaded.temp} °C`, actor: "curier", photos: p.loaded.photoIds.length });
  if (p?.delivered) e.push({ step: "livrare", at: p.delivered.at, title: "Predat clientului", detail: `${p.delivered.temp} °C, cu semnătură`, actor: "curier", photos: 2 });
  else if (o.deliveredAt) e.push({ step: "livrare", at: o.deliveredAt, title: "Predat clientului", actor: "curier" });
  if (p?.submittedAt) e.push({ step: "confirmare", at: p.submittedAt, title: p.answers?.conditionOk ? "Primire confirmată (QR Client)" : "Primire cu observații (QR Client)", actor: "client", photos: p.answers?.photoIds?.length ?? 0 });
  if (p?.ratingSubmittedAt) e.push({ step: "evaluare", at: p.ratingSubmittedAt, title: "Evaluare trimisă", actor: "client" });
  if (s) e.push({ step: "decont", at: s.at, title: "Decontat", detail: `${kg(s.deliveredGrams)} × ${lei(s.priceBaniPerKg)}/kg = ${lei(s.grossBani)}`, actor: "platformă" });
  if (o.status === "anulata") e.push({ step: "anulare", at: e[e.length - 1].at, title: "Comandă anulată" });
  e.sort((a, b) => a.at.localeCompare(b.at));
  const qr = p ? tripleQrState(p) : null;
  return { entries: e, qr, settled: Boolean(s), delivered: Boolean(p?.delivered || o.deliveredAt) };
}
