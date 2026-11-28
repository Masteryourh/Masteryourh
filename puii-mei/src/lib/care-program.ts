/**
 * Programul zilnic de îngrijire al unui lot (cerința fondatorului, 28.11.2026; mandat #62 7244222987): fiecare îngrijire
 * e un pas de bifat „Făcut” de gospodar. Textul se scrie doar când e ceva de explicat (observația ajunge la managerul
 * local). Programul urmează modelul de creștere (plan-platforma.md §1b): 0–21 zile în adăpost, apoi pe pășune, cu
 * mutarea zilnică a țarcului și poza la 7 zile. Funcții pure, testate.
 *
 * Programul e o propunere de pornire: pașii veterinari (vaccinări, tratamente) se adaugă doar după ce îi stabilește
 * medicul veterinar, nu se inventează aici.
 */

export type CareTaskKey = "hrana-dimineata" | "hrana-seara" | "stare" | "adapost" | "mutare" | "poza";

export interface CareTask {
  key: CareTaskKey;
  title: string;
  /** Ce înseamnă „făcut”, pe scurt. */
  hint: string;
  /** Unde se face, dacă are loc propriu în panou (ex. mutarea cu GPS în jurnal). */
  where?: "jurnal";
}

const TASKS: Record<CareTaskKey, Omit<CareTask, "key">> = {
  "hrana-dimineata": { title: "Hrană și apă, dimineața", hint: "Hrănitori plini, apă curată în adăpători." },
  "hrana-seara": { title: "Hrană și apă, seara", hint: "Hrănitori plini, apă curată pentru noapte." },
  stare: { title: "Verifică starea puilor", hint: "Comportament, apetit, pui slăbiți sau morți (pe cei morți îi notezi în jurnal)." },
  adapost: { title: "Adăpostul: așternut și căldură", hint: "Așternut uscat, temperatură potrivită, fără curent." },
  mutare: { title: "Mută țarcul pe pășune proaspătă", hint: "Mutarea se confirmă cu poziția GPS, în jurnal.", where: "jurnal" },
  poza: { title: "Poza săptămânii", hint: "O fotografie a puilor, încărcată în jurnal.", where: "jurnal" },
};

/**
 * Pașii zilei `day` a lotului (0 = ziua sosirii puilor). În afara creșterii (înainte de 0, după ultima zi): nimic.
 * Valorile implicite sunt cele din `GROWTH` (src/lib/growth.ts); apelanții din server le trimit explicit.
 */
export function careProgram(day: number, { growthDays = 60, indoorDays = 21 }: { growthDays?: number; indoorDays?: number } = {}): CareTask[] {
  if (!Number.isInteger(day) || day < 0 || day > growthDays) return [];
  const keys: CareTaskKey[] = ["hrana-dimineata", "hrana-seara", "stare"];
  keys.push(day < indoorDays ? "adapost" : "mutare");
  if (day > 0 && day % 7 === 0) keys.push("poza");
  return keys.map((key) => ({ key, ...TASKS[key] }));
}

export const isCareTaskKey = (k: string): k is CareTaskKey => k in TASKS;

/** Identificatorul unei confirmări: un singur „Făcut” pe lot, zi și pas. */
export const careCheckId = (lotCode: string, date: string, key: CareTaskKey) => `${lotCode}:${date}:${key}`;

export interface CareCheck {
  id: string;
  lotCode: string;
  farmSlug: string;
  /** Ziua din calendarul din România (AAAA-LL-ZZ). */
  date: string;
  task: CareTaskKey;
  /** Observația opțională a gospodarului (ajunge la managerul local). */
  note?: string;
  by: string;
  at: string;
}

/**
 * Starea pașilor de azi. Pașii cu loc propriu în jurnal (mutarea cu GPS, poza) sunt făcuți când jurnalul are o notare de
 * acel tip în ziua respectivă, ca gospodarul să nu bifeze de două ori; ceilalți, prin confirmarea „Făcut”.
 */
export function careStatus(
  tasks: CareTask[],
  checks: Pick<CareCheck, "task" | "note" | "at">[],
  journalToday: { type: string; at: string }[] = [],
) {
  const confirmed = new Map(checks.map((c) => [c.task, c]));
  const rows = tasks.map((t) => {
    if (t.where === "jurnal") {
      const entry = journalToday.find((e) => e.type === t.key);
      return { ...t, check: entry ? { task: t.key, at: entry.at, note: undefined } : null };
    }
    return { ...t, check: confirmed.get(t.key) ?? null };
  });
  return { rows, done: rows.filter((r) => r.check).length, total: rows.length, notes: checks.filter((c) => c.note).length };
}
