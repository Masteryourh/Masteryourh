"use server";

import { publicFormsOpen } from "@/server/site-guard";
import { grantOrderAccess } from "@/server/order-access";
import { revalidatePath } from "next/cache";
import { estimatePrice, feedAdvance } from "@/lib/pricing";
import { currentPriceParams } from "@/server/repositories/settings";
import { farmPaymentRepository } from "@/server/repositories/farm-payments";
import { availabilityDate } from "@/lib/lots";
import { allocateNewPreorder } from "@/server/allocation";
import { flattenErrors } from "@/lib/validation/common";
import { parseLocation, preorderSchema } from "@/lib/validation/preorder";
import { farmRepository, zoneRepository } from "@/server/repositories/catalog";
import { preorderRepository } from "@/server/repositories/preorders";
import { notifyNewPreorder } from "@/server/notifications";
import type { PreorderFormState } from "./form-state";
import { auditNote, auditedAction } from "@/server/audit";
import { getCurrentUser } from "@/server/session";
import { tempMarkFor } from "@/lib/sandbox";

async function submitPreorder__impl(
  _prev: PreorderFormState,
  formData: FormData,
): Promise<PreorderFormState> {
  // Protecția temporară: acțiunea nu poate fi apelată direct, ocolind pagina.
  if (!(await publicFormsOpen())) return { status: "error", errors: { form: "Site-ul este temporar restricționat." }, values: {} };
  const raw = Object.fromEntries(
    [...formData.entries()].filter(([k]) => !k.startsWith("$ACTION")),
  ) as Record<string, string>;

  const parsed = preorderSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), values: raw };
  }
  const data = parsed.data;

  // Câmpul capcană completat → probabil bot. Răspundem neutru.
  if (data.website) {
    return { status: "error", errors: { form: "Cererea nu a putut fi procesată." }, values: raw };
  }

  const [zone, params] = await Promise.all([zoneRepository.byId(data.zoneId), currentPriceParams()]);
  if (!zone) {
    return { status: "error", errors: { zoneId: "Zona de livrare aleasă nu este disponibilă." }, values: raw };
  }

  // Simularea (src/lib/sandbox.ts): precomanda trimisă dintr-un cont demonstrativ intră în „rădăcina temp” și
  // merge doar în loturile simulării; orice altă precomandă merge doar în loturi reale.
  const temp = tempMarkFor(await getCurrentUser(), "simulare-2026-11");

  try {
    const preorder = await preorderRepository.create({
      ...(temp ? { _temp: temp } : {}),
      customer: { name: data.name, phone: data.phone, email: data.email },
      birds: data.birds,
      lotCode: null,
      zoneId: zone.id,
      address: data.address,
      ...(data.zoneId !== "ridicare-personala" && data.zoneId !== "alta-zona"
        ? { location: parseLocation(data.lat, data.lng) ?? undefined, addressNote: data.addressNote }
        : {}),
      notes: data.notes,
      estimate: estimatePrice(data.birds, zone, params.pricePerKg, params.freeDeliveryFrom),
      marketingConsent: data.marketingConsent,
    });
    auditNote({ resourceId: preorder.id, changes: { canal: "formular public /precomanda", numar: preorder.number, pui: preorder.birds } });
    await notifyNewPreorder(preorder);
    // Cel care a trimis precomanda are acces 24 de ore la „Comanda mea”, fără PIN.
    // Fără SESSION_SECRET nu se poate semna accesul; comanda rămâne salvată, clientul intră apoi cu PIN.
    await grantOrderAccess(preorder).catch((err) => console.error("[puii-mei] Accesul la comandă nu a putut fi semnat", err));
    // Alocarea automată: primul loc disponibil în care încape toată comanda.
    const alloc = await allocateNewPreorder(preorder);
    revalidatePath("/", "layout");
    const lot = alloc.kind === "alocata" ? alloc.lot : null;
    const [payment, farm] = lot
      ? await Promise.all([farmPaymentRepository.bySlug(lot.farmSlug), farmRepository.bySlug(lot.farmSlug, { includeInactive: true })])
      : [null, null];
    const feed = feedAdvance(preorder.birds, payment?.feedPricePerKg, payment?.chickPricePerBird);

    return {
      status: "success",
      result: {
        number: preorder.number,
        birds: preorder.birds,
        lotCode: lot?.code ?? null,
        allocation: alloc.kind,
        farmName: farm?.name ?? null,
        maxSingle: alloc.kind === "alegere" ? alloc.maxSingle : 0,
        availableFrom: lot ? availabilityDate(lot).toISOString() : null,
        zoneName: zone.name,
        total: preorder.estimate.total,
        estimatedKg: preorder.estimate.estimatedKg,
        email: preorder.customer.email,
        trackingToken: preorder.trackingToken!,
        feedKg: feed.kg,
        feedAmount: feed.amount,
      },
    };
  } catch (err) {
    console.error("[puii-mei] Eroare la salvarea precomenzii", err);
    return {
      status: "error",
      errors: { form: "A apărut o eroare la salvare. Te rugăm să încerci din nou sau să ne suni." },
      values: raw,
    };
  }
}

/* AUD-001: fiecare acțiune lasă un eveniment de audit, în aceeași tranzacție cu modificarea. */
export const submitPreorder = auditedAction({ action: "customer.precomanda.submitPreorder", workspace: "customer", resourceType: "precomanda", fields: ["status", "lotCode", "reason", "decision", "category", "title", "amount", "date", "mode", "received", "choice", "declaredM2", "totalBirds", "startDate", "role", "standing", "kind", "pen", "type", "hours", "how"] }, submitPreorder__impl);
