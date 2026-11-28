/**
 * ICA, Information Corridor Architecture (ADR-ICA-001, aprobată de fondator pe 28.11.2026; review în
 * docs/architecture/CLAUDE-REVIEW-ROOM-ICA.md, inventar în CLAUDE-ICA-PAS0-5.md). Contractele, fără implementare:
 *
 * - **Information Core**: registrele canonice (comenzi, loturi, jurnal, documente...). Datele există o singură dată
 *   (ICA-R1); nu se copiază pe utilizator.
 * - **Corridor**: contextul unui actor, construit pe server din IAM la fiecare cerere (ICA-R2), plus catalogul tipizat
 *   de interogări și comenzi permise. Nu se stochează și nu se citește din setări editabile.
 * - **Librarian**: punctul unic de politică, `decide(corridor, action, resource)`. Funcție pură, fără citiri:
 *   tot ce trebuie pentru decizie vine în corridor sau în resursă.
 *
 * Tipuri pure (fără importuri la rulare), ca să fie folosite și în teste, și pe server.
 */

import type { UserRole } from "../domain";

/** Lumea înregistrării: datele reale sau simularea („rădăcina temp”, src/lib/sandbox.ts). Nu se amestecă. */
export type World = "real" | "simulare";

/** Contextul actorului (Corridor), recalculat din IAM la fiecare cerere. */
export interface Corridor {
  actorId: string;
  role: UserRole;
  world: World;
  /** Gospodăria proprie (gospodar). */
  farmSlug?: string;
  /** Comunele teritoriului (manager local / zonal). */
  communes?: string[];
}

/** Resursele din Information Core asupra cărora se decide. Doar câmpurile de care are nevoie politica. */
export type Resource =
  | { kind: "farm"; farmSlug: string; commune?: string; world: World }
  | { kind: "lot"; farmSlug: string; commune?: string; world: World }
  | { kind: "order"; farmSlug: string | null; commune?: string; customerUserId?: string; world: World }
  | { kind: "care-check"; farmSlug: string; commune?: string; world: World };

/**
 * Catalogul tipizat (Corridor): interogările (citiri, proiecții) și comenzile (scrieri) care trec prin Librarian.
 * Se extinde pe măsură ce gărzile existente se mută aici (planul din CLAUDE-ICA-PAS0-5.md, pasul 2).
 */
export type QueryId = "farm.read" | "lot.read" | "order.read" | "order.read.personal" | "care.read";
export type CommandId = "lot.manage" | "order.manage" | "care.confirm";
export type Action = QueryId | CommandId;

export type Decision = { allow: true } | { allow: false; reason: "rol" | "scope" | "lume" | "resursa" };
