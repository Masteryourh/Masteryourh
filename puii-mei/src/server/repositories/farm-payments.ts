import "server-only";
import { randomUUID } from "node:crypto";
import type { FarmPaymentDetails } from "@/lib/domain";
import { store } from "@/server/db/store";
import { activateIfDue, maskIban, type PaymentDoc } from "@/server/iban-core";
import { systemEvent } from "@/server/audit";

const COLLECTION = "farm-payments";
export const IBAN_AUDIT = "iban-audit";

export type IbanAuditEntry = {
  id: string;
  farmSlug: string;
  changeId: string;
  action: "cerere" | "inlocuita" | "notificare" | "notificare-esuata" | "confirmata" | "respinsa" | "anulata" | "activata" | "cont-blocat";
  actor: string;
  actorId?: string;
  at: string;
  iban: string;
  note?: string;
};

/** Jurnalul schimbărilor de IBAN: doar adăugare (nu se modifică, nu se șterge). IBAN-ul apare mascat. */
export async function auditIban(e: Omit<IbanAuditEntry, "id" | "at" | "iban"> & { iban: string }) {
  await store.append<IbanAuditEntry>(IBAN_AUDIT, { ...e, id: randomUUID(), at: new Date().toISOString(), iban: maskIban(e.iban) });
}

/** Datele de plată ale gospodăriilor (contul activ, prețul furajului, cererea de schimbare a contului). */
export const farmPaymentRepository = {
  /**
   * Gospodăriile (din `slugs`) care au datele de plată salvate, dintr-o singură citire. Doar existența, fără activarea
   * schimbărilor de IBAN (aceea rămâne în `bySlug`, la citirea detaliilor).
   */
  async existing(slugs: string[]): Promise<Set<string>> {
    const set = new Set(slugs);
    return new Set((await store.list<{ id: string }>(COLLECTION)).map((d) => d.id).filter((id) => set.has(id)));
  },
  /** Aplică (atomic) activarea unui cont nou confirmat al cărui termen a trecut. */
  async bySlug(slug: string): Promise<FarmPaymentDetails | null> {
    const doc = await store.get<FarmPaymentDetails>(COLLECTION, slug);
    const c = doc?.ibanChange;
    if (!doc || !c || c.status !== "confirmat" || Date.now() < Date.parse(c.activatesAfter)) return doc;
    // Activarea și evenimentul de audit al sistemului: în aceeași tranzacție (AUD-001, bank.change.activated).
    await store.atomic(async () => {
      const activated = await store.transact<FarmPaymentDetails, boolean>(COLLECTION, slug, (cur) => {
        if (!cur) return { result: false };
        const next = activateIfDue(cur as PaymentDoc, new Date());
        return next === cur ? { result: false } : { patch: next, result: true };
      });
      if (!activated) return;
      await auditIban({ farmSlug: slug, changeId: c.id, action: "activata", actor: "sistem", iban: c.iban });
      await systemEvent("bank.change.activated", "plati", { householdId: slug, resourceId: c.id, changes: { contBancar: maskIban(c.iban) } });
    });
    return store.get<FarmPaymentDetails>(COLLECTION, slug);
  },
  /**
   * Toate datele de plată, dintr-o singură citire. Doar cele cu o schimbare de IBAN confirmată și ajunsă la termen trec
   * prin `bySlug` (activarea + auditul); înainte, fiecare gospodărie era recitită separat.
   */
  async list(): Promise<FarmPaymentDetails[]> {
    const due = (d: FarmPaymentDetails) => d.ibanChange?.status === "confirmat" && Date.now() >= Date.parse(d.ibanChange.activatesAfter);
    return Promise.all((await store.list<FarmPaymentDetails>(COLLECTION)).map(async (d) => (due(d) ? ((await this.bySlug(d.id)) ?? d) : d)));
  },
};

export { normalizeIban } from "@/server/iban-core";
